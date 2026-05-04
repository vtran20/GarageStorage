# GarageStorage Architecture and Database Relationship

## 1. System Overview

GarageStorage is a local-first Expo React Native app designed to answer one question quickly:

`Where did I put this item?`

Core lookup paths:
- Scan item barcode -> show primary location and all other box locations.
- Scan box barcode -> show all items in that box.
- Search by text (name, notes, aliases, tags) -> show item with location context.
- Assign flow -> scan item, then scan box to create/update item location.
- Food module -> track food batches with quantity and expiry, then surface expired/expiring/low-stock lists.

## 2. High-Level Architecture

```mermaid
flowchart TD
    U["User (iOS/Android)"] --> UI["Expo Router screens (app/)"]
    UI --> C["Reusable UI components (src/components)"]
    UI --> SVC["Services (src/services)"]
    UI --> REPO["Repositories (src/repositories)"]
    REPO --> DB[("SQLite garage-storage.db")]
    SVC --> DB

    BOOT["useAppBootstrap"] --> INIT["initializeDatabase"]
    INIT --> MIG["runMigrations"]
    INIT --> SEED["seedDatabaseIfEmpty"]
    MIG --> DB
    SEED --> DB
```

## 3. Layer Responsibilities

### 3.1 App / Navigation Layer (`app/`)
- Tab-first UI: `Home`, `Scan`, `Find`, `Items`, `Food`.
- Stack routes for detail/edit/settings/help.
- Root startup flow handles loading/error/retry.

### 3.2 UI Components (`src/components/`)
- Shared primitives (`ActionButton`, cards, chips, rows, section headers).
- Feature components for scan assignment, onboarding/help, and location management.

### 3.3 Services (`src/services/`)
- `barcode-service.ts`: scan mode semantics.
- `scan-feedback-service.ts`: local sound/haptic feedback.
- `backup-service.ts`: local JSON export/import.
- `image-service.ts`: local photo attach/capture.

### 3.4 Repositories (`src/repositories/`)
- Encapsulate all DB reads/writes and business rules.
- Key boundaries:
  - `items-repository.ts`
  - `boxes-repository.ts`
  - `item-locations-repository.ts`
  - `search-repository.ts`
  - `settings-repository.ts`
- Duplicate barcode protection and location management live here.

### 3.5 Database (`src/database/`)
- `sqlite.ts`: database open.
- `client.ts`: initialization + pragmas.
- `migrations.ts`: schema upgrades (v1 -> v4).
- `seed.ts`: test/sample data.

Canonical schema reference:
- `docs/database-structure.md`

## 4. Runtime Data Flows

### 4.1 App Bootstrap
1. `useAppBootstrap()` runs.
2. `initializeDatabase()` executes:
   - `PRAGMA foreign_keys = ON`
   - `PRAGMA journal_mode = WAL`
   - `runMigrations()`
   - `seedDatabaseIfEmpty()`

### 4.2 Scan Flow
1. User scans from `Scan` tab in one of three modes: `Find Item`, `Find Box`, `Assign`.
2. `Find Item`: lookup by barcode -> item detail with location summary.
3. `Find Box`: lookup by barcode -> box detail with item list.
4. `Assign`: scan item -> scan box -> upsert row in `item_locations`.

### 4.3 Search Flow
1. Find tab queries `searchItemsByText()`.
2. SQL searches item fields + alias/tag tables.
3. Results include primary location and total location count.

## 5. Database Schema (Current v4)

## 5.1 Tables

1. `schema_migrations`
- `version` INTEGER PK
- `applied_at` TEXT

2. `boxes`
- `id` TEXT PK
- `name` TEXT NOT NULL
- `barcode` TEXT NOT NULL UNIQUE
- `photo_uri` TEXT NULL
- `location_note` TEXT NULL
- `notes` TEXT NULL
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

3. `items`
- `id` TEXT PK
- `name` TEXT NOT NULL
- `barcode` TEXT NULL
- `photo_uri` TEXT NULL
- `notes` TEXT NULL
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

4. `item_locations`
- `id` TEXT PK
- `item_id` TEXT NOT NULL FK -> `items(id)` (`ON DELETE CASCADE`)
- `box_id` TEXT NOT NULL FK -> `boxes(id)` (`ON DELETE CASCADE`)
- `quantity` INTEGER NOT NULL DEFAULT 1
- `note` TEXT NULL
- `is_primary` INTEGER NOT NULL CHECK (`0`/`1`)
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- `UNIQUE(item_id, box_id)`

