# Phase 4: Find/Food Scope Quick Navigation

## Date
2026-04-23

## Owner
Codex + project team

## Summary

Implemented Phase 4 of the current `Items`/`Food` UX track by optimizing Find for faster food workflows.

1. Added Find scope chips:
   - `All`
   - `Food`
2. Extended search results with local `isFood` metadata.
3. Added Food badge rendering in search result cards.
4. In Food scope, tapping a search result now opens Food detail directly.
5. Updated Food tab `Find Item` action to open Find pre-scoped to Food.
6. Added explicit route helper for Find query params (`q`, `scope`).

## Why

1. Users managing pantry/fridge items should reach stock actions in fewer taps.
2. Separating All vs Food search reduces cognitive load and improves focus.
3. Food badges make mixed search results easier to scan quickly.

## Files Changed

### Edited
- `app/(tabs)/find.tsx`
- `app/(tabs)/food.tsx`
- `src/navigation/routes.ts`
- `src/repositories/search-repository.ts`
- `src/components/search/search-result-card.tsx`
- `src/types/entities.ts`
- `src/content/page-help.ts`
- `tests/screens/find-tab.test.tsx`
- `tests/screens/find-results-location-summary.test.tsx`
- `docs/CHANGELOG.md`

### Added
- `docs/changes/2026-04-23-phase4-find-food-scope-quick-navigation.md`

## Validation Evidence

1. Targeted tests:
   - `npm run test -- tests/screens/find-tab.test.tsx tests/screens/find-results-location-summary.test.tsx tests/screens/food-dashboard.test.tsx tests/navigation/tab-layout.test.tsx` -> pass
2. `npm run typecheck` -> pass
3. `npm run test` -> pass (`21` suites, `40` tests)
4. Security checks:
   - `node ./scripts/security/check-expo-permissions.mjs` -> pass
   - `npm audit --omit=dev --audit-level=moderate` -> blocked by DNS/network in this environment (`ENOTFOUND registry.npmjs.org`)

## Notes

1. Search remains fully local-first and SQLite-based.
2. No cloud service or sync behavior was introduced.
