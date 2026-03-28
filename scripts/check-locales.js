const fs = require('fs');
const path = require('path');

const en = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/locales/en-US.json'), 'utf8'));

function allKeys(obj, prefix = '') {
  let keys = [];
  for (const k of Object.keys(obj)) {
    const keyPath = prefix ? prefix + '.' + k : k;
    if (obj[k] !== null && typeof obj[k] === 'object' && !Array.isArray(obj[k])) {
      keys = keys.concat(allKeys(obj[k], keyPath));
    } else {
      keys.push(keyPath);
    }
  }
  return keys;
}

function getByPath(obj, pathStr) {
  return pathStr.split('.').reduce((o, k) => (o && o[k]), obj);
}

const enKeys = allKeys(en);
console.log('en-US total keys:', enKeys.length);

const localeFiles = fs.readdirSync(path.join(__dirname, '../src/locales'))
  .filter(f => f.endsWith('.json') && f !== 'en-US.json');

const report = {};
for (const file of localeFiles) {
  const loc = file.replace('.json', '');
  try {
    const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/locales', file), 'utf8'));
    const locKeys = allKeys(data);
    const missing = enKeys.filter(k => !locKeys.includes(k));
    report[loc] = { total: locKeys.length, missing: missing.length, missingKeys: missing };
    if (missing.length) {
      console.log(loc + ': has ' + locKeys.length + ', missing ' + missing.length);
    }
  } catch (e) {
    console.log(loc + ': error ' + e.message);
  }
}

// Output missing keys for first locale that has missing (for inspection)
const firstWithMissing = Object.entries(report).find(([_, r]) => r.missing > 0);
if (firstWithMissing) {
  console.log('\nSample missing keys for', firstWithMissing[0], '(first 30):');
  firstWithMissing[1].missingKeys.slice(0, 30).forEach(k => console.log('  ', k));
}

// Write full report for merge script
fs.writeFileSync(
  path.join(__dirname, 'locale-report.json'),
  JSON.stringify({ enKeys, report }, null, 2),
  'utf8'
);
console.log('\nFull report written to scripts/locale-report.json');
