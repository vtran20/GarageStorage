# UI Redesign Code Review Checklist

## Navigation and Routing
- [ ] Footer tabs are always available on primary screens: `Home`, `Scan`, `Find`, `Items`, `Food`
- [ ] Canonical search route is `/find` only
- [ ] Deprecated standalone routes (`/search`, old `/scan` screen) are removed
- [ ] Detail and edit screens still open and back-navigate correctly from tabs

## UX Consistency
- [ ] Visual primitives use shared theme tokens (no ad-hoc color/style drift)
- [ ] Buttons/chips/cards follow one interaction style (radius, spacing, pressed state)
- [ ] Core actions are one-tap reachable from footer without Home scrolling
- [ ] Empty/loading/error states are present and readable

## Functional Safety
- [ ] Item scan not-found flow offers add/search/rescan actions
- [ ] Box scan not-found flow offers add/rescan actions
- [ ] Assign mode supports scan item -> scan box workflow with clear step banner
- [ ] Assigning to an already-linked box shows explicit `Already assigned` feedback
- [ ] Duplicate barcode warnings still trigger for item and box flows
- [ ] Item detail shows primary + additional locations with `Make Primary` / `Remove`
- [ ] Box detail list reflects multi-location context (location-count summary where relevant)
- [ ] Item/box CRUD behavior is unchanged by redesign
- [ ] Food scope in Find opens Food detail directly from result tap
- [ ] Food-stock scan not-found supports quick create and auto-opens Food detail on success

## Accessibility and Performance
- [ ] Primary actions expose meaningful accessibility labels
- [ ] Tab bar labels/icons are readable and tappable
- [ ] No unnecessary rerender loops introduced in tab screens
- [ ] Search remains responsive with local-only queries
- [ ] Help entry remains lightweight (shortcut/icon) and onboarding appears once

## Reviewer Outcome
- [ ] No blocker findings
- [ ] Follow-up issues logged for non-blocking polish
