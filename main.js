'use strict';

const {
  app,
  BrowserWindow,
  ipcMain,
  screen,
  Tray,
  Menu,
  globalShortcut,
  nativeImage,
  clipboard,
  shell,
  Notification,
  net,
  dialog,
} = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawn, execFile, execFileSync } = require('node:child_process');
const { LANG_CODES, normalize: normalizeLanguage, translate } = require('./src/i18n.js');
const native = require('./src/platform.js');

const IS_WIN = process.platform === 'win32';
const IS_MAC = process.platform === 'darwin';
const IS_LINUX = process.platform === 'linux';

const PS_EXE = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
const SMTC_HOST = path.join(__dirname, 'scripts', 'smtc-host.ps1');
const TRAY_ICON = path.join(__dirname, 'assets', IS_MAC ? 'trayTemplate.png' : 'tray.png');
const APP_ICON = path.join(__dirname, 'assets', 'icon.png');

const WIN_W = 560;
const WIN_H = 430;
const isDev = process.argv.includes('--dev');

const DEFAULT_SETTINGS = {
  autoStart: false,
  fullscreenHide: true,
  lyrics: true,
  weather: true,
  clipboardHistory: true,
  batteryAlerts: true,
  wheelVolume: true,
  accent: 'auto',
  language: 'auto',
  windowPos: null,
  doubaoVoice: false,
  doubaoShortcut: 'Alt+D',
  doubaoMode: 'hold',
  doubaoHoldMs: 1000,
  doubaoFocus: false,
};

let win = null;
let tray = null;
let lastStats = null;
let lastMedia = { available: false, art: null };
let batteryInfo = null;
let mediaTimer = null;
let mediaPolling = false;
let forcePoll = false;
let statsTimer = null;
let batteryTimer = null;
let netTimer = null;
let fsTimer = null;
let clipTimer = null;
let weatherTimer = null;
let gpuTimer = null;
let lastCpuTimes = os.cpus().map((c) => c.times);
let lastArtValue = null;
let artEverSent = false;
let stopped = false;

let autoHidden = false;
let userHidden = false;
let fullscreenNow = false;
let fsOverride = false;
let dragOffset = null;
let linuxHitRect = null;
let linuxPointerInside = false;

let netSample = null;
let netSpeed = null;
let gpuStats = null;
let weather = null;
let volumeCache = { volume: 50, muted: false };

let lastClipText = '';
let appListCache = null;

const artCache = new Map();
const artMisses = new Set();
const lyricCache = new Map();
const lyricPending = new Map();

/* ------------------------------------------------------------------ */
/* settings                                                            */
/* ------------------------------------------------------------------ */

function settingsFile() {
  return path.join(app.getPath('userData'), 'settings.json');
}

let settingsCache = null;

function readSettingsFromDisk() {
  try {
    const raw = JSON.parse(fs.readFileSync(settingsFile(), 'utf8'));
    return { ...DEFAULT_SETTINGS, ...(raw && typeof raw === 'object' ? raw : {}) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function settings() {
  if (!settingsCache) settingsCache = readSettingsFromDisk();
  return settingsCache;
}

function uiLanguage() {
  const preferred = settings().language;
  if (preferred && preferred !== 'auto' && LANG_CODES.includes(preferred)) return normalizeLanguage(preferred);
  return normalizeLanguage(app.getLocale());
}

function mt(key, vars) {
  return translate(uiLanguage(), key, vars);
}

function writeSettings(patch) {
  settingsCache = { ...settings(), ...patch };
  try {
    fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
    fs.writeFileSync(settingsFile(), JSON.stringify(settingsCache, null, 2));
  } catch (err) {
    console.error('[settings]', err.message);
  }
  return settingsCache;
}

function autoStartEnabled() {
  return !!settings().autoStart;
}

function linuxAutostartFile() {
  const configHome = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
  return path.join(configHome, 'autostart', 'dynamic-island.desktop');
}

function setLinuxAutoStart(enabled) {
  const file = linuxAutostartFile();
  if (!enabled) {
    try {
      fs.unlinkSync(file);
    } catch {}
    return;
  }
  const executable = process.env.APPIMAGE || process.execPath;
  const exec = `"${String(executable).replace(/"/g, '\\"')}"`;
  const entry = [
    '[Desktop Entry]',
    'Type=Application',
    'Name=灵动岛',
    'Name[en]=CitrusTerm Island',
    'Comment=Desktop media, notes, and focus widget',
    `Exec=${exec}`,
    'Terminal=false',
    'X-GNOME-Autostart-enabled=true',
    '',
  ].join('\n');
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, entry);
  } catch (err) {
    console.error('[autostart]', err.message);
  }
}

function applyAutoStart(enabled) {
  writeSettings({ autoStart: !!enabled });
  if (IS_LINUX) {
    setLinuxAutoStart(!!enabled);
    return;
  }
  try {
    const options = { openAtLogin: !!enabled };
    if (IS_WIN) {
      options.path = process.execPath;
      if (!app.isPackaged) options.args = [app.getAppPath()];
    }
    app.setLoginItemSettings(options);
  } catch (err) {
    console.error('[autostart]', err.message);
  }
}

function maybeChooseFirstRunLanguage() {
  if (process.argv.includes('--no-first-run')) return;
  if (fs.existsSync(settingsFile())) return;

  let choice = 0;
  try {
    choice = dialog.showMessageBoxSync({
      type: 'question',
      title: mt('app.name'),
      message: mt('firstRun.message'),
      detail: mt('firstRun.detail'),
      buttons: [mt('firstRun.system'), '简体中文', '繁體中文', 'English', '日本語'],
      defaultId: 0,
      cancelId: 0,
      noLink: true,
    });
  } catch (err) {
    console.error('[first-run]', err.message);
    return;
  }
  if (choice >= 0 && choice <= LANG_CODES.length) {
    writeSettings({ language: choice > 0 ? LANG_CODES[choice - 1] : 'auto' });
  }
}

/* ------------------------------------------------------------------ */
/* local data (notes / todos / clipboard history)                      */
/* ------------------------------------------------------------------ */

function dataFile() {
  return path.join(app.getPath('userData'), 'data.json');
}

let store = null;
let storeTimer = null;

function readStoreFromDisk() {
  try {
    const raw = JSON.parse(fs.readFileSync(dataFile(), 'utf8'));
    return {
      notes: Array.isArray(raw.notes) ? raw.notes : [],
      todos: Array.isArray(raw.todos) ? raw.todos : [],
      clipboard: Array.isArray(raw.clipboard) ? raw.clipboard : [],
    };
  } catch {
    return { notes: [], todos: [], clipboard: [] };
  }
}

function getStore() {
  if (!store) store = readStoreFromDisk();
  return store;
}

function saveStoreNow() {
  if (!store) return;
  try {
    fs.mkdirSync(path.dirname(dataFile()), { recursive: true });
    fs.writeFileSync(dataFile(), JSON.stringify(store));
  } catch (err) {
    console.error('[data]', err.message);
  }
}

function scheduleStoreSave() {
  clearTimeout(storeTimer);
  storeTimer = setTimeout(saveStoreNow, 350);
}

/* ------------------------------------------------------------------ */
/* PowerShell SMTC host                                                */
/* ------------------------------------------------------------------ */

let host = null;
let hostBuffer = '';
let hostSeq = 0;
const hostPending = new Map();

function handleHostLine(line) {
  let msg;
  try {
    msg = JSON.parse(line.replace(/^\uFEFF/, ''));
  } catch {
    console.error('[smtc] bad output:', line.slice(0, 200));
    return;
  }
  if (msg.id === -1) {
    console.error('[smtc] fatal:', msg.fatal);
    return;
  }
  const pending = hostPending.get(msg.id);
  if (!pending) return;
  hostPending.delete(msg.id);
  clearTimeout(pending.timer);
  pending.resolve(msg);
}

function ensureHost() {
  if (host && !host.killed) return host;

  const proc = spawn(PS_EXE, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', SMTC_HOST], {
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  host = proc;
  hostBuffer = '';

  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', (chunk) => {
    hostBuffer += chunk;
    let nl;
    while ((nl = hostBuffer.indexOf('\n')) !== -1) {
      const line = hostBuffer.slice(0, nl).trim();
      hostBuffer = hostBuffer.slice(nl + 1);
      if (line) handleHostLine(line);
    }
  });

  proc.stderr.setEncoding('utf8');
  proc.stderr.on('data', (chunk) => {
    const text = chunk.trim();
    if (text) console.error('[smtc]', text);
  });

  proc.on('error', (err) => console.error('[smtc] spawn error:', err.message));

  proc.on('exit', (code) => {
    if (host === proc) host = null;
    for (const [, pending] of hostPending) {
      clearTimeout(pending.timer);
      pending.reject(new Error('SMTC host exited'));
    }
    hostPending.clear();
    if (!stopped && code !== 0) console.error('[smtc] host exited with code', code);
  });

  proc.stdin.on('error', () => {});
  return proc;
}

