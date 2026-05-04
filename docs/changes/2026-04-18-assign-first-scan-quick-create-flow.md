# Assign Flow Update: Item-First Scan + Quick Create Item/Box

## Date
2026-04-18

## Owner
Codex + project team

## Summary

Updated Assign mode to enforce an item-first workflow and reduce steps during assignment.

1. Assign mode now treats the first scan as an item scan.
2. If item is found, a green confirmation popup card shows short item data (name, barcode, photo if any), then user scans box.
3. If item is not found, a popup prompts quick item creation using scanned barcode + typed item name.
4. If box is not found, a popup offers quick box creation using scanned barcode, with box name defaulted to barcode value.
5. After quick box creation assignment, success prompt includes `Rename Now` (optional). If skipped, barcode-based name remains.
6. After successful assignment, `OK` resets Assign mode so user can immediately start the next assignment task.

## Why

1. Reduce taps and cognitive load in frequent "assign item to box" flow.
2. Remove context switching to full edit forms for quick, scan-driven operations.
3. Make feedback clearer with explicit found/not-found/assigned states.

## Files Changed

### Edited
- `app/(tabs)/scan.tsx`
- `src/hooks/use-assign-scan-session.ts`
- `src/components/assign/assign-scan-banner.tsx`

## Risks

1. Multiple modal states in Assign mode can introduce edge-case transitions.
2. Quick box auto-name could create generic names if users never rename.

## Mitigations

1. Explicit modal visibility guards disable scanner while modals are open.
2. Success messaging states that quick-created boxes can be renamed later.

## Validation Evidence

1. `npm run typecheck` -> pass
2. `npm run test` -> pass (14 suites, 20 tests)
3. `npx expo-doctor` -> pass (17/17 checks)
4. `npm run check:security` -> pass
5. `npm run check:quality` -> pass

## Regression Scope

1. Item scan found/not-found in Assign mode.
2. Quick create item with scanned barcode.
3. Box scan found/not-found in Assign mode.
4. Quick create box + immediate assignment.
5. Post-success reset back to Assign-ready state.

## Rollback Plan

1. Revert files listed above for this entry.
2. Re-run `npm run check:quality` to confirm rollback integrity.

## Follow-up

1. Add dedicated component tests for Assign modals and quick-create flows.
2. Add optional "Edit box name now" shortcut after quick box creation.
