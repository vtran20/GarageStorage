# Phase 6: Keyboard Polish and QA Hardening

## Date
2026-04-23

## Owner
Codex + project team

## Summary

Implemented Phase 6 focused on keyboard-first UX polish and stronger regression/process coverage.

1. Find search input now supports return-key submission (`Search` behavior without tapping button).
2. Scan quick-create item modal now supports return-key submission for faster item creation.
3. Added automated tests for both keyboard-submit paths.
4. Updated regression matrix to include Food-scope direct-open and scan food quick-create scenarios.
5. Updated code-review checklist to match current tab IA and Food-specific behavior checks.

## Why

1. Keyboard submit removes extra taps and makes repeated entry workflows faster.
2. Regression/checklist docs were lagging behind current navigation and food workflows.
3. Keeping QA artifacts current reduces future rework and missed regressions.

## Files Changed

### Edited
- `app/(tabs)/find.tsx`
- `app/(tabs)/scan.tsx`
- `tests/screens/find-tab.test.tsx`
- `tests/screens/scan-tab.test.tsx`
- `docs/testing/ui-regression-matrix.md`
- `docs/review/ui-redesign-code-review-checklist.md`
- `docs/CHANGELOG.md`

### Added
- `docs/changes/2026-04-23-phase6-keyboard-polish-and-qa-hardening.md`

## Validation Evidence

1. Targeted tests:
   - `npm run test -- tests/screens/find-tab.test.tsx tests/screens/scan-tab.test.tsx tests/screens/food-dashboard.test.tsx tests/screens/find-results-location-summary.test.tsx` -> pass
2. `npm run typecheck` -> pass
3. `npm run test` -> pass (`21` suites, `43` tests)
4. Security checks:
   - `node ./scripts/security/check-expo-permissions.mjs` -> pass
   - `npm audit --omit=dev --audit-level=moderate` -> blocked by DNS/network in this environment (`ENOTFOUND registry.npmjs.org`)

## Notes

1. Behavior changes are additive and focused on faster input handling, not data model changes.
2. Local-first constraints remain unchanged.
