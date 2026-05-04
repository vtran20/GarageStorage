jest.mock('@/database/sqlite', () => ({
  db: {
    getAllAsync: jest.fn()
  }
}));

import { db } from '@/database/sqlite';
import { searchItemsByText } from '@/repositories/search-repository';

describe('search-repository', () => {
  const mockedDb = db as jest.Mocked<typeof db>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDb.getAllAsync.mockResolvedValue([]);
  });

  it('applies food scope filter and maps search rows', async () => {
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
        primary_box_barcode: 'LOC-FRIDGE',
        location_count: 2,
        aliases_csv: 'milk carton',
        tags_csv: 'dairy',
        is_food: 1
      }
    ]);

    const result = await searchItemsByText('milk', 10, { scope: 'food' });

    const sql = String(mockedDb.getAllAsync.mock.calls[0]?.[0]);
    expect(sql).toContain('COALESCE(fp.is_food, 0) = 1');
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
        box: {
          id: 'box_1',
          name: 'Kitchen Fridge',
          barcode: 'LOC-FRIDGE'
        },
        locationCount: 2,
        aliases: ['milk carton'],
        tags: ['dairy'],
        isFood: true
      }
    ]);
  });

  it('does not apply food scope filter for all-scope searches', async () => {
    await searchItemsByText('adapter', 10, { scope: 'all' });

    const sql = String(mockedDb.getAllAsync.mock.calls[0]?.[0]);
    expect(sql).not.toContain('COALESCE(fp.is_food, 0) = 1');
  });

  it('returns empty results when query normalizes to blank', async () => {
    const result = await searchItemsByText('   ', 10, { scope: 'food' });

    expect(result).toEqual([]);
    expect(mockedDb.getAllAsync).not.toHaveBeenCalled();
  });
});
