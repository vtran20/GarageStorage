import * as FileSystem from 'expo-file-system/legacy';
import { db } from '@/database/sqlite';
import { isStoredPhotoPath, storeOptimizedPhotoFromUri } from '@/services/image-service';

type PhotoTable = 'items' | 'boxes';

interface PhotoReferenceRow {
  id: string;
  photo_uri: string | null;
}

interface PhotoReference extends PhotoReferenceRow {
  table: PhotoTable;
}

function relativePathFromCurrentDocumentDirectory(photoUri: string): string | null {
  if (!FileSystem.documentDirectory || !photoUri.startsWith(FileSystem.documentDirectory)) {
    return null;
  }

  const relativePath = photoUri.slice(FileSystem.documentDirectory.length);
  return isStoredPhotoPath(relativePath) ? relativePath : null;
}

async function updatePhotoReference(reference: PhotoReference, photoUri: string): Promise<void> {
  const sql = reference.table === 'items'
    ? 'UPDATE items SET photo_uri = ? WHERE id = ? AND photo_uri = ?;'
    : 'UPDATE boxes SET photo_uri = ? WHERE id = ? AND photo_uri = ?;';

  await db.runAsync(sql, photoUri, reference.id, reference.photo_uri);
}

async function repairPhotoReference(reference: PhotoReference): Promise<void> {
  const photoUri = reference.photo_uri;
  if (!photoUri || isStoredPhotoPath(photoUri)) {
    return;
  }

  const relativePath = relativePathFromCurrentDocumentDirectory(photoUri);
  if (relativePath) {
    await updatePhotoReference(reference, relativePath);
    return;
  }

  if (!photoUri.startsWith('file://')) {
    return;
  }

  const info = await FileSystem.getInfoAsync(photoUri);
  if (!info.exists || info.isDirectory) {
    return;
  }

  const repairedPhotoUri = await storeOptimizedPhotoFromUri(photoUri);
  await updatePhotoReference(reference, repairedPhotoUri);
}

export async function repairPhotoReferences(): Promise<void> {
  const [itemRows, boxRows] = await Promise.all([
    db.getAllAsync<PhotoReferenceRow>('SELECT id, photo_uri FROM items WHERE photo_uri IS NOT NULL;'),
    db.getAllAsync<PhotoReferenceRow>('SELECT id, photo_uri FROM boxes WHERE photo_uri IS NOT NULL;')
  ]);

  const references: PhotoReference[] = [
    ...itemRows.map((row) => ({ ...row, table: 'items' as const })),
    ...boxRows.map((row) => ({ ...row, table: 'boxes' as const }))
  ];

  for (const reference of references) {
    try {
      await repairPhotoReference(reference);
    } catch (error) {
      // Photo repair is best-effort. A broken legacy URI should not block app startup.
    }
  }
}
