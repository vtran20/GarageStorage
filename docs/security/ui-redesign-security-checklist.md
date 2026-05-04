# UI Redesign Security Checklist

## Scope
- App remains local-first for MVP.
- UI redesign must not add cloud APIs, analytics SDKs, or background network sync.
- Runtime permissions should stay limited to camera and photos use cases.

## Automated Checks
1. Run `npm run check:security`
2. Confirm `scripts/security/check-expo-permissions.mjs` passes:
   - `expo-camera` permission message exists
   - `expo-image-picker` permission messages exist
   - no unexpected iOS usage-description keys
   - no unexpected Android permission list entries
   - no disallowed cloud/service dependency hints
3. Confirm `npm audit --omit=dev --audit-level=moderate` has no moderate/high/critical production vulnerabilities

## Manual Security Review
1. Verify redesigned routes/screens do not send user data off-device.
2. Verify export/import remains manual and user-triggered only.
3. Verify no secrets, tokens, or backend URLs were added.
4. Verify scanner and photo flows handle denied permission with clear UX fallback.
5. Verify corrupted backup imports surface safe, user-friendly errors.
6. Verify scan sound/haptics settings stay local and do not add telemetry/network calls.
7. Verify onboarding/help routes contain static local guidance only.

## Exit Criteria
- All automated checks pass.
- Manual review items are marked complete with no blocker findings.
