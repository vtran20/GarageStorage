jest.mock('@/database/sqlite', () => ({
  db: {
    execAsync: jest.fn(),
    getAllAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    runAsync: jest.fn()
  }
}));

jest.mock('expo-document-picker', () => ({
  getDocumentAsync: jest.fn()
}));

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file://documents/',
  EncodingType: { UTF8: 'utf8', Base64: 'base64' },
  makeDirectoryAsync: jest.fn(async () => undefined),
  writeAsStringAsync: jest.fn(async () => undefined),
  readAsStringAsync: jest.fn(async () => '')
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => false),
  shareAsync: jest.fn(async () => undefined)
}));

import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { CURRENT_SCHEMA_VERSION } from '@/database/migrations';
import { db } from '@/database/sqlite';
import { exportBackupToJsonAndShare, importBackupFromPicker } from '@/services/backup-service';

type DbMock = jest.Mocked<typeof db>;
type FileSystemMock = jest.Mocked<typeof FileSystem>;
type SharingMock = jest.Mocked<typeof Sharing>;
type DocumentPickerMock = jest.Mocked<typeof DocumentPicker>;

function createBackupPayload(schemaVersion: number, overrides: Record<string, unknown> = {}) {
  return {
    schemaVersion,
    exportedAt: '2026-04-23T00:00:00.000Z',
    boxes: [],
    items: [],
    itemLocations: [],
    foodProfiles: [],
    foodBatches: [],
    itemAliases: [],
    itemTags: [],
    recentSearches: [],
    settings: [],
    ...overrides
  };
}

describe('backup-service', () => {
  const mockedDb = db as DbMock;
  const mockedFileSystem = FileSystem as unknown as FileSystemMock;
  const mockedSharing = Sharing as unknown as SharingMock;
  const mockedDocumentPicker = DocumentPicker as unknown as DocumentPickerMock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedFileSystem.makeDirectoryAsync.mockReset();
    mockedFileSystem.writeAsStringAsync.mockReset();
    mockedFileSystem.readAsStringAsync.mockReset();
    mockedDb.execAsync.mockResolvedValue(undefined);
    mockedDb.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
    mockedDb.getAllAsync.mockResolvedValue([]);
    mockedDb.getFirstAsync.mockResolvedValue(null);
    mockedFileSystem.makeDirectoryAsync.mockResolvedValue(undefined);
    mockedFileSystem.writeAsStringAsync.mockResolvedValue(undefined);
    mockedFileSystem.readAsStringAsync.mockResolvedValue('');
    mockedSharing.isAvailableAsync.mockResolvedValue(false);
    mockedSharing.shareAsync.mockResolvedValue(undefined);
    mockedDocumentPicker.getDocumentAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file://picked-backup.json' }]
    } as Awaited<ReturnType<typeof DocumentPicker.getDocumentAsync>>);
  });

  it('exports backup with current schema version', async () => {
    mockedDb.getAllAsync
      .mockResolvedValueOnce([{ id: 'box_1' }])
      .mockResolvedValueOnce([{ id: 'item_1' }])
      .mockResolvedValueOnce([{ id: 'loc_1' }])
      .mockResolvedValueOnce([{ item_id: 'item_1' }])
      .mockResolvedValueOnce([{ id: 'batch_1' }])
      .mockResolvedValueOnce([{ alias: 'cable' }])
      .mockResolvedValueOnce([{ tag: 'electronics' }])
      .mockResolvedValueOnce([{ query: 'adapter' }])
      .mockResolvedValueOnce([{ key: 'scan_auto_enabled', value: '1' }]);

    const outputUri = await exportBackupToJsonAndShare();

    expect(outputUri).toContain('stowcue-backup-');
    expect(mockedFileSystem.writeAsStringAsync).toHaveBeenCalledTimes(1);

    const rawPayload = mockedFileSystem.writeAsStringAsync.mock.calls[0]?.[1];
    const parsedPayload = typeof rawPayload === 'string' ? JSON.parse(rawPayload) : null;
    expect(parsedPayload?.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('exports app-owned photos inside the backup payload', async () => {
    mockedDb.getAllAsync
      .mockResolvedValueOnce([{ id: 'box_1', photo_uri: 'photos/box_1.jpg' }])
      .mockResolvedValueOnce([{ id: 'item_1', photo_uri: 'photos/item_1.jpg' }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);
    mockedFileSystem.readAsStringAsync
      .mockResolvedValueOnce('box-photo-base64')
      .mockResolvedValueOnce('item-photo-base64');

    await exportBackupToJsonAndShare();

    const rawPayload = mockedFileSystem.writeAsStringAsync.mock.calls[0]?.[1];
    const parsedPayload = typeof rawPayload === 'string' ? JSON.parse(rawPayload) : null;

    expect(mockedFileSystem.readAsStringAsync).toHaveBeenCalledWith('file://documents/photos/box_1.jpg', {
      encoding: FileSystem.EncodingType.Base64
    });
    expect(mockedFileSystem.readAsStringAsync).toHaveBeenCalledWith('file://documents/photos/item_1.jpg', {
      encoding: FileSystem.EncodingType.Base64
    });
    expect(parsedPayload?.photos).toEqual([
      {
        path: 'photos/box_1.jpg',
        mimeType: 'image/jpeg',
        base64: 'box-photo-base64'
      },
      {
        path: 'photos/item_1.jpg',
        mimeType: 'image/jpeg',
        base64: 'item-photo-base64'
      }
    ]);
  });

  it('rejects import when backup schema version does not match current schema', async () => {
    mockedFileSystem.readAsStringAsync.mockResolvedValueOnce(
      JSON.stringify(createBackupPayload(CURRENT_SCHEMA_VERSION - 1))
    );

    await expect(importBackupFromPicker()).rejects.toThrow(
      `Backup schema version ${CURRENT_SCHEMA_VERSION - 1} is not supported. Expected version ${CURRENT_SCHEMA_VERSION}.`
    );
    expect(mockedDb.execAsync).not.toHaveBeenCalled();
  });

  it('imports valid backup payload using transaction workflow', async () => {
    mockedFileSystem.readAsStringAsync.mockResolvedValueOnce(
      JSON.stringify(createBackupPayload(CURRENT_SCHEMA_VERSION))
    );

    await importBackupFromPicker();

    expect(mockedDb.execAsync).toHaveBeenCalledWith('BEGIN TRANSACTION;');
    expect(mockedDb.execAsync).toHaveBeenCalledWith('COMMIT;');
  });

  it('restores photo files from backup before importing database rows', async () => {
    mockedFileSystem.readAsStringAsync.mockResolvedValueOnce(
      JSON.stringify(createBackupPayload(CURRENT_SCHEMA_VERSION, {
        items: [{ id: 'item_1', name: 'Cables', photo_uri: 'photos/item_1.jpg' }],
        photos: [
          {
            path: 'photos/item_1.jpg',
            mimeType: 'image/jpeg',
            base64: 'item-photo-base64'
          }
        ]
      }))
    );

    await importBackupFromPicker();

    expect(mockedFileSystem.makeDirectoryAsync).toHaveBeenCalledWith('file://documents/photos/', {
      intermediates: true
    });
    expect(mockedFileSystem.writeAsStringAsync).toHaveBeenCalledWith(
      'file://documents/photos/item_1.jpg',
      'item-photo-base64',
      { encoding: FileSystem.EncodingType.Base64 }
    );
    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      'INSERT INTO items (id, name, barcode, photo_uri, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?);',
      'item_1',
      'Cables',
      null,
      'photos/item_1.jpg',
      null,
      expect.any(String),
      expect.any(String)
    );
  });
});
