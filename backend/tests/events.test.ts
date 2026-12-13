import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type Database from 'better-sqlite3';
import type { Express } from 'express';
import { createApp } from '../src/app';
import { initDatabase } from '../src/db/database';
import { createTempDbPath, TempDbHandle } from './helpers/testDb';

function futureIso(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

function pastIso(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

describe('Events API (/api/events)', () => {
  let db: Database.Database;
  let app: Express;
  let dbHandle: TempDbHandle;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    process.env.JWT_SECRET = 'test-jwt-secret-key';
    process.env.ADMIN_REGISTRATION_CODE = 'SECRET-ADMIN-2026';
    dbHandle = createTempDbPath('events-test');
    db = initDatabase(dbHandle.dbPath);
    app = createApp(db);

    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'admin-test@example.com',
      password: 'Password123!',
      adminCode: 'SECRET-ADMIN-2026',
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user-test@example.com',
      password: 'Password123!',
    });
    userToken = userRes.body.token;
  });

  afterEach(() => {
    db.close();
    dbHandle.cleanup();
  });

  describe('POST /api/events', () => {
    it('allows an admin to create an event', async () => {
      const payload = {
        eventCode: 'CONF-2026-01',
        name: 'Cloud Native Summit',
        venue: 'Bengaluru Convention Center',
        category: 'conference',
        dateTime: futureIso(10),
        ticketPrice: 99.5,
        seatsAvailable: 120,
      };

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        eventCode: 'CONF-2026-01',
        name: 'Cloud Native Summit',
        venue: 'Bengaluru Convention Center',
        category: 'conference',
        ticketPrice: 99.5,
        seatsAvailable: 120,
      });
      expect(res.body.event.id).toBeTypeOf('string');
    });

    it('forbids non-admin users from creating events with 403', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'CONC-01',
          name: 'Rock Night',
          venue: 'Arena',
          category: 'concert',
          dateTime: futureIso(5),
          ticketPrice: 50,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(403);
    });

    it('rejects duplicate event codes (case-insensitive) with 409', async () => {
      const base = {
        eventCode: 'UNIQUE-100',
        name: 'First Event',
        venue: 'Hall A',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: 40,
        seatsAvailable: 50,
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(base);

      const dup = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...base, eventCode: 'unique-100', name: 'Second Event' });

      expect(dup.status).toBe(409);
      expect(dup.body.error).toMatch(/event code/i);
    });

    it('validates event fields and rejects invalid numbers or dates', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-01',
          name: 'Invalid Event',
          venue: 'Hall',
          category: 'sports',
          dateTime: 'not-a-date',
          ticketPrice: -10,
          seatsAvailable: 2.5,
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/events', () => {
    it('lists only upcoming events sorted chronologically', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'PAST-01',
          name: 'Past Gala',
          venue: 'Old Hall',
          category: 'theatre',
          dateTime: pastIso(2),
          ticketPrice: 30,
          seatsAvailable: 20,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'FUT-02',
          name: 'Later Concert',
          venue: 'Stadium',
          category: 'concert',
          dateTime: futureIso(15),
          ticketPrice: 75,
          seatsAvailable: 200,
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'FUT-01',
          name: 'Soon Conference',
          venue: 'Tech Park',
          category: 'conference',
          dateTime: futureIso(3),
          ticketPrice: 120,
          seatsAvailable: 80,
        });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events[0].eventCode).toBe('FUT-01');
      expect(res.body.events[1].eventCode).toBe('FUT-02');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      const events = [
        {
          eventCode: 'SRCH-1',
          name: 'Indie Rock Live',
          venue: 'Palace Grounds',
          category: 'concert',
          dateTime: futureIso(5),
          ticketPrice: 45,
          seatsAvailable: 100,
        },
        {
          eventCode: 'SRCH-2',
          name: 'AI Developers Conference',
          venue: 'Tech Hub',
          category: 'conference',
          dateTime: futureIso(12),
          ticketPrice: 150,
          seatsAvailable: 60,
        },
        {
          eventCode: 'SRCH-3',
          name: 'Premier Cricket Finals',
          venue: 'National Stadium',
          category: 'sports',
          dateTime: futureIso(25),
          ticketPrice: 85,
          seatsAvailable: 500,
        },
      ];

      for (const evt of events) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(evt);
      }
    });

    it('filters by name, venue, and category', async () => {
      const byName = await request(app)
        .get('/api/events/search?name=Rock')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byName.status).toBe(200);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].eventCode).toBe('SRCH-1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=Stadium')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byVenue.status).toBe(200);
      expect(byVenue.body.events).toHaveLength(1);
      expect(byVenue.body.events[0].eventCode).toBe('SRCH-3');

      const byCategory = await request(app)
        .get('/api/events/search?category=conference')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byCategory.status).toBe(200);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].eventCode).toBe('SRCH-2');
    });

    it('filters by price range and date range', async () => {
      const byPrice = await request(app)
        .get('/api/events/search?minPrice=50&maxPrice=120')
        .set('Authorization', `Bearer ${userToken}`);
      expect(byPrice.status).toBe(200);
      expect(byPrice.body.events).toHaveLength(1);
      expect(byPrice.body.events[0].eventCode).toBe('SRCH-3');

      const start = futureIso(8);
      const end = futureIso(18);
      const byDate = await request(app)
        .get(`/api/events/search?startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(byDate.status).toBe(200);
      expect(byDate.body.events).toHaveLength(1);
      expect(byDate.body.events[0].eventCode).toBe('SRCH-2');
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id', () => {
    let eventId: string;
    let secondEventId: string;

    beforeEach(async () => {
      const res1 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-01',
          name: 'Original Show',
          venue: 'Theatre One',
          category: 'theatre',
          dateTime: futureIso(7),
          ticketPrice: 60,
          seatsAvailable: 40,
        });
      eventId = res1.body.event.id;

      const res2 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-02',
          name: 'Second Show',
          venue: 'Theatre Two',
          category: 'theatre',
          dateTime: futureIso(9),
          ticketPrice: 70,
          seatsAvailable: 50,
        });
      secondEventId = res2.body.event.id;
    });

    it('allows admin to update event details while keeping its own event code', async () => {
      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-01',
          name: 'Updated Grand Show',
          ticketPrice: 65,
        });

      expect(res.status).toBe(200);
      expect(res.body.event.name).toBe('Updated Grand Show');
      expect(res.body.event.ticketPrice).toBe(65);
    });

    it('rejects updating an event code to one belonging to another event', async () => {
      const res = await request(app)
        .put(`/api/events/${secondEventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'UPD-01' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/event code/i);
    });

    it('forbids non-admin from updating or deleting events', async () => {
      const putRes = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked Name' });
      expect(putRes.status).toBe(403);

      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(delRes.status).toBe(403);
    });

    it('allows admin to delete an event and returns 404 for missing id', async () => {
      const delRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);

      const missingRes = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(missingRes.status).toBe(404);
    });
  });

  describe('Event Sorting (sortBy)', () => {
    beforeEach(async () => {
      const items = [
        {
          eventCode: 'SORT-A',
          name: 'Mid Price Show',
          venue: 'Hall 1',
          category: 'concert',
          dateTime: futureIso(10),
          ticketPrice: 75,
          seatsAvailable: 30,
        },
        {
          eventCode: 'SORT-B',
          name: 'Budget Show',
          venue: 'Hall 2',
          category: 'theatre',
          dateTime: futureIso(20),
          ticketPrice: 20,
          seatsAvailable: 100,
        },
        {
          eventCode: 'SORT-C',
          name: 'VIP Show',
          venue: 'Hall 3',
          category: 'conference',
          dateTime: futureIso(5),
          ticketPrice: 200,
          seatsAvailable: 10,
        },
      ];
      for (const item of items) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(item);
      }
    });

    it('sorts events by price_asc, price_desc, and seats_desc', async () => {
      const asc = await request(app)
        .get('/api/events/search?sortBy=price_asc')
        .set('Authorization', `Bearer ${userToken}`);
      expect(asc.status).toBe(200);
      expect(asc.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        'SORT-B',
        'SORT-A',
        'SORT-C',
      ]);

      const desc = await request(app)
        .get('/api/events/search?sortBy=price_desc')
        .set('Authorization', `Bearer ${userToken}`);
      expect(desc.status).toBe(200);
      expect(desc.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        'SORT-C',
        'SORT-A',
        'SORT-B',
      ]);

      const seats = await request(app)
        .get('/api/events?sortBy=seats_desc')
        .set('Authorization', `Bearer ${userToken}`);
      expect(seats.status).toBe(200);
      expect(seats.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        'SORT-B',
        'SORT-A',
        'SORT-C',
      ]);
    });

    it('rejects unsupported sortBy options with 400', async () => {
      const res = await request(app)
        .get('/api/events?sortBy=invalid_sort')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/sortBy/i);
    });
  });
});
