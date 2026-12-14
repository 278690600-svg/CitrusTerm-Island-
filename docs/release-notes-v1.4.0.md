# CitrusTerm Island 1.4.0

CitrusTerm Island 1.4.0 adds a Windows-first voice shortcut for the Doubao
desktop client. Long-press the compact island to replay the voice shortcut you
configure in Doubao, without reverse-engineering Doubao internals or hardcoding a
single key combination. All existing media, lyrics, system status, notes,
to-dos, clipboard, app search, focus timer, and settings features remain.

## Highlights

- **Long-press to talk to Doubao**: hold the compact island for the configured
  threshold (1 second by default, adjustable from 0.6 to 1.5 seconds).
- **Use Doubao's own shortcut**: record the voice shortcut from Doubao's
  settings in **Settings -> Doubao voice**. The island replays that shortcut, so
  it works across Doubao versions and user configurations.
- **Press once by default**: the default trigger now matches shortcuts that start
  and stop voice input on separate presses. **Hold to talk** remains available
  for versions that listen only while the shortcut is held.
- **Clear feedback**: an arming ring and HUD show progress, listening state, and
  specific errors when Doubao is not running or its window cannot be activated.
- **Optional focus switch**: bring Doubao to the foreground before sending the
  shortcut when the client only responds while active.
- **Safe upgrades**: existing notes, to-dos, clipboard history, and settings are
  preserved. The new default trigger applies only to fresh settings.

## Downloads

| Platform | File | Notes |
| --- | --- | --- |
| Windows 10/11 x64 | `CitrusTermIsland-Setup-1.4.0-x64.exe` | NSIS installer with a language page. |
| Linux x64 | `CitrusTermIsland-1.4.0-linux-x86_64.AppImage` | Portable; make it executable and run. |
| Debian / Ubuntu x64 | `CitrusTermIsland-1.4.0-linux-amd64.deb` | Install with `apt`. |
| macOS Intel | `CitrusTermIsland-1.4.0-mac-x64.dmg` | Drag the app to Applications. |
| macOS Apple silicon | `CitrusTermIsland-1.4.0-mac-arm64.dmg` | Drag the app to Applications. |
| macOS Intel | `CitrusTermIsland-1.4.0-mac-x64.zip` | Portable app bundle. |
| macOS Apple silicon | `CitrusTermIsland-1.4.0-mac-arm64.zip` | Portable app bundle. |

The packages are **unsigned**. Windows SmartScreen may ask you to confirm the
publisher, and macOS Gatekeeper may require right-click -> **Open** on first
launch. Release builds can be signed later without changing the app code.

## Install

### Windows

1. Run `CitrusTermIsland-Setup-1.4.0-x64.exe`.
2. Choose English, 简体中文, 繁體中文, or 日本語 on the installer language page.
3. Finish the installer and launch the app. The installer choice becomes the app
   language on a fresh install.

To use the new voice trigger, start the Doubao desktop client, open
**Settings -> Doubao voice**, enable **Long-press the island**, and record the
same shortcut that Doubao uses for voice input. `Alt + Shift + D` and
`Alt + Shift + N` are reserved for the island and are rejected by the recorder.

### Linux

AppImage:

```bash
chmod +x CitrusTermIsland-1.4.0-linux-x86_64.AppImage
./CitrusTermIsland-1.4.0-linux-x86_64.AppImage
```

Debian / Ubuntu:

```bash
sudo apt install ./CitrusTermIsland-1.4.0-linux-amd64.deb
```

For media controls, install `playerctl`. For volume control, install
`pulseaudio-utils` or `pipewire-pulse`. Fullscreen detection uses `xprop` and
`xwininfo` from `x11-utils`; it is disabled on Wayland. The Doubao voice trigger
is Windows-only and is disabled automatically on Linux.

### macOS

1. Open the DMG and drag **灵动岛** into **Applications**.
2. On first launch, allow Automation access to Spotify or Apple Music when
   prompted.
3. On first launch of a fresh install, choose the UI language.

The Doubao voice trigger is Windows-only and is disabled automatically on macOS.

## Requirements

- Windows 10 1809 or newer for the Doubao voice trigger.
- A modern Linux desktop (X11 recommended; Wayland works with reduced
  fullscreen support).
- macOS 12 or newer.
- Linux media integration requires `playerctl`; volume integration requires
  PulseAudio or PipeWire tools.
- The Doubao desktop client must be running with a configured voice shortcut.

## Upgrade and data

Existing data is preserved when upgrading from 1.3 or earlier:

| Platform | Data folder |
| --- | --- |
| Windows | `%APPDATA%\灵动岛\` |
| Linux | `~/.config/灵动岛/` |
| macOS | `~/Library/Application Support/灵动岛/` |

The Windows installer only creates `settings.json` when it is missing, so an
existing language choice, voice setting, and all other user data are left
untouched. If you already used the preview Doubao feature, your saved trigger
mode is kept; **Reset** or a fresh install uses **Press once**.

## Known limitations

- **Doubao is experimental**: the island replays a shortcut; it does not read
  Doubao internals. The shortcut name and behavior depend on the installed
  Doubao version. Check **Settings -> Doubao voice** in Doubao before recording.
- **Voice call vs. voice input**: `Alt + D` invokes Doubao's voice call in some
  versions rather than inserting dictated text into the chat box. Record
  whichever Doubao action you want, and use **Press once** when the action
  toggles on separate presses.
- **Foreground focus may be required**: some Doubao versions ignore global
  shortcuts while in the background. Enable **Focus Doubao first** in the island
  settings if the voice panel does not appear.
- **Elevation mismatch**: if Doubao runs as administrator and CitrusTerm Island
  does not, Windows may block synthetic input. Run both with the same privileges.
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
Get-FileHash .\CitrusTermIsland-Setup-1.4.0-x64.exe -Algorithm SHA256
```

Or on Linux and macOS:

```bash
shasum -a 256 CitrusTermIsland-1.4.0-linux-x86_64.AppImage
```

Compare the result with the matching line in the checksum file attached to this
release.

## Full changelog

See [CHANGELOG.md](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/CHANGELOG.md)
for the complete list of changes, including 1.0 through 1.3.

## License

Apache License 2.0. See [LICENSE](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/LICENSE)
and [NOTICE](https://github.com/278690600-svg/CitrusTerm-Island-/blob/main/NOTICE).
