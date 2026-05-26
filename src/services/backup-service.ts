import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { CURRENT_SCHEMA_VERSION } from '@/database/migrations';
import { db } from '@/database/sqlite';
import {
  getStoredPhotoDirectoryUri,
  isStoredPhotoPath,
  resolveStoredPhotoUri
} from '@/services/image-service';

interface BackupPhotoAsset {
  path: string;
  mimeType: 'image/jpeg';
  base64: string;
}

interface BackupPayload {
  schemaVersion: number;
  exportedAt: string;
  photos?: BackupPhotoAsset[];
  boxes: unknown[];
  items: unknown[];
  itemLocations: unknown[];
  foodProfiles: unknown[];
  foodBatches: unknown[];
  itemAliases: unknown[];
  itemTags: unknown[];
  recentSearches: unknown[];
  settings: unknown[];
}

function timestampToken(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function getPhotoPaths(rows: unknown[]): string[] {
  const paths = new Set<string>();

  for (const row of rows) {
    if (!isObject(row)) {
      continue;
    }

    const photoUri = row.photo_uri;
    if (typeof photoUri === 'string' && isStoredPhotoPath(photoUri)) {
      paths.add(photoUri);
    }
  }

  return [...paths];
}

async function createPhotoAssets(rowsWithPhotos: unknown[][]): Promise<BackupPhotoAsset[]> {
  const paths = new Set(rowsWithPhotos.flatMap(getPhotoPaths));
  const photos: BackupPhotoAsset[] = [];

  for (const path of paths) {
    const sourceUri = resolveStoredPhotoUri(path);
    if (!sourceUri) {
      continue;
    }

    try {
      const base64 = await FileSystem.readAsStringAsync(sourceUri, {
        encoding: FileSystem.EncodingType.Base64
      });
      photos.push({
        path,
        mimeType: 'image/jpeg',
        base64
      });
    } catch (error) {
      // Keep backup usable when an old or deleted photo path is already broken.
    }
  }

  return photos;
}

function validatePhotoAsset(value: unknown): value is BackupPhotoAsset {
  if (!isObject(value)) {
    return false;
  }

  return typeof value.path === 'string'
    && isStoredPhotoPath(value.path)
    && value.path.endsWith('.jpg')
    && value.mimeType === 'image/jpeg'
    && typeof value.base64 === 'string';
}

async function restorePhotoAssets(photos: unknown): Promise<void> {
  if (!Array.isArray(photos) || photos.length === 0) {
    return;
  }

  await FileSystem.makeDirectoryAsync(getStoredPhotoDirectoryUri(), { intermediates: true });

  for (const photo of photos) {
    if (!validatePhotoAsset(photo)) {
      continue;
    }

    const destinationUri = resolveStoredPhotoUri(photo.path);
    if (!destinationUri) {
      continue;
    }

    await FileSystem.writeAsStringAsync(destinationUri, photo.base64, {
      encoding: FileSystem.EncodingType.Base64
    });
  }
}

export async function exportBackupToJsonAndShare(): Promise<string> {
  const [boxes, items, itemLocations, foodProfiles, foodBatches, itemAliases, itemTags, recentSearches, settings] = await Promise.all([
    db.getAllAsync('SELECT * FROM boxes;'),
    db.getAllAsync('SELECT * FROM items;'),
    db.getAllAsync('SELECT * FROM item_locations;'),
    db.getAllAsync('SELECT * FROM food_profiles;'),
    db.getAllAsync('SELECT * FROM food_batches;'),
    db.getAllAsync('SELECT * FROM item_aliases;'),
    db.getAllAsync('SELECT * FROM item_tags;'),
    db.getAllAsync('SELECT * FROM recent_searches;'),
    db.getAllAsync('SELECT * FROM settings;')
  ]);
  const photos = await createPhotoAssets([boxes, items]);

  const payload: BackupPayload = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    photos,
    boxes,
    items,
    itemLocations,
    foodProfiles,
    foodBatches,
    itemAliases,
    itemTags,
    recentSearches,
    settings
  };

  const outputUri = `${FileSystem.documentDirectory}stowcue-backup-${timestampToken()}.json`;
  await FileSystem.writeAsStringAsync(outputUri, JSON.stringify(payload, null, 2), {
    encoding: FileSystem.EncodingType.UTF8
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(outputUri, {
      dialogTitle: 'Share StowCue backup'
    });
  }

  return outputUri;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function validateBackupPayload(payload: unknown): payload is BackupPayload {
  if (!isObject(payload)) {
    return false;
  }

  return Array.isArray(payload.boxes)
    && Array.isArray(payload.items)
    && Array.isArray(payload.itemLocations)
    && Array.isArray(payload.foodProfiles)
    && Array.isArray(payload.foodBatches)
    && Array.isArray(payload.itemAliases)
    && Array.isArray(payload.itemTags)
    && Array.isArray(payload.recentSearches)
    && Array.isArray(payload.settings)
    && (payload.photos === undefined || Array.isArray(payload.photos))
    && typeof payload.schemaVersion === 'number';
}

async function wipeAndImport(payload: BackupPayload): Promise<void> {
  const itemLocations = payload.itemLocations;
  const foodProfiles = payload.foodProfiles;
  const foodBatches = payload.foodBatches;
  await db.execAsync('BEGIN TRANSACTION;');
  try {
    await db.execAsync('DELETE FROM food_batches;');
    await db.execAsync('DELETE FROM food_profiles;');
    await db.execAsync('DELETE FROM item_aliases;');
    await db.execAsync('DELETE FROM item_tags;');
    await db.execAsync('DELETE FROM item_locations;');
    await db.execAsync('DELETE FROM items;');
    await db.execAsync('DELETE FROM boxes;');
    await db.execAsync('DELETE FROM recent_searches;');
    await db.execAsync('DELETE FROM settings;');

    for (const row of payload.boxes) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        'INSERT INTO boxes (id, name, barcode, photo_uri, location_note, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
        String(row.id ?? ''),
        String(row.name ?? ''),
        String(row.barcode ?? ''),
        row.photo_uri == null ? null : String(row.photo_uri),
        row.location_note == null ? null : String(row.location_note),
        row.notes == null ? null : String(row.notes),
        String(row.created_at ?? new Date().toISOString()),
        String(row.updated_at ?? new Date().toISOString())
      );
    }

    for (const row of payload.items) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        'INSERT INTO items (id, name, barcode, photo_uri, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?);',
        String(row.id ?? ''),
        String(row.name ?? ''),
        row.barcode == null ? null : String(row.barcode),
        row.photo_uri == null ? null : String(row.photo_uri),
        row.notes == null ? null : String(row.notes),
        String(row.created_at ?? new Date().toISOString()),
        String(row.updated_at ?? new Date().toISOString())
      );
    }

    for (const row of itemLocations) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        `
          INSERT INTO item_locations (id, item_id, box_id, quantity, note, is_primary, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?);
        `,
        String(row.id ?? ''),
        String(row.item_id ?? ''),
        String(row.box_id ?? ''),
        Number.isFinite(Number(row.quantity)) ? Number(row.quantity) : 1,
        row.note == null ? null : String(row.note),
        Number(row.is_primary) === 1 ? 1 : 0,
        String(row.created_at ?? new Date().toISOString()),
        String(row.updated_at ?? new Date().toISOString())
      );
    }

    for (const row of foodProfiles) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        `
          INSERT INTO food_profiles (item_id, is_food, default_unit, low_stock_threshold, storage_type, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?);
        `,
        String(row.item_id ?? ''),
        Number(row.is_food) === 0 ? 0 : 1,
        String(row.default_unit ?? 'pcs'),
        row.low_stock_threshold == null ? null : Number(row.low_stock_threshold),
        row.storage_type == null ? null : String(row.storage_type),
        String(row.created_at ?? new Date().toISOString()),
        String(row.updated_at ?? new Date().toISOString())
      );
    }

    for (const row of foodBatches) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        `
          INSERT INTO food_batches (id, item_location_id, quantity, unit, expires_at, opened_at, consumed_at, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
        `,
        String(row.id ?? ''),
        String(row.item_location_id ?? ''),
        Number.isFinite(Number(row.quantity)) ? Number(row.quantity) : 0,
        String(row.unit ?? 'pcs'),
        row.expires_at == null ? null : String(row.expires_at),
        row.opened_at == null ? null : String(row.opened_at),
        row.consumed_at == null ? null : String(row.consumed_at),
        String(row.created_at ?? new Date().toISOString()),
        String(row.updated_at ?? new Date().toISOString())
      );
    }

    for (const row of payload.itemAliases) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        'INSERT INTO item_aliases (item_id, alias) VALUES (?, ?);',
        String(row.item_id ?? ''),
        String(row.alias ?? '')
      );
    }

    for (const row of payload.itemTags) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        'INSERT INTO item_tags (item_id, tag) VALUES (?, ?);',
        String(row.item_id ?? ''),
        String(row.tag ?? '')
      );
    }

    for (const row of payload.recentSearches) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        'INSERT INTO recent_searches (query, created_at) VALUES (?, ?);',
        String(row.query ?? ''),
        String(row.created_at ?? new Date().toISOString())
      );
    }

    for (const row of payload.settings) {
      if (!isObject(row)) {
        continue;
      }

      await db.runAsync(
        'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?);',
        String(row.key ?? ''),
        String(row.value ?? ''),
        String(row.updated_at ?? new Date().toISOString())
      );
    }

    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }
}

export async function importBackupFromPicker(): Promise<void> {
  const result = await DocumentPicker.getDocumentAsync({
    multiple: false,
    type: 'application/json',
    copyToCacheDirectory: true
  });

  if (result.canceled || !result.assets.length) {
    return;
  }

  const picked = result.assets[0];
  const raw = await FileSystem.readAsStringAsync(picked.uri, {
    encoding: FileSystem.EncodingType.UTF8
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error('Selected file is not valid JSON.');
  }

  if (!validateBackupPayload(parsed)) {
    throw new Error('Backup format is invalid or unsupported.');
  }

  if (parsed.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `Backup schema version ${parsed.schemaVersion} is not supported. Expected version ${CURRENT_SCHEMA_VERSION}.`
    );
  }

  await restorePhotoAssets(parsed.photos);
  await wipeAndImport(parsed);
}
