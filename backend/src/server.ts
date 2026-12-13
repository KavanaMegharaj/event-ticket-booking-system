import path from 'node:path';
import dotenv from 'dotenv';
import { createApp } from './app';
import { initDatabase } from './db/database';
import { seedSampleEvents } from './db/seed';

dotenv.config();

const PORT = Number(process.env.PORT) || 4000;
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'event-booking.db');

const db = initDatabase(DB_PATH);
seedSampleEvents(db);

const app = createApp(db);

const server = app.listen(PORT, () => {
  console.log(`Event Ticket Booking API running on http://localhost:${PORT}`);
});

function shutdown(): void {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
