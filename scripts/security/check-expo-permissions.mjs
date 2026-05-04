#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const APP_JSON_PATH = path.join(ROOT, 'app.json');
const PACKAGE_JSON_PATH = path.join(ROOT, 'package.json');

const ALLOWED_IOS_PERMISSION_KEYS = new Set([
  'NSCameraUsageDescription',
  'NSPhotoLibraryUsageDescription',
  'NSPhotoLibraryAddUsageDescription'
]);

const ALLOWED_ANDROID_PERMISSIONS = new Set([
  'CAMERA',
  'READ_MEDIA_IMAGES',
  'READ_EXTERNAL_STORAGE',
  'WRITE_EXTERNAL_STORAGE'
]);

const DISALLOWED_CLOUD_DEPENDENCY_HINTS = [
  'openai',
  'firebase',
  'supabase',
  '@react-native-firebase',
  'aws-amplify',
  '@aws-sdk',
  'socket.io-client',
  'apollo-client',
  'graphql-request'
];

function fail(message) {
  console.error(`SECURITY CHECK FAILED: ${message}`);
  process.exit(1);
}

function ensureObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(`${label} is missing or invalid.`);
  }
  return value;
}

function pluginConfig(plugins, name) {
  for (const entry of plugins) {
    if (typeof entry === 'string' && entry === name) {
      return {};
    }
    if (Array.isArray(entry) && entry[0] === name) {
      return ensureObject(entry[1] ?? {}, `plugin config for ${name}`);
    }
  }
  return null;
}

const [appJsonRaw, packageJsonRaw] = await Promise.all([
  fs.readFile(APP_JSON_PATH, 'utf8'),
  fs.readFile(PACKAGE_JSON_PATH, 'utf8')
]);

const appJson = JSON.parse(appJsonRaw);
const packageJson = JSON.parse(packageJsonRaw);

const expoConfig = ensureObject(appJson.expo, 'app.json expo config');
const plugins = Array.isArray(expoConfig.plugins) ? expoConfig.plugins : [];

const cameraPlugin = pluginConfig(plugins, 'expo-camera');
if (!cameraPlugin) {
  fail('expo-camera plugin is required for barcode scanning.');
}

if (typeof cameraPlugin.cameraPermission !== 'string' || !cameraPlugin.cameraPermission.trim()) {
  fail('expo-camera must define a non-empty cameraPermission message.');
}

const imagePickerPlugin = pluginConfig(plugins, 'expo-image-picker');
if (!imagePickerPlugin) {
  fail('expo-image-picker plugin is required for local photo attachment.');
}

if (typeof imagePickerPlugin.photosPermission !== 'string' || !imagePickerPlugin.photosPermission.trim()) {
  fail('expo-image-picker must define a non-empty photosPermission message.');
}

if (typeof imagePickerPlugin.cameraPermission !== 'string' || !imagePickerPlugin.cameraPermission.trim()) {
  fail('expo-image-picker must define a non-empty cameraPermission message.');
}

const ios = ensureObject(expoConfig.ios ?? {}, 'ios config');
const iosInfoPlist = ensureObject(ios.infoPlist ?? {}, 'ios.infoPlist');
for (const key of Object.keys(iosInfoPlist)) {
  if (key.startsWith('NS') && key.endsWith('UsageDescription') && !ALLOWED_IOS_PERMISSION_KEYS.has(key)) {
    fail(`Unexpected iOS permission key detected: ${key}`);
  }
}

const android = ensureObject(expoConfig.android ?? {}, 'android config');
if (Array.isArray(android.permissions)) {
  for (const permission of android.permissions) {
    if (!ALLOWED_ANDROID_PERMISSIONS.has(permission)) {
      fail(`Unexpected android permission detected: ${permission}`);
    }
  }
}

const allDependencies = {
  ...ensureObject(packageJson.dependencies ?? {}, 'dependencies'),
  ...ensureObject(packageJson.devDependencies ?? {}, 'devDependencies')
};

const disallowedMatches = Object.keys(allDependencies).filter((dep) =>
  DISALLOWED_CLOUD_DEPENDENCY_HINTS.some((hint) => dep === hint || dep.startsWith(`${hint}/`))
);

if (disallowedMatches.length > 0) {
  fail(`Disallowed cloud/network dependency hints found: ${disallowedMatches.join(', ')}`);
}

console.log('Security check passed.');
console.log('- Permissions limited to camera/photos intent for MVP.');
console.log('- No disallowed cloud-sync/AI dependency hints detected.');
