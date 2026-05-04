# Scan Assign + Multi-Location UX Implementation Plan

> **For execution:** Implement in phases with test-first workflow for repositories/services and smoke validation after each milestone.

**Goal:** Make barcode workflows faster with fewer taps by adding explicit not-found creation CTAs, two-scan assign flow, multi-location item support, scan success feedback, and lightweight first-time guidance.

**Architecture:** Keep tab-first UI and local-first data. Introduce `item_locations` join table as the only source of item-to-box truth (Option 2). Add an assign scan state machine in the scanner experience. Keep repositories as business boundary and migrate schema safely without cloud dependencies.

**Tech stack:** Expo Router, React Native, TypeScript, Expo SQLite, expo-camera, expo-av (sound), expo-haptics, Jest + React Native Testing Library, Maestro (iOS only).

---

## 1) Scope Lock and UX Decisions

### 1.1 Product decisions to lock before coding
1. Assign mode is first-class in Scan tab.
2. Scan item not found -> CTA: `Create Item`.
3. Scan box not found -> CTA: `Create Box`.
4. Item can exist in multiple boxes via join table.
5. Item detail shows `Primary Location` first and `Also Stored In`.
6. First-run guide is compact and dismissible, always reachable from help icon.

### 1.2 Files
- Modify: `/Users/vutran/Projects/GarageStorage/docs/ui-redesign-v2-implementation-design.md`
- Modify: `/Users/vutran/Projects/GarageStorage/docs/testing/ui-regression-matrix.md`
- Modify: `/Users/vutran/Projects/GarageStorage/docs/review/ui-redesign-code-review-checklist.md`

### 1.3 Exit criteria
1. UX decisions are documented and frozen.
2. No ambiguous behavior around multi-location assignment.

---

## 2) Data Model Redesign (Many-to-Many Item Locations)

### 2.1 Schema changes (Option 2: immediate legacy removal)
1. Add migration `version 2` with new table:
   - `item_locations`
   - columns: `id`, `item_id`, `box_id`, `quantity`, `note`, `is_primary`, `created_at`, `updated_at`
   - constraints:
     - `UNIQUE(item_id, box_id)`
     - FK `item_id -> items.id ON DELETE CASCADE`
     - FK `box_id -> boxes.id ON DELETE CASCADE`
2. Add partial unique index to allow one primary location per item.
3. Backfill from legacy `items.box_id` into `item_locations`.
4. Remove legacy `items.box_id` in the same migration (table rebuild strategy in SQLite).
5. Update backup import/export payload handling to no longer rely on `items.box_id`.

### 2.2 Files
- Modify: `/Users/vutran/Projects/GarageStorage/src/database/migrations.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/src/types/entities.ts`
- Add: `/Users/vutran/Projects/GarageStorage/src/repositories/item-locations-repository.ts`

### 2.3 Tests
- Add: `/Users/vutran/Projects/GarageStorage/tests/repositories/item-locations-repository.test.ts`
- Add: `/Users/vutran/Projects/GarageStorage/tests/database/migrations-v2.test.ts`

### 2.4 Exit criteria
1. DB upgrade creates and backfills `item_locations`.
2. Existing users keep assignments after migration.
3. Duplicate `(item_id, box_id)` is prevented.
4. `items` table no longer includes `box_id`.

---

## 3) Repository Refactor for Location-Aware Reads/Writes

### 3.1 Repository behavior changes
1. `getItemByBarcode` and `getItemById` return all locations.
2. `listItemsByBoxId` uses `item_locations` join.
3. New repository operations:
   - `assignItemToBox(itemId, boxId, options)`
   - `removeItemLocation(itemId, boxId)`
   - `setPrimaryLocation(itemId, boxId)`
   - `listLocationsForItem(itemId)`
4. Remove all code paths that read/write `items.box_id`.

### 3.2 Files
- Modify: `/Users/vutran/Projects/GarageStorage/src/repositories/items-repository.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/src/repositories/boxes-repository.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/src/repositories/search-repository.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/src/types/entities.ts`
- Add: `/Users/vutran/Projects/GarageStorage/src/types/location.ts`

### 3.3 Tests
- Add: `/Users/vutran/Projects/GarageStorage/tests/repositories/items-multilocation.test.ts`
- Add: `/Users/vutran/Projects/GarageStorage/tests/repositories/boxes-join-table.test.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/tests/screens/find-tab.test.tsx`

### 3.4 Exit criteria
1. Item detail payload includes ordered locations.
2. Box contents query still performs fast and correctly.
3. No repository query references `items.box_id`.

---

## 4) Scanner UX Upgrade: Find + Assign Modes

