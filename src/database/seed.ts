import { db } from '@/database/sqlite';
import { nowIso } from '@/utils/date';
import { createId } from '@/utils/id';

export async function seedDatabaseIfEmpty(): Promise<void> {
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) AS count FROM boxes;');
  if ((row?.count ?? 0) > 0) {
    return;
  }

  const now = nowIso();
  const boxA = createId('box');
  const boxB = createId('box');

  await db.execAsync('BEGIN TRANSACTION;');
  try {
    await db.runAsync(
      'INSERT INTO boxes (id, name, barcode, photo_uri, location_note, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
      boxA,
      'Box A-03',
      'BOX-A-03',
      null,
      'Garage shelf 2',
      'Frequently used cables and adapters',
      now,
      now
    );

    await db.runAsync(
      'INSERT INTO boxes (id, name, barcode, photo_uri, location_note, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
      boxB,
      'Box K-01',
      'BOX-K-01',
      null,
      'Basement closet',
      'Kitchen overflow',
      now,
      now
    );

    const item1 = createId('item');
    const item2 = createId('item');
    const item3 = createId('item');
    const item4 = createId('item');

    await db.runAsync(
      'INSERT INTO items (id, name, barcode, photo_uri, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?);',
      item1,
      'USB-C Charging Cable',
      'ITEM-USB-C-001',
      null,
      'Red braided cable',
      now,
      now
    );

    await db.runAsync(
      'INSERT INTO items (id, name, barcode, photo_uri, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?);',
      item2,
      'HDMI Adapter',
      null,
      null,
      'Mini HDMI to HDMI',
      now,
      now
    );

    await db.runAsync(
      'INSERT INTO items (id, name, barcode, photo_uri, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?);',
      item3,
      'Spare Measuring Cups',
      null,
      null,
      'White plastic set',
      now,
      now
    );

    await db.runAsync(
      'INSERT INTO items (id, name, barcode, photo_uri, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?);',
      item4,
      'Rolled Oats',
      'ITEM-FOOD-001',
      null,
      'Pantry staple',
      now,
      now
    );

    await db.runAsync(
      `
        INSERT INTO item_locations (id, item_id, box_id, quantity, note, is_primary, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?);
      `,
      createId('loc'),
      item1,
      boxA,
      1,
      null,
      1,
      now,
      now,
      createId('loc'),
      item2,
      boxA,
      1,
      null,
      1,
      now,
      now,
      createId('loc'),
      item3,
      boxB,
      1,
      null,
      1,
      now,
      now
    );

    const foodLoc = createId('loc');
    await db.runAsync(
      `
        INSERT INTO item_locations (id, item_id, box_id, quantity, note, is_primary, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?);
      `,
      foodLoc,
      item4,
      boxB,
      1,
      null,
      1,
      now,
      now
    );

    await db.runAsync(
      `
        INSERT INTO food_profiles (item_id, is_food, default_unit, low_stock_threshold, storage_type, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?);
      `,
      item4,
      1,
      'pcs',
      2,
      'pantry',
      now,
      now
    );

    await db.runAsync(
      `
        INSERT INTO food_batches (id, item_location_id, quantity, unit, expires_at, opened_at, consumed_at, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
      `,
      createId('fb'),
      foodLoc,
      3,
      'pcs',
      new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      null,
      null,
      now,
      now
    );

    await db.runAsync('INSERT INTO item_aliases (item_id, alias) VALUES (?, ?), (?, ?);', item1, 'phone cable', item2, 'video adapter');
    await db.runAsync('INSERT INTO item_tags (item_id, tag) VALUES (?, ?), (?, ?), (?, ?);', item1, 'electronics', item2, 'electronics', item3, 'kitchen');

    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }
}