function smtcRequest(action, options = {}) {
  const proc = ensureHost();
  const id = ++hostSeq;
  const { position = 0, wantArt = false, timeout = 8000, keys = null, processName = null } = options;

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      hostPending.delete(id);
      console.error(`[smtc] ${action} timed out`);
      if (host === proc) {
        host = null;
        try {
          proc.kill();
        } catch {}
      }
      reject(new Error('SMTC request timed out'));
    }, timeout);

    hostPending.set(id, { resolve, reject, timer });

    try {
      const payload = { id, action, position, wantArt };
      if (Array.isArray(keys)) payload.keys = keys;
      if (processName) payload.process = processName;
      proc.stdin.write(JSON.stringify(payload) + '\n');
    } catch (err) {
      clearTimeout(timer);
      hostPending.delete(id);
      reject(err);
    }
  });
}

function stopHost() {
  const proc = host;
  host = null;
  if (!proc) return;
  try {
    proc.stdin.write(JSON.stringify({ action: 'quit' }) + '\n');
    proc.stdin.end();
  } catch {}
  // The app is quitting: do not rely on a timer, it may never fire.
  try {
    proc.kill();
  } catch {}
}

/* ------------------------------------------------------------------ */
/* Doubao voice bridge                                                 */
/* ------------------------------------------------------------------ */

const DOUBAO_PROCESS = 'Doubao.exe';
const DOUBAO_PROCESS_NAME = 'Doubao';

const VK_KEYS = {
  space: 0x20,
  tab: 0x09,
  enter: 0x0d,
  return: 0x0d,
  esc: 0x1b,
  escape: 0x1b,
  backspace: 0x08,
  delete: 0x2e,
  del: 0x2e,
  insert: 0x2d,
  ins: 0x2d,
  home: 0x24,
  end: 0x23,
  pageup: 0x21,
  pagedown: 0x22,
  up: 0x26,
  down: 0x28,
  left: 0x25,
  right: 0x27,
  ';': 0xba,
  '=': 0xbb,
  plus: 0xbb,
  ',': 0xbc,
  '-': 0xbd,
  '.': 0xbe,
  '/': 0xbf,
  '`': 0xc0,
  '[': 0xdb,
  '\\': 0xdc,
  ']': 0xdd,
  "'": 0xde,
  altgr: 0xa5,
  ralt: 0xa5,
};

const VK_EXTENDED = new Set([0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x27, 0x28, 0x2d, 0x2e]);

function keyInfo(name) {
  if (typeof name !== 'string') return null;
  const raw = name.trim();
  if (!raw) return null;
  if (/^[A-Za-z]$/.test(raw)) return { vk: raw.toUpperCase().charCodeAt(0), extended: false };
  if (/^[0-9]$/.test(raw)) return { vk: 0x30 + Number(raw), extended: false };
  const fn = /^F([1-9]|1[0-9]|2[0-4])$/i.exec(raw);
  if (fn) return { vk: 0x70 + Number(fn[1]) - 1, extended: false };
  const vk = VK_KEYS[raw.toLowerCase()];
  if (!vk) return null;
  return { vk, extended: VK_EXTENDED.has(vk) };
}

function parseAccelerator(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 64) return null;
  const parts = value.split('+').map((part) => part.trim()).filter(Boolean);
  if (!parts.length || parts.length > 5) return null;

  const mods = [];
  let key = null;
  for (const part of parts) {
    const lower = part.toLowerCase();
    if (lower === 'ctrl' || lower === 'control') {
      if (mods.some((mod) => mod.vk === 0x11)) return null;
      mods.push({ vk: 0x11, extended: false });
    } else if (lower === 'alt') {
      if (mods.some((mod) => mod.vk === 0x12)) return null;
      mods.push({ vk: 0x12, extended: false });
    } else if (lower === 'shift') {
      if (mods.some((mod) => mod.vk === 0x10)) return null;
      mods.push({ vk: 0x10, extended: false });
    } else if (lower === 'win' || lower === 'super' || lower === 'meta') {
      if (mods.some((mod) => mod.vk === 0x5b)) return null;
      mods.push({ vk: 0x5b, extended: true });
    } else {
      if (key) return null;
      key = keyInfo(part);
      if (!key) return null;
    }
  }
  if (!key) return null;
  if (key.vk === 0xa5 && mods.length) return null;
  return { mods, key };
}

function acceleratorKeys(parsed) {
  return [...parsed.mods, parsed.key].map((key) => ({ vk: key.vk, extended: !!key.extended }));
}

function normalizeAcceleratorText(value) {
  return String(value || '').replace(/\s+/g, '').toUpperCase();
}

function isReservedAccelerator(value) {
  const text = normalizeAcceleratorText(value);
  return text === 'ALT+SHIFT+D' || text === 'ALT+SHIFT+N';
}

