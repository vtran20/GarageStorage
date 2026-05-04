# Phase 3: Food Tab Hub Upgrade

## Date
2026-04-23

## Owner
Codex + project team

## Summary

Implemented Phase 3 of the `Items`/`Food` UX track by making Food a first-class tab screen and tightening the dashboard for faster triage.

1. Moved the Food dashboard into the tab group as `app/(tabs)/food.tsx`.
2. Removed duplicate standalone `app/food/index.tsx` dashboard route.
3. Added summary stat chips on Food dashboard:
   - `Expired`
   - `Expiring`
   - `Low Stock`
4. Kept existing food quick actions and list sections:
   - `Scan Stock`
   - `Find Item`
   - expired/expiring/low-stock sections
5. Aligned route contracts and tab configuration so Food is fully represented in primary tab routing.

## Why

1. Food is a high-frequency workflow and should be structurally equal to other primary tabs.
2. Having both tab-like footer access and separate stack dashboard route created avoidable navigation inconsistency.
3. Summary counters reduce cognitive load by showing urgency at a glance.

## Files Changed

### Added
- `app/(tabs)/food.tsx`
- `docs/changes/2026-04-23-phase3-food-tab-hub-upgrade.md`

### Deleted
- `app/food/index.tsx`

### Edited
- `app/(tabs)/_layout.tsx`
- `app/_layout.tsx`
- `src/navigation/routes.ts`
- `src/components/ui/stat-chip.tsx`
- `tests/screens/food-dashboard.test.tsx`
- `tests/navigation/tab-layout.test.tsx`
- `docs/food-module-mvp-draft.md`
- `docs/CHANGELOG.md`

## Validation Evidence

1. Targeted tests:
   - `npm run test -- tests/screens/food-dashboard.test.tsx tests/navigation/tab-layout.test.tsx tests/components/global-footer.test.tsx tests/screens/home-tab.test.tsx tests/screens/food-item-detail.test.tsx` -> pass
2. `npm run typecheck` -> pass
3. `npm run test` -> pass (`21` suites, `39` tests)
4. Security checks:
   - `node ./scripts/security/check-expo-permissions.mjs` -> pass
   - `npm audit --omit=dev --audit-level=moderate` -> blocked by DNS/network in this environment (`ENOTFOUND registry.npmjs.org`)

## Notes

1. Food item detail route remains at `app/food/[itemId].tsx` and opens from the tab dashboard as expected.
2. This phase intentionally keeps business logic unchanged and focuses on navigation and UX clarity.
