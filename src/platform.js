/* SPDX-License-Identifier: Apache-2.0 */
/*
 * Native integrations for Linux and macOS.
 *
 * Windows keeps using the PowerShell SMTC host. This module provides the same
 * small request shapes with platform tools that are commonly available:
 * playerctl (MPRIS), osascript (AppleScript), pactl / amixer, pmset, netstat,
 * /proc/net/dev, and desktop entry files.
 *
 * Every function is best-effort: a missing tool returns an empty result instead
 * of throwing, so the island can keep running on a minimal desktop.
 */
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');

const IS_MAC = process.platform === 'darwin';
const IS_LINUX = process.platform === 'linux';
const FIELD = '\u001f';
const MEDIA_FORMAT = [
  '{{status}}',
  '{{title}}',
  '{{artist}}',
  '{{album}}',
  '{{mpris:artUrl}}',
  '{{position}}',
  '{{mpris:length}}',
  '{{playerName}}',
].join(FIELD);

let playerctlMissing = false;
let macMediaApp = '';
let macMediaErrorAt = 0;

function run(command, args, timeout = 8000) {
  return new Promise((resolve) => {
    execFile(
      command,
      args,
      { timeout, windowsHide: true, maxBuffer: 4 * 1024 * 1024 },
      (error, stdout, stderr) => {
        resolve({
          ok: !error,
          stdout: String(stdout || ''),
          stderr: String(stderr || ''),
          code: error && typeof error.code === 'number' ? error.code : 0,
          missing: !!(error && error.code === 'ENOENT'),
        });
      }
    );
  });
}

function number(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/* ------------------------------------------------------------------ */
/* album art                                                           */
/* ------------------------------------------------------------------ */

const MIME_BY_EXT = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
};

async function artworkDataUrl(value) {
  const url = String(value || '').trim();
  if (!url) return null;
  if (url.startsWith('data:image/')) return url.slice(0, 4 * 1024 * 1024);
  try {
    if (url.startsWith('file://')) {
      const file = decodeURIComponent(new URL(url).pathname);
      const stat = fs.statSync(file);
      if (!stat.isFile() || stat.size > 3 * 1024 * 1024) return null;
      const mime = MIME_BY_EXT[path.extname(file).toLowerCase()] || 'image/jpeg';
      return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
    }
    if (/^https?:/i.test(url)) {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) return null;
      const type = String(res.headers.get('content-type') || '');
      if (!type.startsWith('image/')) return null;
      const bytes = Buffer.from(await res.arrayBuffer());
      if (bytes.length > 3 * 1024 * 1024) return null;
      return `data:${type.split(';')[0]};base64,${bytes.toString('base64')}`;
    }
  } catch {}
  return null;
}

/* ------------------------------------------------------------------ */
/* media                                                               */
/* ------------------------------------------------------------------ */

async function linuxMediaStatus(options = {}) {
  if (playerctlMissing) return { available: false };
  const result = await run('playerctl', ['metadata', '--format', MEDIA_FORMAT], 4000);
  if (result.missing) {
    playerctlMissing = true;
    return { available: false };
  }
  if (!result.ok) return { available: false };

  const line = result.stdout.split(/\r?\n/).find((row) => row.trim()) || '';
  if (!line) return { available: false };
  const parts = line.split(FIELD);
  if (parts.length < 7) return { available: false };

  const status = String(parts[0] || '').toLowerCase();
  const title = String(parts[1] || '').trim();
  const artist = String(parts[2] || '').trim();
  const album = String(parts[3] || '').trim();
  const artUrl = String(parts[4] || '').trim();
  const position = number(parts[5]) / 1e6;
  const duration = number(parts[6]) / 1e6;
  const app = String(parts[7] || '').trim() || 'playerctl';

  if (!title && !artist && status === 'stopped') return { available: false };
  return {
    available: true,
    title,
    artist,
    album,
    app,
    position: Math.max(0, position),
    duration: Math.max(0, duration),
    isPlaying: status === 'playing',
    canPrev: true,
    canNext: true,
    art: options.wantArt ? await artworkDataUrl(artUrl) : null,
  };
}

