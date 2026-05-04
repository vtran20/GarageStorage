# GarageStorage MVP - Detailed Phases and File Map

This document describes the implementation phases and exact file-level outputs for the current MVP starter build.

## Phase 1 - Project Foundation and Tooling

Goal:
- Create an Expo Router + TypeScript scaffold configured for a local-first mobile app.

Deliverables:
- Runtime/dependency manifest
- Expo app configuration
- TypeScript and Babel setup
- Ignore rules and env typing

Files:
- New: `package.json`
- New: `app.json`
- New: `tsconfig.json`
- New: `babel.config.js`
- New: `expo-env.d.ts`
- New: `.gitignore`

## Phase 2 - Domain Models and Utilities

Goal:
- Define stable entity contracts and helper utilities used across repositories/screens.

Deliverables:
- App entity interfaces
- Form value interfaces
- Date/ID/text utility helpers

Files:
- New: `src/types/entities.ts`
- New: `src/types/forms.ts`
- New: `src/utils/date.ts`
- New: `src/utils/id.ts`
- New: `src/utils/text.ts`

## Phase 3 - Local Database and Migrations

Goal:
- Build local persistence backbone with schema migration and starter seed data.

Deliverables:
- SQLite connection module
- Migration runner with schema versioning
- Initial schema (boxes, items, aliases, tags, recents, settings)
- Seed dataset for immediate manual testing

Files:
- New: `src/database/sqlite.ts`
- New: `src/database/migrations.ts`
- New: `src/database/seed.ts`
- New: `src/database/client.ts`

## Phase 4 - Repository Layer and Business Rules

Goal:
- Encapsulate all data access and critical local logic away from UI components.

Deliverables:
- Box CRUD repository
- Item CRUD repository
- Search repository (name/notes/alias/tag)
- Recent search history repository
- Settings repository (`last_used_box_id`)
- Duplicate barcode typed error

Files:
- New: `src/repositories/errors.ts`
- New: `src/repositories/boxes-repository.ts`
- New: `src/repositories/items-repository.ts`
- New: `src/repositories/search-repository.ts`
- New: `src/repositories/recent-searches-repository.ts`
- New: `src/repositories/settings-repository.ts`

## Phase 5 - Services and Reusable App Logic

Goal:
- Add reusable service abstractions for scan semantics, image handling, and backup operations.

Deliverables:
- Scan mode helpers and normalization
- Image capture/library helpers
- JSON backup export/import service with payload validation

Files:
- New: `src/services/barcode-service.ts`
- New: `src/services/image-service.ts`
- New: `src/services/backup-service.ts`

## Phase 6 - Reusable UI Components and Hooks

Goal:
- Build consistent UI primitives and behavior hooks to keep route files lean and maintainable.

Deliverables:
- Theme tokens
- Screen wrapper, buttons, empty states
- Barcode scanner panel
- Form input and photo field
- Item/box row components
- App bootstrap + focus refresh + debounce hooks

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

## Phase 7 - Navigation and MVP Screens

Goal:
- Implement all primary user flows with fast scan/search paths and local CRUD.

Deliverables:
- Root stack and bootstrap gate
- Home screen with prominent scan actions, recent boxes/searches
- Reusable scan flow (item mode / box mode)
- Search screen with local live search + history
- Item detail + edit/create
- Box detail + edit/create
- Settings/backup screen

Files:
- New: `app/_layout.tsx`
- New: `app/index.tsx`
- New: `app/scan.tsx`
- New: `app/search.tsx`
- New: `app/items/[itemId].tsx`
- New: `app/items/edit.tsx`
- New: `app/boxes/[boxId].tsx`
- New: `app/boxes/edit.tsx`
- New: `app/settings.tsx`

## Phase 8 - Docs and Handoff

Goal:
- Provide setup and architecture documentation plus implementation-phase traceability.

Deliverables:
- Main README with architecture, setup, and dependency choices
- Detailed phase-by-phase map with per-file ownership

Files:
- New: `README.md`
- New: `docs/mvp-phases-and-file-map.md`

## Notes on Future Extensions

Prepared extension points (not implemented in MVP):
- Sync layer over repository change boundaries
- Conflict policy around backup import merge
- Optional QR-based export/import transport
- Optional local OCR enhancement