### 4.1 UX behavior
1. Scan mode segmented control becomes:
   - `Find Item`
   - `Find Box`
   - `Assign`
2. Assign flow:
   - scan item first
   - banner shows selected item and “Now scan box to assign”
   - scan box -> assignment success toast + undo action
3. If assign-mode item scan not found -> show `Create Item`.
4. If assign-mode box scan not found -> show `Create Box`.
5. If assignment already exists -> show `Already assigned` message.

### 4.2 Files
- Modify: `/Users/vutran/Projects/GarageStorage/app/(tabs)/scan.tsx`
- Modify: `/Users/vutran/Projects/GarageStorage/src/components/barcode-scanner-panel.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/src/hooks/use-assign-scan-session.ts`
- Add: `/Users/vutran/Projects/GarageStorage/src/components/assign/assign-scan-banner.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/src/components/assign/assign-result-toast.tsx`

### 4.3 Tests
- Add: `/Users/vutran/Projects/GarageStorage/tests/screens/scan-assign-flow.test.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/tests/hooks/use-assign-scan-session.test.ts`

### 4.4 Exit criteria
1. Assigning item-to-box requires only 2 scans in happy path.
2. Unknown barcode paths always provide creation CTA.

---

## 5) Scan Success Feedback (Sound + Haptics)

### 5.1 UX behavior
1. Successful scan plays short sound and haptic.
2. Failure/not found uses softer feedback.
3. Add settings toggle:
   - `Scan Sound` on/off
   - `Haptics` on/off

### 5.2 Library additions
1. `expo-haptics`
2. `expo-av`

### 5.3 Files
- Modify: `/Users/vutran/Projects/GarageStorage/package.json`
- Modify: `/Users/vutran/Projects/GarageStorage/app/settings.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/src/services/scan-feedback-service.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/src/repositories/settings-repository.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/app/(tabs)/scan.tsx`

### 5.4 Tests
- Add: `/Users/vutran/Projects/GarageStorage/tests/services/scan-feedback-service.test.ts`
- Add: `/Users/vutran/Projects/GarageStorage/tests/screens/settings-feedback-toggle.test.tsx`

### 5.5 Exit criteria
1. Feedback works on success and can be disabled.
2. No crash if audio/haptics unavailable.

---

## 6) Item and Box Detail Redesign for Multi-Location

### 6.1 UX behavior
1. Item detail shows:
   - primary location card
   - additional locations list
   - actions: `Add Location`, `Make Primary`, `Remove Location`
2. Box detail remains simple:
   - list of contained items from join table
   - optional badge if item exists in multiple boxes

### 6.2 Files
- Modify: `/Users/vutran/Projects/GarageStorage/app/items/[itemId].tsx`
- Modify: `/Users/vutran/Projects/GarageStorage/app/boxes/[boxId].tsx`
- Add: `/Users/vutran/Projects/GarageStorage/src/components/item/item-locations-card.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/src/components/item/location-row.tsx`

### 6.3 Tests
- Add: `/Users/vutran/Projects/GarageStorage/tests/screens/item-detail-locations.test.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/tests/screens/box-detail-multilocation-badge.test.tsx`

### 6.4 Exit criteria
1. Users can manage multiple locations without opening complex forms.
2. Core “where is my item” remains obvious at top.

---

## 7) Add/Edit Form Simplification for New Relationship

### 7.1 UX behavior
1. Item form no longer treats one box as hard binding.
2. Item create can optionally include an initial box selection.
3. Post-save location assignment is still possible from scan flow and item detail.

### 7.2 Files
- Modify: `/Users/vutran/Projects/GarageStorage/app/items/edit.tsx`
- Modify: `/Users/vutran/Projects/GarageStorage/src/types/forms.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/src/repositories/items-repository.ts`

### 7.3 Tests
- Add: `/Users/vutran/Projects/GarageStorage/tests/screens/item-edit-initial-location.test.tsx`

### 7.4 Exit criteria
1. Item create/edit remains quick.
2. No confusion between metadata edit and location management.

---

## 8) Lightweight First-Time Guide + Persistent Help Entry

### 8.1 UX behavior
1. Show compact onboarding once (3 cards max):
   - scan item
   - scan box
   - assign item to box in 2 scans
2. Add persistent small help icon in key screens.
3. Add `How to use` entry in settings.
4. Store dismissed state in `settings`.

