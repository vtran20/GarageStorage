import { runMigrations } from '@/database/migrations';
import { seedDatabaseIfEmpty } from '@/database/seed';
import { db } from '@/database/sqlite';

let initialized = false;

export async function initializeDatabase(): Promise<void> {
  if (initialized) {
    return;
  }

  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync('PRAGMA journal_mode = WAL;');

  await runMigrations();
  await seedDatabaseIfEmpty();

  initialized = true;
}
