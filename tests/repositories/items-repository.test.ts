jest.mock('@/database/sqlite', () => ({
  db: {
    execAsync: jest.fn(),
    getAllAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    runAsync: jest.fn()
  }
}));

jest.mock('@/services/image-service', () => ({
  deleteStoredPhoto: jest.fn(async () => undefined)
}));

import { db } from '@/database/sqlite';
import { deleteStoredPhoto } from '@/services/image-service';
import {
  deleteItem,
  listItemWorkspaceSummaries,
  updateItem
} from '@/repositories/items-repository';

describe('items-repository', () => {
  const mockedDb = db as jest.Mocked<typeof db>;
  const mockedDeleteStoredPhoto = deleteStoredPhoto as jest.MockedFunction<typeof deleteStoredPhoto>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDb.execAsync.mockResolvedValue(undefined);
    mockedDb.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
    mockedDb.getAllAsync.mockResolvedValue([]);
    mockedDb.getFirstAsync.mockResolvedValue(null);
  });

  it('maps item workspace summaries with primary location and food flag', async () => {
    mockedDb.getAllAsync.mockResolvedValueOnce([
      {
        id: 'item_1',
        name: 'Whole Milk',
        barcode: 'MILK-123',
        photo_uri: null,
        notes: null,
        created_at: '2026-04-23T00:00:00.000Z',
        updated_at: '2026-04-23T00:00:00.000Z',
        primary_box_id: 'box_1',
        primary_box_name: 'Kitchen Fridge',
        primary_box_barcode: 'LOC-01',
        location_count: 2,
        is_food: 1
      }
    ]);

    const result = await listItemWorkspaceSummaries();

    expect(result).toEqual([
      {
        item: {
          id: 'item_1',
          name: 'Whole Milk',
          barcode: 'MILK-123',
          photoUri: null,
          notes: null,
          createdAt: '2026-04-23T00:00:00.000Z',
          updatedAt: '2026-04-23T00:00:00.000Z'
        },
        primaryLocation: {
          id: 'box_1',
          name: 'Kitchen Fridge',
          barcode: 'LOC-01'
        },
        locationCount: 2,
        isFood: true
      }
    ]);
  });

  it('deletes the previous stored photo after replacing an item photo', async () => {
    mockedDb.getFirstAsync.mockResolvedValueOnce({
      id: 'item_1',
      name: 'Cable',
      barcode: null,
      photo_uri: 'photos/old.jpg',
      notes: null,
      created_at: '2026-04-23T00:00:00.000Z',
      updated_at: '2026-04-23T00:00:00.000Z'
    });

    await updateItem('item_1', {
      name: 'Cable',
      barcode: null,
      photoUri: 'photos/new.jpg',
      notes: null,
      initialBoxId: null,
      aliases: [],
      tags: []
    });

    expect(mockedDeleteStoredPhoto).toHaveBeenCalledWith('photos/old.jpg');
    expect(mockedDeleteStoredPhoto).not.toHaveBeenCalledWith('photos/new.jpg');
  });

  it('deletes the stored photo when deleting an item', async () => {
    mockedDb.getFirstAsync.mockResolvedValueOnce({ photo_uri: 'photos/item.jpg' });

    await deleteItem('item_1');

    expect(mockedDb.runAsync).toHaveBeenCalledWith('DELETE FROM items WHERE id = ?;', 'item_1');
    expect(mockedDeleteStoredPhoto).toHaveBeenCalledWith('photos/item.jpg');
  });
});
