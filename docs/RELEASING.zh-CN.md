# 发布与版本管理

这份指南面向维护者，覆盖 GitHub 仓库的一次性配置、版本号检查清单、本地打包、
基于标签的自动发布、校验和以及可选的代码签名。面向用户的安装说明仍放在各语言
README 中。

## 1. GitHub 一次性配置

1. 公开仓库地址为 `278690600-svg/CitrusTerm-Island-`。
2. 如果 fork 或重命名仓库，请同步修改：
   - `package.json` 中的 `homepage`（`.deb` 元数据也会用到）。
   - `build.linux.maintainer`（如果维护者邮箱不同）。
   - `desktopName` 必须保持为 `dynamic-island`。
3. 推送项目：

   ```bash
   git init -b main
   git add .
   git commit -m "Initial public release"
   git remote add origin https://github.com/278690600-svg/CitrusTerm-Island-.git
   git push -u origin main
   ```

4. 在仓库设置中完成以下配置：
   - **About**：填写简介和 topics，例如 `electron`、`desktop-widget`、
     `citrusterm-island`、`dynamic-island`、`windows`、`linux`、`macos`、
     `media`、`lyrics`。
   - **License**：GitHub 会从 `LICENSE` 自动识别 Apache-2.0；如果没有识别，
     手动选择 Apache-2.0，并保留 `NOTICE`。
   - **Issues**：`.github/ISSUE_TEMPLATE/` 中的模板会自动启用；
     `config.yml` 已关闭空白 Issue。
   - **Community profile**：在仓库资料页填写公开联系邮箱或联系链接。
     `CODE_OF_CONDUCT.md` 会引导举报者使用该联系方式。
   - **Security**：进入 **Settings → Security → Advisories**，开启私密漏洞报告。
     `SECURITY.md` 已经引导报告者使用该入口。
   - **Actions**：进入 **Settings → Actions → General → Workflow permissions**，
     允许读写权限。发布工作流需要 `contents: write` 才能创建 Release。
   - 可选：保护 `main` 分支，并要求 **CI** 工作流通过后才能合并。

5. 不需要额外的 CLA。`CONTRIBUTING.md` 已声明贡献按 Apache-2.0 授权。

## 2. 版本号检查清单

以发布 `1.3.1` 为例：

- [ ] 运行 `npm version 1.3.1 --no-git-tag-version`，同步更新
      `package.json` 与 `package-lock.json`。
- [ ] 更新 `src/mock.js` 中浏览器预览显示的版本号。
- [ ] 更新 `README.md`、`README.zh-CN.md`、`README.zh-TW.md`、
      `README.ja.md` 里的安装包文件名。
- [ ] 在 `CHANGELOG.md` 增加带日期的版本段落。
- [ ] 更新 `SECURITY.md` 的支持版本表。
- [ ] 更新 `.github/ISSUE_TEMPLATE/bug_report.yml` 的版本占位符。
- [ ] 基于上一版创建 `docs/release-notes-v1.3.1.md`。
      GitHub 发布任务会读取这个固定路径。
- [ ] 可选：创建 `docs/release-notes-v1.3.1.zh-CN.md`，作为中文发布说明。
- [ ] 运行 `npm run check`。如果 UI 有变化，再运行 `npm run preview:all`
      并提交新的预览图。
- [ ] 提交版本号变更后再打标签。

Git 标签必须与 `package.json` 版本一致。`v1.3.0` 标签会生成
`*-1.3.0-*` 格式的安装包。

## 3. 本地打包（建议先做冒烟测试）

| 平台 | 命令 | 产物 |
| --- | --- | --- |
| Windows | `npm run dist:win` | `CitrusTermIsland-Setup-1.3.0-x64.exe` |
| Linux 或 WSL | `npm run dist:linux` | `.AppImage`、`.deb` |
| macOS | `npm run dist:mac` | x64 与 arm64 的 `.dmg`、`.zip` |

只生成未打包目录可以运行 `npm run pack`。发布前建议每个平台至少安装并启动一次。

注意：

- macOS 安装包必须在 macOS 上构建，Windows 或 Linux 无法可靠交叉构建。
- `package.json` 中的 `"identity": null` 表示 macOS 默认不签名。
- Windows 上重新打包前，先关闭正在运行的 `dist/win-unpacked` 应用，否则
  electron-builder 可能报 `EPERM: operation not permitted`。
- Windows 便携版、开发模式，以及全新安装的 macOS / Linux 会显示首次启动语言
  对话框；Windows 安装程序使用自己的语言选择页。

## 4. 用 GitHub Actions 自动发布

提交版本号变更后，推送 `main` 和附注标签：

```bash
git add .
git commit -m "Release 1.3.0"
git push origin main
git tag -a v1.3.0 -m "灵动岛 1.3.0"
git push origin v1.3.0
```

**Release** 工作流会：

1. 在 `windows-latest`、`ubuntu-latest`、`macos-latest` 上并行构建。
2. 在每个平台运行 `npm run check`。
3. 构建对应平台的安装包。
4. 生成 `SHA256SUMS-Windows.txt`、`SHA256SUMS-Linux.txt`、
   `SHA256SUMS-macOS.txt`。
5. 在发布任务中下载全部产物。
6. 检查 `docs/release-notes-${tag}.md` 是否存在，用它作为 Release 正文，
   并附上所有安装包和校验和文件。
7. 使用 `gh release edit` 再次写入 Release 标题和版本说明；即使同一标签下
   已经手动创建过 Release，也会被统一为正式内容。

`v1.3.0` 预计包含：