async function linuxMediaCommand(action, position) {
  const commands = { toggle: 'play-pause', next: 'next', prev: 'previous' };
  if (action === 'seek') {
    const seconds = Math.max(0, number(position));
    const result = await run('playerctl', ['position', String(seconds)], 8000);
    return { commandOk: result.ok };
  }
  const command = commands[action];
  if (!command) return { commandOk: false };
  const result = await run('playerctl', [command], 8000);
  return { commandOk: result.ok };
}

function appleScript(lines) {
  return lines.join('\n');
}

async function processRunning(name) {
  const result = await run('pgrep', ['-x', name], 2500);
  return result.ok && result.stdout.trim().length > 0;
}

async function macAppState(app) {
  if (!(await processRunning(app))) return null;
  const script =
    app === 'Spotify'
      ? appleScript([
          'tell application "Spotify"',
          '  if player state is stopped then return ""',
          '  set playing to (player state is playing)',
          '  set p to player position',
          '  set d to (duration of current track) / 1000',
          '  return "Spotify" & tab & playing & tab & (name of current track) & tab & (artist of current track) & tab & (album of current track) & tab & p & tab & d',
          'end tell',
        ])
      : appleScript([
          'tell application "Music"',
          '  if player state is stopped then return ""',
          '  set playing to (player state is playing)',
          '  set p to player position',
          '  set d to duration of current track',
          '  return "Music" & tab & playing & tab & (name of current track) & tab & (artist of current track) & tab & (album of current track) & tab & p & tab & d',
          'end tell',
        ]);

  const result = await run('osascript', ['-e', script], 6000);
  if (!result.ok || !result.stdout.trim()) return null;
  const parts = result.stdout.trim().split('\t');
  if (parts.length < 7) return null;
  return {
    app: parts[0],
    isPlaying: String(parts[1]).toLowerCase() === 'true',
    title: parts[2],
    artist: parts[3],
    album: parts[4],
    position: Math.max(0, number(parts[5])),
    duration: Math.max(0, number(parts[6])),
  };
}

async function macMediaStatus() {
  if (Date.now() - macMediaErrorAt < 30000) return { available: false };
  let info = null;
  try {
    if (await processRunning('Spotify')) info = await macAppState('Spotify');
    if (!info && (await processRunning('Music'))) info = await macAppState('Music');
  } catch (err) {
    macMediaErrorAt = Date.now();
    return { available: false };
  }
  if (!info) {
    macMediaApp = '';
    return { available: false };
  }
  macMediaApp = info.app;
  return {
    available: true,
    title: info.title,
    artist: info.artist,
    album: info.album,
    app: info.app,
    position: info.position,
    duration: info.duration,
    isPlaying: info.isPlaying,
    canPrev: true,
    canNext: true,
    art: null,
  };
}

async function macMediaCommand(action, position) {
  let app = macMediaApp;
  if (!app) {
    if (await processRunning('Spotify')) app = 'Spotify';
    else if (await processRunning('Music')) app = 'Music';
  }
  if (!app) return { commandOk: false };

  const commands = { toggle: 'playpause', next: 'next track', prev: 'previous track' };
  let script;
  if (action === 'seek') {
    const seconds = Math.max(0, number(position));
    script = `tell application "${app}" to set player position to ${seconds.toFixed(2)}`;
  } else {
    const command = commands[action];
    if (!command) return { commandOk: false };
    script = `tell application "${app}" to ${command}`;
  }
  const result = await run('osascript', ['-e', script], 8000);
  return { commandOk: result.ok };
}

async function getMediaStatus(options = {}) {
  if (IS_LINUX) return linuxMediaStatus(options);
  if (IS_MAC) return macMediaStatus();
  return { available: false };
}

async function mediaCommand(action, position) {
  if (IS_LINUX) return linuxMediaCommand(action, position);
  if (IS_MAC) return macMediaCommand(action, position);
  return { commandOk: false };
}

/* ------------------------------------------------------------------ */
/* battery                                                             */
/* ------------------------------------------------------------------ */

