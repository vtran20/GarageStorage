# Store Listing ASO Metadata

## Date
2026-05-23

## Owner
Vu Tran

## Summary

Updated App Store and future Google Play metadata so StowCue targets searches such as garage storage, home inventory, box organizer, pantry inventory, food management, and barcode inventory.

## Why

The store listings need durable ASO metadata that future release prep preserves, especially when creating TestFlight builds that may later become App Store or Google Play releases.

## Files Changed

### Added
- `store.google-play.json`
- `docs/release/store-listing-aso.md`
- `scripts/release/validate-store-metadata.cjs`

### Edited
- `store.config.json`
- `docs/app-store-registration.md`
- `package.json`
- `scripts/release/testflight-ios.sh`
- `AGENTS.md`
- `docs/skills/stowcue-testflight/SKILL.md`
- `docs/release/testflight-runbook.md`
- `docs/CHANGELOG.md`

### Removed
- None

## Risks

1. Apple and Google search ranking is not guaranteed by metadata alone.
2. Google Play tag availability can vary in Play Console.
3. Over-optimizing copy could become keyword stuffing if future edits add repetitive terms.

## Mitigations

1. Added a validation script for character limits and target metadata coverage.
2. Added ASO guardrails to project agent rules and release runbooks.
3. Kept public copy natural and feature-accurate.

## Validation Evidence

1. `npm run check:store-metadata` -> Passed; Apple title 22/30, subtitle 23/30, keywords 93/100, Google Play title 22/30, short description 53/80, tags 5/5
2. `npm run testflight:ios:preflight` -> Passed; ran typecheck, 27 Jest suites / 62 tests, security guard, store metadata validation, and Expo config resolution without starting a remote EAS build
3. Regression scope checked:
   - Store metadata, release preflight, documentation, and project rules only.

## Rollback Plan

1. Revert `store.config.json` and remove the Google Play metadata file if the store positioning changes.
2. Remove `npm run check:store-metadata` from release preflight if the validation strategy is replaced.

## Follow-up

1. When creating the Google Play listing, enter the metadata from `store.google-play.json`.
2. In Play Console, choose the closest available relevant tags from `docs/release/store-listing-aso.md`.
3. Revisit metadata after real search and conversion data exists.
