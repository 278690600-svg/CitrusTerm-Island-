# Publishing and releasing

This guide is for maintainers. It covers the one-time GitHub setup, the version
checklist, local builds, the tag-driven release workflow, checksums, and optional
code signing. The user-facing install instructions stay in the READMEs.

## 1. One-time GitHub setup

1. The public repository is `278690600-svg/CitrusTerm-Island-`.
2. If you fork or rename it, update:
   - `homepage` in `package.json` (also embedded in the `.deb` metadata).
   - `build.linux.maintainer` if the maintainer address differs.
   - `desktopName` must stay `dynamic-island`.
3. Push the project:

   ```bash
   git init -b main
   git add .
   git commit -m "Initial public release"
   git remote add origin https://github.com/278690600-svg/CitrusTerm-Island-.git
   git push -u origin main
   ```

4. Configure the repository:
   - **About**: add the description and topics such as `electron`,
     `desktop-widget`, `citrusterm-island`, `dynamic-island`, `windows`, `linux`,
     `macos`, `media`, and `lyrics`.
   - **License**: GitHub detects Apache-2.0 from `LICENSE`. If it does not, set
     it manually in the repository settings. Keep `NOTICE`.
   - **Issues**: the templates in `.github/ISSUE_TEMPLATE/` are picked up
     automatically; `config.yml` disables blank issues.
   - **Community profile**: add a public contact email or contact link on the
     repository profile. `CODE_OF_CONDUCT.md` refers to that contact for
     enforcement.
   - **Security**: open **Settings → Security → Advisories** and enable private
     vulnerability reporting. `SECURITY.md` points reporters there.
   - **Actions**: open **Settings → Actions → General → Workflow permissions**
     and allow read and write permissions. The release workflow requests
     `contents: write` to create the GitHub release.
   - Optional: protect `main` and require the **CI** workflow before merging.

5. No separate CLA is required. `CONTRIBUTING.md` states that contributions are
   licensed under Apache-2.0.

## 2. Version checklist

For a release such as `1.3.1`:

- [ ] Run `npm version 1.3.1 --no-git-tag-version` to update `package.json` and
      `package-lock.json`.
- [ ] Update the version shown by the browser preview in `src/mock.js`.
- [ ] Update artifact names in `README.md`, `README.zh-CN.md`, `README.zh-TW.md`,
      and `README.ja.md`.
- [ ] Add a `CHANGELOG.md` section with the release date.
- [ ] Update the supported-version table in `SECURITY.md`.
- [ ] Update the placeholder version in `.github/ISSUE_TEMPLATE/bug_report.yml`.
- [ ] Create `docs/release-notes-v1.3.1.md` from the previous release notes.
      The GitHub release job uses this exact path.
- [ ] Optionally create `docs/release-notes-v1.3.1.zh-CN.md` for a Chinese
      release body.
- [ ] Run `npm run check`. If the UI changed, run `npm run preview:all` and
      commit the refreshed screenshots.
- [ ] Commit the version bump before tagging.

The Git tag and `package.json` version must match. A tag `v1.3.0` produces
artifacts named `*-1.3.0-*`.

## 3. Build locally (recommended smoke test)

| Platform | Command | Artifacts |
| --- | --- | --- |
| Windows | `npm run dist:win` | `CitrusTermIsland-Setup-1.3.0-x64.exe` |
| Linux or WSL | `npm run dist:linux` | `.AppImage`, `.deb` |
| macOS | `npm run dist:mac` | `.dmg`, `.zip` for x64 and arm64 |

Use `npm run pack` for an unpacked build. Install and launch each package once
before publishing.

Notes:

- Build macOS packages on macOS. They cannot be produced reliably on Windows or
  Linux.
- macOS builds are unsigned by default because `package.json` sets
  `"identity": null`.
- Close any app running from `dist/win-unpacked` before rebuilding on Windows,
  otherwise electron-builder may fail with `EPERM: operation not permitted`.
- Windows portable and development runs, plus fresh macOS and Linux installs,
  show the first-run language dialog. The Windows installer shows its own
  language page.

## 4. Publish with GitHub Actions

Commit the version bump, then push `main` and an annotated tag:

```bash
git add .
git commit -m "Release 1.3.0"
git push origin main
git tag -a v1.3.0 -m "灵动岛 1.3.0"
git push origin v1.3.0
```

The **Release** workflow:

1. Builds on `windows-latest`, `ubuntu-latest`, and `macos-latest`.
2. Runs `npm run check` on every platform.
3. Builds the installer and packages for each platform.
4. Writes `SHA256SUMS-Windows.txt`, `SHA256SUMS-Linux.txt`, and
   `SHA256SUMS-macOS.txt`.
