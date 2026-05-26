# StowCue App Store Registration Guide

This guide records the Apple Developer and App Store Connect values for the first StowCue iOS release.

## Apple Developer App ID

Use these values on Certificates, Identifiers & Profiles -> Register an App ID.

| Field | Value |
|---|---|
| Platform | iOS, iPadOS, macOS, tvOS, watchOS, visionOS |
| Description | StowCue |
| Bundle ID type | Explicit |
| Bundle ID | com.stowcue.storage |

Leave Capabilities unchecked for the current app. Camera, photo selection, barcode scanning, local SQLite storage, document import/export, and sharing are handled by app permissions or local APIs, not App ID capabilities.

Click Continue, confirm the values, then click Register.

## App Store Connect App Record

After the App ID is registered, go to App Store Connect -> My Apps -> New App.

| Field | Value |
|---|---|
| Platform | iOS |
| Name | StowCue |
| Primary language | English (U.S.) |
| Bundle ID | com.stowcue.storage |
| SKU | stowcue-storage-ios-2026 |
| User Access | Full Access |

Recommended commercial setup:

| Area | Recommended value |
|---|---|
| Price | Free for the first TestFlight/App Store release |
| Primary category | Utilities |
| Secondary category | Productivity |
| Age rating | 4+ |
| Content rights | Does not contain, show, or access third-party content |

## App Store Metadata

| Field | Value |
|---|---|
| App name | StowCue Storage Finder |
| Subtitle | Garage & Food Organizer |
| Promotional text | Garage storage, pantry inventory, barcode search, and food management in one private local-first organizer. |
| Keywords | pantry,inventory,boxes,bins,labels,barcode,shelf,home,closet,item,locator,stock,expiry,manage |
| Privacy policy URL | https://stowcue.com/privacy |
| Support URL | https://stowcue.com/support |
| Marketing URL | https://stowcue.com |

Description:

```text
StowCue Storage Finder is a private, local-first organizer for garage storage, home inventory, pantry items, and food management.

Use barcode scanning and simple search to find what is in each box, bin, shelf, closet, or pantry location. Track item photos, notes, aliases, tags, quantities, and expiration dates without creating an account.

Key features:
- Find garage storage, boxes, bins, shelves, closets, and pantry locations.
- Scan item or location barcodes to open the right record quickly.
- Manage household inventory with item photos, aliases, tags, and notes.
- Track food stock, pantry quantities, and expiration dates.
- Store one item in multiple locations and choose a primary location.
- Export and import local JSON backups when you want to move or share data.

StowCue is designed to be local-first. There is no account, no cloud sync, no ads, and no analytics in the current app.
```

Release notes:

```text
Initial TestFlight build for StowCue.

- Scan item and location barcodes.
- Create locations and items with photos, notes, tags, and aliases.
- Find stored items by scan or search.
- Track food quantities and expiration dates.
- Export and import local JSON backups.
```

## App Privacy

For the current codebase, select No, we do not collect data from this app.

Reasoning:

- No account or login.
- No cloud backend or sync.
- No analytics SDK.
- No ads or third-party tracking.
- Photos, barcodes, items, locations, food records, and backups are stored locally on the user's device.
- Backup export/import is user initiated.

If analytics, crash reporting, remote sync, ads, or a backend are added later, update App Privacy before shipping that build.

## TestFlight Steps

1. Register the App ID in Apple Developer.
2. Create the App Store Connect app record.
3. Run `npx eas-cli@latest login`.
4. Run `npx eas-cli@latest init` if the Expo project is not linked yet.
5. Run `npx eas-cli@latest credentials -p ios` and let EAS manage the distribution certificate and provisioning profile.
6. Run `npx eas-cli@latest build -p ios --profile production --submit`.
7. Wait for the build to finish processing in App Store Connect -> TestFlight.
8. Add yourself under Internal Testing.
9. Install TestFlight on your iPhone and accept the invite.
10. Test scan permissions, photo permissions, add location, add item, find, food tracking, export backup, and import backup.

## Screenshot Checklist

Apple requires screenshots before App Store submission. Capture these on a real device or simulator:

1. Home with the StowCue title and quick actions.
2. Scan screen showing barcode workflow.
3. Find screen with search results.
4. Item detail showing storage location.
5. Food screen showing expiry or stock tracking.
