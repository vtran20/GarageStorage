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
  addFoodBatch,
  consumeFoodBatchQuantity,
  discardFoodBatchQuantity,
  listExpiredFoodBatches,
  listExpiringFoodBatches,
  listLowStockFoodItems
} from '@/repositories/food-batches-repository';

describe('food-batches-repository', () => {
  const mockedDb = db as jest.Mocked<typeof db>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDb.execAsync.mockResolvedValue(undefined);
    mockedDb.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
    mockedDb.getAllAsync.mockResolvedValue([]);
    mockedDb.getFirstAsync.mockResolvedValue(null);
  });

  it('maps expired food batch rows with item/location context', async () => {
    mockedDb.getAllAsync.mockResolvedValueOnce([
      {
        batch_id: 'batch_1',
        item_location_id: 'loc_1',
        quantity: 2,
        unit: 'pcs',
        expires_at: '2026-04-10T00:00:00.000Z',
        opened_at: null,
        consumed_at: null,
        batch_created_at: '2026-04-01T00:00:00.000Z',
        batch_updated_at: '2026-04-01T00:00:00.000Z',
        item_id: 'item_1',
        item_name: 'Milk',
        item_barcode: 'MILK-001',
        item_photo_uri: null,
        box_id: 'box_1',
        box_name: 'Kitchen Fridge',
        box_barcode: 'LOC-FRIDGE-1'
      }
    ]);

    const result = await listExpiredFoodBatches();

    expect(result).toEqual([
      {
        batch: {
          id: 'batch_1',
          itemLocationId: 'loc_1',
          quantity: 2,
          unit: 'pcs',
          expiresAt: '2026-04-10T00:00:00.000Z',
          openedAt: null,
          consumedAt: null,
          createdAt: '2026-04-01T00:00:00.000Z',
          updatedAt: '2026-04-01T00:00:00.000Z'
        },
        item: {
          id: 'item_1',
          name: 'Milk',
          barcode: 'MILK-001',
          photoUri: null
        },
        location: {
          id: 'box_1',
          name: 'Kitchen Fridge',
          barcode: 'LOC-FRIDGE-1'
        }
      }
    ]);
  });

  it('adds a food batch and returns persisted row', async () => {
    mockedDb.getFirstAsync.mockResolvedValueOnce({
      id: 'batch_new',
      item_location_id: 'loc_1',
      quantity: 3,
      unit: 'pcs',
      expires_at: '2026-04-20T00:00:00.000Z',
      opened_at: null,
      consumed_at: null,
      created_at: '2026-04-18T00:00:00.000Z',
      updated_at: '2026-04-18T00:00:00.000Z'
    });

    const saved = await addFoodBatch({
      itemLocationId: 'loc_1',
      quantity: 3,
      unit: 'pcs',
      expiresAt: '2026-04-20T00:00:00.000Z'
    });

    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO food_batches'),
      expect.any(String),
      'loc_1',
      3,
      'pcs',
      '2026-04-20T00:00:00.000Z',
      null,
      null,
      expect.any(String),
      expect.any(String)
    );
    expect(saved.quantity).toBe(3);
  });

  it('consumes quantity and auto closes batch when quantity reaches zero', async () => {
    mockedDb.getFirstAsync
      .mockResolvedValueOnce({
        id: 'batch_1',
        item_location_id: 'loc_1',
        quantity: 1,
        unit: 'pcs',
        expires_at: null,
        opened_at: null,
        consumed_at: null,
        created_at: '2026-04-18T00:00:00.000Z',
        updated_at: '2026-04-18T00:00:00.000Z'
      })
      .mockResolvedValueOnce({
        id: 'batch_1',
        item_location_id: 'loc_1',
        quantity: 0,
        unit: 'pcs',
        expires_at: null,
        opened_at: null,
        consumed_at: '2026-04-19T00:00:00.000Z',
        created_at: '2026-04-18T00:00:00.000Z',
        updated_at: '2026-04-19T00:00:00.000Z'
      });

    const updated = await consumeFoodBatchQuantity('batch_1', 1);

    expect(updated?.quantity).toBe(0);
    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE food_batches'),
      0,
      expect.any(String),
      expect.any(String),
      'batch_1'
    );
  });

  it('discards quantity using same quantity update behavior', async () => {
    mockedDb.getFirstAsync
      .mockResolvedValueOnce({
        id: 'batch_2',
        item_location_id: 'loc_1',
        quantity: 5,
        unit: 'pcs',
        expires_at: null,
        opened_at: null,
        consumed_at: null,
        created_at: '2026-04-18T00:00:00.000Z',
        updated_at: '2026-04-18T00:00:00.000Z'
      })
      .mockResolvedValueOnce({
        id: 'batch_2',
        item_location_id: 'loc_1',
        quantity: 4,
        unit: 'pcs',
        expires_at: null,
        opened_at: null,
        consumed_at: null,
        created_at: '2026-04-18T00:00:00.000Z',
        updated_at: '2026-04-19T00:00:00.000Z'
      });

    const updated = await discardFoodBatchQuantity('batch_2', 1);

    expect(updated?.quantity).toBe(4);
  });

  it('lists expiring batches and low stock food items', async () => {
    mockedDb.getAllAsync
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          item_id: 'item_1',
          item_name: 'Eggs',
          item_barcode: 'EGG-001',
          item_photo_uri: null,
          total_quantity: 2,
          threshold: 6,
          unit: 'pcs'
        }
      ]);

    await listExpiringFoodBatches(7);
    const lowStock = await listLowStockFoodItems();

    expect(lowStock).toEqual([
      {
        item: {
          id: 'item_1',
          name: 'Eggs',
          barcode: 'EGG-001',
          photoUri: null
        },
        totalQuantity: 2,
        threshold: 6,
        unit: 'pcs'
      }
    ]);
  });
});
