# GarageStorage UI Redesign v2 Implementation Design

## 1. Objective

Redesign GarageStorage to a modern, footer-first mobile UX that keeps highest-frequency actions one tap away:
- `Home`
- `Scan`
- `Find`
- `Add`
- `Boxes`

The redesign preserves all local-first data behavior and SQLite contracts while adding stronger quality gates (tests, security checks, review checklist, regression matrix).

## 2. Non-Negotiable Constraints

1. Local-first only (no backend or cloud sync in MVP).
2. No cloud AI/network inference integrations.
3. Existing repositories/schema behavior must remain compatible.
4. Core tasks optimized for minimal taps and fast retrieval.
5. Route canonicalization:
   - Search route is `/find`
   - Legacy `/search` is intentionally removed.

## 3. Architecture Delta (v2)

### 3.1 Navigation
- Primary IA becomes tab-first via `app/(tabs)/_layout.tsx`.
- Root stack keeps detail/edit/settings screens outside tabs.

### 3.2 Design System
- Expand centralized theme tokens for modern, soft card/pill style.
- Screen layout uses reusable gradient/card/chip/section primitives.

### 3.3 Quality Gates
- Add Jest + RTL smoke tests for tab routes/screens.
- Add Maestro flow files for device smoke coverage.
- Add script-based security checks + documented review/regression workflows.

## 4. Phase Plan and File Map

## Phase 1: Navigation Skeleton

### Goal
Switch from stack-first to footer-tab-first IA.

### Files Added
- `app/(tabs)/_layout.tsx`
- `app/(tabs)/home.tsx`
- `app/(tabs)/scan.tsx`
- `app/(tabs)/find.tsx`
- `app/(tabs)/add.tsx`
- `app/(tabs)/boxes.tsx`
- `src/navigation/routes.ts`

### Files Updated
- `app/_layout.tsx`
- `app/index.tsx`

### Files Removed
- `app/scan.tsx`
- `app/search.tsx`

### Exit Criteria
- Footer tabs are always available on primary workflows.
- Detail/edit/settings flows still route correctly.

## Phase 2: Modern Visual System

### Goal
Create one coherent visual language with reusable primitives and tokenized styling.

### Files Added
- `src/components/ui/gradient-screen.tsx`
- `src/components/ui/elevated-card.tsx`
- `src/components/ui/pill-chip.tsx`
- `src/components/ui/quick-action-tile.tsx`
- `src/components/ui/section-heading.tsx`
- `src/components/ui/stat-chip.tsx`
- `src/components/ui/detail-info-row.tsx`
- `src/components/ui/form-section-card.tsx`

### Files Updated
- `src/theme.ts`
- `src/components/screen-container.tsx`
- `src/components/action-button.tsx`
- `src/components/empty-state.tsx`
- `src/components/forms/labeled-input.tsx`
- `src/components/item-list-row.tsx`
- `src/components/box-list-row.tsx`
- `src/components/photo-field.tsx`
- `src/components/barcode-scanner-panel.tsx`

### Exit Criteria
- Primary reusable components consume shared tokens.
- Legacy style fragments replaced by v2 visual primitives.

## Phase 3: Primary Tab Screen Redesign

### Goal
Expose scan/find/add/boxes with one-tap footer access and compact tab content.

### Files Updated
- `app/(tabs)/home.tsx`
- `app/(tabs)/scan.tsx`
- `app/(tabs)/find.tsx`
- `app/(tabs)/add.tsx`
- `app/(tabs)/boxes.tsx`

### Supporting Route Updates
- `app/items/[itemId].tsx`
- `app/items/edit.tsx`
- `app/boxes/[boxId].tsx`
- `app/boxes/edit.tsx`
- `app/settings.tsx`

### Exit Criteria
- Home no longer acts as long-scroll action dump.
- Core actions are accessible immediately via footer tabs.

## Phase 4: Secondary Screen Harmonization

### Goal
Restyle item/box details/forms to align with v2 without changing CRUD behavior.

### Files Updated
- `app/items/[itemId].tsx`
- `app/items/edit.tsx`
- `app/boxes/[boxId].tsx`
- `app/boxes/edit.tsx`
- `app/settings.tsx`

### Exit Criteria
- Unified detail/form style language.
- Business behavior remains unchanged.

## Phase 5: Automated Test Infrastructure

### Goal
Add repeatable smoke validation for navigation and critical tabs.

### Files Added
- `jest.config.js`
- `jest.setup.ts`
- `tests/navigation/tab-layout.test.tsx`
- `tests/screens/home-tab.test.tsx`
- `tests/screens/scan-tab.test.tsx`
- `tests/screens/find-tab.test.tsx`
- `tests/screens/add-tab.test.tsx`
- `tests/screens/boxes-tab.test.tsx`
- `.maestro/smoke-home-scan-find.yaml`
- `.maestro/smoke-add-and-open-box.yaml`
- `.maestro/smoke-item-locate-flow.yaml`

### Files Updated
- `package.json`
- `tsconfig.json`

### Exit Criteria
- Jest suite passes for route and tab smoke coverage.
- Maestro flows are present for device-level smoke execution.

## Phase 6: Security, Review, and Regression Gates

### Goal
Enforce non-functional quality requirements before completion.

### Files Added
- `scripts/security/check-expo-permissions.mjs`
- `docs/security/ui-redesign-security-checklist.md`
- `docs/review/ui-redesign-code-review-checklist.md`
- `docs/testing/ui-regression-matrix.md`

### Files Updated
- `package.json`
- `README.md`

### Exit Criteria
- Security script passes.
- Review checklist completed.
- Regression matrix executed and signed off.

## 5. Test and Verification Sequence

1. `npm run typecheck`
2. `npx expo-doctor`
3. `npm run test`
4. `maestro test .maestro/smoke-home-scan-find.yaml`
5. `maestro test .maestro/smoke-add-and-open-box.yaml`
6. `maestro test .maestro/smoke-item-locate-flow.yaml`
7. `npm run check:security`
8. Manual matrix pass in `docs/testing/ui-regression-matrix.md`

## 6. Acceptance Summary

This redesign is complete when:
1. Footer-first IA is active and stable.
2. `/find` is canonical and legacy search route is removed.
3. Visual system is consistently token-based across screens.
4. Automated checks (type, doctor, Jest, security) pass.
5. Manual device smoke and regression matrix are executed without blockers.