function linuxBattery() {
  const root = '/sys/class/power_supply';
  let names = [];
  try {
    names = fs.readdirSync(root).filter((name) => /^BAT/i.test(name));
  } catch {
    return { present: false };
  }
  for (const name of names) {
    const dir = path.join(root, name);
    const read = (file) => {
      try {
        return fs.readFileSync(path.join(dir, file), 'utf8').trim();
      } catch {
        return '';
      }
    };
    const status = read('status');
    let percent = number(read('capacity'), NaN);
    if (!Number.isFinite(percent)) {
      const now = number(read('energy_now'), 0) || number(read('charge_now'), 0);
      const full = number(read('energy_full'), 0) || number(read('charge_full'), 0);
      if (full > 0) percent = (now / full) * 100;
    }
    if (!Number.isFinite(percent)) continue;
    return {
      present: true,
      percent: Math.max(0, Math.min(100, percent)),
      charging: /charging/i.test(status),
      status,
    };
  }
  return { present: false };
}

async function macBattery() {
  const result = await run('pmset', ['-g', 'batt'], 5000);
  if (!result.ok) return { present: false };
  const line = result.stdout.split(/\r?\n/).find((row) => /InternalBattery|Battery/i.test(row)) || '';
  const percentMatch = line.match(/(\d{1,3})%/);
  if (!percentMatch) return { present: false };
  return {
    present: true,
    percent: number(percentMatch[1]),
    charging: /charging|charged|AC Power/i.test(line),
    status: line,
  };
}

async function getBatteryInfo() {
  if (IS_LINUX) return linuxBattery();
  if (IS_MAC) return macBattery();
  return { present: false };
}

/* ------------------------------------------------------------------ */
/* network                                                             */
/* ------------------------------------------------------------------ */

function linuxNet() {
  try {
    const text = fs.readFileSync('/proc/net/dev', 'utf8');
    let rx = 0;
    let tx = 0;
    for (const row of text.split(/\r?\n/).slice(2)) {
      const idx = row.indexOf(':');
      if (idx === -1) continue;
      const name = row.slice(0, idx).trim();
      if (!name || name === 'lo') continue;
      const values = row.slice(idx + 1).trim().split(/\s+/).map((v) => number(v));
      rx += values[0] || 0;
      tx += values[8] || 0;
    }
    return { rx, tx };
  } catch {
    return null;
  }
}

async function macNet() {
  const result = await run('netstat', ['-ibn'], 5000);
  if (!result.ok) return null;
  const rows = result.stdout.split(/\r?\n/).filter(Boolean);
  if (!rows.length) return null;
  const header = rows[0].trim().split(/\s+/);
  const rxIndex = header.indexOf('Ibytes');
  const txIndex = header.indexOf('Obytes');
  if (rxIndex === -1 || txIndex === -1) return null;

  const byName = new Map();
  for (const row of rows.slice(1)) {
    const cols = row.trim().split(/\s+/);
    const name = cols[0];
    if (!name || name === 'lo0') continue;
    byName.set(name, {
      rx: number(cols[rxIndex]),
      tx: number(cols[txIndex]),
    });
  }
  let rx = 0;
  let tx = 0;
  for (const value of byName.values()) {
    rx += value.rx;
    tx += value.tx;
  }
  return { rx, tx };
}

async function getNetCounters() {
  if (IS_LINUX) return linuxNet();
  if (IS_MAC) return macNet();
  return null;
}

/* ------------------------------------------------------------------ */
/* GPU                                                                 */
/* ------------------------------------------------------------------ */

function linuxGpu() {
  try {
    const root = '/sys/class/drm';
    const cards = fs.readdirSync(root).filter((name) => /^card\d+$/.test(name));
    for (const card of cards) {
      const base = path.join(root, card, 'device');
      const busy = path.join(base, 'gpu_busy_percent');
      if (!fs.existsSync(busy)) continue;
      const utilization = number(fs.readFileSync(busy, 'utf8').trim());
      let name = 'GPU';
      try {
        const uevent = fs.readFileSync(path.join(base, 'uevent'), 'utf8');
        const driver = (uevent.match(/^DRIVER=(.+)$/m) || [])[1];
        if (driver) name = driver.toUpperCase() === 'AMDGPU' ? 'AMD GPU' : driver;
      } catch {}
      return { name, utilization: Math.max(0, Math.min(100, utilization)) };
    }
  } catch {}
  return null;
}

