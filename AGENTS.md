# StowCue Agent Rules

These rules apply to this repository.

## Product Identity

- Public app name: `StowCue`
- Expo project: `@vuktx/stowcue`
- EAS project ID: `edb9137d-4486-4793-9b21-f63acdcaf7f2`
- iOS bundle identifier: `com.stowcue.storage`
- Apple Team ID: `88C884762W`
- App Store SKU: `stowcue-storage-ios-2026`
- EAS uses remote app versioning. Do not add `ios.buildNumber` back to `app.json`.

## TestFlight Releases

When the user asks to create, deploy, upload, or submit a new TestFlight build:

1. Read `docs/skills/stowcue-testflight/SKILL.md`.
2. Preserve unrelated user changes. Never revert dirty files unless the user explicitly asks.
3. Run local preflight checks before building:
   - `npm run typecheck`
   - `npm run test`
   - `node ./scripts/security/check-expo-permissions.mjs`
   - `npm run check:store-metadata`
   - `npx expo config --type public`
4. Use `npm run testflight:ios` for the normal build-and-submit path.
5. Use `npm run testflight:ios:build-only` when the user wants a build but not upload to TestFlight yet.
6. After upload, tell the user to open App Store Connect -> StowCue -> TestFlight and add the build to internal testing.

Do not enable Push Notifications, iCloud, Sign in with Apple, Associated Domains, or other Apple capabilities unless the code actually uses them.

## Store Search / ASO

Preserve the ASO strategy in `docs/release/store-listing-aso.md`.

- Apple title: `StowCue Storage Finder`
- Apple subtitle: `Garage & Food Organizer`
- Keep Apple keywords under 100 characters.
- Keep Google Play app name under 30 characters and short description under 80 characters.
- Target search intent: garage storage, home inventory, box organizer, pantry inventory, food management, food expiration tracker, barcode inventory.
- Run `npm run check:store-metadata` before preparing any App Store or Google Play release.
- Avoid keyword stuffing, competitor names, ranking claims, and unrelated tags.

## App Store Privacy

The current app is local-first:

- No login
- No cloud sync
- No ads
- No analytics SDK
- No third-party tracking

Keep App Store privacy as "Data Not Collected" unless the code adds remote collection, analytics, crash reporting, ads, or sync.

## Credentials

Do not commit Apple passwords, app-specific passwords, `.p8` API key files, session cookies, or local credential exports. EAS-managed remote credentials are preferred.

## Documentation

For meaningful release tooling, permissions, privacy, or user-facing behavior changes:

1. Add a detailed entry under `docs/changes/`.
2. Update `docs/CHANGELOG.md`.
3. Record validation evidence in the change entry.
