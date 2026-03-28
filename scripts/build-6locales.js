/**
 * Build nl, ms, sw, ta, tl, ur locale files from en-US.json structure
 * with translated values. Preserves placeholders {{count}}, {{name}}, etc.
 */
const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '../src/locales');
const EN_US = JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, 'en-US.json'), 'utf8'));

function flatten(obj, prefix = '', acc = {}) {
  if (obj === null || typeof obj !== 'object') return acc;
  for (const key of Object.keys(obj)) {
    const v = obj[key];
    const keyPath = prefix ? prefix + '.' + key : key;
    if (typeof v === 'string') acc[keyPath] = v;
    else flatten(v, keyPath, acc);
  }
  return acc;
}

function unflatten(flat) {
  const out = {};
  for (const keyPath of Object.keys(flat)) {
    const parts = keyPath.split('.');
    let cur = out;
    for (let i = 0; i < parts.length - 1; i++) {
      const p = parts[i];
      if (!cur[p]) cur[p] = {};
      cur = cur[p];
    }
    cur[parts[parts.length - 1]] = flat[keyPath];
  }
  return out;
}

const enFlat = flatten(EN_US);
const paths = Object.keys(enFlat);

// Load translations: each locale has path -> value
const translationsPath = path.join(__dirname, 'translations-6locales.json');
const raw = fs.readFileSync(translationsPath, 'utf8');
const translations = JSON.parse(raw);

const locales = ['nl', 'ms', 'sw', 'ta', 'tl', 'ur'];
for (const locale of locales) {
  const flat = {};
  for (const p of paths) {
    flat[p] = translations[locale] && translations[locale][p] != null
      ? translations[locale][p]
      : enFlat[p];
  }
  const out = unflatten(flat);
  fs.writeFileSync(
    path.join(LOCALES_DIR, locale + '.json'),
    JSON.stringify(out, null, 2),
    'utf8'
  );
  console.log('Written ' + locale + '.json');
}
console.log('Done.');
