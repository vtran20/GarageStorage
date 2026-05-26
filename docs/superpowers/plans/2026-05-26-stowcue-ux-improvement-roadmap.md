# StowCue UX Improvement Roadmap Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve StowCue's daily user experience by making storage setup, search, food tracking, backup, and label workflows faster and clearer while preserving the current local-first privacy model.

**Architecture:** Build in small, testable chunks on top of the existing Expo Router screens, SQLite repositories, service layer, and shared UI primitives. Keep all new behavior local-first unless a future plan explicitly approves cloud sync or remote services.

**Tech Stack:** Expo SDK 54, React Native, TypeScript, Expo Router, expo-sqlite, expo-camera, expo-file-system, expo-sharing, Jest, React Native Testing Library.

---

## Baseline

Validated on 2026-05-26 before storing this plan:

- `npm run typecheck` passed.
- `npm run test` passed: 27 suites, 62 tests.
- `node ./scripts/security/check-expo-permissions.mjs` passed.
- `npm run check:store-metadata` passed.

Current product constraints:

- Public app name remains `StowCue`.
- App remains local-first: no login, sync, ads, analytics, tracking, or remote AI.
- Preserve App Store privacy posture as "Data Not Collected" unless future code changes data collection.
- Preserve unrelated dirty worktree changes.
- For meaningful user-facing behavior changes, update `docs/CHANGELOG.md` and add a detailed `docs/changes/` entry with validation evidence.

## Implementation Order

1. Foundation UX fixes: expose existing data fields and make assignment easier.
2. Home, search, and browsing improvements: surface what needs attention and make finding items more forgiving.
3. Food tracking polish: reduce text-entry friction and add a restock workflow.
4. Backup, setup, and labels: make trust, recovery, and physical organization easier.

Each chunk should be completed with focused tests before moving to the next chunk.

## Chunk 1: Foundation UX Fixes

### Task 1: Complete Simple Item Form Data Capture

**Files:**

- Modify: `src/types/forms.ts`
- Modify: `app/items/edit.tsx`
- Test: `tests/screens/item-form.test.tsx` or extend an existing item form screen test
- Potential docs: `docs/changes/YYYY-MM-DD-item-form-data-capture.md`, `docs/CHANGELOG.md`

**Behavior:**

- Keep item aliases hidden/deferred to avoid adding another user-facing concept.
- Add `notesText` to `ItemFormValues`.
- Keep the current `Tags` field as the simple search helper.
- Load existing item tags, notes, barcode, name, and photo when editing.
- Save tags through `parseAliasesAndTags('', values.tagsText)`.
- Preserve and save optional item notes instead of forcing `notes: null`.
- Honor `boxId` query param in add mode:
  - If launched from a location detail, show a small "Will assign to {location}" message.
  - On create, pass that box as `initialBoxId`.
  - If the item was created with an initial location, route directly to item detail without asking the user to assign again.
  - If there is no initial location, keep the existing "Assign now" prompt.

**Steps:**

- [ ] Add a failing screen test for editing an existing item with tags and notes.
- [ ] Run the targeted test and confirm it fails for missing fields or missing save behavior.
- [ ] Extend `ItemFormValues`.
- [ ] Add a notes field to `app/items/edit.tsx`.
- [ ] Keep aliases as `[]` and pass parsed tags plus optional notes into `createItem` and `updateItem`.
- [ ] Add a failing test for add-from-location behavior using `boxId`.
- [ ] Implement location preselection and direct post-create routing.
- [ ] Run targeted item form tests.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry if behavior changed.

### Task 2: Keep Location Form Minimal

**Files:**

- Review: `src/types/forms.ts`
- Review: `app/boxes/edit.tsx`
- Test: existing location form/screen tests if location files are touched
- Potential docs: only if implementation changes visible location behavior

**Behavior:**

- Keep location editing simple: `Location Name` and `Barcode`.
- Do not expose location photo, location note, or location notes in this pass.
- Existing hidden database fields may remain for compatibility, but they should not add UI friction.

**Steps:**

- [ ] Confirm `BoxFormValues` remains name + barcode.
- [ ] Confirm `app/boxes/edit.tsx` remains focused on location name + barcode.
- [ ] Add or update a test only if location form behavior changes.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry only if behavior changed.

### Task 3: Always Show Item Location Management

**Files:**

- Modify: `app/items/[itemId].tsx`
- Modify if needed: `src/components/item/item-locations-card.tsx`
- Test: `tests/screens/item-detail-locations.test.tsx`
- Potential docs: `docs/changes/YYYY-MM-DD-item-location-management-visibility.md`, `docs/CHANGELOG.md`

