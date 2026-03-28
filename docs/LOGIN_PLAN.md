# 网页端同步登录功能集成计划

## 1. 架构调整与服务层实现
### 1.1 依赖引入
- 使用 `crypto-js` 或原生 `SubtleCrypto` 实现 HMAC-SHA256 签名。
- 使用 `axios` 处理 HTTP 请求（如尚未安装则安装）。
- 使用 `uuid` 生成 nonce。

### 1.2 创建 `src/services/loginService.ts`
- **常量定义**：`SECRET_KEY` (HMAC 密钥), `API_BASE_URL` (接口基础地址)。
- **核心函数**：
    - `generateSignedNonce()`: 生成包含 nonce、timestamp、signature 的对象。
    - `encodeSignedNonce(signedNonce)`: Base64 编码 nonce。
    - `getWebLoginUrl()`: 获取登录地址。
    - `pollToken(encodedNonce, onStatusChange)`: 轮询获取 Token，支持手动取消。
    - `checkLogin(token)`: 验证 Token 有效性。
    - `getUserInfo(token)`: 获取用户信息（头像、昵称）。
    - `logout(token)`: 退出登录。

## 2. Electron 通信与环境适配
### 2.1 外部浏览器唤起
- 在 `electron/main.cjs` 中添加 `shell.openExternal` 处理逻辑。
- 在 `electron/preload.cjs` (如存在) 或通过 `window.electronAPI` 暴露接口。

### 2.2 持久化存储
- 使用 `localStorage` 存储 Token 和用户信息。

## 3. UI/UX 实现
### 3.1 顶部导航栏 (Header)
- 在 `src/App.tsx` 的 Header 右侧添加 `LoginButton` 组件。
- **未登录状态**：显示“登录”按钮。
- **登录中状态**：显示“正在登录...”并提供取消按钮（或在弹窗中显示）。
- **已登录状态**：显示用户头像，点击展开 Popover，显示昵称、退出按钮。

### 3.2 登录轮询对话框
- 使用 Ant Design 的 `Modal` 或 `Spin` 遮罩显示轮询进度。
- 提供明确的“取消登录”按钮以停止轮询。

## 4. 实施清单
1. 安装必要依赖：`npm install crypto-js axios uuid`
2. 实现 `loginService.ts` 核心逻辑
3. 在 `App.tsx` 中集成登录状态管理 (Context 或 State)
4. 创建 `LoginButton` 交互组件
5. 实现退出登录逻辑
6. 编写并运行测试用例

## 5. 最终动作
- 重启软件端并验证完整登录流程。
