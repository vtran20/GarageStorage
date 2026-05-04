# UI Refinement: Item Detail Simplification + Home Tile-Only + Button Icons

## Date
2026-04-18

## Owner
Codex + project team

## Summary

Implemented a focused UI cleanup for clarity and faster navigation.

1. Added meaningful icons to action buttons across the app using semantic label mapping.
2. Simplified Item Detail into two primary cards: `Item` and `Boxes`.
3. Removed duplicate Item Detail assign action at page bottom and kept `Assign Box` in the boxes card.
4. Removed instructional clutter text from Item Detail and location empty state.
5. Simplified Home by removing Recent Boxes/Recent Searches sections.
6. Converted Settings entry to tile style and added `Boxes` tile for parity with `Find` and `Add`.

## Why

1. Improve button scannability and reduce cognitive load.
2. Make Item Detail cleaner and professionally structured.
3. Eliminate duplicate actions that create confusion.
4. Keep Home focused on primary navigation actions only.

## Files Changed

### Edited
- `src/components/action-button.tsx`
- `app/items/[itemId].tsx`
- `src/components/item/item-locations-card.tsx`
- `app/(tabs)/home.tsx`
- `tests/screens/home-tab.test.tsx`
- `tests/screens/item-detail-locations.test.tsx`

## Risks

1. Auto-icon mapping may occasionally pick a less-than-ideal icon for uncommon labels.
2. Removing Home recent sections reduces visibility of historical context.

## Mitigations

1. `ActionButton` still supports explicit `icon` prop override where needed.
2. Core workflows remain one tap away from footer and Home tiles.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass (14 suites, 20 tests)
3. `npx expo-doctor` -> pass (17/17 checks)
4. `npm run check:security` -> pass
5. `npm run check:quality` -> pass

## Rollback Plan

1. Revert the files listed above.
2. Re-run `npm run check:quality`.

## Follow-up

1. Add snapshot/visual tests for icon consistency on high-use screens.
2. Consider user setting for compact vs information-rich Home dashboard.
