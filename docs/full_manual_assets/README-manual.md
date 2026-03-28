# 万能生成器 - 使用说明书工作流

本目录由 **manual-playwright-pdf** 技能生成，用于产出 A4 竖版、带目录点状引导的说明书 HTML，并支持导出 PDF。

## 目录结构

- `manifest.json` - 说明书配置（标题、目录、简介、各功能项与截图文件名）
- `screenshots/` - 所有截图存放处，文件名须与 manifest 中一致
- `capture-checklist.md` - 截图清单（含 URL 与文件名）
- `manual_full.html` - 渲染出的说明书 HTML
- 本文件 `README-manual.md` - 使用说明

## 当前模式：手动截图

当前环境未检测到 Playwright/浏览器自动化，因此采用**手动截图**流程：

1. **准备截图**
   - 先在本机运行应用（开发模式：`npm run dev`，或运行已安装的桌面版）。
   - 打开 `capture-checklist.md`，按表中 URL 依次打开页面。
   - 建议视口：**1366×768**，便于统一排版。
   - 将截图保存到 `screenshots/`，文件名与表中 **Screenshot** 列完全一致（含 `home-overview.png`）。

2. **校验截图**
   ```powershell
   python "C:\Users\win10\.cursor\skills\manual-playwright-pdf\scripts\manifest_utils.py" verify-screenshots `
     --manifest "d:\Generation Tool\docs\full_manual_assets\manifest.json" `
     --screenshot-dir "d:\Generation Tool\docs\full_manual_assets\screenshots"
   ```

3. **重新渲染 HTML（不再允许缺图）**
   ```powershell
   python "C:\Users\win10\.cursor\skills\manual-playwright-pdf\scripts\manifest_utils.py" render-html `
     --manifest "d:\Generation Tool\docs\full_manual_assets\manifest.json" `
     --output "d:\Generation Tool\docs\full_manual_assets\manual_full.html" `
     --screenshot-dir "d:\Generation Tool\docs\full_manual_assets\screenshots"
   ```
   此时不应再出现占位图。

4. **导出 PDF**
   - 在 `docs\full_manual_assets` 下启动本地服务：
     ```powershell
     python -m http.server 39006 -d "d:\Generation Tool\docs\full_manual_assets"
     ```
   - 浏览器打开：`http://127.0.0.1:39006/manual_full.html`
   - 使用浏览器「打印」→「另存为 PDF」，选择 A4 纵向。
   - 建议导出两个文件名：
     - 中文交付名：`万能生成器使用说明书.pdf`
     - ASCII 备选名：`manual_full.pdf`

## 修改说明书内容

编辑 `manifest.json` 即可：

- `project_title` / `manual_title` / `intro`：封面与简介
- `toc`：目录项与页码（需与正文页数一致）
- `items`：各功能页的 category、title、url、screenshot、description、steps

修改后重新执行上述 **渲染 HTML** 步骤即可更新 `manual_full.html`。

## 页数约定

- 总页数 = 3 + 功能项数量（封面 + 目录 + 简介 + 每功能一页）。
- 当前为 12 个功能项，共 15 页。
