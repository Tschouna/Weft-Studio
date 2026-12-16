// A command palette: one search box that reaches every object, pattern, design and action in the app.
// Generic: the caller hands it a list of items each time it opens. Fuzzy search, keyboard first.

// lower case, accents dropped (Moiré finds "moire")
export const fold = (s) => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const SEP = /[\s·,:;/()\-–]/;

// How well one search word fits a text: a word that starts with it beats one that only contains it,
// and letters in order (lmp → lamp) count for least. 0 means no match.
function termScore(term, text, loose) {
  const i = text.indexOf(term);
  if (i >= 0) {
    let best = i;
    // prefer an occurrence at the start of a word
    for (let k = i; k >= 0 && k < text.length; k = text.indexOf(term, k + 1)) if (k === 0 || SEP.test(text[k - 1])) { best = k; break; }
    const start = best === 0 || SEP.test(text[best - 1]);
    return (start ? 3 : 1.6) + (best === 0 ? 0.6 : 0) + Math.min(1, term.length / text.length);
  }
  if (!loose || term.length < 3) return 0;
  // letters in order: the tighter they sit, the better
  let bestSpan = Infinity;
  for (let s = text.indexOf(term[0]); s >= 0; s = text.indexOf(term[0], s + 1)) {
    let at = s, ok = true;
    for (let k = 1; k < term.length; k++) { at = text.indexOf(term[k], at + 1); if (at < 0) { ok = false; break; } }
    if (!ok) break;
    bestSpan = Math.min(bestSpan, at - s + 1);
  }
  if (!Number.isFinite(bestSpan) || bestSpan > term.length * 2.5) return 0;
  return 0.4 + term.length / bestSpan;
}

// every word of the query must match the label or the item's other words; the label counts double
export function scoreItem(query, item) {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return 1;
  item._l ??= fold(item.label);
  item._x ??= fold([item.group, item.detail, item.keywords].filter(Boolean).join(' '));
  let total = 0;
  for (const t of terms) {
    const s = Math.max(termScore(t, item._l, true) * 2, termScore(t, item._x, false));
    if (!s) return 0;
    total += s;
  }
  return total + (item.boost || 0);
}

// the label with the matched words marked
function marked(h, label, query) {
  const terms = fold(query).split(/\s+/).filter((t) => t.length > 0);
  const f = fold(label);
  if (!terms.length || f.length !== label.length) return [label];
  const on = new Uint8Array(label.length);
  for (const t of terms) { const i = f.indexOf(t); if (i >= 0) on.fill(1, i, i + t.length); }
  const out = [];
  let k = 0;
  while (k < label.length) {
    let j = k;
    while (j < label.length && on[j] === on[k]) j++;
    out.push(on[k] ? h('mark', {}, label.slice(k, j)) : label.slice(k, j));
    k = j;
  }
  return out;
}

const SEARCH_SVG = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg>';

