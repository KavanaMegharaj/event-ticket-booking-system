import crypto from 'node:crypto';
import type Database from 'better-sqlite3';
import { AppError } from '../errors/AppError';
import type { EventRecord } from '../types';
import {
  parseIsoDate,
  parseNonNegativePrice,
  parseWholeNumber,
  requireNonEmptyString,
} from '../utils/validators';

interface EventRow {
  id: string;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
  created_at: string;
  updated_at: string;
}

export interface CreateEventInput {
  eventCode?: unknown;
  name?: unknown;
  venue?: unknown;
  category?: unknown;
  dateTime?: unknown;
  ticketPrice?: unknown;
  seatsAvailable?: unknown;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export type EventSortOption = 'date' | 'price_asc' | 'price_desc' | 'seats_desc';

export interface EventStats {
  totalEvents: number;
  upcomingEvents: number;
  totalSeatsAvailable: number;
  totalConfirmedBookings: number;
  totalTicketsSold: number;
  totalRevenue: number;
}

export interface SearchEventFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
  q?: string;
  includePast?: boolean;
  sortBy?: string;
}

const SORT_ORDER_BY: Record<EventSortOption, string> = {
  date: 'date_time ASC',
  price_asc: 'ticket_price ASC, date_time ASC',
  price_desc: 'ticket_price DESC, date_time ASC',
  seats_desc: 'seats_available DESC, date_time ASC',
};

function resolveOrderBy(sortBy?: string): string {
  if (!sortBy) {
    return SORT_ORDER_BY.date;
  }
  if (sortBy in SORT_ORDER_BY) {
    return SORT_ORDER_BY[sortBy as EventSortOption];
  }
  throw new AppError(
    400,
    'Invalid sortBy parameter. Allowed values: date, price_asc, price_desc, seats_desc.'
  );
}

