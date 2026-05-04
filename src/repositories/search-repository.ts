import { db } from '@/database/sqlite';
import { ItemSearchResult } from '@/types/entities';
import { normalizeSearch } from '@/utils/text';

interface SearchRow {
  id: string;
  name: string;
  barcode: string | null;
  photo_uri: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  primary_box_id: string | null;
  primary_box_name: string | null;
  primary_box_barcode: string | null;
  location_count: number;
  aliases_csv: string | null;
  tags_csv: string | null;
  is_food: number | null;
}

export interface SearchItemsOptions {
  scope?: 'all' | 'food';
}

function splitCsv(raw: string | null): string[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
}

function computeRank(row: SearchRow, query: string): number {
  const q = normalizeSearch(query);
  const name = normalizeSearch(row.name);
  if (name === q) {
    return 0;
  }

  if (name.startsWith(q)) {
    return 1;
  }

  const aliases = normalizeSearch(row.aliases_csv ?? '');
  if (aliases.includes(q)) {
    return 2;
  }

  const tags = normalizeSearch(row.tags_csv ?? '');
  if (tags.includes(q)) {
    return 3;
  }

  return 4;
}

export async function searchItemsByText(
  query: string,
  limit = 50,
  options?: SearchItemsOptions
): Promise<ItemSearchResult[]> {
  const normalized = normalizeSearch(query);
  if (!normalized) {
    return [];
  }

  const scope = options?.scope ?? 'all';
  const like = `%${normalized}%`;
  const whereConditions = [
    '(',
    'lower(i.name) LIKE ?',
    "OR lower(COALESCE(i.notes, '')) LIKE ?",
    "OR lower(COALESCE(a.alias, '')) LIKE ?",
    "OR lower(COALESCE(t.tag, '')) LIKE ?",
    ')'
  ];
  const params: Array<string | number> = [like, like, like, like];

  if (scope === 'food') {
    whereConditions.push('AND COALESCE(fp.is_food, 0) = 1');
  }

  params.push(limit);

  const rows = await db.getAllAsync<SearchRow>(
    `
      SELECT
        i.*,
        MAX(CASE WHEN l.is_primary = 1 THEN b.id END) AS primary_box_id,
        MAX(CASE WHEN l.is_primary = 1 THEN b.name END) AS primary_box_name,
        MAX(CASE WHEN l.is_primary = 1 THEN b.barcode END) AS primary_box_barcode,
        COUNT(DISTINCT l.box_id) AS location_count,
        GROUP_CONCAT(DISTINCT a.alias) AS aliases_csv,
        GROUP_CONCAT(DISTINCT t.tag) AS tags_csv,
        COALESCE(MAX(fp.is_food), 0) AS is_food
      FROM items i
      LEFT JOIN item_locations l ON l.item_id = i.id
      LEFT JOIN boxes b ON b.id = l.box_id
      LEFT JOIN item_aliases a ON a.item_id = i.id
      LEFT JOIN item_tags t ON t.item_id = i.id
      LEFT JOIN food_profiles fp ON fp.item_id = i.id
      WHERE ${whereConditions.join(' ')}
      GROUP BY i.id
      ORDER BY i.updated_at DESC
      LIMIT ?;
    `,
    ...params
  );

  return rows
    .map((row) => ({
      row,
      rank: computeRank(row, query)
    }))
    .sort((a, b) => a.rank - b.rank || a.row.name.localeCompare(b.row.name))
    .map(({ row }) => ({
      item: {
        id: row.id,
        name: row.name,
        barcode: row.barcode,
        photoUri: row.photo_uri,
        notes: row.notes,
        createdAt: row.created_at,
        updatedAt: row.updated_at
      },
      box: row.primary_box_id && row.primary_box_name && row.primary_box_barcode
        ? {
            id: row.primary_box_id,
            name: row.primary_box_name,
            barcode: row.primary_box_barcode
          }
        : null,
      locationCount: row.location_count ?? 0,
      aliases: splitCsv(row.aliases_csv),
      tags: splitCsv(row.tags_csv),
      isFood: row.is_food === 1
    }));
}
