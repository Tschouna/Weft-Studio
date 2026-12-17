// Weft Studio desktop shell: one window around the studio in ../app, a native menu, real file dialogs,
// "open in slicer", .weft design files, weft:// links, a prompt before unsaved changes are lost and (once a
// GitHub repo is configured) automatic updates.
const { app, BrowserWindow, Menu, dialog, ipcMain, shell, protocol, nativeTheme, screen, session } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const pkg = require('../package.json');

const APP_DIR = path.join(__dirname, '..', 'app');
const SCHEME = 'weft';
const ORIGIN = `${SCHEME}://studio`;

// The studio is served from a private scheme so ES modules, module workers and storage behave as on the web.
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.jpg': 'image/jpeg',
};
// What the page may reach: its own files, the swisstopo services behind Panels → Terrain, and the share
// service. The same policy sits in a <meta> tag in index.html and classic.html; this header also covers the
// workers, which a <meta> tag does not reach.
const CONNECT = ['https://api3.geo.admin.ch', 'https://data.geo.admin.ch', 'https://wms.geo.admin.ch', 'https://edwoyurpgqqqxdamlujg.supabase.co'];
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://wms.geo.admin.ch",
  "font-src 'self'",
  "worker-src 'self' blob:",
  `connect-src 'self' data: blob: ${CONNECT.join(' ')}`,
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join('; ');

// ---------------------------------------------------------------- settings (window size, folders, recent files)
const settingsFile = () => path.join(app.getPath('userData'), 'settings.json');
let settings = {};
function loadSettings() {
  try { settings = JSON.parse(fs.readFileSync(settingsFile(), 'utf8')) || {}; } catch { settings = {}; }
}
// (written a moment after the last change, so dragging the window does not write the file on every pixel)
let saveTimer = null;
function writeSettings() {
  clearTimeout(saveTimer); saveTimer = null;
  try { fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2)); } catch { /* not fatal */ }
}
function saveSettings(now = false) {
  if (now) { writeSettings(); return; }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeSettings, 400);
}
const exportDir = () => settings.exportDir || path.join(app.getPath('documents'), 'Weft Studio');

// ---------------------------------------------------------------- window
let win = null;
let shown = false; // (the window first appears once its page has painted)
// The page signs in once its menu listener is set up; anything sent before then (a file opened from the
// Explorer at launch, a weft:// link) waits here.
let pageReady = false;
const outbox = [];
// What the page last reported: its title, and whether the design on it has changes not yet saved.
let pageTitle = 'Weft Studio';
let edited = false;
let allowClose = false;
// (set while the app is quitting rather than only closing its window: on a Mac that differs)
let quitting = false;

// Bounds from the last run, if they still land on a screen (a monitor may have been unplugged since).
function restoredBounds() {
  const b = settings.bounds;
  if (!b || !(b.width > 0) || !(b.height > 0)) return { width: 1440, height: 900 };
  if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) return { width: b.width, height: b.height };
  const area = screen.getDisplayMatching(b).workArea;
  const overlapX = Math.min(b.x + b.width, area.x + area.width) - Math.max(b.x, area.x);
  const overlapY = Math.min(b.y + b.height, area.y + area.height) - Math.max(b.y, area.y);
  if (overlapX < 120 || overlapY < 80) return { width: Math.min(b.width, area.width), height: Math.min(b.height, area.height) };
  return { x: b.x, y: b.y, width: b.width, height: b.height };
}

