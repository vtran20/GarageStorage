# Title
`Reliability hardening from architecture + UX review recommendations`

## Date
`2026-04-23`

## Owner
`Codex + Vu Tran`

## Summary

Implemented a full hardening pass across data safety, scan flow architecture, and UI component contracts:
1. Backup export/import now uses strict schema version validation.
2. Legacy backup import fallback logic was removed (development-only clean baseline).
3. Scan screen was refactored into feature components with strict modal exclusivity.
4. `ActionButton` no longer infers icon behavior from label text; callsites now use explicit icon names.
5. New service/repository tests cover backup safety and search scope behavior.

## Why

This change addresses high-risk findings from review:
1. Backup schema mismatch risk.
2. Destructive import path without compatibility guard.
3. Scan UI state overlap under modal prompts.
4. Label-coupled icon mapping that is brittle for copy changes/localization.
5. Missing direct tests on backup and search infrastructure.

## Files Changed

### Added
- `src/features/scan/types.ts`
- `src/features/scan/mappers.ts`
- `src/features/scan/components/item-ready-modal.tsx`
- `src/features/scan/components/create-item-modal.tsx`
- `src/features/scan/components/create-location-modal.tsx`
- `src/features/scan/components/scan-lookup-state-panel.tsx`
- `tests/services/backup-service.test.ts`
- `tests/repositories/search-repository.test.ts`
- `docs/changes/2026-04-23-reliability-hardening-review-recommendations.md`

### Edited
- `src/database/migrations.ts`
- `src/services/backup-service.ts`
- `src/components/action-button.tsx`
- `app/(tabs)/scan.tsx`
- `app/(tabs)/find.tsx`
- `app/(tabs)/food.tsx`
- `app/(tabs)/items.tsx`
- `app/items/[itemId].tsx`
- `app/boxes/[boxId].tsx`
- `app/food/[itemId].tsx`
- `app/help.tsx`
- `app/settings.tsx`
- `src/components/onboarding/quick-start-sheet.tsx`
- `src/components/photo-field.tsx`
- `src/components/item/item-locations-card.tsx`
- `src/components/assign/assign-result-toast.tsx`
- `docs/CHANGELOG.md`

### Removed
- `None`

## Risks

1. Scan flow refactor could accidentally alter edge-case behavior across scan modes.
2. Strict backup schema guard rejects older backup payloads by design.
3. Explicit icon API may leave some secondary actions without icon if callsites are missed.

## Mitigations

1. Added focused scan component modularization without changing repository APIs.
2. Added backup service tests for export version, mismatch rejection, and valid transaction import.
3. Added repository tests for search scope SQL behavior and mapping.
4. Re-ran full existing Jest suite and typecheck after refactor.

## Validation Evidence

1. `npm run typecheck` -> `PASS`
2. `npm run test` -> `PASS (23 suites, 49 tests)`
3. `npx expo-doctor` -> `PASS (17/17 checks)`
4. `npm run check:security` -> `PARTIAL`
5. Regression scope checked:
   - `docs/testing/ui-regression-matrix.md` -> scan/manual lookup + not-found/create + food routing + item/location detail paths revalidated via automated tests

Security gate note:
- Local permission/cloud-boundary script passed.
- `npm audit --omit=dev --audit-level=moderate` reports known transitive vulnerabilities in Expo dependency chain (`@xmldom/xmldom`, `uuid` through `xcode`), with no safe non-breaking fix in this pass.

## Rollback Plan

1. Revert feature scan component split by replacing `app/(tabs)/scan.tsx` with previous inline modal/result rendering.
2. Restore previous backup import behavior only if older payload support is required in future.
3. Re-enable label-inferred icons only if explicit icon migration causes UI regressions.

## Follow-up

1. Add a vetted dependency security allowlist/baseline policy for known Expo transitive advisories.
2. Continue splitting scan business logic into dedicated hooks (`useScanLookup`, `useAssignScan`) for smaller test units.
