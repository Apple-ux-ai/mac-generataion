/**
 * 1) Generate zh-TW from zh-CN (Simplified -> Traditional) using opencc-js
 * 2) Translate en-US to other locales via:
 *    - AI (OpenAI 兼容 API，推荐): --ai，需 OPENAI_API_KEY
 *    - LibreTranslate → MyMemory 回退
 *
 * Usage:
 *   node scripts/translate-locales.cjs zh-TW
 *   node scripts/translate-locales.cjs --ai ja
 *   node scripts/translate-locales.cjs --ai --merge all
 */

const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '../src/locales');

function deepMap(obj, fn) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map((v) => deepMap(v, fn));
  const out = {};
  for (const key of Object.keys(obj)) {
    const v = obj[key];
    out[key] = typeof v === 'string' ? fn(v) : deepMap(v, fn);
  }
  return out;
}

// ---- zh-TW from zh-CN (opencc-js) ----
function generateZhTW() {
  const OpenCC = require('opencc-js');
  const converter = OpenCC.Converter({ from: 'cn', to: 'tw' });
  const zhCNPath = path.join(LOCALES_DIR, 'zh-CN.json');
  const zhTWPath = path.join(LOCALES_DIR, 'zh-TW.json');
  const zhCN = JSON.parse(fs.readFileSync(zhCNPath, 'utf8'));
  const zhTW = deepMap(zhCN, (s) => (typeof s === 'string' ? converter(s) : s));
  fs.writeFileSync(zhTWPath, JSON.stringify(zhTW, null, 2), 'utf8');
  console.log('Generated zh-TW.json from zh-CN (Simplified -> Traditional)');
}

// ---- Flatten / unflatten for batch ----
function flattenStrings(obj, prefix = '', acc = []) {
  if (obj === null || typeof obj !== 'object') return acc;
  for (const key of Object.keys(obj)) {
    const v = obj[key];
    const keyPath = prefix ? `${prefix}.${key}` : key;
    if (typeof v === 'string') acc.push({ path: keyPath, value: v });
    else flattenStrings(v, keyPath, acc);
  }
  return acc;
}

function getByPath(obj, pathStr) {
  return pathStr.split('.').reduce((o, k) => (o && o[k]), obj);
}

function setByPath(obj, pathStr, value) {
  const parts = pathStr.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (!(p in cur)) cur[p] = {};
    cur = cur[p];
  }
  cur[parts[parts.length - 1]] = value;
}

// 保护 i18n 插值 {{count}} 等，避免被翻译 API 破坏
const PLACEHOLDER_PREFIX = '__I18N_PH_';
function protectInterpolation(str) {
  const placeholders = [];
  const out = str.replace(/\{\{(\w+)\}\}/g, (_, name) => {
    const token = PLACEHOLDER_PREFIX + name + '__';
    placeholders.push({ token, value: '{{' + name + '}}' });
    return token;
  });
  return { text: out, placeholders };
}
function restoreInterpolation(str, placeholders) {
  if (!str || !placeholders || !placeholders.length) return str;
  let out = str;
  for (const { token, value } of placeholders) {
    out = out.split(token).join(value);
  }
  return out;
}

// LibreTranslate 公共实例对大批量常返回 400，改用小批量
const LIBRE_BATCH_SIZE = 5;
const LIBRE_DELAY_MS = 1500;
const LANG_PAIRS = {
  ar: 'ar', bn: 'bn', de: 'de', es: 'es', fa: 'fa', fr: 'fr', he: 'he', hi: 'hi',
  id: 'id', it: 'it', ja: 'ja', ko: 'ko', ms: 'ms', nl: 'nl', pl: 'pl', pt: 'pt',
  'pt-BR': 'pt', ru: 'ru', sw: 'sw', ta: 'ta', th: 'th', tl: 'tl', tr: 'tr',
  uk: 'uk', ur: 'ur', vi: 'vi', 'zh-TW': 'zh-TW'
};

const LANG_NAMES = {
  ar: 'Arabic', bn: 'Bengali', de: 'German', es: 'Spanish', fa: 'Persian', fr: 'French',
  he: 'Hebrew', hi: 'Hindi', id: 'Indonesian', it: 'Italian', ja: 'Japanese', ko: 'Korean',
  ms: 'Malay', nl: 'Dutch', pl: 'Polish', pt: 'Portuguese', 'pt-BR': 'Brazilian Portuguese',
  ru: 'Russian', sw: 'Swahili', ta: 'Tamil', th: 'Thai', tl: 'Tagalog', tr: 'Turkish',
  uk: 'Ukrainian', ur: 'Urdu', vi: 'Vietnamese', 'zh-TW': 'Traditional Chinese'
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function libreTranslateBatch(texts, toCode) {
  const url = 'https://libretranslate.com/translate';
  const body = JSON.stringify({
    q: texts,
    source: 'en',
    target: toCode,
    format: 'text'
  });
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body
  });
  if (!res.ok) throw new Error(`LibreTranslate ${res.status}`);
  const data = await res.json();
  const raw = Array.isArray(data.translatedText) ? data.translatedText : [data.translatedText];
  return raw;
}

