# 灵动岛 · 桌面悬浮窗

一个常驻屏幕顶部的小工具：把媒体播放、同步歌词、系统状态、便签待办、剪贴板、应用启动、专注计时和个性化设置，收进一个无边框的小胶囊里。支持 **Windows、Linux 和 macOS**。

全部使用 **Electron + 原生 HTML / CSS / JavaScript** 实现，不依赖任何 UI 框架，也没有遥测。

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md)

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
![Platform: Windows / Linux / macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-0078D4)

![功能总览](assets/preview-overview.zh-CN.png)

*正在播放 · 歌词 · 系统状态 · 便签 · 专注 · 设置*

## 下载与安装

请从 [Releases](../../releases/latest) 获取最新安装包。

| 平台 | 安装包 | 说明 |
| --- | --- | --- |
| Windows 10/11 | `CitrusTermIsland-Setup-1.4.0-x64.exe` | 安装程序会显示语言选择页：English、简体中文、繁體中文、日本語。全新安装时，所选语言会成为应用语言。 |
| Linux x64 | `CitrusTermIsland-1.4.0-linux-x86_64.AppImage` | 免安装；赋予可执行权限后直接运行。 |
| Debian / Ubuntu | `CitrusTermIsland-1.4.0-linux-amd64.deb` | 用系统包管理器安装。 |
| macOS Intel | `CitrusTermIsland-1.4.0-mac-x64.dmg` | 将应用拖入「应用程序」文件夹。 |
| macOS Apple 芯片 | `CitrusTermIsland-1.4.0-mac-arm64.dmg` | 将应用拖入「应用程序」文件夹。 |

目前安装包 **未签名**。Windows SmartScreen 可能要求确认发布者；macOS 首次打开可能需要在右键菜单中选择 **打开**。后续可以为正式版本配置签名，无需改动应用代码。

每个版本还会附带 SHA-256 校验和文件，方便核对下载内容。

macOS 和 Linux 的全新安装会在首次启动时询问界面语言；之后可随时在 **设置 → 语言** 中修改。

## 功能

### 媒体与歌词

- 从各平台的原生媒体服务读取歌曲、歌手、专辑、封面、播放进度和播放状态：
  - Windows：**系统媒体传输控件（SMTC）**。
  - Linux：**MPRIS，通过 `playerctl`**。
  - macOS：**AppleScript 控制 Spotify 或 Apple Music**。
- 支持播放 / 暂停、上一首、下一首；播放器支持时可通过进度条跳转。
- 系统音量滑杆、静音按钮；鼠标悬停在胶囊上时可用滚轮调节音量。
- 歌词自动匹配 **QQ 音乐 / LRCLIB**，逐行高亮并跟随播放进度滚动；点击任意歌词行可跳转播放位置。
- 切歌时自动弹出短暂的预览胶囊，显示新曲目和封面。
- 主题色可跟随封面自动取色，也可以固定为青、紫、绿、琥珀、玫红。

### 效率工具

- **便签**：新建、编辑、删除，输入后自动保存；`Ctrl + S` 立即保存。
- **待办**：添加、勾选完成、清除已完成项，未完成数量实时统计。
- **剪贴板**：自动记录最近 30 条文本，点击条目即可复制，支持单条删除和清空历史。
- **应用启动**：搜索已安装应用（Windows 开始菜单 / Linux `.desktop` / macOS `/Applications`），回车直接打开。
- **专注计时**：25 / 15 / 45 分钟专注或 5 分钟休息；运行时顶部胶囊直接显示剩余时间，结束发送系统通知，状态可跨重启恢复。

### 系统与桌面体验

- CPU、内存、系统盘、GPU、网络速率、电池、天气、运行时长和主机名；平台不提供某项数据时自动降级。
- 全屏游戏或视频时自动隐藏（Windows，以及 Linux X11），退出全屏后自动回来。
- 空闲 / 悬停 / 切歌预览 / 展开四种形态；展开后可在九个页面间切换。
- 顶部握把可拖动窗口，位置会自动记忆；设置或托盘菜单可一键重新居中。
- 面板右上角提供 **缩小**（回到顶部胶囊）和 **关闭**（保存后退出）按钮。
- 鼠标不在岛上时窗口完全“穿透”，不阻挡下方操作；点击岛体或输入框时自动恢复交互。
- 托盘菜单：显示 / 隐藏、便签、重新居中、打开数据文件夹、开机自启、退出。
- 全局快捷键：`Alt + Shift + D` 显示 / 隐藏，`Alt + Shift + N` 直接打开便签。