### 8.2 Files
- Add: `/Users/vutran/Projects/GarageStorage/app/help.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/src/components/onboarding/quick-start-sheet.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/src/components/onboarding/help-fab.tsx`
- Modify: `/Users/vutran/Projects/GarageStorage/app/_layout.tsx`
- Modify: `/Users/vutran/Projects/GarageStorage/app/(tabs)/home.tsx`
- Modify: `/Users/vutran/Projects/GarageStorage/app/settings.tsx`
- Modify: `/Users/vutran/Projects/GarageStorage/src/repositories/settings-repository.ts`
- Modify: `/Users/vutran/Projects/GarageStorage/src/navigation/routes.ts`

### 8.3 Tests
- Add: `/Users/vutran/Projects/GarageStorage/tests/screens/onboarding-first-run.test.tsx`
- Add: `/Users/vutran/Projects/GarageStorage/tests/screens/help-route.test.tsx`

### 8.4 Exit criteria
1. New users can complete first task in under 30 seconds.
2. Returning users are not blocked by repeated onboarding.

---

## 9) Search and Results UX Enhancements

### 9.1 UX behavior
1. Find results show:
   - primary location
   - `+N other locations` when applicable
2. Search ranking boosts exact name and alias matches.
3. Maintain recent searches with one-tap rerun.

### 9.2 Files
- Modify: `/Users/vutran/Projects/GarageStorage/app/(tabs)/find.tsx`
- Modify: `/Users/vutran/Projects/GarageStorage/src/repositories/search-repository.ts`
- Add: `/Users/vutran/Projects/GarageStorage/src/components/search/search-result-card.tsx`

### 9.3 Tests
- Add: `/Users/vutran/Projects/GarageStorage/tests/repositories/search-ranking-multilocation.test.ts`
- Add: `/Users/vutran/Projects/GarageStorage/tests/screens/find-results-location-summary.test.tsx`

### 9.4 Exit criteria
1. Search clearly answers where items are.
2. No major regression in responsiveness.

---

## 10) Security and Best-Practice Gates

### 10.1 Security checks
1. Keep permissions limited to camera/photos; no new network/cloud SDKs.
2. Validate new dependencies (`expo-av`, `expo-haptics`) are local-only safe.
3. Keep backup import validation strict.

### 10.2 Best-practice checks
1. Add accessibility labels for scan mode and assign-step status.
2. Keep style tokens centralized in `src/theme.ts`.
3. Avoid long blocking text in UI; keep copy short and actionable.

### 10.3 Files
- Modify: `/Users/vutran/Projects/GarageStorage/scripts/security/check-expo-permissions.mjs`
- Modify: `/Users/vutran/Projects/GarageStorage/docs/security/ui-redesign-security-checklist.md`
- Modify: `/Users/vutran/Projects/GarageStorage/docs/review/ui-redesign-code-review-checklist.md`
- Modify: `/Users/vutran/Projects/GarageStorage/README.md`

### 10.4 Exit criteria
1. `npm run check:security` passes.
2. No cloud behavior introduced.

---

## 11) Full Test Plan and Regression Plan

### 11.1 Automated command sequence
1. `npm run typecheck`
2. `npx expo-doctor`
3. `npm run test`
4. `npm run check:security`

### 11.2 Maestro iOS-only smoke sequence
1. `maestro test .maestro/smoke-home-scan-find.yaml`
2. `maestro test .maestro/smoke-add-and-open-box.yaml`
3. `maestro test .maestro/smoke-item-locate-flow.yaml`
4. Add new flow:
   - `.maestro/smoke-assign-item-to-second-box.yaml`

### 11.3 Files
- Add: `/Users/vutran/Projects/GarageStorage/.maestro/smoke-assign-item-to-second-box.yaml`
- Modify: `/Users/vutran/Projects/GarageStorage/docs/testing/ui-regression-matrix.md`
- Modify: `/Users/vutran/Projects/GarageStorage/package.json`

### 11.4 Regression checklist additions
1. Assign existing item to second box and verify both locations visible.
2. Remove one location and ensure item still exists.
3. Set primary location and verify ordering in item detail/search.
4. Not-found scans always show create CTA.
5. Onboarding appears once and remains reachable via help entry.

---

## 12) Rollout Strategy and Risk Controls

### 12.1 Rollout steps
1. Run preflight integrity script and local backup before migration rollout.
2. Ship migration + repository + UI changes together (single source model).
3. Enable sound/haptics and onboarding after multi-location core is stable.

### 12.2 Risk controls
1. Add migration dry-run tests with seeded edge cases.
2. Add telemetry-free local debug logs for migration and assignment.
3. Provide rollback script that restores from backup snapshot if migration fails.
4. Block release if any query still references `items.box_id`.

### 12.3 Exit criteria
1. All automated checks pass.
2. iOS smoke tests pass on connected iPhone/simulator.
3. Manual regression matrix is fully green with no blocker defects.
