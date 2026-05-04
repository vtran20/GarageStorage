# UI Update: Persistent Footer + Header Help + Top-Right Save

## Date
2026-04-17

## Owner
Codex + project team

## Summary

Implemented three UX changes:

1. Footer navigation remains visible across app screens (persistent global footer).
2. Form save actions moved from bottom action buttons to top-right header action.
3. Page subtitle text under headers removed and replaced with a `?` help button that shows concise instructions.

## Why

1. Users requested always-visible footer actions to reduce scrolling and navigation friction.
2. Save action at top-right is a familiar mobile pattern and reduces form-end scrolling.
3. Inline instructional text consumed header space; contextual help keeps pages cleaner.

## Files Changed

### Added
- `src/components/navigation/global-footer.tsx`
- `src/components/navigation/header-help-button.tsx`
- `src/components/navigation/header-action-button.tsx`
- `src/content/page-help.ts`

### Edited
- `app/_layout.tsx`
- `app/(tabs)/_layout.tsx`
- `src/components/screen-container.tsx`
- `app/(tabs)/home.tsx`
- `app/(tabs)/scan.tsx`
- `app/(tabs)/find.tsx`
- `app/(tabs)/add.tsx`
- `app/(tabs)/boxes.tsx`
- `app/items/[itemId].tsx`
- `app/boxes/[boxId].tsx`
- `app/items/edit.tsx`
- `app/boxes/edit.tsx`
- `app/settings.tsx`
- `app/help.tsx`

## Risks

1. Persistent footer could overlap content on short screens.
2. Moving Save to header might reduce discoverability for some users.
3. Help alerts could be too brief for first-time onboarding.

## Mitigations

1. Increased default bottom padding in `ScreenContainer`.
2. Kept clear `Save` label in header and disabled state while saving/loading.
3. Centralized per-page help content to allow quick iteration and consistency.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass
3. `npx expo-doctor` -> pass
4. `npm run check:security` -> pass
5. `npm run check:quality` -> pass

## Regression Scope

1. Footer navigation remains accessible for `Home`, `Scan`, `Find`, `Add`, `Boxes`.
2. Item and box form save flows validated with new header action.
3. Scan/find/detail/settings/help screens all include contextual help trigger.
4. No web-specific dependency or runtime change added.

## Rollback Plan

1. Restore previous tab bar configuration and remove global footer mount in root layout.
2. Restore bottom save buttons in `items/edit` and `boxes/edit`.
3. Re-enable previous subtitle layout in section headers.
4. Re-run full quality gate and spot-check form/navigation behavior.

## Follow-up

1. Evaluate a bottom-sheet help pattern instead of alerts if richer formatting is needed.
2. Run device-level UX pass for one-handed reachability on smaller phones.

