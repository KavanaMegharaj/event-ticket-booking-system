import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { initDatabase } from '../src/db/database';
import type Database from 'better-sqlite3';
import type { Express } from 'express';
import { createTempDbPath, TempDbHandle } from './helpers/testDb';

describe('Authentication API (/api/auth)', () => {
  let db: Database.Database;
  let app: Express;
  let dbHandle: TempDbHandle;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-jwt-secret-key';
    process.env.ADMIN_REGISTRATION_CODE = 'SECRET-ADMIN-2026';
    dbHandle = createTempDbPath('auth-test');
    db = initDatabase(dbHandle.dbPath);
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
    dbHandle.cleanup();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user and returns a JWT token without password hash', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice Johnson',
          email: 'alice@example.com',
          password: 'Password123!',
        });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeTypeOf('string');
      expect(res.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(res.body.user.id).toBeTypeOf('string');
      expect(res.body.user.passwordHash).toBeUndefined();
      expect(res.body.user.password_hash).toBeUndefined();
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'Password123!',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Two',
        email: 'ALICE@example.com',
        password: 'Password123!',
      });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already exists/i);
    });

    it('rejects invalid input (bad email, short password, missing name)', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: '',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('ignores arbitrary role escalation without valid adminCode', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Sneaky User',
        email: 'sneaky@example.com',
        password: 'Password123!',
        role: 'admin',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('allows registering an admin when matching adminCode is provided', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'New Admin',
        email: 'newadmin@example.com',
        password: 'Password123!',
        adminCode: 'SECRET-ADMIN-2026',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('admin');
    });

    it('rejects registration with an invalid adminCode', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Fake Admin',
        email: 'fakeadmin@example.com',
        password: 'Password123!',
        adminCode: 'WRONG-CODE',
      });

      expect(res.status).toBe(403);
      expect(res.body.error).toMatch(/admin/i);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'SecurePass99!',
      });
    });

    it('logs in a registered user and returns a valid JWT token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'SecurePass99!',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeTypeOf('string');
      expect(res.body.user).toMatchObject({
        name: 'Bob Smith',
        email: 'bob@example.com',
        role: 'user',
      });
    });

    it('rejects wrong password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'WrongPassword!',
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid/i);
    });

    it('rejects non-existent user with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'SecurePass99!',
      });

      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid/i);
    });
  });

  describe('JWT Protection', () => {
    it('rejects protected requests without Authorization header', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('rejects protected requests with malformed or invalid JWT', async () => {
      const res = await request(app)
        .get('/api/events')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(res.status).toBe(401);
    });
  });
});
