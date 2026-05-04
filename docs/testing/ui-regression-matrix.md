# UI Redesign Regression Matrix

## Automated Gate Order
1. `npm run typecheck`
2. `npx expo-doctor`
3. `npm run test`
4. `maestro test .maestro/smoke-home-scan-find.yaml`
5. `maestro test .maestro/smoke-add-and-open-box.yaml`
6. `maestro test .maestro/smoke-item-locate-flow.yaml`
7. `npm run check:security`

## Manual Regression Checklist

| Scenario | Steps | Expected Result | Status |
|---|---|---|---|
| Scan item (found) | Scan known item barcode | Item detail opens with clear box location highlight | ☐ |
| Scan item (not found) | Scan unknown barcode | Friendly not-found state + add/search/scan-again actions | ☐ |
| Scan box (found) | Scan known box barcode | Box detail opens with full box contents list | ☐ |
| Scan box (not found) | Scan unknown box barcode | Friendly not-found state + add/scan-again actions | ☐ |
| Assign flow (happy path) | Scan mode `Assign` -> scan known item -> scan known box | Success toast appears and item location is added | ☐ |
| Assign existing location | In `Assign`, scan item then a box already assigned | `Already assigned` message appears, no duplicate row created | ☐ |
| Multi-location visibility | Open item detail for item in 2+ boxes | Primary location shown first + `Also stored in` list visible | ☐ |
| Location management | From item detail, make secondary location primary | Ordering and search primary location update correctly | ☐ |
| Remove one location | Remove one of multiple item locations | Removed location disappears, item remains with other locations | ☐ |
| Remove last location | Remove final remaining location | Item remains in catalog with no assigned location | ☐ |
| Add item without barcode | Add item with name only | Save succeeds and item is searchable by text | ☐ |
| Find by text | Search name/alias/tag/note | Matching item list shows assigned box context | ☐ |
| Find location summary | Search item with multiple locations | Result shows `+N other locations` summary | ☐ |
| Find food scope direct-open | Open Find in `Food` scope, search known food item, tap result | Food detail opens directly (not generic item detail) | ☐ |
| Scan food quick-create | In `Food Stock Mode`, lookup unknown barcode, create quick item | Item is created as food and Food detail opens immediately | ☐ |
| Scan food quick-create keyboard submit | In quick-create modal, type name and press return key | Create action submits without tapping button and opens Food detail | ☐ |
| Duplicate item barcode | Save item with existing barcode | Clear duplicate warning, no bad write | ☐ |
| Duplicate box barcode | Save box with existing barcode | Clear duplicate warning, no bad write | ☐ |
| Box delete safety | Delete non-empty box | Box removed, items remain unassigned | ☐ |
| Backup export | Run export from Settings | Local backup file generated and shareable | ☐ |
| Backup import valid | Import valid backup | Data restores without crash | ☐ |
| Backup import invalid | Import corrupted JSON | User-friendly error shown, app remains stable | ☐ |
| Camera denied | Deny camera access in scan flow | Permission explanation and retry action shown | ☐ |
| Photo picker failure | Cancel/deny photo selection | Flow remains usable with non-blocking message | ☐ |
| First-run onboarding | Launch app with `quick_start_dismissed = false` | Compact quick-start sheet appears once on Home | ☐ |
| Help persistence | Dismiss onboarding and later open Help from Home/Scan/Find/Settings | Help remains available without repeated onboarding | ☐ |
| Scan feedback toggles | Disable sound/haptics in Settings and scan | No disabled feedback channel fires; app remains stable | ☐ |

## Sign-off
- QA reviewer:
- Date:
- Build:
