(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const island = $('island');
  const api = window.islandAPI || (window.islandMock ? window.islandMock() : {});
  const isPreview = !window.islandAPI;
  const previewParams = new URLSearchParams(location.search);
  const I18N = window.IslandI18n;
  const INTL_LOCALES = { 'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW', en: 'en-US', ja: 'ja-JP' };
  let language = I18N.normalize(previewParams.get('lang') || navigator.language);
  let appPlatform =
    previewParams.get('platform') ||
    (/Win/i.test(navigator.platform) ? 'win32' : /Mac/i.test(navigator.platform) ? 'darwin' : 'linux');
  let appWayland = previewParams.get('wayland') === '1';

  function t(key, vars) {
    return I18N.translate(language, key, vars);
  }

  function intlLocale() {
    return INTL_LOCALES[language] || 'en-US';
  }

  if (isPreview) {
    document.body.classList.add('preview');
    if (previewParams.has('still')) {
      const style = document.createElement('style');
      style.textContent = '*, *::before, *::after { animation: none !important; transition: none !important; }';
      document.head.appendChild(style);
    }
  }

  const els = {
    focusTag: $('focusTag'),
    compactTime: $('compactTime'),
    hoverTitle: $('hoverTitle'),
    hoverArtist: $('hoverArtist'),
    hoverClock: $('hoverClock'),
    cover: $('cover'),
    coverGlow: $('coverGlow'),
    artWrap: $('artWrap'),
    peekArt: $('peekArt'),
    peekArtWrap: $('peekArtWrap'),
    peekTitle: $('peekTitle'),
    peekArtist: $('peekArtist'),
    peekWeather: $('peekWeather'),
    sourceName: $('sourceName'),
    trackTitle: $('trackTitle'),
    trackArtist: $('trackArtist'),
    seekbar: $('seekbar'),
    seekFill: $('seekFill'),
    seekThumb: $('seekThumb'),
    timeCur: $('timeCur'),
    timeDur: $('timeDur'),
    btnPrev: $('btnPrev'),
    btnPlay: $('btnPlay'),
    btnNext: $('btnNext'),
    btnMute: $('btnMute'),
    volumeRange: $('volumeRange'),
    volPct: $('volPct'),
    volumeToast: $('volumeToast'),
    volumeToastText: $('volumeToastText'),
    volumeToastBar: $('volumeToastBar'),
    lyricPeek: $('lyricPeek'),
    lyricPeekText: $('lyricPeekText'),
    lyricsTitle: $('lyricsTitle'),
    lyricsArtist: $('lyricsArtist'),
    lyricsSource: $('lyricsSource'),
    lyricsList: $('lyricsList'),
    lyricsEmpty: $('lyricsEmpty'),
    dragHandle: $('dragHandle'),
    headLabel: $('headLabel'),
    headDot: $('headDot'),
    collapseBtn: $('collapseBtn'),
    closeBtn: $('closeBtn'),
    sysDate: $('sysDate'),
    sysClock: $('sysClock'),
    sysSec: $('sysSec'),
    sysUptime: $('sysUptime'),
    sysHost: $('sysHost'),
    sysWeather: $('sysWeather'),
    weatherIcon: $('weatherIcon'),
    weatherText: $('weatherText'),
    cpuPct: $('cpuPct'),
    cpuBar: $('cpuBar'),
    cpuFoot: $('cpuFoot'),
    memPct: $('memPct'),
    memBar: $('memBar'),
    memFoot: $('memFoot'),
    diskPct: $('diskPct'),
    diskBar: $('diskBar'),
    diskFoot: $('diskFoot'),
    gpuPct: $('gpuPct'),
    gpuBar: $('gpuBar'),
    gpuFoot: $('gpuFoot'),
    netDown: $('netDown'),
    netBar: $('netBar'),
    netUp: $('netUp'),
    statBattery: $('statBattery'),
    batteryLabel: $('batteryLabel'),
    batteryPct: $('batteryPct'),
    batteryBar: $('batteryBar'),
    batteryFoot: $('batteryFoot'),
    notesList: $('notesList'),
    noteAdd: $('noteAdd'),
    noteEditor: $('noteEditor'),
    noteTitle: $('noteTitle'),
    noteBody: $('noteBody'),
    noteTime: $('noteTime'),
    noteDelete: $('noteDelete'),
    todoForm: $('todoForm'),
    todoInput: $('todoInput'),
    todoList: $('todoList'),
    todoLeft: $('todoLeft'),
    todoMeta: $('todoMeta'),
    todoClear: $('todoClear'),
    clipList: $('clipList'),
    clipMeta: $('clipMeta'),
    clipClear: $('clipClear'),
    appSearch: $('appSearch'),
    appList: $('appList'),
    appMeta: $('appMeta'),
    focusCircle: $('focusCircle'),
    focusTime: $('focusTime'),
    focusState: $('focusState'),
    focusToggle: $('focusToggle'),
    focusToggleText: $('focusToggleText'),
    focusReset: $('focusReset'),
    settingsVersion: $('settingsVersion'),
    settingsCenter: $('settingsCenter'),
    settingsFolder: $('settingsFolder'),
    fullscreenHint: $('fullscreenHint'),
    accentRow: $('accentRow'),
    toast: $('toast'),
    voiceHud: $('voiceHud'),
    voiceHudText: $('voiceHudText'),
    doubaoWrap: $('doubaoWrap'),
    doubaoShortcutBtn: $('doubaoShortcutBtn'),
    doubaoModeRow: $('doubaoModeRow'),
    doubaoHoldMs: $('doubaoHoldMs'),
    doubaoHoldMsValue: $('doubaoHoldMsValue'),
    doubaoFocus: document.querySelector('[data-setting="doubaoFocus"]'),
    doubaoTestBtn: $('doubaoTestBtn'),
    doubaoState: $('doubaoState'),
  };

  const GB = 1024 ** 3;
  const EDITABLE = 'input, textarea';
  const PAGES = ['media', 'lyrics', 'system', 'notes', 'todos', 'clipboard', 'apps', 'focus', 'settings'];

  const PAGE_KEYS = {
    media: 'page.media',
    lyrics: 'page.lyrics',
    system: 'page.system',
    notes: 'page.notes',
    todos: 'page.todos',
    clipboard: 'page.clipboard',
    apps: 'page.apps',
    focus: 'page.focus',
    settings: 'page.settings',
  };
  function pageLabel(page) {
    return t(PAGE_KEYS[page] || PAGE_KEYS.media);
  }
  const ACCENTS = {
    cyan: '#22d3ee',
    violet: '#a78bfa',
    emerald: '#34d399',
    amber: '#fbbf24',
    rose: '#fb7185',
  };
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
    doubaoVoice: false,
    doubaoShortcut: 'Alt+D',
    doubaoMode: 'hold',
    doubaoHoldMs: 1000,
    doubaoFocus: false,
  };
  const FOCUS_CIRCUMFERENCE = 2 * Math.PI * 44;

  let mode = 'idle';
  let currentPage = 'media';
  let hovering = false;
  let ignoreState = true;
  let focusableState = false;
  let dragging = false;
  let lastInteract = Date.now();
  let peekTimer = null;
  let collapseTimer = null;
  let marqueeTimer = null;
  let toastTimer = null;
  let lastClockSecond = -1;
  let lastDateKey = '';
  let lastLyricCheck = 0;

  let media = { available: false, art: null };
  let mediaKey = '';
  let base = { pos: 0, at: performance.now(), playing: false, duration: 0 };
  let seeking = false;
  let dragTarget = 0;
  let stats = null;
  let volume = { volume: 50, muted: false };
  let volumeToastTimer = null;
  let volumeSendTimer = null;
  let volumePending = null;

  let settings = { ...DEFAULT_SETTINGS };
  let autoAccentColor = null;
  let currentArtUrl = null;

  let doubaoRuntime = { supported: appPlatform === 'win32', running: false, known: false, at: 0 };
  let doubaoStatusPromise = null;
  let voiceSession = null;
  let voiceHideTimer = null;
  let voiceClickGuard = false;
  let shortcutRecording = false;
  let shortcutsSuspended = false;

  let lyrics = null;
  let lyricsKey = '';
  let lyricsSource = 'online';
  let lyricsIndex = -1;
  let lyricsRequest = 0;
  let lyricsUserScrollAt = 0;

  let notes = [];
  let activeNoteId = null;
  let notesSaveTimer = null;

  let todos = [];
  let todosSaveTimer = null;

  let clipboardItems = [];

  let apps = null;
  let appsLoading = false;
  let appsLoaded = false;
  let appQuery = '';
  let appIndex = 0;

  let focus = { duration: 1500, remaining: 1500, running: false, endAt: 0, done: false };

  /* ---------------------------------------------------------------- */
  /* helpers                                                           */
  /* ---------------------------------------------------------------- */

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h}:${pad2(m)}:${pad2(s)}`;
    return `${m}:${pad2(s)}`;
  }

  function formatCountdown(seconds) {
    const total = Math.max(0, Math.ceil(seconds));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h}:${pad2(m)}:${pad2(s)}`;
    return `${pad2(m)}:${pad2(s)}`;
  }

  function formatGB(bytes) {
    if (!Number.isFinite(bytes)) return '--';
    const value = bytes / GB;
    return value >= 100 ? String(Math.round(value)) : value.toFixed(1);
  }

  function formatSpeed(bytesPerSecond) {
    const value = Number(bytesPerSecond);
    if (!Number.isFinite(value) || value < 0) return '0 KB/s';
    if (value < 1024) return `${Math.round(value)} B/s`;
    if (value < 1024 * 1024) {
      const kb = value / 1024;
      return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1)} KB/s`;
    }
    return `${(value / (1024 * 1024)).toFixed(1)} MB/s`;
  }

  function uptimeShort(seconds) {
    if (!Number.isFinite(seconds)) return '--';
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (d > 0) return t('duration.daysHours', { d, h });
    if (h > 0) return t('duration.hoursMinutes', { h, m });
    return t('duration.minutes', { m: Math.max(1, m) });
  }

  function uptimeLong(seconds) {
    return uptimeShort(seconds);
  }

  function sourceLabel(app) {
    if (!app) return appPlatform === 'win32' ? t('source.windows') : t('source.system');
    const raw = String(app);
    const s = raw.toLowerCase();
    if (s.includes('spotify')) return 'Spotify';
    if (s === 'music' || s.includes('applemusic')) return t('source.appleMusic');
    if (s.includes('playerctl')) return t('source.system');
    if (s.includes('cloudmusic') || s.includes('netease')) return t('source.netease');
    if (s.includes('qqmusic')) return t('source.qq');
    if (s.includes('kugou')) return t('source.kugou');
    if (s.includes('kuwo')) return t('source.kuwo');
    if (s.includes('foobar')) return 'foobar2000';
    if (s.includes('zune')) return t('source.mediaPlayer');
    if (s.includes('potplayer')) return 'PotPlayer';
    if (s.includes('vlc')) return 'VLC';
    if (s.includes('chrome')) return 'Chrome';
    if (s.includes('msedge')) return 'Edge';
    if (s.includes('firefox')) return 'Firefox';
    const parts = raw.split(/[.!\\/]/).filter(Boolean);
    const tail = parts.length ? parts[parts.length - 1] : raw;
    return tail.replace(/\.exe$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  function weekdayName(date) {
    return new Intl.DateTimeFormat(intlLocale(), { weekday: 'long' }).format(date);
  }

  function dateBits(now) {
    return {
      short: new Intl.DateTimeFormat(intlLocale(), { month: 'short', day: 'numeric' }).format(now),
      long: new Intl.DateTimeFormat(intlLocale(), { month: 'short', day: 'numeric', weekday: 'short' }).format(now),
    };
  }

  function timeAgo(timestamp) {
    const ts = Number(timestamp) || 0;
    const diff = Date.now() - ts;
    if (diff < 60000) return t('time.justNow');
    if (diff < 3600000) {
      return new Intl.RelativeTimeFormat(intlLocale(), { numeric: 'auto' }).format(
        -Math.floor(diff / 60000),
        'minute'
      );
    }
    const date = new Date(ts);
    const now = new Date();
    const sameDay =
      date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
    if (sameDay) return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
    const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    if (date.getFullYear() === y.getFullYear() && date.getMonth() === y.getMonth() && date.getDate() === y.getDate()) {
      const yesterday = new Intl.RelativeTimeFormat(intlLocale(), { numeric: 'auto' }).format(-1, 'day');
      return `${yesterday} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
    }
    return dateBits(date).short;
  }

  function isEditing() {
    const el = document.activeElement;
    return !!(el && el.matches && el.matches(EDITABLE));
  }

  function makeId(prefix) {
    return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  }

  function showToast(text) {
    if (!els.toast) return;
    els.toast.textContent = text;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1500);
  }

  /* Static labels stay readable in the HTML and are localized at runtime. */
  const I18N_SKIP_IDS = new Set([
    'btnPlay', 'btnMute', 'focusTag', 'compactTime', 'hoverTitle', 'hoverArtist', 'hoverClock',
    'peekTitle', 'peekArtist', 'peekWeather', 'sourceName', 'trackTitle', 'trackArtist',
    'timeCur', 'timeDur', 'volumeToastText', 'volPct', 'lyricPeekText',
    'lyricsTitle', 'lyricsArtist', 'lyricsSource', 'lyricsList',
    'headLabel', 'sysDate', 'sysClock', 'sysSec', 'sysUptime', 'sysHost', 'weatherIcon', 'weatherText',
    'voiceHudText', 'doubaoHoldMsValue', 'doubaoState',
    'cpuPct', 'cpuFoot', 'memPct', 'memFoot', 'diskPct', 'diskFoot', 'gpuPct', 'gpuFoot',
    'netDown', 'netUp', 'batteryLabel', 'batteryPct', 'batteryFoot',
    'notesList', 'noteTitle', 'noteBody', 'noteTime',
    'todoList', 'todoInput', 'todoMeta', 'todoLeft',
    'clipList', 'clipMeta', 'appList', 'appMeta', 'appSearch',
    'focusTime', 'focusState', 'focusToggleText', 'settingsVersion', 'toast',
  ]);
  const textSource = new WeakMap();
  const attrSource = new WeakMap();

  function isI18nSkipped(element) {
    let node = element;
    while (node && node !== document.body) {
      if (node.id && I18N_SKIP_IDS.has(node.id)) return true;
      if (node.dataset && node.dataset.i18nSkip === '1') return true;
      node = node.parentElement;
    }
    return false;
  }

  function localizeStaticDom() {
    if (!document.body) return;
    document.documentElement.lang = language;

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const raw = node.nodeValue;
      if (!raw || !raw.trim()) continue;
      const parent = node.parentElement;
      if (!parent || parent.closest('script, style, svg')) continue;
      if (isI18nSkipped(parent)) continue;

      let meta = textSource.get(node);
      if (!meta) {
        const trimmed = raw.trim();
        const key = (parent.dataset && parent.dataset.i18n) || I18N.ZH_TO_KEY.get(trimmed);
        if (!key) continue;
        meta = { key };
        textSource.set(node, meta);
      }

      const current = node.nodeValue;
      const trimmedCurrent = current.trim();
      if (!trimmedCurrent) continue;
      const translated = t(meta.key);
      if (trimmedCurrent === translated) continue;
      const start = current.indexOf(trimmedCurrent);
      node.nodeValue = current.slice(0, start) + translated + current.slice(start + trimmedCurrent.length);
    }

    document.querySelectorAll('[title],[aria-label],[placeholder]').forEach((element) => {
      if (isI18nSkipped(element)) return;
      let map = attrSource.get(element);
      if (!map) {
        map = new Map();
        attrSource.set(element, map);
      }
      for (const attr of ['title', 'aria-label', 'placeholder']) {
        if (!element.hasAttribute(attr)) continue;
        if (!map.has(attr)) map.set(attr, element.getAttribute(attr));
        const raw = map.get(attr);
        if (!raw) continue;
        const key = I18N.ZH_TO_KEY.get(raw.trim());
        if (key) element.setAttribute(attr, t(key));
      }
    });
  }

  /* ---------------------------------------------------------------- */
  /* accent                                                            */
  /* ---------------------------------------------------------------- */

  function setAccent(value) {
    document.documentElement.style.setProperty('--accent', value || ACCENTS.cyan);
  }

  function applyAccent() {
    if (settings.accent === 'auto') {
      setAccent(autoAccentColor || ACCENTS.cyan);
    } else {
      setAccent(ACCENTS[settings.accent] || ACCENTS.cyan);
    }
  }

  function extractAccent(url) {
    if (!url) {
      autoAccentColor = null;
      applyAccent();
      return;
    }
    if (settings.accent !== 'auto') return;
    const img = new Image();
    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        let best = null;
        let bestScore = -1;
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 180) continue;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = max === 0 ? 0 : (max - min) / max;
          const lum = (max + min) / 510;
          if (lum < 0.12 || lum > 0.92) continue;
          const score = sat * 1.7 + (1 - Math.abs(lum - 0.54)) * 0.45;
          if (score > bestScore) {
            bestScore = score;
            best = [r, g, b];
          }
        }
        if (best) {
          const mix = (v) => Math.round(v * 0.68 + 255 * 0.32);
          autoAccentColor = `rgb(${mix(best[0])}, ${mix(best[1])}, ${mix(best[2])})`;
          applyAccent();
        }
      } catch {}
    };
    img.src = url;
  }

  /* ---------------------------------------------------------------- */
  /* media                                                            */
  /* ---------------------------------------------------------------- */

  function setArt(url) {
    currentArtUrl = url || null;
    if (!url) {
      els.cover.removeAttribute('src');
      els.peekArt.removeAttribute('src');
      els.artWrap.classList.remove('has-art');
      els.peekArtWrap.classList.remove('has-art');
      els.coverGlow.style.backgroundImage = 'none';
      autoAccentColor = null;
      applyAccent();
      return;
    }
    if (els.cover.getAttribute('src') !== url) {
      els.cover.src = url;
      els.peekArt.src = url;
      extractAccent(url);
    }
    els.artWrap.classList.add('has-art');
    els.peekArtWrap.classList.add('has-art');
    els.coverGlow.style.backgroundImage = `url("${url}")`;
  }

  function setPlaying(playing) {
    const on = !!playing;
    island.classList.toggle('is-playing', on);
    els.btnPlay.setAttribute('aria-label', on ? t('media.pause') : t('media.play'));
  }

  function applyMedia(next) {
    const hadMedia = !!media.available;
    const prevKey = mediaKey;
    const nextKey = next.available
      ? [next.title || '', next.artist || '', next.album || '', next.app || ''].join('|')
      : '';

    media = next.available ? { ...next } : { available: false, art: null };
    if (Object.prototype.hasOwnProperty.call(next, 'art')) setArt(next.art);

    island.classList.toggle('media-off', !media.available);

    if (media.available) {
      const title = (media.title || '').trim() || t('media.unknownTrack');
      const artist = (media.artist || '').trim() || t('media.unknownArtist');
      els.sourceName.textContent = sourceLabel(media.app);
      els.trackTitle.textContent = title;
      els.trackArtist.textContent = artist;
      els.hoverTitle.textContent = title;
      els.hoverArtist.textContent = artist;
      els.peekTitle.textContent = title;
      els.peekArtist.textContent = artist;
    } else {
      const bits = dateBits(new Date());
      els.sourceName.textContent = appPlatform === 'win32' ? t('source.windows') : t('source.system');
      els.trackTitle.textContent = t('media.idleTitle');
      els.trackArtist.textContent = t('media.idleHint');
      els.hoverTitle.textContent = bits.short;
      els.hoverArtist.textContent = weekdayName(new Date());
      els.peekTitle.textContent = t('media.waiting');
      els.peekArtist.textContent = 'CitrusTerm Island';
    }

    setPlaying(media.available && media.isPlaying);

    if (!seeking) {
      let position = Math.max(0, Number(media.position) || 0);
      const keyChanged = nextKey !== prevKey;
      if (media.available && media.isPlaying && base.playing && !keyChanged) {
        const local = currentPos();
        if (Math.abs(local - position) < 2.5) position = local;
      }
      base = {
        pos: position,
        at: performance.now(),
        playing: !!(media.available && media.isPlaying),
        duration: Math.max(0, Number(media.duration) || 0),
      };
      updateTimeline();
    }

    updateControls();
    updateLyricsHeader();

    if (nextKey !== prevKey) {
      mediaKey = nextKey;
      scheduleMarquee(150);
      if (media.available && nextKey) {
        maybePeek(!hadMedia);
        loadLyrics();
      } else {
        lyrics = null;
        lyricsKey = '';
        lyricsSource = 'online';
        renderLyrics();
      }
    }
  }

  function currentPos() {
    let value = base.pos;
    if (base.playing) value += (performance.now() - base.at) / 1000;
    if (base.duration > 0) value = Math.min(value, base.duration);
    return Math.max(0, value);
  }

  function updateTimeline() {
    const duration = Math.max(0, Number(base.duration) || 0);
    const shown = seeking ? dragTarget : currentPos();
    const ratio = duration > 0 ? Math.max(0, Math.min(1, shown / duration)) : 0;

    els.seekFill.style.width = `${ratio * 100}%`;
    els.seekThumb.style.left = `${ratio * 100}%`;
    els.timeCur.textContent = formatDuration(shown);
    els.timeDur.textContent = duration > 0 ? formatDuration(duration) : media.available ? '--:--' : '0:00';
    els.seekbar.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));

    if (duration > 0) {
      els.seekbar.setAttribute('aria-valuetext', `${formatDuration(shown)} / ${formatDuration(duration)}`);
    }
  }

  function updateControls() {
    const on = !!media.available;
    els.btnPlay.disabled = !on;
    els.btnPrev.disabled = !on || media.canPrev === false;
    els.btnNext.disabled = !on || media.canNext === false;
    els.seekbar.classList.toggle('disabled', !on || !(Number(base.duration) > 0));
  }

  /* ---------------------------------------------------------------- */
  /* stats                                                             */
  /* ---------------------------------------------------------------- */

  function setBar(el, percent) {
    const value = Math.max(0, Math.min(100, Number(percent) || 0));
    el.style.width = `${value}%`;
  }

  const WEATHER_KEYS = {
    113: 'weather.clear',
    116: 'weather.partlyCloudy',
    119: 'weather.cloudy',
    122: 'weather.overcast',
    143: 'weather.mist',
    176: 'weather.patchyRain',
    179: 'weather.patchySnow',
    182: 'weather.patchySleet',
    185: 'weather.patchyFreezingDrizzle',
    200: 'weather.thundery',
    227: 'weather.blowingSnow',
    230: 'weather.blizzard',
    248: 'weather.fog',
    260: 'weather.freezingFog',
    263: 'weather.patchyDrizzle',
    266: 'weather.drizzle',
    281: 'weather.freezingDrizzle',
    284: 'weather.heavyFreezingDrizzle',
    293: 'weather.patchyLightRain',
    296: 'weather.lightRain',
    299: 'weather.moderateRainAtTimes',
    302: 'weather.moderateRain',
    305: 'weather.heavyRainAtTimes',
    308: 'weather.heavyRain',
    311: 'weather.lightFreezingRain',
    314: 'weather.freezingRain',
    317: 'weather.lightSleet',
    320: 'weather.sleet',
    323: 'weather.patchyLightSnow',
    326: 'weather.lightSnow',
    329: 'weather.patchyModerateSnow',
    332: 'weather.moderateSnow',
    335: 'weather.patchyHeavySnow',
    338: 'weather.heavySnow',
    350: 'weather.icePellets',
    353: 'weather.lightRainShower',
    356: 'weather.rainShower',
    359: 'weather.torrentialRainShower',
    362: 'weather.lightSleetShowers',
    365: 'weather.sleetShowers',
    368: 'weather.lightSnowShowers',
    371: 'weather.snowShowers',
    386: 'weather.thunderRain',
    389: 'weather.heavyThunderRain',
    392: 'weather.thunderSnow',
    395: 'weather.heavyThunderSnow',
  };

  function weatherLabel(code, fallback) {
    const key = WEATHER_KEYS[Number(code)];
    if (key) return t(key);
    const raw = String(fallback || '').trim();
    return raw || t('weather.unknown');
  }

  function weatherEmoji(code, temp) {
    const n = Number(code);
    const thunder = [200, 386, 389, 392, 395];
    const snow = [179, 182, 185, 227, 230, 317, 320, 323, 326, 329, 332, 335, 338, 350, 362, 365, 368, 371, 374, 377];
    const rain = [176, 263, 266, 281, 284, 293, 296, 299, 302, 305, 308, 353, 356, 359];
    if (thunder.includes(n)) return '⛈️';
    if (snow.includes(n)) return '❄️';
    if (rain.includes(n)) return '🌧️';
    if ([143, 248, 260].includes(n)) return '🌫️';
    if ([119, 122].includes(n)) return '☁️';
    if ([116].includes(n)) return '⛅';
    if ([113].includes(n)) return '☀️';
    if (Number.isFinite(temp) && temp <= 0) return '❄️';
    return '☁️';
  }

  function applyStats(next) {
    stats = next;
    if (!stats) return;

    const cpu = Math.round(stats.cpu || 0);
    els.cpuPct.textContent = `${cpu}%`;
    setBar(els.cpuBar, cpu);
    els.cpuFoot.textContent = t('system.cores', { n: stats.cores || '--' });

    const mem = stats.mem || {};
    els.memPct.textContent = `${Math.round(mem.percent || 0)}%`;
    setBar(els.memBar, mem.percent);
    els.memFoot.textContent = `${formatGB(mem.used)} / ${formatGB(mem.total)} GB`;

    if (stats.disk) {
      els.diskPct.textContent = `${Math.round(stats.disk.percent || 0)}%`;
      setBar(els.diskBar, stats.disk.percent);
      els.diskFoot.textContent = `${stats.disk.letter || 'C:'} · ${formatGB(stats.disk.used)} / ${formatGB(stats.disk.total)} GB`;
    } else {
      els.diskPct.textContent = '--%';
      setBar(els.diskBar, 0);
      els.diskFoot.textContent = t('system.unavailable');
    }

    if (stats.gpu) {
      const gpu = Math.round(stats.gpu.utilization || 0);
      els.gpuPct.textContent = `${gpu}%`;
      setBar(els.gpuBar, gpu);
      const name = String(stats.gpu.name || 'GPU')
        .replace(/\(TM\)|\(R\)/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
      els.gpuFoot.textContent = name;
    } else {
      els.gpuPct.textContent = '--%';
      setBar(els.gpuBar, 0);
      els.gpuFoot.textContent = t(appPlatform === 'win32' ? 'system.reading' : 'system.unavailable');
    }

    if (stats.net) {
      const rx = Number(stats.net.rx) || 0;
      const tx = Number(stats.net.tx) || 0;
      els.netDown.textContent = `↓ ${formatSpeed(rx)}`;
      els.netUp.textContent = `↑ ${formatSpeed(tx)}`;
      setBar(els.netBar, Math.min(100, (rx / (5 * 1024 * 1024)) * 100));
    } else {
      els.netDown.textContent = '↓ 0 KB/s';
      els.netUp.textContent = '↑ 0 KB/s';
      setBar(els.netBar, 0);
    }

    if (stats.battery && stats.battery.present) {
      const percent = Math.max(0, Math.min(100, Math.round(stats.battery.percent || 0)));
      els.statBattery.classList.remove('no-bar');
      els.batteryLabel.textContent = t('system.battery');
      els.batteryPct.textContent = `${percent}%`;
      setBar(els.batteryBar, percent);
      const tint = percent <= 20 ? '#f87171' : percent <= 50 ? '#fbbf24' : '#34d399';
      els.statBattery.style.setProperty('--tint', tint);
      els.batteryFoot.textContent = stats.battery.charging
        ? t('system.charging')
        : stats.battery.plugged
          ? t('system.plugged')
          : t('system.onBattery');
    } else {
      els.statBattery.classList.add('no-bar');
      els.batteryLabel.textContent = t('system.uptimeLabel');
      els.batteryPct.textContent = uptimeShort(stats.uptime);
      els.batteryFoot.textContent = t('system.sinceBoot');
      setBar(els.batteryBar, 0);
    }

    els.sysUptime.textContent = t('system.uptime', { time: uptimeLong(stats.uptime) });
    els.sysHost.textContent = (stats.hostname || 'WINDOWS').toUpperCase();

    if (!settings.weather) {
      els.sysWeather.style.opacity = '0.55';
      els.weatherIcon.textContent = '—';
      els.weatherText.textContent = t('system.weatherOff');
      els.peekWeather.textContent = '';
    } else if (stats.weather && Number.isFinite(Number(stats.weather.temp))) {
      const temp = Math.round(Number(stats.weather.temp));
      const text = weatherLabel(stats.weather.code, stats.weather.text);
      els.sysWeather.style.opacity = '';
      els.weatherIcon.textContent = weatherEmoji(stats.weather.code, temp);
      els.weatherText.textContent = `${temp}°C · ${text}`;
      els.peekWeather.textContent = `${weatherEmoji(stats.weather.code, temp)} ${temp}°`;
    } else {
      els.sysWeather.style.opacity = '';
      els.weatherIcon.textContent = '☁';
      els.weatherText.textContent = settings.weather ? t('system.weatherLoading') : t('system.weatherOff');
      els.peekWeather.textContent = '';
    }
  }


  /* ---------------------------------------------------------------- */
  /* layout modes / pages                                              */
  /* ---------------------------------------------------------------- */

  function scheduleMarquee(delay = 150) {
    clearTimeout(marqueeTimer);
    marqueeTimer = setTimeout(fitAllMarquees, delay);
  }

  function updateHitRect() {
    if (!api.setHitRect) return;
    requestAnimationFrame(() => {
      const r = island.getBoundingClientRect();
      try {
        api.setHitRect({
          x: Math.round(r.left),
          y: Math.round(r.top),
          width: Math.round(r.width),
          height: Math.round(r.height),
        });
      } catch {}
    });
  }

  function setMode(next) {
    if (mode === next) return;
    mode = next;
    island.dataset.mode = next;
    scheduleMarquee(next === 'open' ? 620 : 150);
    updateHitRect();
  }

  function setPage(page) {
    currentPage = PAGES.includes(page) ? page : 'media';
    island.dataset.page = currentPage;
    document.querySelectorAll('.page').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.page === currentPage);
    });
    document.querySelectorAll('.page-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.page === currentPage);
    });
    els.headLabel.textContent = pageLabel(currentPage);

    if (currentPage === 'notes') renderNotes();
    if (currentPage === 'todos') renderTodos();
    if (currentPage === 'clipboard') renderClipboard();
    if (currentPage === 'apps') loadApps();
    if (currentPage === 'focus') updateFocusUI();
    if (currentPage === 'settings') {
      updateDoubaoUI();
      refreshDoubaoStatus(true);
    } else if (shortcutRecording) {
      stopShortcutRecording();
    }
    if (currentPage === 'media') refreshVolume();
    if (currentPage === 'lyrics') {
      renderLyrics();
      if (media.available && !lyrics && !lyricsLoading) loadLyrics();
      setTimeout(() => updateLyricProgress(true), 80);
    }
    scheduleMarquee(220);
    updateHitRect();
  }

  function openIsland(page) {
    lastInteract = Date.now();
    clearTimeout(peekTimer);
    clearTimeout(collapseTimer);
    setMode('open');
    if (page && PAGES.includes(page)) {
      setPage(page);
    } else {
      const fallback = media.available ? 'media' : focus.running || focus.done ? 'focus' : 'system';
      setPage(fallback);
    }
  }

  function collapseIsland() {
    if (mode !== 'open') return;
    lastInteract = Date.now();
    if (isEditing()) document.activeElement.blur();
    setMode(hovering ? 'hover' : 'idle');
    if (!hovering) {
      setFocusableState(false);
      syncIgnore(true);
    }
  }

  function maybePeek(force) {
    if (mode !== 'idle' || !media.available || focus.running) return;
    if (!force && Date.now() - lastInteract < 6500) return;
    setMode('peek');
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => {
      if (mode === 'peek' && !hovering) setMode('idle');
    }, 3600);
  }

  /* ---------------------------------------------------------------- */
  /* marquee                                                           */
  /* ---------------------------------------------------------------- */

  function fitMarquee(container) {
    if (!container) return;
    const inner = container.querySelector('.mq-inner');
    if (!inner) return;

    container.classList.remove('scrolling');
    container.style.removeProperty('--dist');
    container.style.removeProperty('--dur');

    requestAnimationFrame(() => {
      const overflow = inner.scrollWidth - container.clientWidth;
      if (overflow > 6 && container.clientWidth > 0) {
        container.style.setProperty('--dist', `-${overflow + 8}px`);
        container.style.setProperty('--dur', `${Math.min(24, Math.max(9, inner.scrollWidth / 24))}s`);
        container.classList.add('scrolling');
      }
    });
  }

  function fitAllMarquees() {
    fitMarquee(els.hoverTitle.parentElement);
    fitMarquee(els.peekTitle.parentElement);
    fitMarquee(els.trackTitle.parentElement);
    fitMarquee(els.lyricsTitle.parentElement);
  }

  /* ---------------------------------------------------------------- */
  /* pointer / click-through / focus                                   */
  /* ---------------------------------------------------------------- */

  function isOverIsland(x, y) {
    const r = island.getBoundingClientRect();
    return x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2;
  }

  function syncIgnore(shouldIgnore) {
    if (ignoreState === shouldIgnore) return;
    ignoreState = shouldIgnore;
    try {
      api.setIgnore(shouldIgnore);
    } catch {}
  }

  function setFocusableState(next) {
    if (focusableState === next) return;
    focusableState = next;
    try {
      api.setFocusable(next);
    } catch {}
  }

  function onPointerEnter() {
    lastInteract = Date.now();
    clearTimeout(collapseTimer);
    clearTimeout(peekTimer);
    if (mode === 'idle') setMode('hover');
    if (settings.doubaoVoice && appPlatform === 'win32') refreshDoubaoStatus(false);
  }

  function collapseDelayForPage() {
    return ['notes', 'todos', 'clipboard', 'apps', 'focus', 'settings'].includes(currentPage) ? 6000 : 3400;
  }

  function onPointerLeave() {
    lastInteract = Date.now();
    if (mode === 'hover') {
      setMode('idle');
      setFocusableState(false);
    } else if (mode === 'peek') {
      clearTimeout(peekTimer);
      peekTimer = setTimeout(() => {
        if (mode === 'peek' && !hovering) setMode('idle');
      }, 900);
      setFocusableState(false);
    } else if (mode === 'open') {
      if (isEditing()) return;
      clearTimeout(collapseTimer);
      collapseTimer = setTimeout(() => {
        if (mode === 'open' && !hovering && !isEditing()) collapseIsland();
      }, collapseDelayForPage());
      setFocusableState(false);
    }
  }

  window.addEventListener('mousemove', (event) => {
    if (dragging || voiceSession) return;
    const over = isOverIsland(event.clientX, event.clientY);
    syncIgnore(!over);

    if (over) {
      lastInteract = Date.now();
      setFocusableState(true);
      if (!hovering) {
        hovering = true;
        onPointerEnter();
      }
    } else if (hovering) {
      hovering = false;
      onPointerLeave();
    }
  });

  document.addEventListener('mouseleave', () => {
    if (dragging || voiceSession) return;
    syncIgnore(true);
    if (hovering) {
      hovering = false;
      onPointerLeave();
    }
  });

  island.addEventListener('click', () => {
    if (voiceClickGuard) {
      voiceClickGuard = false;
      return;
    }
    if (mode === 'open') return;
    openIsland();
  });

  document.querySelectorAll('.page-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      lastInteract = Date.now();
      setPage(btn.dataset.page);
    });
  });

  els.collapseBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    lastInteract = Date.now();
    collapseIsland();
  });

  els.closeBtn.addEventListener('click', async (event) => {
    event.stopPropagation();
    lastInteract = Date.now();
    // Flush pending note / todo edits before the app exits.
    await Promise.allSettled([saveNotesNow(), saveTodosNow()]);
    try {
      api.quit();
    } catch {}
  });

  document.addEventListener('focusin', (event) => {
    if (event.target && event.target.matches && event.target.matches(EDITABLE)) {
      setFocusableState(true);
    }
  });

  document.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!isEditing() && !hovering) setFocusableState(false);
    }, 30);
  });

  document.addEventListener('pointerdown', (event) => {
    const editable = event.target.closest && event.target.closest(EDITABLE);
    if (!editable) return;
    setFocusableState(true);
    setTimeout(() => {
      try {
        if (document.activeElement !== editable) editable.focus();
      } catch {}
    }, 20);
  }, true);

  document.addEventListener('keydown', (event) => {
    lastInteract = Date.now();
    if (event.key === 'Escape') {
      if (isEditing()) {
        document.activeElement.blur();
      } else if (mode === 'open') {
        collapseIsland();
      }
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      if (document.activeElement === els.noteTitle || document.activeElement === els.noteBody) {
        event.preventDefault();
        saveNotesNow();
        showToast(t('notes.savedToast'));
      }
    }
  });

  island.addEventListener('wheel', (event) => {
    lastInteract = Date.now();
    if (mode === 'open') return;
    if (!settings.wheelVolume) return;
    event.preventDefault();
    if (event.deltaY !== 0) nudgeVolume(event.deltaY < 0 ? 4 : -4);
  }, { passive: false });

  /* ---------------------------------------------------------------- */
  /* window drag                                                       */
  /* ---------------------------------------------------------------- */

  let dragRaf = 0;

  els.dragHandle.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    dragging = true;
    lastInteract = Date.now();
    clearTimeout(collapseTimer);
    try {
      api.dragStart();
      els.dragHandle.setPointerCapture(event.pointerId);
    } catch {}
  });

  els.dragHandle.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    event.preventDefault();
    if (dragRaf) return;
    dragRaf = requestAnimationFrame(() => {
      dragRaf = 0;
      try {
        api.dragMove();
      } catch {}
    });
  });

  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    if (dragRaf) {
      cancelAnimationFrame(dragRaf);
      dragRaf = 0;
    }
    try {
      api.dragEnd();
      els.dragHandle.releasePointerCapture(event.pointerId);
    } catch {}
    lastInteract = Date.now();
  }

  els.dragHandle.addEventListener('pointerup', endDrag);
  els.dragHandle.addEventListener('pointercancel', endDrag);

  /* ---------------------------------------------------------------- */
  /* Doubao long-press voice                                           */
  /* ---------------------------------------------------------------- */

  const VOICE_SKIP_TARGET = '#dragHandle, button, input, textarea, select, a, label';
  const VOICE_ERROR_KEYS = {
    'not-running': 'voice.errorNotRunning',
    'bad-shortcut': 'voice.errorShortcut',
    reserved: 'voice.errorReserved',
    disabled: 'voice.errorDisabled',
    unsupported: 'voice.errorUnsupported',
    'focus-failed': 'voice.errorFocus',
    'send-failed': 'voice.errorSend',
  };

  function normalizedHoldMs() {
    const value = Number(settings.doubaoHoldMs);
    if (!Number.isFinite(value)) return 1000;
    return Math.max(600, Math.min(1500, Math.round(value / 100) * 100));
  }

  function formatHoldMs(ms) {
    return `${(ms / 1000).toFixed(1)}s`;
  }

  function voiceMode() {
    return settings.doubaoMode === 'tap' ? 'tap' : 'hold';
  }

  function doubaoErrorText(error) {
    return t(VOICE_ERROR_KEYS[error] || 'voice.errorGeneric');
  }

  function updateDoubaoUI() {
    if (!els.doubaoWrap) return;
    const supported = appPlatform === 'win32';
    els.doubaoWrap.classList.toggle('is-disabled', !supported);
    els.doubaoWrap.classList.toggle('is-on', supported && !!settings.doubaoVoice);

    const voiceToggle = document.querySelector('[data-setting="doubaoVoice"]');
    if (voiceToggle) {
      voiceToggle.disabled = !supported;
      const row = voiceToggle.closest('.switch-row');
      if (row) row.classList.toggle('is-disabled', !supported);
    }
    if (els.doubaoFocus) els.doubaoFocus.disabled = !supported;

    if (els.doubaoShortcutBtn) {
      els.doubaoShortcutBtn.disabled = !supported;
      els.doubaoShortcutBtn.classList.toggle('is-recording', shortcutRecording);
      els.doubaoShortcutBtn.textContent = shortcutRecording
        ? t('settings.doubaoRecording')
        : settings.doubaoShortcut || 'Alt+D';
      els.doubaoShortcutBtn.title = t('settings.doubaoShortcut');
    }

    if (els.doubaoModeRow) {
      const mode = voiceMode();
      els.doubaoModeRow.querySelectorAll('[data-voice-mode]').forEach((btn) => {
        const active = btn.dataset.voiceMode === mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.disabled = !supported;
      });
    }

    if (els.doubaoHoldMs) {
      els.doubaoHoldMs.disabled = !supported;
      els.doubaoHoldMs.value = String(normalizedHoldMs());
    }
    if (els.doubaoHoldMsValue) els.doubaoHoldMsValue.textContent = formatHoldMs(normalizedHoldMs());
    if (els.doubaoTestBtn) els.doubaoTestBtn.disabled = !supported || shortcutRecording;

    if (els.doubaoState) {
      let state = 'unsupported';
      let text = t('settings.doubaoUnsupported');
      if (supported) {
        if (!doubaoRuntime.known) {
          state = 'checking';
          text = t('settings.doubaoChecking');
        } else if (doubaoRuntime.running) {
          state = 'running';
          text = t('settings.doubaoRunning');
        } else {
          state = 'stopped';
          text = t('settings.doubaoNotRunning');
        }
      }
      els.doubaoState.dataset.state = state;
      els.doubaoState.textContent = text;
    }
  }

  function refreshDoubaoStatus(force = false) {
    if (appPlatform !== 'win32' || typeof api.doubaoStatus !== 'function') {
      doubaoRuntime = { supported: false, running: false, known: true, at: Date.now() };
      updateDoubaoUI();
      return Promise.resolve(doubaoRuntime);
    }
    if (doubaoStatusPromise) return doubaoStatusPromise;
    if (!force && doubaoRuntime.known && Date.now() - doubaoRuntime.at < 4000) {
      return Promise.resolve(doubaoRuntime);
    }
    doubaoStatusPromise = Promise.resolve()
      .then(() => api.doubaoStatus())
      .then((res) => {
        doubaoRuntime = {
          supported: !res || res.supported !== false,
          running: !!(res && res.running),
          known: true,
          at: Date.now(),
        };
        return doubaoRuntime;
      })
      .catch(() => {
        doubaoRuntime = { supported: true, running: false, known: false, at: Date.now() };
        return doubaoRuntime;
      })
      .finally(() => {
        doubaoStatusPromise = null;
        updateDoubaoUI();
      });
    return doubaoStatusPromise;
  }

  function isReservedShortcut(value) {
    const text = String(value || '').replace(/\s+/g, '').toUpperCase();
    return text === 'ALT+SHIFT+D' || text === 'ALT+SHIFT+N';
  }

  function shortcutFromEvent(event) {
    const code = event.code || '';
    const named = {
      Space: 'Space',
      Tab: 'Tab',
      Enter: 'Enter',
      NumpadEnter: 'Enter',
      Escape: 'Escape',
      Backspace: 'Backspace',
      Delete: 'Delete',
      Insert: 'Insert',
      Home: 'Home',
      End: 'End',
      PageUp: 'PageUp',
      PageDown: 'PageDown',
      ArrowUp: 'Up',
      ArrowDown: 'Down',
      ArrowLeft: 'Left',
      ArrowRight: 'Right',
      Semicolon: ';',
      Equal: '=',
      Comma: ',',
      Minus: '-',
      Period: '.',
      Slash: '/',
      Backquote: '`',
      BracketLeft: '[',
      Backslash: '\\',
      BracketRight: ']',
      Quote: "'",
    };
    let key = named[code] || '';
    if (code === 'AltRight') key = 'RAlt';
    if (!key && /^Key[A-Z]$/.test(code)) key = code.slice(3);
    if (!key && /^Digit[0-9]$/.test(code)) key = code.slice(5);
    if (!key && /^Numpad[0-9]$/.test(code)) key = code.slice(6);
    if (!key && /^F([1-9]|1[0-9]|2[0-4])$/.test(code)) key = code;
    if (!key) return null;
    if (code === 'AltRight') return { value: 'RAlt' };

    const mods = [];
    if (event.ctrlKey) mods.push('Ctrl');
    if (event.altKey) mods.push('Alt');
    if (event.shiftKey) mods.push('Shift');
    if (event.metaKey) mods.push('Win');
    if (!mods.length && !/^F([1-9]|1[0-9]|2[0-4])$/.test(key)) return { needModifier: true };
    return { value: mods.concat(key).join('+') };
  }

  function stopShortcutRecording() {
    if (!shortcutRecording) return;
    shortcutRecording = false;
    if (shortcutsSuspended) {
      shortcutsSuspended = false;
      try {
        const task = api.resumeShortcuts && api.resumeShortcuts();
        if (task && task.catch) task.catch(() => {});
      } catch {}
    }
    updateDoubaoUI();
  }

  function startShortcutRecording() {
    if (shortcutRecording || appPlatform !== 'win32') return;
    shortcutRecording = true;
    shortcutsSuspended = true;
    try {
      const task = api.suspendShortcuts && api.suspendShortcuts();
      if (task && task.catch) task.catch(() => {});
    } catch {}
    stopVoiceGesture(false);
    updateDoubaoUI();
    if (els.doubaoShortcutBtn) els.doubaoShortcutBtn.focus();
  }

  async function saveDoubaoShortcut(value) {
    settings.doubaoShortcut = value;
    stopShortcutRecording();
    updateDoubaoUI();
    try {
      const res = await api.setSettings({ doubaoShortcut: value });
      if (res) settings = { ...settings, ...res };
      updateDoubaoUI();
      showToast(t('settings.saved'));
    } catch {
      showToast(t('settings.failed'));
    }
  }

  function releaseVoiceCapture(session) {
    if (!session || session.captureReleased) return;
    session.captureReleased = true;
    try {
      if (island.hasPointerCapture(session.pointerId)) island.releasePointerCapture(session.pointerId);
    } catch {}
  }

  function clearVoiceVisuals() {
    island.classList.remove('is-voice-arming', 'is-voice-active', 'is-voice-error');
    island.style.removeProperty('--voice-hold');
  }

  function hideVoiceSession(session) {
    if (voiceSession !== session) return;
    clearTimeout(session.hudTimer);
    releaseVoiceCapture(session);
    clearVoiceVisuals();
    voiceSession = null;
  }

  function scheduleVoiceHide(session, delay) {
    clearTimeout(voiceHideTimer);
    voiceHideTimer = setTimeout(() => hideVoiceSession(session), delay);
  }

  function refreshVoiceHudText() {
    if (!voiceSession || !els.voiceHudText) return;
    if (voiceSession.phase === 'arming') {
      els.voiceHudText.textContent = t('voice.holdHint');
    } else if (voiceSession.phase === 'active') {
      els.voiceHudText.textContent = voiceSession.mode === 'tap' || voiceSession.tapSent
        ? t('voice.tapSent')
        : t('voice.listening');
    } else if (voiceSession.phase === 'done') {
      els.voiceHudText.textContent = t('voice.done');
    } else if (voiceSession.phase === 'error') {
      els.voiceHudText.textContent = voiceSession.errorText || t('voice.errorGeneric');
    }
  }

  function showVoiceError(error) {
    const session = voiceSession;
    if (session) {
      session.phase = 'error';
      session.active = false;
      session.errorText = doubaoErrorText(error);
      clearTimeout(session.timer);
      clearTimeout(session.safetyTimer);
      releaseVoiceCapture(session);
    }
    const text = session ? session.errorText : doubaoErrorText(error);
    island.classList.remove('is-voice-arming', 'is-voice-active');
    island.classList.add('is-voice-error');
    if (els.voiceHudText) els.voiceHudText.textContent = text;
    showToast(text);
    if (session) scheduleVoiceHide(session, 2200);
  }

  async function activateVoice(session) {
    if (voiceSession !== session || session.finished) return;
    session.timer = null;
    clearTimeout(session.hudTimer);
    session.phase = 'active';
    session.active = true;
    session.startedAt = Date.now();
    voiceClickGuard = true;
    island.classList.remove('is-voice-arming');
    island.classList.add('is-voice-active');
    refreshVoiceHudText();
    session.safetyTimer = setTimeout(() => finishVoicePress(true), 60000);

    let res;
    try {
      res = await api.doubaoVoice({ phase: 'start' });
    } catch {
      res = { ok: false, error: 'send-failed' };
    }
    if (voiceSession !== session) return;
    if (!res || !res.ok) {
      if (session.finished) showToast(doubaoErrorText(res && res.error));
      else showVoiceError(res && res.error);
      return;
    }
    if (session.finished) return;
    session.tapSent = res.action !== 'down' || session.mode === 'tap';
    refreshVoiceHudText();
    if (session.tapSent) scheduleVoiceHide(session, 1600);
  }

  function finishVoicePress(force = false) {
    const session = voiceSession;
    if (!session || session.finished) return;
    if (session.phase === 'error') return;
    session.finished = true;
    clearTimeout(session.timer);
    clearTimeout(session.safetyTimer);
    clearTimeout(session.hudTimer);
    releaseVoiceCapture(session);

    if (session.phase === 'arming') {
      clearTimeout(voiceHideTimer);
      hideVoiceSession(session);
      return;
    }

    if (session.phase === 'active' && session.mode === 'hold' && !session.tapSent) {
      try {
        const task = api.doubaoVoice({ phase: 'stop' });
        if (task && task.catch) task.catch(() => {});
      } catch {}
    }
    session.phase = 'done';
    refreshVoiceHudText();
    scheduleVoiceHide(session, force ? 420 : 520);
  }

  function stopVoiceGesture(showDone = true) {
    if (!voiceSession) return;
    if (voiceSession.phase === 'arming') {
      clearTimeout(voiceSession.timer);
      hideVoiceSession(voiceSession);
      return;
    }
    if (voiceSession.phase === 'active') {
      if (showDone) finishVoicePress();
      else finishVoicePress(true);
    }
  }

  function onVoicePointerDown(event) {
    if (!settings.doubaoVoice || appPlatform !== 'win32') return;
    if (mode !== 'idle' && mode !== 'hover') return;
    if (event.button !== 0) return;
    if (shortcutRecording || isEditing() || voiceSession) return;
    if (event.target.closest && event.target.closest(VOICE_SKIP_TARGET)) return;

    const holdMs = normalizedHoldMs();
    const session = {
      pointerId: event.pointerId,
      mode: voiceMode(),
      holdMs,
      phase: 'arming',
      active: false,
      finished: false,
      tapSent: false,
      timer: null,
      safetyTimer: null,
      hudTimer: null,
      captureReleased: false,
    };
    voiceClickGuard = false;
    voiceSession = session;
    clearTimeout(voiceHideTimer);
    clearVoiceVisuals();
    try {
      island.setPointerCapture(event.pointerId);
    } catch {}
    session.hudTimer = setTimeout(() => {
      if (voiceSession !== session || session.phase !== 'arming') return;
      island.classList.add('is-voice-arming');
      island.style.setProperty('--voice-hold', `${Math.max(120, holdMs - 180)}ms`);
      if (els.voiceHudText) els.voiceHudText.textContent = t('voice.holdHint');
    }, 180);
    session.timer = setTimeout(() => activateVoice(session), holdMs);
    lastInteract = Date.now();
  }

  island.addEventListener('pointerdown', onVoicePointerDown);

  window.addEventListener('pointerup', (event) => {
    if (!voiceSession) return;
    if (voiceSession.pointerId !== event.pointerId) return;
    finishVoicePress();
  }, true);

  window.addEventListener('pointercancel', (event) => {
    if (!voiceSession) return;
    if (voiceSession.pointerId !== event.pointerId) return;
    finishVoicePress(true);
  }, true);

  window.addEventListener('blur', () => {
    if (shortcutRecording) stopShortcutRecording();
  });

  window.addEventListener('keydown', (event) => {
    if (!shortcutRecording) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === 'Escape') {
      stopShortcutRecording();
      return;
    }
    if (event.repeat || ['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) return;
    const parsed = shortcutFromEvent(event);
    if (!parsed) {
      showToast(t('settings.doubaoNeedModifier'));
      return;
    }
    if (parsed.needModifier) {
      showToast(t('settings.doubaoNeedModifier'));
      return;
    }
    if (isReservedShortcut(parsed.value)) {
      showToast(t('settings.doubaoReserved'));
      return;
    }
    saveDoubaoShortcut(parsed.value);
  }, true);

  document.addEventListener('pointerdown', (event) => {
    if (!shortcutRecording) return;
    if (event.target.closest && event.target.closest('#doubaoShortcutBtn')) return;
    stopShortcutRecording();
  }, true);

  /* ---------------------------------------------------------------- */
  /* volume                                                            */
  /* ---------------------------------------------------------------- */

  function applyVolume(next) {
    if (!next) return;
    const value = Math.round(Number(next.volume));
    if (Number.isFinite(value)) volume.volume = Math.max(0, Math.min(100, value));
    volume.muted = !!next.muted;
    els.volumeRange.value = String(volume.volume);
    els.volumeRange.style.setProperty('--vol', `${volume.volume}%`);
    els.volPct.textContent = volume.muted ? t('media.muted') : `${volume.volume}%`;
    island.classList.toggle('is-muted', volume.muted);
    els.volumeToastText.textContent = volume.muted ? t('media.muted') : `${volume.volume}%`;
    els.volumeToastBar.style.width = `${volume.volume}%`;
    const muteLabel = volume.muted ? t('media.unmute') : t('media.mute');
    els.btnMute.title = muteLabel;
    els.btnMute.setAttribute('aria-label', muteLabel);
  }

  async function refreshVolume() {
    if (typeof api.getVolume !== 'function') return;
    try {
      const res = await api.getVolume();
      if (res && Number.isFinite(Number(res.volume))) applyVolume(res);
    } catch {}
  }

  function showVolumeToast() {
    island.classList.add('show-volume');
    clearTimeout(volumeToastTimer);
    volumeToastTimer = setTimeout(() => island.classList.remove('show-volume'), 1150);
  }

  function queueVolume(value) {
    clearTimeout(volumeSendTimer);
    volumeSendTimer = setTimeout(async () => {
      try {
        const res = await api.setVolume(value);
        if (res) applyVolume(res);
      } catch {}
    }, 120);
  }

  function nudgeVolume(delta) {
    const next = Math.max(0, Math.min(100, volume.volume + delta));
    volume.volume = next;
    volume.muted = false;
    applyVolume(volume);
    showVolumeToast();
    queueVolume(next);
  }

  els.volumeRange.addEventListener('input', () => {
    const value = Math.max(0, Math.min(100, Number(els.volumeRange.value) || 0));
    volume.volume = value;
    volume.muted = false;
    applyVolume(volume);
    queueVolume(value);
  });

  els.volumeRange.addEventListener('change', () => {
    clearTimeout(volumeSendTimer);
    api.setVolume(volume.volume).then(applyVolume).catch(() => {});
  });

  els.btnMute.addEventListener('click', async () => {
    lastInteract = Date.now();
    try {
      const res = await api.toggleVolume();
      if (res) applyVolume(res);
      showVolumeToast();
    } catch {}
  });

  /* ---------------------------------------------------------------- */
  /* transport / seek                                                  */
  /* ---------------------------------------------------------------- */

  els.btnPlay.addEventListener('click', async () => {
    if (!media.available) return;
    lastInteract = Date.now();

    const wasPlaying = !!media.isPlaying;
    const now = currentPos();
    media.isPlaying = !wasPlaying;
    base = { ...base, pos: now, at: performance.now(), playing: media.isPlaying };
    setPlaying(media.isPlaying);
    updateTimeline();

    try {
      await api.mediaCommand('toggle');
    } catch {}
  });

  els.btnPrev.addEventListener('click', () => {
    lastInteract = Date.now();
    api.mediaCommand('prev').catch(() => {});
  });

  els.btnNext.addEventListener('click', () => {
    lastInteract = Date.now();
    api.mediaCommand('next').catch(() => {});
  });

  function seekTargetFromEvent(event) {
    const rect = els.seekbar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    return ratio * Math.max(0, Number(base.duration) || 0);
  }

  els.seekbar.addEventListener('pointerdown', (event) => {
    if (!media.available || !(Number(base.duration) > 0)) return;
    event.preventDefault();
    seeking = true;
    dragTarget = seekTargetFromEvent(event);
    els.seekbar.classList.add('dragging');
    try {
      els.seekbar.setPointerCapture(event.pointerId);
    } catch {}
    updateTimeline();
  });

  els.seekbar.addEventListener('pointermove', (event) => {
    if (!seeking) return;
    dragTarget = seekTargetFromEvent(event);
    updateTimeline();
  });

  function finishSeek(event, commit) {
    if (!seeking) return;
    seeking = false;
    els.seekbar.classList.remove('dragging');
    try {
      els.seekbar.releasePointerCapture(event.pointerId);
    } catch {}

    if (commit) {
      const target = Math.max(0, Math.min(Number(base.duration) || 0, seekTargetFromEvent(event)));
      base = { ...base, pos: target, at: performance.now() };
      dragTarget = target;
      updateTimeline();
      api.mediaCommand('seek', target).catch(() => {});
    } else {
      updateTimeline();
    }
  }

  els.seekbar.addEventListener('pointerup', (event) => finishSeek(event, true));
  els.seekbar.addEventListener('pointercancel', (event) => finishSeek(event, false));

  els.lyricPeek.addEventListener('click', () => {
    lastInteract = Date.now();
    setPage('lyrics');
  });

  /* ---------------------------------------------------------------- */
  /* lyrics                                                            */
  /* ---------------------------------------------------------------- */

  let lyricsLoading = false;

  function lyricsSourceLabel(source) {
    if (source === 'qq' || source === 'QQ音乐') return t('lyrics.sourceQQ');
    if (source === 'lrclib' || source === 'LRCLIB') return 'LRCLIB';
    if (source === 'local') return t('lyrics.sourceLocal');
    return t('lyrics.sourceOnline');
  }

  function updateLyricsHeader() {
    if (media.available) {
      els.lyricsTitle.textContent = (media.title || '').trim() || t('media.unknownTrack');
      els.lyricsArtist.textContent = (media.artist || '').trim() || t('media.unknownArtist');
    } else {
      els.lyricsTitle.textContent = t('lyrics.noPlayback');
      els.lyricsArtist.textContent = t('lyrics.openToMatch');
    }
  }

  async function loadLyrics() {
    const token = ++lyricsRequest;
    lyrics = null;
    lyricsIndex = -1;
    lyricsLoading = false;
    lyricsSource = 'online';

    if (!settings.lyrics || !media.available || !media.title) {
      renderLyrics();
      return;
    }

    lyricsLoading = true;
    const title = String(media.title || '');
    const artist = String(media.artist || '');
    renderLyrics();
    try {
      const res = await api.getLyrics(title, artist);
      if (token !== lyricsRequest) return;
      if (res && Array.isArray(res.lines) && res.lines.length) {
        lyrics = res.lines;
        lyricsSource = res.source || 'online';
      } else if (Array.isArray(res) && res.length) {
        lyrics = res;
        lyricsSource = 'online';
      } else {
        lyrics = null;
        lyricsSource = 'online';
      }
      lyricsKey = `${title}|${artist}`;
    } catch {
      if (token === lyricsRequest) lyrics = null;
    }
    if (token !== lyricsRequest) return;
    lyricsLoading = false;
    renderLyrics();
    updateLyricProgress(true);
  }

  function renderLyrics() {
    updateLyricsHeader();
    els.lyricsSource.textContent = lyricsSourceLabel(lyricsSource);
    els.lyricsList.replaceChildren();
    lyricsIndex = -1;

    const hasLyrics = Array.isArray(lyrics) && lyrics.length > 0;
    els.lyricsEmpty.hidden = hasLyrics;
    if (!hasLyrics) {
      const span = els.lyricsEmpty.querySelector('span');
      const note = els.lyricsEmpty.querySelector('i');
      if (!settings.lyrics) {
        if (span) span.textContent = t('lyrics.off');
        if (note) note.textContent = t('lyrics.offHint');
      } else if (lyricsLoading) {
        if (span) span.textContent = t('lyrics.loading');
        if (note) note.textContent = t('lyrics.loadingHint');
      } else if (!media.available) {
        if (span) span.textContent = t('lyrics.emptyTitle');
        if (note) note.textContent = t('lyrics.emptyHint');
      } else {
        if (span) span.textContent = t('lyrics.notFound');
        if (note) note.textContent = t('lyrics.notFoundHint');
      }
      els.lyricPeekText.textContent = media.available
        ? lyricsLoading
          ? t('media.lyricsLoading')
          : t('media.noLyrics')
        : t('media.lyricsAfterPlay');
      return;
    }

    const frag = document.createDocumentFragment();
    for (const line of lyrics) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'lyric-line';
      el.dataset.t = String(line.t);
      el.textContent = line.text;
      frag.appendChild(el);
    }
    els.lyricsList.appendChild(frag);
    updateLyricProgress(true);
  }

  function updateLyricProgress(force) {
    if (!Array.isArray(lyrics) || !lyrics.length) return;
    const pos = currentPos();
    let idx = -1;
    for (let i = 0; i < lyrics.length; i += 1) {
      if (lyrics[i].t <= pos + 0.22) idx = i;
      else break;
    }
    if (idx === lyricsIndex && !force) return;

    const old = els.lyricsList.children[lyricsIndex];
    if (old) old.classList.remove('active');
    lyricsIndex = idx;
    const line = els.lyricsList.children[idx];
    if (line) line.classList.add('active');

    const text = idx >= 0 ? lyrics[idx].text : lyrics[0] ? t('lyrics.instrumental') : '';
    els.lyricPeekText.textContent = text || t('media.noLyrics');

    if (line && currentPage === 'lyrics' && document.activeElement !== els.lyricsList) {
      if (Date.now() - lyricsUserScrollAt > 3000) {
        const top = line.offsetTop - els.lyricsList.clientHeight / 2 + line.offsetHeight / 2;
        els.lyricsList.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }
  }

  els.lyricsList.addEventListener('wheel', () => {
    lyricsUserScrollAt = Date.now();
  }, { passive: true });

  els.lyricsList.addEventListener('click', (event) => {
    const line = event.target.closest('.lyric-line');
    if (!line) return;
    lastInteract = Date.now();
    const t = Number(line.dataset.t);
    if (!Number.isFinite(t)) return;
    base = { ...base, pos: t, at: performance.now() };
    lyricsIndex = -1;
    updateTimeline();
    updateLyricProgress(true);
    api.mediaCommand('seek', t).catch(() => {});
  });

  function scrollLyricsToActive() {
    if (!Array.isArray(lyrics) || lyricsIndex < 0) return;
    const line = els.lyricsList.children[lyricsIndex];
    if (!line) return;
    const top = line.offsetTop - els.lyricsList.clientHeight / 2 + line.offsetHeight / 2;
    els.lyricsList.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
  }

  /* ---------------------------------------------------------------- */
  /* clock / focus timer helpers used by tick                          */
  /* ---------------------------------------------------------------- */

  function isFocusActive() {
    return focus.running || focus.remaining < focus.duration || focus.done;
  }

  function renderCompactTime() {
    const now = new Date();
    if (isFocusActive()) {
      island.classList.add('is-focus');
      els.focusTag.hidden = false;
      els.focusTag.textContent = focus.done ? t('focus.tagDone') : focus.duration <= 300 ? t('focus.tagBreak') : t('focus.tagFocus');
      const seconds = focus.running ? Math.max(0, (focus.endAt - Date.now()) / 1000) : focus.remaining;
      els.compactTime.textContent = formatCountdown(seconds);
    } else {
      island.classList.remove('is-focus');
      els.focusTag.hidden = true;
      els.compactTime.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    }
  }

  function renderClock(now) {
    const hh = pad2(now.getHours());
    const mm = pad2(now.getMinutes());
    els.hoverClock.textContent = `${hh}:${mm}`;
    els.sysClock.textContent = `${hh}:${mm}`;
    els.sysSec.textContent = `:${pad2(now.getSeconds())}`;
    if (!isFocusActive()) els.compactTime.textContent = `${hh}:${mm}`;

    const dateKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    if (dateKey !== lastDateKey) {
      lastDateKey = dateKey;
      const bits = dateBits(now);
      els.sysDate.textContent = bits.long;
    }
  }


  /* ---------------------------------------------------------------- */
  /* notes                                                             */
  /* ---------------------------------------------------------------- */

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function iconEl(id, cls = 'icon') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', cls);
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `#${id}`);
    svg.appendChild(use);
    return svg;
  }

  function activeNote() {
    return notes.find((note) => note.id === activeNoteId) || null;
  }

  function renderNotes() {
    els.notesList.replaceChildren();
    if (!notes.length) {
      const empty = document.createElement('div');
      empty.className = 'notes-empty';
      empty.textContent = t('notes.empty');
      els.notesList.appendChild(empty);
    } else {
      const frag = document.createDocumentFragment();
      for (const note of notes) {
        const item = document.createElement('div');
        item.className = 'note-item';
        item.dataset.id = note.id;
        item.tabIndex = 0;
        item.classList.toggle('active', note.id === activeNoteId);

        const title = document.createElement('b');
        title.textContent = (note.title || '').trim() || t('notes.untitled');
        const preview = document.createElement('span');
        preview.textContent = (note.body || '').replace(/\s+/g, ' ').trim() || t('notes.blank');
        item.appendChild(title);
        item.appendChild(preview);

        const select = () => {
          activeNoteId = note.id;
          renderNotes();
          renderNoteEditor();
        };
        item.addEventListener('click', select);
        item.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            select();
          }
        });
        frag.appendChild(item);
      }
      els.notesList.appendChild(frag);
    }
    renderNoteEditor();
  }

  function renderNoteEditor() {
    const note = activeNote();
    if (!note) {
      els.noteEditor.classList.add('empty');
      if (document.activeElement !== els.noteTitle) els.noteTitle.value = '';
      if (document.activeElement !== els.noteBody) els.noteBody.value = '';
      els.noteTime.textContent = t('notes.unsaved');
      return;
    }
    els.noteEditor.classList.remove('empty');
    if (document.activeElement !== els.noteTitle) els.noteTitle.value = note.title;
    if (document.activeElement !== els.noteBody) els.noteBody.value = note.body;
    els.noteTime.textContent = t('notes.updated', { time: timeAgo(note.updatedAt) });
  }

  async function saveNotesNow() {
    clearTimeout(notesSaveTimer);
    notesSaveTimer = null;
    const payload = notes.map((note) => ({
      id: note.id,
      title: note.title,
      body: note.body,
      updatedAt: note.updatedAt,
    }));
    try {
      await api.saveData({ notes: payload });
      const note = activeNote();
      if (note) {
        const date = new Date();
        els.noteTime.textContent = t('notes.saved', { time: `${pad2(date.getHours())}:${pad2(date.getMinutes())}` });
      }
    } catch {
      showToast(t('notes.saveFailed'));
    }
  }

  function scheduleNotesSave() {
    clearTimeout(notesSaveTimer);
    notesSaveTimer = setTimeout(saveNotesNow, 550);
  }

  function onNoteInput() {
    const note = activeNote();
    if (!note) return;
    note.title = els.noteTitle.value;
    note.body = els.noteBody.value;
    note.updatedAt = Date.now();
    els.noteTime.textContent = t('notes.unsaved');
    scheduleNotesSave();

    const item = Array.from(els.notesList.querySelectorAll('.note-item')).find((el) => el.dataset.id === note.id);
    if (item) {
      item.querySelector('b').textContent = (note.title || '').trim() || t('notes.untitled');
      item.querySelector('span').textContent = (note.body || '').replace(/\s+/g, ' ').trim() || t('notes.blank');
      item.classList.add('active');
    }
  }

  els.noteTitle.addEventListener('input', onNoteInput);
  els.noteBody.addEventListener('input', onNoteInput);
  els.noteTitle.addEventListener('blur', saveNotesNow);
  els.noteBody.addEventListener('blur', saveNotesNow);

  els.noteAdd.addEventListener('click', () => {
    lastInteract = Date.now();
    const note = { id: makeId('n'), title: '', body: '', updatedAt: Date.now() };
    notes.unshift(note);
    activeNoteId = note.id;
    renderNotes();
    saveNotesNow();
    setTimeout(() => {
      try {
        els.noteTitle.focus();
      } catch {}
    }, 40);
  });

  els.noteDelete.addEventListener('click', () => {
    const note = activeNote();
    if (!note) return;
    notes = notes.filter((item) => item.id !== note.id);
    activeNoteId = notes.length ? notes[0].id : null;
    renderNotes();
    saveNotesNow();
    showToast(t('notes.deletedToast'));
  });

  /* ---------------------------------------------------------------- */
  /* todos                                                             */
  /* ---------------------------------------------------------------- */

  async function saveTodosNow() {
    clearTimeout(todosSaveTimer);
    todosSaveTimer = null;
    try {
      await api.saveData({ todos });
    } catch {
      showToast(t('todos.saveFailed'));
    }
  }

  function scheduleTodosSave() {
    clearTimeout(todosSaveTimer);
    todosSaveTimer = setTimeout(saveTodosNow, 300);
  }

  function renderTodos() {
    els.todoList.replaceChildren();
    const total = todos.length;
    const done = todos.filter((item) => item.done).length;
    els.todoMeta.textContent = total ? t('todos.doneCount', { done, total }) : t('todos.count', { n: 0 });
    els.todoLeft.textContent = total === 0
      ? t('todos.first')
      : done === total
        ? t('todos.leftAll')
        : t('todos.leftCount', { n: total - done });

    if (!total) {
      const empty = document.createElement('div');
      empty.className = 'list-empty';
      empty.appendChild(iconEl('i-todo'));
      const line1 = document.createElement('span');
      line1.textContent = t('todos.emptyTitle');
      const line2 = document.createElement('i');
      line2.style.fontStyle = 'normal';
      line2.textContent = t('todos.emptyHint');
      empty.appendChild(line1);
      empty.appendChild(line2);
      els.todoList.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const todo of todos) {
      const item = document.createElement('div');
      item.className = 'todo-item';
      item.classList.toggle('done', !!todo.done);

      const check = document.createElement('button');
      check.className = 'todo-check';
      check.type = 'button';
      check.setAttribute('aria-label', todo.done ? t('todos.markUndone') : t('todos.markDone'));
      check.appendChild(iconEl('i-check'));

      const text = document.createElement('span');
      text.className = 'todo-text';
      text.textContent = todo.text;

      const del = document.createElement('button');
      del.className = 'todo-del';
      del.type = 'button';
      del.setAttribute('aria-label', t('todos.delete'));
      del.appendChild(iconEl('i-trash'));

      check.addEventListener('click', () => {
        todo.done = !todo.done;
        scheduleTodosSave();
        renderTodos();
        lastInteract = Date.now();
      });

      del.addEventListener('click', () => {
        todos = todos.filter((entry) => entry.id !== todo.id);
        scheduleTodosSave();
        renderTodos();
        lastInteract = Date.now();
      });

      item.appendChild(check);
      item.appendChild(text);
      item.appendChild(del);
      frag.appendChild(item);
    }
    els.todoList.appendChild(frag);
  }

  els.todoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = els.todoInput.value.trim();
    if (!text) return;
    todos.unshift({ id: makeId('t'), text, done: false, createdAt: Date.now() });
    els.todoInput.value = '';
    scheduleTodosSave();
    renderTodos();
    els.todoInput.focus();
    lastInteract = Date.now();
  });

  els.todoClear.addEventListener('click', () => {
    const before = todos.length;
    todos = todos.filter((item) => !item.done);
    if (todos.length === before) {
      showToast(t('todos.noneDone'));
      return;
    }
    scheduleTodosSave();
    renderTodos();
    showToast(t('todos.clearedToast'));
  });

  /* ---------------------------------------------------------------- */
  /* clipboard                                                         */
  /* ---------------------------------------------------------------- */

  function renderClipboard() {
    els.clipList.replaceChildren();
    els.clipMeta.textContent = clipboardItems.length ? t('clipboard.count', { n: clipboardItems.length }) : t('clipboard.count', { n: 0 });

    if (!clipboardItems.length) {
      const empty = document.createElement('div');
      empty.className = 'list-empty';
      empty.appendChild(iconEl('i-clip'));
      const line1 = document.createElement('span');
      line1.textContent = settings.clipboardHistory ? t('clipboard.emptyOn') : t('clipboard.emptyOff');
      const line2 = document.createElement('i');
      line2.style.fontStyle = 'normal';
      line2.textContent = settings.clipboardHistory ? t('clipboard.emptyHintOn') : t('clipboard.emptyHintOff');
      empty.appendChild(line1);
      empty.appendChild(line2);
      els.clipList.appendChild(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const item of clipboardItems) {
      const row = document.createElement('div');
      row.className = 'clip-item';
      row.tabIndex = 0;
      row.setAttribute('role', 'button');

      const text = document.createElement('div');
      text.className = 'clip-text';
      text.textContent = item.text;
      const time = document.createElement('div');
      time.className = 'clip-time';
      time.textContent = timeAgo(item.at);
      row.appendChild(text);
      row.appendChild(time);

      const actions = document.createElement('div');
      actions.className = 'clip-actions';

      const copyBtn = document.createElement('button');
      copyBtn.className = 'clip-mini';
      copyBtn.type = 'button';
      copyBtn.title = t('clipboard.copy');
      copyBtn.appendChild(iconEl('i-copy'));

      const delBtn = document.createElement('button');
      delBtn.className = 'clip-mini danger';
      delBtn.type = 'button';
      delBtn.title = t('clipboard.delete');
      delBtn.appendChild(iconEl('i-trash'));

      actions.appendChild(copyBtn);
      actions.appendChild(delBtn);
      row.appendChild(actions);

      const copy = async () => {
        try {
          await api.copyText(item.text);
          showToast(t('clipboard.copied'));
        } catch {
          showToast(t('clipboard.copyFailed'));
        }
      };

      row.addEventListener('click', (event) => {
        if (event.target.closest('.clip-mini')) return;
        copy();
      });
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          copy();
        }
      });
      copyBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        copy();
      });
      delBtn.addEventListener('click', async (event) => {
        event.stopPropagation();
        clipboardItems = clipboardItems.filter((entry) => entry.id !== item.id);
        renderClipboard();
        try {
          await api.removeClipboard(item.id);
        } catch {}
      });

      frag.appendChild(row);
    }
    els.clipList.appendChild(frag);
  }

  function handleClipboardItem(item) {
    if (!item || !item.text) return;
    clipboardItems = [item, ...clipboardItems.filter((entry) => entry.id !== item.id)].slice(0, 30);
    if (currentPage === 'clipboard') renderClipboard();
  }

  els.clipClear.addEventListener('click', async () => {
    if (!clipboardItems.length) {
      showToast(t('clipboard.emptyToast'));
      return;
    }
    clipboardItems = [];
    renderClipboard();
    try {
      await api.clearClipboard();
      showToast(t('clipboard.clearedToast'));
    } catch {}
  });

  /* ---------------------------------------------------------------- */
  /* apps                                                              */
  /* ---------------------------------------------------------------- */

  async function loadApps() {
    if (appsLoaded || appsLoading) return;
    if (typeof api.listApps !== 'function') {
      appsLoaded = true;
      apps = [];
      renderApps();
      return;
    }
    appsLoading = true;
    els.appMeta.textContent = t('apps.reading');
    try {
      const list = await api.listApps();
      apps = Array.isArray(list) ? list : [];
      appsLoaded = true;
    } catch {
      apps = [];
      appsLoaded = true;
      els.appMeta.textContent = t('apps.failed');
    } finally {
      appsLoading = false;
      renderApps();
    }
  }

  function filteredApps() {
    if (!apps) return [];
    const q = appQuery.trim().toLowerCase();
    if (!q) return apps.slice(0, 120);
    return apps.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 160);
  }

  function renderApps() {
    const list = filteredApps();
    if (appIndex >= list.length) appIndex = Math.max(0, list.length - 1);
    els.appList.replaceChildren();

    if (!apps) {
      els.appMeta.textContent = t('apps.reading');
      return;
    }
    if (!apps.length) {
      const empty = document.createElement('div');
      empty.className = 'list-empty';
      empty.appendChild(iconEl('i-grid'));
      const line = document.createElement('span');
      line.textContent = appsLoading ? t('apps.reading') : t('apps.noApps');
      empty.appendChild(line);
      els.appList.appendChild(empty);
      els.appMeta.textContent = t('apps.count', { n: 0 });
      return;
    }
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'list-empty';
      empty.appendChild(iconEl('i-search'));
      const line = document.createElement('span');
      line.textContent = t('apps.noResult', { query: appQuery.trim() });
      empty.appendChild(line);
      els.appList.appendChild(empty);
      els.appMeta.textContent = t('apps.results', { n: 0 });
      return;
    }

    const frag = document.createDocumentFragment();
    list.forEach((app, index) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'app-item';
      item.classList.toggle('focused', index === appIndex);
      item.dataset.index = String(index);

      let hash = 0;
      const name = app.name || '';
      for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
      const avatar = document.createElement('span');
      avatar.className = 'app-avatar';
      avatar.style.setProperty('--tint', `hsl(${hash % 360} 68% 58%)`);
      avatar.textContent = Array.from(name.trim())[0] || '?';

      const label = document.createElement('span');
      label.className = 'app-name';
      label.textContent = name;

      const hint = document.createElement('span');
      hint.className = 'app-launch';
      hint.textContent = t('apps.open');

      item.appendChild(avatar);
      item.appendChild(label);
      item.appendChild(hint);
      item.addEventListener('click', () => openApp(app));
      frag.appendChild(item);
    });
    els.appList.appendChild(frag);
    els.appMeta.textContent = appQuery.trim()
      ? t('apps.results', { n: list.length })
      : t('apps.total', { total: apps.length });

    const focused = els.appList.querySelector('.app-item.focused');
    if (focused) focused.scrollIntoView({ block: 'nearest' });
  }

  async function openApp(app) {
    if (!app) return;
    lastInteract = Date.now();
    try {
      const res = await api.openApp(app.path);
      if (res && res.ok) showToast(t('apps.launching', { name: app.name }));
      else showToast(t('apps.launchFailed'));
    } catch {
      showToast(t('apps.launchFailed'));
    }
  }

  els.appSearch.addEventListener('input', () => {
    appQuery = els.appSearch.value;
    appIndex = 0;
    renderApps();
    lastInteract = Date.now();
  });

  els.appSearch.addEventListener('keydown', (event) => {
    const list = filteredApps();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (list.length) {
        appIndex = (appIndex + 1) % list.length;
        renderApps();
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (list.length) {
        appIndex = (appIndex - 1 + list.length) % list.length;
        renderApps();
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = list[appIndex] || list[0];
      if (target) openApp(target);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (els.appSearch.value) {
        els.appSearch.value = '';
        appQuery = '';
        appIndex = 0;
        renderApps();
      } else {
        els.appSearch.blur();
      }
    }
  });

  els.appList.addEventListener('click', (event) => {
    const item = event.target.closest('.app-item');
    if (!item) return;
    const index = Number(item.dataset.index);
    if (Number.isFinite(index)) appIndex = index;
    lastInteract = Date.now();
  });


  /* ---------------------------------------------------------------- */
  /* focus timer                                                       */
  /* ---------------------------------------------------------------- */

  const FOCUS_STORE = 'island.focus';

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, num));
  }

  function loadFocusState() {
    if (isPreview) return;
    try {
      const raw = JSON.parse(localStorage.getItem(FOCUS_STORE) || 'null');
      if (!raw || typeof raw !== 'object') return;
      const duration = Math.round(clampNumber(raw.duration, 60, 7200, 1500));
      let remaining = Math.round(clampNumber(raw.remaining, 0, duration, duration));
      const endAt = Number(raw.endAt) || 0;
      let running = !!raw.running;
      let done = !!raw.done;
      if (running) {
        const left = Math.ceil((endAt - Date.now()) / 1000);
        if (left > 0) remaining = Math.min(duration, left);
        else {
          running = false;
          remaining = 0;
          done = true;
        }
      }
      focus = { duration, remaining, running, endAt, done };
    } catch {}
  }

  function saveFocusState() {
    if (isPreview) return;
    try {
      const remaining = focus.running
        ? Math.max(0, Math.ceil((focus.endAt - Date.now()) / 1000))
        : focus.remaining;
      localStorage.setItem(
        FOCUS_STORE,
        JSON.stringify({
          duration: focus.duration,
          remaining,
          running: focus.running,
          endAt: focus.endAt,
          done: focus.done,
        })
      );
    } catch {}
  }

  function updateFocusUI() {
    const seconds = focus.running ? Math.max(0, (focus.endAt - Date.now()) / 1000) : focus.remaining;
    els.focusTime.textContent = formatCountdown(seconds);
    const ratio = focus.duration > 0 ? Math.max(0, Math.min(1, seconds / focus.duration)) : 0;
    els.focusCircle.style.strokeDashoffset = String(FOCUS_CIRCUMFERENCE * (1 - ratio));

    els.focusState.textContent = focus.running
      ? focus.duration <= 300
        ? t('focus.breaking')
        : t('focus.focusing')
      : focus.done
        ? t('focus.done')
        : focus.remaining < focus.duration
          ? t('focus.paused')
          : t('focus.ready');

    els.focusToggle.classList.toggle('running', focus.running);
    els.focusToggleText.textContent = focus.running
      ? t('focus.pause')
      : focus.done
        ? t('focus.again')
        : focus.remaining < focus.duration
          ? t('focus.resume')
          : t('focus.start');

    document.querySelectorAll('.chip[data-focus]').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.focus) === focus.duration);
    });

    renderCompactTime();
  }

  function finishFocus() {
    if (!focus.running) return;
    focus.running = false;
    focus.done = true;
    focus.remaining = 0;
    focus.endAt = 0;
    saveFocusState();
    updateFocusUI();
    const rest = focus.duration <= 300;
    try {
      api.notify(
        rest ? t('focus.notifyBreakTitle') : t('focus.notifyDoneTitle'),
        rest ? t('focus.notifyBreakBody') : t('focus.notifyDoneBody')
      );
    } catch {}
    showToast(rest ? t('focus.toastBreak') : t('focus.toastDone'));
  }

  function tickFocus(now) {
    if (!focus.running) return;
    if (focus.endAt - now <= 0) {
      finishFocus();
      return;
    }
    updateFocusUI();
  }

  function toggleFocus() {
    lastInteract = Date.now();
    if (focus.running) {
      focus.remaining = Math.max(0, Math.ceil((focus.endAt - Date.now()) / 1000));
      focus.running = false;
      focus.endAt = 0;
    } else {
      if (focus.remaining <= 0 || focus.done) {
        focus.remaining = focus.duration;
        focus.done = false;
      }
      focus.running = true;
      focus.endAt = Date.now() + focus.remaining * 1000;
    }
    saveFocusState();
    updateFocusUI();
  }

  function resetFocus() {
    focus.running = false;
    focus.remaining = focus.duration;
    focus.endAt = 0;
    focus.done = false;
    saveFocusState();
    updateFocusUI();
    showToast(t('focus.toastReset'));
  }

  els.focusToggle.addEventListener('click', toggleFocus);
  els.focusReset.addEventListener('click', resetFocus);

  document.querySelectorAll('.chip[data-focus]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const duration = Math.round(clampNumber(chip.dataset.focus, 60, 7200, 1500));
      focus.duration = duration;
      focus.remaining = duration;
      focus.running = false;
      focus.endAt = 0;
      focus.done = false;
      saveFocusState();
      updateFocusUI();
      lastInteract = Date.now();
    });
  });

  /* ---------------------------------------------------------------- */
  /* settings                                                          */
  /* ---------------------------------------------------------------- */

  function applyPlatformUI() {
    if (els.fullscreenHint) {
      const mac = appPlatform === 'darwin';
      const wayland = appPlatform === 'linux' && appWayland;
      const disabled = mac || wayland;
      const hint = mac
        ? 'settings.fullscreenMacHint'
        : wayland
          ? 'settings.fullscreenWaylandHint'
          : 'settings.fullscreenHint';
      els.fullscreenHint.textContent = t(hint);
      const input = document.querySelector('[data-setting="fullscreenHide"]');
      if (input) {
        input.disabled = disabled;
        const row = input.closest('.switch-row');
        if (row) row.classList.toggle('is-disabled', disabled);
      }
    }
    updateDoubaoUI();
  }

  function applySettingsUI() {
    document.querySelectorAll('[data-setting]').forEach((input) => {
      const key = input.dataset.setting;
      if (key === 'autoStart') input.checked = !!settings.autoStart;
      else input.checked = !!settings[key];
    });
    document.querySelectorAll('.accent-dot').forEach((dot) => {
      dot.classList.toggle('active', dot.dataset.accent === settings.accent);
    });
    const languagePref = settings.language || 'auto';
    document.querySelectorAll('.lang-pill').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.lang === languagePref);
      if (pill.dataset.lang === 'auto') {
        const active = I18N.LANGUAGES.find((item) => item.code === language);
        pill.title = `${t('settings.languageAuto')} · ${active ? active.label : language}`;
      }
    });
    updateDoubaoUI();
    if (stats) applyStats(stats);
  }

  function bindSettings() {
    document.querySelectorAll('[data-setting]').forEach((input) => {
      input.addEventListener('change', async () => {
        const key = input.dataset.setting;
        const checked = input.checked;
        lastInteract = Date.now();

        if (key === 'autoStart') {
          try {
            const res = await api.setAutoStart(checked);
            settings.autoStart = !!res;
            input.checked = settings.autoStart;
            showToast(settings.autoStart ? t('settings.autoStartOn') : t('settings.autoStartOff'));
          } catch {
            input.checked = settings.autoStart;
            showToast(t('settings.failed'));
          }
          return;
        }

        settings[key] = checked;
        if (key === 'doubaoVoice') {
          if (!checked) stopVoiceGesture(false);
          else refreshDoubaoStatus(true);
          updateDoubaoUI();
          if (checked) {
            requestAnimationFrame(() => {
              if (els.doubaoWrap && els.doubaoWrap.scrollIntoView) {
                els.doubaoWrap.scrollIntoView({ block: 'nearest' });
              }
            });
          }
        }
        if (key === 'doubaoFocus') updateDoubaoUI();
        if (key === 'lyrics') {
          if (checked) loadLyrics();
          else {
            lyrics = null;
            lyricsSource = 'online';
            lyricsLoading = false;
            renderLyrics();
          }
        }
        if (key === 'weather') {
          if (stats) applyStats(stats);
          else {
            els.weatherText.textContent = checked ? t('system.weatherLoading') : t('system.weatherOff');
            els.weatherIcon.textContent = checked ? '☁' : '—';
          }
        }
        if (key === 'clipboardHistory' && currentPage === 'clipboard') renderClipboard();

        try {
          const res = await api.setSettings({ [key]: checked });
          if (res) settings = { ...settings, ...res };
        } catch {}
        applySettingsUI();
        showToast(t('settings.saved'));
      });
    });

    if (els.doubaoShortcutBtn) {
      els.doubaoShortcutBtn.addEventListener('click', () => {
        lastInteract = Date.now();
        if (shortcutRecording) stopShortcutRecording();
        else startShortcutRecording();
      });
    }

    if (els.doubaoModeRow) {
      els.doubaoModeRow.addEventListener('click', async (event) => {
        const btn = event.target.closest('[data-voice-mode]');
        if (!btn || btn.disabled) return;
        const mode = btn.dataset.voiceMode === 'tap' ? 'tap' : 'hold';
        lastInteract = Date.now();
        if (settings.doubaoMode === mode) return;
        settings.doubaoMode = mode;
        stopVoiceGesture(false);
        updateDoubaoUI();
        try {
          const res = await api.setSettings({ doubaoMode: mode });
          if (res) settings = { ...settings, ...res };
        } catch {}
        updateDoubaoUI();
        showToast(t('settings.saved'));
      });
    }

    if (els.doubaoHoldMs) {
      els.doubaoHoldMs.addEventListener('input', () => {
        settings.doubaoHoldMs = Number(els.doubaoHoldMs.value) || 1000;
        const ms = normalizedHoldMs();
        if (els.doubaoHoldMsValue) els.doubaoHoldMsValue.textContent = formatHoldMs(ms);
      });
      els.doubaoHoldMs.addEventListener('change', async () => {
        const ms = normalizedHoldMs();
        settings.doubaoHoldMs = ms;
        updateDoubaoUI();
        try {
          const res = await api.setSettings({ doubaoHoldMs: ms });
          if (res) settings = { ...settings, ...res };
        } catch {}
        updateDoubaoUI();
        showToast(t('settings.saved'));
      });
    }

    if (els.doubaoTestBtn) {
      els.doubaoTestBtn.addEventListener('click', async () => {
        if (els.doubaoTestBtn.disabled || appPlatform !== 'win32') return;
        lastInteract = Date.now();
        stopVoiceGesture(false);
        els.doubaoTestBtn.disabled = true;
        els.doubaoTestBtn.textContent = t('settings.doubaoTesting');
        try {
          const res = await api.doubaoVoice({ phase: 'test' });
          if (res && res.ok) {
            showToast(t('settings.doubaoTestOk'));
          } else {
            showToast(doubaoErrorText(res && res.error));
            refreshDoubaoStatus(true);
          }
        } catch {
          showToast(t('settings.doubaoTestFail'));
        } finally {
          els.doubaoTestBtn.textContent = t('settings.doubaoTest');
          updateDoubaoUI();
        }
      });
    }

    els.accentRow.addEventListener('click', async (event) => {
      const dot = event.target.closest('.accent-dot');
      if (!dot) return;
      settings.accent = dot.dataset.accent;
      if (settings.accent === 'auto' && currentArtUrl && !autoAccentColor) {
        extractAccent(currentArtUrl);
      }
      applyAccent();
      applySettingsUI();
      lastInteract = Date.now();
      try {
        await api.setSettings({ accent: settings.accent });
      } catch {}
      showToast(t('settings.accentUpdated'));
    });

    els.settingsCenter.addEventListener('click', async () => {
      try {
        await api.resetPosition();
        showToast(t('settings.centerDone'));
      } catch {
        showToast(t('settings.actionFailed'));
      }
    });

    els.settingsFolder.addEventListener('click', () => {
      try {
        api.openDataFolder();
      } catch {}
    });

    document.querySelectorAll('.lang-pill').forEach((pill) => {
      pill.addEventListener('click', () => changeLanguage(pill.dataset.lang));
    });
  }

  function applyLanguage() {
    document.documentElement.lang = language;
    document.title = t('app.name');
    localizeStaticDom();
    applyPlatformUI();
    if (els.toast) els.toast.textContent = t('toast.saved');

    els.noteTitle.placeholder = t('notes.titlePlaceholder');
    els.noteBody.placeholder = t('notes.bodyPlaceholder');
    els.todoInput.placeholder = t('todos.addPlaceholder');
    els.appSearch.placeholder = t('apps.searchPlaceholder');

    if (currentPage) els.headLabel.textContent = pageLabel(currentPage);
    updateLyricsHeader();
    setPlaying(media.available && media.isPlaying);
    applyVolume(volume);
    if (stats) applyStats(stats);

    if (currentPage === 'notes') renderNotes();
    if (currentPage === 'todos') renderTodos();
    if (currentPage === 'clipboard') renderClipboard();
    if (currentPage === 'apps') renderApps();
    renderLyrics();

    updateFocusUI();
    applySettingsUI();
    refreshVoiceHudText();
    scheduleMarquee(120);
  }

  async function changeLanguage(code) {
    if (code !== 'auto' && !I18N.LANG_CODES.includes(code)) return;
    const next = code === 'auto' ? I18N.normalize(navigator.language) : I18N.normalize(code);
    settings.language = code;
    language = next;
    applyLanguage();
    lastInteract = Date.now();
    try {
      await api.setSettings({ language: code });
    } catch {}
    showToast(t('settings.languageChanged'));
  }

  /* ---------------------------------------------------------------- */
  /* boot                                                              */
  /* ---------------------------------------------------------------- */

  function tick() {
    const now = new Date();
    if (now.getSeconds() !== lastClockSecond) {
      lastClockSecond = now.getSeconds();
      renderClock(now);
    }
    if (!seeking) updateTimeline();
    tickFocus(now.getTime());
    if (Date.now() - lastLyricCheck > 300) {
      lastLyricCheck = Date.now();
      updateLyricProgress(false);
    }
  }

  async function init() {
    loadFocusState();
    bindSettings();
    applyLanguage();
    updateFocusUI();
    setPage('media');
    els.volumeRange.style.setProperty('--vol', '50%');

    let gotLiveMedia = false;
    let gotLiveStats = false;

    if (typeof api.onMedia === 'function') {
      api.onMedia((next) => {
        gotLiveMedia = true;
        applyMedia(next);
      });
    }
    if (typeof api.onStats === 'function') {
      api.onStats((next) => {
        gotLiveStats = true;
        applyStats(next);
      });
    }
    if (typeof api.onClipboardItem === 'function') api.onClipboardItem(handleClipboardItem);
    if (typeof api.onClipboardUpdate === 'function') {
      api.onClipboardUpdate((list) => {
        clipboardItems = Array.isArray(list) ? list : [];
        if (currentPage === 'clipboard') renderClipboard();
      });
    }
    if (typeof api.onOpenPage === 'function') {
      api.onOpenPage((page) => {
        if (page && PAGES.includes(page)) openIsland(page);
      });
    }

    tick();

    const results = await Promise.allSettled([
      typeof api.getSettings === 'function' ? api.getSettings() : Promise.resolve(null),
      typeof api.getData === 'function' ? api.getData() : Promise.resolve(null),
      typeof api.initial === 'function' ? api.initial() : Promise.resolve(null),
      typeof api.getVolume === 'function' ? api.getVolume() : Promise.resolve(null),
    ]);

    const [settingsRes, dataRes, initialRes, volumeRes] = results;

    if (settingsRes.status === 'fulfilled' && settingsRes.value) {
      settings = { ...DEFAULT_SETTINGS, ...settingsRes.value };
      if (settings.language && settings.language !== 'auto' && I18N.LANG_CODES.includes(settings.language)) {
        language = I18N.normalize(settings.language);
      }
    }
    applyLanguage();
    applyAccent();
    if (!settings.lyrics) {
      lyrics = null;
      lyricsSource = 'online';
      lyricsLoading = false;
      renderLyrics();
    }

    if (dataRes.status === 'fulfilled' && dataRes.value) {
      const data = dataRes.value;
      notes = Array.isArray(data.notes) ? data.notes.slice(0, 200) : [];
      todos = Array.isArray(data.todos) ? data.todos.slice(0, 500) : [];
      clipboardItems = Array.isArray(data.clipboard) ? data.clipboard.slice(0, 30) : [];
    }

    if (!notes.length) {
      let seeded = false;
      try {
        seeded = localStorage.getItem('island.seededNotes') === '1';
      } catch {}
      if (!seeded) {
        notes = [
          {
            id: makeId('n'),
            title: t('seed.title'),
            body: t('seed.body'),
            updatedAt: Date.now(),
          },
        ];
        try {
          localStorage.setItem('island.seededNotes', '1');
        } catch {}
        saveNotesNow();
      }
    }

    activeNoteId = notes.length ? notes[0].id : null;
    renderNotes();
    renderTodos();
    renderClipboard();

    if (initialRes.status === 'fulfilled' && initialRes.value) {
      const initial = initialRes.value;
      if (initial.platform) {
        appPlatform = initial.platform;
        appWayland = !!initial.wayland;
        applyPlatformUI();
        updateDoubaoUI();
        if (settings.doubaoVoice) refreshDoubaoStatus(true);
      }
      if (initial.version) els.settingsVersion.textContent = `v${initial.version}`;
      if (!gotLiveMedia && initial.media) applyMedia(initial.media);
      if (!gotLiveStats && initial.stats) applyStats(initial.stats);
    }

    if (volumeRes.status === 'fulfilled' && volumeRes.value) applyVolume(volumeRes.value);

    if (settings.lyrics && media.available && !lyrics && !lyricsLoading) loadLyrics();

    try {
      api.setIgnore(true);
    } catch {}

    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(updateHitRect).observe(island);
    }
    updateHitRect();

    setInterval(tick, 250);

    if (isPreview) {
      setTimeout(() => {
        if (previewParams.has('open')) {
          const page = previewParams.get('page');
          openIsland(page && PAGES.includes(page) ? page : undefined);
        }
      }, 900);
    }
  }

  init();
})();
