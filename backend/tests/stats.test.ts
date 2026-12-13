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

describe('Admin Event Stats API (GET /api/events/stats)', () => {
  let db: Database.Database;
  let app: Express;
  let dbHandle: TempDbHandle;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    process.env.JWT_SECRET = 'test-jwt-secret-key';
    process.env.ADMIN_REGISTRATION_CODE = 'SECRET-ADMIN-2026';
    dbHandle = createTempDbPath('stats-test');
    db = initDatabase(dbHandle.dbPath);
    app = createApp(db);

    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin',
      email: 'admin@stats.test',
      password: 'Password123!',
      adminCode: 'SECRET-ADMIN-2026',
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'User',
      email: 'user@stats.test',
      password: 'Password123!',
    });
    userToken = userRes.body.token;
  });

  afterEach(() => {
    db.close();
    dbHandle.cleanup();
  });

  it('forbids non-admin users from accessing stats', async () => {
    const res = await request(app)
      .get('/api/events/stats')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(403);
  });

  it('returns aggregated event, seat, ticket, and revenue metrics excluding cancelled bookings', async () => {
    const e1 = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'STAT-1',
        name: 'Future Concert',
        venue: 'Arena',
        category: 'concert',
        dateTime: futureIso(5),
        ticketPrice: 50,
        seatsAvailable: 20,
      });

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'STAT-PAST',
        name: 'Past Event',
        venue: 'Hall',
        category: 'theatre',
        dateTime: pastIso(2),
        ticketPrice: 30,
        seatsAvailable: 10,
      });

    const event1Id = e1.body.event.id;

    // Book 3 tickets (confirmed: $150)
    await request(app)
      .post(`/api/events/${event1Id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    // Book 2 tickets then cancel them (should not count toward revenue or tickets sold)
    const toCancel = await request(app)
      .post(`/api/events/${event1Id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/bookings/${toCancel.body.booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const res = await request(app)
      .get('/api/events/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.stats).toEqual({
      totalEvents: 2,
      upcomingEvents: 1,
      totalSeatsAvailable: 27,
      totalConfirmedBookings: 1,
      totalTicketsSold: 3,
      totalRevenue: 150,
    });
  });
});
