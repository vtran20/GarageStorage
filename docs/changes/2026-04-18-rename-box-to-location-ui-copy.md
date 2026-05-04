# UI Copy Update: Rename Box/Boxes to Location/Locations

## Date
2026-04-18

## Owner
Codex + project team

## Summary

Updated user-facing UI language from `Box/Boxes` to `Location/Locations` for better clarity.

Scope covered:

1. Footer tab labels, tab titles, and screen headers.
2. Home/Add/Locations tab action labels.
3. Scan mode labels and not-found/create modal copy.
4. Item detail location card labels and assign actions.
5. Location detail/form labels and alerts.
6. Help/onboarding/page-help content.
7. Accessibility labels and fallback search/location text.
8. Screen tests updated to assert new labels.

## Why

1. `Location` is more general and easier to understand than `Box`.
2. Improves consistency with multi-location item support.
3. Reduces wording mismatch between feature behavior and UI copy.

## Data Safety / Technical Scope

1. Internal data model remains unchanged (`boxes` table, `boxId`, `/boxes` routes, `mode=box`) for backward compatibility.
2. This is a copy/UX terminology update only; no schema migrations or data transforms were introduced.

## Files Changed

### Added
- `docs/changes/2026-04-18-rename-box-to-location-ui-copy.md`

### Edited
- `src/navigation/routes.ts`
- `src/components/navigation/global-footer.tsx`
- `app/(tabs)/_layout.tsx`
- `app/_layout.tsx`
- `app/(tabs)/home.tsx`
- `app/(tabs)/add.tsx`
- `app/(tabs)/boxes.tsx`
- `app/boxes/[boxId].tsx`
- `app/boxes/edit.tsx`
- `app/items/edit.tsx`
- `app/items/[itemId].tsx`
- `app/(tabs)/scan.tsx`
- `src/services/barcode-service.ts`
- `src/content/page-help.ts`
- `src/components/onboarding/quick-start-sheet.tsx`
- `app/help.tsx`
- `src/components/barcode-scanner-panel.tsx`
- `src/components/assign/assign-scan-banner.tsx`
- `src/components/box-list-row.tsx`
- `src/components/search/search-result-card.tsx`
- `src/components/item/item-locations-card.tsx`
- `src/components/item/location-row.tsx`
- `src/components/action-button.tsx`
- `tests/screens/home-tab.test.tsx`
- `tests/screens/boxes-tab.test.tsx`
- `tests/screens/scan-tab.test.tsx`
- `tests/screens/add-tab.test.tsx`
- `tests/screens/item-detail-locations.test.tsx`
- `docs/CHANGELOG.md`

## Risks

1. Some internal route names still include `/boxes` and may appear in deep links or debug logs.
2. Old wording may remain in non-UI/internal code paths by design.

## Mitigations

1. Kept internal route/schema naming stable to avoid breaking local data and navigation.
2. Updated all high-visibility UI copy and test assertions.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass (15 suites, 21 tests)
3. `npm run check:quality` -> pass

## Rollback Plan

1. Revert edited files listed above.
2. Re-run `npm run check:quality`.

## Follow-up

1. Optional future refactor: migrate internal `box*` identifiers to `location*` if desired (requires route and data compatibility plan).
