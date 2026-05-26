# StowCue App Store Registration

## Date
2026-05-17

## Owner
Vu Tran

## Summary

Prepared the Expo app for Apple Developer registration, TestFlight, and App Store Connect under the public StowCue identity.

## Why

The app needs a stable public bundle identifier, App Store metadata, TestFlight build configuration, and registration guidance before the first iOS beta build can be submitted.

## Files Changed

### Added
- `eas.json`
- `store.config.json`
- `docs/app-store-registration.md`
- `docs/app-store-privacy-policy.md`

### Edited
- `app.json`
- `package.json`
- `package-lock.json`
- `app/(tabs)/home.tsx`
- `app/help.tsx`
- `src/services/backup-service.ts`
- `tests/screens/home-tab.test.tsx`
- `tests/screens/help-route.test.tsx`
- `tests/services/backup-service.test.ts`
- `docs/CHANGELOG.md`

### Removed
- None

## Risks

1. `https://stowcue.com/privacy` and `https://stowcue.com/support` must be live before App Store review.
2. The Apple Developer portal is the final source of truth for whether `com.stowcue.storage` can be registered.
3. EAS submit may prompt for Apple-specific account values after the App Store Connect record is created.

## Mitigations

1. Added a privacy policy draft that can be published to the StowCue website.
2. Documented the exact Apple Developer App ID values and App Store Connect fields.
3. Kept `eas.json` free of fake Apple account IDs so EAS can prompt safely or be filled later with real values.

## Validation Evidence

1. `npm run typecheck` -> Passed (`tsc --noEmit`)
2. `npm run test` -> Passed (23 suites, 49 tests)
3. `npx expo config --type public` -> Passed; resolved `name: StowCue`, `owner: vuktx`, `extra.eas.projectId: edb9137d-4486-4793-9b21-f63acdcaf7f2`, and `ios.bundleIdentifier: com.stowcue.storage`
4. `npx eas-cli@latest build -p ios --profile production` -> Passed; produced EAS build `222c87a8-15f7-4884-a47e-31c51ae5b673`
5. `npx expo-doctor` -> Remote validation blocked by network timeouts; local run reported 15/17 checks passed, with failures only on checks that require Expo API / React Native Directory responses
6. `node ./scripts/security/check-expo-permissions.mjs` -> Passed
7. `npm run check:security` -> Permission/dependency guard passed, but `npm audit --omit=dev --audit-level=moderate` could not complete because the npm audit endpoint timed out (`ETIMEDOUT`) after sandbox and network-approved attempts
8. Regression scope checked:
   - `docs/testing/ui-regression-matrix.md` -> App identity and release tooling only; no navigation or data model behavior changed.

## Rollback Plan

1. Revert the branding and App Store config files if a different public identity is selected.
2. If an Apple App ID is already registered, choose a new bundle ID before the first binary upload rather than reusing a conflicting identity.

## Follow-up

1. Register `com.stowcue.storage` in Apple Developer.
2. Create the App Store Connect app record and update EAS submit settings if you want non-interactive submission.
3. Publish the privacy and support pages before App Store review.
4. Capture required App Store screenshots.
