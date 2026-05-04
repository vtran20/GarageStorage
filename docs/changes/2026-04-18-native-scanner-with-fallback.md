# Native Scanner Integration: iOS/Android + Fallback Compatibility

## Date
2026-04-18

## Owner
Codex + project team

## Summary

Added native barcode scanner integration using Expo Camera modern scanner APIs with automatic compatibility fallback.

1. iOS now supports native scanner flow (DataScannerViewController path via Expo), including tap-style picker UX.
2. Android uses Expo modern scanner path (Google code scanner).
3. If native scanner is unavailable or fails to launch at runtime, app falls back to existing in-app camera scanner.
4. Existing `Auto Scan` and `Tap To Scan` behavior for fallback scanner remains unchanged.

## Why

1. Better iOS UX in dense barcode environments with native interaction.
2. Faster, reliable scanning on Android with system scanner integration.
3. Keeps older/unsupported devices working without blocking scan flow.
4. Preserves current user habits by retaining legacy camera scanner behavior as a safe fallback.

## Files Changed

### Added
- `src/services/modern-barcode-scanner-service.ts`
- `tests/services/modern-barcode-scanner-service.test.ts`
- `docs/changes/2026-04-18-native-scanner-with-fallback.md`

### Edited
- `src/components/barcode-scanner-panel.tsx`
- `src/repositories/settings-repository.ts`
- `app/settings.tsx`
- `tests/screens/settings-feedback-toggle.test.tsx`
- `docs/CHANGELOG.md`

## Data Safety / Scope

1. No database schema changes.
2. Stores one additional local setting key in existing key/value settings table:
   - `scan_native_enabled` (default ON)
3. No cloud/network sync introduced; local-first behavior is unchanged.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass (16 suites, 27 tests)
3. `npm run check:quality` -> pass (typecheck + expo-doctor + tests + security audit)

## Rollback Plan

1. Disable `Native Scanner` toggle in Settings (runtime rollback per device).
2. Revert edited/added files listed above.
3. Re-run `npm run check:quality`.

## Follow-up

1. Optional: expose a quick Scan-screen toggle for Native vs Camera scanner mode.
2. Optional: add telemetry counters (local-only) to compare native/fallback usage and failures.
