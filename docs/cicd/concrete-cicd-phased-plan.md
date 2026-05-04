# GarageStorage CI/CD Concrete Phased Plan (Mobile-Only)

## 1. Goals

Build a safe CI/CD pipeline for a local-first Expo mobile app where user data lives on-device.

Primary outcomes:
1. Catch migration/data risks before release.
2. Keep PR quality high with automated checks.
3. Produce reproducible preview and production builds.
4. Release with human approval gates and rollback-ready process.

Out of scope:
1. Web pipeline jobs (explicitly excluded).

---

## 2. CI/CD Target Architecture

1. CI Orchestrator: GitHub Actions
2. Mobile Build/Distribution: EAS Build (+ optional EAS Submit)
3. Quality Gate: Typecheck + tests + Expo doctor + security checks
4. Device Smoke: Maestro (run locally first, then optional hosted Mac runner)
5. Release Control: manual approvals + protected branch + version/tag discipline

---

## 3. Required Repo and Account Prerequisites

1. Repository
- GitHub repository with `main` protected.
- Required status checks on pull requests.
- CODEOWNERS for release-critical files (`src/database/**`, `app/**`, `.github/workflows/**`).

2. Expo/EAS
- Expo account + project linked.
- `EXPO_TOKEN` stored in GitHub secrets.
- EAS project configured (`eas.json`).

3. Optional (if using automated store submit)
- App Store Connect API key secrets.
- Google Play service account JSON secret.

4. Security Secrets
- Never commit `.p12`, `.mobileprovision`, API keys, or service credentials.

---

## 4. Phased Delivery Plan

## Phase 0 - Pipeline Foundation and Policies

### Objective
Set minimum governance before automation.

### Implementation
1. Protect `main` branch.
2. Require PR reviews (minimum 1 reviewer).
3. Require passing status checks.
4. Add CODEOWNERS for high-risk paths.
5. Define release ownership and on-call contact in docs.

### Files to add/edit
1. Add `.github/CODEOWNERS`
2. Add `docs/release/release-ownership.md`
3. Edit `README.md` (CI/CD section)

### Exit criteria
1. Cannot merge to `main` without passing checks.
2. Critical paths require reviewer ownership.

---

## Phase 1 - PR CI Quality Gate (Fast Feedback)

### Objective
Run all core quality checks on every PR.

### Implementation
1. Create PR workflow for:
- `npm ci`
- `npm run typecheck`
- `npm run test`
- `npx expo-doctor`
- `npm run check:security`
2. Add node version matrix (20 + 22) if build time is acceptable; otherwise pin to 22.
3. Cache npm dependencies.
4. Fail fast on any non-zero exit.

### Files to add/edit
1. Add `.github/workflows/ci-pr.yml`
2. Edit `package.json` (if a dedicated `check:ci` script is added)
3. Edit `README.md` (local pre-push commands)

### Exit criteria
1. Every PR runs full quality gate.
2. Merge blocked when any check fails.

---

## Phase 2 - Migration and Local Data Safety Gate

### Objective
Protect production user local data during schema changes.

### Implementation
1. Add migration test matrix:
- from schema v1 -> latest
- from schema v2 -> latest
- from schema v3 -> latest (future-proof)
2. Add backup payload compatibility tests:
- import older payload versions
- export/import roundtrip integrity
3. Add CI job that runs migration-only tests as required checks.
4. Add checklist that any migration PR must include:
- forward migration script
- data backfill validation
- rollback/restore guidance

### Files to add/edit
1. Add `tests/database/migrations-v1-to-latest.test.ts`
2. Add `tests/database/migrations-v2-to-latest.test.ts`
3. Add `tests/services/backup-compatibility.test.ts`
4. Add `docs/testing/migration-release-checklist.md`
5. Edit `.github/workflows/ci-pr.yml` (dedicated migration job)

### Exit criteria
1. Migration PR fails if compatibility tests fail.
2. No schema change merged without migration safety evidence.

---

## Phase 3 - Preview Build Pipeline (Main Branch)

### Objective
Auto-generate installable preview builds for QA/UAT.

### Implementation
1. On merge to `main`, run:
- quality gate
- EAS preview build for iOS and Android
2. Publish build artifact links in workflow summary.
3. Keep submit disabled in this phase (build-only).
4. Keep environment profile minimal and deterministic.

