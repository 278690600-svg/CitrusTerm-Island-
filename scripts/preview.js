'use strict';

/*
 * Renders the browser preview of every page and composes the README overview.
 *   npm run preview       English screenshots + overview
 *   npm run preview:all   overview images for all four languages
 */

const { app, BrowserWindow } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { pathToFileURL } = require('node:url');

const root = path.join(__dirname, '..');
const assets = path.join(root, 'assets');
const pageURL = pathToFileURL(path.join(root, 'src', 'index.html'));

const LANGS = [
  { code: 'en', suffix: '' },
  { code: 'zh-CN', suffix: '.zh-CN' },
  { code: 'zh-TW', suffix: '.zh-TW' },
  { code: 'ja', suffix: '.ja' },
];
const PAGES = ['media', 'lyrics', 'system', 'notes', 'focus', 'settings'];
const all = process.argv.includes('--all');
const only = process.argv.find((arg) => arg.startsWith('--lang='));
const selected = only ? LANGS.filter((item) => item.code === only.slice(7)) : all ? LANGS : [LANGS[0]];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function capture(win, page, lang) {
  const url = pageURL.href + '?' + new URLSearchParams({
    preview: '1',
    open: '1',
    page,
    still: '1',
    lang,
  }).toString();
  return win.loadURL(url).then(() => wait(1900)).then(() => win.webContents.capturePage());
}

function overviewHtml(count) {
  const tiles = Array.from({ length: count }, (_, i) =>
    `<div class="tile"><img src="${i}.png" alt=""></div>`
  ).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 16px; background: #0a0a10; overflow: hidden; }
    .grid { display: grid; grid-template-columns: 396px 396px; gap: 14px; }
    .tile {
      width: 396px; height: 313px; overflow: hidden; border-radius: 20px;
      border: 1px solid rgba(255,255,255,.10); background: #08080d;
    }
    .tile img { display: block; width: 712px; height: 499px; margin-left: -158px; margin-top: -10px; }
  </style></head><body><div class="grid">${tiles}</div></body></html>`;
}

async function compose(win, images, out) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'island-overview-'));
  try {
    images.forEach((buffer, i) => fs.writeFileSync(path.join(tmp, `${i}.png`), buffer));
    fs.writeFileSync(path.join(tmp, 'index.html'), overviewHtml(images.length));
    await win.loadURL(pathToFileURL(path.join(tmp, 'index.html')).href);
    await wait(600);
    const image = await win.webContents.capturePage();
    fs.writeFileSync(out, image.toPNG());
    console.log('wrote', path.relative(root, out));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1000,
    height: 700,
    show: false,
    frame: false,
    backgroundColor: '#08080d',
    webPreferences: {
      backgroundThrottling: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const overviewWin = new BrowserWindow({
    width: 838,
    height: 999,
    show: false,
    frame: false,
    backgroundColor: '#0a0a10',
    webPreferences: {
      backgroundThrottling: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  for (const winItem of [win, overviewWin]) {
    winItem.webContents.on('console-message', (details) => {
      if (details.level === 'error' || details.level === 'warning') {
        console.log('[renderer]', details.message);
      }
    });
    winItem.webContents.on('render-process-gone', (_event, details) => {
      console.error('[renderer gone]', details);
    });
  }

  try {
    for (const lang of selected) {
      const images = [];
      for (const page of PAGES) {
        const image = await capture(win, page, lang.code);
        images.push(image.toPNG());
        console.log('captured', lang.code, page);
      }

      if (lang.code === 'en') {
        for (let i = 0; i < PAGES.length; i += 1) {
          fs.writeFileSync(path.join(assets, `preview-${PAGES[i]}.png`), images[i]);
        }
        const idleURL = pageURL.href + '?' + new URLSearchParams({
          preview: '1',
          still: '1',
          lang: 'en',
        }).toString();
        await win.loadURL(idleURL);
        await wait(5000);
        const idle = await win.webContents.capturePage();
        fs.writeFileSync(path.join(assets, 'preview-idle.png'), idle.toPNG());
      }

      const overview = path.join(assets, `preview-overview${lang.suffix}.png`);
      await compose(overviewWin, images, overview);
    }
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  }

  app.quit();
});