async function nvidiaGpu() {
  const result = await run(
    'nvidia-smi',
    ['--query-gpu=name,utilization.gpu', '--format=csv,noheader,nounits'],
    4000
  );
  if (!result.ok) return null;
  const line = result.stdout.split(/\r?\n/).find((row) => row.trim());
  if (!line) return null;
  const [name, utilization] = line.split(',').map((v) => v.trim());
  return {
    name: name || 'NVIDIA GPU',
    utilization: Math.max(0, Math.min(100, number(utilization))),
  };
}

async function getGpuInfo() {
  if (IS_LINUX) return linuxGpu() || (await nvidiaGpu());
  return null;
}

/* ------------------------------------------------------------------ */
/* fullscreen                                                          */
/* ------------------------------------------------------------------ */

async function linuxFullscreen(area) {
  const active = await run('xprop', ['-root', '_NET_ACTIVE_WINDOW'], 3000);
  if (!active.ok) return false;
  const idMatch = active.stdout.match(/0x[0-9a-f]+/i);
  if (!idMatch) return false;

  const state = await run('xprop', ['-id', idMatch[0], '_NET_WM_STATE'], 3000);
  if (state.ok) {
    if (state.stdout.includes('_NET_WM_STATE_FULLSCREEN')) return true;
    if (state.stdout.includes('_NET_WM_STATE_MAXIMIZED')) return false;
  }

  const info = await run('xwininfo', ['-id', idMatch[0]], 3000);
  if (!info.ok) return false;
  const width = number((info.stdout.match(/Width:\s*(\d+)/) || [])[1]);
  const height = number((info.stdout.match(/Height:\s*(\d+)/) || [])[1]);
  if (!width || !height) return false;
  if (!area || !area.width || !area.height) return width >= 1200 && height >= 700;
  return width >= area.width - 2 && height >= area.height - 2;
}

async function isFullscreen(area) {
  if (IS_LINUX) return linuxFullscreen(area);
  return false;
}

/* ------------------------------------------------------------------ */
/* volume                                                              */
/* ------------------------------------------------------------------ */

async function macVolume() {
  const result = await run(
    'osascript',
    ['-e', 'return (output volume of (get volume settings)) & tab & (output muted of (get volume settings))'],
    4000
  );
  if (!result.ok) return { volume: 50, muted: false };
  const [volume, muted] = result.stdout.trim().split('\t');
  return { volume: Math.max(0, Math.min(100, number(volume, 50))), muted: muted === 'true' };
}

async function linuxVolume() {
  const result = await run('pactl', ['get-sink-volume', '@DEFAULT_SINK@'], 4000);
  if (result.ok) {
    const percent = (result.stdout.match(/(\d{1,3})%/) || [])[1];
    const mute = await run('pactl', ['get-sink-mute', '@DEFAULT_SINK@'], 3000);
    return {
      volume: Math.max(0, Math.min(100, number(percent, 50))),
      muted: /Mute:\s*yes/i.test(mute.stdout),
    };
  }
  const amixer = await run('amixer', ['get', 'Master'], 4000);
  if (amixer.ok) {
    const percent = (amixer.stdout.match(/\[(\d{1,3})%\]/) || [])[1];
    return {
      volume: Math.max(0, Math.min(100, number(percent, 50))),
      muted: /\[off\]/i.test(amixer.stdout),
    };
  }
  return { volume: 50, muted: false };
}

async function getVolume() {
  if (IS_MAC) return macVolume();
  if (IS_LINUX) return linuxVolume();
  return { volume: 50, muted: false };
}

async function setVolume(volume) {
  const value = Math.max(0, Math.min(100, Math.round(number(volume, 50))));
  if (IS_MAC) {
    await run('osascript', ['-e', `set volume output volume ${value}`], 4000);
    return { ok: true, volume: value, muted: false };
  }
  if (IS_LINUX) {
    let result = await run('pactl', ['set-sink-volume', '@DEFAULT_SINK@', `${value}%`], 4000);
    if (!result.ok) result = await run('amixer', ['-q', 'set', 'Master', `${value}%`], 4000);
    return { ok: result.ok, volume: value, muted: false };
  }
  return { ok: false, volume: value, muted: false };
}

