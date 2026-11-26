# 万能生成器

万能生成器是一个面向开发、测试和日常办公场景的桌面工具箱，把常用的随机数据、标识符、编码和目录工具集中在一个应用中。

## 工具模块

- 生成随机密码、GUID、UUID、MAC 地址、IP 地址和随机数。
- 生成多种格式的一维条码。
- 生成普通姓名与古风姓名。
- 创建或解析 CSR 证书签名请求。
- 读取本地文件夹并生成可复制或导出的目录树。

界面支持简体中文、繁体中文、英语及多种语言。涉及私钥的 CSR 操作应妥善保管生成的密钥文件。

## 技术栈与开发

项目使用 Electron、React、TypeScript 和 Vite。运行 `npm install` 安装依赖，`npm run dev` 启动开发环境；`npm run build` 构建应用，`npm run pack` 与 `npm run pack:mac` 用于 Windows 和 macOS 打包。