// MyMemory 匿名仅 5000 字符/天，建议设置 TRANSLATE_MYMEMORY_EMAIL 获得 50000 字符/天
const MYMEMORY_DELAY_MS = 1100;
const MYMEMORY_RETRIES = 3;
const MYMEMORY_RETRY_IF_SAME_MS = 3000;

function getMyMemoryUrl(text, toCode) {
  const params = new URLSearchParams({
    q: text,
    langpair: `en|${toCode}`,
  });
  const email = process.env.TRANSLATE_MYMEMORY_EMAIL;
  if (email) params.set('de', email);
  return `https://api.mymemory.translated.net/get?${params.toString()}`;
}

async function myMemoryTranslate(text, toCode) {
  const url = getMyMemoryUrl(text, toCode);
  for (let attempt = 1; attempt <= MYMEMORY_RETRIES; attempt++) {
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data.responseStatus === 200 && data.responseData?.translatedText) {
        const out = data.responseData.translatedText;
        if (out && out !== text) return out;
        if (attempt < MYMEMORY_RETRIES) await sleep(MYMEMORY_RETRY_IF_SAME_MS);
      }
    } catch (e) {
      if (attempt === MYMEMORY_RETRIES) return text;
      await sleep(2000 * attempt);
    }
  }
  return text;
}

// ---- AI 翻译 (OpenAI 兼容 API) ----
const AI_BATCH_SIZE = 25;
const AI_DELAY_MS = 500;

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY || process.env.TRANSLATE_OPENAI_API_KEY;
  const base = process.env.OPENAI_API_BASE || process.env.TRANSLATE_OPENAI_API_BASE || 'https://api.openai.com/v1';
  const model = process.env.TRANSLATE_OPENAI_MODEL || 'gpt-4o-mini';
  return { apiKey, base: base.replace(/\/$/, ''), model };
}

