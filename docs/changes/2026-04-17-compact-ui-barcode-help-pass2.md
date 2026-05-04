# UI Update: Compact Layout + Barcode Field Scan + Header Help Cleanup

## Date
2026-04-17

## Owner
Codex + project team

## Summary

Applied a compact UX pass focused on reducing scroll, simplifying actions, and making form barcode entry faster.

1. Reduced vertical density on core screens so more controls fit on one view.
2. Added/kept scan-icon barcode input for item/box forms so users can scan and auto-fill barcode fields.
3. Standardized short, label-only action buttons (no secondary description text rendered).
4. Removed item aliases/notes from user-facing item UI flow (edit/detail/help/search copy).
5. Enforced header-help pattern (`?`) for contextual instructions instead of inline explanatory blocks under section headers.

## Why

1. Users requested fewer steps and less scrolling for the most common actions.
2. Barcode entry should be a one-tap scan action directly in form fields.
3. Dense helper copy under headers added clutter and reduced usable space.
4. Item aliases/notes are out of scope for current UX and should not distract from core storage lookup flow.

## Files Changed

### Added
- `src/components/forms/barcode-input.tsx`

### Edited
- `src/components/screen-container.tsx`
- `src/components/action-button.tsx`
- `src/components/barcode-scanner-panel.tsx`
- `src/components/ui/form-section-card.tsx`
- `src/components/ui/quick-action-tile.tsx`
- `src/components/item/item-locations-card.tsx`
- `src/components/assign/assign-result-toast.tsx`
- `src/components/photo-field.tsx`
- `src/components/onboarding/quick-start-sheet.tsx`
- `src/components/search/search-result-card.tsx`
- `src/content/page-help.ts`
- `src/types/forms.ts`
- `app/(tabs)/home.tsx`
- `app/(tabs)/scan.tsx`
- `app/(tabs)/find.tsx`
- `app/(tabs)/add.tsx`
- `app/(tabs)/boxes.tsx`
- `app/items/edit.tsx`
- `app/boxes/edit.tsx`
- `app/items/[itemId].tsx`
- `app/boxes/[boxId].tsx`
- `app/help.tsx`
- `app/settings.tsx`
- `tests/screens/home-tab.test.tsx`
- `tests/screens/scan-tab.test.tsx`
- `tests/screens/boxes-tab.test.tsx`
- `tests/screens/help-route.test.tsx`
- `tests/screens/item-detail-locations.test.tsx`
- `tests/screens/settings-feedback-toggle.test.tsx`

## Risks

1. More compact spacing could reduce readability on some larger-text accessibility settings.
2. Hidden button descriptions may reduce discoverability for brand-new users.
3. Removing alias display in search cards could hide legacy metadata users were relying on.

## Mitigations

1. Preserved clear labels and kept contextual `?` help on each main page/section.
2. Kept quick-start and help routes available for first-time guidance.
3. Retained existing repository/DB support for aliases/notes so behavior can be reintroduced later without data loss.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass (14 suites, 20 tests)
3. `npx expo-doctor` -> pass (17/17 checks)
4. `npm run check:security` -> pass
5. `npm run check:quality` -> pass

## Regression Scope

1. Scan tab: mode chips, scanner panel, manual barcode lookup, not-found create actions.
2. Find tab: search action, results, recent history clear path.
3. Add/Edit item + Add/Edit box: top-right save and barcode scan-to-fill field.
4. Item detail and box detail primary actions remain functional with shorter labels.
5. Footer-first navigation unaffected.

## Rollback Plan

1. Revert files listed above for this entry.
2. Restore prior spacing/button-description behavior in `screen-container` and `action-button`.
3. Re-run `npm run check:quality` before shipping rollback.

## Follow-up

1. Add optional "dense / comfortable" display preference toggle in settings.
2. Add dedicated component tests for `BarcodeInput` scanner open/close + auto-fill behavior.