// items: { id, label, group, detail?, keywords?, kbd?, icon?, disabled? (a reason), boost?, run() }
// (dynamic(query), if given, returns items made from what was typed, shown first: a pasted share code, say)
export function createPalette({ h, items, dynamic, recentKey = 'weft.palette.recent', store, toast, placeholder = 'Search everything', empty }) {
  let root = null, input = null, list = null, foot = null, shown = [], active = 0, back = null, all = [];
  const recentIds = () => (store?.get(recentKey, []) || []);
  const remember = (id) => { if (!store || !id) return; store.set(recentKey, [id, ...recentIds().filter((x) => x !== id)].slice(0, 6)); };

  function build() {
    input = h('input', { class: 'qp-input', type: 'text', spellcheck: 'false', autocomplete: 'off', placeholder, role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'qp-list', 'aria-autocomplete': 'list', 'aria-label': placeholder });
    list = h('ul', { class: 'qp-list', id: 'qp-list', role: 'listbox', 'aria-label': 'Results' });
    foot = h('div', { class: 'qp-foot', 'aria-hidden': 'true' },
      h('span', {}, h('kbd', {}, '↑'), h('kbd', {}, '↓'), ' to move'), h('span', {}, h('kbd', {}, 'Enter'), ' to choose'), h('span', {}, h('kbd', {}, 'Esc'), ' to close'));
    const box = h('div', { class: 'qp', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Search everything' },
      h('div', { class: 'qp-head', html: SEARCH_SVG }, input), list, foot);
    root = h('div', { class: 'qp-back', hidden: true }, box);
    root.addEventListener('pointerdown', (e) => { if (e.target === root) close(); });
    input.addEventListener('input', () => { active = 0; render(); });
    input.addEventListener('keydown', onKey);
    // keep keyboard focus inside the palette
    box.addEventListener('keydown', (e) => { if (e.key === 'Tab') { e.preventDefault(); input.focus(); } });
    list.addEventListener('pointermove', (e) => {
      const li = e.target.closest('li[data-i]');
      if (li && +li.dataset.i !== active) { active = +li.dataset.i; paintActive(false); }
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) choose(+li.dataset.i); });
    document.body.append(root);
  }

  function onKey(e) {
    const n = shown.length;
    if (e.key === 'ArrowDown' || (e.key === 'n' && e.ctrlKey)) { e.preventDefault(); if (n) { active = (active + 1) % n; paintActive(true); } }
    else if (e.key === 'ArrowUp' || (e.key === 'p' && e.ctrlKey)) { e.preventDefault(); if (n) { active = (active - 1 + n) % n; paintActive(true); } }
    else if (e.key === 'PageDown') { e.preventDefault(); if (n) { active = Math.min(n - 1, active + 8); paintActive(true); } }
    else if (e.key === 'PageUp') { e.preventDefault(); if (n) { active = Math.max(0, active - 8); paintActive(true); } }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (input.value) { input.value = ''; active = 0; render(); } else close(); }
  }

  function render() {
    const q = input.value.trim();
    list.replaceChildren();
    list.classList.toggle('grouped', !q);
    shown = [];
    const row = (it, k) => {
      const li = h('li', { class: `qp-item${it.disabled ? ' off' : ''}`, role: 'option', id: `qp-o${k}`, 'data-i': k, 'aria-selected': 'false', 'aria-disabled': it.disabled ? 'true' : null },
        h('span', { class: 'qp-icon', 'aria-hidden': 'true', html: it.icon || '' }),
        h('span', { class: 'qp-text' }, h('b', {}, ...marked(h, it.label, q)), it.detail || it.disabled ? h('small', {}, it.disabled || it.detail) : null),
        it.kbd ? h('kbd', { class: 'qp-kbd' }, it.kbd) : null,
        h('span', { class: 'qp-group' }, it.group));
      shown.push(it);
      return li;
    };
    if (!q) {
      // nothing typed: what you used last, then everything, a group at a time
      const byId = new Map(all.map((it) => [it.id, it]));
      const recent = recentIds().map((id) => byId.get(id)).filter(Boolean);
      if (recent.length) { list.append(h('li', { class: 'qp-head-row', role: 'presentation' }, 'Recent')); for (const it of recent) list.append(row(it, shown.length)); }
      let last = null;
      for (const it of all) {
        if (it.hideEmpty) continue;
        if (it.group !== last) { list.append(h('li', { class: 'qp-head-row', role: 'presentation' }, it.group)); last = it.group; }
        list.append(row(it, shown.length));
      }
    } else {
      const hits = [];
      for (const it of dynamic ? dynamic(q) : []) list.append(row(it, shown.length));
      all.forEach((it, k) => { const s = scoreItem(q, it); if (s > 0) hits.push([s - (it.disabled ? 2 : 0), k, it]); });
      hits.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
      for (const [, , it] of hits.slice(0, 80)) list.append(row(it, shown.length));
      if (!hits.length && !shown.length) list.append(h('li', { class: 'qp-empty', role: 'presentation' }, empty ? empty(q) : `Nothing matches “${q}”.`));
    }
    active = Math.min(active, Math.max(0, shown.length - 1));
    paintActive(true);
  }

  function paintActive(scroll) {
    list.querySelectorAll('li[aria-selected="true"]').forEach((li) => li.setAttribute('aria-selected', 'false'));
    const li = list.querySelector(`li[data-i="${active}"]`);
    if (li) {
      li.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', li.id);
      if (scroll) li.scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }

  function choose(i) {
    const it = shown[i];
    if (!it) return;
    if (it.disabled) { toast?.(it.disabled); return; }
    remember(it.id);
    // focus goes back where it was; a command that wants it elsewhere moves it after
    close();
    // after the palette has gone, so the command can move focus where it wants
    setTimeout(() => {
      try { it.run(); } catch (err) { console.error(err); toast?.('That did not work. Try again from its own button.'); }
    }, 0);
  }

  function open(query = '') {
    if (!root) build();
    all = items();
    back = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add('qp-on');
    input.value = query;
    active = 0;
    render();
    input.focus();
    input.select();
  }
  function close(restore = true) {
    if (!root || root.hidden) return;
    root.hidden = true;
    document.documentElement.classList.remove('qp-on');
    if (restore && back && document.contains(back)) back.focus?.({ preventScroll: true });
    back = null;
  }
  return {
    open, close,
    toggle: () => (isOpen() ? close() : open()),
    get isOpen() { return isOpen(); },
  };
  function isOpen() { return !!root && !root.hidden; }
}
