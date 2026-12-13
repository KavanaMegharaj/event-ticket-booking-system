import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface TempDbHandle {
  dbPath: string;
  cleanup: () => void;
}

export function createTempDbPath(prefix = 'event-booking-test'): TempDbHandle {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `${prefix}-`));
  const dbPath = path.join(dir, 'test.db');

  return {
    dbPath,
    cleanup: () => {
      if (fs.existsSync(dir)) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    },
  };
}
