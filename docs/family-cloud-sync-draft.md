# Family Cloud Sync Draft (Post-MVP)

## 1) Purpose

Add optional family sharing sync while preserving current local-first behavior:

1. App remains fully usable offline.
2. Local SQLite remains primary runtime store on each device.
3. Cloud sync is additive and eventually consistent.

## 2) Goals and Non-Goals

### Goals

1. Multiple family members can share one household inventory.
2. Fast local UX with background sync.
3. Safe migration from current local-only users.
4. Clear conflict handling and retry behavior.

### Non-Goals (first cloud release)

1. Real-time collaborative editing.
2. Complex conflict editor UI.
3. Full photo sync parity on day one (text/barcode data first is acceptable).

## 3) Current Baseline (already in app)

1. Local SQLite with stable IDs.
2. Multi-location model via `item_locations`.
3. Manual JSON backup/export/import.
4. Repository boundary around data operations.

This is a strong base for cloud sync.

## 4) Proposed High-Level Architecture

1. **Client app (existing)**:
   - Local DB writes remain immediate.
   - New sync engine manages background push/pull.
2. **Cloud API**:
   - Authenticated endpoints per household.
   - Delta-based sync protocol (`push` + `pull since cursor`).
3. **Cloud database**:
   - Household-scoped tables mirroring client domain.
   - Tombstones and versioning for conflict-safe sync.
4. **Object storage (optional phase)**:
   - Photo upload/download with signed URLs.

## 5) Data Model Additions (Sync Metadata)

Add to synced entities (`items`, `boxes`, `item_locations`, aliases/tags where applicable):

1. `household_id` TEXT NOT NULL
2. `server_version` INTEGER NOT NULL DEFAULT 0
3. `updated_at` TEXT NOT NULL (already exists on most tables)
4. `updated_by` TEXT NULL (user/device identity)
5. `deleted_at` TEXT NULL (soft delete / tombstone)

Add local-only sync tables:

1. `sync_outbox`
   - queued operations to push
   - idempotency key, entity type/id, operation, payload, created_at, retry_count
2. `sync_checkpoint`
   - last successful pull cursor per household
3. `sync_failures` (optional)
   - recent sync errors for diagnostics

## 6) Sync Protocol (Recommended)

## 6.1 Local Write Path

1. Apply mutation locally in transaction.
2. Enqueue corresponding operation in `sync_outbox`.
3. Mark UI immediately updated (offline-first).

## 6.2 Push Phase

1. Read outbox in FIFO batches.
2. POST batch with idempotency keys.
3. Server validates household permissions and applies transactionally.
4. Server returns accepted ops + canonical versions/timestamps.
5. Client marks successful outbox rows as synced.

## 6.3 Pull Phase

1. GET changes since `sync_checkpoint.cursor`.
2. Apply incoming deltas in one DB transaction.
3. Advance cursor only after successful apply.

## 6.4 Delete Strategy

1. Use tombstones (`deleted_at`) in both cloud and client.
2. Physical cleanup with retention window (for safety and late devices).

## 7) Conflict Policy (MVP)

Default: deterministic last-write-wins by server ordering/version.

Entity rules:

1. `items`, `boxes`:
   - Higher `server_version` wins.
2. `item_locations`:
   - Unique (`item_id`, `box_id`) enforced server-side.
   - Upsert if same pair edited from multiple devices.
3. Primary location:
   - Server enforces max one primary per item.
   - If two primaries conflict, latest write wins and server normalizes.

## 8) Security Model

1. Household membership required for all sync APIs.
2. Roles:
   - `owner`, `editor`, `viewer`.
3. Row-level access constraints by `household_id`.
4. TLS everywhere.
5. Signed URL access for photos (future phase).
6. Audit fields:
   - `updated_by`, operation timestamp, request ID.

## 9) API Draft (MVP)

1. `POST /v1/households`
2. `POST /v1/households/{id}/invite`
3. `POST /v1/sync/push`
   - body: `{ householdId, deviceId, operations[], baseCursor }`
4. `GET /v1/sync/pull?householdId=...&cursor=...&limit=...`
5. `POST /v1/sync/ack` (optional if cursor ack needed)

Response includes:

1. `appliedOperations`
2. `conflicts` (if any)
3. `nextCursor`
4. `serverTime`

## 10) Phased Implementation Plan

## Phase 0 — Design Freeze

1. Finalize conflict rules and sync contract.
2. Finalize household role permissions.
3. Define migration strategy for existing users.

Exit criteria:

1. Signed-off API/schema spec.
2. Test plan agreed.

## Phase 1 — Cloud Foundation

1. Stand up auth + household membership.
2. Create cloud tables with household scoping and indexes.
3. Implement `push`/`pull` skeleton endpoints.

Exit criteria:

1. Test household can authenticate and call sync APIs.
2. Empty push/pull round trip works.

## Phase 2 — Client Sync Metadata Migration

1. Add local metadata columns/tables (`sync_outbox`, `sync_checkpoint`).
2. Backfill existing local rows with default sync metadata.
3. Keep app behavior unchanged for non-synced users.

Exit criteria:

1. Existing local data remains intact after migration.
2. App works fully offline with new schema.

## Phase 3 — Outbox + Push

1. Wrap repository writes to enqueue outbox events.
2. Implement background push worker.
3. Add retry with exponential backoff.

Exit criteria:

1. Writes from one device appear in cloud.
2. Failed pushes retry safely without duplicates.

## Phase 4 — Pull + Local Apply

1. Implement delta pull with cursor.
2. Apply deltas transactionally to local SQLite.
3. Add recovery logic for partial failures.

Exit criteria:

1. Two devices converge after edits.
2. Cursor advances only on successful apply.

## Phase 5 — Conflict Handling UX

1. Start with silent deterministic resolution (LWW).
2. Add minimal “sync attention” UI for exceptional conflicts.
3. Add local diagnostics view for support.

Exit criteria:

1. Known conflict test cases pass.
2. No user-blocking deadlocks.

## Phase 6 — Family UX

1. Add `Family Sharing` settings area:
   - create household
   - join by code/link
   - invite member
   - sync status + last sync time
2. Add manual `Sync now` control.

Exit criteria:

1. Non-technical users can join household with minimal steps.

## Phase 7 — Photos Sync (Optional after data sync stable)

1. Upload local photos to object storage.
2. Store remote photo references.
3. Background retries and cleanup.

Exit criteria:

1. Photo references sync across devices.
2. Failed uploads do not block core data sync.

## Phase 8 — Production Hardening

1. Metrics + alerting for sync errors.
2. Backfill/reconciliation job.
3. Incident runbook and rollback plan.

Exit criteria:

1. Sync reliability SLO defined and monitored.

## 11) Test Strategy

1. Unit tests:
   - outbox enqueue/dequeue
   - merge/conflict helpers
   - cursor handling
2. Integration tests:
   - push/pull contract
   - migration and rollback
3. E2E tests:
   - two-device convergence scenarios
   - offline edit then reconnect
4. Security tests:
   - cross-household access denied
   - role permission checks

## 12) Rollout Strategy

1. Feature flag `cloud_sync_enabled`.
2. Internal dogfood first.
3. Small beta households.
4. Gradual expansion by cohort.
5. Keep backup/export as fallback path during rollout.

## 13) Open Decisions

1. Backend platform choice (Supabase vs custom API stack).
2. Auth provider (email/pass, OTP, social, passkeys).
3. Conflict visibility level for end users in MVP.
4. Photo sync timeline (same release vs later release).

