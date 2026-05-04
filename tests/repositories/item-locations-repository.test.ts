jest.mock('@/database/sqlite', () => ({
  db: {
    execAsync: jest.fn(),
    getAllAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    runAsync: jest.fn()
  }
}));

import { db } from '@/database/sqlite';
import {
  assignItemToBox,
  listLocationsForItem,
  removeItemLocation,
  setPrimaryLocation
} from '@/repositories/item-locations-repository';

describe('item-locations-repository', () => {
  const mockedDb = db as jest.Mocked<typeof db>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDb.execAsync.mockResolvedValue(undefined);
    mockedDb.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
    mockedDb.getAllAsync.mockResolvedValue([]);
  });

  it('maps location rows for item listing', async () => {
    mockedDb.getAllAsync.mockResolvedValue([
      {
        id: 'loc_1',
        item_id: 'item_1',
        box_id: 'box_1',
        quantity: 2,
        note: 'Top shelf',
        is_primary: 1,
        created_at: '2026-01-01T00:00:00.000Z',
        updated_at: '2026-01-01T00:00:00.000Z'
      }
    ]);

    const result = await listLocationsForItem('item_1');
    expect(result).toEqual([
      {
        id: 'loc_1',
        itemId: 'item_1',
        boxId: 'box_1',
        quantity: 2,
        note: 'Top shelf',
        isPrimary: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      }
    ]);
  });

  it('assigns a new location and marks it primary when first location', async () => {
    mockedDb.getFirstAsync
      .mockResolvedValueOnce(null) // existing item/box location
      .mockResolvedValueOnce({ count: 0 }) // no existing locations
      .mockResolvedValueOnce({
        id: 'loc_new',
        item_id: 'item_1',
        box_id: 'box_1',
        quantity: 1,
        note: null,
        is_primary: 1,
        created_at: '2026-01-01T00:00:00.000Z',
        updated_at: '2026-01-01T00:00:00.000Z'
      }); // read after upsert

    const assigned = await assignItemToBox({
      itemId: 'item_1',
      boxId: 'box_1'
    });

    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO item_locations'),
      expect.any(String),
      'item_1',
      'box_1',
      1,
      null,
      1,
      expect.any(String),
      expect.any(String)
    );
    expect(assigned.isPrimary).toBe(true);
  });

  it('can set a location as primary', async () => {
    mockedDb.getFirstAsync.mockResolvedValue({ id: 'loc_1' });

    const changed = await setPrimaryLocation('item_1', 'box_2');

    expect(changed).toBe(true);
    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      'UPDATE item_locations SET is_primary = 0, updated_at = ? WHERE item_id = ?;',
      expect.any(String),
      'item_1'
    );
    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      'UPDATE item_locations SET is_primary = 1, updated_at = ? WHERE item_id = ? AND box_id = ?;',
      expect.any(String),
      'item_1',
      'box_2'
    );
  });

  it('reassigns primary after deleting a location when needed', async () => {
    mockedDb.getFirstAsync
      .mockResolvedValueOnce({ count: 1 }) // remaining locations
      .mockResolvedValueOnce(null); // no primary remains

    await removeItemLocation('item_1', 'box_1');

    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      'DELETE FROM item_locations WHERE item_id = ? AND box_id = ?;',
      'item_1',
      'box_1'
    );
    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE item_locations'),
      expect.any(String),
      'item_1'
    );
  });
});
