# GarageStorage (Expo + React Native + TypeScript)

GarageStorage is a local-first home storage finder app for iPhone and Android.

Core promise:
- Scan item barcode -> instantly find its box.
- Scan box barcode -> instantly see its contents.
- Type item name/alias/tag when no barcode exists.
- Keep everything local on device.

## Tech Stack

- React Native + TypeScript
- Expo + Expo Router
- SQLite via `expo-sqlite`
- Barcode scanning via `expo-camera`
- Image attach/capture via `expo-image-picker`
- Manual backup import/export via `expo-file-system`, `expo-document-picker`, `expo-sharing`

## MVP Feature Coverage

Implemented:
- Box CRUD (name, barcode, location note, notes, photo)
- Item CRUD (name, optional barcode, notes, aliases, tags, photo)
- Multi-location item storage via `item_locations` join table
- Scan item barcode -> item detail with highlighted storage location
- Scan box barcode -> box detail with item list
- Assign mode: scan item then scan box to add another location
- Per-item location management (set primary, remove location)
- Local text search by name/notes/aliases/tags
- Duplicate barcode warnings (item + box)
- Recent search history
- Remember last used box for faster add-item flow
- Quick-start onboarding (shown once) + persistent Help route
- Scan success/failure sound + haptics with Settings toggles
- Manual local JSON backup export/import
- Seed data + empty states + permission/error handling

Not included (by design for MVP):
- Auth/login
- Cloud backend or sync
- Push notifications
- AI services or cloud inference

## Project Structure

- `app/` route screens (Expo Router)
- `app/(tabs)/` footer-first primary screens (`Home`, `Scan`, `Find`, `Items`, `Food`)
- `src/components/` reusable UI and scanner/form components
- `src/database/` SQLite bootstrap, migrations, seed
- `src/repositories/` data access and business rules
- `src/services/` scanner/image/backup services
- `src/hooks/` app bootstrap and UI hooks
- `src/types/` entity/form contracts
- `src/utils/` ID/date/text helpers
- `tests/` Jest + React Native Testing Library smoke tests
- `.maestro/` mobile smoke flow scripts
- `docs/security|review|testing/` quality gate checklists

## Navigation Model (UI Redesign v2)

- Persistent bottom footer tabs:
  - `Home`
  - `Scan`
  - `Find`
  - `Items`
  - `Food`
- Canonical search route is `/find` (clean break from old `/search`).
- Detail/edit/settings remain stack screens opened from tab flows.
- Highest-frequency actions are now one tap from footer tabs (no Home scrolling required).

## Local Database Schema (v4)

Canonical DB reference:
- `docs/database-structure.md`
- `docs/architecture-database-relationship.md`

Primary tables:
- `boxes`
- `items`
- `item_locations`

Supporting tables:
- `item_aliases`
- `item_tags`
- `recent_searches`
- `settings` (includes `last_used_box_id`)
- `food_profiles`
- `food_batches`
- `schema_migrations`

Key constraints:
- `boxes.barcode` unique
- `items.barcode` unique when not null (partial unique index)
- `item_locations.item_id` foreign key -> `items.id` (`ON DELETE CASCADE`)
- `item_locations.box_id` foreign key -> `boxes.id` (`ON DELETE CASCADE`)
- `UNIQUE(item_id, box_id)` prevents duplicate assignments
- Partial unique index keeps one primary location per item

## Future Sync Preparation

The app is intentionally local-first with a clean repository layer and explicit backup payload format.

Future sync can be added by introducing:
1. Change tracking metadata per row (updated by repository layer)
2. Import/export conflict policy (merge rules)
3. Optional transport layer (file, QR payload, or network)

Current MVP already supports manual family sharing via JSON export/import without backend.

## Setup

0. Use Node LTS (required):

```bash
nvm install 22
nvm use 22
```

If `nvm` is not installed, use Homebrew Node 22 instead:

```bash
brew install node@22
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
node -v
```

1. Install dependencies:

```bash
npm install
```

2. Start app (Expo Go recommended first):

```bash
npm run start
```

If Expo Go cannot connect on your network, use tunnel mode:

```bash
npm run start:tunnel
```

3. Optional native runs:

```bash
npm run ios
npm run android
```

## Quality Gates (Required Before Completion)

Run in this order:

```bash
npm run typecheck
npx expo-doctor
npm run test
maestro test .maestro/smoke-home-scan-find.yaml
maestro test .maestro/smoke-add-and-open-box.yaml
maestro test .maestro/smoke-item-locate-flow.yaml
npm run check:security
```

### Notes
- Maestro flows are iOS-only in this project and are tracked in `docs/todo.md` if device/simulator setup is pending.
- `npm run check:security` validates permissions and local-first dependency boundaries, then runs `npm audit --omit=dev`.
- If Maestro is not installed locally, install it first and run the three smoke scripts manually.
- Complete manual checks in `docs/testing/ui-regression-matrix.md`.

## Backlog / TODO

- Deferred implementation items are tracked in `docs/todo.md`.

## Change Documentation

To avoid repeated mistakes, every meaningful update must be documented:

1. Change index: `docs/CHANGELOG.md`
2. Change policy: `docs/process/change-documentation-policy.md`
3. Entry template: `docs/templates/change-entry-template.md`
4. Detailed entries: `docs/changes/`

Definition of done includes:

1. code changes completed
2. quality gates passed
3. changelog + detailed change entry updated

## Key UX Notes

- Home screen prioritizes scan actions with large, fast-entry buttons.
- Scan flow supports camera + manual barcode entry fallback.
- Unknown barcode paths offer immediate next actions (add/search/rescan).
- Search is local and lightweight; results clearly show box location.
- Item and box details are action-oriented, minimizing taps.

## Dependency Reasoning

- `expo-camera`: reliable Expo-compatible barcode scanning for both item and box flows.
- `expo-sqlite`: persistent on-device storage with straightforward migration support.
- `expo-image-picker`: simple local photo capture/selection with minimal complexity.
- `expo-file-system` + `expo-sharing` + `expo-document-picker`: practical manual backup/share flow without backend.

## Notes

- This repository starts from an empty workspace and is scaffolded directly in-place.
- If Expo SDK versions drift over time, run `npx expo install <package>` to align package versions with your installed Expo SDK.
- If you see `Unknown error: the network connection was lost` while launching from Expo Go, first verify Metro actually started. On unsupported Node versions (for example Node 25), Expo can fail with `ERR_SOCKET_BAD_PORT (65536)` and look like a network issue. Use Node 22 LTS.
- Quick diagnostics:
  - `node -v` should print `v22.x`.
  - Start with `npm run start:tunnel`.
  - If you still cannot connect, ensure phone and laptop are online, VPN is off, and Expo Go has local network permission in iOS Settings.
