# CitrusTerm Island 1.3.0

CitrusTerm Island 1.3.0 is the first release that runs on **Windows, Linux, and
macOS** from one codebase. The English display name is now CitrusTerm Island;
the Chinese, Traditional Chinese, and Japanese names remain 灵动岛, 靈動島, and
ダイナミックアイランド. It keeps the existing media, lyrics, system status,
notes, to-dos, clipboard, app search, focus timer, and settings, and adds native
integrations for Linux and macOS.

## Highlights

- **Three platforms**: Windows installers, Linux AppImage and `.deb`, and macOS
  DMG and ZIP for Intel and Apple silicon.
- **Four UI languages**: 简体中文, 繁體中文, English, and 日本語. The app follows
  the system language and falls back to English.
- **Language selection at install time**: the Windows installer offers the same
  four languages. Fresh macOS and Linux installs, Windows portable builds, and
  development runs show a first-run language dialog.
- **Linux integration**: MPRIS media through `playerctl`, PulseAudio / PipeWire
  volume, `/proc` and `/sys` statistics, XDG autostart, `.desktop` app search,
  and X11 fullscreen detection.
- **macOS integration**: Spotify and Apple Music through AppleScript,
  `osascript` volume, `pmset` battery, `netstat` network counters, login-item
  autostart, and `/Applications` app search.
- **Safe upgrades**: existing notes, to-dos, clipboard history, and settings are
  preserved. The Windows installer only writes an initial language setting when
  no `settings.json` exists.

## Downloads

| Platform | File | Notes |
| --- | --- | --- |
| Windows 10/11 x64 | `CitrusTermIsland-Setup-1.3.0-x64.exe` | NSIS installer with a language page. |
| Linux x64 | `CitrusTermIsland-1.3.0-linux-x86_64.AppImage` | Portable; make it executable and run. |
| Debian / Ubuntu x64 | `CitrusTermIsland-1.3.0-linux-amd64.deb` | Install with `apt`. |
| macOS Intel | `CitrusTermIsland-1.3.0-mac-x64.dmg` | Drag the app to Applications. |
| macOS Apple silicon | `CitrusTermIsland-1.3.0-mac-arm64.dmg` | Drag the app to Applications. |
| macOS Intel | `CitrusTermIsland-1.3.0-mac-x64.zip` | Portable app bundle. |
| macOS Apple silicon | `CitrusTermIsland-1.3.0-mac-arm64.zip` | Portable app bundle. |

The packages are **unsigned**. Windows SmartScreen may ask you to confirm the
publisher, and macOS Gatekeeper may require right-click → **Open** on first
launch. Release builds can be signed later without changing the app code.

## Install

### Windows

1. Run `CitrusTermIsland-Setup-1.3.0-x64.exe`.
2. Choose English, 简体中文, 繁體中文, or 日本語 on the installer language page.
3. Finish the installer and launch the app. The installer choice becomes the app
   language on a fresh install.

### Linux

AppImage:

```bash
chmod +x CitrusTermIsland-1.3.0-linux-x86_64.AppImage
./CitrusTermIsland-1.3.0-linux-x86_64.AppImage
```

Debian / Ubuntu:

```bash
sudo apt install ./CitrusTermIsland-1.3.0-linux-amd64.deb
```

For media controls, install `playerctl`. For volume control, install
`pulseaudio-utils` or `pipewire-pulse`. Fullscreen detection uses `xprop` and
`xwininfo` from `x11-utils`; it is disabled on Wayland.

### macOS

1. Open the DMG and drag **灵动岛** into **Applications**.
2. On first launch, allow Automation access to Spotify or Apple Music when
   prompted.
3. On first launch of a fresh install, choose the UI language.

## Requirements

- Windows 10 1809 or newer.
- A modern Linux desktop (X11 recommended; Wayland works with reduced
  fullscreen support).
- macOS 12 or newer.
- Linux media integration requires `playerctl`; volume integration requires
  PulseAudio or PipeWire tools.

## Upgrade and data

Existing data is preserved when upgrading from 1.1 or 1.2:

| Platform | Data folder |
| --- | --- |
| Windows | `%APPDATA%\灵动岛\` |
| Linux | `~/.config/灵动岛/` |
| macOS | `~/Library/Application Support/灵动岛/` |

The Windows installer only creates `settings.json` when it is missing, so an
existing language choice and all user data are left untouched.

## Known limitations

- The builds are unsigned; signing and notarization are not configured yet.
- macOS does not provide automatic fullscreen detection, and GPU usage is not
  available.
- Linux fullscreen detection is X11-only and is disabled on Wayland.
- Linux media, volume, and fullscreen features need the optional desktop tools
  listed above.
- Cover art depends on the player; some players do not provide it.
- Weather and lyrics rely on third-party services (wttr.in, QQ Music, LRCLIB).

## Checksums

Each build job attaches a checksum file:

- `SHA256SUMS-Windows.txt`
- `SHA256SUMS-Linux.txt`
- `SHA256SUMS-macOS.txt`

Verify a download with PowerShell:

```powershell
Get-FileHash .\CitrusTermIsland-Setup-1.3.0-x64.exe -Algorithm SHA256
```

Or on Linux and macOS:

```bash
shasum -a 256 CitrusTermIsland-1.3.0-linux-x86_64.AppImage
```

## Full changelog

See [CHANGELOG.md](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/CHANGELOG.md)
for the complete list of changes, including 1.0 through 1.2.

## License

Apache License 2.0. See [LICENSE](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/LICENSE)
and [NOTICE](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/NOTICE).
