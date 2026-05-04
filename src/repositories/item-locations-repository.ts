import { db } from '@/database/sqlite';
import { ItemLocationEntity } from '@/types/entities';
import { nowIso } from '@/utils/date';
import { createId } from '@/utils/id';

interface ItemLocationRow {
  id: string;
  item_id: string;
  box_id: string;
  quantity: number;
  note: string | null;
  is_primary: number;
  created_at: string;
  updated_at: string;
}

function mapItemLocation(row: ItemLocationRow): ItemLocationEntity {
  return {
    id: row.id,
    itemId: row.item_id,
    boxId: row.box_id,
    quantity: row.quantity,
    note: row.note,
    isPrimary: row.is_primary === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function listLocationsForItem(itemId: string): Promise<ItemLocationEntity[]> {
  const rows = await db.getAllAsync<ItemLocationRow>(
    `
      SELECT *
      FROM item_locations
      WHERE item_id = ?
      ORDER BY is_primary DESC, updated_at DESC;
    `,
    itemId
  );
  return rows.map(mapItemLocation);
}

export async function listLocationsForBox(boxId: string): Promise<ItemLocationEntity[]> {
  const rows = await db.getAllAsync<ItemLocationRow>(
    `
      SELECT *
      FROM item_locations
      WHERE box_id = ?
      ORDER BY updated_at DESC;
    `,
    boxId
  );
  return rows.map(mapItemLocation);
}

export async function setPrimaryLocation(itemId: string, boxId: string): Promise<boolean> {
  const existing = await db.getFirstAsync<{ id: string }>(
    `
      SELECT id
      FROM item_locations
      WHERE item_id = ? AND box_id = ?
      LIMIT 1;
    `,
    itemId,
    boxId
  );

  if (!existing) {
    return false;
  }

  const now = nowIso();
  await db.execAsync('BEGIN TRANSACTION;');
  try {
    await db.runAsync('UPDATE item_locations SET is_primary = 0, updated_at = ? WHERE item_id = ?;', now, itemId);
    await db.runAsync(
      'UPDATE item_locations SET is_primary = 1, updated_at = ? WHERE item_id = ? AND box_id = ?;',
      now,
      itemId,
      boxId
    );
    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }

  return true;
}

interface AssignItemToBoxInput {
  itemId: string;
  boxId: string;
  quantity?: number;
  note?: string | null;
  makePrimary?: boolean;
}

export async function assignItemToBox(input: AssignItemToBoxInput): Promise<ItemLocationEntity> {
  const quantity = Math.max(1, input.quantity ?? 1);
  const note = input.note ?? null;
  const now = nowIso();

  const existing = await db.getFirstAsync<ItemLocationRow>(
    `
      SELECT *
      FROM item_locations
      WHERE item_id = ? AND box_id = ?
      LIMIT 1;
    `,
    input.itemId,
    input.boxId
  );

  const totalLocationsRow = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM item_locations WHERE item_id = ?;',
    input.itemId
  );
  const hasExistingLocations = (totalLocationsRow?.count ?? 0) > 0;
  const shouldBePrimary = Boolean(input.makePrimary) || !hasExistingLocations;

  await db.execAsync('BEGIN TRANSACTION;');
  try {
    if (shouldBePrimary) {
      await db.runAsync('UPDATE item_locations SET is_primary = 0, updated_at = ? WHERE item_id = ?;', now, input.itemId);
    }

    if (existing) {
      await db.runAsync(
        `
          UPDATE item_locations
          SET quantity = ?, note = ?, is_primary = ?, updated_at = ?
          WHERE item_id = ? AND box_id = ?;
        `,
        quantity,
        note,
        shouldBePrimary ? 1 : existing.is_primary,
        now,
        input.itemId,
        input.boxId
      );
    } else {
      await db.runAsync(
        `
          INSERT INTO item_locations
          (id, item_id, box_id, quantity, note, is_primary, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?);
        `,
        createId('loc'),
        input.itemId,
        input.boxId,
        quantity,
        note,
        shouldBePrimary ? 1 : 0,
        now,
        now
      );
    }

    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }

  const updated = await db.getFirstAsync<ItemLocationRow>(
    `
      SELECT *
      FROM item_locations
      WHERE item_id = ? AND box_id = ?
      LIMIT 1;
    `,
    input.itemId,
    input.boxId
  );

  if (!updated) {
    throw new Error('Failed to persist item location assignment.');
  }

  return mapItemLocation(updated);
}

export async function removeItemLocation(itemId: string, boxId: string): Promise<void> {
  const now = nowIso();

  await db.execAsync('BEGIN TRANSACTION;');
  try {
    await db.runAsync('DELETE FROM item_locations WHERE item_id = ? AND box_id = ?;', itemId, boxId);

    const remaining = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM item_locations WHERE item_id = ?;',
      itemId
    );

    if ((remaining?.count ?? 0) > 0) {
      const primary = await db.getFirstAsync<{ id: string }>(
        'SELECT id FROM item_locations WHERE item_id = ? AND is_primary = 1 LIMIT 1;',
        itemId
      );

      if (!primary) {
        await db.runAsync(
          `
            UPDATE item_locations
            SET is_primary = 1, updated_at = ?
            WHERE id = (
              SELECT id
              FROM item_locations
              WHERE item_id = ?
              ORDER BY updated_at DESC
              LIMIT 1
            );
          `,
          now,
          itemId
        );
      }
    }

    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }
}
