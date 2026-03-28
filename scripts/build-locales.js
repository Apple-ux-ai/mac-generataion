const fs = require('fs');
const path = require('path');
const enPath = path.join(__dirname, '../src/locales/en-US.json');
const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
function deepTranslate(src, map, prefix) {
  prefix = prefix || '';
  const out = {};
  for (const k of Object.keys(src)) {
    const key = prefix ? prefix + '.' + k : k;
    if (typeof src[k] === 'object' && src[k] !== null && !Array.isArray(src[k])) {
      out[k] = deepTranslate(src[k], map, key);
    } else {
      out[k] = map[key] !== undefined ? map[key] : src[k];
    }
  }
  return out;
}
const dir = path.join(__dirname, '../src/locales');
const faMap = {};
const fa = deepTranslate(en, faMap);
fs.writeFileSync(path.join(dir, 'fa.json'), JSON.stringify(fa), 'utf8');
console.log('fa.json written');
