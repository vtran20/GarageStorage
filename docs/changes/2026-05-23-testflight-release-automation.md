# TestFlight Release Automation

## Date
2026-05-23

## Owner
Vu Tran

## Summary

Added repeatable TestFlight release automation and project rules so future sessions can create StowCue iOS beta builds without rediscovering the App Store/EAS setup.

## Why

StowCue now has a working EAS/App Store Connect path. The release procedure needs to be documented and executable so new TestFlight builds can be produced consistently after app changes.

## Files Changed

### Added
- `AGENTS.md`
- `scripts/release/testflight-ios.sh`
- `docs/release/testflight-runbook.md`
- `docs/skills/stowcue-testflight/SKILL.md`
- `docs/skills/stowcue-testflight/agents/openai.yaml`

### Edited
- `package.json`
- `scripts/release/testflight-ios.sh`
- `docs/release/testflight-runbook.md`
- `docs/skills/stowcue-testflight/SKILL.md`
- `docs/CHANGELOG.md`

### Removed
- None

## Risks

1. `npm run testflight:ios` performs a real EAS build and auto-submit, which can take time and may consume EAS build quota.
2. Network-backed checks such as Expo Doctor can fail due to remote service or VPN issues.
3. Future app privacy declarations may become stale if analytics, crash reporting, sync, ads, or backend features are added.

## Mitigations

1. Added `npm run testflight:ios:build-only` for build-only releases.
2. Added `npm run testflight:ios:preflight` to verify the script without starting a remote build.
3. Kept Expo Doctor opt-in via `RUN_EXPO_DOCTOR=1`.
4. Added project rules that preserve local-first privacy assumptions and warn against changing Apple capabilities without code support.

## Validation Evidence

1. `npm run typecheck` -> Passed through `npm run testflight:ios:preflight`
2. `npm run test` -> Passed through `npm run testflight:ios:preflight` (27 suites, 62 tests)
3. `node ./scripts/security/check-expo-permissions.mjs` -> Passed through `npm run testflight:ios:preflight`
4. `npx expo config --type public` -> Passed through `npm run testflight:ios:preflight`
5. `npm run testflight:ios:help` -> Passed; printed command explanations from the release script
6. `npm run testflight:ios:preflight` -> Passed after help-command update; validated release script without starting a remote EAS build
7. `bash ./scripts/release/testflight-ios.sh --no-submit` -> Not run by default because it starts a real remote EAS build.
8. Regression scope checked:
   - Release automation, project instructions, and documentation only.

## Rollback Plan

1. Remove the added release script, runbook, project skill, and `AGENTS.md` if the workflow changes.
2. Revert the package scripts to manual EAS commands.

## Follow-up

1. Run `npm run testflight:ios` when ready to create the next phone-testable build.
