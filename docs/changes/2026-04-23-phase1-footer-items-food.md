# Phase 1: Footer IA Migration (`Items` + `Food`)

## Date
2026-04-23

## Owner
Codex + project team

## Summary

Implemented Phase 1 of the UX plan to shift primary navigation from `Add`/`Locations` to `Items`/`Food`.

1. Updated primary footer tabs to:
   - Home
   - Scan
   - Find
   - Items
   - Food
2. Added new `Items` tab screen as a central workspace scaffold with 3 modes:
   - `items`
   - `locations`
   - `add`
3. Kept backward compatibility:
   - `/add` now redirects into `Items` add mode.
   - `/boxes` now redirects into `Items` locations mode.
4. Updated home quick actions to open the new `Items` modes directly.
5. Added automated tests for:
   - footer tab map order
   - global footer labels (`Items`/`Food`)
   - items tab rendering
   - legacy add/locations compatibility redirects

## Why

1. Users think in terms of domain access (`Items`, `Food`) more than action buckets (`Add`).
2. Food now becomes first-class in primary navigation.
3. Compatibility redirects avoid abrupt breakage for old paths and links.

## Files Changed

### Added
- `app/(tabs)/items.tsx`
- `tests/components/global-footer.test.tsx`
- `tests/screens/items-tab.test.tsx`
- `docs/changes/2026-04-23-phase1-footer-items-food.md`

### Edited
- `src/navigation/routes.ts`
- `src/components/navigation/global-footer.tsx`
- `app/(tabs)/_layout.tsx`
- `app/(tabs)/add.tsx`
- `app/(tabs)/boxes.tsx`
- `app/(tabs)/home.tsx`
- `src/content/page-help.ts`
- `jest.setup.ts`
- `tests/navigation/tab-layout.test.tsx`
- `tests/screens/add-tab.test.tsx`
- `tests/screens/boxes-tab.test.tsx`

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test -- tests/navigation/tab-layout.test.tsx tests/components/global-footer.test.tsx tests/screens/items-tab.test.tsx tests/screens/add-tab.test.tsx tests/screens/boxes-tab.test.tsx` -> pass
3. `npm run test` -> pass (22 suites, 40 tests)
4. `npm run check:quality` -> blocked by network DNS/connectivity errors reaching Expo API (`exp.host`) in this environment

## Notes

1. `expo-doctor` checks that require Expo API access cannot complete in this environment due DNS/network restrictions.
2. Functional and unit-level phase verification remains green locally.