### Files to add/edit
1. Add `eas.json` (if not present) with `preview` profile
2. Add `.github/workflows/preview-build.yml`
3. Add `docs/release/preview-distribution.md`

### Required secrets
1. `EXPO_TOKEN`

### Exit criteria
1. Every `main` merge produces preview builds.
2. QA can install and validate preview without manual local builds.

---

## Phase 4 - Device Regression Smoke (Mobile UX Critical Paths)

### Objective
Protect key user journeys before production release.

### Implementation
1. Use existing Maestro scripts as release smoke tests:
- home -> scan -> find
- add -> open box
- item locate flow
2. Run locally as mandatory pre-release gate.
3. Optional: automate on Mac runner if infrastructure is available.
4. Keep test scope focused on highest-value flows to avoid flakiness.

### Files to add/edit
1. Edit `.maestro/*.yaml` (stabilize selectors)
2. Add `.github/workflows/device-smoke.yml` (optional hosted runner phase)
3. Add `docs/testing/mobile-smoke-runbook.md`

### Exit criteria
1. Release candidate requires passing smoke flow evidence.
2. Failures block production promotion.

---

## Phase 5 - Production Release CD (Manual Approval)

### Objective
Safe production deployment with approvals and traceability.

### Implementation
1. Add release workflow (`workflow_dispatch`) with explicit inputs:
- platform (`ios` / `android` / `both`)
- profile (`production`)
- version bump type (`patch` / `minor` / `manual`)
2. Steps:
- run full quality gate
- run migration/data safety tests
- run/pre-attach smoke evidence
- create EAS production build
- optional EAS submit after approval gate
3. Use GitHub Environments with required reviewers for `production`.

### Files to add/edit
1. Add `.github/workflows/release-production.yml`
2. Edit `eas.json` (`production` profile)
3. Add `docs/release/production-release-checklist.md`
4. Add `docs/release/rollback-playbook.md`

### Required secrets (if submit enabled)
1. `EXPO_TOKEN`
2. Apple API key secrets
3. Play service account secrets

### Exit criteria
1. Production releases are reproducible and auditable.
2. No direct/manual ad-hoc build without checklist and approvals.

---

## Phase 6 - Hardening (Best Practice + Security + Regression Discipline)

### Objective
Improve confidence and reduce long-term release risk.

### Implementation
1. Add dependency update bot (scheduled PRs).
2. Add secret scanning and dependency alerts.
3. Add periodic scheduled CI (`nightly`) running full test + doctor + security.
4. Add release notes generation template tied to PR labels.
5. Add post-release verification checklist:
- cold start app
- scan item found/not found
- scan box found/not found
- assign flow
- settings toggles persistence
- backup export/import sanity

### Files to add/edit
1. Add `.github/dependabot.yml`
2. Add `.github/workflows/nightly-quality.yml`
3. Add `.github/pull_request_template.md`
4. Add `docs/testing/post-release-verification.md`

### Exit criteria
1. Ongoing pipeline health without manual babysitting.
2. Regressions detected earlier via scheduled checks.

---

## 5. Quality Gate Definition (Single Source of Truth)

Use this order everywhere:
1. `npm run typecheck`
2. `npx expo-doctor`
3. `npm run test`
4. `npm run check:security`
5. (Release only) migration compatibility tests
6. (Release only) mobile smoke tests evidence

If any gate fails, promotion stops.

---

## 6. Suggested Timeline

Week 1:
1. Phase 0
2. Phase 1
3. Start Phase 2 tests

Week 2:
1. Finish Phase 2
2. Phase 3 preview builds
3. Phase 4 local smoke gate runbook

Week 3:
1. Phase 5 production workflow
2. Phase 6 hardening baseline

---

## 7. Immediate Next Implementation Slice

If implementing now, start with this small slice:
1. Add `.github/workflows/ci-pr.yml`
2. Wire it to existing scripts (no script changes first).
3. Add required status check in branch protection.

This gives value quickly with minimal operational risk.

---

## 8. New Chat Kickoff Prompt (Copy/Paste)

Use this when opening a new chat:

`Implement Phase 1 of docs/cicd/concrete-cicd-phased-plan.md. Create .github/workflows/ci-pr.yml with npm ci, typecheck, expo-doctor, test, and security checks. Keep mobile-only, no web jobs. Then run the workflow-equivalent commands locally and report results.`

