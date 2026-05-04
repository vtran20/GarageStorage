#!/usr/bin/env node

const [major] = process.versions.node.split('.').map(Number);
const min = 20;
const maxExclusive = 23;

if (Number.isNaN(major)) {
  console.error('Unable to parse Node.js version.');
  process.exit(1);
}

if (major < min || major >= maxExclusive) {
  console.error('');
  console.error('Unsupported Node.js version for this Expo project.');
  console.error(`Detected: v${process.versions.node}`);
  console.error(`Required: >=${min} and <${maxExclusive} (use Node 22 LTS recommended)`);
  console.error('');
  console.error('Fix:');
  console.error('1. nvm install 22');
  console.error('2. nvm use 22');
  console.error('3. npm install');
  console.error('4. npm run start');
  console.error('');
  process.exit(1);
}
