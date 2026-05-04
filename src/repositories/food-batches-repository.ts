import { db } from '@/database/sqlite';
import { FoodBatchEntity, FoodBatchWithContext, FoodLowStockItem } from '@/types/entities';
import { nowIso } from '@/utils/date';
import { createId } from '@/utils/id';

interface FoodBatchRow {
  id: string;
  item_location_id: string;
  quantity: number;
  unit: string;
  expires_at: string | null;
  opened_at: string | null;
  consumed_at: string | null;
  created_at: string;
  updated_at: string;
}

interface FoodBatchWithContextRow {
  batch_id: string;
  item_location_id: string;
  quantity: number;
  unit: string;
  expires_at: string | null;
  opened_at: string | null;
  consumed_at: string | null;
  batch_created_at: string;
  batch_updated_at: string;
  item_id: string;
  item_name: string;
  item_barcode: string | null;
  item_photo_uri: string | null;
  box_id: string;
  box_name: string;
  box_barcode: string;
}

interface FoodLowStockRow {
  item_id: string;
  item_name: string;
  item_barcode: string | null;
  item_photo_uri: string | null;
  total_quantity: number;
  threshold: number;
  unit: string;
}

interface AddFoodBatchInput {
  itemLocationId: string;
  quantity: number;
  unit: string;
  expiresAt?: string | null;
  openedAt?: string | null;
}

function normalizeQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) {
    return 0;
  }
  return Math.max(0, quantity);
}

function normalizeUnit(unit: string): string {
  const cleaned = unit.trim().toLowerCase();
  return cleaned || 'pcs';
}