let doubaoCache = { value: false, at: 0 };
let voiceHeld = null;
let voiceQueue = Promise.resolve();

function doubaoRunning(force = false) {
  if (!IS_WIN) return Promise.resolve(false);
  if (!force && Date.now() - doubaoCache.at < 1500) return Promise.resolve(doubaoCache.value);
  return new Promise((resolve) => {
    execFile(
      'tasklist.exe',
      ['/FI', `IMAGENAME eq ${DOUBAO_PROCESS}`, '/NH'],
      { windowsHide: true, timeout: 2500 },
      (err, stdout) => {
        const value = !err && /doubao\.exe/i.test(String(stdout || ''));
        doubaoCache = { value, at: Date.now() };
        resolve(value);
      },
    );
  });
}

function queueVoiceJob(job) {
  const run = voiceQueue.then(job, job);
  voiceQueue = run.catch(() => {});
  return run;
}

async function releaseHeldVoice() {
  const keys = voiceHeld;
  voiceHeld = null;
  if (!keys) return;
  try {
    await smtcRequest('keyup', { keys, timeout: 2500 });
  } catch {}
}

function releaseHeldVoiceSync() {
  const keys = voiceHeld;
  voiceHeld = null;
  if (!keys || !IS_WIN) return;
  const statements = [
    "$sig='[DllImport(\"user32.dll\")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, System.UIntPtr dwExtraInfo);'",
    '$k=Add-Type -MemberDefinition $sig -Name IslandRelease -Namespace Island -PassThru',
  ];
  for (const key of [...keys].reverse()) {
    const flags = 2 | (key.extended ? 1 : 0);
    statements.push(`$k::keybd_event(${key.vk},0,${flags},[System.UIntPtr]::Zero)`);
  }
  try {
    execFileSync(
      PS_EXE,
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', statements.join('; ')],
      { windowsHide: true, timeout: 4000, stdio: 'ignore' },
    );
  } catch {}
}

async function handleDoubaoVoice(payload = {}) {
  if (!IS_WIN) return { ok: false, error: 'unsupported' };
  const phase = payload.phase === 'stop' ? 'stop' : payload.phase === 'test' ? 'test' : 'start';

  if (phase === 'stop') {
    if (!voiceHeld) return { ok: true, released: false };
    const keys = voiceHeld;
    voiceHeld = null;
    try {
      await smtcRequest('keyup', { keys, timeout: 2500 });
      return { ok: true, released: true };
    } catch (err) {
      return { ok: false, error: 'send-failed', detail: err.message };
    }
  }

  if (phase === 'start' && !settings().doubaoVoice) return { ok: false, error: 'disabled' };
  if (!(await doubaoRunning(true))) return { ok: false, error: 'not-running' };

  const parsed = parseAccelerator(settings().doubaoShortcut || 'Alt+D');
  if (!parsed) return { ok: false, error: 'bad-shortcut' };
  if (isReservedAccelerator(settings().doubaoShortcut)) return { ok: false, error: 'reserved' };

  await releaseHeldVoice();

  const mode = settings().doubaoMode === 'tap' ? 'tap' : 'hold';
  const keys = acceleratorKeys(parsed);
  try {
    if (settings().doubaoFocus) {
      const focus = await smtcRequest('activate', { processName: DOUBAO_PROCESS_NAME, timeout: 2500 });
      if (!focus || !focus.ok) {
        return { ok: false, error: focus && focus.error === 'not-running' ? 'not-running' : 'focus-failed' };
      }
      await new Promise((resolve) => setTimeout(resolve, 160));
    }
    if (phase === 'test' || mode === 'tap') {
      try {
        await smtcRequest('keypress', { keys, timeout: 2500 });
      } catch (err) {
        try {
          await smtcRequest('keyup', { keys, timeout: 1500 });
        } catch {}
        throw err;
      }
      return { ok: true, mode, action: 'press' };
    }
    voiceHeld = keys;
    try {
      await smtcRequest('keydown', { keys, timeout: 2500 });
    } catch (err) {
      await releaseHeldVoice();
      throw err;
    }
    return { ok: true, mode, action: 'down' };
  } catch (err) {
    return { ok: false, error: 'send-failed', detail: err.message };
  }
}

/* ------------------------------------------------------------------ */
/* cross-platform requests                                             */
/* ------------------------------------------------------------------ */

async function platformRequest(action, options = {}) {
  if (IS_WIN) return smtcRequest(action, options);

  switch (action) {
    case 'status':
      return native.getMediaStatus({ wantArt: !!options.wantArt });
    case 'toggle':
    case 'next':
    case 'prev':
    case 'seek':
      return native.mediaCommand(action, options.position);
    case 'battery':
      return { battery: await native.getBatteryInfo() };
    case 'net':
      return { net: await native.getNetCounters() };
    case 'gpu':
      return { gpu: await native.getGpuInfo() };
    case 'fullscreen': {
      const area = screen.getPrimaryDisplay().bounds;
      return { fullscreen: await native.isFullscreen(area) };
    }
    case 'volume': {
      const value = await native.getVolume();
      return { volume: value.volume, muted: value.muted };
    }
    case 'volumeSet': {
      const value = await native.setVolume(options.position);
      return { volume: value.volume, muted: value.muted };
    }
    case 'volumeToggle':
      return native.toggleVolume();
    default:
      return {};
  }
}

/* ------------------------------------------------------------------ */
/* media                                                               */
/* ------------------------------------------------------------------ */

function mediaKey(info) {
  return [info.title || '', info.artist || '', info.album || '', info.app || ''].join('\u0000');
}

function trimArtCache() {
  while (artCache.size > 12) {
    const first = artCache.keys().next().value;
    artCache.delete(first);
  }
  if (artMisses.size > 30) artMisses.clear();
}

function sendMedia(payload, includeArt) {
  if (!win || win.isDestroyed()) return;
  const msg = { ...payload };
  if (!includeArt) delete msg.art;
  lastMedia = { ...payload, art: includeArt ? payload.art ?? null : lastMedia.art ?? null };
  win.webContents.send('media:update', msg);
}