function createWindow() {
  pageReady = false;
  shown = false;
  allowClose = false;
  quitting = false;
  win = new BrowserWindow({
    ...restoredBounds(),
    minWidth: 960, minHeight: 640,
    title: 'Weft Studio',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#111110' : '#f2f2f0',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
      spellcheck: false,
    },
  });
  // shown once the first frame is painted, already maximised if it was last time: no white flash, no jump
  win.once('ready-to-show', () => {
    if (settings.maximized) win.maximize();
    win.show();
    shown = true;
  });
  const remember = () => {
    if (!win || win.isDestroyed() || win.isMinimized() || win.isFullScreen()) return;
    settings.maximized = win.isMaximized();
    settings.bounds = win.getNormalBounds();
    saveSettings();
  };
  win.on('resize', remember);
  win.on('move', remember);
  win.on('maximize', remember);
  win.on('unmaximize', remember);
  win.on('close', (e) => {
    remember();
    saveSettings(true);
    if (allowClose || !edited) return;
    e.preventDefault();
    askToSave().then((choice) => {
      if (choice === 'discard') closeNow();
      else if (choice === 'save') { afterSave = 'close'; send('save'); }
      else quitting = false;
    });
  });
  win.on('closed', () => { win = null; pageReady = false; outbox.length = 0; edited = false; });

  // the title is the page's (the design's name) with a word added while there are unsaved changes
  win.on('page-title-updated', (e, title) => { e.preventDefault(); pageTitle = title || 'Weft Studio'; syncTitle(); });

  const wc = win.webContents;
  wc.on('did-start-navigation', (details) => { if (details.isMainFrame && !details.isSameDocument) pageReady = false; });
  wc.on('render-process-gone', () => { pageReady = false; });
  win.loadURL(pageURL());
}
// Weft 2.0 is index.html; the 1.x design stays available as classic.html
const pageURL = () => `${ORIGIN}/${settings.ui === 'classic' ? 'classic.html' : 'index.html'}`;
function setUI(ui) {
  settings.ui = ui === 'classic' ? 'classic' : 'v2';
  saveSettings(true);
  buildMenu();
  if (win && !win.isDestroyed()) win.loadURL(pageURL());
}
function syncTitle() {
  if (!win || win.isDestroyed()) return;
  const base = pageTitle.replace(/ · Weft Studio$/, '');
  win.setTitle(edited && base !== pageTitle ? `${base} · Edited · Weft Studio` : pageTitle);
  if (process.platform === 'darwin') win.setDocumentEdited(edited);
}
const designName = () => pageTitle.replace(/ · Weft Studio$/, '') || 'this design';

function send(action, arg) {
  if (!win || win.isDestroyed()) {
    // (on a Mac the app runs on with no window: a file or link opened then gets one)
    if (!app.isReady() || !['load-design', 'open-share'].includes(action)) return;
    createWindow();
  }
  if (!pageReady) { outbox.push([action, arg]); return; }
  win.webContents.send('menu', action, arg);
}
function focusWindow() {
  if (!win || win.isDestroyed() || !shown) return;
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.show();
  win.focus();
}

// ---------------------------------------------------------------- unsaved changes
// Save, Don't save or Cancel, before the window closes or restarts for an update. 'save' sends the page's own
// Save command; once the design file is written the window goes on to close (or update).
let afterSave = null;
async function askToSave(reason = 'close') {
  if (!win || win.isDestroyed()) return 'discard';
  const { response } = await dialog.showMessageBox(win, {
    type: 'warning',
    buttons: ['Save…', 'Don’t Save', 'Cancel'],
    defaultId: 0, cancelId: 2, noLink: true,
    title: 'Unsaved changes',
    message: reason === 'update' ? `Save ${designName()} to a design file before restarting?` : `Save ${designName()} to a design file before closing?`,
    detail: reason === 'update'
      ? 'Weft Studio restarts to finish the update. Your changes stay in Weft Studio, but not in a design file.'
      : 'Your changes stay in Weft Studio, but not in a design file.',
  });
  return ['save', 'discard', 'cancel'][response] || 'cancel';
}
function closeNow() {
  allowClose = true;
  if (quitting) app.quit(); else win?.close();
}
function finishAfterSave() {
  const next = afterSave;
  afterSave = null;
  if (next === 'close') closeNow();
  else if (next === 'update') installUpdate(true);
}

