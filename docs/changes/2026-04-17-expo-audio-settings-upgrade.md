# Expo Audio + Settings Upgrade

## Date
2026-04-17

## Owner
Codex + project team

## Summary

Migrated scan feedback audio from deprecated `expo-av` to `expo-audio` and expanded settings to support future scan feedback configuration (sound, haptics, failure tone, volume).

## Why

1. `expo-av` audio API is deprecated in SDK 54 and should be replaced for forward compatibility.
2. Scan feedback settings needed to scale without frequent schema/UI rewrites.

## Files Changed

### Added
- `tests/services/scan-feedback-service.test.ts`

### Edited
- `src/services/scan-feedback-service.ts`
- `src/repositories/settings-repository.ts`
- `app/settings.tsx`
- `tests/screens/settings-feedback-toggle.test.tsx`
- `package.json`
- `app.json`
- `package-lock.json`

### Removed
- `expo-av` dependency (package-level removal)

## Risks

1. Native audio module mismatch could break feedback sounds.
2. Settings key expansion could introduce inconsistent defaults.

## Mitigations

1. Added unit tests for scan feedback behavior and one-time audio mode setup.
2. Added clamped volume logic and explicit defaults in settings repository.
3. Ran `expo-doctor` and security checks after dependency changes.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass
3. `npx expo-doctor` -> pass
4. `npm run check:security` -> pass
5. `npm run check:quality` -> pass

## Rollback Plan

1. Revert the changed files in this entry.
2. Reinstall previous audio dependency set and run quality gates.
3. Validate scan feedback flows and settings screen toggles on iOS device.

## Follow-up

1. Consider replacing volume presets with a slider if UX testing asks for finer control.
2. Keep scan feedback settings grouped under one repository contract for future additions.

