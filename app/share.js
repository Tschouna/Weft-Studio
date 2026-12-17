// Share codes: a studio design or a panel, stored once in the cloud and opened anywhere by its 8-character
// code (shown as XXXX-XXXX). The service is a Supabase project with two database functions, share_create
// and share_get; the table behind them cannot be read, listed or changed from outside, so a share is only
// ever reached by its code. The key below is a publishable key: it is meant to sit in apps, and the database
// allows it nothing but those two calls.
const API = 'https://edwoyurpgqqqxdamlujg.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_qbADFkp6WJZdKQcBR5xcyQ_BOYbh_0X';

export class ShareError extends Error {}

async function rpc(fn, body) {
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 15000);
  let r;
  try {
    r = await fetch(API + fn, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal });
  } catch (e) {
    throw new ShareError(e && e.name === 'AbortError' ? 'The share service took too long to answer. Try again in a moment.' : 'Could not reach the share service. Check your internet connection.');
  } finally { clearTimeout(timer); }
  const text = await r.text();
  if (!r.ok) {
    let msg = '';
    try { msg = JSON.parse(text).message || ''; } catch { /* not JSON */ }
    if (/too big/.test(msg)) throw new ShareError('This design is too big to share. Save it as a file instead.');
    if (/busy/.test(msg)) throw new ShareError('The share service is busy. Try again in a minute.');
    throw new ShareError('The share service could not take this design. Try again later.');
  }
  return JSON.parse(text);
}

// XXXX-XXXX, the way a code is shown and read out
export const formatCode = (code) => String(code).toUpperCase().replace(/^(.{4})(.{4})$/, '$1-$2');

// The code in whatever was pasted: the code itself (with or without its dash, any case), a weft://open/ link,
// or a sentence with the code in it. Returns the 8 characters, or null.
export function parseCode(text) {
  const s = String(text || '').trim();
  const m = s.match(/(?<![0-9A-Za-z])([0-9A-Za-z]{4})[-\s]?([0-9A-Za-z]{4})(?![0-9A-Za-z])(?!.*[0-9A-Za-z]{4}[-\s]?[0-9A-Za-z]{4})/s);
  return m ? (m[1] + m[2]).toLowerCase() : null;
}

// Stores a design ('design': a studio piece, 'panel': a Panels design) and returns its code.
export async function shareDesign(kind, data, name, version) {
  const code = await rpc('share_create', { p_kind: kind, p_name: String(name || '').slice(0, 80), p_data: data, p_version: version || null });
  if (typeof code !== 'string' || !/^[0-9a-z]{8}$/.test(code)) throw new ShareError('The share service sent back something unexpected. Try again later.');
  return code;
}

// Opens a code: { kind, name, data, version } or null when no design has that code.
export async function openShare(text) {
  const code = parseCode(text);
  if (!code) throw new ShareError('That is not a share code. A code has 8 letters and digits, like 7K3M-9Q2X.');
  const rows = await rpc('share_get', { p_code: code });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) return null;
  return { kind: row.kind, name: row.name, data: row.data, version: row.app_version, code };
}
