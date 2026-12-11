# Contributing

Thanks for taking the time to improve CitrusTerm Island. This project is a small
Electron app with no UI framework, so the bar for contributions is simple:
keep it native, keep it fast, and keep existing user data intact.

## Before you start

- Use Windows 10 1809+, a modern Linux desktop, or macOS 12 or newer.
- Install Node.js 22 or newer.
- Run `npm install` once, then `npm start` to launch the app.
- Run `npm run check` before opening a pull request. CI runs the same checks on
  Windows, Linux, and macOS.

## What to work on

- Bug reports and feature requests are welcome through GitHub issues.
- For larger changes, open an issue first so the approach can be discussed.
- Do not commit generated folders such as `node_modules/`, `dist/`, or `out/`.

## Code style

- Plain JavaScript, HTML, and CSS only. Do not add a UI framework or a copied
  template.
- Match the surrounding style: two-space indentation, semicolons, single quotes
  in JavaScript.
- Keep the renderer and the Electron main process separated through
  `preload.js`.
- Do not introduce telemetry, accounts, or cloud storage. User data stays local.
- Preserve the existing data format in `data.json` and `settings.json` inside
  the app data folder (`%APPDATA%\灵动岛\` on Windows, `~/.config/灵动岛/` on
  Linux, `~/Library/Application Support/灵动岛/` on macOS). Migrations must be
  backward compatible.
- Keep platform-specific code in `src/platform.js` or behind a platform guard in
  `main.js`. Do not break Windows, Linux, or macOS when adding a feature to one
  of them.
- `scripts/*.ps1` files must remain ASCII-only. The PowerShell host is launched
  with a fixed encoding and Chinese text there breaks parsing on some systems.

## Translations

All UI strings live in `src/i18n.js`:

- Columns are `zh-CN`, `zh-TW`, `en`, `ja`, in that order.
- Every row must keep the same `{placeholder}` names in every language.
- Use `t('key')` in JavaScript for dynamic text. Static HTML is localized by
  exact Chinese source text, so new static labels should also be added to the
  dictionary.
- After changing translations, run `npm run check` and open each page in every
  language to look for clipping.

To add a language, add a column to every entry in `STRINGS`, append the language
to `LANGUAGES`, and add an option to the language row in `src/index.html`.

## Testing

There is no browser test runner. Please verify manually:

1. `npm run check`
2. `npm start`
3. Switch through all four languages in Settings and check every page for
   clipped or untranslated text.
4. Test media playback, lyrics, volume, notes, todos, clipboard, app search,
   focus timer, tray menu, and the minimize/close buttons.
5. Confirm that notes, todos, and clipboard entries survive a restart.
6. On Linux and macOS, also check the first-run language dialog and the
   platform-specific integrations listed in the README.

`npm run preview` regenerates the screenshots in `assets/`; `npm run preview:all`
regenerates the localized screenshots used by the READMEs.

## Commits and pull requests

- Write short, imperative commit messages, for example
  `Add Japanese weather labels`.
- Keep pull requests focused. Describe what changed, why, and how you tested it.
- Include screenshots for visible UI changes.
- By submitting a contribution you agree that it is licensed under the
  Apache License 2.0, the same license as this project.

Maintainers: see [docs/RELEASING.md](docs/RELEASING.md) for the GitHub setup,
version checklist, tag-driven release workflow, checksums, and signing notes.
