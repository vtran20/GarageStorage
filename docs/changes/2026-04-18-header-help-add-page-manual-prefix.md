# UI Refinement: Header Help Proximity + Add Page Safe Layout + Manual Prefix Lookup

## Date
2026-04-18

## Owner
Codex + project team

## Summary

Implemented focused UX refinements requested after device testing.

1. Help `?` icons are now visually tied to headings (placed close to title text instead of far-right alignment).
2. Add tab header layout adjusted by restoring scroll container behavior so it no longer conflicts with iOS status bar area.
3. Removed Notes field from Box add/edit form UI.
4. Manual lookup in `Scan -> Find Item` and `Scan -> Find Box` now supports prefix barcode matching (start-of-barcode only).
   - Example: stored `12345`, input `123` matches.
   - Input `345` does not match.
   - If multiple records match the same prefix, user is asked to enter more digits.

## Why

1. Improve header affordance so help icon clearly belongs to the section title.
2. Fix Add tab top spacing issue observed on iPhone safe-area/status bar.
3. Reduce form complexity for faster box creation/editing.
4. Improve manual fallback speed when users only know the beginning of a barcode.

## Files Changed

### Edited
- `src/components/ui/section-heading.tsx`
- `src/components/navigation/header-help-button.tsx`
- `src/components/ui/form-section-card.tsx`
- `src/components/barcode-scanner-panel.tsx`
- `app/(tabs)/add.tsx`
- `app/boxes/edit.tsx`
- `app/(tabs)/scan.tsx`
- `src/repositories/items-repository.ts`
- `src/repositories/boxes-repository.ts`
- `src/content/page-help.ts`

## Risks

1. Prefix lookup can produce ambiguity with shared prefixes.
2. Hidden box notes input could reduce discoverability for existing note usage.

## Mitigations

1. Prefix flow now returns a clear "enter more digits" message when multiple matches exist.
2. Box notes are still preserved in data model/repository for compatibility.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass (14 suites, 20 tests)
3. `npx expo-doctor` -> pass (17/17 checks)
4. `npm run check:security` -> pass
5. `npm run check:quality` -> pass

## Rollback Plan

1. Revert the files listed above.
2. Re-run `npm run check:quality` before release.

## Follow-up

1. Add a dedicated test suite for prefix lookup ambiguity and single-match behavior.
2. Consider optional advanced box fields toggle for notes and future metadata.
