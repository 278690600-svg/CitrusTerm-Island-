'use strict';

/*
 * Repository checks that run in CI and locally via `npm run check`.
 * No test framework or network access required.
 */

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const jsFiles = [
  'main.js',
  'preload.js',
  'src/app.js',
  'src/i18n.js',
  'src/platform.js',
  'src/mock.js',
  'scripts/preview.js',
  'scripts/check.js',
];

let failed = false;

function fail(message) {
  failed = true;
  console.error('FAIL ' + message);
}

function ok(message) {
  console.log('ok   ' + message);
}

for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', path.join(root, file)], { stdio: 'pipe' });
    ok('syntax ' + file);
  } catch (err) {
    fail('syntax ' + file + '\n' + String(err.stderr || err.message));
  }
}

const i18n = require(path.join(root, 'src', 'i18n.js'));
const codes = i18n.LANG_CODES;
let keyCount = 0;

for (const [key, row] of Object.entries(i18n.STRINGS)) {
  keyCount += 1;
  if (!Array.isArray(row) || row.length !== codes.length) {
    fail(`i18n ${key}: expected ${codes.length} columns`);
    continue;
  }
  if (row.some((value) => typeof value !== 'string' || !value.trim())) {
    fail(`i18n ${key}: empty translation`);
    continue;
  }
  const placeholders = (text) => (text.match(/\{\w+\}/g) || []).sort().join(',');
  const expected = placeholders(row[0]);
  for (let i = 1; i < row.length; i += 1) {
    if (placeholders(row[i]) !== expected) {
      fail(`i18n ${key}: placeholder mismatch in ${codes[i]}`);
    }
  }
}

if (keyCount < 100) fail('i18n: unexpectedly few keys');

for (const code of codes) {
  for (const key of ['app.name', 'settings.language', 'tray.quit']) {
    if (!i18n.translate(code, key).trim()) fail(`i18n ${code}/${key}: empty`);
  }
}
if (failed) process.exit(1);
ok(`i18n ${keyCount} keys x ${codes.length} languages`);

const ps1Files = fs
  .readdirSync(path.join(root, 'scripts'))
  .filter((name) => name.toLowerCase().endsWith('.ps1'));
for (const name of ps1Files) {
  const text = fs.readFileSync(path.join(root, 'scripts', name), 'utf8');
  if (/\p{Script=Han}/u.test(text)) fail(`scripts/${name}: contains Chinese characters`);
  else ok('ps1 ascii ' + name);
}
if (!ps1Files.length) fail('no PowerShell scripts found');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
for (const field of ['name', 'version', 'main', 'license', 'description']) {
  if (!pkg[field]) fail('package.json missing ' + field);
}
for (const file of ['LICENSE', 'NOTICE', '.gitignore', 'README.md', 'README.zh-CN.md', 'README.zh-TW.md', 'README.ja.md']) {
  if (!fs.existsSync(path.join(root, file))) fail('missing ' + file);
}
for (const file of [
  'build/icon.png',
  'build/installer.nsh',
  'assets/icon.png',
  'assets/tray.png',
  'assets/tray@2x.png',
  'assets/trayTemplate.png',
  'assets/trayTemplate@2x.png',
]) {
  if (!fs.existsSync(path.join(root, file))) fail('missing packaging resource ' + file);
}
if (!pkg.build) {
  fail('package.json missing electron-builder build configuration');
} else {
  const targets = ['win', 'mac', 'linux'];
  for (const target of targets) {
    if (!pkg.build[target] || !pkg.build[target].target) fail(`package.json missing ${target} target`);
  }
  const nsis = pkg.build.nsis || {};
  if (!nsis.displayLanguageSelector) fail('NSIS language selector is not enabled');
  for (const language of ['en_US', 'zh_CN', 'zh_TW', 'ja_JP']) {
    if (!Array.isArray(nsis.installerLanguages) || !nsis.installerLanguages.includes(language)) {
      fail(`NSIS installer language missing ${language}`);
    }
  }
}
const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
if (lock.version !== pkg.version) fail(`package-lock version ${lock.version} != ${pkg.version}`);
ok('package ' + pkg.name + ' v' + pkg.version + ' ' + pkg.license);

const docs = [
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'CODE_OF_CONDUCT.md',
  'SECURITY.md',
  'docs/RELEASING.md',
  'docs/RELEASING.zh-CN.md',
  `docs/release-notes-v${pkg.version}.md`,
  '.github/pull_request_template.md',
  '.github/ISSUE_TEMPLATE/bug_report.yml',
  '.github/ISSUE_TEMPLATE/feature_request.yml',
  '.github/ISSUE_TEMPLATE/config.yml',
  '.github/workflows/ci.yml',
  '.github/workflows/release.yml',
  '.github/release.yml',
];
for (const file of docs) {
  if (!fs.existsSync(path.join(root, file))) fail('missing documentation ' + file);
}

const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
if (!changelog.includes(`## [${pkg.version}]`)) fail(`CHANGELOG.md has no ${pkg.version} section`);

const security = fs.readFileSync(path.join(root, 'SECURITY.md'), 'utf8');
const series = pkg.version.split('.').slice(0, 2).join('.') + '.x';
if (!security.includes(series)) fail(`SECURITY.md does not list ${series}`);

const readmes = ['README.md', 'README.zh-CN.md', 'README.zh-TW.md', 'README.ja.md'];
for (const file of readmes) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  if (!text.includes(`CitrusTermIsland-${pkg.version}`)) {
    fail(`${file} does not mention CitrusTermIsland-${pkg.version}`);
  }
  if (!text.includes('docs/RELEASING')) fail(`${file} does not link the release guide`);
}

const mock = fs.readFileSync(path.join(root, 'src', 'mock.js'), 'utf8');
if (!mock.includes(`version: '${pkg.version}'`)) fail('src/mock.js version does not match package.json');

const notes = fs.readFileSync(path.join(root, 'docs', `release-notes-v${pkg.version}.md`), 'utf8');
for (const artifact of [
  `CitrusTermIsland-Setup-${pkg.version}-x64.exe`,
  `CitrusTermIsland-${pkg.version}-linux-x86_64.AppImage`,
  `CitrusTermIsland-${pkg.version}-linux-amd64.deb`,
  `CitrusTermIsland-${pkg.version}-mac-x64.dmg`,
  `CitrusTermIsland-${pkg.version}-mac-arm64.dmg`,
]) {
  if (!notes.includes(artifact)) fail('release notes missing ' + artifact);
}
ok('repository docs ' + docs.length + ' files');

if (failed) process.exit(1);
console.log('\nAll checks passed.');
