# CitrusTerm Island

CitrusTerm Island (灵动岛) is a lightweight desktop widget that lives at the top
of your screen and brings media controls, synced lyrics, system stats, notes,
to-dos, clipboard history, app search, focus sessions, and settings into one
frameless pill.

Built with **Electron + vanilla HTML / CSS / JavaScript**. No UI framework, no
copied templates, no telemetry. Runs on **Windows, Linux, and macOS**.

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md)

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
![Platform: Windows / Linux / macOS](https://img.shields.io/badge/platform-Windows%20%7C%20Linux%20%7C%20macOS-0078D4)

![Feature overview](assets/preview-overview.png)

*Now Playing · Lyrics · System · Notes · Focus · Settings*

## Download and install

Get the latest package from [Releases](../../releases/latest).

| Platform | Package | Notes |
| --- | --- | --- |
| Windows 10/11 | `CitrusTermIsland-Setup-1.3.0-x64.exe` | The installer shows a language page: English, 简体中文, 繁體中文, or 日本語. On a fresh install, that choice becomes the app language. |
| Linux x64 | `CitrusTermIsland-1.3.0-linux-x86_64.AppImage` | Portable; make it executable and run it. |
| Debian / Ubuntu | `CitrusTermIsland-1.3.0-linux-amd64.deb` | Install with your package manager. |
| macOS Intel | `CitrusTermIsland-1.3.0-mac-x64.dmg` | Drag the app to Applications. |
| macOS Apple silicon | `CitrusTermIsland-1.3.0-mac-arm64.dmg` | Drag the app to Applications. |

The packages are currently **unsigned**. Windows SmartScreen may ask you to
confirm the publisher, and macOS Gatekeeper may require right-click → **Open** the
first time. Release builds can be signed later without changing the app code.

Each release also includes SHA-256 checksum files for verification.

On macOS and Linux, a fresh install asks for the UI language on first launch. You
can always change it later in **Settings → Language**.

## Highlights

### Media and lyrics

- Reads track, artist, album, cover art, position, and playback state from the
  native media service on each platform:
  - **Windows SMTC** on Windows.
  - **MPRIS through `playerctl`** on Linux.
  - **Spotify or Apple Music through AppleScript** on macOS.
- Play / pause, previous, next, and seek from the progress bar when the player
  supports it.
- System volume slider and mute button; scroll the wheel over the pill to change
  volume.
- Automatic lyrics from **QQ Music** and **LRCLIB**, with line-by-line
  highlighting, auto-scroll, and click-to-seek.
- A short preview pill appears when the track changes.
- Accent color can follow the cover art or stay fixed to cyan, violet, green,
  amber, or rose.

### Productivity

- **Notes** — create, edit, and delete notes with autosave; `Ctrl + S` saves
  immediately.
- **To-do list** — add tasks, check them off, clear completed items, and see the
  remaining count.
- **Clipboard history** — keeps the last 30 text entries; click to copy, delete a
  single entry, or clear everything.
- **App search** — search Start menu apps on Windows, `.desktop` entries on Linux,
  or `/Applications` on macOS, then press Enter to launch.
- **Focus timer** — 25 / 15 / 45 minute focus sessions or a 5 minute break. The
  compact pill shows the remaining time, a notification marks the end, and the
  timer survives a restart.

### Desktop experience

- CPU, memory, system disk, GPU, network speed, battery, weather, uptime, and
  hostname, with graceful fallback where a platform does not expose a metric.
- Auto-hide when a game or video goes fullscreen on Windows, and on X11 Linux.
- Four states: idle, hover, new-track preview, and expanded panel with nine pages.
- Drag the top handle to move the window; the position is remembered. Recenter
  from Settings or the tray.
- Explicit **minimize** (`—`) and **close** (`×`) buttons in the panel header.
- Click-through when the pointer is away from the island, so it never blocks the
  window underneath.
- Tray menu: show / hide, notes, recenter, data folder, launch at login, quit.
- Global shortcuts: `Alt + Shift + D` to show / hide, `Alt + Shift + N` to open
  notes.

### Doubao voice (Windows, experimental)

When the Doubao desktop client is running, hold the compact island for the
configured time (1 second by default) to start Doubao's voice input. The island
replays the shortcut you record in **Settings → Doubao voice**, so it works with
different Doubao versions instead of hardcoding one key combination.

- Set the same shortcut as Doubao's voice input, then click the shortcut button
  and press it. `Alt + Shift + D` and `Alt + Shift + N` are reserved for the
  island.
- Choose **Hold to talk** if Doubao listens only while the shortcut is held, or
  **Press once** if one press starts and stops listening. Try the other mode if
  voice input does not start.
- Enable **Focus Doubao first** when Doubao only responds while it is the active
  window. Some versions require this.
- **Test** sends the configured shortcut once without holding the island.
- If Doubao runs as administrator, Windows may block synthetic key presses from
  an unelevated CitrusTerm Island. Run both with the same privileges.

## Languages

The app ships with four UI languages:

- 简体中文 (Simplified Chinese)
- 繁體中文 (Traditional Chinese)
- English
- 日本語 (Japanese)

It follows the system display language by default, and unsupported locales fall
back to English. Change the language at any time in **Settings → Language**; the
interface updates immediately without a restart. Dates, relative times, uptime,
tray menu, notifications, and weather descriptions are localized too.

The Windows installer also offers the same four languages. On a brand-new install
it seeds the app language from the installer selection. Existing settings are
never overwritten during an upgrade.

Translation strings live in [`src/i18n.js`](src/i18n.js). See
[CONTRIBUTING.md](CONTRIBUTING.md) for how to add a language.

## Platform support

| Feature | Windows | Linux | macOS |
| --- | --- | --- | --- |
| Media and lyrics | SMTC | MPRIS via `playerctl` | Spotify / Apple Music via AppleScript |
| Cover art | SMTC | MPRIS art URL | Not provided |
| Volume | SMTC | `pactl`, fallback `amixer` | `osascript` |
| Battery | PowerShell | `/sys/class/power_supply` | `pmset` |
| Network speed | PowerShell | `/proc/net/dev` | `netstat` |
| GPU usage | PowerShell | `nvidia-smi` or sysfs | Not available |
| Hide in fullscreen | Yes | X11 only | Not available |
| App search | Start menu `.lnk` | `.desktop` files | `.app` bundles |
| Launch at login | Registry | XDG autostart | Login item |
| Doubao voice (experimental) | Yes | Not available | Not available |

Linux packages use common desktop tools; install `playerctl` for media integration
and `pulseaudio-utils` or `pipewire-pulse` for volume keys. Fullscreen detection
uses `xprop` and `xwininfo` from `x11-utils` and is disabled on Wayland.

On macOS, allow automation access to Spotify or Music when prompted. The app uses
the standard AppleScript interface; no private APIs are involved.

## Quick start

For development you need Node.js 22 or newer.

```bash
npm ci
npm start        # normal launch
npm run dev      # development mode: DevTools and extra tray items
```

On Windows you can also double-click **`启动灵动岛.vbs`** to launch without a
console window. If Electron downloads slowly in mainland China, set a mirror
first:

```bat
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
npm ci
```

## Build installers

```bash
npm run check       # syntax, i18n, packaging-resource, and repository checks
npm run dist:win    # Windows NSIS installer (x64)
npm run dist:linux  # Linux AppImage and .deb (x64)
npm run dist:mac    # macOS DMG and ZIP (Intel + Apple silicon)
```

Artifacts are written to `dist/`. Use the platform that matches the target:

- Build Windows installers on Windows.
- Build Linux packages on Linux (or WSL).
- Build macOS packages on macOS.

The **Release** GitHub Actions workflow runs all three build jobs and attaches the
artifacts to a GitHub release when a `v*` tag is pushed. The **CI** workflow runs
`npm run check` on Windows, Linux, and macOS.

For the complete repository setup, version bump, tagging, checksum, and signing
steps, see [docs/RELEASING.md](docs/RELEASING.md).

`productName` must stay `灵动岛` so the user data folder keeps its name and
existing notes, to-dos, and clipboard entries continue to load.

## Usage

| Action | Result |
| --- | --- |
| Hover over the pill | Expands to the hover state with the current track |
| Click the pill | Opens the full panel (media by default) |
| Click a page icon | Switch between Now Playing / Lyrics / System / Notes / To-Do / Clipboard / Apps / Focus / Settings |
| Drag the top handle | Move the island; the position is saved |
| Click `—` | Collapse back to the pill |
| Click `×` | Save pending edits and quit |
| Move the pointer away | Media pages collapse after about 3.4 s, tool pages after about 6 s |
| Scroll over the pill | Adjust system volume (can be disabled) |
| Click the tray icon | Show / hide the island |
| Tray menu → Launch at login | Start automatically next time you sign in |

## Pages

| Page | Contents |
| --- | --- |
| Now Playing | Cover, track info, progress, playback controls, system volume, lyrics preview |
| Lyrics | Online lyrics, line highlighting, click to seek |
| System | CPU / memory / disk / GPU / network / battery / weather / host info |
| Notes | Multiple notes, autosave, delete |
| To-Do | Add, complete, clear completed |
| Clipboard | Last 30 text entries, copy, delete, clear |
| Apps | Search and launch installed apps |
| Focus | Pomodoro timer, duration presets, reset, notifications |
| Settings | Autostart, fullscreen hiding, wheel volume, modules, language, accent color, window tools |

## Media and lyrics compatibility

**Windows**

Media data comes from **Windows SMTC**. These players usually work out of the
box:

- QQ Music, NetEase Cloud Music, Kugou / Kuwo, Spotify, foobar2000
- Windows Media Player, and web players in Edge / Chrome / Firefox

**Linux**

`playerctl` must be installed. Any player that exposes MPRIS works, including
Spotify, VLC, mpv with MPRIS, Rhythmbox, and most browser players.

**macOS**

Spotify and Apple Music are supported through AppleScript. The first query may
show an Automation permission prompt.

Notes:

- The player must expose media controls to the system. If the list is empty, play
  something in the player once.
- Cover art is supplied by the player. Some players do not provide it; a
  placeholder is shown instead.
- Seeking depends on the player. QQ Music and some others do not support SMTC
  seeking; the UI snaps back to the real position.
- Lyrics are matched from QQ Music first, then LRCLIB. Small or cover tracks may
  not be found, and same-name versions can match the wrong song.
- Weather comes from [wttr.in](https://wttr.in/).

## Data and network

- Notes, to-dos, clipboard history, and settings stay on the local machine.
- Focus state is stored in the renderer `localStorage`.
- All data stays on this machine. No account, cloud sync, or telemetry.
- Network requests are limited to lyrics (QQ Music, LRCLIB) and weather
  (wttr.in).
- Clipboard history stores text only, keeps the last 30 entries, and can be
  turned off in Settings.

Data locations:

| Platform | Folder |
| --- | --- |
| Windows | `%APPDATA%\灵动岛\` |
| Linux | `~/.config/灵动岛/` |
| macOS | `~/Library/Application Support/灵动岛/` |

Existing data is preserved when upgrading from 1.1 or 1.2 to 1.3. The Windows
installer only writes an initial `settings.json` when none exists.

## Project structure

```text
dynamic-island/
├─ main.js                 Electron main process: window, tray, IPC, storage, native bridge
├─ preload.js              Safe renderer bridge (window.islandAPI)
├─ src/
│  ├─ index.html           Nine pages and SVG icons
│  ├─ styles.css           Layout, themes, animation, responsive rules
│  ├─ i18n.js              Shared zh-CN / zh-TW / en / ja dictionaries
│  ├─ app.js               Renderer state, UI rendering, interactions
│  ├─ platform.js          Linux and macOS media, battery, volume, apps, and stats
│  └─ mock.js              Browser preview API and sample data
├─ scripts/
│  ├─ smtc-host.ps1        Windows PowerShell host: SMTC, battery, network, GPU, fullscreen, volume
│  ├─ preview.js           Renders localized README overviews
│  ├─ check.js             Syntax, i18n, packaging, and repository checks
│  └─ make-icon.ps1        Generates tray / app / installer icons
├─ build/
│  ├─ icon.png             Installer and application icon
│  └─ installer.nsh        NSIS language seed and install customization
├─ assets/                 Icons and preview images
├─ docs/                   Release guide and ready-to-paste release notes
├─ .github/workflows/      CI checks and multi-platform release builds
├─ 启动灵动岛.vbs          Console-free Windows launcher
├─ LICENSE                 Apache License 2.0
└─ NOTICE                  Attribution notices
```

## Development

```bash
npm run check        # syntax + translation + packaging-resource checks
npm run preview      # regenerate English previews and overview
npm run preview:all  # regenerate overviews for all four languages
npm run pack         # unpacked app for the current platform
```

The app intentionally has no build step. `main.js` loads `src/index.html`
directly. `scripts/smtc-host.ps1` must remain ASCII-only; the PowerShell host is
started with a fixed encoding and Chinese characters there break parsing on some
systems.

## Packaging notes

- The Windows installer uses NSIS and shows a language page. `build/installer.nsh`
  writes the selected language into `settings.json` only when the file does not
  already exist.
- Linux `.deb` metadata uses the `homepage`, `maintainer`, and `desktopName`
  fields in `package.json`. Update `homepage` if your repository uses a different
  URL.
- macOS builds are unsigned by default (`identity: null`). Configure signing and
  notarization secrets before publishing if you want a warning-free install.
- `asar` is disabled so the PowerShell SMTC host and icons can be read from the
  installed app folder.

## License

Licensed under the **Apache License 2.0** — a permissive open-source license
that allows commercial use, modification, and redistribution. It also includes
an explicit patent grant and requires preservation of copyright and attribution
notices.

See [LICENSE](LICENSE) and [NOTICE](NOTICE). Third-party components and services
are listed in the NOTICE file.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md)
and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first. For security reports, see
[SECURITY.md](SECURITY.md).

## Acknowledgements

- [Electron](https://www.electronjs.org/) and [Node.js](https://nodejs.org/)
- Windows System Media Transport Controls
- MPRIS and [playerctl](https://github.com/altdesktop/playerctl)
- [QQ Music](https://y.qq.com/) and [LRCLIB](https://lrclib.net/) for lyric search
- [wttr.in](https://wttr.in/) for weather
- Everyone who reports bugs and sends translations
