import { db } from '@/database/sqlite';
import { assignItemToBox } from '@/repositories/item-locations-repository';
import { DuplicateBarcodeError } from '@/repositories/errors';
import { setLastUsedBoxId } from '@/repositories/settings-repository';
import { deleteStoredPhoto } from '@/services/image-service';
import {
  BoxEntity,
  ItemEntity,
  ItemInBoxSummary,
  ItemLocationWithBox,
  ItemWithBox,
  ItemWorkspaceSummary
} from '@/types/entities';
import { nowIso } from '@/utils/date';
import { createId } from '@/utils/id';
import { normalizeBarcode, splitCsvList } from '@/utils/text';

interface ItemRow {
  id: string;
  name: string;
  barcode: string | null;
  photo_uri: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface ItemLocationWithBoxRow {
  location_id: string;
  item_id: string;
  box_id: string;
  quantity: number;
  note: string | null;
  is_primary: number;
  location_created_at: string;
  location_updated_at: string;
  box_name: string;
  box_barcode: string;
  box_photo_uri: string | null;
  box_location_note: string | null;
  box_notes: string | null;
  box_created_at: string;
  box_updated_at: string;
}

interface ItemInBoxSummaryRow extends ItemRow {
  location_count: number;
  is_primary_in_box: number;
}

interface ItemWorkspaceSummaryRow extends ItemRow {
  primary_box_id: string | null;
  primary_box_name: string | null;
  primary_box_barcode: string | null;
  location_count: number;
  is_food: number | null;
}

function mapItem(row: ItemRow): ItemEntity {
  return {
    id: row.id,
    name: row.name,
    barcode: row.barcode,
    photoUri: row.photo_uri,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapBoxFromLocation(row: ItemLocationWithBoxRow): BoxEntity {
  return {
    id: row.box_id,
    name: row.box_name,
    barcode: row.box_barcode,
    photoUri: row.box_photo_uri,
    locationNote: row.box_location_note,
    notes: row.box_notes,
    createdAt: row.box_created_at,
    updatedAt: row.box_updated_at
  };
}

function mapItemLocationWithBox(row: ItemLocationWithBoxRow): ItemLocationWithBox {
  return {
    id: row.location_id,
    itemId: row.item_id,
    boxId: row.box_id,
    quantity: row.quantity,
    note: row.note,
    isPrimary: row.is_primary === 1,
    createdAt: row.location_created_at,
    updatedAt: row.location_updated_at,
    box: mapBoxFromLocation(row)
  };
}

async function assertUniqueItemBarcode(barcode: string, excludeId?: string): Promise<void> {
  const normalized = normalizeBarcode(barcode);
  if (!normalized) {
    return;
  }

  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM items WHERE barcode = ? AND (? IS NULL OR id != ?) LIMIT 1;',
    normalized,
    excludeId ?? null,
    excludeId ?? null
  );

  if (existing) {
    throw new DuplicateBarcodeError('item', normalized);
  }
}

async function getAliases(itemId: string): Promise<string[]> {
  const rows = await db.getAllAsync<{ alias: string }>('SELECT alias FROM item_aliases WHERE item_id = ? ORDER BY alias ASC;', itemId);
  return rows.map((row) => row.alias);
}

async function getTags(itemId: string): Promise<string[]> {
  const rows = await db.getAllAsync<{ tag: string }>('SELECT tag FROM item_tags WHERE item_id = ? ORDER BY tag ASC;', itemId);
  return rows.map((row) => row.tag);
}

async function replaceAliasesAndTags(itemId: string, aliases: string[], tags: string[]): Promise<void> {
  await db.runAsync('DELETE FROM item_aliases WHERE item_id = ?;', itemId);
  await db.runAsync('DELETE FROM item_tags WHERE item_id = ?;', itemId);

  for (const alias of aliases) {
    await db.runAsync('INSERT INTO item_aliases (item_id, alias) VALUES (?, ?);', itemId, alias);
  }

  for (const tag of tags) {
    await db.runAsync('INSERT INTO item_tags (item_id, tag) VALUES (?, ?);', itemId, tag);
  }
}

async function getItemLocationsWithBoxes(itemId: string): Promise<ItemLocationWithBox[]> {
  const rows = await db.getAllAsync<ItemLocationWithBoxRow>(
    `
      SELECT
        l.id AS location_id,
        l.item_id,
        l.box_id,
        l.quantity,
        l.note,
        l.is_primary,
        l.created_at AS location_created_at,
        l.updated_at AS location_updated_at,
        b.name AS box_name,
        b.barcode AS box_barcode,
        b.photo_uri AS box_photo_uri,
        b.location_note AS box_location_note,
        b.notes AS box_notes,
        b.created_at AS box_created_at,
        b.updated_at AS box_updated_at
      FROM item_locations l
      INNER JOIN boxes b ON b.id = l.box_id
      WHERE l.item_id = ?
      ORDER BY l.is_primary DESC, l.updated_at DESC;
    `,
    itemId
  );

  return rows.map(mapItemLocationWithBox);
}

export async function listItemsByBoxId(boxId: string): Promise<ItemEntity[]> {
  const rows = await db.getAllAsync<ItemRow>(
    `
      SELECT i.*
      FROM items i
      INNER JOIN item_locations l ON l.item_id = i.id
      WHERE l.box_id = ?
      ORDER BY i.name ASC;
    `,
    boxId
  );
  return rows.map(mapItem);
}

export async function listItemSummariesByBoxId(boxId: string): Promise<ItemInBoxSummary[]> {
  const rows = await db.getAllAsync<ItemInBoxSummaryRow>(
    `
      SELECT
        i.*,
        COUNT(DISTINCT l2.box_id) AS location_count,
        MAX(CASE WHEN l.is_primary = 1 THEN 1 ELSE 0 END) AS is_primary_in_box
      FROM items i
      INNER JOIN item_locations l ON l.item_id = i.id AND l.box_id = ?
      LEFT JOIN item_locations l2 ON l2.item_id = i.id
      GROUP BY i.id
      ORDER BY i.name ASC;
    `,
    boxId
  );

  return rows.map((row) => ({
    item: mapItem(row),
    locationCount: row.location_count ?? 0,
    isPrimaryInBox: row.is_primary_in_box === 1
  }));
}

export async function listItemWorkspaceSummaries(): Promise<ItemWorkspaceSummary[]> {
  const rows = await db.getAllAsync<ItemWorkspaceSummaryRow>(
    `
      SELECT
        i.*,
        MAX(CASE WHEN l.is_primary = 1 THEN b.id END) AS primary_box_id,
        MAX(CASE WHEN l.is_primary = 1 THEN b.name END) AS primary_box_name,
        MAX(CASE WHEN l.is_primary = 1 THEN b.barcode END) AS primary_box_barcode,
        COUNT(DISTINCT l.box_id) AS location_count,
        COALESCE(MAX(fp.is_food), 0) AS is_food
      FROM items i
      LEFT JOIN item_locations l ON l.item_id = i.id
      LEFT JOIN boxes b ON b.id = l.box_id
      LEFT JOIN food_profiles fp ON fp.item_id = i.id AND fp.is_food = 1
      GROUP BY i.id
      ORDER BY lower(i.name) ASC;
    `
  );

  return rows.map((row) => ({
    item: mapItem(row),
    primaryLocation: row.primary_box_id && row.primary_box_name && row.primary_box_barcode
      ? {
          id: row.primary_box_id,
          name: row.primary_box_name,
          barcode: row.primary_box_barcode
        }
      : null,
    locationCount: row.location_count ?? 0,
    isFood: row.is_food === 1
  }));
}

export async function getItemById(itemId: string): Promise<ItemWithBox | null> {
  const row = await db.getFirstAsync<ItemRow>('SELECT * FROM items WHERE id = ? LIMIT 1;', itemId);
  if (!row) {
    return null;
  }

  const [aliases, tags, locations] = await Promise.all([
    getAliases(itemId),
    getTags(itemId),
    getItemLocationsWithBoxes(itemId)
  ]);

  return {
    item: mapItem(row),
    box: locations[0]?.box ?? null,
    locations,
    aliases,
    tags
  };
}

export async function getItemByBarcode(barcode: string): Promise<ItemWithBox | null> {
  const normalized = normalizeBarcode(barcode);
  if (!normalized) {
    return null;
  }

  const row = await db.getFirstAsync<ItemRow>('SELECT * FROM items WHERE barcode = ? LIMIT 1;', normalized);
  if (!row) {
    return null;
  }

  return getItemById(row.id);
}

export async function findItemsByBarcodePrefix(prefix: string, limit = 3): Promise<ItemWithBox[]> {
  const normalized = normalizeBarcode(prefix);
  if (!normalized) {
    return [];
  }

  const rows = await db.getAllAsync<{ id: string }>(
    `
      SELECT id
      FROM items
      WHERE barcode LIKE ?
      ORDER BY LENGTH(barcode) ASC, barcode ASC
      LIMIT ?;
    `,
    `${normalized}%`,
    limit
  );

  const results = await Promise.all(rows.map(async (row) => getItemById(row.id)));
  return results.filter((entry): entry is ItemWithBox => entry !== null);
}

interface SaveItemInput {
  name: string;
  barcode: string | null;
  photoUri: string | null;
  notes: string | null;
  initialBoxId: string | null;
  aliases: string[];
  tags: string[];
}

function cleanList(values: string[]): string[] {
  return values.map((value) => value.trim()).filter(Boolean);
}

export function parseAliasesAndTags(aliasesText: string, tagsText: string): { aliases: string[]; tags: string[] } {
  return {
    aliases: cleanList(splitCsvList(aliasesText)),
    tags: cleanList(splitCsvList(tagsText))
  };
}

export async function createItem(input: SaveItemInput): Promise<ItemEntity> {
  const now = nowIso();
  const barcode = input.barcode ? normalizeBarcode(input.barcode) : null;

  if (barcode) {
    await assertUniqueItemBarcode(barcode);
  }

  const item: ItemEntity = {
    id: createId('item'),
    name: input.name.trim(),
    barcode,
    photoUri: input.photoUri,
    notes: input.notes,
    createdAt: now,
    updatedAt: now
  };

  await db.execAsync('BEGIN TRANSACTION;');
  try {
    await db.runAsync(
      'INSERT INTO items (id, name, barcode, photo_uri, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?);',
      item.id,
      item.name,
      item.barcode,
      item.photoUri,
      item.notes,
      item.createdAt,
      item.updatedAt
    );

    await replaceAliasesAndTags(item.id, cleanList(input.aliases), cleanList(input.tags));
    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }

  if (input.initialBoxId) {
    await assignItemToBox({
      itemId: item.id,
      boxId: input.initialBoxId,
      makePrimary: true
    });
    await setLastUsedBoxId(input.initialBoxId);
  }

  return item;
}

export async function updateItem(itemId: string, input: SaveItemInput): Promise<ItemEntity | null> {
  const existing = await getItemById(itemId);
  if (!existing) {
    return null;
  }

  const barcode = input.barcode ? normalizeBarcode(input.barcode) : null;
  if (barcode) {
    await assertUniqueItemBarcode(barcode, itemId);
  }

  const updated: ItemEntity = {
    ...existing.item,
    name: input.name.trim(),
    barcode,
    photoUri: input.photoUri,
    notes: input.notes,
    updatedAt: nowIso()
  };

  await db.execAsync('BEGIN TRANSACTION;');
  try {
    await db.runAsync(
      'UPDATE items SET name = ?, barcode = ?, photo_uri = ?, notes = ?, updated_at = ? WHERE id = ?;',
      updated.name,
      updated.barcode,
      updated.photoUri,
      updated.notes,
      updated.updatedAt,
      itemId
    );

    await replaceAliasesAndTags(itemId, cleanList(input.aliases), cleanList(input.tags));
    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }

  if (existing.item.photoUri !== updated.photoUri) {
    await deleteStoredPhoto(existing.item.photoUri);
  }

  if (input.initialBoxId) {
    await assignItemToBox({
      itemId,
      boxId: input.initialBoxId,
      makePrimary: true
    });
    await setLastUsedBoxId(input.initialBoxId);
  }

  return updated;
}

export async function deleteItem(itemId: string): Promise<void> {
  const existing = await db.getFirstAsync<{ photo_uri: string | null }>(
    'SELECT photo_uri FROM items WHERE id = ? LIMIT 1;',
    itemId
  );
  await db.runAsync('DELETE FROM items WHERE id = ?;', itemId);
  await deleteStoredPhoto(existing?.photo_uri);
}
