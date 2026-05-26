# Simple Item Notes and Tags Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expose only the item metadata that helps users in daily storage workflows: optional item notes and existing item tags, while keeping aliases, location notes, and location photos hidden/deferred for simplicity.

**Architecture:** No schema migration is needed because `items.notes` and `item_tags` already exist in SQLite. This work updates item form values, item screens, and tests so simple item notes are visible and preserved through normal user flows.

**Tech Stack:** Expo SDK 54, React Native, TypeScript, Expo Router, expo-sqlite repositories, Jest, React Native Testing Library.

---

## Product Decision

- Keep visible item fields simple: `Name`, `Barcode`, `Tags`, `Notes`, `Photo`.
- Do not add an `Aliases` UI in this pass. The `item_aliases` table can stay in the database for compatibility and possible future power-user search behavior.
- Keep visible location fields simple: `Location Name` and `Barcode`.
- Do not add `Location Note`, location `Notes`, or `Location Photo` to the normal location form in this pass. The existing database columns can remain dormant.
- Treat item notes as optional. Empty strings should save as `null`.
- No App Store privacy change is required because this remains local-only.

## Existing Database Support

Already available:

- `items.notes`
- `item_tags`
- `item_aliases` (deferred from UI)
- `boxes.location_note`, `boxes.notes`, and `boxes.photo_uri` exist but are intentionally not exposed in this simplified pass

No migration required.

## Chunk 1: Item Notes and Tags

### Task 1: Update Item Form Values

**Files:**

- Modify: `src/types/forms.ts`

**Change:**

- Add `notesText: string` to `ItemFormValues`.
- Keep `tagsText: string`.
- Do not add `aliasesText`.

**Steps:**

- [ ] Update `ItemFormValues`.
- [ ] Run `npm run typecheck`.
- [ ] Expected first run may fail until `app/items/edit.tsx` is updated.

### Task 2: Preserve Item Notes in Add/Edit Flow

**Files:**

- Modify: `app/items/edit.tsx`
- Test: create `tests/screens/item-edit-form.test.tsx` or extend the closest existing item form test if one is added before implementation

**Behavior:**

- Initial item form values include `notesText: ''`.
- Edit mode loads `existing.item.notes ?? ''`.
- Add mode leaves notes blank.
- Save uses:
  - `notes: values.notesText.trim() || null`
  - `aliases: []`
  - `tags: parseAliasesAndTags('', values.tagsText).tags`
- Existing tags behavior remains unchanged.
- If `boxId` is present in route params, this task does not change assignment behavior unless implementing the broader first roadmap task at the same time.

**UI:**

- Add a multiline `LabeledInput` below `Tags`.
- Label: `Notes`
- Placeholder: `Optional details like fragile, charger missing, or stored behind paint cans`
- Use `multiline`.

**Steps:**

- [ ] Add a failing test that mocks `getItemById` returning an item with `notes: 'Fragile glass'` and tags.
- [ ] Assert the edit screen shows the existing notes.
- [ ] Add a failing test that updates notes and presses `Save`.
- [ ] Assert `updateItem` receives `notes: '...'`, `aliases: []`, and parsed tags.
- [ ] Implement `notesText` loading and saving.
- [ ] Add the notes input.
- [ ] Run targeted test: `npm run test -- item-edit-form`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run test`.

### Task 3: Display Item Notes on Detail

**Files:**

- Modify: `app/items/[itemId].tsx`
- Test: extend `tests/screens/item-detail-locations.test.tsx` or create `tests/screens/item-detail-notes.test.tsx`

**Behavior:**

- If `item.notes` is present, show it on item detail.
- Keep it optional and visually secondary.
- Suggested placement: inside the existing item card after `Tags`, using `DetailInfoRow label="Notes"`.

**Steps:**

- [ ] Add a failing detail screen test with `item.notes = 'Fragile glass'`.
- [ ] Assert `Fragile glass` appears.
- [ ] Render optional notes.
- [ ] Run targeted item detail tests.

## Chunk 2: Keep Location Forms Minimal

### Task 4: Preserve the Current Simple Location Form

**Files:**

- Review: `src/types/forms.ts`
- Review: `app/boxes/edit.tsx`
- Test: existing location form coverage if present

**Change:**

- Keep `BoxFormValues` as:
  - `name: string`
  - `barcode: string`
- Keep `app/boxes/edit.tsx` focused on `Location Name` and `Barcode`.
- Do not add `PhotoField`, `Location Note`, or `Notes`.
- Existing edit behavior may continue preserving hidden fields when editing an existing location.

**Steps:**

- [ ] Confirm `BoxFormValues` remains simple.
- [ ] Confirm `app/boxes/edit.tsx` only asks for location name and barcode.
- [ ] If existing tests expect location form simplicity, keep or strengthen them.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run test`.

### Task 5: Keep Location Detail Focused

**Files:**

- Review: `app/boxes/[boxId].tsx`
- Review: `src/components/box-list-row.tsx`

**Behavior:**

- Location detail should continue prioritizing:
  - Location name.
  - Barcode.
  - Contents list.
  - Add item / edit / scan again actions.
- Do not add new location note or photo presentation in this pass.
- If existing detail screens already show hidden legacy `box.notes`, defer removing that to a separate cleanup unless it becomes confusing during implementation.

**Steps:**

- [ ] Confirm no new location metadata UI is added.
- [ ] Run affected location/detail tests if touched.

## Chunk 3: Documentation and Validation

### Task 6: Update Docs for the Simpler Metadata Policy

**Files:**

- Modify: `docs/CHANGELOG.md`
- Create: `docs/changes/YYYY-MM-DD-simple-item-notes-tags.md`
- Optional modify: `docs/database-structure.md` only if wording should clarify aliases are currently not exposed in UI

**Change Entry Must Include:**

- Summary of exposed item notes.
- Explicit note that aliases remain deferred/hidden for simplicity.
- Explicit note that location UI remains name + barcode for simplicity; existing location note/photo DB fields are not part of this pass.
- Validation evidence:
  - `npm run typecheck`
  - `npm run test`
  - `node ./scripts/security/check-expo-permissions.mjs`

**Steps:**

- [ ] Add detailed change entry.
- [ ] Link it from `docs/CHANGELOG.md`.
- [ ] If dependency or permission state changed, run store/security checks. No dependency change is expected.

### Task 7: Final Quality Gate

**Commands:**

- [ ] Run `npm run typecheck`.
- [ ] Run `npm run test`.
- [ ] Run `node ./scripts/security/check-expo-permissions.mjs`.
- [ ] Run `npm run check:store-metadata` if any release/store copy changed.

**Acceptance Criteria:**

- Users can add/edit item notes.
- Users can keep using tags for simple search.
- Users do not see an aliases field.
- Users do not see new location note or location photo fields.
- Item detail displays saved item notes.
- No schema migration is added.
- No privacy posture changes.
