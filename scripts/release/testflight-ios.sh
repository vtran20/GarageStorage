#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

print_help() {
  cat <<'HELP'
StowCue TestFlight release helper

Commands:
  npm run testflight:ios
    Full release path. Runs local checks, builds the iOS app on EAS with the
    production profile, then auto-submits it to App Store Connect so it can
    appear in TestFlight.

  npm run testflight:ios:preflight
    Check-only path. Validates the app identity and runs local checks, but does
    not start an EAS build and does not upload anything.

  npm run testflight:ios:build-only
    Build-only path. Builds the production iOS .ipa on EAS but does not submit
    it to App Store Connect/TestFlight.

  npm run testflight:ios:submit-latest
    Submit-only path. Uploads/submits the latest successful EAS iOS build to
    App Store Connect/TestFlight. Use after build-only, or if submission failed
    after a successful build.

Options:
  --help, -h
    Show this help.

  --preflight-only
    Run the check-only path directly.

  --no-submit
    Run the build-only path directly.

App identity:
  App name: StowCue
  Expo project: @vuktx/stowcue
  Bundle ID: com.stowcue.storage
  Apple Team ID: 88C884762W

After upload:
  Open App Store Connect -> StowCue -> TestFlight, wait for processing, then
  install or update the app from TestFlight on your phone.
HELP
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  print_help
  exit 0
fi

AUTO_SUBMIT=1
PREFLIGHT_ONLY=0
if [[ "${1:-}" == "--no-submit" ]]; then
  AUTO_SUBMIT=0
elif [[ "${1:-}" == "--preflight-only" ]]; then
  AUTO_SUBMIT=0
  PREFLIGHT_ONLY=1
elif [[ "${1:-}" != "" ]]; then
  echo "Unknown option: $1"
  echo "Usage: npm run testflight:ios [-- --no-submit|--preflight-only]"
  exit 2
fi

echo "StowCue iOS TestFlight release"
echo "App: StowCue"
echo "Bundle ID: com.stowcue.storage"
echo "EAS project: @vuktx/stowcue"
echo

echo "Checking local project identity..."
node - <<'NODE'
const app = require('./app.json').expo;
function fail(message) {
  console.error(message);
  process.exit(1);
}
if (app.name !== 'StowCue') fail(`Expected app name StowCue, got ${app.name}`);
if (app.slug !== 'stowcue') fail(`Expected slug stowcue, got ${app.slug}`);
if (app.owner !== 'vuktx') fail(`Expected owner vuktx, got ${app.owner}`);
if (app.ios?.bundleIdentifier !== 'com.stowcue.storage') {
  fail(`Expected iOS bundle ID com.stowcue.storage, got ${app.ios?.bundleIdentifier}`);
}
if (app.ios?.buildNumber) {
  fail('Remove ios.buildNumber from app.json; EAS remote appVersionSource manages it.');
}
if (app.extra?.eas?.projectId !== 'edb9137d-4486-4793-9b21-f63acdcaf7f2') {
  fail(`Unexpected EAS project ID: ${app.extra?.eas?.projectId}`);
}
console.log('Project identity OK.');
NODE

echo
echo "Running preflight checks..."
npm run typecheck
npm run test
node ./scripts/security/check-expo-permissions.mjs
npm run check:store-metadata
npx expo config --type public >/dev/null

if [[ "${RUN_EXPO_DOCTOR:-0}" == "1" ]]; then
  npx expo-doctor
else
  echo "Skipping expo-doctor by default because it depends on remote Expo services."
  echo "Set RUN_EXPO_DOCTOR=1 to include it."
fi

echo
if [[ "$PREFLIGHT_ONLY" == "1" ]]; then
  echo "Preflight complete. No EAS build started."
  exit 0
fi

if [[ "$AUTO_SUBMIT" == "1" ]]; then
  echo "Starting EAS production build with auto-submit to App Store Connect/TestFlight..."
  npx eas-cli@latest build -p ios --profile production --auto-submit
else
  echo "Starting EAS production build only..."
  npx eas-cli@latest build -p ios --profile production
  echo
  echo "Build complete. Submit the latest successful build with:"
  echo "npx eas-cli@latest submit -p ios --latest"
fi
