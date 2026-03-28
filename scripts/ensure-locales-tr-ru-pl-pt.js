const fs = require('fs');
const path = require('path');
const LOCALES_DIR = path.join(__dirname, '../src/locales');

function deepMerge(base, override) {
  if (override === null || typeof override !== 'object') return override !== undefined ? override : base;
  if (base === null || typeof base !== 'object') return { ...override };
  const out = { ...base };
  for (const key of Object.keys(override)) {
    if (key in out && typeof out[key] === 'object' && typeof override[key] === 'object' && !Array.isArray(out[key])) {
      out[key] = deepMerge(out[key], override[key]);
    } else {
      out[key] = override[key];
    }
  }
  return out;
}

const en = JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, 'en-US.json'), 'utf8'));
let trRaw = fs.readFileSync(path.join(LOCALES_DIR, 'tr.json'), 'utf8').trim();
if (trRaw.endsWith('}}')) trRaw = trRaw + '}';
const tr = JSON.parse(trRaw);
const merged = deepMerge(en, tr);
fs.writeFileSync(path.join(LOCALES_DIR, 'tr.json'), JSON.stringify(merged, null, 2), 'utf8');
console.log('tr.json written');
