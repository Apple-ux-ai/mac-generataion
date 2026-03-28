# 手动签名流程说明

由于使用了分步打包策略，请按照以下顺序操作：

## 第一步：生成待签名文件 (Step 1)

1. 运行 `pack-step1-unpack.bat`。
2. 脚本会自动构建前端代码并生成免安装文件夹。
3. 输出目录位于：`release_unpacked\win-unpacked`。

## 第二步：手动签名 (Manual Signing)

在此阶段，请使用你的签名工具（如 SignTool、SSL 证书工具等）对以下目录中的文件进行签名：

**目标目录**: `release_unpacked\win-unpacked`

**建议签名的文件**:
- `万能生成器.exe` (主程序)
- `*.dll` (如有需要)
- `resources\elevate.exe` (如果使用了提权工具)

> **注意**: 请勿修改文件名或移动文件位置，否则后续打包会失败。

## 第三步：生成安装包 (Step 2)

1. 确认签名已完成。
2. 运行 `pack-step2-installer.bat`。
3. 脚本会读取你刚刚签过名的文件夹，直接将其打包为 `Setup.exe`。
4. 最终安装包位于：`release_signed_installer`。

---

**故障排查**:
- 如果 Step 2 报错找不到文件，请检查 `release_unpacked\win-unpacked` 是否存在。
- 如果安装包运行异常，请检查签名过程是否破坏了文件完整性。