// ---------------------------------------------------------------- design files (.weft) and weft:// links
function addRecent(file) {
  settings.recent = [file, ...(settings.recent || []).filter((f) => f !== file)].slice(0, 8);
  saveSettings();
  app.addRecentDocument(file);
  buildMenu();
}
function openDesignFile(file) {
  try {
    const text = fs.readFileSync(file, 'utf8');
    send('load-design', { text, path: file });
    addRecent(file);
    focusWindow();
  } catch (e) {
    settings.recent = (settings.recent || []).filter((f) => f !== file);
    saveSettings();
    buildMenu();
    dialog.showErrorBox('Could not open the design', `${file}\n\n${e.message}`);
  }
}
async function chooseDesignFile() {
  const r = await dialog.showOpenDialog(win, {
    title: 'Open design',
    defaultPath: settings.designDir || exportDir(),
    filters: [{ name: 'Weft design', extensions: ['weft', 'json'] }],
    properties: ['openFile'],
  });
  if (r.canceled || !r.filePaths[0]) return;
  settings.designDir = path.dirname(r.filePaths[0]);
  openDesignFile(r.filePaths[0]);
}
const fromArgv = (argv) => argv.find((a) => /\.weft$/i.test(a) && fs.existsSync(a));
// weft://open/<code> opens a shared design: the page gets the code as an 'open-share' command
const shareFrom = (url) => {
  const m = /^weft:\/\/open\/([A-Za-z0-9_-]{1,64})\/?(?:[?#].*)?$/i.exec(String(url || '').trim());
  return m ? m[1] : null;
};
const linkFromArgv = (argv) => argv.map(shareFrom).find(Boolean) || null;
function openShare(code) { send('open-share', code); focusWindow(); }
function openFromArgv(argv) {
  const f = fromArgv(argv);
  if (f) openDesignFile(f);
  const code = linkFromArgv(argv);
  if (code) openShare(code);
}

// ---------------------------------------------------------------- IPC from the studio
// Only the studio page itself may call these.
const fromStudio = (e) => {
  const url = e.senderFrame?.url || '';
  return url === ORIGIN || url.startsWith(`${ORIGIN}/`);
};
const handle = (channel, fn) => ipcMain.handle(channel, (e, ...args) => {
  if (!fromStudio(e)) throw new Error('not allowed');
  return fn(e, ...args);
});
const FILTERS = {
  zip: [{ name: 'Print files', extensions: ['zip'] }],
  png: [{ name: 'PNG image', extensions: ['png'] }],
  weft: [{ name: 'Weft design', extensions: ['weft'] }],
  '3mf': [{ name: '3MF model', extensions: ['3mf'] }],
  stl: [{ name: 'STL model', extensions: ['stl'] }],
};
// (a name the page suggests is only ever a file name, never a path)
const safeName = (filename, fallback) => path.basename(String(filename || '')).replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').slice(0, 180) || fallback;

handle('save-file', async (_e, { filename, data }) => {
  const name = safeName(filename, 'weft-file');
  const ext = path.extname(name).slice(1).toLowerCase();
  const isDesign = ext === 'weft';
  try {
    const base = isDesign ? settings.designDir || exportDir() : exportDir();
    fs.mkdirSync(base, { recursive: true });
    const r = await dialog.showSaveDialog(win, {
      title: isDesign ? 'Save design' : 'Save',
      defaultPath: path.join(base, name),
      filters: FILTERS[ext] || [],
    });
    if (r.canceled || !r.filePath) { if (isDesign && afterSave) { afterSave = null; quitting = false; } return { canceled: true }; }
    fs.writeFileSync(r.filePath, Buffer.from(data));
    if (isDesign) {
      settings.designDir = path.dirname(r.filePath); addRecent(r.filePath);
      if (afterSave) setImmediate(finishAfterSave);
    } else { settings.exportDir = path.dirname(r.filePath); saveSettings(); }
    return { path: r.filePath };
  } catch (err) {
    if (isDesign && afterSave) { afterSave = null; quitting = false; }
    throw err;
  }
});

// Writes the 3MF into the export folder and opens it with whatever the system uses for .3mf files
// (Bambu Studio, OrcaSlicer, PrusaSlicer...).
handle('open-in-slicer', async (_e, { filename, data }) => {
  const dir = path.join(exportDir(), 'Sent to slicer');
  fs.mkdirSync(dir, { recursive: true });
  // (always a .3mf, whatever name the page sends, so only a slicer can open it)
  const file = path.join(dir, `${safeName(filename, 'weft').replace(/\.[^.]*$/, '') || 'weft'}.3mf`);
  fs.writeFileSync(file, Buffer.from(data));
  const err = await shell.openPath(file);
  return err ? { path: file, error: err } : { path: file };
});

handle('show-in-folder', (_e, file) => { if (typeof file === 'string' && path.isAbsolute(file) && fs.existsSync(file)) shell.showItemInFolder(file); });
handle('open-design', () => chooseDesignFile());
handle('set-ui', (_e, ui) => setUI(ui));
handle('set-title', (_e, name) => { pageTitle = name ? `${name} · Weft Studio` : 'Weft Studio'; syncTitle(); });
handle('app-info', () => ({ version: app.getVersion(), platform: process.platform, exportDir: exportDir(), updates: !!pkg.weft?.updateRepo, update: updateState }));
handle('set-edited', (_e, on) => { edited = !!on; syncTitle(); });
handle('install-update', () => installUpdate(false));
handle('check-for-updates', () => checkForUpdates(true));
ipcMain.on('page-ready', (e) => {
  if (!fromStudio(e) || !win || e.sender !== win.webContents) return;
  pageReady = true;
  for (const [action, arg] of outbox.splice(0)) win.webContents.send('menu', action, arg);
});
// a page that starts listening for updates hears where things stand (a download may have started already)
ipcMain.on('update-listen', (e) => {
  if (fromStudio(e) && updateState.state !== 'idle') e.sender.send('update', updateState);
});

// ---------------------------------------------------------------- menu
function buildMenu() {
  const recent = (settings.recent || []).filter((f) => fs.existsSync(f));
  const mac = process.platform === 'darwin';
  const ready = updateState.state === 'ready';
  const template = [
    ...(mac ? [{ role: 'appMenu' }] : []),
    {
      label: '&File',
      submenu: [
        { label: 'New Design', accelerator: 'CmdOrCtrl+N', click: () => send('new') },
        { label: 'Open Design…', accelerator: 'CmdOrCtrl+O', click: () => chooseDesignFile() },
        {
          label: 'Open Recent',
          submenu: recent.length
            ? [...recent.map((f) => ({ label: path.basename(f), click: () => openDesignFile(f) })), { type: 'separator' }, { label: 'Clear Recent', click: () => { settings.recent = []; saveSettings(); app.clearRecentDocuments(); buildMenu(); } }]
            : [{ label: 'No recent designs', enabled: false }],
        },
        { label: 'Save Design As…', accelerator: 'CmdOrCtrl+S', click: () => send('save') },
        { type: 'separator' },
        { label: 'Export Print Files…', accelerator: 'CmdOrCtrl+E', click: () => send('export') },
        { label: 'Open in Slicer', accelerator: 'CmdOrCtrl+Shift+E', click: () => send('slicer') },
        { label: 'Save Cover Image…', accelerator: 'CmdOrCtrl+Shift+S', click: () => send('cover') },
        { type: 'separator' },
        { label: 'Show Export Folder', click: () => { fs.mkdirSync(exportDir(), { recursive: true }); shell.openPath(exportDir()); } },
        { type: 'separator' },
        mac ? { role: 'close' } : { role: 'quit', label: 'Exit' },
      ],
    },
    {
      label: '&Edit',
      submenu: [
        // the page handles these keys itself (and leaves text fields their own undo), so they are only shown here
        { label: 'Undo', accelerator: 'CmdOrCtrl+Z', registerAccelerator: false, click: () => send('undo') },
        { label: 'Redo', accelerator: 'CmdOrCtrl+Shift+Z', registerAccelerator: false, click: () => send('redo') },
        { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
      ],
    },
    {
      label: '&Design',
      submenu: [
        { label: 'Shuffle', accelerator: 'CmdOrCtrl+R', click: () => send('shuffle') },
        { label: 'Shuffle Shape', accelerator: 'CmdOrCtrl+1', click: () => send('shuffle', 'shape') },
        { label: 'Shuffle Surface', accelerator: 'CmdOrCtrl+2', click: () => send('shuffle', 'surface') },
        { label: 'Shuffle Colours', accelerator: 'CmdOrCtrl+3', click: () => send('shuffle', 'colour') },
        { type: 'separator' },
        { label: 'Toggle Multicolour', accelerator: 'CmdOrCtrl+M', click: () => send('multicolor') },
      ],
    },
    {
      label: '&View',
      submenu: [
        { label: 'Search Everything…', accelerator: 'CmdOrCtrl+K', click: () => send('palette') },
        { type: 'separator' },
        { label: 'Studio', accelerator: 'F1', click: () => send('view', 'studio') },
        { label: 'Print Check', accelerator: 'F2', click: () => send('view', 'print') },
        { label: 'Frame Object', accelerator: 'F', registerAccelerator: false, click: () => send('frame') },
        { type: 'separator' },
        { label: 'Dimensions', accelerator: 'CmdOrCtrl+D', click: () => send('toggle', 'dims') },
        { label: 'Size Reference', accelerator: 'CmdOrCtrl+Shift+R', click: () => send('toggle', 'ref') },
        { label: 'Drag Points', click: () => send('toggle', 'handles') },
        { label: 'See-through', click: () => send('toggle', 'xray') },
        { label: 'Cutaway', click: () => send('toggle', 'cut') },
        { label: 'Turntable', click: () => send('toggle', 'spin') },
        { label: 'Light or Dark', click: () => send('theme') },
        { type: 'separator' },
        { label: 'Panels', accelerator: 'CmdOrCtrl+P', click: () => send('panels') },
        { label: 'Collection', click: () => send('collection') },
        { label: 'Print Guide', click: () => send('guide') },
        {
          label: 'Design',
          submenu: [
            { label: 'Weft 2.0', type: 'radio', checked: settings.ui !== 'classic', click: () => send('ui', 'v2') },
            { label: 'Classic', type: 'radio', checked: settings.ui === 'classic', click: () => send('ui', 'classic') },
          ],
        },
        { type: 'separator' },
        { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        ...(app.isPackaged ? [] : [{ role: 'reload', accelerator: 'F5' }, { role: 'toggleDevTools' }]),
      ],
    },
    {
      label: '&Help',
      submenu: [
        ...(ready ? [{ label: `Restart to Update to ${updateState.version}`, click: () => installUpdate(false) }, { type: 'separator' }] : []),
        { label: 'Print Guide', click: () => send('guide') },
        { label: 'Keyboard Shortcuts', click: () => send('shortcuts') },
        { label: 'Check for Updates…', enabled: !ready && updateState.state !== 'downloading', click: () => checkForUpdates(true) },
        { label: 'Open App Data Folder', click: () => shell.openPath(app.getPath('userData')) },
        { type: 'separator' },
        {
          label: 'About Weft Studio',
          click: () => dialog.showMessageBox(win, {
            type: 'info', title: 'About Weft Studio', message: `Weft Studio ${app.getVersion()}`,
            detail: 'Parametric homeware for 3D printing: planters, vases, bowls, trays, boxes, lamps, lanterns and more, exported ready for your slicer.\n\nElectron ' + process.versions.electron,
          }),
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ---------------------------------------------------------------- updates
// Turned on by setting "weft.updateRepo" in package.json and publishing releases to that GitHub repo.
// A new version downloads quietly in the background (the taskbar button shows the progress); the page says
// so, and once it is in, offers "Restart to update". Otherwise it installs the next time the app closes.
let updater = null;
let manualCheck = false;
// idle, checking, downloading (percent), ready (version) or error (message); the page gets every change
let updateState = { state: 'idle' };
function setUpdate(next) {
  const was = updateState.state;
  updateState = { ...next };
  if (win && !win.isDestroyed()) {
    if (next.state === 'downloading') win.setProgressBar(Math.max(0.01, (next.percent || 0) / 100));
    else win.setProgressBar(-1);
    win.webContents.send('update', updateState);
  }
  if (was !== next.state && (was === 'ready' || next.state === 'ready' || next.state === 'downloading' || was === 'downloading')) buildMenu();
}
function checkForUpdates(manual) {
  if (!app.isPackaged || !pkg.weft?.updateRepo) {
    if (manual) dialog.showMessageBox(win, { type: 'info', message: 'Automatic updates are not set up yet', detail: 'This copy of Weft Studio was built without an update source. Install the newest version by hand.' });
    return;
  }
  if (updateState.state === 'downloading' || updateState.state === 'ready') return;
  manualCheck = !!manual;
  try {
    if (!updater) {
      updater = require('electron-updater').autoUpdater;
      updater.autoDownload = true;
      updater.autoInstallOnAppQuit = true;
      updater.on('checking-for-update', () => setUpdate({ state: 'checking' }));
      updater.on('update-available', (info) => {
        setUpdate({ state: 'downloading', version: info?.version, percent: 0 });
        if (manualCheck) dialog.showMessageBox(win, { type: 'info', message: `Weft Studio ${info?.version || ''} is downloading`, detail: 'It downloads in the background while you work. You can restart to update once it is in.' });
      });
      updater.on('download-progress', (p) => setUpdate({ ...updateState, state: 'downloading', percent: Math.round(p?.percent || 0) }));
      updater.on('update-downloaded', (info) => setUpdate({ state: 'ready', version: info?.version || updateState.version }));
      updater.on('update-not-available', () => {
        setUpdate({ state: 'idle' });
        if (manualCheck) dialog.showMessageBox(win, { type: 'info', message: 'You have the newest version', detail: `Weft Studio ${app.getVersion()}` });
      });
      updater.on('error', (e) => {
        const was = updateState.state;
        setUpdate({ state: 'error', message: String(e?.message || e) });
        if (manualCheck || was === 'downloading') dialog.showErrorBox('The update did not work', `${String(e?.message || e)}\n\nWeft Studio tries again next time it starts.`);
      });
    }
    updater.checkForUpdates().catch(() => { /* reported through the 'error' event */ });
  } catch (e) {
    if (manual) dialog.showErrorBox('Update check failed', String(e?.message || e));
  }
}
// Restart into the new version, asking first if the design has unsaved changes.
async function installUpdate(saved) {
  if (!updater || updateState.state !== 'ready') return;
  if (!saved && edited) {
    const choice = await askToSave('update');
    if (choice === 'cancel') return;
    if (choice === 'save') { afterSave = 'update'; send('save'); return; }
  }
  allowClose = true;
  setImmediate(() => updater.quitAndInstall());
}

// ---------------------------------------------------------------- security
// Nothing but the studio loads in the app: links to the web open in the browser, other windows, webviews
// and device permissions are refused (copying to the clipboard is allowed).
const ALLOWED_PERMISSIONS = new Set(['clipboard-sanitized-write']);
app.on('web-contents-created', (_e, contents) => {
  contents.on('will-attach-webview', (e) => e.preventDefault());
  contents.setWindowOpenHandler(({ url }) => {
    const code = shareFrom(url);
    if (code) openShare(code);
    else if (/^https:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  contents.on('will-navigate', (e, url) => {
    if (url.startsWith(`${ORIGIN}/`)) return;
    e.preventDefault();
    const code = shareFrom(url);
    if (code) openShare(code);
    else if (/^https:\/\//i.test(url)) shell.openExternal(url);
  });
});
function secureSession() {
  const ses = session.defaultSession;
  const ours = (origin) => origin === ORIGIN || String(origin || '').startsWith(`${ORIGIN}/`);
  ses.setPermissionRequestHandler((wc, permission, callback, details) => callback(ALLOWED_PERMISSIONS.has(permission) && ours(details?.requestingUrl || wc.getURL())));
  ses.setPermissionCheckHandler((_wc, permission, requestingOrigin) => ALLOWED_PERMISSIONS.has(permission) && ours(requestingOrigin));
}

// ---------------------------------------------------------------- start
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // Opening a .weft file or a weft:// link while the app runs lands in the open window.
  app.on('second-instance', (_e, argv) => { focusWindow(); openFromArgv(argv); });
  app.on('open-file', (e, file) => { e.preventDefault(); if (app.isReady()) openDesignFile(file); else app.whenReady().then(() => openDesignFile(file)); });
  app.on('open-url', (e, url) => { e.preventDefault(); const code = shareFrom(url); if (code) app.whenReady().then(() => openShare(code)); });

  app.whenReady().then(() => {
    loadSettings();
    if (process.platform === 'win32') app.setAppUserModelId(pkg.build?.appId || 'studio.weft.desktop');
    // weft:// links open here (only the installed app claims them, not a development copy)
    if (app.isPackaged && !app.isDefaultProtocolClient(SCHEME)) app.setAsDefaultProtocolClient(SCHEME);
    secureSession();
    const root = APP_DIR + path.sep;
    protocol.handle(SCHEME, async (req) => {
      const url = new URL(req.url);
      if (url.host !== 'studio') return new Response('Not found', { status: 404 });
      let rel = decodeURIComponent(url.pathname);
      if (rel === '/' || rel === '') rel = '/index.html';
      const file = path.normalize(path.join(APP_DIR, rel));
      if (!file.startsWith(root)) return new Response('Not found', { status: 404 });
      try {
        const body = await fs.promises.readFile(file);
        const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
        const headers = { 'content-type': type, 'x-content-type-options': 'nosniff' };
        if (/^text\/(html|javascript)/.test(type)) headers['content-security-policy'] = CSP;
        return new Response(body, { headers });
      } catch {
        return new Response('Not found', { status: 404 });
      }
    });
    buildMenu();
    createWindow();
    openFromArgv(process.argv);
    setTimeout(() => checkForUpdates(false), 4000);
    // a window left open for days still hears about new versions
    setInterval(() => checkForUpdates(false), 6 * 60 * 60 * 1000).unref?.();
  });
  app.on('before-quit', () => { quitting = true; saveSettings(true); });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
}
