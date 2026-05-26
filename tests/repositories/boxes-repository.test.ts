jest.mock('@/database/sqlite', () => ({
  db: {
    getFirstAsync: jest.fn(),
    runAsync: jest.fn()
  }
}));

jest.mock('@/services/image-service', () => ({
  deleteStoredPhoto: jest.fn(async () => undefined)
}));

import { db } from '@/database/sqlite';
import { deleteBox, updateBox } from '@/repositories/boxes-repository';
import { deleteStoredPhoto } from '@/services/image-service';

describe('boxes-repository', () => {
  const mockedDb = db as jest.Mocked<typeof db>;
  const mockedDeleteStoredPhoto = deleteStoredPhoto as jest.MockedFunction<typeof deleteStoredPhoto>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedDb.getFirstAsync.mockResolvedValue(null);
    mockedDb.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
  });

  it('deletes the previous stored photo after replacing a location photo', async () => {
    mockedDb.getFirstAsync.mockResolvedValueOnce({
      id: 'box_1',
      name: 'Garage Shelf',
      barcode: 'LOC-1',
      photo_uri: 'photos/old-box.jpg',
      location_note: null,
      notes: null,
      created_at: '2026-04-23T00:00:00.000Z',
      updated_at: '2026-04-23T00:00:00.000Z'
    });

    await updateBox('box_1', {
      name: 'Garage Shelf',
      barcode: 'LOC-1',
      photoUri: 'photos/new-box.jpg',
      locationNote: null,
      notes: null
    });

    expect(mockedDeleteStoredPhoto).toHaveBeenCalledWith('photos/old-box.jpg');
    expect(mockedDeleteStoredPhoto).not.toHaveBeenCalledWith('photos/new-box.jpg');
  });

  it('deletes the stored photo when deleting a location', async () => {
    mockedDb.getFirstAsync.mockResolvedValueOnce({ photo_uri: 'photos/box.jpg' });

    await deleteBox('box_1');

    expect(mockedDb.runAsync).toHaveBeenCalledWith('DELETE FROM boxes WHERE id = ?;', 'box_1');
    expect(mockedDeleteStoredPhoto).toHaveBeenCalledWith('photos/box.jpg');
  });
});
