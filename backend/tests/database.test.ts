import fs from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { initDatabase } from '../src/db/database';
import { createTempDbPath, TempDbHandle } from './helpers/testDb';

describe('Database Initialization', () => {
  const handles: TempDbHandle[] = [];

  afterEach(() => {
    while (handles.length > 0) {
      handles.pop()?.cleanup();
    }
  });

  it('creates a persistent SQLite database file and required tables', () => {
    const handle = createTempDbPath('db-init');
    handles.push(handle);

    const db = initDatabase(handle.dbPath);
    try {
      expect(fs.existsSync(handle.dbPath)).toBe(true);

      const tables = db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
        .all() as Array<{ name: string }>;
      const tableNames = tables.map((t) => t.name);

      expect(tableNames).toContain('users');
      expect(tableNames).toContain('events');
      expect(tableNames).toContain('bookings');

      const fkStatus = db.pragma('foreign_keys', { simple: true });
      expect(fkStatus).toBe(1);
    } finally {
      db.close();
    }
  });

  it('seeds a default admin user idempotently', () => {
    const handle = createTempDbPath('db-seed');
    handles.push(handle);

    const db1 = initDatabase(handle.dbPath);
    db1.close();

    const db2 = initDatabase(handle.dbPath);
    try {
      const admins = db2
        .prepare("SELECT id, email, role FROM users WHERE role = 'admin'")
        .all() as Array<{ id: string; email: string; role: string }>;

      expect(admins.length).toBe(1);
      expect(admins[0].email).toBe('admin@eventhub.com');
    } finally {
      db2.close();
    }
  });
});
