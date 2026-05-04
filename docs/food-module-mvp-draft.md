# Food Module MVP Draft (Integrated Into GarageStorage)

## Status Update

As of 2026-04-23, the app has moved beyond the original MVP footer assumption:

1. Primary footer now includes `Items` and `Food`.
2. `Items` is now a live workspace with `Items` and `Locations` segments.
3. Keep this draft as product intent/history, but use the change log and current screen files as the latest implementation reference.

## 1) Product Decision

Use **one app with a separate Food module**, not a separate app.

Why:

1. Reuse current strengths: barcode scanning, location mapping, local-first DB.
2. One household app is simpler for users.
3. Avoid split maintenance (two apps, two onboarding flows, two sync stacks).

Guardrail:

1. Keep Food UX isolated from Storage UX so core “find item fast” flow stays simple.

## 2) MVP Goal

Help users answer:

1. What food do I have?
2. How much do I have?
3. What is expiring soon or already expired?

## 3) MVP Scope

Include:

1. Mark item as food / non-food.
2. Track food quantity by batch.
3. Track expiry date by batch.
4. “Expiring soon” and “Expired” views.
5. Quick actions:
   - consume quantity
   - discard quantity
   - add stock
6. Keep all data local-first (no cloud required for this phase).

Out of scope for food MVP:

1. Nutrition facts and calories.
2. Recipes/meal planning.
3. Shopping list automation.
4. Supplier/receipt OCR.

## 4) Data Model (Recommended)

Keep existing `items` + `item_locations` as core. Add food-specific tables:

## 4.1 `food_profiles`

Purpose: food metadata per item.

Columns:

1. `item_id` TEXT PK FK -> `items(id)` ON DELETE CASCADE
2. `is_food` INTEGER NOT NULL DEFAULT 1
3. `default_unit` TEXT NOT NULL DEFAULT 'pcs'
4. `low_stock_threshold` REAL NULL
5. `storage_type` TEXT NULL (`pantry`, `fridge`, `freezer`, `other`)
6. `created_at` TEXT NOT NULL
7. `updated_at` TEXT NOT NULL

## 4.2 `food_batches`

Purpose: quantity and expiry at batch level.

Columns:

1. `id` TEXT PK
2. `item_location_id` TEXT NOT NULL FK -> `item_locations(id)` ON DELETE CASCADE
3. `quantity` REAL NOT NULL CHECK (`quantity >= 0`)
4. `unit` TEXT NOT NULL
5. `expires_at` TEXT NULL
6. `opened_at` TEXT NULL
7. `created_at` TEXT NOT NULL
8. `updated_at` TEXT NOT NULL
9. `consumed_at` TEXT NULL (soft close when fully consumed/discarded)

Indexes:

1. `idx_food_batches_expires_at`
2. `idx_food_batches_item_location_id`
3. optional partial index where `consumed_at IS NULL`

## 5) UX / Screen Plan

## 5.1 Food Dashboard

Sections:

1. Expired
2. Expiring in 7 days
3. Low stock
4. All food items (search/filter)

## 5.2 Food Item Detail

Show:

1. Total quantity across active batches.
2. Batches by nearest expiry.
3. Location for each batch.
4. Actions: consume, discard, add stock, edit expiry.

## 5.3 Quick Add Stock Flow

Fast path:

1. Scan/find item.
2. Scan/select location.
3. Enter quantity + unit + optional expiry.
4. Save as new batch.

## 5.4 Home Integration

1. Add `Food` tile on Home.
2. Original MVP assumption was to keep footer unchanged.
3. Current implementation has already promoted `Food` to a dedicated footer tab.

## 6) Architecture Impact

New/updated layers:

1. Database migration (`v4`) adds food tables.
2. New repositories:
   - `food-profiles-repository.ts`
   - `food-batches-repository.ts`
3. New queries in `search-repository` for food filters.
4. New UI feature folder for food components/screens.

## 7) File Plan (Draft)

Files to add:

1. `src/repositories/food-profiles-repository.ts`
2. `src/repositories/food-batches-repository.ts`
3. `src/components/food/food-batch-row.tsx`
4. `src/components/food/food-expiry-chip.tsx`
5. `src/components/food/food-quantity-editor.tsx`
6. `app/(tabs)/food.tsx`
7. `app/food/[itemId].tsx`
8. `tests/repositories/food-batches-repository.test.ts`
9. `tests/screens/food-dashboard.test.tsx`
10. `tests/screens/food-item-detail.test.tsx`

Files to edit:

1. `src/database/migrations.ts`
2. `src/types/entities.ts`
3. `app/(tabs)/home.tsx` (Food tile)
4. `app/items/edit.tsx` (optional: mark as food)
5. `app/items/[itemId].tsx` (optional food summary block)
6. `docs/architecture-database-relationship.md`

## 8) Phased Implementation Plan

## Phase 0 — Design Freeze

1. Confirm units strategy (`pcs`, `g`, `kg`, `ml`, `l`).
2. Confirm expiry windows (`expired`, `<= 7 days`, `<= 30 days`).
3. Confirm consume/discard semantics.

Exit criteria:

1. Signed-off behavior rules.

## Phase 1 — Schema + Repositories

1. Add DB migration for `food_profiles` + `food_batches`.
2. Implement repository CRUD for batches/profile.
3. Add deterministic queries:
   - expired list
   - expiring soon list
   - low stock list

Exit criteria:

1. Repository tests green.
2. Existing data preserved.

## Phase 2 — Food Dashboard

1. Build `app/(tabs)/food.tsx`.
2. Add sections: expired, expiring soon, low stock.
3. Add Home tile to open Food dashboard.

Exit criteria:

1. User can see actionable expiry list in one screen.

## Phase 3 — Food Item Detail + Batch Actions

1. Build `app/food/[itemId].tsx`.
2. Add add-stock, consume, discard flows.
3. Update quantity and batch status transactionally.

Exit criteria:

1. Quantity changes are reliable and reflected immediately.

## Phase 4 — Scan Integration

1. Reuse scan/find to open food context when item is food.
2. Add quick “Add stock” action from scan result for food items.

Exit criteria:

1. Common pantry workflow works in <= 4 taps after scan.

## Phase 5 — Polish + Regression

1. Empty/error states for food flows.
2. Accessibility labels and keyboard handling.
3. Regression tests for storage flows (ensure no breakage).

Exit criteria:

1. `typecheck`, tests, quality checks pass.
2. Existing non-food flows unaffected.

## 9) Risks and Mitigations

1. **Risk:** Mixed storage + food UI becomes cluttered.
   - Mitigation: keep dedicated Food screens and components.
2. **Risk:** Quantity unit inconsistency.
   - Mitigation: enforce normalized units + defaults.
3. **Risk:** Batch data entry too slow.
   - Mitigation: short form + remembered defaults per item.

## 10) Recommended Order Relative to Current TODO

1. Finish iOS Maestro deferred QA task.
2. Implement Food Module MVP (local-only).
3. After food model stabilizes, proceed with Family Cloud Sync.

Reason:

1. Cloud sync should come after domain schema stabilizes to avoid rework.