### 豆包语音（Windows，实验性）

豆包桌面客户端运行时，长按顶部胶囊约 1 秒（可在设置中调整）即可唤起豆包语音输入。灵动岛会重放你在 **设置 → 豆包语音** 中录制的快捷键，因此不绑定某个豆包版本。

- 先在豆包中确认语音快捷键，再点击快捷键按钮并按下同一组合键。`Alt + Shift + D` 和 `Alt + Shift + N` 为灵动岛保留。
- 默认使用 **按一下**，适合“按一下开始、再按一下结束”的豆包语音快捷键；若豆包只在按住快捷键时收音，改为 **按住说话**。
- 若豆包只在处于前台时响应快捷键，开启 **先切换到豆包**。
- **测试** 会直接发送一次快捷键，无需长按胶囊。
- 若豆包以管理员身份运行，而灵动岛不是，Windows 可能拦截模拟按键；请让两者使用相同权限运行。

## 多语言

应用内置四种界面语言：

- 简体中文
- 繁體中文
- English
- 日本語

默认跟随系统显示语言，不支持的系统语言会自动回退到 English。可在 **设置 → 语言** 中随时切换，界面立即生效，无需重启。日期、相对时间、运行时长、托盘菜单、系统通知和天气描述也会一起切换。

Windows 安装程序同样提供这四种语言；全新安装会把安装时选择的语言写入应用设置，升级时不会覆盖已有选择。macOS 和 Linux 首次启动时会弹出语言选择对话框。

翻译文案集中在 [`src/i18n.js`](src/i18n.js)。添加新语言的步骤见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 平台支持

| 功能 | Windows | Linux | macOS |
| --- | --- | --- | --- |
| 媒体与歌词 | SMTC | MPRIS（`playerctl`） | AppleScript（Spotify / Apple Music） |
| 封面 | SMTC | MPRIS 封面地址 | 不提供 |
| 音量 | SMTC | `pactl`，回退 `amixer` | `osascript` |
| 电池 | PowerShell | `/sys/class/power_supply` | `pmset` |
| 网络速率 | PowerShell | `/proc/net/dev` | `netstat` |
| GPU 占用 | PowerShell | `nvidia-smi` 或 sysfs | 不可用 |
| 全屏自动隐藏 | 支持 | 仅 X11 | 不可用 |
| 应用搜索 | 开始菜单 `.lnk` | `.desktop` 文件 | `.app` 应用包 |
| 开机自启 | 注册表 | XDG autostart | 登录项 |
| 豆包语音唤醒（实验性） | 支持 | 不可用 | 不可用 |

Linux 安装包依赖常见的桌面组件：媒体集成需要安装 `playerctl`，音量调节需要 `pulseaudio-utils` 或 `pipewire-pulse`。全屏检测使用 `x11-utils` 中的 `xprop` 和 `xwininfo`，在 Wayland 下不可用。

macOS 首次读取媒体信息时，系统会请求控制 Spotify 或「音乐」的自动化权限。应用只使用标准 AppleScript 接口，不涉及私有 API。

## 快速开始

开发需要 Node.js 22 或更高版本。

```bash
npm ci
npm start        # 正常启动
npm run dev      # 开发模式：开发者工具、托盘追加调试项
```

在 Windows 上也可以直接双击 **`启动灵动岛.vbs`**，无控制台窗口启动。国内网络下载 Electron 较慢时，可先设置镜像：

```bat
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
npm ci
```

## 构建安装包

```bash
npm run check       # 语法、翻译、打包资源与仓库检查
npm run dist:win    # Windows NSIS 安装包（x64）
npm run dist:linux  # Linux AppImage 与 .deb（x64）
npm run dist:mac    # macOS DMG 与 ZIP（Intel + Apple 芯片）
```

