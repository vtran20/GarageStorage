const fs = require('fs');

function fail(message) {
  console.error(`Store metadata validation failed: ${message}`);
  process.exit(1);
}

function readJson(path) {
  return JSON.parse(fs.readFileSync(path, 'utf8'));
}

const apple = readJson('store.config.json').apple?.info?.['en-US'];
if (!apple) {
  fail('Missing Apple en-US metadata in store.config.json.');
}

const appleKeywords = Array.isArray(apple.keywords) ? apple.keywords[0] : '';
const appleChecks = [
  ['Apple title', apple.title, 30],
  ['Apple subtitle', apple.subtitle, 30],
  ['Apple keywords', appleKeywords, 100],
  ['Apple promo text', apple.promoText, 170]
];

for (const [label, value, limit] of appleChecks) {
  if (typeof value !== 'string' || value.length === 0) {
    fail(`${label} is missing.`);
  }
  if (value.length > limit) {
    fail(`${label} is ${value.length} characters; limit is ${limit}.`);
  }
}

const appleText = `${apple.title} ${apple.subtitle} ${appleKeywords} ${apple.description}`.toLowerCase();
for (const term of ['garage', 'storage', 'food', 'pantry', 'inventory', 'barcode']) {
  if (!appleText.includes(term)) {
    fail(`Apple metadata does not include target term "${term}".`);
  }
}

const googlePlay = readJson('store.google-play.json').googlePlay;
const google = googlePlay?.listing?.['en-US'];
if (!google) {
  fail('Missing Google Play en-US metadata in store.google-play.json.');
}

const googleChecks = [
  ['Google Play app name', google.title, 30],
  ['Google Play short description', google.shortDescription, 80],
  ['Google Play full description', google.fullDescription, 4000]
];

for (const [label, value, limit] of googleChecks) {
  if (typeof value !== 'string' || value.length === 0) {
    fail(`${label} is missing.`);
  }
  if (value.length > limit) {
    fail(`${label} is ${value.length} characters; limit is ${limit}.`);
  }
}

if (!Array.isArray(googlePlay.tagCandidates) || googlePlay.tagCandidates.length === 0 || googlePlay.tagCandidates.length > 5) {
  fail('Google Play tagCandidates must contain 1 to 5 tags.');
}

const googleText = `${google.title} ${google.shortDescription} ${google.fullDescription}`.toLowerCase();
for (const term of ['garage storage', 'home inventory', 'pantry', 'food', 'barcode']) {
  if (!googleText.includes(term)) {
    fail(`Google Play metadata does not include target term "${term}".`);
  }
}

console.log('Store metadata validation passed.');
console.log(`- Apple title: ${apple.title.length}/30`);
console.log(`- Apple subtitle: ${apple.subtitle.length}/30`);
console.log(`- Apple keywords: ${appleKeywords.length}/100`);
console.log(`- Google Play title: ${google.title.length}/30`);
console.log(`- Google Play short description: ${google.shortDescription.length}/80`);
console.log(`- Google Play tags: ${googlePlay.tagCandidates.length}/5`);
