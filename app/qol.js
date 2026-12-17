// Getting around Weft quickly: the command palette (search everything), the list of keyboard shortcuts,
// the keys that work in the desktop app and the browser alike, and opening a design by dropping or
// pasting it. app.js hands over what it needs; nothing here builds geometry.
import { createPalette } from './palette.js';
// (Panels' starting panels and patterns load after the first design is up, so the studio starts sooner;
// the palette lists them from then on)
let PL = null;
const loadPanelLists = () => (PL ? Promise.resolve(PL) : Promise.all([import('./panels.js'), import('./panel.js')])
  .then(([a, b]) => (PL = { PANEL_PRESETS: a.PANEL_PRESETS, PANEL_PATTERNS: b.PANEL_PATTERNS, PANEL_PATTERN_ORDER: b.PANEL_PATTERN_ORDER, MOSS_ORDER: b.MOSS_ORDER, PANEL_SHAPES: b.PANEL_SHAPES, normalizePanel: b.normalizePanel }))
  .catch(() => null));

const SVG = (inner, box = 20) => `<svg viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="${box === 40 ? 2.2 : 1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const I = {
  go: SVG('<path d="M4 10h12M11 5l5 5-5 5"/>'),
  step: SVG('<rect x="3" y="3" width="14" height="14" rx="3"/><path d="M7 8h6M7 12h4"/>'),
  act: SVG('<path d="M11 2.5L4.5 11h5l-1 6.5 6.5-8.5h-5z"/>'),
  dice: SVG('<rect x="3" y="3" width="14" height="14" rx="3"/><circle cx="7.5" cy="7.5" r=".7" fill="currentColor"/><circle cx="12.5" cy="12.5" r=".7" fill="currentColor"/><circle cx="12.5" cy="7.5" r=".7" fill="currentColor"/><circle cx="7.5" cy="12.5" r=".7" fill="currentColor"/>'),
  toggle: SVG('<rect x="2.5" y="6" width="15" height="8" rx="4"/><circle cx="13.5" cy="10" r="2"/>'),
  pattern: SVG('<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M3 10l7-7 7 7-7 7z"/>'),
  shape: SVG('<path d="M7.5 3c-2.6 2.6-3 7.4-1.2 14M12.5 3c2.6 2.6 3 7.4 1.2 14M7.5 3h5M6.3 17h7.4"/>'),
  design: SVG('<path d="M5 7h10l-1.3 9.2a1.6 1.6 0 01-1.6 1.3H7.9a1.6 1.6 0 01-1.6-1.3z"/><path d="M4 7h12"/>'),
  saved: SVG('<path d="M6 3h8v14l-4-3-4 3z"/>'),
  recent: SVG('<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.6 1.6"/>'),
  panel: SVG('<rect x="3" y="4" width="14" height="12" rx="1.5"/><path d="M10 4v12M3 10h14"/>'),
  file: SVG('<path d="M5.5 2.5h6l3.5 3.5v11.5h-9.5z"/><path d="M11.5 2.5V6H15"/>'),
  keys: SVG('<rect x="2" y="5" width="16" height="10" rx="2"/><path d="M5 8.2h.01M8 8.2h.01M11 8.2h.01M14 8.2h.01M6 11.8h8"/>'),
  undo: SVG('<path d="M7 5L3 9l4 4"/><path d="M3 9h9a5 5 0 010 10H9"/>'),
  redo: SVG('<path d="M13 5l4 4-4 4"/><path d="M17 9H8a5 5 0 000 10h3"/>'),
  export: SVG('<path d="M10 3v10M6 9l4 4 4-4"/><path d="M3.5 14.5v2h13v-2"/>'),
  search: SVG('<circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/>'),
};
const STEP_TEXT = {
  object: ['Object', 'What you are making, and the parts that come with it'],
  form: ['Form', 'Silhouette, outline, size and walls'],
  surface: ['Surface', 'Texture or openwork'],
  finish: ['Finish', 'Filament colours, multicolour, material and light'],
  export: ['Export', 'Print check, parts and files for your slicer'],
};

export function initQol(api) {
  const { h, $, store, toast, UI, desktop, isTyping, fold, OBJECTS, PATTERNS, SILHOUETTES, COLLECTION, ICONS, STEP_IDS, state, history, act } = api;
  // Panels is set up the first time it is opened: until then this is null
  const pnl = () => api.panels;
  // run something on Panels, setting it up first if need be
  const onPanels = (fn) => { act.showView('panels'); (act.withPanels ? act.withPanels(fn) : pnl() && fn(pnl())); };
  if ('requestIdleCallback' in window) requestIdleCallback(() => loadPanelLists(), { timeout: 8000 }); else setTimeout(loadPanelLists, 4000);
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const MOD = mac ? '⌘' : 'Ctrl';
  // Ctrl+K opens the palette everywhere: in the browser the page catches it (below), in the desktop app
  // the View menu's Search Everything does and sends 'palette'. Ctrl+Shift+P works in both as well.
  const PALETTE_KEYS = [MOD, 'K'];
  const keyText = (keys) => keys.join(mac ? '' : '+');
  document.documentElement.classList.add(UI === 'v2' ? 'ui-v2' : 'ui-classic');

  // which part of the app is in front: in 2.0 the view; in the classic page, the section mid-window
  function front() {
    if (UI === 'v2') return document.body.dataset.view || 'studio';
    const mid = innerHeight / 2;
    for (const id of ['studio', 'panels', 'collection', 'guide']) {
      const r = document.getElementById(id)?.getBoundingClientRect();
      if (r && r.top <= mid && r.bottom >= mid) return id;
    }
    return 'studio';
  }
  const inPanels = () => front() === 'panels' && !!pnl();
  const studioStep = (t) => { if (UI === 'v2' && front() !== 'studio') act.showView('studio'); $(`#tab-${t}`)?.click(); };

  // ---------------------------------------------------------------- toggles on the dock
  const TOGGLES = [
    ['dims', '#t-dims', 'Dimensions', 'Sizes on the model, in mm. Click one to type an exact value.', () => state.dims, `${MOD}+D`],
    ['ref', '#t-ref', 'Size reference', 'A hand, a mug or a phone beside the piece, for scale', () => state.ref, desktop ? `${MOD}+Shift+R` : null],
    ['xray', '#t-xray', 'See-through', 'See through the walls', () => state.xray],
    ['cut', '#t-cut', 'Cutaway', 'Cut the piece in half to see its walls', () => state.cut],
    ['spin', '#t-spin', 'Turntable', 'Turn the piece slowly', () => state.spin],
    ['handles', '#t-handles', 'Drag points', 'Drag points on the model to reshape it', () => state.handles],
    ['glow', '#t-glow', 'Light', 'A bulb or a candle glowing inside the piece', () => state.light.on],
    ['explode', '#t-explode', 'Lift the lid', 'Lift the lid off the box', () => state.explode],
  ];
  function toggleTool(sel) {
    if (UI === 'v2' && front() !== 'studio') act.showView('studio');
    const b = $(sel);
    // the size tools hide in the print check: go back to the studio view for them
    if (b?.hidden && state.view === 'print') act.printView(false);
    if (b && !b.hidden) b.click();
  }

  // ---------------------------------------------------------------- the palette's contents
  const patternText = (d) => {
    const P = PATTERNS[d.surface?.pattern];
    return d.surface?.pattern === 'smooth' || !P ? 'Smooth' : `${P.label} ${d.surface.mode === 'cut' ? 'openwork' : 'relief'}`;
  };
  const designDetail = (d) => `${OBJECTS[d.object]?.label || 'Design'} · ${patternText(d)} · Ø ${Math.round(d.form.diameter)} × ${Math.round(d.form.height)} mm`;
  const panelDetail = (src) => {
    const { normalizePanel, PANEL_PATTERNS, PANEL_SHAPES } = PL;
    const Pn = normalizePanel(src), pat = PANEL_PATTERNS[Pn.pattern];
    const size = Pn.width >= 2500 || Pn.height >= 2500 ? `${+(Pn.width / 1000).toFixed(2)} × ${+(Pn.height / 1000).toFixed(2)} m` : `${Math.round(Pn.width)} × ${Math.round(Pn.height)} mm`;
    return `${Pn.mode === 'moss' ? 'Moss tray' : `${PANEL_SHAPES[Pn.shape]} panel`} · ${pat?.label || ''} · ${size}`;
  };
  function items() {
    const d = state.design, X = d.extras || {};
    const P = inPanels();
    const out = { studio: [], panelActs: [], view: [], go: [], steps: [], psteps: [], objects: [], sil: [], pats: [], coll: [], saved: [], recent: [], presets: [], psaved: [], ppats: [] };
    const S = (o) => out.studio.push({ group: 'Actions', icon: I.act, ...o });
    const where = desktop ? 'Saves a .weft file' : 'Downloads a .weft file';

    // studio actions
    S({ id: 'act:shuffle', label: 'Shuffle', detail: 'A new random design that still prints without supports', kbd: desktop ? `${MOD}+R` : null, icon: I.dice, keywords: 'random dice variation surprise', run: () => act.shuffle() });
    S({ id: 'act:shuffle-shape', label: 'Shuffle the shape only', detail: 'New silhouette and outline, same pattern and colours', kbd: desktop ? `${MOD}+1` : null, icon: I.dice, keywords: 'random form silhouette', run: () => act.shuffle({ shape: true }) });
    S({ id: 'act:shuffle-surface', label: 'Shuffle the surface only', detail: 'New pattern, same shape and colours', kbd: desktop ? `${MOD}+2` : null, icon: I.dice, keywords: 'random pattern texture', run: () => act.shuffle({ surface: true }) });
    S({ id: 'act:shuffle-colour', label: 'Shuffle the colours only', detail: 'New filament colours, same shape and pattern', kbd: desktop ? `${MOD}+3` : null, icon: I.dice, keywords: 'random colour color filament', run: () => act.shuffle({ colour: true }) });
    S({ id: 'act:save', label: 'Save to my designs', detail: state.savedId ? 'Updates the copy in My designs' : 'Kept on this device, in the Collection', icon: I.saved, keywords: 'keep store bookmark', run: () => act.saveDesign() });
    S({ id: 'act:duplicate', label: 'Duplicate as a variant', detail: `Keep ${d.name} in My designs and carry on with a copy`, icon: I.saved, keywords: 'copy clone version fork', run: () => act.duplicateDesign() });
    S({ id: 'act:rename', label: 'Rename this design', detail: `Now called ${d.name}`, icon: I.act, keywords: 'name title', run: () => act.focusName() });
    S({ id: 'act:new', label: 'New design', detail: 'Start again from the first piece in the collection', kbd: desktop ? `${MOD}+N` : null, icon: I.file, keywords: 'fresh start blank reset', run: () => act.newDesign() });
    S({ id: 'act:open', label: 'Open a design file…', detail: 'A .weft file saved from Weft Studio', kbd: `${MOD}+O`, icon: I.file, keywords: 'load import weft', run: openFile });
    S({ id: 'act:file', label: desktop ? 'Save design file…' : 'Download the design file', detail: where, kbd: `${MOD}+S`, icon: I.file, keywords: 'weft save export code', run: () => act.saveDesignFile() });
    if (act.shareDesign) S({ id: 'act:share', label: 'Get a share code', detail: 'A short code that opens this design on any computer', icon: I.file, keywords: 'share send link friend cloud code', run: () => act.shareDesign() });
    if (act.openShareCode) S({ id: 'act:open-share', label: 'Open a share code…', detail: 'Paste or type the code here, like 7K3M-9Q2X', icon: I.file, keywords: 'share code open link friend', run: () => setTimeout(() => palette.open(), 0) });
    S({ id: 'act:code', label: 'Copy design code', detail: 'Paste it into Weft anywhere to open the design again', icon: I.file, keywords: 'clipboard share json', run: () => act.copyCode() });
    S({ id: 'act:export', label: 'Export print files', detail: '3MF and STL files, ready for your slicer', kbd: `${MOD}+E`, icon: I.export, keywords: 'download stl 3mf print slicer', run: () => act.exportFiles() });
    if (act.sendToSlicer) S({ id: 'act:slicer', label: 'Open in slicer', detail: 'Bambu Studio, OrcaSlicer or PrusaSlicer', kbd: `${MOD}+Shift+E`, icon: I.export, keywords: 'bambu orca prusa', run: () => act.sendToSlicer() });
    S({ id: 'act:cover', label: 'Save cover image', detail: 'A rendered photo for your listing', kbd: `${MOD}+Shift+S`, icon: I.export, keywords: 'picture photo render png listing', run: () => act.saveCover() });
    S({ id: 'act:undo', label: 'Undo', detail: P ? 'The last change to the panel' : 'The last change to the design', kbd: `${MOD}+Z`, icon: I.undo, keywords: 'back', run: () => act.travel(-1) });
    S({ id: 'act:redo', label: 'Redo', detail: P ? 'Put the panel change back' : 'Put the change back', kbd: `${MOD}+Shift+Z`, icon: I.redo, run: () => act.travel(1) });
    S({ id: 'act:frame', label: 'Frame the piece', detail: 'Fit the piece in the view again', kbd: 'F', icon: I.act, keywords: 'zoom fit reset camera', run: () => { act.showView('studio'); act.frame(); } });
    S({ id: 'act:print-view', label: state.view === 'print' ? 'Back to the studio view' : 'Print check view', detail: state.view === 'print' ? 'The piece as it looks on the shelf' : 'The parts on the print bed, with overhangs marked', kbd: desktop ? (state.view === 'print' ? 'F1' : 'F2') : null, icon: I.act, keywords: 'bed plate overhang supports studio', run: () => act.printView(state.view !== 'print') });
    S({ id: 'act:multicolor', label: state.multicolor ? 'Turn multicolour off' : 'Turn multicolour on', detail: 'Colour bands for an AMS, MMU or filament changes', kbd: `${MOD}+M`, icon: I.toggle, keywords: 'multicolour multi colour ams mmu bands', run: () => act.setMulticolor(!state.multicolor) });
    S({ id: 'act:theme', label: 'Switch light or dark', detail: 'The look of the app', icon: I.toggle, keywords: 'theme dark mode night', run: () => act.theme() });
    S({ id: 'act:ui', label: UI === 'v2' ? 'Switch to the classic design' : 'Switch to Weft 2.0', detail: 'Your design comes with you', icon: I.toggle, keywords: 'layout classic 1.x old new', run: () => act.switchUI() });
    S({ id: 'act:keys', label: 'Keyboard shortcuts', detail: 'Every key that does something', kbd: '?', icon: I.keys, keywords: 'help keys hotkeys', run: () => sheet.open() });

    // view toggles
    for (const [k, sel, label, detail, on, kbd] of TOGGLES) {
      const b = $(sel);
      if (k === 'glow' && b?.hidden) continue;
      if (k === 'explode' && !(d.object === 'box' && X.lid)) continue;
      out.view.push({ id: `tog:${k}`, group: 'View', icon: I.toggle, label: `${label}: ${on() ? 'on' : 'off'}`, detail: `${on() ? 'Choose to switch it off. ' : ''}${detail}`, kbd: kbd || null, keywords: 'show hide toggle', run: () => toggleTool(sel) });
    }

    // panel actions
    const panels = pnl();
    if (panels) {
      const A = (o) => out.panelActs.push({ group: 'Panel actions', icon: I.panel, ...o });
      const pn = panels.panel;
      A({ id: 'pn:shuffle', label: 'Shuffle the panel', detail: 'A random panel in your size and tiles', icon: I.dice, keywords: 'random dice wall', run: () => { act.showView('panels'); panels.shuffle('all'); } });
      A({ id: 'pn:shuffle-pattern', label: 'Shuffle the panel pattern only', detail: 'New pattern, same outline and colours', icon: I.dice, keywords: 'random', run: () => { act.showView('panels'); panels.shuffle('pattern'); } });
      A({ id: 'pn:shuffle-colour', label: 'Shuffle the panel colours only', detail: 'New filament and wall colours', icon: I.dice, keywords: 'random colour color', run: () => { act.showView('panels'); panels.shuffle('colour'); } });
      A({ id: 'pn:shuffle-shape', label: 'Shuffle the panel outline only', detail: 'New outline and edge', icon: I.dice, keywords: 'random shape edge', run: () => { act.showView('panels'); panels.shuffle('shape'); } });
      A({ id: 'pn:export', label: 'Export panel files', detail: 'Tiles, maps, parts list and print settings', icon: I.export, keywords: 'download 3mf stl tiles', run: () => { act.showView('panels'); panels.exportFiles(); } });
      A({ id: 'pn:save', label: 'Save to my panels', detail: 'Kept on this device, under Shape', icon: I.saved, keywords: 'keep', run: () => panels.saveToDevice() });
      A({ id: 'pn:cover', label: 'Save the panel cover image', detail: 'A rendered photo of the panel on its wall', icon: I.export, keywords: 'picture photo render', run: () => { act.showView('panels'); panels.saveCover(); } });
      A({ id: 'pn:code', label: 'Copy the panel code', detail: 'Paste it into Weft anywhere to open the panel again', icon: I.file, keywords: 'clipboard share', run: () => panels.copyCode() });
      A({ id: 'pn:rename', label: 'Rename this panel', detail: `Now called ${pn?.name || 'Untitled'}`, icon: I.act, keywords: 'name', run: () => { act.showView('panels'); panels.focusName(); } });
      A({ id: 'pn:frame', label: 'Frame the panel', detail: 'Fit the panel in the view again', kbd: P ? 'F' : null, icon: I.act, keywords: 'zoom fit camera', run: () => { act.showView('panels'); panels.frame(); } });
    }

    // places
    const G = (id, label, detail) => out.go.push({ id: `go:${id}`, group: 'Go to', icon: I.go, label, detail, run: () => act.showView(id) });
    G('studio', 'Studio', 'Planters, vases, bowls, lamps and more');
    G('panels', 'Panels', 'Wall panels and moss trays, sliced into tiles');
    G('collection', 'Collection', `${COLLECTION.length} starting points, your designs and the ones you opened lately`);
    G('guide', 'Print guide', 'Slicer settings that suit each kind of piece');
    STEP_IDS.forEach((t, i) => out.steps.push({ id: `step:${t}`, group: 'Studio steps', icon: I.step, label: STEP_TEXT[t][0], detail: STEP_TEXT[t][1], kbd: P ? null : `${i + 1}`, keywords: 'step tab studio', run: () => act.setTab(t) }));
    if (panels) panels.steps.forEach((s, i) => out.psteps.push({ id: `pnstep:${s.id}`, group: 'Panel steps', icon: I.step, label: `Panel ${s.label.toLowerCase()}`, detail: s.sub, kbd: P ? `${i + 1}` : null, keywords: 'step tab panel', run: () => { act.showView('panels'); panels.setTab(s.id); } }));

    // what you can make
    const facet = api.isFacet(d);
    for (const [k, o] of Object.entries(OBJECTS)) {
      out.objects.push({ id: `obj:${k}`, group: 'Objects', icon: ICONS[k] ? SVG(ICONS[k], 40) : I.design, label: o.label, detail: d.object === k ? `Open now · ${o.blurb}` : o.blurb, keywords: 'object make type', run: () => act.switchObject(k) });
    }
    for (const [k, s] of Object.entries(SILHOUETTES)) {
      const off = d.object === 'globe' ? 'A globe lamp has its own shape: set its top and underside under Form.' : facet ? 'A faceted wall planter keeps its exact shape.' : null;
      out.sil.push({ id: `sil:${k}`, group: 'Silhouettes', icon: I.shape, label: `${s.label} silhouette`, detail: 'The outline seen from the side, under Form', disabled: off, keywords: 'shape form profile', hideEmpty: true, run: () => act.silhouette(k) });
    }
    const tight = api.watertight(d.object);
    for (const [k, p] of Object.entries(PATTERNS)) {
      const off = facet ? 'A faceted wall planter is all flat faces, with no pattern.'
        : tight && !p.modes.includes('relief') && !p.modes.includes('none') ? `${p.label} is openwork only, so a ${OBJECTS[d.object].label.toLowerCase()} would leak.` : null;
      const modes = p.modes.includes('none') ? 'A plain wall' : p.modes.length > 1 ? 'Openwork or relief' : p.modes[0] === 'cut' ? 'Openwork' : 'Relief';
      out.pats.push({ id: `pat:${k}`, group: 'Surface patterns', icon: I.pattern, label: p.label, detail: d.surface.pattern === k ? `On the piece now · ${modes}` : modes, disabled: off, keywords: `pattern texture surface ${k}`, hideEmpty: true, run: () => act.switchPattern(k) });
    }
    // designs
    for (const c of COLLECTION) out.coll.push({ id: `coll:${c.name}`, group: 'Collection', icon: I.design, label: c.name, detail: designDetail(c), keywords: 'collection piece starting point', hideEmpty: true, run: () => act.openDesign(c) });
    const saved = api.savedDesigns();
    for (const s of saved) out.saved.push({ id: `saved:${s.id}`, group: 'My designs', icon: I.saved, label: s.design.name, detail: designDetail(s.design), keywords: 'saved mine', hideEmpty: saved.length > 6, run: () => act.openDesign(s.design, { savedId: s.id }) });
    const cur = JSON.stringify(d);
    for (const r of api.recentDesigns().filter((x) => JSON.stringify(x.design) !== cur).slice(0, 8)) {
      out.recent.push({ id: `recent:${r.design.name}`, group: 'Recently opened', icon: I.recent, label: r.design.name, detail: designDetail(r.design), keywords: 'recent last before history', run: () => act.openDesign(r.design) });
    }
    if (PL) {
      const { PANEL_PRESETS, PANEL_PATTERNS, PANEL_PATTERN_ORDER, MOSS_ORDER } = PL;
      for (const pr of PANEL_PRESETS) out.presets.push({ id: `preset:${pr.name}`, group: 'Starting panels', icon: I.panel, label: pr.name, detail: panelDetail(pr), keywords: 'panel wall starting preset', hideEmpty: true, run: () => onPanels((p) => p.open(pr)) });
      const ps = store.get('weft.panels.saved', []);
      ps.forEach((s, i) => out.psaved.push({ id: `psaved:${s.name}:${i}`, group: 'My panels', icon: I.saved, label: s.name, detail: panelDetail(s), keywords: 'saved panel mine', hideEmpty: ps.length > 6, run: () => onPanels((p) => p.open(s)) }));
      const cur = panels?.panel;
      for (const k of [...PANEL_PATTERN_ORDER, ...MOSS_ORDER]) {
        const p = PANEL_PATTERNS[k];
        out.ppats.push({ id: `ppat:${k}`, group: p.mossy ? 'Moss tray landscapes' : 'Panel patterns', icon: I.pattern, label: p.label, detail: cur?.pattern === k ? `On the panel now${p.note ? ` · ${p.note}` : ''}` : p.note || (p.mossy ? 'A landscape for a moss tray' : 'A pattern for a wall panel'), keywords: `panel pattern ${p.mossy ? 'moss tray' : ''} ${k}`, hideEmpty: true, run: () => onPanels((pn) => pn.usePattern(k)) });
      }
    }
    // the part of the app in front comes first
    return P
      ? [...out.panelActs, ...out.go, ...out.psteps, ...out.psaved, ...out.presets, ...out.ppats, ...out.studio, ...out.view, ...out.steps, ...out.recent, ...out.saved, ...out.objects, ...out.sil, ...out.pats, ...out.coll]
      : [...out.studio, ...out.view, ...out.go, ...out.steps, ...out.recent, ...out.saved, ...out.objects, ...out.sil, ...out.pats, ...out.coll, ...out.panelActs, ...out.psteps, ...out.psaved, ...out.presets, ...out.ppats];
  }
  // a share code typed or pasted into the search opens straight away (a code has a digit or its dash, so
  // an ordinary eight-letter word does not look like one)
  const looksLikeCode = (q) => /^\s*[0-9a-z]{4}[-\s]?[0-9a-z]{4}\s*$/i.test(q) && (/[0-9]/.test(q) || /-/.test(q));
  const dynamic = (q) => (act.openShareCode && looksLikeCode(q) ? [{
    id: 'act:open-code', group: 'Share', icon: I.file, label: `Open share code ${act.formatCode(act.parseCode(q))}`,
    detail: 'A design or panel someone shared with you', run: () => act.openShareCode(q),
  }] : []);
  const palette = createPalette({
    h, store, toast, items, dynamic,
    placeholder: 'Search objects, patterns, designs and actions',
    empty: (q) => `Nothing matches “${q}”. Try an object, a pattern or what you want to do, like “export” or “ribs”.`,
  });

  // ---------------------------------------------------------------- the list of shortcuts
  const K = (...keys) => keys;
  const SECTIONS = [
    ['Anywhere', [
      ['Search everything', K(...PALETTE_KEYS)],
      ['This list', K('?')],
      ['Undo', K(MOD, 'Z')],
      ['Redo', K(MOD, 'Shift', 'Z'), K(MOD, 'Y')],
      ['Go to a step', K('1'), K('5'), 'to'],
      ['Frame the piece', K('F')],
      ['Close', K('Esc')],
    ]],
    ['Design', [
      ...(desktop ? [['Shuffle', K(MOD, 'R')], ['Shuffle the shape, the surface or the colours', K(MOD, '1'), K(MOD, '3'), 'to'], ['New design', K(MOD, 'N')]] : []),
      ['Open a design file', K(MOD, 'O')],
      [desktop ? 'Save the design file' : 'Save the design or the panel', K(MOD, 'S')],
      ['Export print files', K(MOD, 'E')],
      ...(desktop ? [['Open in your slicer', K(MOD, 'Shift', 'E')]] : []),
      ['Save a cover image', K(MOD, 'Shift', 'S')],
      ['Multicolour', K(MOD, 'M')],
    ]],
    ['View', [
      ['Dimensions', K(MOD, 'D')],
      ...(desktop ? [['Size reference', K(MOD, 'Shift', 'R')], ['Studio view, print check', K('F1'), K('F2')], ['Panels', K(MOD, 'P')]] : []),
      ['Turn the piece', K('Drag')],
      ['Zoom', K('Scroll')],
      ['Move the view', K('Right-drag')],
    ]],
    ['Sliders and values', [
      ['Type an exact value', K('Click the number')],
      ['One step', K('↑'), K('↓')],
      ['Ten steps', K('Shift', '↑'), K('Shift', '↓')],
      ['Apply, cancel', K('Enter'), K('Esc')],
      ['Back to where the design started', K('Double-click its name')],
    ]],
    ['Finding and opening', [
      ['Search the collection', K('/')],
      ['Open a design', K('Drop a .weft file')],
      ['Open a design code', K('Paste it')],
    ]],
  ];
  const kbds = (keys) => keys.map((k, i) => [i ? h('span', { class: 'qs-plus', 'aria-hidden': 'true' }, '+') : null, h('kbd', {}, k)]).flat();
  const sheet = (() => {
    let root = null, back = null;
    function build() {
      const close = h('button', { class: 'icon-btn qs-close', type: 'button', 'aria-label': 'Close', title: 'Close (Esc)', html: SVG('<path d="M5 5l10 10M15 5L5 15"/>') });
      close.addEventListener('click', () => hide());
      const body = h('div', { class: 'qs-body' }, ...SECTIONS.map(([title, rows]) => h('section', { class: 'qs-sec' }, h('h3', {}, title),
        h('dl', {}, ...rows.map(([what, a, b, join]) => [h('dt', {}, what), h('dd', {}, ...kbds(a), b ? h('span', { class: 'qs-or' }, join || 'or') : null, ...(b ? kbds(b) : []))]).flat()))));
      const box = h('div', { class: 'qs', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'qs-title', tabindex: '-1' },
        h('div', { class: 'qs-head' }, h('h2', { id: 'qs-title' }, 'Keyboard shortcuts'), h('p', {}, desktop ? 'Most of these are in the menus too.' : 'Keys work while you are not typing in a box.'), close),
        body,
        h('div', { class: 'qs-foot' }, h('span', {}, 'Press ', h('kbd', {}, '?'), ' any time to see this list, or ', ...kbds(PALETTE_KEYS), ' to search everything.')));
      root = h('div', { class: 'qs-back', hidden: true }, box);
      root.addEventListener('pointerdown', (e) => { if (e.target === root) hide(); });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(); }
        else if (e.key === 'Tab') { e.preventDefault(); close.focus(); }
        else if (e.key === 'PageDown' || e.key === 'PageUp' || e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); body.scrollBy({ top: (e.key.startsWith('Page') ? body.clientHeight * 0.8 : 40) * (/Down/.test(e.key) ? 1 : -1) }); }
        else if (e.key === '?') { e.preventDefault(); hide(); }
      });
      document.body.append(root);
      return box;
    }
    let boxEl = null;
    function show() { if (!root) boxEl = build(); back = document.activeElement; root.hidden = false; document.documentElement.classList.add('qp-on'); boxEl.focus(); }
    function hide() { if (!root || root.hidden) return; root.hidden = true; document.documentElement.classList.remove('qp-on'); if (back && document.contains(back)) back.focus?.({ preventScroll: true }); back = null; }
    return { open: show, close: hide, toggle: () => (root && !root.hidden ? hide() : show()), get isOpen() { return !!root && !root.hidden; } };
  })();

  // ---------------------------------------------------------------- opening a design from a file, a drop or a paste
  let picker = null;
  function openFile() {
    if (desktop?.openDesign) { desktop.openDesign(); return; }
    if (!picker) {
      picker = h('input', { type: 'file', accept: '.weft,.json,application/json', hidden: true });
      picker.addEventListener('change', async () => { const f = picker.files?.[0]; picker.value = ''; if (f) readDesign(f); });
      document.body.append(picker);
    }
    picker.click();
  }
  async function readDesign(file) {
    if (!/\.(weft|json|txt)$/i.test(file.name) && !/json|text/.test(file.type)) { toast(`${file.name} is not a Weft design. Drop a .weft file to open it.`); return; }
    try { act.loadCode(await file.text()); } catch { toast(`Could not read ${file.name}`); }
  }
  const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  let dragDepth = 0;
  document.addEventListener('dragenter', (e) => { if (!hasFiles(e)) return; dragDepth++; document.documentElement.classList.add('qol-drop'); });
  document.addEventListener('dragleave', (e) => { if (!hasFiles(e)) return; dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) document.documentElement.classList.remove('qol-drop'); });
  document.addEventListener('dragover', (e) => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  document.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    dragDepth = 0; document.documentElement.classList.remove('qol-drop');
    // a file box of its own (a picture or an elevation model in Panels) takes its file as before
    if (e.target.closest?.('input[type="file"]')) return;
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) readDesign(f);
  });
  document.addEventListener('paste', (e) => {
    if (isTyping(e.target) || palette.isOpen) return;
    const t = (e.clipboardData?.getData('text/plain') || '').trim();
    if (act.openShareCode && t.length <= 64 && !t.startsWith('{') && (looksLikeCode(t) || /^weft:\/\/open\//i.test(t))) { e.preventDefault(); act.openShareCode(t); return; }
    if (!t.startsWith('{')) return;
    try {
      const o = JSON.parse(t);
      if (o && (o.kind === 'panel' || (o.form && o.surface && o.object))) { e.preventDefault(); act.loadCode(t); }
    } catch { /* not a design */ }
  });

  // ---------------------------------------------------------------- keys
  const ctl = (e) => (mac ? e.metaKey : e.ctrlKey) && !e.altKey;
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing) return;
    const panels = pnl();
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    // the palette: Ctrl+K in the browser (the desktop menu delivers its own), Ctrl+Shift+P everywhere
    if (ctl(e) && ((k === 'k' && !e.shiftKey && !desktop) || (k === 'p' && e.shiftKey))) { e.preventDefault(); sheet.close(); palette.toggle(); return; }
    if (palette.isOpen || sheet.isOpen) return;
    const typing = isTyping(e.target);
    if (ctl(e) && k === 'y' && !e.shiftKey && !typing) { e.preventDefault(); act.travel(1); return; }
    // the desktop menu has its own keys for these; the browser build gets them here
    if (ctl(e) && !desktop) {
      const p = inPanels();
      const run = {
        s: !e.shiftKey && (() => (p ? panels.saveToDevice() : act.saveDesignFile())),
        e: !e.shiftKey && (() => (p ? panels.exportFiles() : act.exportFiles())),
        d: !e.shiftKey && !p && (() => toggleTool('#t-dims')),
        m: !e.shiftKey && (() => act.setMulticolor(!state.multicolor)),
        o: !e.shiftKey && openFile,
      }[k] || (e.shiftKey && k === 's' ? () => (p ? panels.saveCover() : act.saveCover()) : null);
      if (run) { e.preventDefault(); run(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || typing) return;
    if (e.key === '?') { e.preventDefault(); sheet.open(); return; }
    // number keys: the steps of whichever is in front (by the key's place, so they work on any layout)
    const n = /^[1-5]$/.test(e.key) ? +e.key : !e.shiftKey && /^(Digit|Numpad)[1-5]$/.test(e.code) ? +e.code.slice(-1) : 0;
    if (n) {
      const f = front();
      if (f === 'panels' && panels) { e.preventDefault(); panels.setTab(panels.steps[n - 1].id); }
      else if (f === 'studio') { e.preventDefault(); studioStep(STEP_IDS[n - 1]); }
      return;
    }
    if (k === 'f' && !e.shiftKey) {
      const f = front();
      if (f === 'panels' && panels) { e.preventDefault(); panels.frame(); }
      else if (f === 'studio') { e.preventDefault(); act.frame(); }
      return;
    }
    if (e.key === '/' && front() === 'collection') {
      const box = $('#coll-search');
      if (box) { e.preventDefault(); box.focus(); box.select(); }
    }
  });

  // ---------------------------------------------------------------- a search button in the top bar, and honest hints
  const btn = h('button', { class: 'icon-btn qp-btn', id: 'search-btn', type: 'button', 'aria-label': 'Search everything', title: `Search objects, patterns, designs and actions (${keyText(PALETTE_KEYS)})`, html: I.search });
  btn.addEventListener('click', () => palette.open());
  document.querySelector('.top-actions')?.prepend(btn);
  // the step tabs say their number key
  STEP_IDS.forEach((t, i) => { const b = $(`#tab-${t}`); if (b) b.title = `${b.title || STEP_TEXT[t][0]} (${i + 1})`; });
  document.querySelectorAll('[id^="pn-tab-"]').forEach((b, i) => { b.title = `${b.title} (${i + 1})`; });
  if (!desktop) {
    // in a browser Ctrl+R and Ctrl+Shift+R reload the page, so those hints go
    for (const sel of ['#shuffle', '#t-ref']) { const b = $(sel); if (b?.title) b.title = b.title.replace(/\s*\((Ctrl|⌘)\+(Shift\+)?R\)/, ''); }
  }
  // the hint under the piece says where the rest is
  const hint = $('#hint');
  if (hint && !/shortcuts/.test(hint.textContent)) hint.textContent = `${hint.textContent.trim()} · ? for shortcuts`;

  return { palette, shortcuts: sheet, openFile, front };
}
