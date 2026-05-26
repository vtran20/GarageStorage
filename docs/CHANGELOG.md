# GarageStorage Change Log

This file indexes documented project changes.  
Detailed entries live in `docs/changes/`.

## How To Use

1. Add a new entry file in `docs/changes/` from the template:
   - `docs/templates/change-entry-template.md`
2. Add a new row to the table below.
3. Include validation evidence in the entry before considering the change complete.
4. Follow policy:
   - `docs/process/change-documentation-policy.md`

## Entries

| Date | Change | Area | Entry |
|---|---|---|---|
| 2026-05-23 | Added App Store and Google Play ASO metadata strategy plus store metadata validation in release preflight | Store metadata, ASO, release tooling | [2026-05-23-store-listing-aso-metadata](./changes/2026-05-23-store-listing-aso-metadata.md) |
| 2026-05-23 | Added StowCue TestFlight release automation, project agent rules, and reusable runbook/skill | Release tooling, project process, TestFlight | [2026-05-23-testflight-release-automation](./changes/2026-05-23-testflight-release-automation.md) |
| 2026-05-17 | Prepared StowCue App Store registration, TestFlight EAS config, public bundle ID, and store metadata | Release tooling, App Store metadata, branding | [2026-05-17-stowcue-app-store-registration](./changes/2026-05-17-stowcue-app-store-registration.md) |
| 2026-04-23 | Reliability hardening pass: strict backup schema checks, modular scan UI, explicit ActionButton icon contract, and new repository/service tests | Data safety, scan UX, UI architecture, test coverage | [2026-04-23-reliability-hardening-review-recommendations](./changes/2026-04-23-reliability-hardening-review-recommendations.md) |
| 2026-04-23 | Phase 6 keyboard polish + QA hardening: return-key submit for Find and scan quick-create, plus refreshed regression/review checklists | UX polish, accessibility, quality process | [2026-04-23-phase6-keyboard-polish-and-qa-hardening](./changes/2026-04-23-phase6-keyboard-polish-and-qa-hardening.md) |
| 2026-04-23 | Phase 5 scan quick-create for food: added direct not-found create flow and auto-open Food detail after creation | UX/UI, scan workflow, food stock speed | [2026-04-23-phase5-scan-food-quick-create-flow](./changes/2026-04-23-phase5-scan-food-quick-create-flow.md) |
| 2026-04-23 | Phase 4 find-food quick navigation: added Find scope chips, food-aware search metadata, and direct Food detail open from Food scope | UX/UI, search flow, food workflow | [2026-04-23-phase4-find-food-scope-quick-navigation](./changes/2026-04-23-phase4-find-food-scope-quick-navigation.md) |
| 2026-04-23 | Phase 3 food tab upgrade: moved Food dashboard into tab group and added quick triage summary chips | UX/UI, food workflow, navigation consistency | [2026-04-23-phase3-food-tab-hub-upgrade](./changes/2026-04-23-phase3-food-tab-hub-upgrade.md) |
| 2026-04-23 | Removed legacy compatibility routes (`/add`, `/boxes`, `view=add`) and refreshed Home/Items navigation flows | UX/UI, navigation cleanup, code quality | [2026-04-23-remove-legacy-route-compat-and-refresh-home-items](./changes/2026-04-23-remove-legacy-route-compat-and-refresh-home-items.md) |
| 2026-04-23 | Phase 2 items hub upgrade: added unified item/location workspace, food badges, and primary location summaries | UX/UI, items workspace, food integration | [2026-04-23-phase2-items-location-hub](./changes/2026-04-23-phase2-items-location-hub.md) |
| 2026-04-23 | Added canonical database structure reference and update policy for schema documentation | Documentation, architecture governance | [2026-04-23-database-structure-reference](./changes/2026-04-23-database-structure-reference.md) |
| 2026-04-23 | Phase 1 footer IA migration: replaced Add/Locations with Items/Food and added compatibility redirects | UX/UI, navigation, compatibility | [2026-04-23-phase1-footer-items-food](./changes/2026-04-23-phase1-footer-items-food.md) |
| 2026-04-19 | Completed Food module Phase 4 scan integration (Food stock scan intent and direct Food detail routing) | Feature delivery, scan UX, food workflow | [2026-04-19-food-module-phase4-scan-integration](./changes/2026-04-19-food-module-phase4-scan-integration.md) |
| 2026-04-19 | Implemented Food module MVP core (schema, repositories, dashboard, item actions, backup integration) | Feature delivery, data model, UI | [2026-04-19-food-module-mvp-implementation](./changes/2026-04-19-food-module-mvp-implementation.md) |
| 2026-04-19 | Added Food Module MVP draft and prioritized implementation order in TODO backlog | Product planning, roadmap | [food-module-mvp-draft](./food-module-mvp-draft.md) |
| 2026-04-18 | Refactored native scanner code for readability and maintainability (no behavior change) | Code quality, scanner structure | [2026-04-18-native-scanner-refactor-readability](./changes/2026-04-18-native-scanner-refactor-readability.md) |
| 2026-04-18 | Added native iOS/Android scanner integration with automatic camera fallback for unsupported devices | Scanner UX, reliability, compatibility | [2026-04-18-native-scanner-with-fallback](./changes/2026-04-18-native-scanner-with-fallback.md) |
| 2026-04-18 | Added scanner mode setting: Auto Scan vs Tap-To-Scan to prevent accidental reads | UX/UI, scanner behavior, settings | [2026-04-18-scan-auto-vs-tap-setting](./changes/2026-04-18-scan-auto-vs-tap-setting.md) |
| 2026-04-18 | Assign popup location preview, modal close icons, single-location detail cleanup, manual partial-match list | UX/UI, scan and detail flow | [2026-04-18-assign-popup-locations-modal-close-manual-matches](./changes/2026-04-18-assign-popup-locations-modal-close-manual-matches.md) |
| 2026-04-18 | UI terminology update: Box/Boxes renamed to Location/Locations across user-facing screens | UX/UI copy consistency | [2026-04-18-rename-box-to-location-ui-copy](./changes/2026-04-18-rename-box-to-location-ui-copy.md) |
| 2026-04-18 | Form simplification: item/box form cleanup, photo icon picker, manual Enter-to-lookup in Scan | UX/UI, forms, scan/manual flow | [2026-04-18-form-simplification-photo-icons-manual-enter](./changes/2026-04-18-form-simplification-photo-icons-manual-enter.md) |
| 2026-04-18 | Item Detail simplified to 2-card layout, Home tile-only view, semantic button icons | UX/UI, navigation clarity | [2026-04-18-item-detail-home-simplify-icons](./changes/2026-04-18-item-detail-home-simplify-icons.md) |
| 2026-04-18 | Header help proximity, Add page safe layout fix, manual prefix barcode lookup | UX/UI, scan/manual lookup | [2026-04-18-header-help-add-page-manual-prefix](./changes/2026-04-18-header-help-add-page-manual-prefix.md) |
| 2026-04-18 | Assign mode item-first workflow, found/not-found popups, quick create item/box | UX/UI, assign flow, scanning | [2026-04-18-assign-first-scan-quick-create-flow](./changes/2026-04-18-assign-first-scan-quick-create-flow.md) |
| 2026-04-17 | Compact UI pass: reduced scroll density, barcode scan field input, header-help cleanup | UX/UI, forms, scan/find flows | [2026-04-17-compact-ui-barcode-help-pass2](./changes/2026-04-17-compact-ui-barcode-help-pass2.md) |
| 2026-04-17 | UI redesign update: persistent footer, header help, top-right form save | UX/UI, navigation | [2026-04-17-ui-footer-header-save-help](./changes/2026-04-17-ui-footer-header-save-help.md) |
| 2026-04-17 | Audio migration to `expo-audio` and future-ready scan feedback settings | Scan feedback, settings, deps | [2026-04-17-expo-audio-settings-upgrade](./changes/2026-04-17-expo-audio-settings-upgrade.md) |
