# Change Documentation Policy

## Purpose

Prevent regressions and team confusion by requiring every meaningful project update to be documented in a consistent format.

## Required Artifacts For Every Change

1. A new change entry file in `docs/changes/` using the template in `docs/templates/change-entry-template.md`.
2. An index update in `docs/CHANGELOG.md`.
3. If schema/data-model changed: update `docs/database-structure.md`.
4. Validation evidence captured in the change entry:
   - automated tests
   - typecheck
   - security check
   - regression validation scope

## Scope Of Changes That Must Be Logged

Log all updates that affect at least one of these:

1. UI behavior, flows, or navigation.
2. Data model, migrations, repositories, backup format.
3. Security, permissions, dependencies.
4. Build/test/release tooling.
5. User-facing content or guidance that changes behavior.

Minor typo-only copy updates may be grouped in a periodic maintenance entry.

## Change Entry Naming Convention

`docs/changes/YYYY-MM-DD-<short-slug>.md`

Examples:
- `docs/changes/2026-04-17-ui-footer-header-save-help.md`
- `docs/changes/2026-04-17-expo-audio-settings-upgrade.md`

## Minimum Content Required In Each Entry

1. Summary
2. Why this change
3. Files changed (grouped by add/edit/remove)
4. Risks and mitigation
5. Validation evidence:
   - `npm run typecheck`
   - `npm run test`
   - `npx expo-doctor`
   - `npm run check:security`
   - relevant regression checklist references
6. Rollback plan
7. Follow-up TODO items (if any)

## Review Checklist Before Closing A Change

1. Code-review checklist reviewed: `docs/review/ui-redesign-code-review-checklist.md`
2. Regression matrix reviewed/updated: `docs/testing/ui-regression-matrix.md`
3. Security checklist reviewed: `docs/security/ui-redesign-security-checklist.md`
4. If schema changed, `docs/database-structure.md` is updated.
5. `docs/CHANGELOG.md` updated with the entry link

## Operational Rule

No feature/fix is considered complete until its documentation entry and changelog index are updated.
