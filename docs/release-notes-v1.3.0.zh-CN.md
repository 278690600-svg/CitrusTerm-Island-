# 灵动岛 1.3.0

灵动岛 1.3.0 是首个同时支持 **Windows、Linux 和 macOS** 的版本。媒体控制、
歌词、系统状态、便签、待办、剪贴板、应用搜索、专注计时和设置全部保留，并新增了
Linux 与 macOS 的原生集成。

## 更新亮点

- **英文名称**：英文界面名称更新为 **CitrusTerm Island**，中文、繁體中文和
  日文名称保持不变。
- **三平台支持**：Windows 安装包、Linux AppImage 与 `.deb`、macOS Intel 与
  Apple 芯片的 DMG / ZIP。
- **四种界面语言**：简体中文、繁體中文、English、日本語。默认跟随系统语言，
  不支持的系统语言回退到英文。
- **安装时选择语言**：Windows 安装程序提供同样的四种语言；全新安装的
  macOS / Linux、Windows 便携版和开发模式会在首次启动时询问语言。
- **Linux 集成**：通过 `playerctl` 读取 MPRIS 媒体，使用 PulseAudio / PipeWire
  控制音量，读取 `/proc` 与 `/sys` 系统数据，支持 XDG 开机自启、
  `.desktop` 应用搜索和 X11 全屏检测。
- **macOS 集成**：通过 AppleScript 控制 Spotify 和 Apple Music，使用
  `osascript` 调节音量、`pmset` 读取电池、`netstat` 统计网络、登录项开机自启，
  并搜索 `/Applications` 中的应用。
- **安全升级**：原有便签、待办、剪贴板历史和设置都会保留。Windows 安装程序
  只在不存在 `settings.json` 时写入初始语言。

## 下载

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows 10/11 x64 | `CitrusTermIsland-Setup-1.3.0-x64.exe` | NSIS 安装包，带语言选择页。 |
| Linux x64 | `CitrusTermIsland-1.3.0-linux-x86_64.AppImage` | 便携版，添加执行权限后运行。 |
| Debian / Ubuntu x64 | `CitrusTermIsland-1.3.0-linux-amd64.deb` | 使用 `apt` 安装。 |
| macOS Intel | `CitrusTermIsland-1.3.0-mac-x64.dmg` | 拖入「应用程序」文件夹。 |
| macOS Apple 芯片 | `CitrusTermIsland-1.3.0-mac-arm64.dmg` | 拖入「应用程序」文件夹。 |
| macOS Intel | `CitrusTermIsland-1.3.0-mac-x64.zip` | 便携应用包。 |
| macOS Apple 芯片 | `CitrusTermIsland-1.3.0-mac-arm64.zip` | 便携应用包。 |

安装包目前 **未签名**。Windows SmartScreen 可能要求确认发布者；macOS 首次
打开可能需要右键 → **打开**。后续可以在不改动应用代码的情况下配置签名。

## 安装

### Windows

1. 运行 `CitrusTermIsland-Setup-1.3.0-x64.exe`。
2. 在安装语言页选择 English、简体中文、繁體中文或日本語。
3. 完成安装并启动应用。全新安装时，安装程序的选择会成为应用语言。

### Linux

AppImage：

```bash
chmod +x CitrusTermIsland-1.3.0-linux-x86_64.AppImage
./CitrusTermIsland-1.3.0-linux-x86_64.AppImage
```

Debian / Ubuntu：

```bash
sudo apt install ./CitrusTermIsland-1.3.0-linux-amd64.deb
```

媒体控制需要安装 `playerctl`；音量控制需要 `pulseaudio-utils` 或
`pipewire-pulse`。全屏检测依赖 `x11-utils` 中的 `xprop` 与 `xwininfo`，
Wayland 下不可用。

### macOS

1. 打开 DMG，将 **灵动岛** 拖入 **应用程序**。
2. 首次读取媒体时，允许系统授予 Spotify 或 Apple Music 的自动化权限。
3. 全新安装首次启动时，选择界面语言。

## 系统要求

- Windows 10 1809 或更高版本。
- 现代 Linux 桌面（推荐 X11；Wayland 可用，但全屏检测不可用）。
- macOS 12 或更高版本。
- Linux 媒体功能需要 `playerctl`；音量功能需要 PulseAudio 或 PipeWire 工具。

## 升级与数据

从 1.1 / 1.2 升级会保留原有数据：

| 平台 | 数据目录 |
| --- | --- |
| Windows | `%APPDATA%\灵动岛\` |
| Linux | `~/.config/灵动岛/` |
| macOS | `~/Library/Application Support/灵动岛/` |

Windows 安装程序只在 `settings.json` 不存在时创建它，因此已有的语言选择和其他
用户数据不会被覆盖。

## 已知限制

- 当前安装包未签名，尚未配置签名与公证。
- macOS 不支持自动全屏检测，也无法读取 GPU 使用率。
- Linux 全屏检测仅支持 X11，Wayland 下已禁用。
- Linux 的媒体、音量和全屏功能需要安装上文列出的可选桌面工具。
- 封面由播放器提供，部分播放器可能不提供封面。
- 天气和歌词依赖第三方服务（wttr.in、QQ 音乐、LRCLIB）。

## 校验和

每个平台的构建任务都会附带校验和文件：

- `SHA256SUMS-Windows.txt`
- `SHA256SUMS-Linux.txt`
- `SHA256SUMS-macOS.txt`

在 PowerShell 中校验：

```powershell
Get-FileHash .\CitrusTermIsland-Setup-1.3.0-x64.exe -Algorithm SHA256
```

在 Linux 或 macOS 中校验：

```bash
shasum -a 256 CitrusTermIsland-1.3.0-linux-x86_64.AppImage
```

## 完整更新日志

完整变更（包括 1.0 到 1.2）见
[CHANGELOG.md](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/CHANGELOG.md)。

## 开源协议

Apache License 2.0。详见
[LICENSE](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/LICENSE) 与
[NOTICE](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/NOTICE)。
