import { db } from '@/database/sqlite';
import { nowIso } from '@/utils/date';
import { createId } from '@/utils/id';
import { normalizeBarcode } from '@/utils/text';
import { BoxEntity } from '@/types/entities';
import { DuplicateBarcodeError } from '@/repositories/errors';
import { deleteStoredPhoto } from '@/services/image-service';

interface BoxRow {
  id: string;
  name: string;
  barcode: string;
  photo_uri: string | null;
  location_note: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

function mapBox(row: BoxRow): BoxEntity {
  return {
    id: row.id,
    name: row.name,
    barcode: row.barcode,
    photoUri: row.photo_uri,
    locationNote: row.location_note,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function assertUniqueBoxBarcode(barcode: string, excludeId?: string): Promise<void> {
  const normalized = normalizeBarcode(barcode);
  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM boxes WHERE barcode = ? AND (? IS NULL OR id != ?) LIMIT 1;',
    normalized,
    excludeId ?? null,
    excludeId ?? null
  );

  if (existing) {
    throw new DuplicateBarcodeError('box', normalized);
  }
}

export async function listBoxes(): Promise<BoxEntity[]> {
  const rows = await db.getAllAsync<BoxRow>('SELECT * FROM boxes ORDER BY updated_at DESC;');
  return rows.map(mapBox);
}

export async function listRecentlyUpdatedBoxes(limit = 5): Promise<BoxEntity[]> {
  const rows = await db.getAllAsync<BoxRow>('SELECT * FROM boxes ORDER BY updated_at DESC LIMIT ?;', limit);
  return rows.map(mapBox);
}

export async function getBoxById(id: string): Promise<BoxEntity | null> {
  const row = await db.getFirstAsync<BoxRow>('SELECT * FROM boxes WHERE id = ? LIMIT 1;', id);
  return row ? mapBox(row) : null;
}

export async function getBoxByBarcode(barcode: string): Promise<BoxEntity | null> {
  const normalized = normalizeBarcode(barcode);
  const row = await db.getFirstAsync<BoxRow>('SELECT * FROM boxes WHERE barcode = ? LIMIT 1;', normalized);
  return row ? mapBox(row) : null;
}

export async function findBoxesByBarcodePrefix(prefix: string, limit = 3): Promise<BoxEntity[]> {
  const normalized = normalizeBarcode(prefix);
  if (!normalized) {
    return [];
  }

  const rows = await db.getAllAsync<BoxRow>(
    `
      SELECT *
      FROM boxes
      WHERE barcode LIKE ?
      ORDER BY LENGTH(barcode) ASC, barcode ASC
      LIMIT ?;
    `,
    `${normalized}%`,
    limit
  );

  return rows.map(mapBox);
}

interface SaveBoxInput {
  name: string;
  barcode: string;
  photoUri: string | null;
  locationNote: string | null;
  notes: string | null;
}

export async function createBox(input: SaveBoxInput): Promise<BoxEntity> {
  const now = nowIso();
  const box: BoxEntity = {
    id: createId('box'),
    name: input.name.trim(),
    barcode: normalizeBarcode(input.barcode),
    photoUri: input.photoUri,
    locationNote: input.locationNote,
    notes: input.notes,
    createdAt: now,
    updatedAt: now
  };

  await assertUniqueBoxBarcode(box.barcode);

  await db.runAsync(
    'INSERT INTO boxes (id, name, barcode, photo_uri, location_note, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
    box.id,
    box.name,
    box.barcode,
    box.photoUri,
    box.locationNote,
    box.notes,
    box.createdAt,
    box.updatedAt
  );

  return box;
}

export async function updateBox(id: string, input: SaveBoxInput): Promise<BoxEntity | null> {
  const existing = await getBoxById(id);
  if (!existing) {
    return null;
  }

  const updated: BoxEntity = {
    ...existing,
    name: input.name.trim(),
    barcode: normalizeBarcode(input.barcode),
    photoUri: input.photoUri,
    locationNote: input.locationNote,
    notes: input.notes,
    updatedAt: nowIso()
  };

  await assertUniqueBoxBarcode(updated.barcode, id);

  await db.runAsync(
    'UPDATE boxes SET name = ?, barcode = ?, photo_uri = ?, location_note = ?, notes = ?, updated_at = ? WHERE id = ?;',
    updated.name,
    updated.barcode,
    updated.photoUri,
    updated.locationNote,
    updated.notes,
    updated.updatedAt,
    id
  );

  if (existing.photoUri !== updated.photoUri) {
    await deleteStoredPhoto(existing.photoUri);
  }

  return updated;
}

export async function deleteBox(id: string): Promise<void> {
  const existing = await db.getFirstAsync<{ photo_uri: string | null }>(
    'SELECT photo_uri FROM boxes WHERE id = ? LIMIT 1;',
    id
  );
  await db.runAsync('DELETE FROM boxes WHERE id = ?;', id);
  await deleteStoredPhoto(existing?.photo_uri);
}

export async function countItemsForBox(boxId: string): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(DISTINCT item_id) AS count FROM item_locations WHERE box_id = ?;',
    boxId
  );
  return row?.count ?? 0;
}
