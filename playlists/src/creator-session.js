/**
 * Pure helpers for three Playlist Creator features:
 * streaming session calculator, Jimin vs. other artists breakdown, and song swap.
 */

import { creatorKey } from "./creator-tools.js?v=20261221-0821";
import { FALLBACK_DURATION_MS, hasUnknownDurations } from "./creator-extras.js?v=20261221-0821";

export const SESSION_PRESETS_HOURS = [1, 2, 4, 8];
export const MIN_SESSION_HOURS = 0.5;
export const MAX_SESSION_HOURS = 24;

const dur = t => {
  const d = Number(t && t.duration_ms);
  return d > 0 ? d : FALLBACK_DURATION_MS;
};

/** Session length in ms from a preset ("1", "2", "4", "8", "custom") and custom hours, or null when invalid. */
export function parseSessionHours(preset, customHours) {
  if (preset !== "custom") {
    const h = Number(preset);
    return SESSION_PRESETS_HOURS.includes(h) ? h * 3600000 : null;
  }
  const h = Number(customHours);
  if (customHours === "" || customHours === null || customHours === undefined) return null;
  if (!Number.isFinite(h) || h < MIN_SESSION_HOURS || h > MAX_SESSION_HOURS) return null;
  return Math.round(h * 3600000);
}

export function formatSessionLength(ms) {
  const totalMin = Math.round(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (!h) return m + " min";
  return h + " hr" + (m ? " " + m + " min" : "");
}

/**
 * Streaming session estimate for a playlist that repeats from the start.
 * A song in the final partial loop counts once its start is reached within the session.
 * isJimin(track) decides which songs are Jimin songs.
 * Returns { empty: true } for an empty playlist, otherwise:
 * { playlistMs, sessionMs, loops, fullLoops, remainderMs, estimated, playedInPartial,
 *   jiminSongs: [{ key, track, copies, full, partial, plays }] sorted by plays desc,
 *   totalJiminStreams, jiminCopies }
 */
export function streamingSession(tracks, sessionMs, isJimin) {
  const list = tracks || [];
  if (!list.length) return { empty: true };
  const total = list.reduce((s, t) => s + dur(t), 0);
  const session = Math.max(0, Number(sessionMs) || 0);
  const fullLoops = total > 0 ? Math.floor((session + 1e-6) / total) : 0;
  const remainderMs = Math.max(0, session - fullLoops * total);
  const partialIdx = new Set();
  let elapsed = 0;
  list.forEach((t, i) => {
    if (remainderMs > 0 && elapsed < remainderMs - 1e-6) partialIdx.add(i);
    elapsed += dur(t);
  });
  const groups = new Map();
  list.forEach((t, i) => {
    if (!isJimin(t)) return;
    const key = creatorKey(t);
    if (!groups.has(key)) groups.set(key, { key, track: t, copies: 0, partial: 0, order: i });
    const g = groups.get(key);
    g.copies++;
    if (partialIdx.has(i)) g.partial++;
  });
  const jiminSongs = [...groups.values()].map(g => {
    const full = g.copies * fullLoops;
    return { key: g.key, track: g.track, copies: g.copies, full, partial: g.partial, plays: full + g.partial, order: g.order };
  }).sort((a, b) => b.plays - a.plays || a.order - b.order);
  return {
    empty: false,
    playlistMs: total,
    sessionMs: session,
    loops: total > 0 ? session / total : 0,
    fullLoops,
    remainderMs,
    estimated: hasUnknownDurations(list),
    playedInPartial: partialIdx.size,
    jiminSongs,
    jiminCopies: jiminSongs.reduce((s, g) => s + g.copies, 0),
    totalJiminStreams: jiminSongs.reduce((s, g) => s + g.plays, 0)
  };
}

/** "3.2 loops (3 full loops + 12 min)" or "3 full loops" when it divides evenly. */
export function loopsLabel(r) {
  if (!r || r.empty) return "";
  const full = r.fullLoops + (r.fullLoops === 1 ? " full loop" : " full loops");
  if (r.remainderMs < 1000) return full;
  const dec = (Math.round(r.loops * 10) / 10).toFixed(1);
  return dec + " loops (" + full + " + " + formatSessionLength(r.remainderMs) + ")";
}

function roundMinutes(ms) {
  return Math.round(ms / 60000);
}

/**
 * Jimin vs. other artists split: counts, percentages and total minutes.
 * Percentages add up to 100. isJimin(track) decides which songs are Jimin songs.
 */
export function jiminBreakdown(tracks, isJimin) {
  const list = tracks || [];
  let jiminCount = 0, jiminMs = 0, otherCount = 0, otherMs = 0;
  for (const t of list) {
    if (isJimin(t)) { jiminCount++; jiminMs += dur(t); }
    else { otherCount++; otherMs += dur(t); }
  }
  const total = list.length;
  let jiminPct = total ? Math.round((jiminCount / total) * 100) : 0;
  if (total && jiminCount && !jiminPct) jiminPct = 1;
  if (total && otherCount && jiminPct === 100) jiminPct = 99;
  return {
    empty: !total,
    total,
    jiminCount,
    otherCount,
    jiminPct,
    otherPct: total ? 100 - jiminPct : 0,
    jiminMs,
    otherMs,
    estimated: hasUnknownDurations(list)
  };
}

function songsWord(n) { return n + (n === 1 ? " song" : " songs"); }
function minsWord(ms, about) { return (about ? "~" : "") + roundMinutes(ms) + " min"; }

/** Text for the breakdown bar, e.g. "Jimin: 12 songs (67%, 38 min) · Other artists: 6 songs (33%, 19 min)". */
export function breakdownLabel(b) {
  if (!b || b.empty) return "Add songs to see how much of your playlist is Jimin.";
  return "Jimin: " + songsWord(b.jiminCount) + " (" + b.jiminPct + "%, " + minsWord(b.jiminMs, b.estimated) + ")" +
    " · Other artists: " + songsWord(b.otherCount) + " (" + b.otherPct + "%, " + minsWord(b.otherMs, b.estimated) + ")";
}

/** Distinct songs in the playlist, in order of first appearance: [{ key, track, count }]. */
export function distinctSongs(tracks) {
  const map = new Map();
  for (const t of tracks || []) {
    const key = creatorKey(t);
    if (!map.has(key)) map.set(key, { key, track: t, count: 0 });
    map.get(key).count++;
  }
  return [...map.values()];
}

/**
 * Replace every copy of the song keyed sourceKey with a copy of target, keeping every position.
 * Returns { tracks, swapped }. swapped is 0 (and the list unchanged) when source equals target
 * or the source song is not in the playlist.
 */
export function swapSong(tracks, sourceKey, target) {
  const list = (tracks || []).map(t => ({ ...t }));
  if (!sourceKey || !target) return { tracks: list, swapped: 0 };
  const targetKey = creatorKey(target);
  if (!targetKey || targetKey === sourceKey) return { tracks: list, swapped: 0 };
  let swapped = 0;
  const out = list.map(t => {
    if (creatorKey(t) !== sourceKey) return t;
    swapped++;
    return { ...target };
  });
  return { tracks: out, swapped };
}
