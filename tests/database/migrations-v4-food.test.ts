jest.mock('@/database/sqlite', () => ({
  db: {
    execAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    runAsync: jest.fn()
  }
}));

import { db } from '@/database/sqlite';
import { runMigrations } from '@/database/migrations';

describe('database migration v4 (food module)', () => {
  const mockedDb = db as jest.Mocked<typeof db>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('applies v4 food tables migration when current version is 3', async () => {
    mockedDb.getFirstAsync.mockResolvedValue({ version: 3 });
    mockedDb.execAsync.mockResolvedValue(undefined);
    mockedDb.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 1 });

    await runMigrations();

    const migrationSqlCall = mockedDb.execAsync.mock.calls.find((args) =>
      typeof args[0] === 'string' && args[0].includes('CREATE TABLE IF NOT EXISTS food_profiles')
    );

    expect(migrationSqlCall).toBeDefined();
    expect(String(migrationSqlCall?.[0])).toContain('CREATE TABLE IF NOT EXISTS food_batches');
    expect(String(migrationSqlCall?.[0])).toContain('FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE');
    expect(String(migrationSqlCall?.[0])).toContain('FOREIGN KEY (item_location_id) REFERENCES item_locations(id) ON DELETE CASCADE');

    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?);',
      4,
      expect.any(String)
    );
  });
});
