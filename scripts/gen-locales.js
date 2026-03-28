const fs = require('fs');
const path = require('path');
const localesDir = path.join(__dirname, '../src/locales');
const enPath = path.join(localesDir, 'en-US.json');
let json = fs.readFileSync(enPath, 'utf8');

const pairs = [
  ['Back to Toolbox', ['Voltar à Caixa de Ferramentas', 'Quay lại Bộ công cụ', 'กลับไปกล่องเครื่องมือ', 'Назад до набору інструментів']],
];

const out = [
  { name: 'pt-BR.json', idx: 0 },
  { name: 'vi.json', idx: 1 },
  { name: 'th.json', idx: 2 },
  { name: 'uk.json', idx: 3 },
];

for (const o of out) {
  let s = json;
  for (const [en, trans] of pairs) {
    const repl = trans[o.idx];
    if (repl) s = s.split(JSON.stringify(en)).join(JSON.stringify(repl));
  }
  fs.writeFileSync(path.join(localesDir, o.name), s, 'utf8');
  console.log('Written', o.name);
}
