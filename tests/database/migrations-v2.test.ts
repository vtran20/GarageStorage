jest.mock('@/database/sqlite', () => ({
  db: {
    execAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    runAsync: jest.fn()
  }
}));

import { db } from '@/database/sqlite';
import { runMigrations } from '@/database/migrations';

describe('database migration v2', () => {
  const mockedDb = db as jest.Mocked<typeof db>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('applies v2 item_locations migration when current version is 1', async () => {
    mockedDb.getFirstAsync.mockResolvedValue({ version: 1 });
    mockedDb.execAsync.mockResolvedValue(undefined);
    mockedDb.runAsync.mockResolvedValue({ changes: 1, lastInsertRowId: 1 });

    await runMigrations();

    const migrationSqlCall = mockedDb.execAsync.mock.calls.find((args) =>
      typeof args[0] === 'string' && args[0].includes('CREATE TABLE IF NOT EXISTS item_locations')
    );

    expect(migrationSqlCall).toBeDefined();
    expect(String(migrationSqlCall?.[0])).toContain('UNIQUE(item_id, box_id)');
    expect(String(migrationSqlCall?.[0])).toContain('INSERT OR IGNORE INTO item_locations');
    expect(String(migrationSqlCall?.[0])).toContain('SELECT');

    expect(mockedDb.runAsync).toHaveBeenCalledWith(
      'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?);',
      2,
      expect.any(String)
    );
  });
});