5. `item_aliases`
- `id` INTEGER PK AUTOINCREMENT
- `item_id` TEXT NOT NULL FK -> `items(id)` (`ON DELETE CASCADE`)
- `alias` TEXT NOT NULL

6. `item_tags`
- `id` INTEGER PK AUTOINCREMENT
- `item_id` TEXT NOT NULL FK -> `items(id)` (`ON DELETE CASCADE`)
- `tag` TEXT NOT NULL

7. `recent_searches`
- `id` INTEGER PK AUTOINCREMENT
- `query` TEXT NOT NULL
- `created_at` TEXT NOT NULL

8. `settings`
- `key` TEXT PK
- `value` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

9. `food_profiles`
- `item_id` TEXT PK FK -> `items(id)` (`ON DELETE CASCADE`)
- `is_food` INTEGER NOT NULL CHECK (`0`/`1`)
- `default_unit` TEXT NOT NULL
- `low_stock_threshold` REAL NULL
- `storage_type` TEXT NULL
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

10. `food_batches`
- `id` TEXT PK
- `item_location_id` TEXT NOT NULL FK -> `item_locations(id)` (`ON DELETE CASCADE`)
- `quantity` REAL NOT NULL CHECK (`quantity >= 0`)
- `unit` TEXT NOT NULL
- `expires_at` TEXT NULL
- `opened_at` TEXT NULL
- `consumed_at` TEXT NULL
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

## 5.2 Indexes and Constraints
- `boxes.barcode` unique.
- Partial unique index on `items.barcode` (non-null).
- `item_locations(item_id)` and `item_locations(box_id)` indexes.
- Partial unique index on `item_locations(item_id)` where `is_primary = 1`.
- Search helper indexes on item name, aliases, tags, and recent searches.
- `food_batches(expires_at)`, `food_batches(item_location_id)`, and `food_batches(consumed_at)` indexes.

## 6. Entity Relationship Diagram

```mermaid
erDiagram
    ITEMS ||--o{ ITEM_LOCATIONS : "assigned"
    BOXES ||--o{ ITEM_LOCATIONS : "contains"
    ITEMS ||--o| FOOD_PROFILES : "food metadata"
    ITEM_LOCATIONS ||--o{ FOOD_BATCHES : "food stock batches"
    ITEMS ||--o{ ITEM_ALIASES : "has aliases"
    ITEMS ||--o{ ITEM_TAGS : "has tags"

    ITEMS {
      text id PK
      text name
      text barcode UK_nullable
      text photo_uri
      text notes
      text created_at
      text updated_at
    }

    BOXES {
      text id PK
      text name
      text barcode UK
      text photo_uri
      text location_note
      text notes
      text created_at
      text updated_at
    }

    ITEM_LOCATIONS {
      text id PK
      text item_id FK
      text box_id FK
      int quantity
      text note
      int is_primary
      text created_at
      text updated_at
    }

    FOOD_PROFILES {
      text item_id PK
      int is_food
      text default_unit
      real low_stock_threshold
      text storage_type
      text created_at
      text updated_at
    }

    FOOD_BATCHES {
      text id PK
      text item_location_id FK
      real quantity
      text unit
      text expires_at
      text opened_at
      text consumed_at
      text created_at
      text updated_at
    }

    ITEM_ALIASES {
      int id PK
      text item_id FK
      text alias
    }

    ITEM_TAGS {
      int id PK
      text item_id FK
      text tag
    }

    RECENT_SEARCHES {
      int id PK
      text query
      text created_at
    }

    SETTINGS {
      text key PK
      text value
      text updated_at
    }

    SCHEMA_MIGRATIONS {
      int version PK
      text applied_at
    }
```

## 7. Relationship Rules and Delete Behavior

- Deleting a **box** removes its `item_locations` rows (items remain in catalog).
- Deleting an **item** removes dependent `item_locations`, `item_aliases`, and `item_tags` rows.
- One item can map to many boxes; one box can contain many items.
- Exactly one primary location per item is enforced by DB index.
- Duplicate barcode protection is enforced by repository checks + DB constraints.

## 8. Backup / Import Relationship

Backup export/import serializes and restores:
- `boxes`
- `items`
- `item_locations`
- `food_profiles`
- `food_batches`
- `item_aliases`
- `item_tags`
- `recent_searches`
- `settings`

Import is transactional to prevent partial restores.

## 9. Extensibility Notes

This architecture is future-sync ready without adding cloud complexity to MVP:
- Repository boundary centralizes write operations.
- Stable IDs and join-table relationship support conflict resolution later.
- Manual backup/share can evolve into optional family sync in a future phase.