async function pollMedia() {
  if (stopped || mediaPolling) return;
  mediaPolling = true;
  let nextDelay = 6000;

  try {
    const info = await platformRequest('status');

    if (!info || !info.available) {
      artEverSent = false;
      lastArtValue = null;
      lastMedia = { available: false, art: null };
      if (win && !win.isDestroyed()) win.webContents.send('media:update', { available: false, art: null });
      nextDelay = 6000;
    } else {
      const key = mediaKey(info);
      let art = artCache.get(key) ?? null;

      if (!art && !artMisses.has(key)) {
        try {
          const detailed = await platformRequest('status', { wantArt: true, timeout: 12000 });
          if (detailed && detailed.available && mediaKey(detailed) === key && detailed.art) {
            art = detailed.art;
            artCache.set(key, art);
            trimArtCache();
          } else {
            artMisses.add(key);
          }
        } catch (err) {
          artMisses.add(key);
          console.error('[art]', err.message);
        }
      }

      art = art || null;
      const includeArt = !artEverSent || art !== lastArtValue;
      if (includeArt) {
        artEverSent = true;
        lastArtValue = art;
      }
      sendMedia({ ...info, art }, includeArt);
      nextDelay = info.isPlaying ? 1500 : 4000;
    }
  } catch (err) {
    console.error('[media]', err.message);
    nextDelay = 6000;
  } finally {
    mediaPolling = false;
    if (!stopped) {
      clearTimeout(mediaTimer);
      mediaTimer = setTimeout(pollMedia, forcePoll ? 150 : nextDelay);
      forcePoll = false;
    }
  }
}

function requestPoll(delay = 200) {
  if (stopped) return;
  if (mediaPolling) {
    forcePoll = true;
    return;
  }
  clearTimeout(mediaTimer);
  mediaTimer = setTimeout(pollMedia, delay);
}

/* ------------------------------------------------------------------ */
/* stats and background polling                                        */
/* ------------------------------------------------------------------ */

function collectStats() {
  const cpus = os.cpus();
  let idleDelta = 0;
  let totalDelta = 0;
  cpus.forEach((cpu, i) => {
    const prev = lastCpuTimes[i] || cpu.times;
    const idle = cpu.times.idle - prev.idle;
    const total =
      cpu.times.user + cpu.times.nice + cpu.times.sys + cpu.times.idle + cpu.times.irq -
      (prev.user + prev.nice + prev.sys + prev.idle + prev.irq);
    idleDelta += idle;
    totalDelta += total;
  });
  lastCpuTimes = cpus.map((c) => c.times);

  const cpu = totalDelta > 0 ? Math.max(0, Math.min(100, Math.round((1 - idleDelta / totalDelta) * 100))) : 0;

  const memTotal = os.totalmem();
  const memFree = os.freemem();
  const memUsed = memTotal - memFree;

  const drive = (process.env.SystemDrive || 'C:').replace(/\\$/, '');
  const diskRoot = IS_WIN ? `${drive}\\` : '/';
  let disk = null;
  try {
    const st = fs.statfsSync(diskRoot);
    const total = st.bsize * st.blocks;
    const free = st.bsize * st.bfree;
    disk = {
      letter: IS_WIN ? drive : '/',
      total,
      used: total - free,
      percent: total > 0 ? Math.round(((total - free) / total) * 100) : 0,
    };
  } catch {}

  return {
    time: Date.now(),
    cpu,
    cores: cpus.length,
    mem: {
      total: memTotal,
      used: memUsed,
      percent: memTotal > 0 ? Math.round((memUsed / memTotal) * 100) : 0,
    },
    disk,
    battery: batteryInfo,
    net: netSpeed,
    gpu: gpuStats,
    weather,
    uptime: os.uptime(),
    hostname: os.hostname(),
  };
}

function broadcastStats() {
  lastStats = collectStats();
  if (win && !win.isDestroyed()) win.webContents.send('stats:update', lastStats);
}

async function pollBattery() {
  try {
    const res = await platformRequest('battery', { timeout: 15000 });
    if (res && res.battery) batteryInfo = res.battery;
  } catch (err) {
    console.error('[battery]', err.message);
  }
  checkBatteryAlerts();
  broadcastStats();
}

function checkBatteryAlerts() {
  const b = batteryInfo;
  if (!b || !b.present || !settings().batteryAlerts) return;
  const percent = Math.round(Number(b.percent) || 0);

  if (b.charging) {
    if (percent >= 80 && !batteryFlags.full) {
      batteryFlags.full = true;
      notify(mt('notify.batteryFullTitle'), mt('notify.batteryFullBody'));
    }
  } else if (percent <= 20 && !batteryFlags.low) {
    batteryFlags.low = true;
    notify(mt('notify.batteryLowTitle'), mt('notify.batteryLowBody', { percent }));
  }

  if (percent > 25) batteryFlags.low = false;
  if (percent < 78) batteryFlags.full = false;
}

const batteryFlags = { low: false, full: false };

async function pollNet() {
  if (stopped) return;
  try {
    const res = await platformRequest('net', { timeout: 12000 });
    if (res && res.net) {
      const now = Date.now();
      if (netSample && now > netSample.at) {
        const dt = (now - netSample.at) / 1000;
        netSpeed = {
          rx: Math.max(0, ((Number(res.net.rx) || 0) - netSample.rx) / dt),
          tx: Math.max(0, ((Number(res.net.tx) || 0) - netSample.tx) / dt),
        };
      }
      netSample = {
        rx: Number(res.net.rx) || 0,
        tx: Number(res.net.tx) || 0,
        at: now,
      };
    }
  } catch {}
  if (!stopped) netTimer = setTimeout(pollNet, 2500);
}

async function pollGpu() {
  if (stopped) return;
  try {
    const res = await platformRequest('gpu', { timeout: 10000 });
    if (res && res.gpu) {
      gpuStats = {
        name: String(res.gpu.name || 'GPU'),
        utilization: Math.max(0, Math.min(100, Number(res.gpu.utilization) || 0)),
      };
    }
  } catch {}
  if (!stopped) gpuTimer = setTimeout(pollGpu, 7500);
}

async function pollFullscreen() {
  if (stopped) return;
  try {
    const res = await platformRequest('fullscreen', { timeout: 10000 });
    const now = !!(res && res.fullscreen);
    if (now !== fullscreenNow) {
      fullscreenNow = now;
      if (!now) fsOverride = false;
    }
    const enabled = !!settings().fullscreenHide;
    if (enabled && fullscreenNow && !fsOverride && !autoHidden && win && win.isVisible()) {
      autoHidden = true;
      win.hide();
      refreshTrayMenu();
    } else if (autoHidden && (!fullscreenNow || !enabled)) {
      autoHidden = false;
      if (!userHidden) {
        win?.showInactive();
        refreshTrayMenu();
      }
    }
  } catch {}
  if (!stopped) fsTimer = setTimeout(pollFullscreen, 2000);
}

/* ------------------------------------------------------------------ */
/* clipboard history                                                   */
/* ------------------------------------------------------------------ */

