/**
 * Batch 3 helpers for Playlist Studio: locked songs, artist spacing, recently used songs
 * and the Do-not-use list. Pure functions plus small localStorage helpers, no DOM.
 */

import { creatorKey, shuffleTracks } from "./creator-tools.js?v=20261221-0821";

const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

function storageOrNull(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage || null; } catch { return null; }
}

function readList(key, storage) {
  const s = storageOrNull(storage);
  if (!s) return [];
  try {
    const raw = JSON.parse(s.getItem(key) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeList(key, list, storage) {
  const s = storageOrNull(storage);
  if (!s) return false;
  try { s.setItem(key, JSON.stringify(list)); return true; } catch { return false; }
}

function trackId(t) {
  if (!t) return "";
  if (t.id) return String(t.id);
  const uri = String(t.uri || "");
  return uri.startsWith("spotify:track:") ? uri.slice(14) : "";
}

function copyTrack(t) {
  const c = { ...t };
  delete c.role;
  return c;
}

/* ---------------- Lock songs in place ---------------- */

export function isLocked(t) {
  return Boolean(t && t.locked);
}

export function lockedCount(list) {
  return (list || []).filter(isLocked).length;
}

/**
 * Put the result of a shuffle or reorder back so every locked song stays at its exact
 * index, while the other songs fill the remaining spots in the new order.
 * Works when the new order has the same songs (matched by song key, locked copies first).
 */
export function keepLockedInPlace(before, after) {
  const src = before || [];
  const next = (after || []).map(t => ({ ...t }));
  if (!lockedCount(src)) return next;
  if (next.length !== src.length) return next;
  // Songs that may fill the unlocked spots: take unlocked copies of each song first.
  const pool = new Map();
  next.forEach((t, i) => {
    const k = creatorKey(t);
    if (!pool.has(k)) pool.set(k, []);
    pool.get(k).push(i);
  });
  for (const arr of pool.values()) arr.sort((a, b) => (isLocked(next[a]) ? 1 : 0) - (isLocked(next[b]) ? 1 : 0));
  const used = new Set();
  const out = new Array(src.length);
  src.forEach((t, i) => { if (isLocked(t)) out[i] = { ...t, locked: true }; });
  const free = [];
  for (let i = 0; i < src.length; i++) if (!isLocked(src[i])) free.push(i);
  // Fill unlocked spots with the reordered songs, in their new order.
  const queue = [];
  for (const t of next) {
    const k = creatorKey(t);
    const arr = pool.get(k) || [];
    const idx = arr.find(i => !used.has(i));
    if (idx === undefined) continue;
    // Skip this song if it stands for a locked copy that stays pinned.
    const lockedCopies = src.filter(s => isLocked(s) && creatorKey(s) === k).length;
    const totalCopies = src.filter(s => creatorKey(s) === k).length;
    const takenForFree = queue.filter(q => creatorKey(q) === k).length;
    used.add(idx);
    if (takenForFree < totalCopies - lockedCopies) queue.push(next[idx]);
  }
  free.forEach((slot, j) => {
    const t = queue[j];
    if (t) {
      const c = { ...t };
      delete c.locked;
      out[slot] = c;
    } else {
      out[slot] = { ...src[slot] };
    }
  });
  return out;
}

/** Shuffle, keeping locked songs at their exact spots. */
export function shuffleKeepingLocked(list, rng = Math.random) {
  return keepLockedInPlace(list, shuffleTracks(list || [], rng));
}

/** Lock or unlock the songs at the given indexes. Returns a new list. */
export function setLockedAt(list, indexes, locked) {
  const set = new Set(indexes);
  return (list || []).map((t, i) => {
    if (!set.has(i)) return t;
    const c = { ...t };
    if (locked) c.locked = true; else delete c.locked;
    return c;
  });
}

/* ---------------- Artist spacing ---------------- */

/** Main artist name, lower case. Only the first credited artist counts. */
export function mainArtist(t) {
  if (!t) return "";
  const artists = Array.isArray(t.artists) && t.artists.length ? t.artists : String(t.artist || "").split(",");
  const a = artists[0];
  return norm(typeof a === "object" && a ? a.name : a);
}

function artistLabel(t) {
  const artists = Array.isArray(t.artists) && t.artists.length ? t.artists : String(t.artist || "").split(",");
  const a = artists[0];
  return String((typeof a === "object" && a ? a.name : a) || t.artist || "Unknown artist").trim();
}

/**
 * Pairs of back-to-back songs by the same supporting (non-Jimin) artist.
 * Returns { pairs, artists } with 1-based positions.
 */
export function checkArtistSpacing(tracks, isJimin = () => false) {
  const list = tracks || [];
  const pairs = [];
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1];
    const b = list[i];
    if (isJimin(a) || isJimin(b)) continue;
    const ka = mainArtist(a);
    if (ka && ka === mainArtist(b)) {
      pairs.push({ artist: artistLabel(b), a: i, b: i + 1, locked: isLocked(a) || isLocked(b) });
    }
  }
  return { pairs };
}

export function artistSpacingSummary(result, list) {
  if (!list || !list.length) return "Add songs to check whether songs by the same artist sit back-to-back.";
  const n = result.pairs.length;
  if (!n) return "Artist spacing looks good. No two songs by the same supporting artist are back-to-back.";
  return n + (n === 1 ? " pair of songs" : " pairs of songs") + " by the same supporting artist " + (n === 1 ? "is" : "are") + " back-to-back.";
}

function artistConflicts(list, isJimin) {
  return checkArtistSpacing(list, isJimin).pairs.length;
}

/**
 * Reorder songs so songs by the same supporting artist are not back-to-back when possible.
 * Pinned songs (locked songs, and Jimin songs when keepJimin is true) stay at their exact spots.
 * Keeps every song. Returns the order with the fewest back-to-back pairs it found.
 */
export function fixArtistSpacing(tracks, isJimin = () => false, { keepJimin = true } = {}) {
  const src = (tracks || []).map(t => ({ ...t }));
  const n = src.length;
  if (n < 3 || !artistConflicts(src, isJimin)) return src;
  const pinned = src.map(t => isLocked(t) || (keepJimin && isJimin(t)));
  const freeSlots = [];
  const movable = [];
  src.forEach((t, i) => { if (!pinned[i]) { freeSlots.push(i); movable.push(t); } });
  if (movable.length < 2) return src;

  const clashes = (x, y) => {
    if (!x || !y) return 0;
    if (isJimin(x) || isJimin(y)) return 0;
    const k = mainArtist(x);
    return k && k === mainArtist(y) ? 1 : 0;
  };

  const attempt = (order) => {
    const out = src.slice();
    const left = order.slice();
    for (const slot of freeSlots) {
      const prev = out[slot - 1];
      const nextPinned = pinned[slot + 1] ? out[slot + 1] : null;
      let pick = -1;
      let pickScore = Infinity;
      for (let j = 0; j < left.length; j++) {
        const score = clashes(prev, left[j]) * 2 + clashes(left[j], nextPinned);
        if (score < pickScore) { pickScore = score; pick = j; if (!score) break; }
      }
      out[slot] = left.splice(pick, 1)[0];
    }
    return out;
  };

  let best = src;
  let bestScore = artistConflicts(src, isJimin);
  const orders = [movable];
  // Also try starting from songs grouped by artist, most common artist first.
  const groups = new Map();
  movable.forEach(t => { const k = mainArtist(t); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(t); });
  const byCount = [...groups.values()].sort((a, b) => b.length - a.length);
  const spread = [];
  let more = true;
  for (let r = 0; more; r++) {
    more = false;
    for (const g of byCount) if (r < g.length) { spread.push(g[r]); more = true; }
  }
  orders.push(spread);
  for (let s = 1; s < movable.length && s < 12; s++) orders.push(movable.slice(s).concat(movable.slice(0, s)));
  const pairCost = (list, i) => (i > 0 ? clashes(list[i - 1], list[i]) : 0) + (i < n - 1 ? clashes(list[i], list[i + 1]) : 0);
  // Swap unlocked songs while that cuts down back-to-back pairs.
  const improve = (start) => {
    const out = start.slice();
    let changed = true;
    let guard = 0;
    while (changed && guard++ < 50) {
      changed = false;
      for (let x = 0; x < freeSlots.length; x++) {
        for (let y = x + 1; y < freeSlots.length; y++) {
          const i = freeSlots[x];
          const j = freeSlots[y];
          const costBefore = pairCost(out, i) + pairCost(out, j) - (j === i + 1 ? clashes(out[i], out[j]) : 0);
          [out[i], out[j]] = [out[j], out[i]];
          const costAfter = pairCost(out, i) + pairCost(out, j) - (j === i + 1 ? clashes(out[i], out[j]) : 0);
          if (costAfter < costBefore) changed = true;
          else [out[i], out[j]] = [out[j], out[i]];
        }
      }
    }
    return out;
  };
  for (const o of orders) {
    const out = improve(attempt(o));
    const score = artistConflicts(out, isJimin);
    if (score < bestScore) { best = out; bestScore = score; }
    if (!bestScore) break;
  }
  return best;
}

/**
 * Track Focus: reorder supporting songs inside each run of back-to-back supporting songs
 * so the same supporting artist is not back-to-back when another artist is available.
 * Focus songs never move. Returns a new array.
 */
export function spaceFocusSupportingArtists(tracks, isJimin = () => false) {
  const list = (tracks || []).map(t => ({ ...t }));
  let i = 0;
  while (i < list.length) {
    if (list[i].role === "focus") { i++; continue; }
    let j = i;
    while (j < list.length && list[j].role !== "focus") j++;
    if (j - i > 1) {
      const run = list.slice(i, j);
      const fixed = fixArtistSpacing(run, isJimin, { keepJimin: false });
      for (let k = 0; k < fixed.length; k++) list[i + k] = fixed[k];
    }
    i = j;
  }
  return list;
}

/* ---------------- Recently used songs ---------------- */

export const RECENT_KEY = "sps_recently_used_v1";
export const RECENT_LIMIT = 15;

export function recentKey(t) {
  const id = trackId(t);
  if (id) return "id:" + id;
  return "title:" + norm(t && t.name);
}

export function loadRecent(storage) {
  const seen = new Set();
  return readList(RECENT_KEY, storage)
    .filter(t => t && typeof t === "object" && (t.name || t.uri || t.id))
    .filter(t => { const k = recentKey(t); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, RECENT_LIMIT);
}

/** Put songs at the top of Recently used (newest first), deduped, max 15. */
export function rememberRecent(songs, storage) {
  const add = (songs || []).filter(t => t && (t.name || t.uri || t.id)).map(copyTrack).map(t => { delete t.locked; return t; });
  if (!add.length) return loadRecent(storage);
  const list = [];
  const seen = new Set();
  // Within one batch, the last song added is the newest.
  for (const t of [...add].reverse().concat(loadRecent(storage))) {
    const k = recentKey(t);
    if (seen.has(k)) continue;
    seen.add(k);
    list.push(t);
  }
  const out = list.slice(0, RECENT_LIMIT);
  writeList(RECENT_KEY, out, storage);
  return out;
}

export function clearRecent(storage) {
  writeList(RECENT_KEY, [], storage);
  return [];
}

/* ---------------- Do-not-use list ---------------- */

export const DNU_KEY = "sps_do_not_use_v1";

function dnuEntryKey(e) {
  if (e.type === "artist") return "artist:" + norm(e.name);
  const id = trackId(e);
  return id ? "song:" + id : "song:" + norm(e.name) + "::" + norm(e.artist);
}

export function loadDoNotUse(storage) {
  const seen = new Set();
  return readList(DNU_KEY, storage)
    .filter(e => e && typeof e === "object" && (e.type === "song" || e.type === "artist") && (e.name || e.id || e.uri))
    .map(e => ({ ...e, name: String(e.name || "") }))
    .filter(e => { const k = dnuEntryKey(e); if (seen.has(k)) return false; seen.add(k); return true; });
}

/** Add a song or an artist. Returns { list, added, duplicate }. */
export function addDoNotUse(entry, storage) {
  const list = loadDoNotUse(storage);
  if (!entry || (entry.type !== "song" && entry.type !== "artist")) return { list, added: false };
  const clean = entry.type === "artist"
    ? { type: "artist", name: String(entry.name || "").trim() }
    : { type: "song", id: trackId(entry), uri: String(entry.uri || ""), name: String(entry.name || "").trim(), artist: String(entry.artist || "").trim() };
  if (!clean.name && !clean.id) return { list, added: false };
  const k = dnuEntryKey(clean);
  if (list.some(e => dnuEntryKey(e) === k)) return { list, added: false, duplicate: true };
  // A song already covered by a blocked artist doesn't need its own entry, but allow it anyway.
  const next = [...list, clean];
  writeList(DNU_KEY, next, storage);
  return { list: next, added: true };
}

export function removeDoNotUse(index, storage) {
  const list = loadDoNotUse(storage);
  if (index < 0 || index >= list.length) return list;
  list.splice(index, 1);
  writeList(DNU_KEY, list, storage);
  return list;
}

function allArtists(t) {
  const arr = Array.isArray(t.artists) && t.artists.length ? t.artists : String(t.artist || "").split(",");
  return arr.map(a => norm(typeof a === "object" && a ? a.name : a)).filter(Boolean);
}

/** Why a song is on the Do-not-use list: "song", "artist" or "" when it isn't. */
export function doNotUseReason(t, list) {
  if (!t || !list || !list.length) return "";
  const id = trackId(t);
  const title = norm(t.name);
  for (const e of list) {
    if (e.type !== "song") continue;
    const eid = trackId(e);
    if (id && eid) { if (id === eid) return "song"; continue; }
    if (title && norm(e.name) === title && (!e.artist || !t.artist || norm(e.artist) === norm(t.artist) || norm(e.artist) === mainArtist(t))) return "song";
  }
  const artists = allArtists(t);
  for (const e of list) {
    if (e.type === "artist" && norm(e.name) && artists.includes(norm(e.name))) return "artist";
  }
  return "";
}

export function isDoNotUse(t, list) {
  return Boolean(doNotUseReason(t, list));
}

/** Split songs into kept and skipped by the Do-not-use list. */
export function splitDoNotUse(songs, list) {
  const kept = [];
  const skipped = [];
  for (const t of songs || []) (isDoNotUse(t, list) ? skipped : kept).push(t);
  return { kept, skipped };
}

export function skippedNote(n) {
  if (!n) return "";
  return "Skipped " + n + (n === 1 ? " song" : " songs") + " on your Do-not-use list.";
}