产物写入 `dist/`。请在对应平台上构建：

- Windows 安装包在 Windows 上构建。
- Linux 安装包在 Linux（或 WSL）上构建。
- macOS 安装包在 macOS 上构建。

**Release** GitHub Actions 工作流会并行运行三个平台的构建任务，推送 `v*` 标签时自动把产物附加到 GitHub Release；**CI** 工作流会在 Windows、Linux 和 macOS 上运行 `npm run check`。

完整的 GitHub 仓库配置、版本号、打标签、校验和与签名流程见 [docs/RELEASING.zh-CN.md](docs/RELEASING.zh-CN.md)。

请保留 `productName` 为 `灵动岛`，这样用户数据目录名称不变，原有便签、待办和剪贴板可以继续加载。

## 使用说明

| 操作 | 效果 |
| --- | --- |
| 鼠标移到胶囊上 | 展开为悬停态，显示当前曲目 |
| 单击胶囊 | 打开完整面板（默认媒体页） |
| 点击顶部页面图标 | 切换正在播放 / 歌词 / 系统 / 便签 / 待办 / 剪贴板 / 应用 / 专注 / 设置 |
| 拖动顶部握把 | 移动灵动岛，松开后记住位置 |
| 点击右上角 `—` | 缩小回顶部胶囊 |
| 点击右上角 `×` | 保存未提交的编辑并退出 |
| 鼠标离开面板 | 媒体类页面约 3.4 秒后收起，工具类页面约 6 秒后收起 |
| 在胶囊上滚动滚轮 | 调节系统音量（可在设置中关闭） |
| 托盘图标单击 | 显示 / 隐藏灵动岛 |
| 托盘菜单 → 开机自动启动 | 下次登录系统时自动运行 |

## 页面一览

| 页面 | 内容 |
| --- | --- |
| 正在播放 | 封面、曲目信息、进度、播放控制、系统音量、歌词预览 |
| 歌词 | 在线匹配歌词，逐行高亮，点击跳转 |
| 系统 | CPU / 内存 / 磁盘 / GPU / 网络 / 电池 / 天气 / 主机信息 |
| 便签 | 多便签管理、自动保存、删除 |
| 待办 | 添加、完成、清除已完成 |
| 剪贴板 | 最近 30 条文本历史、复制、删除、清空 |
| 应用 | 搜索已安装应用并启动 |
| 专注 | 番茄钟、专注时长切换、重置、通知 |
| 设置 | 自启、全屏隐藏、滚轮音量、模块开关、语言、主题色、窗口工具 |

## 媒体与歌词兼容性

**Windows**

媒体信息来自 **Windows 系统媒体传输控件（SMTC）**，以下应用通常开箱即用：

- QQ 音乐、网易云音乐、酷狗 / 酷我、Spotify、foobar2000
- 系统「媒体播放器」、Edge / Chrome / Firefox 中的网页播放器

**Linux**

需要安装 `playerctl`。任何支持 MPRIS 的播放器都可以工作，例如 Spotify、VLC、带 MPRIS 的 mpv、Rhythmbox 以及大多数浏览器播放器。

**macOS**

通过 AppleScript 支持 Spotify 和「音乐」。首次查询可能会出现自动化权限提示。

小提示：