function addClipboardItem(text) {
  const value = String(text || '');
  if (!value.trim()) return null;
  const clipped = value.length > 2000 ? value.slice(0, 2000) : value;
  const s = getStore();
  if (s.clipboard[0] && s.clipboard[0].text === clipped) return s.clipboard[0];

  const item = {
    id: `c${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
    text: clipped,
    at: Date.now(),
  };
  s.clipboard.unshift(item);
  s.clipboard = s.clipboard.slice(0, 30);
  scheduleStoreSave();
  if (win && !win.isDestroyed()) win.webContents.send('clipboard:item', item);
  return item;
}

function pollClipboard() {
  if (stopped) return;
  try {
    if (settings().clipboardHistory) {
      const text = clipboard.readText();
      if (text && text !== lastClipText) {
        lastClipText = text;
        addClipboardItem(text);
      }
    }
  } catch {}
  clipTimer = setTimeout(pollClipboard, 1500);
}

/* ------------------------------------------------------------------ */
/* weather                                                             */
/* ------------------------------------------------------------------ */

async function fetchWeather() {
  if (!settings().weather) {
    weather = null;
    return;
  }
  try {
    const lang = uiLanguage();
    const langParam = lang === 'zh-TW' ? 'zh-tw' : lang === 'ja' ? 'ja' : lang === 'zh-CN' ? 'zh' : '';
    const url = `https://wttr.in/?format=j1${langParam ? `&lang=${langParam}` : ''}`;
    const res = await net.fetch(url, {
      headers: { 'User-Agent': `Mozilla/5.0 (${process.platform}) CitrusTermIsland/${app.getVersion()}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const cur = data && data.current_condition && data.current_condition[0];
    if (!cur) throw new Error('no weather data');
    const localized = langParam ? cur[`lang_${langParam}`] : null;
    const desc =
      (localized && localized[0] && localized[0].value) ||
      (cur.lang_xx && cur.lang_xx[0] && cur.lang_xx[0].value) ||
      (cur.lang_zh && cur.lang_zh[0] && cur.lang_zh[0].value) ||
      (cur.weatherDesc && cur.weatherDesc[0] && cur.weatherDesc[0].value) ||
      '';
    weather = {
      text: String(desc).trim(),
      temp: Number(cur.temp_C),
      code: String(cur.weatherCode || ''),
      at: Date.now(),
    };
  } catch (err) {
    console.error('[weather]', err.message);
  }
}

async function weatherLoop() {
  await fetchWeather();
  broadcastStats();
  if (!stopped) weatherTimer = setTimeout(weatherLoop, 30 * 60 * 1000);
}

/* ------------------------------------------------------------------ */
/* lyrics                                                              */
/* ------------------------------------------------------------------ */

function fetchJson(url, timeout = 8000, referer = '') {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
    Accept: 'application/json',
  };
  if (referer) headers.Referer = referer;
  return net
    .fetch(url, { signal: ctrl.signal, headers })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .finally(() => clearTimeout(timer));
}

function normalizeMatch(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[（(【\[][^）)】\]]*[）)】\]]/g, ' ')
    .replace(/\s+/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function pickBestSong(items, getName, getArtist, title, artist) {
  const wantTitle = normalizeMatch(title);
  const wantArtist = normalizeMatch(artist);
  if (!wantTitle) return null;

  let best = null;
  let bestScore = 0;

  for (const item of items) {
    const name = normalizeMatch(getName(item));
    const artistName = normalizeMatch(getArtist(item));
    let score = 0;

    if (name === wantTitle) score += 100;
    else if (name.startsWith(wantTitle) || wantTitle.startsWith(name)) score += 68;
    else if (name.includes(wantTitle) || wantTitle.includes(name)) score += 38;
    else continue;

    if (wantArtist && artistName) {
      if (artistName === wantArtist) score += 45;
      else if (artistName.includes(wantArtist) || wantArtist.includes(artistName)) score += 26;
    }

    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return bestScore >= 68 ? best : null;
}

async function fetchQQMusicLyrics(title, artist) {
  const query = encodeURIComponent(`${title} ${artist}`.trim());
  const search = await fetchJson(
    `https://c.y.qq.com/soso/fcgi-bin/client_search_cp?p=1&n=8&w=${query}&format=json`,
    7000,
    'https://y.qq.com/'
  );
  const songs = search && search.data && search.data.song && search.data.song.list;
  if (!Array.isArray(songs) || !songs.length) return null;

  const song = pickBestSong(
    songs,
    (item) => item.songname,
    (item) => (Array.isArray(item.singer) ? item.singer.map((s) => s.name).join(' ') : ''),
    title,
    artist
  );
  if (!song || !song.songmid) return null;

  const lyric = await fetchJson(
    `https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=${song.songmid}&format=json&nobase64=1`,
    7000,
    'https://y.qq.com/'
  );
  const raw = lyric && lyric.lyric;
  if (!raw || typeof raw !== 'string') return null;
  const parsed = parseLrc(raw);
  return parsed.length ? { lines: parsed, source: 'qq' } : null;
}

async function fetchLrclibLyrics(title, artist) {
  const query =
    `https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}` +
    `&artist_name=${encodeURIComponent(artist)}`;
  const list = await fetchJson(query, 7000);
  if (!Array.isArray(list) || !list.length) return null;

  const song = pickBestSong(
    list,
    (item) => item.trackName,
    (item) => item.artistName,
    title,
    artist
  );
  const raw = song && song.syncedLyrics;
  if (!raw || typeof raw !== 'string') return null;
  const parsed = parseLrc(raw);
  return parsed.length ? { lines: parsed, source: 'lrclib' } : null;
}

async function fetchLyrics(title, artist) {
  const key = `${title}\u0000${artist}`;
  if (lyricCache.has(key)) return lyricCache.get(key);
  if (lyricPending.has(key)) return lyricPending.get(key);

  const job = (async () => {
    const results = await Promise.allSettled([
      fetchQQMusicLyrics(title, artist),
      fetchLrclibLyrics(title, artist),
    ]);
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) return result.value;
    }
    return null;
  })();

  lyricPending.set(key, job);
  try {
    const result = await job;
    if (lyricCache.size > 20) lyricCache.delete(lyricCache.keys().next().value);
    lyricCache.set(key, result);
    return result;
  } finally {
    lyricPending.delete(key);
  }
}

function parseLrc(raw) {
  const lines = [];
  const stamp = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  for (const row of String(raw).split(/\r?\n/)) {
    const matches = [...row.matchAll(stamp)];
    if (!matches.length) continue;
    const text = row.replace(stamp, '').trim();
    if (!text) continue;
    for (const m of matches) {
      const min = Number(m[1]) || 0;
      const sec = Number(m[2]) || 0;
      const frac = m[3] ? Number(`0.${m[3]}`) : 0;
      lines.push({ t: min * 60 + sec + frac, text });
    }
  }
  lines.sort((a, b) => a.t - b.t);
  const out = [];
  for (const line of lines) {
    if (out.length && out[out.length - 1].text === line.text) continue;
    out.push(line);
    if (out.length >= 400) break;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* volume                                                              */
/* ------------------------------------------------------------------ */

async function getVolume() {
  try {
    const res = await platformRequest('volume', { timeout: 8000 });
    if (res && res.volume !== undefined) {
      volumeCache = { volume: Number(res.volume) || 0, muted: !!res.muted };
    }
  } catch {}
  return volumeCache;
}

/* ------------------------------------------------------------------ */
/* app launcher                                                        */
/* ------------------------------------------------------------------ */

function startMenuRoots() {
  const roots = [];
  if (process.env.ProgramData) {
    roots.push(path.join(process.env.ProgramData, 'Microsoft', 'Windows', 'Start Menu', 'Programs'));
  }
  if (process.env.APPDATA) {
    roots.push(path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs'));
  }
  return roots;
}

function listApps() {
  if (appListCache) return appListCache;
  if (!IS_WIN) {
    appListCache = native.listApps();
    return appListCache;
  }

  const found = [];
  const seen = new Set();

  const walk = (dir, depth) => {
    if (depth > 4) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, depth + 1);
      } else if (entry.name.toLowerCase().endsWith('.lnk')) {
        if (/uninstall|卸载|帮助|readme|网址/i.test(entry.name)) continue;
        if (seen.has(full)) continue;
        seen.add(full);
        found.push({ name: entry.name.slice(0, -4), path: full });
      }
    }
  };

  for (const root of startMenuRoots()) walk(root, 0);
  found.sort((a, b) => a.name.localeCompare(b.name, app.getLocale()));
  appListCache = found.slice(0, 800);
  return appListCache;
}

/* ------------------------------------------------------------------ */
/* window / tray                                                       */
/* ------------------------------------------------------------------ */

function clampPosition(x, y) {
  const displays = screen.getAllDisplays();
  const cx = x + WIN_W / 2;
  const cy = y + 40;
  let target = screen.getPrimaryDisplay();
  let best = Infinity;
  for (const display of displays) {
    const a = display.workArea;
    const dx = Math.max(a.x - cx, 0, cx - (a.x + a.width));
    const dy = Math.max(a.y - cy, 0, cy - (a.y + a.height));
    const dist = dx * dx + dy * dy;
    if (dist < best) {
      best = dist;
      target = display;
    }
  }
  const area = target.workArea;
  const maxX = area.x + Math.max(0, area.width - WIN_W);
  const maxY = area.y + Math.max(0, area.height - WIN_H);
  return {
    x: Math.round(Math.min(Math.max(x, area.x), maxX)),
    y: Math.round(Math.min(Math.max(y, area.y), maxY)),
  };
}

function placeWindow(forceCenter = false) {
  if (!win || win.isDestroyed()) return;
  const saved = settings().windowPos;
  let pos;
  if (!forceCenter && saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
    pos = clampPosition(saved.x, saved.y);
  } else {
    const area = screen.getPrimaryDisplay().workArea;
    pos = clampPosition(area.x + (area.width - WIN_W) / 2, area.y);
  }
  win.setBounds({ x: pos.x, y: pos.y, width: WIN_W, height: WIN_H }, false);
}

function createWindow() {
  win = new BrowserWindow({
    width: WIN_W,
    height: WIN_H,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: false,
    showInactive: true,
    icon: APP_ICON,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });

  win.setAlwaysOnTop(true, 'floating');
  win.setIgnoreMouseEvents(true, { forward: true });
  try {
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  } catch {}
  win.removeMenu();
  placeWindow();

  win.loadFile(path.join(__dirname, 'src', 'index.html'), {
    query: { lang: uiLanguage() },
  });

  win.once('ready-to-show', () => {
    win.showInactive();
    lastStats = collectStats();
  });

  win.on('show', refreshTrayMenu);
  win.on('hide', refreshTrayMenu);
  win.on('closed', () => {
    win = null;
  });

  if (isDev) {
    win.webContents.on('console-message', (event) => {
      const msg = event && event.message;
      if (msg) console.log('[renderer]', msg);
    });
    win.webContents.on('before-input-event', (event, input) => {
      if (input.key === 'F12') {
        win.webContents.openDevTools({ mode: 'detach' });
        event.preventDefault();
      }
    });
  }
}

function showIsland() {
  if (!win || win.isDestroyed()) return;
  placeWindow();
  userHidden = false;
  autoHidden = false;
  fsOverride = fullscreenNow;
  win.showInactive();
  refreshTrayMenu();
}

function hideIsland() {
  if (!win || win.isDestroyed()) return;
  userHidden = true;
  autoHidden = false;
  win.hide();
  refreshTrayMenu();
}

function toggleIsland() {
  if (!win || win.isDestroyed()) return;
  if (win.isVisible()) hideIsland();
  else showIsland();
}

function resetPosition() {
  writeSettings({ windowPos: null });
  placeWindow(true);
}

function openNotes() {
  showIsland();
  if (win && !win.isDestroyed()) win.webContents.send('island:open-page', 'notes');
}

function toggleQuit() {
  app.quit();
}

function openDataFolder() {
  try {
    shell.openPath(app.getPath('userData'));
  } catch (err) {
    console.error('[folder]', err.message);
  }
}

function buildTrayMenu() {
  const template = [
    {
      label: win && win.isVisible() ? mt('tray.hide') : mt('tray.show'),
      click: toggleIsland,
    },
    { label: mt('tray.notes'), click: openNotes },
    { type: 'separator' },
    { label: mt('tray.center'), click: () => { resetPosition(); showIsland(); } },
    { label: mt('tray.dataFolder'), click: openDataFolder },
    {
      label: mt('tray.autoStart'),
      type: 'checkbox',
      checked: autoStartEnabled(),
      click: (item) => {
        applyAutoStart(item.checked);
        refreshTrayMenu();
      },
    },
    { type: 'separator' },
  ];

  if (isDev) {
    template.push({
      label: mt('tray.devTools'),
      click: () => win?.webContents.openDevTools({ mode: 'detach' }),
    });
    template.push({
      label: mt('tray.reload'),
      click: () => win?.webContents.reload(),
    });
    template.push({ type: 'separator' });
  }

  template.push({ label: mt('tray.quit'), click: toggleQuit });
  return Menu.buildFromTemplate(template);
}

function refreshTrayMenu() {
  if (tray) tray.setContextMenu(buildTrayMenu());
  if (tray) tray.setToolTip(mt('tray.tooltip'));
}

function createTray() {
  let image = nativeImage.createEmpty();
  try {
    image = nativeImage.createFromPath(TRAY_ICON);
    if (IS_MAC) image.setTemplateImage(true);
  } catch {}
  tray = new Tray(image);
  tray.setToolTip(mt('tray.tooltip'));
  refreshTrayMenu();
  tray.on('click', toggleIsland);
  tray.on('double-click', showIsland);
}

/* ------------------------------------------------------------------ */
/* notifications                                                       */
/* ------------------------------------------------------------------ */

function notify(title, body) {
  try {
    const n = new Notification({ title, body, icon: APP_ICON });
    n.on('click', showIsland);
    n.show();
  } catch (err) {
    console.error('[notify]', err.message);
  }
}

/* ------------------------------------------------------------------ */
/* ipc                                                                 */
/* ------------------------------------------------------------------ */

function startLinuxClickThrough() {
  if (!IS_LINUX) return;
  setInterval(() => {
    if (!win || win.isDestroyed() || !win.isVisible()) return;
    const rect = linuxHitRect || { x: 0, y: 0, width: WIN_W, height: 64 };
    const [wx, wy] = win.getPosition();
    const point = screen.getCursorScreenPoint();
    const inside =
      point.x >= wx + rect.x - 2 &&
      point.x <= wx + rect.x + rect.width + 2 &&
      point.y >= wy + rect.y - 2 &&
      point.y <= wy + rect.y + rect.height + 2;
    if (inside === linuxPointerInside) return;
    linuxPointerInside = inside;
    win.setIgnoreMouseEvents(!inside, { forward: true });
  }, 90);
}

function registerIpc() {
  ipcMain.on('island:pointer', (event, ignore) => {
    if (!win || win.isDestroyed() || event.sender !== win.webContents) return;
    // Linux cannot forward mouse moves through an ignored window; the main
    // process watches the cursor instead (startLinuxClickThrough).
    if (IS_LINUX) return;
    win.setIgnoreMouseEvents(!!ignore, { forward: true });
  });

  ipcMain.on('island:hit-rect', (event, rect) => {
    if (!win || win.isDestroyed() || event.sender !== win.webContents) return;
    if (!rect || typeof rect !== 'object') return;
    const num = (value, max) => {
      const n = Number(value);
      if (!Number.isFinite(n)) return 0;
      return Math.max(0, Math.min(max, Math.round(n)));
    };
    linuxHitRect = {
      x: num(rect.x, WIN_W),
      y: num(rect.y, WIN_H),
      width: num(rect.width, WIN_W),
      height: num(rect.height, WIN_H),
    };
  });

  ipcMain.on('island:focusable', (event, focusable) => {
    if (!win || win.isDestroyed() || event.sender !== win.webContents) return;
    const next = !!focusable;
    try {
      win.setFocusable(next);
      if (!next) win.blur();
    } catch {}
  });

  ipcMain.on('island:drag-start', (event) => {
    if (!win || win.isDestroyed() || event.sender !== win.webContents) return;
    try {
      const cursor = screen.getCursorScreenPoint();
      const [wx, wy] = win.getPosition();
      dragOffset = { x: cursor.x - wx, y: cursor.y - wy };
    } catch {}
  });

  ipcMain.on('island:drag-move', (event) => {
    if (!win || win.isDestroyed() || event.sender !== win.webContents || !dragOffset) return;
    try {
      const cursor = screen.getCursorScreenPoint();
      const pos = clampPosition(cursor.x - dragOffset.x, cursor.y - dragOffset.y);
      win.setPosition(pos.x, pos.y, false);
    } catch {}
  });

  ipcMain.on('island:drag-end', (event) => {
    if (!win || win.isDestroyed() || event.sender !== win.webContents) return;
    dragOffset = null;
    const [x, y] = win.getPosition();
    writeSettings({ windowPos: { x, y } });
  });

  ipcMain.handle('island:initial', () => ({
    media: lastMedia,
    stats: lastStats || collectStats(),
    version: app.getVersion(),
    language: uiLanguage(),
    platform: process.platform,
    wayland: IS_LINUX && !!process.env.WAYLAND_DISPLAY,
  }));

  ipcMain.handle('media:command', async (_event, payload = {}) => {
    const action = payload.action;
    if (!['toggle', 'next', 'prev', 'seek'].includes(action)) return { ok: false };
    try {
      const res = await platformRequest(action, {
        position: Number(payload.position) || 0,
        timeout: 10000,
      });
      requestPoll(120);
      return { ok: !!(res && res.commandOk) };
    } catch (err) {
      console.error('[command]', err.message);
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('settings:get', () => settings());

  ipcMain.handle('settings:set', async (_event, patch = {}) => {
    const allowed = [
      'fullscreenHide',
      'lyrics',
      'weather',
      'clipboardHistory',
      'batteryAlerts',
      'wheelVolume',
      'accent',
      'language',
      'doubaoVoice',
      'doubaoShortcut',
      'doubaoMode',
      'doubaoHoldMs',
      'doubaoFocus',
    ];
    const next = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(patch, key)) next[key] = patch[key];
    }
    if (Object.prototype.hasOwnProperty.call(next, 'language')) {
      const value = next.language;
      if (value !== 'auto' && !LANG_CODES.includes(value)) delete next.language;
    }
    if (Object.prototype.hasOwnProperty.call(next, 'doubaoVoice')) {
      next.doubaoVoice = !!next.doubaoVoice;
    }
    if (Object.prototype.hasOwnProperty.call(next, 'doubaoFocus')) {
      next.doubaoFocus = !!next.doubaoFocus;
    }
    if (Object.prototype.hasOwnProperty.call(next, 'doubaoShortcut')) {
      const value = String(next.doubaoShortcut || '').trim();
      if (!parseAccelerator(value) || isReservedAccelerator(value)) delete next.doubaoShortcut;
      else next.doubaoShortcut = value;
    }
    if (Object.prototype.hasOwnProperty.call(next, 'doubaoMode')) {
      if (!['hold', 'tap'].includes(next.doubaoMode)) delete next.doubaoMode;
    }
    if (Object.prototype.hasOwnProperty.call(next, 'doubaoHoldMs')) {
      const value = Number(next.doubaoHoldMs);
      if (!Number.isFinite(value)) delete next.doubaoHoldMs;
      else next.doubaoHoldMs = Math.max(600, Math.min(1500, Math.round(value / 100) * 100));
    }
    if (Object.prototype.hasOwnProperty.call(patch, 'autoStart')) {
      applyAutoStart(!!patch.autoStart);
    }
    if (
      voiceHeld &&
      (next.doubaoVoice === false || next.doubaoShortcut || next.doubaoMode === 'tap')
    ) {
      await releaseHeldVoice();
    }
    const merged = writeSettings(next);

    if (Object.prototype.hasOwnProperty.call(next, 'language')) {
      refreshTrayMenu();
      fetchWeather().then(broadcastStats);
    }
    if (Object.prototype.hasOwnProperty.call(next, 'weather') && next.weather) {
      fetchWeather().then(broadcastStats);
    }
    if (Object.prototype.hasOwnProperty.call(next, 'fullscreenHide') && !next.fullscreenHide && autoHidden) {
      autoHidden = false;
      if (!userHidden) showIsland();
    }

    return merged;
  });

  ipcMain.handle('doubao:status', async () => {
    if (!IS_WIN) return { supported: false, running: false };
    return { supported: true, running: await doubaoRunning(true) };
  });

  ipcMain.handle('doubao:voice', (_event, payload = {}) =>
    queueVoiceJob(() => handleDoubaoVoice(payload)),
  );

  ipcMain.handle('shortcuts:suspend', () => {
    globalShortcut.unregisterAll();
    return true;
  });

  ipcMain.handle('shortcuts:resume', () => {
    registerAppShortcuts();
    return true;
  });

  ipcMain.handle('autostart:get', () => autoStartEnabled());

  ipcMain.handle('autostart:set', (_event, enabled) => {
    applyAutoStart(!!enabled);
    return autoStartEnabled();
  });

  ipcMain.handle('data:get', () => ({
    notes: getStore().notes,
    todos: getStore().todos,
    clipboard: getStore().clipboard,
  }));

  ipcMain.handle('data:save', (_event, payload = {}) => {
    const s = getStore();
    if (Array.isArray(payload.notes)) {
      s.notes = payload.notes.slice(0, 200).map((n) => ({
        id: String(n.id || `n${Date.now()}`).slice(0, 48),
        title: String(n.title || '').slice(0, 120),
        body: String(n.body || '').slice(0, 20000),
        updatedAt: Number(n.updatedAt) || Date.now(),
      }));
    }
    if (Array.isArray(payload.todos)) {
      s.todos = payload.todos.slice(0, 500).map((t) => ({
        id: String(t.id || `t${Date.now()}`).slice(0, 48),
        text: String(t.text || '').slice(0, 500),
        done: !!t.done,
        createdAt: Number(t.createdAt) || Date.now(),
      }));
    }
    scheduleStoreSave();
    return true;
  });

  ipcMain.handle('clipboard:copy', (_event, text) => {
    const value = String(text || '');
    if (!value) return false;
    try {
      clipboard.writeText(value);
    } catch {}
    lastClipText = value;
    addClipboardItem(value);
    return true;
  });

  ipcMain.handle('clipboard:clear', () => {
    const s = getStore();
    s.clipboard = [];
    scheduleStoreSave();
    if (win && !win.isDestroyed()) win.webContents.send('clipboard:update', []);
    return true;
  });

  ipcMain.handle('clipboard:remove', (_event, id) => {
    const s = getStore();
    s.clipboard = s.clipboard.filter((item) => item.id !== id);
    scheduleStoreSave();
    if (win && !win.isDestroyed()) win.webContents.send('clipboard:update', s.clipboard);
    return true;
  });

  ipcMain.handle('lyrics:get', async (_event, payload = {}) => {
    if (!settings().lyrics) return null;
    const title = String(payload.title || '').slice(0, 120).trim();
    const artist = String(payload.artist || '').slice(0, 120).trim();
    if (!title) return null;
    try {
      return await fetchLyrics(title, artist);
    } catch {
      return null;
    }
  });

  ipcMain.handle('volume:get', () => getVolume());

  ipcMain.handle('volume:set', async (_event, payload = {}) => {
    const volume = Math.max(0, Math.min(100, Math.round(Number(payload.volume) || 0)));
    try {
      const res = await platformRequest('volumeSet', { position: volume, timeout: 6000 });
      if (res && res.volume !== undefined) {
        volumeCache = { volume: Number(res.volume) || volume, muted: !!res.muted };
      } else {
        volumeCache = { volume, muted: false };
      }
      return { ok: true, ...volumeCache };
    } catch (err) {
      return { ok: false, ...volumeCache };
    }
  });

  ipcMain.handle('volume:toggle', async () => {
    try {
      const res = await platformRequest('volumeToggle', { timeout: 6000 });
      if (res && res.volume !== undefined) {
        volumeCache = { volume: Number(res.volume) || 0, muted: !!res.muted };
      }
      return { ok: true, ...volumeCache };
    } catch (err) {
      return { ok: false, ...volumeCache };
    }
  });

  ipcMain.handle('apps:list', () => listApps());

  ipcMain.handle('apps:open', async (_event, filePath) => {
    const list = listApps();
    const hit = list.find((item) => item.path === filePath);
    if (!hit) return { ok: false };
    if (!IS_WIN) return native.openApp(hit, shell);
    const error = await shell.openPath(hit.path);
    return { ok: !error, error };
  });

  ipcMain.on('app:notify', (_event, payload = {}) => {
    const title = String(payload.title || mt('app.name')).slice(0, 80);
    const body = String(payload.body || '').slice(0, 200);
    notify(title, body);
  });

  ipcMain.handle('window:reset-position', () => {
    resetPosition();
    return true;
  });

  ipcMain.on('window:open-data', openDataFolder);

  ipcMain.handle('stats:get', () => lastStats || collectStats());

  ipcMain.on('island:hide', hideIsland);
  ipcMain.on('island:quit', toggleQuit);
}

/* ------------------------------------------------------------------ */
/* lifecycle                                                           */
/* ------------------------------------------------------------------ */

function registerAppShortcuts() {
  globalShortcut.unregisterAll();
  const hotkeyD = globalShortcut.register('Alt+Shift+D', toggleIsland);
  if (!hotkeyD) console.error('[shortcut] failed to register Alt+Shift+D');
  const hotkeyN = globalShortcut.register('Alt+Shift+N', openNotes);
  if (!hotkeyN) console.error('[shortcut] failed to register Alt+Shift+N');
  return hotkeyD && hotkeyN;
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', showIsland);

  app.whenReady().then(() => {
    if (IS_WIN) {
      try {
        app.setAppUserModelId('com.dynamicisland.desktop');
      } catch {}
    }

    registerIpc();
    maybeChooseFirstRunLanguage();
    createWindow();
    startLinuxClickThrough();
    createTray();

    registerAppShortcuts();

    screen.on('display-metrics-changed', () => placeWindow());
    screen.on('display-added', () => placeWindow());
    screen.on('display-removed', () => placeWindow());

    lastClipText = (() => {
      try {
        return clipboard.readText();
      } catch {
        return '';
      }
    })();
    lastStats = collectStats();

    pollBattery();
    batteryTimer = setInterval(pollBattery, 60000);
    statsTimer = setInterval(broadcastStats, 2000);
    mediaTimer = setTimeout(pollMedia, 400);
    netTimer = setTimeout(pollNet, 1200);
    fsTimer = setTimeout(pollFullscreen, 2500);
    clipTimer = setTimeout(pollClipboard, 2000);
    weatherTimer = setTimeout(weatherLoop, 3000);
    gpuTimer = setTimeout(pollGpu, 1500);
    getVolume();

    app.on('activate', showIsland);
  });

  app.on('before-quit', () => {
    stopped = true;
    clearTimeout(mediaTimer);
    clearInterval(statsTimer);
    clearInterval(batteryTimer);
    clearTimeout(netTimer);
    clearTimeout(fsTimer);
    clearTimeout(clipTimer);
    clearTimeout(weatherTimer);
    clearTimeout(gpuTimer);
    clearTimeout(storeTimer);
    saveStoreNow();
    releaseHeldVoiceSync();
    globalShortcut.unregisterAll();
    stopHost();
  });

  app.on('window-all-closed', () => {
    // keep running in the tray
  });
}