async function aiTranslateBatch(texts, targetLangCode) {
  const { apiKey, base, model } = getOpenAIClient();
  const langName = LANG_NAMES[targetLangCode] || targetLangCode;
  const payload = JSON.stringify(texts);
  const system = `You are a professional translator. Translate from English to ${langName}. Rules: output ONLY a JSON array of the same length as the input; each element is the translated string; keep placeholders like {{count}}, {{name}}, {{format}}, {{check}}, {{expected}}, {{text}}, {{range}}, {{max}} exactly as-is (do not translate or move them).`;
  const user = `Translate each string to ${langName}. Return only a JSON array, no other text.\nInput:\n${payload}`;

  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      temperature: 0.2,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AI API ${res.status}: ${err.slice(0, 200)}`);
  }
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('AI returned empty content');

  let raw = content.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  let arr;
  try {
    arr = JSON.parse(raw);
  } catch (e) {
    throw new Error('AI response is not valid JSON: ' + raw.slice(0, 150));
  }
  if (!Array.isArray(arr) || arr.length !== texts.length) {
    throw new Error(`AI returned array length ${arr?.length}, expected ${texts.length}`);
  }
  return arr.map((s) => (typeof s === 'string' ? s : String(s)));
}

async function translateLocale(targetLang, forceMyMemory, mergeOnlyMissing, useAI) {
  if (targetLang === 'zh-TW') {
    generateZhTW();
    return;
  }
  const toCode = LANG_PAIRS[targetLang] || targetLang;
  const enPath = path.join(LOCALES_DIR, 'en-US.json');
  const outPath = path.join(LOCALES_DIR, `${targetLang}.json`);
  const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
  let flat = flattenStrings(en);

  let existing = {};
  if (mergeOnlyMissing && fs.existsSync(outPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
      const enKeys = flat.map((x) => x.path);
      flat = flat.filter((item) => {
        const current = getByPath(existing, item.path);
        return current === undefined || current === item.value;
      });
      if (flat.length === 0) {
        console.log(`${targetLang}: all keys already translated, skip.`);
        return;
      }
      console.log(`${targetLang}: translating ${flat.length} missing/same-as-en keys (of ${enKeys.length})...`);
    } catch (e) {
      console.warn(`${targetLang}: could not load existing file, doing full translate.`, e.message);
    }
  } else {
    console.log(`Translating en-US -> ${targetLang} (${flat.length} strings)...`);
  }

  const translated = mergeOnlyMissing ? JSON.parse(JSON.stringify(existing)) : {};
  const useMyMemory = forceMyMemory || process.env.TRANSLATE_MYMEMORY === '1';
  const batchSize = useAI ? AI_BATCH_SIZE : LIBRE_BATCH_SIZE;

  for (let i = 0; i < flat.length; i += batchSize) {
    const batch = flat.slice(i, i + batchSize);
    const protectedBatch = batch.map((item) => {
      const { text, placeholders } = protectInterpolation(item.value);
      return { ...item, toSend: text, placeholders };
    });
    const texts = protectedBatch.map((x) => x.toSend);
    let results = null;

    if (useAI) {
      try {
        results = await aiTranslateBatch(texts, targetLang);
        results = results.map((r, idx) =>
          restoreInterpolation(r != null ? r : protectedBatch[idx].value, protectedBatch[idx].placeholders)
        );
      } catch (e) {
        console.warn('\nAI translate fail:', e.message);
      }
    }

    if (results == null && !useMyMemory) {
      try {
        results = await libreTranslateBatch(texts, toCode);
        results = results.map((r, idx) =>
          restoreInterpolation(r != null ? r : protectedBatch[idx].value, protectedBatch[idx].placeholders)
        );
      } catch (e) {
        console.warn('\nLibreTranslate batch fail, using MyMemory', e.message);
      }
    }
    if (results == null) {
      results = [];
      const delay = useMyMemory ? MYMEMORY_DELAY_MS : 1400;
      for (const item of protectedBatch) {
        const t = await myMemoryTranslate(item.toSend, toCode);
        results.push(restoreInterpolation(t, item.placeholders));
        await sleep(delay);
      }
    }
    protectedBatch.forEach((item, idx) => {
      setByPath(translated, item.path, results[idx] != null ? results[idx] : item.value);
    });
    process.stdout.write('.');
    await sleep(useAI ? AI_DELAY_MS : useMyMemory ? 400 : LIBRE_DELAY_MS);
  }
  console.log('');
  fs.writeFileSync(outPath, JSON.stringify(translated, null, 2), 'utf8');
  console.log(`Wrote ${outPath}`);
}

async function main() {
  const argv = process.argv.slice(2);
  let useMyMemory = false;
  let mergeOnlyMissing = false;
  let useAI = false;
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--mymemory') useMyMemory = true;
    else if (argv[i] === '--merge') mergeOnlyMissing = true;
    else if (argv[i] === '--ai') useAI = true;
    else rest.push(argv[i]);
  }
  const target = rest[0];
  if (!target) {
    console.log('Usage: node scripts/translate-locales.cjs [--ai] [--mymemory] [--merge] <zh-TW|ja|de|...|all>');
    console.log('  --ai      use AI (OpenAI-compatible API), needs OPENAI_API_KEY');
    console.log('  --merge   only translate keys that are missing or still equal to en-US');
    process.exit(1);
  }
  if (target === 'zh-TW') {
    generateZhTW();
    return;
  }
  if (useAI) {
    const { apiKey, base } = getOpenAIClient();
    if (!apiKey && !base.includes('localhost') && !base.includes('127.0.0.1')) {
      console.error('Error: --ai requires OPENAI_API_KEY (or use OPENAI_API_BASE for local Ollama)');
      process.exit(1);
    }
    console.log('Using AI translation (OpenAI-compatible API).\n');
  }
  if (target === 'all') {
    generateZhTW();
    if (!useAI && !process.env.TRANSLATE_MYMEMORY_EMAIL) {
      console.log('Tip: set TRANSLATE_MYMEMORY_EMAIL=your@email.com for higher MyMemory quota (50k chars/day).\n');
    }
    const others = Object.keys(LANG_PAIRS).filter((l) => l !== 'zh-TW');
    for (const lang of others) {
      try {
        await translateLocale(lang, useMyMemory, mergeOnlyMissing, useAI);
      } catch (e) {
        console.error(lang, e.message);
      }
    }
    return;
  }
  if (LANG_PAIRS[target] || target === 'pt-BR') {
    await translateLocale(target, useMyMemory, mergeOnlyMissing, useAI);
    return;
  }
  console.error('Unknown language:', target);
  process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
