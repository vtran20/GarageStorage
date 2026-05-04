import { db } from '@/database/sqlite';

interface Migration {
  version: number;
  sql: string;
  manualTransaction?: boolean;
}

export const CURRENT_SCHEMA_VERSION = 4;

const migrations: Migration[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY NOT NULL,
        applied_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS boxes (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        barcode TEXT NOT NULL UNIQUE,
        photo_uri TEXT,
        location_note TEXT,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        barcode TEXT,
        photo_uri TEXT,
        notes TEXT,
        box_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (box_id) REFERENCES boxes(id) ON DELETE SET NULL
      );

      CREATE UNIQUE INDEX IF NOT EXISTS idx_items_barcode_unique
      ON items(barcode)
      WHERE barcode IS NOT NULL;

      CREATE TABLE IF NOT EXISTS item_aliases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_id TEXT NOT NULL,
        alias TEXT NOT NULL,
        FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS item_tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_id TEXT NOT NULL,
        tag TEXT NOT NULL,
        FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS recent_searches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        query TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_items_name ON items(name);
      CREATE INDEX IF NOT EXISTS idx_items_box_id ON items(box_id);
      CREATE INDEX IF NOT EXISTS idx_item_aliases_alias ON item_aliases(alias);
      CREATE INDEX IF NOT EXISTS idx_item_tags_tag ON item_tags(tag);
      CREATE INDEX IF NOT EXISTS idx_recent_searches_query ON recent_searches(query);
    `
  },
  {
    version: 2,
    sql: `
      CREATE TABLE IF NOT EXISTS item_locations (
        id TEXT PRIMARY KEY NOT NULL,
        item_id TEXT NOT NULL,
        box_id TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        note TEXT,
        is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
        FOREIGN KEY (box_id) REFERENCES boxes(id) ON DELETE CASCADE,
        UNIQUE(item_id, box_id)
      );

      CREATE INDEX IF NOT EXISTS idx_item_locations_item_id ON item_locations(item_id);
      CREATE INDEX IF NOT EXISTS idx_item_locations_box_id ON item_locations(box_id);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_item_locations_primary_per_item
      ON item_locations(item_id)
      WHERE is_primary = 1;

      INSERT OR IGNORE INTO item_locations (
        id,
        item_id,
        box_id,
        quantity,
        note,
        is_primary,
        created_at,
        updated_at
      )
      SELECT
        'loc_' || lower(hex(randomblob(8))),
        i.id,
        i.box_id,
        1,
        NULL,
        1,
        i.created_at,
        i.updated_at
      FROM items i
      WHERE i.box_id IS NOT NULL
        AND EXISTS (SELECT 1 FROM boxes b WHERE b.id = i.box_id);
    `
  },
  {
    version: 3,
    manualTransaction: true,
    sql: `
      PRAGMA foreign_keys = OFF;

      BEGIN TRANSACTION;

      INSERT OR IGNORE INTO item_locations (
        id,
        item_id,
        box_id,
        quantity,
        note,
        is_primary,
        created_at,
        updated_at
      )
      SELECT
        'loc_' || lower(hex(randomblob(8))),
        i.id,
        i.box_id,
        1,
        NULL,
        CASE
          WHEN NOT EXISTS (SELECT 1 FROM item_locations l WHERE l.item_id = i.id) THEN 1
          ELSE 0
        END,
        i.created_at,
        i.updated_at
      FROM items i
      WHERE i.box_id IS NOT NULL
        AND EXISTS (SELECT 1 FROM boxes b WHERE b.id = i.box_id);

      CREATE TABLE IF NOT EXISTS items_next (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        barcode TEXT,
        photo_uri TEXT,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      INSERT INTO items_next (
        id,
        name,
        barcode,
        photo_uri,
        notes,
        created_at,
        updated_at
      )
      SELECT
        id,
        name,
        barcode,
        photo_uri,
        notes,
        created_at,
        updated_at
      FROM items;

      DROP TABLE items;
      ALTER TABLE items_next RENAME TO items;

      CREATE UNIQUE INDEX IF NOT EXISTS idx_items_barcode_unique
      ON items(barcode)
      WHERE barcode IS NOT NULL;

      CREATE INDEX IF NOT EXISTS idx_items_name ON items(name);
      DROP INDEX IF EXISTS idx_items_box_id;

      COMMIT;

      PRAGMA foreign_keys = ON;
    `
  },
  {
    version: CURRENT_SCHEMA_VERSION,
    sql: `
      CREATE TABLE IF NOT EXISTS food_profiles (
        item_id TEXT PRIMARY KEY NOT NULL,
        is_food INTEGER NOT NULL DEFAULT 1 CHECK (is_food IN (0, 1)),
        default_unit TEXT NOT NULL DEFAULT 'pcs',
        low_stock_threshold REAL,
        storage_type TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS food_batches (
        id TEXT PRIMARY KEY NOT NULL,
        item_location_id TEXT NOT NULL,
        quantity REAL NOT NULL CHECK (quantity >= 0),
        unit TEXT NOT NULL,
        expires_at TEXT,
        opened_at TEXT,
        consumed_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (item_location_id) REFERENCES item_locations(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_food_batches_expires_at ON food_batches(expires_at);
      CREATE INDEX IF NOT EXISTS idx_food_batches_item_location_id ON food_batches(item_location_id);
      CREATE INDEX IF NOT EXISTS idx_food_batches_consumed_at ON food_batches(consumed_at);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_food_profiles_item_id ON food_profiles(item_id);
    `
  }
];

export async function runMigrations(): Promise<void> {
  await db.execAsync('CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY NOT NULL, applied_at TEXT NOT NULL);');

  const result = await db.getFirstAsync<{ version: number | null }>('SELECT MAX(version) AS version FROM schema_migrations;');
  const currentVersion = result?.version ?? 0;

  for (const migration of migrations) {
    if (migration.version <= currentVersion) {
      continue;
    }

    if (migration.manualTransaction) {
      await db.execAsync(migration.sql);
      await db.runAsync(
        'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?);',
        migration.version,
        new Date().toISOString()
      );
      continue;
    }

    await db.execAsync('BEGIN TRANSACTION;');
    try {
      await db.execAsync(migration.sql);
      await db.runAsync(
        'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?);',
        migration.version,
        new Date().toISOString()
      );
      await db.execAsync('COMMIT;');
    } catch (error) {
      await db.execAsync('ROLLBACK;');
      throw error;
    }
  }
}
