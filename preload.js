'use strict';

const { contextBridge, ipcRenderer } = require('electron');

function subscribe(channel, callback) {
  const listener = (_event, data) => callback(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('islandAPI', {
  initial: () => ipcRenderer.invoke('island:initial'),

  setIgnore: (ignore) => ipcRenderer.send('island:pointer', !!ignore),
  setFocusable: (focusable) => ipcRenderer.send('island:focusable', !!focusable),
  setHitRect: (rect) => ipcRenderer.send('island:hit-rect', rect),

  dragStart: () => ipcRenderer.send('island:drag-start'),
  dragMove: () => ipcRenderer.send('island:drag-move'),
  dragEnd: () => ipcRenderer.send('island:drag-end'),

  mediaCommand: (action, position) => ipcRenderer.invoke('media:command', { action, position }),
  onMedia: (callback) => subscribe('media:update', callback),
  onStats: (callback) => subscribe('stats:update', callback),

  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (patch) => ipcRenderer.invoke('settings:set', patch),
  getAutoStart: () => ipcRenderer.invoke('autostart:get'),
  setAutoStart: (enabled) => ipcRenderer.invoke('autostart:set', !!enabled),

  doubaoStatus: () => ipcRenderer.invoke('doubao:status'),
  doubaoVoice: (payload) => ipcRenderer.invoke('doubao:voice', payload),
  suspendShortcuts: () => ipcRenderer.invoke('shortcuts:suspend'),
  resumeShortcuts: () => ipcRenderer.invoke('shortcuts:resume'),

  getData: () => ipcRenderer.invoke('data:get'),
  saveData: (payload) => ipcRenderer.invoke('data:save', payload),

  copyText: (text) => ipcRenderer.invoke('clipboard:copy', text),
  clearClipboard: () => ipcRenderer.invoke('clipboard:clear'),
  removeClipboard: (id) => ipcRenderer.invoke('clipboard:remove', id),
  onClipboardItem: (callback) => subscribe('clipboard:item', callback),
  onClipboardUpdate: (callback) => subscribe('clipboard:update', callback),

  getLyrics: (title, artist) => ipcRenderer.invoke('lyrics:get', { title, artist }),

  getVolume: () => ipcRenderer.invoke('volume:get'),
  setVolume: (volume) => ipcRenderer.invoke('volume:set', { volume }),
  toggleVolume: () => ipcRenderer.invoke('volume:toggle'),

  listApps: () => ipcRenderer.invoke('apps:list'),
  openApp: (path) => ipcRenderer.invoke('apps:open', path),

  notify: (title, body) => ipcRenderer.send('app:notify', { title, body }),

  resetPosition: () => ipcRenderer.invoke('window:reset-position'),
  openDataFolder: () => ipcRenderer.send('window:open-data'),

  getStats: () => ipcRenderer.invoke('stats:get'),
  hide: () => ipcRenderer.send('island:hide'),
  quit: () => ipcRenderer.send('island:quit'),

  onOpenPage: (callback) => subscribe('island:open-page', callback),
});