**Behavior:**

- Render `ItemLocationsCard` for zero, one, and many locations.
- Keep "Assign Location" visible for every item.
- Use `APP_ROUTES.scan({ mode: 'assign', itemId })` instead of hard-coded scan URLs.
- For one location, still allow opening the location, removing it, and assigning another location.

**Steps:**

- [ ] Add or update tests for zero-location and one-location item detail states.
- [ ] Remove the `locations.length > 1` rendering gate.
- [ ] Ensure `ItemLocationsCard` handles empty and single-location states cleanly.
- [ ] Run targeted item detail tests.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry if behavior changed.

## Chunk 2: Home, Search, and Browsing Improvements

### Task 4: Add Home Attention Summary

**Files:**

- Modify: `app/(tabs)/home.tsx`
- Modify or create: repository helpers for attention counts
- Test: `tests/screens/home-tab.test.tsx`
- Potential docs: `docs/changes/YYYY-MM-DD-home-attention-summary.md`, `docs/CHANGELOG.md`

**Behavior:**

- Add a compact Home section that surfaces:
  - Unassigned items.
  - Expired food batches.
  - Expiring soon food batches.
  - Low-stock food items.
  - Recent searches if no urgent attention exists.
- Each row or chip should deep-link to the relevant tab or filtered view.
- Keep the quick action grid, but make the screen feel like a dashboard instead of only a launcher.

**Steps:**

- [ ] Add failing Home tests for attention rows and navigation targets.
- [ ] Add repository helper queries with small limits/counts.
- [ ] Render the attention summary with existing UI primitives.
- [ ] Run Home screen tests.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry.

### Task 5: Improve Search Matching and Filters

**Files:**

- Modify: `src/repositories/search-repository.ts`
- Modify: `src/types/entities.ts`
- Modify: `app/(tabs)/find.tsx`
- Modify if needed: `src/components/search/search-result-card.tsx`
- Test: `tests/repositories/search-repository.test.ts`
- Test: `tests/screens/find-tab.test.tsx`
- Test: `tests/screens/find-results-location-summary.test.tsx`
- Potential docs: `docs/changes/YYYY-MM-DD-location-aware-search-filters.md`, `docs/CHANGELOG.md`

**Behavior:**

- Search across item name, item notes, tags, primary location name, and location barcode.
- Add filters for:
  - All.
  - Food.
  - Needs Location.
  - No Photo.
  - Recently Updated.
- Keep debounced local search.
- Make result cards explain why an item is relevant when the match is a location or tag.

**Steps:**

- [ ] Add repository tests for location-name and location-barcode matches.
- [ ] Add repository tests for each filter.
- [ ] Extend search result metadata only as much as the UI needs.
- [ ] Update Find scope/filter chips.
- [ ] Update result card copy for location matches.
- [ ] Run search repository and Find screen tests.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry.

### Task 6: Add Lightweight List Filtering

**Files:**

- Modify: `app/(tabs)/items.tsx`
- Test: `tests/screens/items-tab.test.tsx`
- Potential docs: same change entry as Task 5 if implemented together

**Behavior:**

- Add local filter input to Items view.
- Add local filter input to Locations view.
- Do not add new routes or backend-like query complexity for this pass.
- Keep lists responsive for current local data volumes.

**Steps:**

- [ ] Add failing tests for filtering items and locations.
- [ ] Add local state and memoized filtering.
- [ ] Preserve existing view chips and add actions.
- [ ] Run Items tab tests.
- [ ] Run `npm run typecheck` and `npm run test`.

## Chunk 3: Food Tracking Polish

### Task 7: Add Date Presets and Quantity Controls

**Files:**

- Create: `src/components/food/expiry-date-input.tsx`
- Create: `src/components/food/quantity-stepper.tsx`
- Modify: `app/food/[itemId].tsx`
- Test: `tests/screens/food-item-detail.test.tsx`
- Potential docs: `docs/changes/YYYY-MM-DD-food-entry-polish.md`, `docs/CHANGELOG.md`

**Behavior:**

- Keep manual `YYYY-MM-DD` entry for reliability.
- Add quick expiry chips:
  - No expiry.
  - Today.
  - 3 days.
  - 7 days.
  - 30 days.
- Add quantity stepper controls for add stock.
- Add custom consume/discard quantity input instead of only "Use 1" and "Discard 1".
- Do not add a native dependency in this pass.

**Steps:**

