import { db } from '@/database/sqlite';
import { FoodProfileEntity, FoodStorageType } from '@/types/entities';
import { nowIso } from '@/utils/date';

interface FoodProfileRow {
  item_id: string;
  is_food: number;
  default_unit: string;
  low_stock_threshold: number | null;
  storage_type: string | null;
  created_at: string;
  updated_at: string;
}

interface SaveFoodProfileInput {
  itemId: string;
  isFood?: boolean;
  defaultUnit?: string;
  lowStockThreshold?: number | null;
  storageType?: FoodStorageType | null;
}

function normalizeUnit(unit: string | undefined): string {
  const cleaned = unit?.trim().toLowerCase();
  return cleaned || 'pcs';
}

function normalizeThreshold(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value)) {
    return null;
  }
  return Math.max(0, Number(value));
}

function mapFoodProfile(row: FoodProfileRow): FoodProfileEntity {
  return {
    itemId: row.item_id,
    isFood: row.is_food === 1,
    defaultUnit: row.default_unit,
    lowStockThreshold: row.low_stock_threshold,
    storageType: (row.storage_type as FoodStorageType | null) ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function getFoodProfile(itemId: string): Promise<FoodProfileEntity | null> {
  const row = await db.getFirstAsync<FoodProfileRow>(
    `
      SELECT *
      FROM food_profiles
      WHERE item_id = ?
      LIMIT 1;
    `,
    itemId
  );

  return row ? mapFoodProfile(row) : null;
}

export async function upsertFoodProfile(input: SaveFoodProfileInput): Promise<FoodProfileEntity> {
  const existing = await getFoodProfile(input.itemId);
  const now = nowIso();

  const next: FoodProfileEntity = {
    itemId: input.itemId,
    isFood: input.isFood ?? existing?.isFood ?? true,
    defaultUnit: normalizeUnit(input.defaultUnit ?? existing?.defaultUnit),
    lowStockThreshold: normalizeThreshold(
      input.lowStockThreshold !== undefined ? input.lowStockThreshold : existing?.lowStockThreshold ?? null
    ),
    storageType: input.storageType !== undefined ? input.storageType : existing?.storageType ?? null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now
  };

  await db.runAsync(
    `
      INSERT INTO food_profiles (
        item_id,
        is_food,
        default_unit,
        low_stock_threshold,
        storage_type,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(item_id) DO UPDATE SET
        is_food = excluded.is_food,
        default_unit = excluded.default_unit,
        low_stock_threshold = excluded.low_stock_threshold,
        storage_type = excluded.storage_type,
        updated_at = excluded.updated_at;
    `,
    next.itemId,
    next.isFood ? 1 : 0,
    next.defaultUnit,
    next.lowStockThreshold,
    next.storageType,
    next.createdAt,
    next.updatedAt
  );

  return next;
}

export async function markItemAsFood(itemId: string, options?: Omit<SaveFoodProfileInput, 'itemId'>): Promise<FoodProfileEntity> {
  return upsertFoodProfile({
    itemId,
    isFood: true,
    defaultUnit: options?.defaultUnit,
    lowStockThreshold: options?.lowStockThreshold,
    storageType: options?.storageType
  });
}