function mapFoodBatch(row: FoodBatchRow): FoodBatchEntity {
  return {
    id: row.id,
    itemLocationId: row.item_location_id,
    quantity: row.quantity,
    unit: row.unit,
    expiresAt: row.expires_at,
    openedAt: row.opened_at,
    consumedAt: row.consumed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapFoodBatchWithContext(row: FoodBatchWithContextRow): FoodBatchWithContext {
  return {
    batch: {
      id: row.batch_id,
      itemLocationId: row.item_location_id,
      quantity: row.quantity,
      unit: row.unit,
      expiresAt: row.expires_at,
      openedAt: row.opened_at,
      consumedAt: row.consumed_at,
      createdAt: row.batch_created_at,
      updatedAt: row.batch_updated_at
    },
    item: {
      id: row.item_id,
      name: row.item_name,
      barcode: row.item_barcode,
      photoUri: row.item_photo_uri
    },
    location: {
      id: row.box_id,
      name: row.box_name,
      barcode: row.box_barcode
    }
  };
}

async function getFoodBatchById(batchId: string): Promise<FoodBatchEntity | null> {
  const row = await db.getFirstAsync<FoodBatchRow>(
    `
      SELECT *
      FROM food_batches
      WHERE id = ?
      LIMIT 1;
    `,
    batchId
  );

  return row ? mapFoodBatch(row) : null;
}

async function updateFoodBatchQuantity(batchId: string, amount: number): Promise<FoodBatchEntity | null> {
  const current = await getFoodBatchById(batchId);
  if (!current) {
    return null;
  }

  const decreaseBy = normalizeQuantity(amount);
  if (decreaseBy <= 0) {
    return current;
  }

  const nextQuantity = Math.max(0, current.quantity - decreaseBy);
  const now = nowIso();
  const consumedAt = nextQuantity === 0 ? (current.consumedAt ?? now) : null;

  await db.runAsync(
    `
      UPDATE food_batches
      SET quantity = ?, consumed_at = ?, updated_at = ?
      WHERE id = ?;
    `,
    nextQuantity,
    consumedAt,
    now,
    batchId
  );

  return getFoodBatchById(batchId);
}

export async function addFoodBatch(input: AddFoodBatchInput): Promise<FoodBatchEntity> {
  const quantity = normalizeQuantity(input.quantity);
  if (quantity <= 0) {
    throw new Error('Quantity must be greater than zero.');
  }

  const now = nowIso();
  const id = createId('fb');

  await db.runAsync(
    `
      INSERT INTO food_batches (
        id,
        item_location_id,
        quantity,
        unit,
        expires_at,
        opened_at,
        consumed_at,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
    `,
    id,
    input.itemLocationId,
    quantity,
    normalizeUnit(input.unit),
    input.expiresAt ?? null,
    input.openedAt ?? null,
    null,
    now,
    now
  );

  const created = await getFoodBatchById(id);
  if (!created) {
    throw new Error('Failed to create food batch.');
  }

  return created;
}

export async function consumeFoodBatchQuantity(batchId: string, quantity: number): Promise<FoodBatchEntity | null> {
  return updateFoodBatchQuantity(batchId, quantity);
}

export async function discardFoodBatchQuantity(batchId: string, quantity: number): Promise<FoodBatchEntity | null> {
  return updateFoodBatchQuantity(batchId, quantity);
}

export async function listFoodBatchesForItem(itemId: string): Promise<FoodBatchWithContext[]> {
  const rows = await db.getAllAsync<FoodBatchWithContextRow>(
    `
      SELECT
        b.id AS batch_id,
        b.item_location_id,
        b.quantity,
        b.unit,
        b.expires_at,
        b.opened_at,
        b.consumed_at,
        b.created_at AS batch_created_at,
        b.updated_at AS batch_updated_at,
        i.id AS item_id,
        i.name AS item_name,
        i.barcode AS item_barcode,
        i.photo_uri AS item_photo_uri,
        box.id AS box_id,
        box.name AS box_name,
        box.barcode AS box_barcode
      FROM food_batches b
      INNER JOIN item_locations l ON l.id = b.item_location_id
      INNER JOIN items i ON i.id = l.item_id
      INNER JOIN boxes box ON box.id = l.box_id
      WHERE i.id = ?
      ORDER BY
        CASE WHEN b.expires_at IS NULL THEN 1 ELSE 0 END ASC,
        b.expires_at ASC,
        b.updated_at DESC;
    `,
    itemId
  );

  return rows.map(mapFoodBatchWithContext);
}

async function listBatchesByExpiryRange(
  minIso: string | null,
  maxIso: string,
  limit: number
): Promise<FoodBatchWithContext[]> {
  const conditions = [
    'b.consumed_at IS NULL',
    'b.quantity > 0',
    'b.expires_at IS NOT NULL',
    'COALESCE(fp.is_food, 1) = 1'
  ];
  const params: Array<string | number> = [];

  if (minIso) {
    conditions.push('b.expires_at >= ?');
    params.push(minIso);
  }

  conditions.push('b.expires_at < ?');
  params.push(maxIso);
  params.push(limit);

  const rows = await db.getAllAsync<FoodBatchWithContextRow>(
    `
      SELECT
        b.id AS batch_id,
        b.item_location_id,
        b.quantity,
        b.unit,
        b.expires_at,
        b.opened_at,
        b.consumed_at,
        b.created_at AS batch_created_at,
        b.updated_at AS batch_updated_at,
        i.id AS item_id,
        i.name AS item_name,
        i.barcode AS item_barcode,
        i.photo_uri AS item_photo_uri,
        box.id AS box_id,
        box.name AS box_name,
        box.barcode AS box_barcode
      FROM food_batches b
      INNER JOIN item_locations l ON l.id = b.item_location_id
      INNER JOIN items i ON i.id = l.item_id
      INNER JOIN boxes box ON box.id = l.box_id
      LEFT JOIN food_profiles fp ON fp.item_id = i.id
      WHERE ${conditions.join(' AND ')}
      ORDER BY b.expires_at ASC
      LIMIT ?;
    `,
    ...params
  );

  return rows.map(mapFoodBatchWithContext);
}

export async function listExpiredFoodBatches(limit = 60): Promise<FoodBatchWithContext[]> {
  return listBatchesByExpiryRange(null, nowIso(), limit);
}

export async function listExpiringFoodBatches(days = 7, limit = 120): Promise<FoodBatchWithContext[]> {
  const now = new Date();
  const nowValue = now.toISOString();
  const max = new Date(now.getTime() + Math.max(1, days) * 24 * 60 * 60 * 1000).toISOString();
  return listBatchesByExpiryRange(nowValue, max, limit);
}

export async function listLowStockFoodItems(limit = 80): Promise<FoodLowStockItem[]> {
  const rows = await db.getAllAsync<FoodLowStockRow>(
    `
      SELECT
        i.id AS item_id,
        i.name AS item_name,
        i.barcode AS item_barcode,
        i.photo_uri AS item_photo_uri,
        COALESCE(SUM(b.quantity), 0) AS total_quantity,
        fp.low_stock_threshold AS threshold,
        COALESCE(MAX(b.unit), fp.default_unit) AS unit
      FROM food_profiles fp
      INNER JOIN items i ON i.id = fp.item_id
      LEFT JOIN item_locations l ON l.item_id = i.id
      LEFT JOIN food_batches b ON b.item_location_id = l.id AND b.consumed_at IS NULL
      WHERE fp.is_food = 1 AND fp.low_stock_threshold IS NOT NULL
      GROUP BY i.id
      HAVING COALESCE(SUM(b.quantity), 0) < fp.low_stock_threshold
      ORDER BY (fp.low_stock_threshold - COALESCE(SUM(b.quantity), 0)) DESC, i.name ASC
      LIMIT ?;
    `,
    limit
  );

  return rows.map((row) => ({
    item: {
      id: row.item_id,
      name: row.item_name,
      barcode: row.item_barcode,
      photoUri: row.item_photo_uri
    },
    totalQuantity: Number(row.total_quantity ?? 0),
    threshold: Number(row.threshold ?? 0),
    unit: row.unit
  }));
}