async function toggleVolume() {
  if (IS_MAC) {
    await run(
      'osascript',
      [
        '-e',
        'set m to output muted of (get volume settings)\nset volume output muted (not m)\nreturn (output volume of (get volume settings)) & tab & (output muted of (get volume settings))',
      ],
      4000
    );
    return { ok: true, ...(await macVolume()) };
  }
  if (IS_LINUX) {
    let result = await run('pactl', ['set-sink-mute', '@DEFAULT_SINK@', 'toggle'], 4000);
    if (!result.ok) result = await run('amixer', ['-q', 'set', 'Master', 'toggle'], 4000);
    return { ok: result.ok, ...(await linuxVolume()) };
  }
  return { ok: false, volume: 50, muted: false };
}

/* ------------------------------------------------------------------ */
/* application launcher                                                */
/* ------------------------------------------------------------------ */

function readDesktopEntry(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
  let inEntry = false;
  const values = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('[')) {
      inEntry = line === '[Desktop Entry]';
      continue;
    }
    if (!inEntry) continue;
    const idx = line.indexOf('=');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    if (!Object.prototype.hasOwnProperty.call(values, key)) values[key] = line.slice(idx + 1).trim();
  }
  if (values.Type && values.Type !== 'Application') return null;
  if (values.NoDisplay === 'true' || values.Hidden === 'true') return null;
  const name = values.Name || '';
  if (!name || /uninstall|remove|readme|help/i.test(name)) return null;
  return { name, exec: values.Exec || '', terminal: values.Terminal === 'true' };
}

function linuxApps() {
  const home = os.homedir();
  const roots = [
    '/usr/share/applications',
    '/usr/local/share/applications',
    '/var/lib/flatpak/exports/share/applications',
    path.join(home, '.local', 'share', 'applications'),
    path.join(home, '.local', 'share', 'flatpak', 'exports', 'share', 'applications'),
  ];
  const found = [];
  const seen = new Set();

  const walk = (dir, depth, root) => {
    if (depth > 3) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full, depth + 1, root);
      } else if (entry.name.toLowerCase().endsWith('.desktop')) {
        if (seen.has(full)) continue;
        const item = readDesktopEntry(full);
        if (!item) continue;
        seen.add(full);
        const id = path.relative(root, full).replace(/\\/g, '-').replace(/\.desktop$/i, '');
        found.push({ ...item, path: full, desktopId: id });
      }
    }
  };

  for (const root of roots) walk(root, 0, root);
  found.sort((a, b) => a.name.localeCompare(b.name));
  return found.slice(0, 800);
}

function macApps() {
  const roots = [
    '/Applications',
    '/System/Applications',
    path.join(os.homedir(), 'Applications'),
  ];
  const found = [];
  const seen = new Set();

  const walk = (dir, depth) => {
    if (depth > 2) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const full = path.join(dir, entry.name);
      if (entry.name.toLowerCase().endsWith('.app')) {
        if (seen.has(full)) continue;
        seen.add(full);
        const name = entry.name.slice(0, -4);
        if (/uninstall|remove|readme|help/i.test(name)) continue;
        found.push({ name, path: full });
      } else {
        walk(full, depth + 1);
      }
    }
  };

  for (const root of roots) walk(root, 0);
  found.sort((a, b) => a.name.localeCompare(b.name));
  return found.slice(0, 800);
}

function listApps() {
  if (IS_LINUX) return linuxApps();
  if (IS_MAC) return macApps();
  return [];
}

async function openApp(item, shell) {
  if (!item || !item.path) return { ok: false };
  if (IS_LINUX) {
    let result = await run('gio', ['launch', item.path], 10000);
    if (!result.ok && item.desktopId) {
      result = await run('gtk-launch', [item.desktopId], 10000);
    }
    if (result.ok) return { ok: true };
  }
  try {
    const error = await shell.openPath(item.path);
    return { ok: !error, error };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

module.exports = {
  getMediaStatus,
  mediaCommand,
  getBatteryInfo,
  getNetCounters,
  getGpuInfo,
  isFullscreen,
  getVolume,
  setVolume,
  toggleVolume,
  listApps,
  openApp,
  artworkDataUrl,
};
