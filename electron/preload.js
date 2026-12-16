// The only bridge between the studio page and the desktop: file dialogs, the slicer hand-off, menu commands,
// unsaved changes and updates. The page finds it as window.weftDesktop (undefined in a browser).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('weftDesktop', {
  saveFile: (filename, data) => ipcRenderer.invoke('save-file', { filename, data }),
  openInSlicer: (filename, data) => ipcRenderer.invoke('open-in-slicer', { filename, data }),
  showInFolder: (file) => ipcRenderer.invoke('show-in-folder', file),
  openDesign: () => ipcRenderer.invoke('open-design'),
  setTitle: (name) => ipcRenderer.invoke('set-title', name),
  setUI: (ui) => ipcRenderer.invoke('set-ui', ui),
  info: () => ipcRenderer.invoke('app-info'),
  // Menu commands (and files or weft:// links opened from outside) arrive here as (action, arg). Setting the
  // listener also tells the app the page is ready: anything sent before that waits until now.
  onMenu: (cb) => {
    ipcRenderer.on('menu', (_e, action, arg) => cb(action, arg));
    ipcRenderer.send('page-ready');
  },
  // Whether the design on screen has changes that are not saved yet: the window title says "Edited", and
  // closing the window (or restarting for an update) asks to save them first.
  setEdited: (edited) => ipcRenderer.invoke('set-edited', !!edited),
  // Updates: cb({ state: 'checking' | 'downloading' | 'ready' | 'error' | 'idle', version?, percent?, message? })
  onUpdate: (cb) => {
    ipcRenderer.on('update', (_e, u) => cb(u));
    ipcRenderer.send('update-listen');
  },
  installUpdate: () => ipcRenderer.invoke('install-update'),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
});
