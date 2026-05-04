# GarageStorage Implementation Design Document

## 1. Purpose

GarageStorage is a local-first household storage finder for iOS and Android.

Primary outcome:
- Help users answer "Where did I put this?" in the fewest taps possible.

Primary lookup paths:
1. Scan item barcode -> show containing box immediately.
2. Scan box barcode -> show all contained items immediately.
3. Type item name/alias/tag -> show results with box location.

## 2. Design Principles

1. Local-first by default.
2. Fast interaction over visual complexity.
3. Minimal cognitive load and large tap targets.
4. Predictable architecture with clear boundaries.
5. MVP scope discipline: no backend, no cloud AI, no automatic sync.
6. Sync-ready structure for future manual/optional family sharing enhancements.

## 3. Scope Definition

### 3.1 In-Scope (MVP)

- Box CRUD
- Item CRUD
- Barcode scan for item/box lookups
- Local SQLite persistence
- Item/box photo attachment
- Local text search across name/alias/tag/notes
- Duplicate barcode warning
- Recent searches
- Local JSON backup export/import

### 3.2 Out-of-Scope (MVP)

- Login/authentication
- Cloud backend
- Real-time sync
- Push notifications
- AI chat or cloud recognition
- Complex analytics

## 4. Platform and Library Decisions

### 4.1 Stack

- React Native + TypeScript
- Expo + Expo Router
- SQLite (`expo-sqlite`)
- Barcode scanning (`expo-camera`)
- Image pick/capture (`expo-image-picker`)
- File backup import/export (`expo-file-system`, `expo-document-picker`, `expo-sharing`)

### 4.2 Why This Stack

- Expo accelerates cross-platform delivery and native access with minimal setup.
- Expo Router provides simple route-driven structure for app flows.
- SQLite offers robust on-device storage with migration support.
- Chosen libraries are stable, Expo-compatible, and lightweight for MVP.

## 5. Architecture Overview

Layered structure with explicit responsibilities:

1. `app/` (route screens)
- UI flow orchestration and screen-specific user interactions.

2. `src/components/`
- Reusable UI and interaction primitives (buttons, scanner panel, forms, rows).

3. `src/repositories/`
- Data access + business constraints (duplicate barcode checks, lookup logic, search logic).

4. `src/services/`
- Device/system interactions and transport-like operations (scanner semantics, image, backup).

5. `src/database/`
- SQLite connection, migration, seeding, and bootstrap.

6. `src/hooks/`
- Shared screen lifecycle behavior and app initialization helpers.

7. `src/types/` + `src/utils/`
- Shared contracts and low-level pure helpers.

## 6. Data Model Design

### 6.1 Primary Entities

#### Box
- `id` (TEXT PK)
- `name` (TEXT, required)
- `barcode` (TEXT, unique, required)
- `photo_uri` (TEXT, nullable)
- `location_note` (TEXT, nullable)
- `notes` (TEXT, nullable)
- `created_at` (TEXT ISO)
- `updated_at` (TEXT ISO)

#### Item
- `id` (TEXT PK)
- `name` (TEXT, required)
- `barcode` (TEXT, nullable, unique when not null)
- `photo_uri` (TEXT, nullable)
- `notes` (TEXT, nullable)
- `box_id` (TEXT FK -> boxes.id, nullable)
- `created_at` (TEXT ISO)
- `updated_at` (TEXT ISO)

### 6.2 Supporting Entities

#### item_aliases
- `id` (INTEGER PK)
- `item_id` (TEXT FK)
- `alias` (TEXT)

#### item_tags
- `id` (INTEGER PK)
- `item_id` (TEXT FK)
- `tag` (TEXT)

#### recent_searches
- `id` (INTEGER PK)
- `query` (TEXT)
- `created_at` (TEXT ISO)

#### settings
- key/value store for app-local behavior.
- includes `last_used_box_id`.

### 6.3 Constraint Strategy

- Prevent duplicate box barcode at DB and repository layers.
- Prevent duplicate item barcode (when non-null) at DB and repository layers.
- When deleting box, keep items but unassign (`ON DELETE SET NULL`).

## 7. Navigation and Screen Map

Routes:
- `/` Home
- `/scan?mode=item|box` Scan flow
- `/search` Text search
- `/items/[itemId]` Item detail
- `/items/edit` Add/edit item
- `/boxes/[boxId]` Box detail
- `/boxes/edit` Add/edit box
- `/settings` Backup and settings

Navigation pattern:
- Home is action hub with scan-first prioritization.
- Scan results deep-link directly to matching detail page.
- Not-found scan paths route user to Add Item/Box or Search.

## 8. Flow Design (Detailed)

### 8.1 Item Barcode Lookup Flow

