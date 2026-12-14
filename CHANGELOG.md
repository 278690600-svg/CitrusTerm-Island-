# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the project adheres to [Semantic Versioning](https://semver.org/).

## [1.4.0] - 2026-12-14

### Added

- Windows: long-press the compact island to trigger Doubao voice input through
  Doubao's own configurable shortcut. Choose hold-to-talk or press-once mode,
  set the 0.6–1.5 second threshold, record or test the shortcut in Settings, and
  optionally bring Doubao to the foreground first.
- Doubao voice HUD with an arming ring, listening state, and clear errors when
  Doubao is not running or the shortcut cannot be sent.
- Documentation for the new Windows-only feature in all four READMEs.

### Changed

- The default Doubao trigger is now **Press once**, matching shortcuts that
  start and stop voice input on separate presses. Existing saved settings are
  unchanged.
- Doubao voice controls are disabled with a Windows-only note on Linux and
  macOS.
- Version bumped to 1.4.0.

## [1.3.0] - 2026-12-10

### Added

- Windows, Linux, and macOS support in one codebase.
  - Linux: MPRIS media through `playerctl`, PulseAudio / PipeWire volume,
    `/proc` and `/sys` statistics, XDG autostart, `.desktop` app search, and X11
    fullscreen detection.
  - macOS: Spotify and Apple Music through AppleScript, `osascript` volume,
    `pmset` battery, `netstat` network counters, login-item autostart, and
    `/Applications` app search.
- electron-builder packaging: Windows NSIS installer, Linux AppImage and `.deb`,
  and macOS DMG and ZIP for Intel and Apple silicon.
- Installer language selection for English, Simplified Chinese, Traditional
  Chinese, and Japanese. A fresh Windows install seeds the app language without
  touching existing settings.
- First-run language dialog on macOS and Linux, plus Windows portable and
  development runs.
- GitHub Actions release workflow that builds all three platforms, publishes
  SHA-256 checksum files, and attaches a curated release note and the artifacts
  to a tagged release; CI now runs checks on Windows, Linux, and macOS.
- New installer icon and macOS template tray icons.

### Changed

- Version bumped to 1.3.0.
- The English product name is now **CitrusTerm Island**. The Chinese,
  Traditional Chinese, and Japanese names are unchanged.
- Autostart, application search, media sources, system stats, and fullscreen
  handling now dispatch through a shared platform layer.
- READMEs and packaging instructions cover all three platforms and their
  installers.

## [1.2.0] - 2026-12-09

### Added

- Four UI languages: Simplified Chinese, Traditional Chinese, English, and Japanese.
  The app follows the Windows display language by default, with English as the
  fallback for unsupported locales.
- A language selector in Settings that applies instantly without reloading.
- Localized tray menu, notifications, weather descriptions, dates, relative
  times, uptime, and list counters.
- Open-source project files: Apache-2.0 license, NOTICE, contribution guide,
  code of conduct, security policy, issue and pull request templates, CI checks,
  and localized READMEs.

### Changed

- Version bumped to 1.2.0.
- Lyrics sources now use stable IDs internally, so the source badge follows the
  selected language.
- Weather requests now ask wttr.in for the active language.

## [1.1.0] - 2026-11-28

### Added

- Notes, to-do list, clipboard history, app search, focus timer, and settings
  pages alongside the original media and system views.
- Explicit minimize and close buttons in the panel header.
- Tray actions for notes, recentering, opening the data folder, and autostart.
- Fullscreen auto-hide and global shortcuts (`Alt+Shift+D`, `Alt+Shift+N`).

### Changed

- The compact pill now expands on hover and shows a short preview when the track
  changes.
- Lyrics are matched from QQ Music first and LRCLIB as a fallback.

## [1.0.0] - 2026-11-12

### Added

- Initial Windows desktop release built with Electron and vanilla
  HTML/CSS/JavaScript.
- Windows SMTC media integration, playback controls, system volume, cover art,
  and system status.
