# StowCue TestFlight Runbook

Use this runbook to create a new StowCue build and upload it to TestFlight.

## One Command

From the project root:

```bash
npm run testflight:ios
```

## Command Help

```bash
npm run testflight:ios:help
```

This prints the purpose of every TestFlight command from the release script itself.

This command:

1. Validates the StowCue app identity.
2. Runs TypeScript checks.
3. Runs Jest tests.
4. Runs the local permission/dependency security guard.
5. Validates App Store and Google Play ASO metadata.
6. Resolves the Expo config.
7. Builds iOS with the EAS `production` profile.
8. Auto-submits the build to App Store Connect/TestFlight.

## Build Without Uploading

```bash
npm run testflight:ios:build-only
```

Then submit the latest successful build:

```bash
npm run testflight:ios:submit-latest
```

## Validate Without Building

```bash
npm run testflight:ios:preflight
```

This runs the local checks and exits before starting a remote EAS build.

## Optional Expo Doctor

Expo Doctor depends on remote Expo services and can fail when the network, VPN, or Expo API is unavailable. Include it when desired:

```bash
RUN_EXPO_DOCTOR=1 npm run testflight:ios
```

## Expected App Values

| Field | Value |
|---|---|
| App name | StowCue |
| Expo project | @vuktx/stowcue |
| EAS project ID | edb9137d-4486-4793-9b21-f63acdcaf7f2 |
| Bundle ID | com.stowcue.storage |
| Apple Team ID | 88C884762W |
| SKU | stowcue-storage-ios-2026 |

## Store Search Metadata

Before any store release, keep the ASO strategy in `docs/release/store-listing-aso.md` current and run:

```bash
npm run check:store-metadata
```

The current public store title is `StowCue Storage Finder` and the Apple subtitle is `Garage & Food Organizer`.

## After Upload

1. Open App Store Connect.
2. Go to My Apps -> StowCue -> TestFlight.
3. Wait for Apple processing to finish.
4. Add the build to the internal testing group.
5. Open TestFlight on the iPhone using the invited Apple ID.
6. Install or update StowCue.

## Common Prompts

If EAS asks for Apple login:

```text
Apple ID: vuktx@me.com
Team: Vu Tran / 88C884762W
```

If EAS asks about credentials, use EAS-managed credentials. Do not commit credential files.

## Troubleshooting

- App not visible on iPhone: confirm the Apple ID is invited under App Store Connect -> StowCue -> TestFlight -> Internal Testing.
- Build number warning: remove `ios.buildNumber` from `app.json`; EAS remote versioning manages it.
- API key prompt: generate/manage the App Store Connect API key through EAS.
- Processing delay: wait in App Store Connect. TestFlight can take several minutes after upload.
