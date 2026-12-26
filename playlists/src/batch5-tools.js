/**
 * Batch 5 helpers for Playlist Studio: updating several playlists at once, the final check
 * before saving, replacing unavailable songs and the playlist freshness tracker.
 * Pure functions plus small localStorage helpers, no DOM.
 */

import { creatorKey } from "./creator-tools.js?v=20261221-0821";
import { isLocked } from "./batch3-tools.js?v=20261221-0821";

const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

function storageOrNull(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage || null; } catch { return null; }
}

function readJson(key, fallback, storage) {
  const s = storageOrNull(storage);
  if (!s) return fallback;
  try {
    const raw = s.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return v == null ? fallback : v;
  } catch {
    return fallback;
  }
}

function writeJson(key, value, storage) {
  const s = storageOrNull(storage);
  if (!s) return false;
  try { s.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

export function trackIdOf(t) {
  if (!t) return "";
  if (t.id) return String(t.id);
  const uri = String(t.uri || "");
  const m = uri.match(/^spotify:track:([A-Za-z0-9]+)$/);
  return m ? m[1] : "";
}

/** Same song, matched by Spotify ID/URI first, then by title and artist. */
export function sameSong(a, b) {
  if (!a || !b) return false;
  const ia = trackIdOf(a);
  const ib = trackIdOf(b);
  if (ia && ib) return ia === ib;
  if (a.uri && b.uri) return a.uri === b.uri;
  return norm(a.name) === norm(b.name) && (!a.artist || !b.artist || norm(a.artist) === norm(b.artist));
}

/* ---------------- 9. Update several playlists at once ---------------- */

/** Add a song to the end of a playlist. Skips it when the song is already there. */
export function bulkAddSong(tracks, song) {
  const list = (tracks || []).map(t => ({ ...t }));
  if (!song) return { tracks: list, added: false };
  if (list.some(t => sameSong(t, song))) return { tracks: list, added: false };
  const c = { ...song };
  delete c.role;
  delete c.locked;
  list.push(c);
  return { tracks: list, added: true };
}

/** Remove every copy of a song from a playlist. */
export function bulkRemoveSong(tracks, song) {
  const list = tracks || [];
  const kept = list.filter(t => !sameSong(t, song)).map(t => ({ ...t }));
  return { tracks: kept, removed: list.length - kept.length };
}

/** Songs that appear in at least one of the given playlists, with how many playlists hold each. */
export function songsAcrossPlaylists(playlistTracks) {
  const out = [];
  for (const tracks of playlistTracks || []) {
    const seenHere = new Set();
    for (const t of tracks || []) {
      const k = creatorKey(t) || norm(t.name);
      if (seenHere.has(k)) continue;
      seenHere.add(k);
      const hit = out.find(o => sameSong(o.track, t));
      if (hit) hit.count++;
      else out.push({ track: t, count: 1 });
    }
  }
  return out.sort((a, b) => b.count - a.count || String(a.track.name).localeCompare(String(b.track.name)));
}

/**
 * Set the categories of a playlist. category "" clears them.
 * mode "add" keeps existing categories and adds this one, "replace" keeps only this one.
 */
export function bulkSetCategory(categories, category, mode = "add") {
  const cur = Array.isArray(categories) ? categories.slice() : [];
  const cat = String(category || "").trim();
  if (!cat) return [];
  if (mode === "replace") return [cat];
  return cur.includes(cat) ? cur : [...cur, cat];
}

export function pluralPlaylists(n) {
  return n + (n === 1 ? " playlist" : " playlists");
}

/* ---------------- 13. Unavailable songs ---------------- */

const SPOTIFY_ID_RE = /^[A-Za-z0-9]{22}$/;

/**
 * Why a song can't play, or "" when it looks fine.
 * connected: true when saving to a real Spotify account, where a missing or invalid track ID matters.
 */
export function unavailableReasonFor(t, { connected = false } = {}) {
  if (!t) return "Missing song";
  if (t.unavailable === true) return t.unavailableReason || "Marked unavailable";
  if (t.is_playable === false) return t.unavailableReason || "Marked unplayable";
  if (t.unavailableReason) return t.unavailableReason;
  if (t.is_local || String(t.uri || "").startsWith("spotify:local:")) return "Local file";
  const uri = String(t.uri || "");
  const id = trackIdOf(t);
  if (!uri && !id) return "No Spotify link (typed-in song)";
  if (uri && !uri.startsWith("spotify:track:")) return "Not a Spotify song link";
  if (connected && !SPOTIFY_ID_RE.test(id)) return "Missing or invalid Spotify track ID";
  return "";
}

export function isUnavailable(t, opts) {
  return Boolean(unavailableReasonFor(t, opts));
}

export function findUnavailable(tracks, opts) {
  const out = [];
  (tracks || []).forEach((t, index) => {
    const reason = unavailableReasonFor(t, opts);
    if (reason) out.push({ index, track: t, reason });
  });
  return out;
}

function baseTitle(name) {
  return norm(name).replace(/\s*[\(\[][^\)\]]*[\)\]]\s*/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Replacement choices for an unavailable song: a Jimin catalog song with the same title first
 * (exact title, then the same title without version words), then the rest of the catalog,
 * then favorite supporting songs. Blocked songs (Do-not-use list) are left out.
 */
export function replacementChoices(track, { catalog = [], favorites = [], query = "", isBlocked = () => false } = {}) {
  const q = norm(query);
  const title = norm(track && track.name);
  const base = baseTitle(track && track.name);
  const pool = [];
  const push = (t, source) => {
    if (!t || isBlocked(t)) return;
    if (pool.some(p => sameSong(p.track, t))) return;
    pool.push({ track: t, source });
  };
  catalog.forEach(t => push(t, "catalog"));
  favorites.forEach(t => push(t, "favorite"));
  const score = (p) => {
    const n = norm(p.track.name);
    if (title && n === title) return 0;
    if (base && baseTitle(p.track.name) === base) return 1;
    if (base && (n.includes(base) || base.includes(baseTitle(p.track.name)))) return 2;
    return 3;
  };
  let list = pool.map((p, i) => ({ ...p, score: score(p), i }));
  if (q) list = list.filter(p => norm(p.track.name + " " + (p.track.artist || "") + " " + (p.track.album || "")).includes(q));
  list.sort((a, b) => a.score - b.score || a.i - b.i);
  return list.map(({ track, source, score: s }) => ({ track, source, titleMatch: s <= 1 }));
}

/** Swap the song at index for replacement, keeping its spot, role and lock. */
export function replaceTrackAt(tracks, index, replacement) {
  const list = (tracks || []).map(t => ({ ...t }));
  if (index < 0 || index >= list.length || !replacement) return list;
  const old = list[index];
  const next = { ...replacement };
  delete next.role;
  delete next.locked;
  delete next.position;
  if (old.role) next.role = old.role;
  if (old.locked) next.locked = true;
  list[index] = next;
  return list;
}

/* ---------------- 12. Final check before saving ---------------- */

/**
 * Run the final check. Returns { issues, ready } where each issue is
 * { id, title, detail, fixLabel }.
 * deps: { doNotUseReason(t), checkSpacing(tracks), checkArtistSpacing(tracks), connected }
 */
export function finalCheck({ name = "", tracks = [], needsName = true } = {}, deps = {}) {
  const list = tracks || [];
  const issues = [];
  if (needsName && !String(name || "").trim()) {
    issues.push({ id: "name", title: "No playlist name yet", detail: "Fix fills in a suggested name.", fixLabel: "Add a name" });
  }
  if (!list.length) {
    issues.push({ id: "empty", title: "No songs yet", detail: "Add some songs before saving.", fixLabel: "" });
  }
  const dnu = deps.doNotUseReason ? list.filter(t => deps.doNotUseReason(t)) : [];
  if (dnu.length) {
    const names = [...new Set(dnu.map(t => t.name))].slice(0, 3).join(", ");
    issues.push({
      id: "dnu",
      title: dnu.length + (dnu.length === 1 ? " song is" : " songs are") + " on your Do-not-use list",
      detail: names + (new Set(dnu.map(t => t.name)).size > 3 ? " and more" : ""),
      fixLabel: "Remove them"
    });
  }
  const bad = findUnavailable(list, { connected: Boolean(deps.connected) });
  if (bad.length) {
    issues.push({
      id: "unavailable",
      title: bad.length + (bad.length === 1 ? " song can't" : " songs can't") + " be played",
      detail: "Replace each one below, or fix them all: same-title songs get swapped in, the rest are removed.",
      fixLabel: bad.length === 1 ? "Fix it" : "Fix them",
      items: bad
    });
  }
  const spacing = deps.checkSpacing ? deps.checkSpacing(list) : { pairs: [] };
  if (spacing.pairs && spacing.pairs.length) {
    const n = spacing.pairs.length;
    issues.push({
      id: "spacing",
      title: n + (n === 1 ? " pair of copies is" : " pairs of copies are") + " too close",
      detail: "Aim for at least 3 songs between copies of the same song.",
      fixLabel: "Space them out"
    });
  }
  const artists = deps.checkArtistSpacing ? deps.checkArtistSpacing(list) : { pairs: [] };
  if (artists.pairs && artists.pairs.length) {
    const n = artists.pairs.length;
    issues.push({
      id: "artist",
      title: n + (n === 1 ? " pair of songs" : " pairs of songs") + " by the same artist " + (n === 1 ? "is" : "are") + " back-to-back",
      detail: [...new Set(artists.pairs.map(p => p.artist))].slice(0, 3).join(", "),
      fixLabel: "Fix artist spacing"
    });
  }
  return { issues, ready: issues.length === 0 };
}

/* ---------------- 24. Freshness tracker ---------------- */

export const FRESHNESS_KEY = "sps_playlist_freshness_v1";
export const STALE_DAYS = 14;
const DAY_MS = 86400000;

export function loadFreshness(storage) {
  const v = readJson(FRESHNESS_KEY, {}, storage);
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}

export function setFreshness(playlistId, at, storage) {
  const map = loadFreshness(storage);
  if (at == null) delete map[playlistId];
  else map[playlistId] = new Date(at).toISOString();
  writeJson(FRESHNESS_KEY, map, storage);
  return map;
}

/** KST calendar day number for a timestamp. */
function kstDayNumber(ms) {
  return Math.floor((Number(ms) + 9 * 3600000) / DAY_MS);
}

export function kstDateLabel(ms) {
  const d = new Date(Number(ms));
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Seoul" });
}

/**
 * Freshness of a playlist. Returns { days, stale, label, date }.
 * updatedAt may be missing; then it counts as updated today.
 */
export function freshnessInfo(updatedAt, now = Date.now()) {
  const t = updatedAt ? new Date(updatedAt).getTime() : Number(now);
  const at = Number.isNaN(t) ? Number(now) : t;
  const days = Math.max(0, kstDayNumber(now) - kstDayNumber(at));
  const stale = days > STALE_DAYS;
  let label;
  if (days === 0) label = "Updated today";
  else if (days === 1) label = "Updated yesterday";
  else if (stale) label = days + " days ago, ready for a refresh";
  else label = "Updated " + days + " days ago";
  return { days, stale, label, date: kstDateLabel(at) };
}

/**
 * Seed freshness for demo playlists the first time: one playlist about 18 days old,
 * the others a few days old. Never overwrites a stored time.
 */
export function seedDemoFreshness(playlistIds, staleId, now = Date.now(), storage) {
  const map = loadFreshness(storage);
  let changed = false;
  (playlistIds || []).forEach((id, i) => {
    if (map[id]) return;
    const days = id === staleId ? 18 : [2, 5, 1, 3, 6][i % 5];
    map[id] = new Date(Number(now) - days * DAY_MS).toISOString();
    changed = true;
  });
  if (changed) writeJson(FRESHNESS_KEY, map, storage);
  return map;
}

/**
 * Reshuffle the supporting songs of a playlist while Jimin songs (focus songs) and locked
 * songs stay in their spots. Returns a new list; tries to make the order different.
 */
/**
 * Reshuffle the supporting songs of a playlist while focus songs and locked songs stay in their spots.
 * Focus songs: tracks marked as focus, or else the Jimin song with the most copies when a Jimin song repeats.
 * When no Jimin song repeats, every unlocked song can move (Jimin songs act as supporting songs there).
 * Returns a new list; tries to make the order different.
 */
export function refreshOrder(tracks, isJimin = () => false, rng = Math.random) {
  const list = (tracks || []).map(t => ({ ...t }));
  const pinned = refreshPinnedFlags(list, isJimin);
  const slots = [];
  list.forEach((t, i) => { if (!pinned[i]) slots.push(i); });
  if (slots.length < 2) return { tracks: list, changed: false };
  const moving = slots.map(i => list[i]);
  const sig = (arr) => arr.map(t => creatorKey(t)).join("|");
  const before = sig(moving);
  let after = moving.slice();
  for (let attempt = 0; attempt < 8; attempt++) {
    after = moving.slice();
    for (let i = after.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [after[i], after[j]] = [after[j], after[i]];
    }
    if (sig(after) !== before) break;
  }
  if (sig(after) === before) after = moving.slice(1).concat(moving.slice(0, 1));
  slots.forEach((slot, k) => { list[slot] = after[k]; });
  return { tracks: list, changed: sig(after) !== before };
}

function refreshPinnedFlags(list, isJimin) {
  const hasRoles = list.some(t => t.role === "focus");
  let focusKey = null;
  if (!hasRoles) {
    const counts = new Map();
    for (const t of list) {
      if (!isJimin(t)) continue;
      const k = creatorKey(t);
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    let best = 1;
    for (const [k, c] of counts) if (c > best) { best = c; focusKey = k; }
  }
  return list.map(t => {
    if (isLocked(t)) return true;
    if (hasRoles) return t.role === "focus";
    return focusKey != null && isJimin(t) && creatorKey(t) === focusKey;
  });
}
