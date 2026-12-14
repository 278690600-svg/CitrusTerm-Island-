# 灵动岛 1.4.0

灵动岛 1.4.0 新增 Windows 豆包语音唤醒：长按顶部胶囊，即可重放你在豆包中配置的语音快捷键，无需逆向豆包内部接口，也不绑定某一个固定组合键。媒体控制、歌词、系统状态、便签、待办、剪贴板、应用搜索、专注计时和设置等功能全部保留。

## 更新亮点

- **长按唤醒豆包语音**：长按胶囊达到设定时长即可触发，默认 1 秒，可在 0.6–1.5 秒之间调整。
- **使用豆包自己的快捷键**：在豆包的快捷键设置中确认语音快捷键，再到灵动岛 **设置 → 豆包语音** 录制同一组合键。不同豆包版本和用户配置都可以使用。
- **默认改为“按一下”**：适合按一次开始、再按一次结束的豆包语音快捷键；仍可切换为 **按住说话**，适用于必须按住才收音的版本。
- **清晰的进度反馈**：长按时显示进度环和聆听状态；豆包未运行、窗口无法激活或按键发送失败时会给出明确提示。
- **可选先切换到豆包**：若豆包只在前台响应快捷键，可开启该选项后再发送按键。
- **安全升级**：原有便签、待办、剪贴板历史和设置都会保留。新的默认触发方式只影响全新设置，不覆盖已保存的选择。

## 下载

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows 10/11 x64 | `CitrusTermIsland-Setup-1.4.0-x64.exe` | NSIS 安装包，带语言选择页。 |
| Linux x64 | `CitrusTermIsland-1.4.0-linux-x86_64.AppImage` | 便携版，添加执行权限后运行。 |
| Debian / Ubuntu x64 | `CitrusTermIsland-1.4.0-linux-amd64.deb` | 使用 `apt` 安装。 |
| macOS Intel | `CitrusTermIsland-1.4.0-mac-x64.dmg` | 拖入「应用程序」文件夹。 |
| macOS Apple 芯片 | `CitrusTermIsland-1.4.0-mac-arm64.dmg` | 拖入「应用程序」文件夹。 |
| macOS Intel | `CitrusTermIsland-1.4.0-mac-x64.zip` | 便携应用包。 |
| macOS Apple 芯片 | `CitrusTermIsland-1.4.0-mac-arm64.zip` | 便携应用包。 |

安装包目前 **未签名**。Windows SmartScreen 可能要求确认发布者；macOS 首次打开可能需要右键 → **打开**。后续可以在不改动应用代码的情况下配置签名。

## 安装

### Windows

1. 运行 `CitrusTermIsland-Setup-1.4.0-x64.exe`。
2. 在安装语言页选择 English、简体中文、繁體中文或日本語。
3. 完成安装并启动应用。全新安装时，安装程序的选择会成为应用语言。

使用豆包语音时，请先启动豆包桌面客户端，打开灵动岛 **设置 → 豆包语音**，开启 **长按胶囊唤醒**，再录制与豆包语音输入相同的快捷键。`Alt + Shift + D` 和 `Alt + Shift + N` 为灵动岛保留，录制器会拒绝这两个组合键。

### Linux

AppImage：

```bash
chmod +x CitrusTermIsland-1.4.0-linux-x86_64.AppImage
./CitrusTermIsland-1.4.0-linux-x86_64.AppImage
```

Debian / Ubuntu：

```bash
sudo apt install ./CitrusTermIsland-1.4.0-linux-amd64.deb
```

媒体控制需要安装 `playerctl`；音量控制需要 `pulseaudio-utils` 或 `pipewire-pulse`。全屏检测依赖 `x11-utils` 中的 `xprop` 和 `xwininfo`，Wayland 下不可用。豆包语音功能仅支持 Windows，Linux 上会自动禁用。

### macOS

1. 打开 DMG，将 **灵动岛** 拖入 **应用程序**。
2. 首次读取媒体时，允许系统授予 Spotify 或 Apple Music 的自动化权限。
3. 全新安装首次启动时，选择界面语言。

豆包语音功能仅支持 Windows，macOS 上会自动禁用。

## 系统要求

- Windows 10 1809 或更高版本（豆包语音功能）。
- 现代 Linux 桌面（推荐 X11；Wayland 可用，但全屏检测不可用）。
- macOS 12 或更高版本。
- Linux 媒体功能需要 `playerctl`；音量功能需要 PulseAudio 或 PipeWire 工具。
- 豆包桌面客户端必须正在运行，并已配置语音快捷键。

## 升级与数据

从 1.3 或更早版本升级会保留原有数据：

| 平台 | 数据目录 |
| --- | --- |
| Windows | `%APPDATA%\灵动岛\` |
| Linux | `~/.config/灵动岛/` |
| macOS | `~/Library/Application Support/灵动岛/` |

Windows 安装程序只在 `settings.json` 不存在时创建它，因此已有的语言选择、豆包语音设置和其他用户数据不会被覆盖。如果之前已经使用过预览版豆包功能，原有触发方式会保留；重置设置或全新安装后默认使用 **按一下**。

## 已知限制

- **豆包语音仍属实验性功能**：灵动岛只重放快捷键，不读取豆包内部状态。快捷键的名称和行为取决于已安装的豆包版本，请先在豆包的快捷键设置中确认。
- **语音通话与语音输入不同**：部分豆包版本中 `Alt + D` 唤起的是语音通话，而不是把听写文字插入输入框。请按需要录制对应动作；若按一次开始、再按一次结束，使用 **按一下**。
- **可能需要前台焦点**：某些豆包版本在后台时不响应全局快捷键。如果语音面板没有出现，请开启灵动岛的 **先切换到豆包**。
- **权限必须一致**：若豆包以管理员身份运行而灵动岛不是，Windows 可能拦截模拟按键。请让两者使用相同权限运行。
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
Get-FileHash .\CitrusTermIsland-Setup-1.4.0-x64.exe -Algorithm SHA256
```

在 Linux 或 macOS 中校验：

```bash
shasum -a 256 CitrusTermIsland-1.4.0-linux-x86_64.AppImage
```

将结果与发布页附带的校验和文件逐行比对。

## 完整更新日志

完整变更（包括 1.0 至 1.3）见
[CHANGELOG.md](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/CHANGELOG.md)。

## 开源协议

Apache License 2.0。详见
[LICENSE](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/LICENSE)
和 [NOTICE](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/NOTICE)。
