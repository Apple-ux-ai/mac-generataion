# Locale 翻译脚本

## 用法

- **仅生成繁体中文**（由简体 zh-CN 转换）  
  `npm run translate:zh-TW`  
  或：`node scripts/translate-locales.cjs zh-TW`

- **用 AI 翻译**（推荐，需 OpenAI API Key 或兼容接口）  
  ```bash
  set OPENAI_API_KEY=sk-xxx
  node scripts/translate-locales.cjs --ai ja
  node scripts/translate-locales.cjs --ai --merge all
  ```
  或：`npm run translate:ai -- ja`、`npm run translate:ai:merge`（翻译全部语言并只补缺失项）

- **翻译指定语言**（默认 LibreTranslate → MyMemory 回退）  
  `node scripts/translate-locales.cjs <语言码>`  
  例如：`node scripts/translate-locales.cjs ja`、`node scripts/translate-locales.cjs de`

- **翻译全部语言**（zh-TW 用 opencc 生成，其余用在线 API）  
  `npm run translate:locales`  
  或：`node scripts/translate-locales.cjs all`

- **仅补翻缺失项**（只翻译尚未翻译或仍等于英文的键，保留已有译文）  
  `npm run translate:locales:merge`  
  或：`node scripts/translate-locales.cjs --merge all`  
  单语言：`node scripts/translate-locales.cjs --merge fr`

- **全部语言仅用 MyMemory**（Libre 失败时使用，建议设置邮箱）  
  `npm run translate:all:mymemory`  
  或：`node scripts/translate-locales.cjs --mymemory all`  
  单语言示例：`node scripts/translate-locales.cjs --mymemory ko`

## 说明

- **AI 翻译（--ai）**：使用 OpenAI 兼容 API（如 OpenAI、Azure OpenAI、Ollama 等）。需设置 `OPENAI_API_KEY`；若用本地 Ollama 则设置 `OPENAI_API_BASE=http://localhost:11434/v1` 可不填 Key。可选 `TRANSLATE_OPENAI_MODEL`（默认 `gpt-4o-mini`）。会保留 `{{count}}` 等插值。
- **zh-TW**：使用 `opencc-js` 从 `zh-CN.json` 简繁转换，无需网络。
- **其他语言（默认）**：先尝试 LibreTranslate 小批量；若返回 400 则回退到 MyMemory 逐条翻译。
- **MyMemory 额度**：匿名约 5000 字符/天，易导致后半部分仍为英文。**务必设置邮箱以提高额度**：
  ```bash
  set TRANSLATE_MYMEMORY_EMAIL=your@example.com
  npm run translate:locales:merge
  ```
  设置后约 50000 字符/天，可完整翻译约 1～2 种语言/天。建议逐语言执行：`node scripts/translate-locales.cjs --mymemory --merge tr`，或分多天跑 `all`。
- **插值保护**：脚本会自动保护 `{{count}}`、`{{name}}` 等 i18n 插值，翻译后原样恢复。
- **--merge**：只翻译“当前缺失或与 en-US 相同”的键，不覆盖已有译文；可多次执行直到全部译完。
- 若 LibreTranslate 始终 400，可直接用 MyMemory：`npm run translate:all:mymemory`（同样建议设置上述邮箱）。
- 生成/翻译结果会写入 `src/locales/<语言码>.json`，保留与 en-US 相同的 key 结构；**只有各语言包内容为该语言译文时，切换语言后界面才会随之改变**。