function mapEventRow(row: EventRow): EventRecord {
  return {
    id: row.id,
    eventCode: row.event_code,
    name: row.name,
    venue: row.venue,
    category: row.category,
    dateTime: row.date_time,
    ticketPrice: row.ticket_price,
    seatsAvailable: row.seats_available,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class EventService {
  constructor(private readonly db: Database.Database) {}

  public createEvent(input: CreateEventInput): EventRecord {
    const eventCode = requireNonEmptyString(input.eventCode, 'Event code');
    const name = requireNonEmptyString(input.name, 'Event name');
    const venue = requireNonEmptyString(input.venue, 'Venue');
    const category = requireNonEmptyString(input.category, 'Category').toLowerCase();
    const dateTime = parseIsoDate(input.dateTime, 'Event date and time');
    const ticketPrice = parseNonNegativePrice(input.ticketPrice);
    const seatsAvailable = parseWholeNumber(input.seatsAvailable, 'Seats available', 0);

    this.ensureUniqueEventCode(eventCode);

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    this.db
      .prepare(
        `INSERT INTO events (
          id, event_code, name, venue, category, date_time, ticket_price, seats_available, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable, now, now);

    return this.getById(id);
  }

  public getById(id: string): EventRecord {
    const row = this.db
      .prepare('SELECT * FROM events WHERE id = ?')
      .get(id) as EventRow | undefined;

    if (!row) {
      throw new AppError(404, 'Event not found.');
    }
    return mapEventRow(row);
  }

  public listUpcoming(includePast = false, sortBy?: string): EventRecord[] {
    const orderBy = resolveOrderBy(sortBy);
    const now = new Date().toISOString();
    const sql = includePast
      ? `SELECT * FROM events ORDER BY ${orderBy}`
      : `SELECT * FROM events WHERE date_time > ? ORDER BY ${orderBy}`;

    const rows = (includePast
      ? this.db.prepare(sql).all()
      : this.db.prepare(sql).all(now)) as EventRow[];

    return rows.map(mapEventRow);
  }

  public getStats(): EventStats {
    const now = new Date().toISOString();
    const eventMetrics = this.db
      .prepare(
        `SELECT
           COUNT(*) AS totalEvents,
           COALESCE(SUM(CASE WHEN date_time > ? THEN 1 ELSE 0 END), 0) AS upcomingEvents,
           COALESCE(SUM(seats_available), 0) AS totalSeatsAvailable
         FROM events`
      )
      .get(now) as {
      totalEvents: number;
      upcomingEvents: number;
      totalSeatsAvailable: number;
    };

    const bookingMetrics = this.db
      .prepare(
        `SELECT
           COUNT(*) AS totalConfirmedBookings,
           COALESCE(SUM(tickets), 0) AS totalTicketsSold,
           COALESCE(SUM(total_price), 0) AS totalRevenue
         FROM bookings
         WHERE status = 'confirmed'`
      )
      .get() as {
      totalConfirmedBookings: number;
      totalTicketsSold: number;
      totalRevenue: number;
    };

    return {
      totalEvents: eventMetrics.totalEvents,
      upcomingEvents: eventMetrics.upcomingEvents,
      totalSeatsAvailable: eventMetrics.totalSeatsAvailable,
      totalConfirmedBookings: bookingMetrics.totalConfirmedBookings,
      totalTicketsSold: bookingMetrics.totalTicketsSold,
      totalRevenue: Math.round(bookingMetrics.totalRevenue * 100) / 100,
    };
  }

  public searchEvents(filters: SearchEventFilters): EventRecord[] {
    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (!filters.includePast) {
      conditions.push('date_time > ?');
      params.push(new Date().toISOString());
    }

    if (filters.q?.trim()) {
      const pattern = `%${filters.q.trim()}%`;
      conditions.push('(name LIKE ? OR venue LIKE ? OR category LIKE ? OR event_code LIKE ?)');
      params.push(pattern, pattern, pattern, pattern);
    }

    if (filters.name?.trim()) {
      conditions.push('name LIKE ?');
      params.push(`%${filters.name.trim()}%`);
    }

    if (filters.venue?.trim()) {
      conditions.push('venue LIKE ?');
      params.push(`%${filters.venue.trim()}%`);
    }

    if (filters.category?.trim()) {
      conditions.push('LOWER(category) = LOWER(?)');
      params.push(filters.category.trim());
    }

    if (filters.startDate?.trim()) {
      const startIso = parseIsoDate(filters.startDate, 'startDate');
      conditions.push('date_time >= ?');
      params.push(startIso);
    }

    if (filters.endDate?.trim()) {
      const endIso = parseIsoDate(filters.endDate, 'endDate');
      conditions.push('date_time <= ?');
      params.push(endIso);
    }

    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      const min = parseNonNegativePrice(filters.minPrice, 'minPrice');
      conditions.push('ticket_price >= ?');
      params.push(min);
    }

    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      const max = parseNonNegativePrice(filters.maxPrice, 'maxPrice');
      conditions.push('ticket_price <= ?');
      params.push(max);
    }

    const orderBy = resolveOrderBy(filters.sortBy);
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = this.db
      .prepare(`SELECT * FROM events ${whereClause} ORDER BY ${orderBy}`)
      .all(...params) as EventRow[];

    return rows.map(mapEventRow);
  }

  public updateEvent(id: string, input: UpdateEventInput): EventRecord {
    const existing = this.getById(id);

    const eventCode =
      input.eventCode !== undefined
        ? requireNonEmptyString(input.eventCode, 'Event code')
        : existing.eventCode;
    const name =
      input.name !== undefined
        ? requireNonEmptyString(input.name, 'Event name')
        : existing.name;
    const venue =
      input.venue !== undefined
        ? requireNonEmptyString(input.venue, 'Venue')
        : existing.venue;
    const category =
      input.category !== undefined
        ? requireNonEmptyString(input.category, 'Category').toLowerCase()
        : existing.category;
    const dateTime =
      input.dateTime !== undefined
        ? parseIsoDate(input.dateTime, 'Event date and time')
        : existing.dateTime;
    const ticketPrice =
      input.ticketPrice !== undefined
        ? parseNonNegativePrice(input.ticketPrice)
        : existing.ticketPrice;
    const seatsAvailable =
      input.seatsAvailable !== undefined
        ? parseWholeNumber(input.seatsAvailable, 'Seats available', 0)
        : existing.seatsAvailable;

    this.ensureUniqueEventCode(eventCode, id);

    const updatedAt = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE events
         SET event_code = ?, name = ?, venue = ?, category = ?, date_time = ?, ticket_price = ?, seats_available = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable, updatedAt, id);

    return this.getById(id);
  }

  public deleteEvent(id: string): void {
    const result = this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
    if (result.changes === 0) {
      throw new AppError(404, 'Event not found.');
    }
  }

  private ensureUniqueEventCode(eventCode: string, excludeEventId?: string): void {
    const conflict = excludeEventId
      ? (this.db
          .prepare('SELECT id FROM events WHERE LOWER(event_code) = LOWER(?) AND id != ?')
          .get(eventCode, excludeEventId) as { id: string } | undefined)
      : (this.db
          .prepare('SELECT id FROM events WHERE LOWER(event_code) = LOWER(?)')
          .get(eventCode) as { id: string } | undefined);

    if (conflict) {
      throw new AppError(409, `An event with event code "${eventCode}" already exists.`);
    }
  }
}
