# Navigation Cleanup: Remove Legacy Compatibility + Refresh Home/Items

## Date
2026-04-23

## Owner
Codex + project team

## Summary

Performed a cleanup pass now that the app is still pre-production and no backward compatibility is required.

1. Removed legacy compatibility routes and screens:
   - `/add`
   - `/boxes`
   - `view=add` in items workspace
2. Simplified the tab layout route tree to only real tab group screens.
3. Refreshed Home quick actions so every tile maps to a direct current flow.
4. Normalized route usage in location detail screen to use centralized route helpers.
5. Removed obsolete tests that only validated legacy redirects.

## Why

1. Legacy compatibility code added unnecessary branching and made navigation harder to reason about.
2. The app is not yet in production, so there is no migration burden for old deep links.
3. A clean route contract reduces maintenance cost and regression risk for upcoming phases.

## Files Changed

### Deleted
- `app/(tabs)/add.tsx`
- `app/(tabs)/boxes.tsx`
- `tests/screens/add-tab.test.tsx`
- `tests/screens/boxes-tab.test.tsx`

### Edited
- `app/(tabs)/_layout.tsx`
- `app/(tabs)/items.tsx`
- `app/(tabs)/home.tsx`
- `app/boxes/[boxId].tsx`
- `src/navigation/routes.ts`
- `tests/navigation/tab-layout.test.tsx`
- `tests/screens/home-tab.test.tsx`
- `docs/CHANGELOG.md`

## Validation Evidence

1. `npm run test -- tests/navigation/tab-layout.test.tsx tests/screens/home-tab.test.tsx tests/screens/items-tab.test.tsx tests/screens/item-detail-locations.test.tsx` -> pass
2. `npm run typecheck` -> pass
3. `npm run test` -> pass (`21` suites, `39` tests)
4. Security check:
   - local project permission guard -> pass
   - `npm audit --omit=dev --audit-level=moderate` -> blocked by DNS/network in this environment (`ENOTFOUND registry.npmjs.org`)

## Notes

1. This change intentionally breaks legacy `/add` and `/boxes` compatibility behavior.
2. Current canonical primary routes remain:
   - `/home`
   - `/scan`
   - `/find`
   - `/items`
   - `/food`