- [ ] Add tests for expiry presets updating the expiry field.
- [ ] Add tests for quantity stepper increment/decrement.
- [ ] Add tests for custom consume/discard amounts.
- [ ] Create small food input components.
- [ ] Wire components into food item detail.
- [ ] Run food item detail tests.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry.

### Task 8: Add Restock List

**Files:**

- Modify: `app/(tabs)/food.tsx`
- Modify if needed: `src/repositories/food-batches-repository.ts`
- Test: `tests/screens/food-dashboard.test.tsx`
- Test if repository changes: `tests/repositories/food-batches-repository.test.ts`
- Potential docs: same change entry as Task 7 or a separate restock entry

**Behavior:**

- Show a Restock List section derived from low-stock food items.
- Provide clear item, current quantity, unit, and threshold.
- Tapping a restock item opens the food item detail.
- Keep it local and derived from existing food profiles; no shopping account or external service.

**Steps:**

- [ ] Add failing Food dashboard test for Restock List.
- [ ] Reuse `listLowStockFoodItems` unless it needs extra metadata.
- [ ] Render Restock List as an action-oriented section.
- [ ] Run food dashboard tests.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry.

## Chunk 4: Backup, Setup, and Labels

### Task 9: Add Backup Import Preview

**Files:**

- Modify: `src/services/backup-service.ts`
- Modify: `app/settings.tsx`
- Test: `tests/services/backup-service.test.ts`
- Potential docs: `docs/changes/YYYY-MM-DD-backup-import-preview.md`, `docs/CHANGELOG.md`

**Behavior:**

- Before destructive import, parse the selected backup and show a preview:
  - Item count.
  - Location count.
  - Item-location assignment count.
  - Food profile count.
  - Food batch count.
- Require a second confirmation after preview.
- Keep import transactional replacement behavior unchanged after confirmation.

**Steps:**

- [ ] Add backup service tests for preview parsing.
- [ ] Add backup service function that validates and summarizes payload without mutating the database.
- [ ] Update Settings import flow to show preview before final confirmation.
- [ ] Run backup service tests.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry.

### Task 10: Add First-Run Setup Checklist

**Files:**

- Modify: `app/(tabs)/home.tsx`
- Modify: `src/repositories/settings-repository.ts`
- Modify if needed: `src/components/onboarding/quick-start-sheet.tsx`
- Test: `tests/screens/onboarding-first-run.test.tsx`
- Test: `tests/screens/home-tab.test.tsx`
- Potential docs: `docs/changes/YYYY-MM-DD-first-run-setup-checklist.md`, `docs/CHANGELOG.md`

**Behavior:**

- Add a setup checklist for new or empty installs:
  - Create first location.
  - Add first item.
  - Assign an item to a location.
  - Export first backup.
- Hide or collapse checklist once completed or dismissed.
- Store dismiss/progress state locally in settings.

**Steps:**

- [ ] Add tests for empty install checklist display.
- [ ] Add settings helpers for checklist dismissed/progress state.
- [ ] Render checklist on Home only when useful.
- [ ] Wire checklist actions to existing routes.
- [ ] Run onboarding and Home tests.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Add changelog and detailed change entry.

### Task 11: Add Printable Label Export

**Files:**

- Create: `src/services/label-export-service.ts`
- Modify: `app/boxes/[boxId].tsx`
- Modify if useful: `app/items/[itemId].tsx`
- Test: `tests/services/label-export-service.test.ts`
- Potential docs: `docs/changes/YYYY-MM-DD-printable-label-export.md`, `docs/CHANGELOG.md`

**Behavior:**

- Export a local shareable HTML label sheet for a location or item.
- Include StowCue name, item/location name, barcode value, and a scannable QR code if implemented with a pure JS dependency.
- If adding QR generation, prefer a pure JavaScript package with no native capabilities and document dependency/privacy impact.
- Use `expo-file-system` and `expo-sharing`; do not add cloud services.

**Steps:**

- [ ] Decide whether first pass is text-only labels or QR labels with a pure JS dependency.
- [ ] Add failing tests for generated label HTML.
- [ ] Implement label HTML generation in a service.
- [ ] Add Share Label action to location detail first.
- [ ] Optionally add Share Label action to item detail.
- [ ] Run label service tests.
- [ ] Run `npm run typecheck`, `npm run test`, and permission/security check.
- [ ] Add changelog and detailed change entry.

## Final Acceptance

- All selected chunks pass `npm run typecheck` and `npm run test`.
- Permission/security checks still pass after every dependency or native capability change.
- Store metadata remains valid when user-facing copy changes.
- App remains local-first and privacy posture remains accurate.
- Changelog and detailed change entries exist for each completed user-facing behavior change.
