import { db } from '@/database/sqlite';
import { RecentSearchEntity } from '@/types/entities';
import { normalizeSearch } from '@/utils/text';

interface RecentSearchRow {
  id: number;
  query: string;
  created_at: string;
}

function mapRecent(row: RecentSearchRow): RecentSearchEntity {
  return {
    id: row.id,
    query: row.query,
    createdAt: row.created_at
  };
}

export async function listRecentSearches(limit = 10): Promise<RecentSearchEntity[]> {
  const rows = await db.getAllAsync<RecentSearchRow>(
    'SELECT id, query, created_at FROM recent_searches ORDER BY created_at DESC LIMIT ?;',
    limit
  );
  return rows.map(mapRecent);
}

export async function addRecentSearch(query: string): Promise<void> {
  const cleaned = query.trim();
  const normalized = normalizeSearch(cleaned);
  if (!normalized) {
    return;
  }

  await db.execAsync('BEGIN TRANSACTION;');
  try {
    await db.runAsync('DELETE FROM recent_searches WHERE lower(query) = lower(?);', cleaned);
    await db.runAsync('INSERT INTO recent_searches (query, created_at) VALUES (?, ?);', cleaned, new Date().toISOString());
    await db.runAsync(
      'DELETE FROM recent_searches WHERE id NOT IN (SELECT id FROM recent_searches ORDER BY created_at DESC LIMIT 10);'
    );
    await db.execAsync('COMMIT;');
  } catch (error) {
    await db.execAsync('ROLLBACK;');
    throw error;
  }
}

export async function clearRecentSearches(): Promise<void> {
  await db.runAsync('DELETE FROM recent_searches;');
}