1. User opens Home -> taps "Scan Item".
2. Scan route opens in item mode.
3. Camera scans barcode (or user manually enters barcode).
4. Repository lookup by item barcode.
5. If found:
- Navigate to `/items/[id]?fromScan=1`.
- Highlight message: "Stored in {box}".
6. If not found:
- Show friendly not-found state.
- Actions: Add item with barcode prefilled / Search by name / Scan again.

### 8.2 Box Barcode Lookup Flow

1. User taps "Scan Box".
2. Scan route opens in box mode.
3. Lookup by box barcode.
4. If found:
- Navigate to box detail with contents list.
5. If not found:
- Show not-found state.
- Actions: Add box prefilled / Scan again.

### 8.3 Add/Assign Item Flow

1. User opens Add Item (home, scan fallback, or box detail).
2. Form supports:
- name (required)
- barcode (optional)
- aliases/tags (comma-separated)
- notes
- photo
- box assignment
3. Save validates required fields + duplicate barcode.
4. On success: route to item detail.

### 8.4 Search Flow

1. User opens Search.
2. Local debounced search runs on text input.
3. Queries against name/notes/aliases/tags.
4. Results clearly show box location per item.
5. User can rerun recent searches quickly.

### 8.5 Manage Box Flow

1. Add/Edit box includes name, barcode, location, notes, optional photo.
2. Box detail shows metadata and contained items.
3. Delete box unassigns contained items (no data loss of items).

### 8.6 Backup/Manual Family Sharing Preparation

1. Export generates local JSON snapshot of all core tables.
2. Share sheet allows sending file manually.
3. Import validates payload and performs transactional replacement restore.
4. User can perform occasional family data transfer manually.

## 9. Error and Edge Case Handling Strategy

Handled cases:
- Missing camera permission -> clear CTA to grant.
- Failed image selection/capture -> user-friendly alert.
- Scanned barcode not found -> guided next actions.
- Duplicate barcode save conflict -> explicit duplicate warning.
- Empty search results -> clear empty-state guidance.
- Corrupted/invalid import JSON -> validation error message.
- Deleted box with assigned items -> items remain, box becomes null.
- Empty box -> dedicated empty-state prompt.

## 10. Performance Strategy

1. Indexed columns for lookup/search critical paths.
2. Debounced text search to reduce unnecessary query churn.
3. Local SQLite queries only (no network dependency).
4. Lightweight UI components with focused responsibilities.

## 11. Security and Privacy Posture

- No cloud transmission in MVP design.
- All primary data remains on device SQLite.
- Backup sharing is explicit user action only.
- No automatic telemetry included.

## 12. Future Sync-Ready Design (Not Implemented Yet)

Architecture is prepared for future sync by:

1. Repository boundary
- All CRUD is centralized, so sync hooks can be inserted later.

2. Stable entity identity
- String IDs support external transport and merge tracking.

3. Backup payload contract
- JSON backup structure can evolve into shared transport format.

4. Suggested next sync extension
- Add per-row sync metadata (`sync_state`, `last_modified_by`, `version`).
- Introduce conflict resolution strategy (last-write-wins or merge rules).
- Keep manual import/export as fallback path.

## 13. Phase-by-Phase Execution Plan

Each phase includes objective, implementation steps, files, and acceptance criteria.

---

### Phase 0 - Product Alignment and Scope Lock

Objective:
- Freeze MVP features and enforce out-of-scope boundaries.

Tasks:
1. Capture user goals and primary flows.
2. Confirm local-first constraints.
3. Exclude cloud sync/AI from MVP.

Files:
- `docs/implementation-design-document.md` (this document)

Acceptance:
- Scope is explicit and unambiguous.

---

### Phase 1 - Project Scaffold and Configuration

Objective:
- Create runnable Expo + TypeScript baseline.

Tasks:
1. Create `package.json` with required dependencies/scripts.
2. Configure Expo app manifest.
3. Configure TS paths and Babel plugin for Expo Router.
4. Add ignore and env typing.

Files:
- New: `package.json`
- New: `app.json`
- New: `tsconfig.json`
- New: `babel.config.js`
- New: `expo-env.d.ts`
- New: `.gitignore`

Acceptance:
- Project dependencies and config are defined for Expo Router app startup.

---

### Phase 2 - Type Contracts and Utilities

Objective:
- Define app-wide type safety and utility primitives.

Tasks:
1. Add entity interfaces.
2. Add form value interfaces.
3. Add utility helpers for dates, IDs, text normalization.

Files:
- New: `src/types/entities.ts`
- New: `src/types/forms.ts`
- New: `src/utils/date.ts`
- New: `src/utils/id.ts`
- New: `src/utils/text.ts`

Acceptance:
- Core models are centralized and reused across repositories/screens.

---

### Phase 3 - Database Foundation and Migration Strategy

Objective:
- Establish stable local persistence with migration safety.