5. Downloads all artifacts in the release job.
6. Verifies that `docs/release-notes-${tag}.md` exists and publishes it as the
   release body, together with every package and checksum file.
7. Re-applies the release title and curated notes with `gh release edit`, so a
   release created manually for the same tag is normalized too.

Expected release assets for `v1.3.0`:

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

Verify the release page, download one package per platform, and compare its hash
with the checksum file.

If the workflow fails after the tag was pushed, fix the problem and re-run the
job from **Actions → Release → Run workflow**, or recreate the tag:

```bash
git tag -d v1.3.0
git push origin :refs/tags/v1.3.0
git tag -a v1.3.0 -m "灵动岛 1.3.0"
git push origin v1.3.0
```

## 5. Manual release fallback

Build on each platform, then create a release and upload the files. GitHub CLI
is optional; the same assets can be uploaded from the release page in a browser.
The `dist:*` scripts pass `--publish never`, so only the release workflow's
`Publish GitHub release` job uploads assets.

```bash
gh release create v1.3.0 \
  --title "灵动岛 1.3.0" \
  --notes-file docs/release-notes-v1.3.0.md \
  dist/CitrusTermIsland-Setup-1.3.0-x64.exe \
  dist/CitrusTermIsland-1.3.0-linux-x86_64.AppImage \
  dist/CitrusTermIsland-1.3.0-linux-amd64.deb
```

Add the macOS files and checksum files from the macOS build machine.

Generate checksums locally:

```powershell
# Windows PowerShell
Get-ChildItem dist -File |
  Where-Object { $_.Extension -in '.exe', '.AppImage', '.deb', '.dmg', '.zip' } |
  ForEach-Object {
    "$((Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower())  $($_.Name)"
  }
```

```bash
# Linux and macOS
cd dist
shasum -a 256 *.AppImage *.deb *.dmg *.zip > SHA256SUMS.txt
```

## 6. Optional code signing

- **Windows**: provide `CSC_LINK` and `CSC_KEY_PASSWORD` when running
  `npm run dist:win`. electron-builder signs the executable and installer when a
  certificate is available. SmartScreen reputation builds over time.
- **macOS**: remove `"identity": null` from `package.json`, install a Developer
  ID Application certificate, and provide the signing and notarization
  credentials supported by electron-builder (`CSC_LINK`, `CSC_KEY_PASSWORD`,
  `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`). Test the signed
  DMG and the first-launch Gatekeeper flow on a Mac.
- **Linux**: AppImage and `.deb` are not code-signed. Publish the checksum files
  so users can verify downloads.

If no signing secrets are configured, the release workflow still produces the
unsigned packages described in the release notes.

## 7. Release notes

`docs/release-notes-v1.3.0.md` is a complete example. For each release:

1. Copy it to `docs/release-notes-v<version>.md`.
2. Update the version, highlights, download table, checksums section, and known
   limitations.
3. Keep the file in the repository. The release workflow reads it by tag name.
4. If you want a Chinese release body, edit the Chinese copy and replace the
   release body manually on GitHub.

The notes should always cover:

- What changed and who should upgrade.
- Exact download filenames for Windows, Linux, and macOS.
- Install steps and first-launch prompts.
- Data locations and upgrade compatibility.
- Known limitations, including unsigned builds.
- How to verify checksums and where to read the full changelog.

## 8. Post-release checklist

- [ ] Download and install the Windows, Linux, and macOS assets.
- [ ] Confirm the language page/dialog and switch languages in Settings.
- [ ] Confirm notes, to-dos, clipboard entries, and settings survive an upgrade.
- [ ] Confirm the user data folder name is still `灵动岛`.
- [ ] Verify every SHA-256 checksum.
- [ ] Check that the release page shows the curated notes and all assets.
- [ ] Announce the release and link to `../../releases/latest`.

## 9. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `EPERM: operation not permitted, unlink ...` on Windows | Close the app running from `dist/win-unpacked`, then rebuild. |
| Electron download is slow | Set `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/` before `npm ci`. |
| macOS app is blocked by Gatekeeper | Unsigned builds need right-click → **Open** the first time. |
| AppImage will not start | Install FUSE, or run it with `--appimage-extract-and-run`. |
| Linux media or volume is empty | Install `playerctl` and `pulseaudio-utils` or `pipewire-pulse`. |
| Fullscreen hiding does not work on Linux | It needs X11 and `x11-utils`; it is disabled on Wayland. |
| Release job cannot find notes | The tag must be `v1.3.0` and the file `docs/release-notes-v1.3.0.md`. |
| Release job cannot create the release | Enable write permissions for GitHub Actions in the repository settings. |