- 播放器需要向系统暴露媒体控制信息；若列表为空，先在播放器里播放一次。
- 封面由播放器提供，部分播放器不提供封面时会显示占位图标。
- 进度跳转依赖播放器实现，QQ 音乐等可能不支持 SMTC 定位，界面会自动回到真实进度。
- 歌词优先从 QQ 音乐匹配，未命中时尝试 LRCLIB；在线歌词库可能缺少小众歌曲或匹配到同名版本。
- 天气数据来自 [wttr.in](https://wttr.in/)。

## 数据与网络

- 便签、待办和剪贴板历史保存在应用数据目录的 `data.json`。
- 设置保存在同一目录的 `settings.json`；专注计时保存在渲染进程的 `localStorage`。
- 所有数据仅保存在本机，没有账号、云同步或遥测。
- 联网请求仅用于歌词（QQ 音乐 / LRCLIB）和天气（wttr.in）。
- 剪贴板默认只记录文本，最多保留 30 条，可在设置中关闭。

数据目录：

| 平台 | 目录 |
| --- | --- |
| Windows | `%APPDATA%\灵动岛\` |
| Linux | `~/.config/灵动岛/` |
| macOS | `~/Library/Application Support/灵动岛/` |

从 1.1 / 1.2 升级到 1.3 会保留原有数据。Windows 安装程序只在 `settings.json` 不存在时写入初始语言设置。

## 目录结构

```text
dynamic-island/
├─ main.js                 Electron 主进程：窗口、托盘、IPC、存储、原生桥接
├─ preload.js              安全的渲染进程桥接（window.islandAPI）
├─ src/
│  ├─ index.html           九个页面的结构与 SVG 图标
│  ├─ styles.css           全部样式、动画与响应式布局
│  ├─ i18n.js              简中 / 繁中 / 英文 / 日文共享词典
│  ├─ app.js               状态机、媒体 / 系统渲染、页面交互
│  ├─ platform.js          Linux / macOS 媒体、电池、音量、应用与统计
│  └─ mock.js              浏览器预览用模拟 API 与示例数据
├─ scripts/
│  ├─ smtc-host.ps1        Windows PowerShell 宿主：SMTC、电池、网络、GPU、全屏、音量
│  ├─ preview.js           生成多语言 README 总览图
│  ├─ check.js             语法、翻译、打包与仓库检查
│  └─ make-icon.ps1        生成托盘 / 应用 / 安装包图标
├─ build/
│  ├─ icon.png             安装包与应用图标
│  └─ installer.nsh        NSIS 语言写入与安装定制
├─ assets/                 图标与预览图
├─ docs/                   发布指南与可直接使用的版本说明
├─ .github/workflows/      CI 检查与多平台发布构建
├─ 启动灵动岛.vbs          无窗口启动器（Windows）
├─ LICENSE                 Apache License 2.0
└─ NOTICE                  第三方归属说明
```

## 开发

```bash
npm run check        # 语法 + 翻译 + 打包资源检查
npm run preview      # 重新生成英文预览图和总览图
npm run preview:all  # 重新生成四种语言的总览图
npm run pack         # 生成当前平台的未打包应用
```

项目刻意没有构建步骤，`main.js` 直接加载 `src/index.html`。`scripts/*.ps1` 必须保持纯 ASCII：PowerShell 宿主以固定编码启动，中文会破坏部分系统上的解析。

## 打包说明

- Windows 安装包使用 NSIS，并显示语言选择页；`build/installer.nsh` 仅在 `settings.json` 不存在时写入所选语言。
- Linux `.deb` 使用 `package.json` 中的 `homepage`、`maintainer` 和 `desktopName` 字段；如果仓库地址不同，请修改 `homepage`。
- macOS 默认不签名（`identity: null`）。正式发布前可配置签名与公证密钥，避免首次打开时的警告。
- `asar` 处于关闭状态，方便直接读取 PowerShell SMTC 宿主和图标。

## 开源协议

本项目使用 **Apache License 2.0**。它允许商业使用、修改和再分发，同时包含明确的专利授权，并要求保留版权与归属声明，是兼顾开放与保障的主流协议。

详见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)。NOTICE 中列出了第三方组件与服务。

## 参与贡献

欢迎提交 Issue 和 Pull Request。请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。安全问题请按 [SECURITY.md](SECURITY.md) 私下报告。

## 致谢

- [Electron](https://www.electronjs.org/) 与 [Node.js](https://nodejs.org/)
- Windows 系统媒体传输控件（SMTC）
- MPRIS 与 [playerctl](https://github.com/altdesktop/playerctl)
- [QQ 音乐](https://y.qq.com/) 与 [LRCLIB](https://lrclib.net/) 提供歌词搜索
- [wttr.in](https://wttr.in/) 提供天气
- 每一位反馈问题和贡献翻译的朋友
