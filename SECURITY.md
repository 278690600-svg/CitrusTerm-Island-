# Security Policy

## Supported versions

Only the latest release receives security fixes. Please make sure you are running
the newest version before reporting an issue.

| Version | Supported |
| --- | --- |
| 1.3.x | Yes |
| < 1.3 | No |

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use GitHub's private
vulnerability reporting (Security → Advisories → Report a vulnerability) on the
repository instead, and include:

- The affected version and operating system
- Steps to reproduce, or a minimal proof of concept
- The impact you believe the issue has
- Any suggested fix

You can expect an acknowledgement within a few days. Please allow time for a fix
before public disclosure.

## Scope

The app runs locally and stores data in the app data folder (`%APPDATA%\灵动岛\`
on Windows, `~/.config/灵动岛/` on Linux, and
`~/Library/Application Support/灵动岛/` on macOS). Areas of interest include:

- The `preload.js` bridge and renderer isolation
- The PowerShell SMTC host and command parsing, plus the Linux and macOS
  platform helpers in `src/platform.js`
- Opening external apps and folders from the renderer
- Update or file paths that could be influenced by untrusted data

## Out of scope

- Vulnerabilities in Electron itself that are already fixed in a current release
- Vulnerabilities that require an attacker to already have local code execution
- Denial of service caused by intentionally malformed media metadata from a
  local player, unless it leads to code execution or data loss
- The availability or accuracy of third-party weather and lyric services

## Privacy

The app has no accounts, telemetry, or cloud sync. Network requests are limited
to weather (wttr.in) and lyric search (QQ Music, LRCLIB). Notes, todos, clipboard
history, settings, and focus state stay on the local machine.
