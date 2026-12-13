import type Database from 'better-sqlite3';
import { EventService } from '../services/eventService';

function daysFromNowIso(days: number, hour = 19): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

export function seedSampleEvents(db: Database.Database): void {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM events').get() as { count: number };
  if (countRow.count > 0) {
    return;
  }

  const eventService = new EventService(db);
  const samples = [
    {
      eventCode: 'CONC-2026-01',
      name: 'Midnight Symphony Orchestra',
      venue: 'Grand Civic Auditorium',
      category: 'concert',
      dateTime: daysFromNowIso(5, 20),
      ticketPrice: 65.0,
      seatsAvailable: 120,
    },
    {
      eventCode: 'CONF-2026-02',
      name: 'AI & Cloud Engineering Summit',
      venue: 'Metro Convention Center',
      category: 'conference',
      dateTime: daysFromNowIso(12, 9),
      ticketPrice: 149.0,
      seatsAvailable: 85,
    },
    {
      eventCode: 'SPRT-2026-03',
      name: 'Premier League Championship Finals',
      venue: 'National Arena Stadium',
      category: 'sports',
      dateTime: daysFromNowIso(18, 18),
      ticketPrice: 89.5,
      seatsAvailable: 250,
    },
    {
      eventCode: 'THTR-2026-04',
      name: 'The Glass Horizon — Stage Drama',
      venue: 'Royal Playhouse Theatre',
      category: 'theatre',
      dateTime: daysFromNowIso(9, 19),
      ticketPrice: 45.0,
      seatsAvailable: 6,
    },
    {
      eventCode: 'CONC-2026-05',
      name: 'Neon Echoes Indie Festival',
      venue: 'Lakeside Open Air Amphitheatre',
      category: 'concert',
      dateTime: daysFromNowIso(25, 17),
      ticketPrice: 55.0,
      seatsAvailable: 0,
    },
  ];

  for (const sample of samples) {
    eventService.createEvent(sample);
  }
}