- `CitrusTermIsland-Setup-1.3.0-x64.exe`
- `CitrusTermIsland-1.3.0-linux-x86_64.AppImage`
- `CitrusTermIsland-1.3.0-linux-amd64.deb`
- `CitrusTermIsland-1.3.0-mac-x64.dmg`
- `CitrusTermIsland-1.3.0-mac-arm64.dmg`
- `CitrusTermIsland-1.3.0-mac-x64.zip`
- `CitrusTermIsland-1.3.0-mac-arm64.zip`
- `SHA256SUMS-Windows.txt`
- `SHA256SUMS-Linux.txt`
- `SHA256SUMS-macOS.txt`

发布后检查 Release 页面，每个平台至少下载一个安装包，并与校验和文件比对。

如果标签推送后工作流失败，可以修复问题后在
**Actions → Release → Run workflow** 重新运行，或重新创建标签：

```bash
git tag -d v1.3.0
git push origin :refs/tags/v1.3.0
git tag -a v1.3.0 -m "灵动岛 1.3.0"
git push origin v1.3.0
```

## 5. 手动发布备用方案

在对应平台完成打包后，用 GitHub CLI 创建 Release 并上传文件。GitHub CLI 是
可选的；也可以直接在浏览器中从 Release 页面上传这些文件。`dist:*` 脚本已传入
`--publish never`，只有发布工作流中的 `Publish GitHub release` 任务会上传附件。

```bash
gh release create v1.3.0 \
  --title "灵动岛 1.3.0" \
  --notes-file docs/release-notes-v1.3.0.md \
  dist/CitrusTermIsland-Setup-1.3.0-x64.exe \
  dist/CitrusTermIsland-1.3.0-linux-x86_64.AppImage \
  dist/CitrusTermIsland-1.3.0-linux-amd64.deb
```

macOS 产物和校验和文件从 macOS 构建机补充上传。

本地生成校验和：

```powershell
# Windows PowerShell
Get-ChildItem dist -File |
  Where-Object { $_.Extension -in '.exe', '.AppImage', '.deb', '.dmg', '.zip' } |
  ForEach-Object {
    "$((Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower())  $($_.Name)"
  }
```

```bash
# Linux 与 macOS
cd dist
shasum -a 256 *.AppImage *.deb *.dmg *.zip > SHA256SUMS.txt
```

## 6. 可选的代码签名

- **Windows**：运行 `npm run dist:win` 时提供 `CSC_LINK` 与
  `CSC_KEY_PASSWORD`。有证书时 electron-builder 会自动签名可执行文件和安装包。
  SmartScreen 信誉需要时间积累。
- **macOS**：从 `package.json` 删除 `"identity": null`，安装 Developer ID
  Application 证书，并提供 electron-builder 支持的签名与公证凭据
  （`CSC_LINK`、`CSC_KEY_PASSWORD`、`APPLE_ID`、
  `APPLE_APP_SPECIFIC_PASSWORD`、`APPLE_TEAM_ID`）。必须在 Mac 上测试签名后的
  DMG 和首次打开流程。
- **Linux**：AppImage 与 `.deb` 不做代码签名，发布校验和文件供用户核对。

如果没有配置签名密钥，发布工作流仍会生成版本说明中描述的未签名安装包。

## 7. 版本说明

`docs/release-notes-v1.3.0.md` 是完整示例。每次发布时：

1. 复制为 `docs/release-notes-v<版本>.md`。
2. 更新版本号、亮点、下载表格、校验和说明和已知限制。
3. 保留在仓库中；发布工作流会按标签名读取它。
4. 如果需要中文发布说明，编辑中文副本，并在 GitHub 上手动替换 Release 正文。

版本说明应始终包含：

- 本次更新内容，以及哪些用户应该升级。
- Windows、Linux、macOS 的准确文件名。
- 安装步骤和首次启动提示。
- 数据目录和升级兼容性。
- 已知限制，包括安装包未签名。
- 校验和验证方法及完整更新日志入口。

## 8. 发布后检查清单

- [ ] 下载并安装 Windows、Linux、macOS 产物。
- [ ] 确认安装语言页/首次启动对话框，并在设置中切换语言。
- [ ] 确认便签、待办、剪贴板、设置能在升级后保留。
- [ ] 确认用户数据目录仍名为 `灵动岛`。
- [ ] 校验所有 SHA-256。
- [ ] 确认 Release 页面显示自定义说明和全部附件。
- [ ] 发布公告，并链接到 `../../releases/latest`。

## 9. 常见问题

| 现象 | 处理 |
| --- | --- |
| Windows 报 `EPERM: operation not permitted, unlink ...` | 关闭 `dist/win-unpacked` 中正在运行的应用后重新打包。 |
| Electron 下载很慢 | 在 `npm ci` 前设置 `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/`。 |
| macOS 提示应用已损坏或被阻止 | 未签名版本首次打开需右键 → **打开**。 |
| AppImage 无法启动 | 安装 FUSE，或使用 `--appimage-extract-and-run` 运行。 |
| Linux 媒体或音量信息为空 | 安装 `playerctl` 和 `pulseaudio-utils` 或 `pipewire-pulse`。 |
| Linux 全屏自动隐藏无效 | 需要 X11 与 `x11-utils`；Wayland 下已禁用。 |
| 发布任务找不到版本说明 | 标签必须是 `v1.3.0`，文件必须是 `docs/release-notes-v1.3.0.md`。 |
| 发布任务无法创建 Release | 在仓库设置中为 GitHub Actions 开启读写权限。 |
