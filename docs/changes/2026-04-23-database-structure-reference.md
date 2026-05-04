# Database Structure Reference: Canonical Documentation

## Date
2026-04-23

## Owner
Codex + project team

## Summary

Added a dedicated canonical database structure reference so schema details are easy to find and maintain.

1. Added `docs/database-structure.md` as the primary schema reference.
2. Updated README to point directly to canonical DB docs.
3. Updated architecture doc references to align with current schema version and tab IA.
4. Updated change documentation policy so schema changes must update `docs/database-structure.md`.

## Why

1. You requested one clear place to see the database structure.
2. Existing information was spread across multiple docs and could drift.
3. A canonical file plus process rule reduces future documentation mistakes.

## Files Changed

### Added
- `docs/database-structure.md`
- `docs/changes/2026-04-23-database-structure-reference.md`

### Edited
- `README.md`
- `docs/architecture-database-relationship.md`
- `docs/process/change-documentation-policy.md`

## Validation Evidence

1. `npm run typecheck` -> pass

## Rollback Plan

1. Revert the files listed above.
2. Ensure README still references an existing database documentation source.

## Follow-up

1. Keep `docs/database-structure.md` updated in every schema migration change.
