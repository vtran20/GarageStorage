# Phase 2: Items Hub Upgrade (`Items` + `Locations` workspace)

## Date
2026-04-23

## Owner
Codex + project team

## Summary

Implemented Phase 2 of the integrated `Items`/`Food` UX plan by turning the `Items` tab into a real working hub instead of a placeholder.

1. The `Items` tab now defaults to a live item workspace.
2. Added top quick actions:
   - `Add Item`
   - `Add Location`
3. Added segmented switching inside the tab:
   - `Items`
   - `Locations`
4. Item rows now show:
   - item name
   - barcode
   - primary location summary
   - multi-location detail when relevant
   - `Food` badge for food-tracked items
5. The previous `/add` compatibility route remains supported internally through the `Items` workspace.

## Why

1. Users need one fast place to manage normal household items without bouncing between separate add/list screens.
2. Food items should feel integrated, but still clearly marked.
3. Location context is critical to the app promise: "Where did I put this?"

## Files Changed

### Added
- `tests/repositories/items-repository.test.ts`

### Edited
- `app/(tabs)/items.tsx`
- `src/components/item-list-row.tsx`
- `src/repositories/items-repository.ts`
- `src/types/entities.ts`
- `tests/screens/items-tab.test.tsx`
- `docs/CHANGELOG.md`
- `docs/food-module-mvp-draft.md`
- `docs/todo.md`

## Implementation Notes

1. Added `ItemWorkspaceSummary` as a UI-facing type for item + primary location + food metadata.
2. Added repository query `listItemWorkspaceSummaries()` to assemble:
   - item record
   - primary location
   - location count
   - food flag
3. Reused the existing item row component rather than creating a second card/list component.
4. Kept route compatibility so earlier links to `add`/`locations` style entry points do not break.

## Validation Evidence

1. `npm run test -- tests/screens/items-tab.test.tsx tests/repositories/items-repository.test.ts` -> pass
2. `npm run typecheck` -> pass
3. `npm run test` -> pass (`23` suites, `41` tests)
4. `npm run check:security`
   - local permission validation -> pass
   - cloud/network dependency heuristic -> pass
   - `npm audit --omit=dev --audit-level=moderate` -> fail due existing transitive dependency advisories from Expo toolchain packages (`@xmldom/xmldom`, `uuid` through `xcode`)

## Code Review Notes

1. No blocker findings in the Phase 2 UI/data changes after local review.
2. Remaining follow-up is dependency-audit remediation, not a behavior bug in the new workspace flow.

## Notes

1. The audit findings appear to be existing toolchain/transitive issues rather than something introduced by this Phase 2 code.
2. That audit follow-up is now tracked in `docs/todo.md`.
3. Legacy compatibility behavior documented here was intentionally removed later on 2026-04-23 in:
   - `docs/changes/2026-04-23-remove-legacy-route-compat-and-refresh-home-items.md`
