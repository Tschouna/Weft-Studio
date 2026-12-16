// Launches the desktop app (under xvfb), clicks through the main flows and saves screenshots to test/out.
// Run: xvfb-run -a node test/smoke.cjs
const { _electron: electron } = require('playwright');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });
const step = (m) => console.log(new Date().toISOString().slice(11, 19), m);
(async () => {
  const userData = fs.mkdtempSync('/tmp/weft-ud-');
  const app = await electron.launch({
    executablePath: require(path.join(ROOT, 'node_modules/electron')),
    args: [ROOT, '--no-sandbox', `--user-data-dir=${userData}`, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    env: { ...process.env, ELECTRON_DISABLE_SECURITY_WARNINGS: '1' },
  });
  const errors = [];
  const win = await app.firstWindow();
  win.on('pageerror', (e) => errors.push(e.message));
  win.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await win.setViewportSize({ width: 1440, height: 880 }).catch(() => {});
  await win.waitForSelector('#readout strong', { timeout: 120000 });
  const idle = async () => { await win.waitForFunction(() => !document.querySelector('#busy').classList.contains('show'), null, { timeout: 180000 }); await win.waitForTimeout(800); };
  await idle();
  step('loaded: ' + (await win.title()) + ' | ' + (await win.textContent('#readout')).replace(/\s+/g, ' '));
  await win.evaluate(() => document.fonts.ready);
  console.log('desktop bridge', await win.evaluate(() => !!window.weftDesktop), '| fonts', await win.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`).join(', ')));
  console.log('worker engine', await win.evaluate(() => typeof Worker));
  await win.click('#t-spin');
  await win.screenshot({ path: path.join(OUT, 'app-studio.png') });
  // menu command: shuffle via the main process
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'shuffle', 'surface'));
  await idle();
  step('after menu shuffle: ' + (await win.textContent('#kind')) + ' | title ' + (await win.title()));
  // export: stub the save dialog to write into /tmp
  await app.evaluate(({ dialog }) => { dialog.showSaveDialog = async (_w, o) => ({ canceled: false, filePath: '/tmp/weft-export-' + o.defaultPath.split(/[\\/]/).pop() }); });
  await win.click('#tab-export');
  await win.click('#dl');
  await win.waitForSelector('#toast.show', { timeout: 240000 });
  step('export toast: ' + (await win.textContent('#toast')));
  await win.screenshot({ path: path.join(OUT, 'app-export.png') });
  // design file round trip
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'save'));
  await win.waitForTimeout(1500);
  const saved = fs.readdirSync('/tmp').filter((f) => f.startsWith('weft-export-'));
  console.log('written files', saved.map((f) => `${f} ${(fs.statSync('/tmp/' + f).size / 1024).toFixed(0)} kB`).join(', '));
  const weftFile = saved.find((f) => f.endsWith('.weft'));
  if (weftFile) {
    const text = fs.readFileSync('/tmp/' + weftFile, 'utf8');
    await app.evaluate(({ BrowserWindow }, t) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'load-design', { text: t }), text.replace(/"name": "[^"]*"/, '"name": "Roundtrip"'));
    await idle();
    step('loaded design file: ' + (await win.inputValue('#design-name')) + ' | title ' + (await win.title()));
  }
  await win.screenshot({ path: path.join(OUT, 'app-loaded.png') });
  // the design switch: Classic through the View menu, then back to Weft 2.0, keeping the design
  const ui = async (to) => {
    await app.evaluate(({ BrowserWindow }, t) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'ui', t), to);
    await win.waitForFunction((t) => document.querySelector('meta[name="weft-ui"]')?.content === t && !!document.querySelector('#readout strong'), to, { timeout: 120000 });
    await idle();
    step(`design ${to}: ${await win.inputValue('#design-name')} | ${win.url()}`);
  };
  await ui('classic');
  await win.screenshot({ path: path.join(OUT, 'app-classic.png') });
  await ui('v2');
  // the Panels compartment: open it from the View menu and export its files
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'panels'));
  await win.waitForSelector('#pn-readout strong', { timeout: 180000 });
  await win.waitForFunction(() => !document.querySelector('#panels .busy').classList.contains('show'), null, { timeout: 180000 });
  step('panels: ' + (await win.textContent('#pn-readout')).replace(/\s+/g, ' '));
  await win.screenshot({ path: path.join(OUT, 'app-panels.png') });
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'export'));
  await win.waitForFunction(() => /panel-files/.test(document.querySelector('#toast')?.textContent || ''), null, { timeout: 600000 });
  step('panel export: ' + (await win.textContent('#toast')));
  // the swisstopo downloader: the page's security policy lets it reach the place search, the tile
  // catalogue and the map (stand-ins answer here, so no network is needed)
  const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const asked = new Set();
  await win.route(/geo\.admin\.ch/, (route) => {
    const u = new URL(route.request().url());
    asked.add(u.host);
    const json = (b) => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(b) });
    if (u.host === 'api3.geo.admin.ch') return json({ results: [{ attrs: { label: '<i>Alpin peak</i> <b>Eiger</b> (BE) - Grindelwald', objectclass: 'TLM_NAME_PKT', y: 2643436, x: 1158638 } }] });
    if (u.host === 'wms.geo.admin.ch') return route.fulfill({ status: 200, contentType: 'image/png', body: PNG });
    return json({ features: [], links: [] });
  });
  await win.click('#pn-tab-pattern');
  await win.evaluate(() => [...document.querySelectorAll('#pn-pane-pattern .pat')].find((b) => b.textContent.includes('Terrain')).click());
  await win.fill('#pn-pane-pattern .pn-geo-search input', 'Eiger');
  await win.press('#pn-pane-pattern .pn-geo-search input', 'Enter');
  await win.waitForSelector('#pn-pane-pattern .pn-hit', { timeout: 60000 });
  await win.click('#pn-pane-pattern .pn-hit');
  await win.waitForFunction(() => document.querySelector('.pn-geo-map img')?.naturalWidth > 0, null, { timeout: 60000 });
  await win.click('.pn-geo-fetch');
  await win.waitForFunction(() => /swissALTI3D|swisstopo/.test(document.querySelector('#toast')?.textContent || ''), null, { timeout: 60000 });
  const geoToast = await win.textContent('#toast');
  step(`swisstopo: asked ${[...asked].sort().join(', ')} | ${geoToast}`);
  if (asked.size !== 3 || /Could not reach/.test(geoToast)) errors.push(`swisstopo blocked: ${geoToast}`);
  // unsaved changes: an edit shows in the window title, saving clears it, and closing with an edit asks first
  const title = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getTitle());
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'studio-view'));
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'shuffle', 'colour'));
  await idle();
  await win.waitForTimeout(500);
  const editedTitle = await title();
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'save'));
  await win.waitForTimeout(1500);
  const savedTitle = await title();
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('menu', 'shuffle', 'colour'));
  await idle();
  await win.waitForTimeout(500);
  step(`edited: "${editedTitle}" | after saving: "${savedTitle}"`);
  if (!/Edited/.test(editedTitle) || /Edited/.test(savedTitle)) errors.push(`window title does not follow unsaved changes: "${editedTitle}" / "${savedTitle}"`);
  // (Cancel keeps the window open; Don't Save then lets it close)
  await app.evaluate(({ dialog }) => { global.__asked = []; global.__answer = 2; dialog.showMessageBox = async (_w, o) => { global.__asked.push(o.message); return { response: global.__answer }; }; });
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].close());
  await win.waitForTimeout(1000);
  const prompt = await app.evaluate(({ BrowserWindow }) => ({ asked: global.__asked, open: BrowserWindow.getAllWindows().length }));
  step(`close with unsaved changes: asked ${JSON.stringify(prompt.asked)}, cancelled, windows open ${prompt.open}`);
  if (prompt.asked.length !== 1 || prompt.open !== 1) errors.push('closing with unsaved changes did not ask first');
  await app.evaluate(() => { global.__answer = 1; });
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no errors');
  await app.close();
})().catch((e) => { console.error(e); process.exit(1); });
