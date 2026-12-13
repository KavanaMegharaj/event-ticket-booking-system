import crypto from 'node:crypto';
import type Database from 'better-sqlite3';
import { AppError } from '../errors/AppError';
import type {
  BookingRecord,
  BookingStatus,
  BookingWithEvent,
  EventRecord,
} from '../types';
import { parseWholeNumber } from '../utils/validators';
import { EventService } from './eventService';

interface BookingRow {
  id: string;
  user_id: string;
  event_id: string;
  tickets: number;
  total_price: number;
  booked_at: string;
  status: BookingStatus;
}

interface BookingJoinedRow extends BookingRow {
  event_code: string;
  event_name: string;
  venue: string;
  category: string;
  event_date_time: string;
  ticket_price: number;
}

function mapBookingRow(row: BookingRow): BookingRecord {
  return {
    id: row.id,
    userId: row.user_id,
    eventId: row.event_id,
    tickets: row.tickets,
    totalPrice: row.total_price,
    bookedAt: row.booked_at,
    status: row.status,
  };
}

function mapJoinedRow(row: BookingJoinedRow): BookingWithEvent {
  return {
    ...mapBookingRow(row),
    eventCode: row.event_code,
    eventName: row.event_name,
    venue: row.venue,
    category: row.category,
    eventDateTime: row.event_date_time,
    ticketPrice: row.ticket_price,
  };
}

export class BookingService {
  private readonly eventService: EventService;

  constructor(private readonly db: Database.Database) {
    this.eventService = new EventService(db);
  }

  public bookTickets(
    userId: string,
    eventId: string,
    ticketsInput: unknown
  ): { booking: BookingRecord; event: EventRecord } {
    const tickets = parseWholeNumber(ticketsInput, 'Tickets', 1);

    const runBooking = this.db.transaction(() => {
      const event = this.eventService.getById(eventId);
      const now = new Date();

      if (new Date(event.dateTime).getTime() <= now.getTime()) {
        throw new AppError(400, 'Cannot book tickets for a past or already started event.');
      }

      if (tickets > event.seatsAvailable) {
        throw new AppError(
          400,
          `Only ${event.seatsAvailable} seat(s) available for "${event.name}".`
        );
      }

      const nowIso = now.toISOString();
      const updateResult = this.db
        .prepare(
          `UPDATE events
           SET seats_available = seats_available - ?, updated_at = ?
           WHERE id = ? AND seats_available >= ?`
        )
        .run(tickets, nowIso, eventId, tickets);

      if (updateResult.changes === 0) {
        throw new AppError(400, 'Not enough seats available.');
      }

      const bookingId = crypto.randomUUID();
      const totalPrice = Math.round(event.ticketPrice * tickets * 100) / 100;

      this.db
        .prepare(
          `INSERT INTO bookings (id, user_id, event_id, tickets, total_price, booked_at, status)
           VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`
        )
        .run(bookingId, userId, eventId, tickets, totalPrice, nowIso);

      const bookingRow = this.db
        .prepare('SELECT * FROM bookings WHERE id = ?')
        .get(bookingId) as BookingRow;
      const updatedEvent = this.eventService.getById(eventId);

      return {
        booking: mapBookingRow(bookingRow),
        event: updatedEvent,
      };
    });

    return runBooking();
  }

  public addSeats(eventId: string, seatsInput: unknown): EventRecord {
    const seats = parseWholeNumber(seatsInput, 'Seats', 1);

    const runAddSeats = this.db.transaction(() => {
      this.eventService.getById(eventId);
      const nowIso = new Date().toISOString();
      this.db
        .prepare(
          `UPDATE events
           SET seats_available = seats_available + ?, updated_at = ?
           WHERE id = ?`
        )
        .run(seats, nowIso, eventId);

      return this.eventService.getById(eventId);
    });

    return runAddSeats();
  }

  public getUserBookings(userId: string): BookingWithEvent[] {
    const rows = this.db
      .prepare(
        `SELECT
           b.id, b.user_id, b.event_id, b.tickets, b.total_price, b.booked_at, b.status,
           e.event_code, e.name AS event_name, e.venue, e.category,
           e.date_time AS event_date_time, e.ticket_price
         FROM bookings b
         INNER JOIN events e ON e.id = b.event_id
         WHERE b.user_id = ?
         ORDER BY b.booked_at DESC`
      )
      .all(userId) as BookingJoinedRow[];

    return rows.map(mapJoinedRow);
  }

  public cancelBooking(
    userId: string,
    bookingId: string
  ): { booking: BookingRecord; event: EventRecord } {
    const runCancel = this.db.transaction(() => {
      const bookingRow = this.db
        .prepare('SELECT * FROM bookings WHERE id = ?')
        .get(bookingId) as BookingRow | undefined;

      if (!bookingRow) {
        throw new AppError(404, 'Booking not found.');
      }

      if (bookingRow.user_id !== userId) {
        throw new AppError(403, 'You can only cancel your own bookings.');
      }

      if (bookingRow.status === 'cancelled') {
        throw new AppError(409, 'Booking is already cancelled.');
      }

      const event = this.eventService.getById(bookingRow.event_id);
      const now = new Date();

      if (new Date(event.dateTime).getTime() <= now.getTime()) {
        throw new AppError(400, 'Cannot cancel a booking after the event has started.');
      }

      const nowIso = now.toISOString();
      this.db
        .prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`)
        .run(bookingId);

      this.db
        .prepare(
          `UPDATE events
           SET seats_available = seats_available + ?, updated_at = ?
           WHERE id = ?`
        )
        .run(bookingRow.tickets, nowIso, bookingRow.event_id);

      const updatedBooking = this.db
        .prepare('SELECT * FROM bookings WHERE id = ?')
        .get(bookingId) as BookingRow;
      const updatedEvent = this.eventService.getById(bookingRow.event_id);

      return {
        booking: mapBookingRow(updatedBooking),
        event: updatedEvent,
      };
    });

    return runCancel();
  }
}
