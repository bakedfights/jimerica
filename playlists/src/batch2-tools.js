/**
 * Batch 2 helpers: paste a list, multi-select moves, favorite supporting songs,
 * and era / mood quick-fill packs. Pure functions, no DOM.
 */

import { displayTrackTitle, trackDisplayTitle } from "./jimin-catalog.js";

/* ---------------- Paste a list ---------------- */

const ID_RE = /^[A-Za-z0-9]{22}$/;

/** Spotify track ID from a link or URI, or "" if the line isn't a track link. */
export function spotifyTrackIdFromLine(line) {
  const s = String(line || "").trim();
  let m = /spotify:track:([A-Za-z0-9]{22})/.exec(s);
  if (m) return m[1];
  m = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})/i.exec(s);
  if (m) return m[1];
  if (ID_RE.test(s)) return s;
  return "";
}

/** Split pasted text into lines, dropping blanks and leading numbering like "1." or "2)". */
export function splitPastedLines(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map(l => l.replace(/^\s*(?:\d{1,3}[.)]|[-*•])\s+/, "").trim())
    .filter(Boolean);
}

export function normalizeTitle(s) {
  return displayTrackTitle(String(s || ""))
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** Looser key: letters and numbers only, and "who - acoustic remix" equals "who (acoustic remix)". */
export function looseTitle(s) {
  return normalizeTitle(s).replace(/&/g, " and ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** "Title - Artist" or "Artist - Title" pieces, plus the whole line. */
function titleCandidates(line) {
  const out = [line];
  const parts = line.split(/\s+[\-–—]\s+|\s+by\s+/i).map(p => p.trim()).filter(Boolean);
  if (parts.length >= 2) out.push(...parts);
  // Drop a trailing " - Artist" that uses a hyphen without spaces only when it matches nothing else; handled by loose compare.
  return out;
}

function findByTitle(line, pool) {
  const cands = titleCandidates(line);
  for (const c of cands) {
    const n = normalizeTitle(c);
    const hit = pool.find(t => normalizeTitle(trackDisplayTitle(t)) === n);
    if (hit) return hit;
  }
  for (const c of cands) {
    const n = looseTitle(c);
    if (!n) continue;
    const hit = pool.find(t => looseTitle(trackDisplayTitle(t)) === n);
    if (hit) return hit;
  }
  // Unique prefix / contains match for partial titles (at least 4 characters).
  const n = looseTitle(line);
  if (n.length >= 4) {
    const hits = pool.filter(t => {
      const tt = looseTitle(trackDisplayTitle(t));
      return tt.startsWith(n) || tt.includes(" " + n) || n.includes(tt);
    });
    if (hits.length === 1) return hits[0];
  }
  return null;
}

/**
 * Match pasted lines without network access.
 * jiminCatalog: the 37 tracked Jimin songs. otherPool: demo songs or songs already loaded.
 * Returns rows: { line, status: "matched" | "unmatched", track, source: "jimin" | "other" | "" , needsSearch }
 */
export function matchPastedLines(text, { jiminCatalog = [], otherPool = [] } = {}) {
  return splitPastedLines(text).map(line => {
    const id = spotifyTrackIdFromLine(line);
    if (id) {
      const j = jiminCatalog.find(t => t.id === id);
      if (j) return { line, status: "matched", track: { ...j }, source: "jimin", id };
      const o = otherPool.find(t => t.id === id || t.uri === "spotify:track:" + id);
      if (o) return { line, status: "matched", track: { ...o }, source: "other", id };
      return { line, status: "unmatched", track: null, source: "", id, needsLookup: true };
    }
    const j = findByTitle(line, jiminCatalog);
    if (j) return { line, status: "matched", track: { ...j }, source: "jimin", id: "" };
    const o = findByTitle(line, otherPool);
    if (o) return { line, status: "matched", track: { ...o }, source: "other", id: "" };
    return { line, status: "unmatched", track: null, source: "", id: "", needsSearch: true };
  });
}

/** Best Spotify search hit for a pasted line: exact title first, then the first result. */
export function pickSearchMatch(line, results) {
  const list = Array.isArray(results) ? results.filter(Boolean) : [];
  if (!list.length) return null;
  const cands = titleCandidates(line).map(looseTitle);
  const exact = list.find(t => cands.includes(looseTitle(trackDisplayTitle(t))));
  return { ...(exact || list[0]) };
}

/** A typed-in song for a line that couldn't be matched. */
export function manualTrackFromLine(line) {
  const parts = String(line || "").split(/\s+[\-–—]\s+/).map(p => p.trim()).filter(Boolean);
  const title = parts[0] || String(line || "").trim() || "Custom Track";
  const artist = parts.length > 1 ? parts.slice(1).join(", ") : "Unknown Artist";
  return {
    id: "",
    uri: "",
    name: title,
    artist,
    artists: [artist],
    album: "",
    duration_ms: 195000,
    is_playable: true,
    image: ""
  };
}

export function pasteSummary(rows) {
  const matched = rows.filter(r => r.status === "matched").length;
  return { total: rows.length, matched, unmatched: rows.length - matched };
}

/* ---------------- Multi-select ---------------- */

const sortedIdx = (sel, n) => [...new Set([...sel].map(Number))].filter(i => Number.isInteger(i) && i >= 0 && i < n).sort((a, b) => a - b);

/** Move each selected row one step up, keeping the selected rows selected. */
export function moveSelectedUp(list, selected) {
  const out = list.slice();
  const sel = sortedIdx(selected, out.length);
  const next = new Set();
  let blockedUntil = -1;
  for (const i of sel) {
    if (i === 0 || i - 1 <= blockedUntil) {
      next.add(i);
      blockedUntil = i;
      continue;
    }
    [out[i - 1], out[i]] = [out[i], out[i - 1]];
    next.add(i - 1);
  }
  return { list: out, selected: next };
}

/** Move each selected row one step down, keeping the selected rows selected. */
export function moveSelectedDown(list, selected) {
  const out = list.slice();
  const sel = sortedIdx(selected, out.length).reverse();
  const next = new Set();
  let blockedFrom = out.length;
  for (const i of sel) {
    if (i === out.length - 1 || i + 1 >= blockedFrom) {
      next.add(i);
      blockedFrom = i;
      continue;
    }
    [out[i + 1], out[i]] = [out[i], out[i + 1]];
    next.add(i + 1);
  }
  return { list: out, selected: next };
}

export function removeSelected(list, selected) {
  const sel = new Set(sortedIdx(selected, list.length));
  return list.filter((_, i) => !sel.has(i));
}

/* ---------------- Favorite supporting songs ---------------- */

export const FAVORITES_KEY = "sps_favorite_support_v1";
export const FAVORITES_LIMIT = 100;

export function favoriteKey(t) {
  if (!t) return "";
  if (t.uri) return String(t.uri);
  if (t.id) return "spotify:track:" + t.id;
  return "manual:" + normalizeTitle(t.name) + "::" + normalizeTitle(t.artist);
}

function storageOrNull(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage || null; } catch { return null; }
}

export function loadFavorites(storage) {
  const s = storageOrNull(storage);
  if (!s) return [];
  try {
    const raw = JSON.parse(s.getItem(FAVORITES_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    return raw.filter(t => t && typeof t === "object" && (t.name || t.uri)).filter(t => {
      const k = favoriteKey(t);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  } catch {
    return [];
  }
}

function writeFavorites(list, storage) {
  const s = storageOrNull(storage);
  if (!s) return false;
  try { s.setItem(FAVORITES_KEY, JSON.stringify(list)); return true; } catch { return false; }
}

export function isFavorite(t, list) {
  const k = favoriteKey(t);
  return (list || []).some(f => favoriteKey(f) === k);
}

/** Add or remove a favorite. Returns { favorites, added }. */
export function toggleFavorite(t, storage) {
  const list = loadFavorites(storage);
  const k = favoriteKey(t);
  if (list.some(f => favoriteKey(f) === k)) {
    const favorites = list.filter(f => favoriteKey(f) !== k);
    writeFavorites(favorites, storage);
    return { favorites, added: false };
  }
  if (list.length >= FAVORITES_LIMIT) return { favorites: list, added: false, full: true };
  const copy = { ...t };
  delete copy.role;
  const favorites = [...list, copy];
  writeFavorites(favorites, storage);
  return { favorites, added: true };
}

/* ---------------- Era and mood quick-fill packs ---------------- */

/**
 * Packs use exact titles from the 37-song JIMERICA list. Album tracks follow the
 * FACE (2023) and MUSE (2024) tracklists. Serendipity, Lie, Filter and Letter are
 * not in the tracked list, so BTS Jimin Solos only has Promise for now.
 */
export const QUICK_PACKS = [
  {
    id: "muse",
    name: "MUSE",
    titles: ["Rebirth (Intro)", "Interlude : Showtime", "Slow Dance (feat. Sofia Carson)", "Be Mine", "Smeraldo Garden Marching Band (feat. Loco)", "WHO"]
  },
  {
    id: "face",
    name: "FACE",
    titles: ["Face-off", "Interlude : Dive", "Alone", "Set Me Free Pt.2", "Like Crazy", "Like Crazy (English Version)"]
  },
  {
    id: "osts-collabs",
    name: "OSTs & Collabs",
    titles: [
      "With you",
      "Smeraldo Garden Marching Band (feat. Loco)",
      "Slow Dance (feat. Sofia Carson)",
      "VIBE (feat. Jimin of BTS)",
      "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
      "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)"
    ]
  },
  {
    id: "bts-solos",
    name: "BTS Jimin Solos",
    titles: ["Promise"]
  },
  {
    id: "calm",
    name: "Calm / Overnight",
    titles: ["WHO - Acoustic Remix", "Christmas Love", "Promise", "Closer Than This", "With you", "Angel Pt. 2 - Acoustic Version", "Like Crazy (English Version)"]
  }
];

/** Songs for a pack, in pack order, taken from the catalog (details kept when loaded). */
export function packTracks(pack, catalogTracks) {
  const byTitle = new Map((catalogTracks || []).map(t => [normalizeTitle(trackDisplayTitle(t)), t]));
  return (pack.titles || []).map(title => byTitle.get(normalizeTitle(title))).filter(Boolean).map(t => ({ ...t }));
}

/** Add songs that aren't already in the list (by URI or title). Returns { list, added, skipped }. */
export function addMissingSongs(list, songs, keyOf) {
  const key = keyOf || (t => t.uri || normalizeTitle(t.name) + "::" + normalizeTitle(t.artist));
  const have = new Set(list.map(key));
  const out = list.slice();
  let added = 0;
  let skipped = 0;
  for (const s of songs) {
    const k = key(s);
    if (have.has(k)) { skipped++; continue; }
    have.add(k);
    out.push({ ...s });
    added++;
  }
  return { list: out, added, skipped };
}
