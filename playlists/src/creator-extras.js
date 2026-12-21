/**
 * Pure helpers for the Playlist Creator extras:
 * target length, importing an existing playlist, finding repeated songs,
 * and Spotify embed previews (one song at a time).
 */

import { creatorKey } from "./creator-tools.js?v=20261221-0815";

/** Used only when a song's length is unknown, so a time target can still be estimated. */
export const FALLBACK_DURATION_MS = 195000;
export const MAX_FILL_SONGS = 1000;

export function trackDurationMs(t) {
  const d = Number(t && t.duration_ms);
  return d > 0 ? d : FALLBACK_DURATION_MS;
}

export function totalDurationMs(tracks) {
  return (tracks || []).reduce((s, t) => s + trackDurationMs(t), 0);
}

export function hasUnknownDurations(tracks) {
  return (tracks || []).some(t => !(Number(t && t.duration_ms) > 0));
}

/**
 * Target from the creator controls.
 * preset: "30m" | "60m" | "50s" | "custom"; customKind: "minutes" | "songs".
 * Returns { kind: "time", ms } or { kind: "count", count } or null when invalid.
 */
export function parseTarget(preset, customValue, customKind) {
  if (preset === "30m") return { kind: "time", ms: 30 * 60000 };
  if (preset === "60m") return { kind: "time", ms: 60 * 60000 };
  if (preset === "50s") return { kind: "count", count: 50 };
  const n = Number(customValue);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (customKind === "songs") {
    const count = Math.floor(n);
    return count >= 1 && count <= MAX_FILL_SONGS ? { kind: "count", count } : null;
  }
  return n <= 24 * 60 ? { kind: "time", ms: Math.round(n * 60000) } : null;
}

export function targetLabel(target) {
  if (!target) return "";
  if (target.kind === "count") return target.count + (target.count === 1 ? " song" : " songs");
  const mins = Math.round(target.ms / 60000);
  if (mins % 60 === 0 && mins >= 60) return (mins / 60) + (mins === 60 ? " hour" : " hours");
  return mins + " min";
}

function meetsTarget(list, target) {
  if (target.kind === "count") return list.length >= target.count;
  return totalDurationMs(list) >= target.ms;
}

/**
 * Fill the playlist up to the target by adding songs from the pool, cycling through the pool
 * in order. Existing songs keep their order and are never removed. Songs already at or over
 * the target are left unchanged.
 * Returns { tracks, added, reached }.
 */
export function fillToTarget(playlist, pool, target) {
  const out = (playlist || []).map(t => ({ ...t }));
  const source = (pool && pool.length ? pool : playlist || []).map(t => ({ ...t }));
  if (!target || !source.length) return { tracks: out, added: 0, reached: target ? meetsTarget(out, target) : false };
  let added = 0;
  let i = 0;
  while (!meetsTarget(out, target) && out.length < MAX_FILL_SONGS) {
    out.push({ ...source[i % source.length] });
    i++;
    added++;
  }
  return { tracks: out, added, reached: meetsTarget(out, target) };
}

/**
 * Trim the end of the playlist so it fits the target: for a song count, keep the first N;
 * for a time, remove songs from the end until the total is at or under the target
 * (the first song is always kept). Returns { tracks, removed }.
 */
export function trimToTarget(playlist, target) {
  const out = (playlist || []).map(t => ({ ...t }));
  const before = out.length;
  if (!target) return { tracks: out, removed: 0 };
  if (target.kind === "count") {
    while (out.length > target.count) out.pop();
  } else {
    while (out.length > 1 && totalDurationMs(out) > target.ms) out.pop();
  }
  return { tracks: out, removed: before - out.length };
}

export function targetStatus(playlist, target) {
  const list = playlist || [];
  if (!target) return "none";
  if (target.kind === "count") {
    if (list.length === target.count) return "met";
    return list.length < target.count ? "under" : "over";
  }
  const total = totalDurationMs(list);
  if (!list.length) return "under";
  if (total < target.ms) return "under";
  // Over only when removing the last song would still leave it at or over the target.
  const withoutLast = totalDurationMs(list.slice(0, -1));
  return list.length > 1 && withoutLast >= target.ms ? "over" : "met";
}

/**
 * Songs that appear more than once, in order of first appearance.
 * Each entry: { key, track, count, positions } with 1-based positions.
 */
export function findRepeatedSongs(tracks) {
  const groups = new Map();
  (tracks || []).forEach((t, i) => {
    const key = creatorKey(t);
    if (!groups.has(key)) groups.set(key, { key, track: t, count: 0, positions: [] });
    const g = groups.get(key);
    g.count++;
    g.positions.push(i + 1);
  });
  return [...groups.values()].filter(g => g.count > 1);
}

/** Keep the first copy of one repeated song and remove its later copies. Order of the rest stays. */
export function removeExtraCopies(tracks, key) {
  let seen = false;
  const out = [];
  for (const t of tracks || []) {
    if (creatorKey(t) === key) {
      if (seen) continue;
      seen = true;
    }
    out.push({ ...t });
  }
  return out;
}

/** Keep the first copy of every song. */
export function removeAllExtraCopies(tracks) {
  const seen = new Set();
  const out = [];
  for (const t of tracks || []) {
    const key = creatorKey(t);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...t });
  }
  return out;
}

/**
 * Imported playlist tracks for the creator: order and duplicates kept, unavailable
 * entries without any Spotify link or title dropped.
 */
export function prepareImportedTracks(tracks) {
  return (tracks || [])
    .filter(t => t && (t.uri || t.name))
    .map(t => ({ ...t }));
}

/** URIs to write when replacing a playlist: order and duplicates kept, entries without a Spotify link skipped. */
export function replaceUris(tracks) {
  return (tracks || []).map(t => t && t.uri).filter(u => u && String(u).startsWith("spotify:track:"));
}

const SPOTIFY_ID_RE = /^[A-Za-z0-9]{22}$/;

/** Spotify track ID from a track, or "" for typed-in songs, local files and unavailable entries. */
export function spotifyTrackId(t) {
  if (!t || t.is_local) return "";
  const uri = String(t.uri || "");
  if (uri.startsWith("spotify:local:")) return "";
  const m = /^spotify:track:([A-Za-z0-9]{22})$/.exec(uri);
  if (m) return m[1];
  const id = String(t.id || "");
  return SPOTIFY_ID_RE.test(id) && (!uri || uri.startsWith("spotify:track:")) ? id : "";
}

/** Spotify's official embed player URL for one track, or "" when there is no Spotify ID. */
export function spotifyEmbedUrl(t) {
  const id = spotifyTrackId(t);
  return id ? "https://open.spotify.com/embed/track/" + id : "";
}
