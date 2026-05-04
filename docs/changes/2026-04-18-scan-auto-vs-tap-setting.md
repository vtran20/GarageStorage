# Scanner UX Update: Auto Scan vs Tap-To-Scan Setting

## Date
2026-04-18

## Owner
Codex + project team

## Summary

Added a new scanner interaction setting so users can prevent accidental/random barcode reads:

1. New setting flag: `Auto Scan` (default ON).
2. When `Auto Scan` is OFF, scanner requires a tap on the camera panel to arm the next scan.
3. Tap-to-scan mode auto-disarms after one successful scan (one tap = one scan).
4. Setting applies to shared `BarcodeScannerPanel` (Scan tab + barcode form scanner).

## Why

1. Some users want manual control and readiness before scanning starts.
2. Reduces unintended scans in noisy barcode environments.
3. Keeps speed for power users (Auto ON) while supporting precision mode (Tap mode).

## Files Changed

### Added
- `docs/changes/2026-04-18-scan-auto-vs-tap-setting.md`

### Edited
- `src/repositories/settings-repository.ts`
- `src/components/barcode-scanner-panel.tsx`
- `app/settings.tsx`
- `tests/screens/settings-feedback-toggle.test.tsx`
- `docs/CHANGELOG.md`

## Data Safety / Scope

1. No schema migration required.
2. Uses existing `settings` key/value table with a new key: `scan_auto_enabled`.
3. No cloud/network behavior introduced.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass (15 suites, 23 tests)
3. `npm run check:quality` -> pass

## Rollback Plan

1. Revert edited files listed above.
2. Re-run `npm run check:quality`.

## Follow-up

1. Optional: add a per-screen override for always-auto in very specific flows.
2. Optional: add haptic cue when tap-to-scan arms successfully.
