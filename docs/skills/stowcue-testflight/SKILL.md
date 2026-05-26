---
name: stowcue-testflight
description: Use when the user asks to create, deploy, upload, submit, or test a new StowCue iOS TestFlight build from this repository.
---

# StowCue TestFlight

## Core Rule

Ship StowCue TestFlight builds through EAS production builds using the stable app identity:

- App: `StowCue`
- Expo project: `@vuktx/stowcue`
- Bundle ID: `com.stowcue.storage`
- Apple Team: `88C884762W`

## Standard Workflow

1. Check the dirty worktree with `git status --short`. Preserve user changes.
2. Confirm `app.json` has `owner: "vuktx"`, `extra.eas.projectId: "edb9137d-4486-4793-9b21-f63acdcaf7f2"`, and no `ios.buildNumber`.
3. When the user asks what the release commands mean, run or quote:
   - `npm run testflight:ios:help`
4. Run preflight:
   - `npm run typecheck`
   - `npm run test`
   - `node ./scripts/security/check-expo-permissions.mjs`
   - `npm run check:store-metadata`
   - `npx expo config --type public`
5. Build and auto-submit:
   - `npm run testflight:ios`
6. If auto-submit fails after a successful build, submit the latest build:
   - `npm run testflight:ios:submit-latest`
7. Tell the user to check App Store Connect -> StowCue -> TestFlight after Apple processing.

## Build-Only Variant

Use this when the user wants to create an IPA but not upload to TestFlight yet:

```bash
npm run testflight:ios:build-only
```

## Preflight-Only Variant

Use this to validate the release script without starting a remote EAS build:

```bash
npm run testflight:ios:preflight
```

## Troubleshooting

- `punycode` deprecation warning: ignore; it does not block EAS.
- `ios.buildNumber` warning: remove `ios.buildNumber`; EAS remote versioning owns build numbers.
- App not visible in TestFlight: add the user's Apple ID to App Store Connect internal testing and make sure the build is assigned to the internal group.
- Expo Doctor or npm audit network timeouts: report as remote validation blocked; do not call local code passing unless the local checks above passed.
- Store search metadata: preserve `docs/release/store-listing-aso.md` and run `npm run check:store-metadata` before release builds.

Read `docs/release/testflight-runbook.md` for user-facing step-by-step instructions.
