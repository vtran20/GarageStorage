# GarageStorage Database Structure (Canonical Reference)

Last updated: 2026-04-23  
Current schema migration version: `4`  
Source of truth: `src/database/migrations.ts`

## 1. Overview

GarageStorage uses local SQLite (`garage-storage.db`) and is fully local-first.

The schema is organized into:
1. Core storage entities (`items`, `boxes`)
2. Item-to-location mapping (`item_locations`)
3. Search/supporting metadata (`item_aliases`, `item_tags`, `recent_searches`)
4. App settings/system state (`settings`, `schema_migrations`)
5. Food tracking module (`food_profiles`, `food_batches`)

## 2. Tables

## 2.1 Core Tables

### `boxes`
- `id` TEXT PRIMARY KEY NOT NULL
- `name` TEXT NOT NULL
- `barcode` TEXT NOT NULL UNIQUE
- `photo_uri` TEXT
- `location_note` TEXT
- `notes` TEXT
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

### `items`
- `id` TEXT PRIMARY KEY NOT NULL
- `name` TEXT NOT NULL
- `barcode` TEXT
- `photo_uri` TEXT
- `notes` TEXT
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

## 2.2 Mapping Table

### `item_locations`
- `id` TEXT PRIMARY KEY NOT NULL
- `item_id` TEXT NOT NULL
- `box_id` TEXT NOT NULL
- `quantity` INTEGER NOT NULL DEFAULT 1
- `note` TEXT
- `is_primary` INTEGER NOT NULL DEFAULT 0 CHECK (`is_primary IN (0, 1)`)
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

Constraints:
- `FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE`
- `FOREIGN KEY (box_id) REFERENCES boxes(id) ON DELETE CASCADE`
- `UNIQUE(item_id, box_id)`

## 2.3 Search / Metadata Tables

### `item_aliases`
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `item_id` TEXT NOT NULL
- `alias` TEXT NOT NULL

Constraint:
- `FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE`

### `item_tags`
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `item_id` TEXT NOT NULL
- `tag` TEXT NOT NULL

Constraint:
- `FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE`

### `recent_searches`
- `id` INTEGER PRIMARY KEY AUTOINCREMENT
- `query` TEXT NOT NULL
- `created_at` TEXT NOT NULL

## 2.4 Settings / System Tables

### `settings`
- `key` TEXT PRIMARY KEY NOT NULL
- `value` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

### `schema_migrations`
- `version` INTEGER PRIMARY KEY NOT NULL
- `applied_at` TEXT NOT NULL

## 2.5 Food Module Tables

### `food_profiles`
- `item_id` TEXT PRIMARY KEY NOT NULL
- `is_food` INTEGER NOT NULL DEFAULT 1 CHECK (`is_food IN (0, 1)`)
- `default_unit` TEXT NOT NULL DEFAULT `'pcs'`
- `low_stock_threshold` REAL
- `storage_type` TEXT
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

Constraint:
- `FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE`

### `food_batches`
- `id` TEXT PRIMARY KEY NOT NULL
- `item_location_id` TEXT NOT NULL
- `quantity` REAL NOT NULL CHECK (`quantity >= 0`)
- `unit` TEXT NOT NULL
- `expires_at` TEXT
- `opened_at` TEXT
- `consumed_at` TEXT
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

Constraint:
- `FOREIGN KEY (item_location_id) REFERENCES item_locations(id) ON DELETE CASCADE`

## 3. Indexes and Uniqueness

Defined by migrations:
1. `idx_items_barcode_unique` (partial unique, where `barcode IS NOT NULL`)
2. `idx_items_name`
3. `idx_item_aliases_alias`
4. `idx_item_tags_tag`
5. `idx_recent_searches_query`
6. `idx_item_locations_item_id`
7. `idx_item_locations_box_id`
8. `idx_item_locations_primary_per_item` (partial unique, where `is_primary = 1`)
9. `idx_food_batches_expires_at`
10. `idx_food_batches_item_location_id`
11. `idx_food_batches_consumed_at`
12. `idx_food_profiles_item_id` (unique)

Plus table-level unique:
1. `boxes.barcode` unique
2. `item_locations(item_id, box_id)` unique

## 4. Relationship Diagram

```mermaid
erDiagram
    ITEMS ||--o{ ITEM_LOCATIONS : "assigned_to"
    BOXES ||--o{ ITEM_LOCATIONS : "contains"
    ITEMS ||--o{ ITEM_ALIASES : "has"
    ITEMS ||--o{ ITEM_TAGS : "has"
    ITEMS ||--o| FOOD_PROFILES : "tracked_as_food"
    ITEM_LOCATIONS ||--o{ FOOD_BATCHES : "stock_batches"
```

## 5. Deletion Behavior (Important)

1. Delete `item`:
- cascades to `item_locations`, `item_aliases`, `item_tags`, `food_profiles`
- cascades to `food_batches` through `item_locations`

2. Delete `box`:
- cascades only related `item_locations`
- cascades related `food_batches` through removed `item_locations`
- does **not** delete rows in `items`

3. Delete `item_locations` row:
- deletes related `food_batches` for that exact location
- does **not** delete the parent `items` row

## 6. Migration History

1. `v1`:
- initial schema (`boxes`, `items`, aliases/tags, recent searches, settings)

2. `v2`:
- introduced `item_locations` join table

3. `v3`:
- removed legacy `items.box_id`
- finalized multi-location design

4. `v4`:
- introduced food module tables (`food_profiles`, `food_batches`)

## 7. How We Keep This Up To Date

When schema changes:
1. Update `src/database/migrations.ts`
2. Update this file (`docs/database-structure.md`)
3. Update `docs/architecture-database-relationship.md` if relationship behavior changed
4. Add an entry in `docs/changes/` and index it in `docs/CHANGELOG.md`

If you want the quick answer in future, always start with this file:
- `docs/database-structure.md`