Tasks:
1. Create SQLite singleton.
2. Add schema migration runner.
3. Add v1 schema with indexes and constraints.
4. Add seed data for immediate UX validation.
5. Build bootstrap init sequence.

Files:
- New: `src/database/sqlite.ts`
- New: `src/database/migrations.ts`
- New: `src/database/seed.ts`
- New: `src/database/client.ts`

Acceptance:
- DB initializes automatically with schema + seed data on first launch.

---

### Phase 4 - Repository Layer and Business Rules

Objective:
- Encapsulate DB access and domain rules in focused modules.

Tasks:
1. Implement box repository CRUD.
2. Implement item repository CRUD + alias/tag persistence.
3. Implement search repository.
4. Implement recent searches repository.
5. Implement settings repository for last-used box.
6. Add custom duplicate barcode error type.

Files:
- New: `src/repositories/errors.ts`
- New: `src/repositories/boxes-repository.ts`
- New: `src/repositories/items-repository.ts`
- New: `src/repositories/search-repository.ts`
- New: `src/repositories/recent-searches-repository.ts`
- New: `src/repositories/settings-repository.ts`

Acceptance:
- Repositories support all MVP data interactions and edge constraints.

---

### Phase 5 - Service Layer for Device Features

Objective:
- Isolate device-specific and transport-like operations.

Tasks:
1. Add scan mode and barcode normalization service.
2. Add image capture/library selection service.
3. Add backup export/import service with validation.

Files:
- New: `src/services/barcode-service.ts`
- New: `src/services/image-service.ts`
- New: `src/services/backup-service.ts`

Acceptance:
- Screens call clean service APIs instead of direct library code everywhere.

---

### Phase 6 - Reusable UI Components and Hooks

Objective:
- Build shared UX primitives to keep screens simple and consistent.

Tasks:
1. Define theme tokens.
2. Add core components (button, empty state, screen container).
3. Add barcode scanner panel with permission handling.
4. Add form field components and list rows.
5. Add hooks for bootstrap, focus refresh, and debounce.

Files:
- New: `src/theme.ts`
- New: `src/components/screen-container.tsx`
- New: `src/components/action-button.tsx`
- New: `src/components/empty-state.tsx`
- New: `src/components/barcode-scanner-panel.tsx`
- New: `src/components/photo-field.tsx`
- New: `src/components/item-list-row.tsx`
- New: `src/components/box-list-row.tsx`
- New: `src/components/forms/labeled-input.tsx`
- New: `src/hooks/use-app-bootstrap.ts`
- New: `src/hooks/use-debounced-value.ts`
- New: `src/hooks/use-focus-refresh.ts`

Acceptance:
- Shared components enable consistent interaction and visual style across flows.

---

### Phase 7 - Navigation Shell and App Bootstrap

Objective:
- Wire route stack and startup states.

Tasks:
1. Add root stack layout.
2. Gate app on DB bootstrap success.
3. Provide retry UI for initialization failures.

Files:
- New: `app/_layout.tsx`

Acceptance:
- App starts in controlled state with clear loading/error behavior.

---

### Phase 8 - Home and Scan-First Experience

Objective:
- Prioritize scan and fast-entry actions from launch screen.

Tasks:
1. Build Home action hub.
2. Surface recent boxes and recent searches.
3. Implement reusable scan screen with dual modes.
4. Implement not-found paths with recovery actions.

Files:
- New: `app/index.tsx`
- New: `app/scan.tsx`

Acceptance:
- Users can perform barcode-based lookup in seconds from app launch.

---

### Phase 9 - Item and Box Detail + CRUD Forms

Objective:
- Complete full lifecycle management of boxes/items.

Tasks:
1. Item detail with highlight from scan context.
2. Box detail with item listing and quick-add action.
3. Add/edit item form (aliases/tags/photo/box assignment).
4. Add/edit box form (barcode/location/photo).
5. Handle duplicate and validation errors.

Files:
- New: `app/items/[itemId].tsx`
- New: `app/items/edit.tsx`
- New: `app/boxes/[boxId].tsx`
- New: `app/boxes/edit.tsx`

Acceptance:
- Users can create, modify, delete, and navigate item/box relationships locally.

---

### Phase 10 - Local Search and Recent History

Objective:
- Make no-barcode item retrieval practical and fast.

Tasks:
1. Build search input and local live results.
2. Show box location in each result.
3. Store and replay recent queries.
4. Provide clear zero-result state.

Files:
- New: `app/search.tsx`

Acceptance:
- Querying by text reliably returns relevant local matches.

---

### Phase 11 - Settings and Manual Backup Workflow

Objective:
- Deliver manual family-sharing-ready mechanism without live sync.

Tasks:
1. Implement backup export and native share action.
2. Implement import from picked JSON file.
3. Validate payload and transactional restore.
4. Add clear user messaging around data replacement.

