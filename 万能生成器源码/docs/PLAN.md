# 品牌更新计划 - 鲲穹生成工具 -> 生成工具

## 1. 资源处理
- 将根目录下的 `生成工具.png` 移动并重命名为 `public/logo.png`。
- 更新项目中的图标引用，优先使用新的 `logo.png`。

## 2. 软件名称修改
- **package.json**:
    - `description`: 修改为 "生成工具 - 极致简约、纯净安全的开发者必备工具集"
    - `productName`: 修改为 "生成工具"
    - `shortcutName`: 修改为 "生成工具"
- **index.html**:
    - `<title>`: 修改为 "生成工具"
    - `<link rel="icon">`: 修改为 `/logo.png`
- **src/App.tsx**:
    - 修改侧边栏 Logo 文字：`<div>鲲穹生成</div><div>工具</div>` -> `<div>生成工具</div>`
    - 修改 Logo 图片导入路径为新 Logo。
- **src/views/HomeView.tsx**:
    - 修改主页标题：`鲲穹生成工具` -> `生成工具`

## 3. 运行配置更新
- **electron/main.cjs**:
    - 修改窗口图标路径：`kq-55_256x256.ico` -> `logo.png`

## 实施检查清单
1. [ ] 移动并重命名 Logo 文件：`生成工具.png` -> `public/logo.png`
2. [ ] 修改 `package.json` 中的名称和图标配置
3. [ ] 修改 `index.html` 中的标题和 favicon
4. [ ] 修改 `src/App.tsx` 中的 Logo 文字和导入
5. [ ] 修改 `src/views/HomeView.tsx` 中的主页标题
6. [ ] 修改 `electron/main.cjs` 中的窗口图标路径
7. [ ] 删除旧的图标文件（如果不再需要）
8. [ ] 验证修改结果
