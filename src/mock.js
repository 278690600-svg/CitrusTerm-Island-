/* Browser-only demo data. In Electron, preload.js provides window.islandAPI. */
(function () {
  'use strict';

  const I18N = window.IslandI18n;
  const params = new URLSearchParams(location.search);
  const language = I18N.normalize(params.get('lang') || navigator.language);
  const mt = (key, vars) => I18N.translate(language, key, vars);
  const empty = params.has('empty');

  function art(a, b, c) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      `<stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` +
      '</linearGradient><radialGradient id="h" cx=".24" cy=".18" r=".85">' +
      '<stop offset="0" stop-color="rgba(255,255,255,.5)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/>' +
      '</radialGradient></defs>' +
      '<rect width="400" height="400" fill="url(#g)"/>' +
      '<rect width="400" height="400" fill="url(#h)"/>' +
      '<circle cx="322" cy="88" r="118" fill="rgba(255,255,255,.12)"/>' +
      '<circle cx="70" cy="340" r="170" fill="rgba(0,0,0,.17)"/>' +
      '<path d="M0 300 Q 100 238 200 300 T 400 278 V400 H0Z" fill="rgba(0,0,0,.22)"/>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const tracks = [
    {
      title: 'Midnight Drive',
      artist: 'Nova Lane',
      album: 'Neon Horizons',
      app: 'Spotify',
      duration: 224,
      art: art('#1e3a8a', '#7c3aed', '#ec4899'),
      lyrics: [
        [6, 'City lights are running through the glass'],
        [18, 'We don\'t need a reason, don\'t need a map'],
        [31, 'Midnight drive, the radio is low'],
        [43, 'Chasing every signal, let it go'],
        [56, 'Neon shadows dancing on your face'],
        [69, 'Somewhere on the highway, out of place'],
        [82, 'If the morning finds us on the road'],
        [95, 'We can keep on driving, take it slow'],
        [110, mt('lyrics.instrumental')],
        [124, 'Turn the volume up, forget the time'],
        [138, 'Every little moment feels like mine'],
        [152, 'Midnight drive, we\'re never coming down'],
        [168, 'City lights are fading out of town'],
        [186, 'Na na na, na na na…'],
        [204, 'Take it slow, take it slow'],
      ],
    },
    {
      title: '晚风',
      artist: '陈婧霏',
      album: '陈婧霏',
      app: '网易云音乐',
      duration: 251,
      art: art('#b45309', '#dc2626', '#7c3aed'),
      lyrics: [
        [5, '晚风吹过旧街道'],
        [17, '路灯把影子拉得很长'],
        [29, '你说的话还在耳边'],
        [42, '像一封没有寄出的信'],
        [55, '时间慢慢，把颜色冲淡'],
        [68, '只剩晚风，替我回答'],
        [81, '如果那天我没有回头'],
        [94, '会不会刚好遇见你'],
        [108, '晚风啊，请带走我的思念'],
        [122, '吹到那年的夏天'],
        [137, '晚风啊，别叫醒我的梦'],
        [152, '让我再停留一会儿'],
        [168, mt('lyrics.instrumental')],
        [183, '时间慢慢，把颜色冲淡'],
        [197, '只剩晚风，替我回答'],
        [212, '晚风啊，请带走我的思念'],
        [228, '吹到那年的夏天'],
        [243, '吹到那年的夏天'],
      ],
    },
    {
      title: 'Sunset Lover',
      artist: 'Petit Biscuit',
      album: 'Presence',
      app: 'QQ音乐',
      duration: 238,
      art: art('#0891b2', '#2563eb', '#a855f7'),
      lyrics: [
        [8, 'Sunset lover, stay a little while'],
        [22, 'Golden water, painted in your smile'],
        [36, 'We are floating where the skyline ends'],
        [50, 'Sunset lover, we don\'t need to pretend'],
        [66, 'Ooh, ooh, ooh…'],
        [82, 'Ooh, ooh, ooh…'],
        [98, 'Let the daylight slip into the sea'],
        [114, 'Every color feels like you and me'],
        [130, 'Sunset lover, stay a little while'],
        [146, 'Golden water, painted in your smile'],
        [162, 'Ooh, ooh, ooh…'],
        [180, 'We don\'t need to pretend'],
        [198, 'Sunset lover…'],
        [216, 'Ooh, ooh, ooh…'],
        [228, mt('lyrics.instrumental')],
      ],
    },
  ];

  const mediaListeners = new Set();
  const statsListeners = new Set();
  const clipboardListeners = new Set();
  const clipboardUpdateListeners = new Set();

  let index = 0;
  let playing = !empty;
  let anchorPos = 74;
  let anchorTime = performance.now();
  let cpu = 21;
  let battery = { present: true, percent: 86, charging: true, plugged: true };
  let volume = { volume: 42, muted: false };

  let savedSettings = {
    autoStart: false,
    fullscreenHide: true,
    lyrics: true,
    weather: true,
    clipboardHistory: true,
    batteryAlerts: true,
    wheelVolume: true,
    accent: 'auto',
    language: params.get('lang') || 'auto',
  };

  let notes = [
    {
      id: 'n1',
      title: mt('mock.note1Title'),
      body: mt('mock.note1Body'),
      updatedAt: Date.now() - 1000 * 60 * 36,
    },
    {
      id: 'n2',
      title: mt('mock.note2Title'),
      body: mt('mock.note2Body'),
      updatedAt: Date.now() - 1000 * 60 * 60 * 5,
    },
    {
      id: 'n3',
      title: mt('mock.note3Title'),
      body: mt('mock.note3Body'),
      updatedAt: Date.now() - 1000 * 60 * 60 * 26,
    },
  ];

  let todos = [
    { id: 't1', text: mt('mock.todo1'), done: false, createdAt: Date.now() - 3600000 },
    { id: 't2', text: mt('mock.todo2'), done: true, createdAt: Date.now() - 7200000 },
    { id: 't3', text: mt('mock.todo3'), done: false, createdAt: Date.now() - 10800000 },
    { id: 't4', text: mt('mock.todo4'), done: false, createdAt: Date.now() - 14400000 },
  ];

  let clipboard = [
    { id: 'c1', text: 'https://github.com/electron/electron/releases', at: Date.now() - 120000 },
    { id: 'c2', text: mt('mock.clip2'), at: Date.now() - 600000 },
    { id: 'c3', text: 'D:\\开发文件\\灵动岛\\src\\index.html', at: Date.now() - 1800000 },
  ];

  const appNames = [
    '微信',
    'QQ',
    mt('source.netease'),
    'Visual Studio Code',
    'Google Chrome',
    'Photoshop',
    'Steam',
    'Windows Terminal',
    mt('mock.calculator'),
    mt('mock.notepad'),
    'Figma',
    '钉钉',
    '企业微信',
    'Word',
    'Excel',
  ];

  const apps = appNames.map((name, i) => ({ name, path: `mock://app/${i}` }));

  function currentPos() {
    if (!playing) return anchorPos;
    return Math.min(tracks[index].duration, anchorPos + (performance.now() - anchorTime) / 1000);
  }

  function snapshot() {
    if (empty) return { available: false };
    const track = tracks[index];
    return {
      available: true,
      title: track.title,
      artist: track.artist,
      album: track.album,
      app: track.app,
      duration: track.duration,
      position: Math.round(currentPos() * 100) / 100,
      isPlaying: playing,
      canPlayPause: true,
      canNext: true,
      canPrev: true,
      art: track.art,
    };
  }

  function emitMedia() {
    const data = snapshot();
    mediaListeners.forEach((cb) => cb(data));
  }

  function makeStats() {
    cpu = Math.max(4, Math.min(88, cpu + (Math.random() - 0.48) * 9));
    const cores = 16;
    const memTotal = 31.9 * 1024 ** 3;
    const memPercent = 61 + Math.round(Math.sin(Date.now() / 22000) * 4);
    const diskTotal = 512 * 1024 ** 3;
    const diskPercent = 72;
    const netRx = 1.2 * 1024 * 1024 + Math.sin(Date.now() / 4000) * 800 * 1024;
    const netTx = 120 * 1024 + Math.sin(Date.now() / 6000) * 60 * 1024;
    return {
      time: Date.now(),
      cpu: Math.round(cpu),
      cores,
      mem: {
        total: memTotal,
        used: memTotal * (memPercent / 100),
        percent: memPercent,
      },
      disk: {
        letter: 'C:',
        total: diskTotal,
        used: diskTotal * (diskPercent / 100),
        percent: diskPercent,
      },
      battery,
      gpu: { name: 'AMD Radeon(TM) Graphics', utilization: 17 + Math.round(Math.sin(Date.now() / 7000) * 8) },
      net: { rx: Math.max(0, netRx), tx: Math.max(0, netTx) },
      weather: { text: mt('weather.clear'), temp: 26, code: '113', at: Date.now() },
      uptime: 3 * 86400 + 7 * 3600 + 1284,
      hostname: 'DESKTOP-ISLAND',
    };
  }

  function emitStats() {
    const data = makeStats();
    statsListeners.forEach((cb) => cb(data));
  }

  setInterval(() => {
    if (playing && currentPos() >= tracks[index].duration) {
      index = (index + 1) % tracks.length;
      anchorPos = 0;
      anchorTime = performance.now();
    }
    emitMedia();
  }, 1000);

  setInterval(emitStats, 2000);

  function findTrack(title, artist) {
    return (
      tracks.find((track) => track.title === title && track.artist === artist) ||
      tracks.find((track) => track.title === title) ||
      null
    );
  }

  window.islandMock = function createMock() {
    return {
      initial: async () => ({
        media: snapshot(),
        stats: makeStats(),
        version: '1.4.0',
        language,
      }),
      setIgnore: () => {},
      setFocusable: () => {},
      dragStart: () => {},
      dragMove: () => {},
      dragEnd: () => {},
      doubaoStatus: async () => ({ supported: true, running: true }),
      doubaoVoice: async () => ({ ok: true, mode: 'hold', action: 'down' }),
      suspendShortcuts: async () => true,
      resumeShortcuts: async () => true,
      mediaCommand: async (action, position) => {
        if (action === 'toggle') {
          if (playing) {
            anchorPos = currentPos();
            playing = false;
          } else {
            if (currentPos() >= tracks[index].duration) anchorPos = 0;
            playing = true;
            anchorTime = performance.now();
          }
        } else if (action === 'next' || action === 'prev') {
          index =
            action === 'next'
              ? (index + 1) % tracks.length
              : (index - 1 + tracks.length) % tracks.length;
          anchorPos = 0;
          anchorTime = performance.now();
          playing = true;
        } else if (action === 'seek') {
          anchorPos = Math.max(0, Math.min(tracks[index].duration, Number(position) || 0));
          anchorTime = performance.now();
        }
        setTimeout(emitMedia, 80);
        return { ok: true };
      },
      onMedia: (cb) => {
        mediaListeners.add(cb);
        return () => mediaListeners.delete(cb);
      },
      onStats: (cb) => {
        statsListeners.add(cb);
        return () => statsListeners.delete(cb);
      },
      getSettings: async () => ({ ...savedSettings }),
      setSettings: async (patch) => {
        savedSettings = { ...savedSettings, ...patch };
        return { ...savedSettings };
      },
      getAutoStart: async () => savedSettings.autoStart,
      setAutoStart: async (enabled) => {
        savedSettings.autoStart = !!enabled;
        return savedSettings.autoStart;
      },
      getData: async () => ({ notes, todos, clipboard }),
      saveData: async (payload) => {
        if (Array.isArray(payload.notes)) notes = payload.notes;
        if (Array.isArray(payload.todos)) todos = payload.todos;
        return true;
      },
      copyText: async (text) => {
        const item = { id: `c${Date.now()}`, text, at: Date.now() };
        clipboard = [item, ...clipboard.filter((entry) => entry.text !== text)].slice(0, 30);
        clipboardListeners.forEach((cb) => cb(item));
        return true;
      },
      clearClipboard: async () => {
        clipboard = [];
        clipboardUpdateListeners.forEach((cb) => cb([]));
        return true;
      },
      removeClipboard: async (id) => {
        clipboard = clipboard.filter((entry) => entry.id !== id);
        clipboardUpdateListeners.forEach((cb) => cb(clipboard));
        return true;
      },
      onClipboardItem: (cb) => {
        clipboardListeners.add(cb);
        return () => clipboardListeners.delete(cb);
      },
      onClipboardUpdate: (cb) => {
        clipboardUpdateListeners.add(cb);
        return () => clipboardUpdateListeners.delete(cb);
      },
      getLyrics: async (title, artist) => {
        const track = findTrack(title, artist);
        if (!track) return null;
        await new Promise((resolve) => setTimeout(resolve, 220));
        return {
          lines: track.lyrics.map(([t, text]) => ({ t, text })),
          source: 'local',
        };
      },
      getVolume: async () => volume,
      setVolume: async (value) => {
        volume = { volume: Math.max(0, Math.min(100, Math.round(Number(value) || 0))), muted: false };
        return { ok: true, ...volume };
      },
      toggleVolume: async () => {
        volume = { ...volume, muted: !volume.muted };
        return { ok: true, ...volume };
      },
      listApps: async () => apps,
      openApp: async () => ({ ok: true }),
      notify: () => {},
      resetPosition: async () => true,
      openDataFolder: () => {},
      getStats: async () => makeStats(),
      hide: () => {},
      quit: () => {},
      onOpenPage: () => () => {},
    };
  };
})();