Files:
- New: `app/settings.tsx`

Acceptance:
- Users can export and restore local datasets manually.

---

### Phase 12 - Documentation and Handoff

Objective:
- Ensure team can continue implementation and iteration safely.

Tasks:
1. Write README architecture + setup + constraints.
2. Write detailed phase/file map document.
3. Capture extension guidance for future sync layer.

Files:
- New: `README.md`
- New: `docs/mvp-phases-and-file-map.md`
- New: `docs/implementation-design-document.md`

Acceptance:
- New contributor can run project and follow phased evolution without hidden context.

---

### Phase 13 - Hardening and QA (Next Iteration)

Objective:
- Improve reliability and release confidence.

Recommended tasks:
1. Add repository-level test harness for CRUD/search constraints.
2. Add scenario tests for backup import validation.
3. Add scan flow UX polish (loading lock + debounce tuning).
4. Add import conflict warnings and dry-run validation summary.

Candidate files to add:
- `tests/repositories/*.test.ts`
- `tests/services/backup-service.test.ts`
- `docs/test-plan.md`

Acceptance:
- Critical user flows pass deterministic automated tests.

## 14. File Change Register (Current MVP Build)

### Added

- `.gitignore`
- `README.md`
- `app.json`
- `app/_layout.tsx`
- `app/index.tsx`
- `app/scan.tsx`
- `app/search.tsx`
- `app/items/[itemId].tsx`
- `app/items/edit.tsx`
- `app/boxes/[boxId].tsx`
- `app/boxes/edit.tsx`
- `app/settings.tsx`
- `babel.config.js`
- `docs/mvp-phases-and-file-map.md`
- `docs/implementation-design-document.md`
- `expo-env.d.ts`
- `package.json`
- `src/theme.ts`
- `src/types/entities.ts`
- `src/types/forms.ts`
- `src/utils/date.ts`
- `src/utils/id.ts`
- `src/utils/text.ts`
- `src/database/client.ts`
- `src/database/migrations.ts`
- `src/database/seed.ts`
- `src/database/sqlite.ts`
- `src/repositories/errors.ts`
- `src/repositories/boxes-repository.ts`
- `src/repositories/items-repository.ts`
- `src/repositories/recent-searches-repository.ts`
- `src/repositories/search-repository.ts`
- `src/repositories/settings-repository.ts`
- `src/services/barcode-service.ts`
- `src/services/image-service.ts`
- `src/services/backup-service.ts`
- `src/components/action-button.tsx`
- `src/components/barcode-scanner-panel.tsx`
- `src/components/box-list-row.tsx`
- `src/components/empty-state.tsx`
- `src/components/item-list-row.tsx`
- `src/components/photo-field.tsx`
- `src/components/screen-container.tsx`
- `src/components/forms/labeled-input.tsx`
- `src/hooks/use-app-bootstrap.ts`
- `src/hooks/use-debounced-value.ts`
- `src/hooks/use-focus-refresh.ts`
- `tsconfig.json`

### Edited

- `app.json` (adjusted to remove missing icon/splash hard references for clean scaffold startup)
- `src/database/client.ts` (refactored to consume dedicated sqlite singleton)
- `src/hooks/use-focus-refresh.ts` (import source aligned to navigation hook)
- `src/repositories/items-repository.ts` (added last-used-box persistence logic)

## 15. Collaboration Workflow You Can Follow Later

Recommended phase execution rhythm:
1. Pick one phase.
2. Create/modify only files listed under that phase.
3. Run validation command set for that phase.
4. Commit phase atomically.
5. Move to next phase.

Suggested command cadence per phase:
- `npm run typecheck`
- `npm run start` (manual flow verification in Expo Go)

Manual QA smoke list after Phases 8-11:
1. Scan known item barcode -> correct box.
2. Scan unknown item barcode -> Add flow prefill.
3. Scan known box barcode -> contents list.
4. Create item without barcode -> searchable by name.
5. Create duplicate barcode -> warning shown.
6. Export backup -> JSON generated/shared.
7. Import backup -> local dataset replaced and visible.

## 16. Open Risks and Mitigations

1. Dependency version drift (Expo SDK alignment)
- Mitigation: run `npx expo install` to reconcile package versions.

2. Large media files in local storage
- Mitigation: image quality limit and optional compression step in future.

3. Backup schema evolution across versions
- Mitigation: include `schemaVersion` and explicit import validators.

4. Manual import accidental overwrite
- Mitigation: keep destructive confirm + add pre-import summary next iteration.

## 17. Success Criteria

MVP is successful when a household user can:
1. Find a known barcoded item in <10 seconds.
2. Scan any known box and view contents immediately.
3. Find no-barcode items by text search reliably.
4. Use app fully offline.
5. Transfer data manually via backup export/import when needed.

