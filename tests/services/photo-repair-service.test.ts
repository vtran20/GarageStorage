jest.mock('@/database/sqlite', () => ({
  db: {
    getAllAsync: jest.fn(),
    runAsync: jest.fn()
  }
}));

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file://documents/',
  getInfoAsync: jest.fn()
}));

jest.mock('@/services/image-service', () => ({
  isStoredPhotoPath: (photoUri: string | null | undefined) => typeof photoUri === 'string' && photoUri.startsWith('photos/'),
  storeOptimizedPhotoFromUri: jest.fn(async () => 'photos/repaired.jpg')
}));

import * as FileSystem from 'expo-file-system/legacy';
import { db } from '@/database/sqlite';
import { repairPhotoReferences } from '@/services/photo-repair-service';
import { storeOptimizedPhotoFromUri } from '@/services/image-service';

describe('photo-repair-service', () => {
  const mockedDb = db as jest.Mocked<typeof db>;
  const mockedFileSystem = FileSystem as jest.Mocked<typeof FileSystem>;
  const mockedStoreOptimizedPhotoFromUri = storeOptimizedPhotoFromUri as jest.MockedFunction<typeof storeOptimizedPhotoFromUri>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDb.getAllAsync.mockResolvedValue([]);
    mockedDb.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
    mockedFileSystem.getInfoAsync.mockResolvedValue({
      exists: true,
      isDirectory: false,
      uri: 'file://cache/item.jpg',
      size: 1200,
      modificationTime: 0
    });
    mockedStoreOptimizedPhotoFromUri.mockResolvedValue('photos/repaired.jpg');
  });

  it('moves existing legacy file URIs into app-owned optimized photo storage', async () => {
    mockedDb.getAllAsync
      .mockResolvedValueOnce([{ id: 'item_1', photo_uri: 'file://cache/item.jpg' }])
      .mockResolvedValueOnce([{ id: 'box_1', photo_uri: 'file://documents/photos/box.jpg' }]);

    await repairPhotoReferences();

    expect(mockedStoreOptimizedPhotoFromUri).toHaveBeenCalledWith('file://cache/item.jpg');
    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      'UPDATE items SET photo_uri = ? WHERE id = ? AND photo_uri = ?;',
      'photos/repaired.jpg',
      'item_1',
      'file://cache/item.jpg'
    );
    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      'UPDATE boxes SET photo_uri = ? WHERE id = ? AND photo_uri = ?;',
      'photos/box.jpg',
      'box_1',
      'file://documents/photos/box.jpg'
    );
  });

  it('leaves missing legacy photo files unchanged', async () => {
    mockedDb.getAllAsync
      .mockResolvedValueOnce([{ id: 'item_1', photo_uri: 'file://cache/missing.jpg' }])
      .mockResolvedValueOnce([]);
    mockedFileSystem.getInfoAsync.mockResolvedValueOnce({ exists: false, isDirectory: false, uri: 'file://cache/missing.jpg' });

    await repairPhotoReferences();

    expect(mockedStoreOptimizedPhotoFromUri).not.toHaveBeenCalled();
    expect(mockedDb.runAsync).not.toHaveBeenCalled();
  });
});
