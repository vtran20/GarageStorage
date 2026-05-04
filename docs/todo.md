# GarageStorage TODO

## Open Tasks

- [ ] Resolve dependency audit findings from Expo toolchain packages
  - Goal:
    - Bring `npm run check:security` to green without breaking current Expo SDK compatibility.
  - Current findings:
    - `@xmldom/xmldom` high severity advisory
    - `uuid` moderate advisory through `xcode`
  - Constraints:
    - Avoid forced downgrades or major Expo version jumps just to silence audit output.
    - Prefer Expo-compatible patch upgrades first.
  - Done when:
    - `npm run check:security` passes fully, including `npm audit --omit=dev --audit-level=moderate`.

- [ ] Enable and run iOS-only Maestro smoke tests (deferred)
  - Scope:
    - Use real iOS target only (no web fallback).
    - Run:
      - `.maestro/smoke-home-scan-find.yaml`
      - `.maestro/smoke-add-and-open-box.yaml`
      - `.maestro/smoke-item-locate-flow.yaml`
  - Prerequisites:
    - Install Xcode from App Store.
    - Open Xcode once and accept license/components.
    - Configure developer path:
      - `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`
    - Confirm iOS simulator/device is visible to Maestro.
  - Done when:
    - All 3 iOS Maestro smoke flows pass.
    - Results are recorded in `docs/testing/ui-regression-matrix.md`.

- [x] Implement Food module MVP (integrated, local-first)
  - Goal:
    - Add food quantity + expiry management without cluttering core storage flows.
  - Draft:
    - `docs/food-module-mvp-draft.md`
  - Scope:
    - Add food-specific metadata/profile and batch tracking tables.
    - Track quantity + expiry per batch.
    - Build Food dashboard (`Expired`, `Expiring Soon`, `Low Stock`).
    - Add quick actions: add stock, consume, discard.
    - Add Home tile entry point to Food module.
  - Constraints:
    - Keep existing storage workflows unchanged.
    - Keep local-first behavior; no cloud dependency for food MVP.
    - Reuse current scan/find patterns where practical.
  - Done when:
    - Users can track food quantity/expiry and act on expiring items in a few taps.
    - Existing scan/find/storage features pass regression checks.
  - Phased checklist:
    - [x] Phase 0: Design freeze (units, expiry windows, consume/discard rules)
    - [x] Phase 1: DB migration + repositories
    - [x] Phase 2: Food dashboard screen
    - [x] Phase 3: Food item detail + batch actions
    - [x] Phase 4: Scan integration for quick stock updates
    - [x] Phase 5: QA/regression + polish

- [ ] Implement family sharing cloud sync (deferred, post-MVP)
  - Goal:
    - Keep local-first UX, add optional household sync across devices.
  - Draft:
    - `docs/family-cloud-sync-draft.md`
  - Scope:
    - Add sync metadata to core entities (`household_id`, `updated_at`, `deleted_at`, version/revision).
    - Add local sync tables (`sync_outbox`, `sync_cursor`, optional `sync_errors`).
    - Build backend delta sync APIs (`push` local changes, `pull` since cursor).
    - Define conflict rules (MVP default: last-write-wins; preserve `item_locations` uniqueness).
    - Add secure auth/authorization by household and encrypted transport.
  - Constraints:
    - Do not replace full local SQLite file during sync.
    - Use tombstones for deletes.
    - Keep offline behavior fully functional.
  - Done when:
    - Two devices in same household can add/edit boxes/items and converge after sync.
    - Conflict resolution and retry behavior are documented and tested.
  - Phased checklist:
    - [ ] Phase 0: Design freeze (conflict rules, API contract, migration strategy)
    - [ ] Phase 1: Cloud foundation (auth + household + sync endpoints scaffold)
    - [ ] Phase 2: Client sync metadata migration
    - [ ] Phase 3: Local outbox + push worker
    - [ ] Phase 4: Pull + cursor apply pipeline
    - [ ] Phase 5: Conflict handling UX (minimal, deterministic)
    - [ ] Phase 6: Family sharing settings/join/invite UX
    - [ ] Phase 7: Optional photo sync
    - [ ] Phase 8: Production hardening and rollout

## Recommended Implementation Order

1. iOS-only Maestro smoke tests
2. Food module MVP (local-first, schema/domain stabilization)
3. Family cloud sync (after food model stabilizes)
