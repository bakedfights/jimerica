/**
 * Batch 4 helpers for Playlist Studio: Quick build, version rotator for remixes,
 * suggested names and descriptions, several versions at once, and split into parts.
 * Pure functions, no DOM.
 */

import { trackDisplayTitle } from "./jimin-catalog.js";
import { creatorKey, isJiminTrack, shuffleTracks } from "./creator-tools.js?v=20261221-0821";
import { isLocked } from "./batch3-tools.js?v=20261221-0821";

const title = (t) => trackDisplayTitle(t || {});
const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();
const keyOf = (t) => creatorKey(t) || ("title:" + norm(title(t)));
const durOf = (t) => Number((t && t.duration_ms) || 0);

function copyTrack(t) {
  return { ...t };
}

/* ---------------- Version families ---------------- */

/**
 * Songs that are versions of the same song. Keyed by the 37-song JIMERICA list titles.
 * The 3 extra WHO releases (WANDER, WONDER, Remixes ver.) are the main WHO recording.
 */
export const VERSION_FAMILIES = [
  {
    id: "who",
    label: "WHO",
    titles: ["WHO", "WHO (WANDER ver.)", "WHO (WONDER ver.)", "WHO (Remixes ver.)", "WHO - Rock Remix", "WHO - Acoustic Remix",
      "WHO - Shibuyakei Remix", "WHO - Instrumental", "WHO - Funky Remix", "WHO - Beautiful Mind Remix"]
  },
  {
    id: "like-crazy",
    label: "Like Crazy",
    titles: ["Like Crazy", "Like Crazy (English Version)", "Like Crazy (Deep House Remix)", "Like Crazy (UK Garage Remix)", "Like Crazy (Instrumental)"]
  },
  {
    id: "with-you",
    label: "With you",
    titles: ["With you", "With you - Instrumental"]
  },
  {
    id: "angel-pt-1",
    label: "Angel Pt. 1",
    titles: [
      "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
      "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
      "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up"
    ]
  },
  {
    id: "angel-pt-2",
    label: "Angel Pt. 2",
    titles: [
      "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
      "Angel Pt. 2 - Acoustic Version",
      "Angel Pt. 2 - Sped Up"
    ]
  }
];

const FAMILY_BY_TITLE = new Map();
for (const fam of VERSION_FAMILIES) for (const t of fam.titles) FAMILY_BY_TITLE.set(norm(t), fam);

/** The version family a song belongs to, or null. */
export function versionFamilyOf(track) {
  if (!track) return null;
  return FAMILY_BY_TITLE.get(norm(title(track))) || null;
}

/** Versions of a song's family, taken from the catalog, in catalog order. */
export function familyVersions(track, catalog) {
  const fam = versionFamilyOf(track);
  if (!fam) return [];
  const want = new Set(fam.titles.map(norm));
  const seen = new Set();
  const out = [];
  for (const t of catalog || []) {
    const n = norm(title(t));
    if (!want.has(n) || seen.has(n)) continue;
    seen.add(n);
    out.push(copyTrack(t));
  }
  return out;
}

/**
 * Cycle focus slots of each family across the chosen versions.
 * settings: { [familyId]: { enabled: boolean, keys: string[] } } where keys are creatorKey values.
 * Only tracks counted as focus slots are changed (isFocusSlot). Locked tracks stay as they are.
 * Returns a new array.
 */
export function rotateFocusVersions(tracks, settings, catalog, isFocusSlot = (t) => t && t.role === "focus") {
  const list = (tracks || []).map(copyTrack);
  if (!settings) return list;
  const counters = new Map();
  return list.map((t) => {
    if (!isFocusSlot(t) || isLocked(t)) return t;
    const fam = versionFamilyOf(t);
    if (!fam) return t;
    const cfg = settings[fam.id];
    if (!cfg || !cfg.enabled) return t;
    const versions = familyVersions(t, catalog).filter(v => (cfg.keys || []).includes(keyOf(v)));
    if (versions.length < 2) return t;
    const i = counters.get(fam.id) || 0;
    counters.set(fam.id, i + 1);
    const v = versions[i % versions.length];
    const next = { ...t, ...pickVersionFields(v) };
    if (t.role) next.role = t.role;
    if (t.locked) next.locked = t.locked;
    return next;
  });
}

function pickVersionFields(v) {
  return {
    id: v.id || null,
    uri: v.uri || null,
    name: title(v),
    artists: Array.isArray(v.artists) ? [...v.artists] : v.artists,
    artist: v.artist,
    album: v.album || "",
    release_date: v.release_date || "",
    duration_ms: durOf(v),
    image: v.image || "",
    is_playable: v.is_playable !== false
  };
}

/** How many times each version shows up in the focus slots, for the rotator note. */
export function rotationCounts(tracks, isFocusSlot = (t) => t && t.role === "focus") {
  const counts = new Map();
  for (const t of tracks || []) {
    if (!isFocusSlot(t)) continue;
    const n = title(t);
    counts.set(n, (counts.get(n) || 0) + 1);
  }
  return [...counts.entries()].map(([name, count]) => ({ name, count }));
}

/* ---------------- Quick build ---------------- */

export const QUICK_BUILD_HOURS = [1, 2, 4, 8];
/** Streaming spacing: at least 3 songs between copies of the same song. */
export const QUICK_BUILD_GAP = 3;
const FALLBACK_MS = 200000;

const lenOf = (t) => (durOf(t) > 0 ? durOf(t) : FALLBACK_MS);

/**
 * Supporting songs for Quick build: favorites first, then recently used, then the songs
 * already picked as supporting songs, then safe defaults (other Jimin songs, main versions,
 * then demo songs by other artists). Anything on the Do-not-use list and the focus song
 * itself are left out. Returns { songs, skipped }.
 */
export function quickBuildSupportPool({ focusTrack, favorites = [], recent = [], current = [], catalog = [], demo = [], doNotUse = [], isBlocked = () => false }) {
  const focusKey = focusTrack ? keyOf(focusTrack) : "";
  const titleKey = (t) => "t:" + norm(title(t)) + "::" + norm(t && t.artist);
  const focusFam = versionFamilyOf(focusTrack);
  const seen = new Set();
  const songs = [];
  let skipped = 0;
  const skippedKeys = new Set();
  const add = (t, { jiminDefault = false } = {}) => {
    if (!t) return;
    const k = keyOf(t);
    if (!k || seen.has(k) || seen.has(titleKey(t)) || k === focusKey) return;
    seen.add(titleKey(t));
    if (isBlocked(t, doNotUse)) {
      if (!skippedKeys.has(k)) { skippedKeys.add(k); skipped++; }
      return;
    }
    if (jiminDefault) {
      // Defaults stay clear of other versions of the focus song and of remixes.
      const fam = versionFamilyOf(t);
      if (focusFam && fam && fam.id === focusFam.id) return;
      if (/\bremix\b(?!es\b)|\binstrumental\b|\bsped up\b/i.test(title(t))) return;
    }
    seen.add(k);
    const c = copyTrack(t);
    delete c.role;
    delete c.locked;
    songs.push(c);
  };
  favorites.forEach(t => add(t));
  recent.forEach(t => add(t));
  current.forEach(t => add(t));
  catalog.forEach(t => add(t, { jiminDefault: true }));
  demo.forEach(t => {
    if (isJiminTrack(t) || t.is_playable === false) return;
    const artists = Array.isArray(t.artists) ? t.artists.map(a => (typeof a === "string" ? a : a && a.name)) : [t.artist];
    // BTS songs with Jimin on them (Filter, Serendipity) aren't in the tracked list, so leave them out of defaults.
    if (artists.some(a => /^(jimin|지민|jimin of bts)$/i.test(String(a || "").trim()))) return;
    add(t);
  });
  return { songs, skipped };
}

/**
 * Work out the focus copy count and supporting songs for a target length.
 * Each focus copy is followed by QUICK_BUILD_GAP supporting songs (except the last copy).
 */
export function planQuickBuild({ focusTrack, hours = 1, pool = [] }) {
  const targetMs = Math.max(1, Number(hours) || 1) * 3600000;
  const focusMs = lenOf(focusTrack);
  const gap = pool.length ? QUICK_BUILD_GAP : 0;
  const avgSupport = pool.length ? pool.reduce((s, t) => s + lenOf(t), 0) / pool.length : 0;
  const perCopy = focusMs + gap * avgSupport;
  let copies = Math.max(1, Math.min(200, Math.round((targetMs + gap * avgSupport) / Math.max(1, perCopy))));
  const supportNeeded = Math.max(0, (copies - 1) * gap);
  // Use each supporting song once when there are enough, otherwise repeat them in order.
  const supportCount = pool.length ? Math.min(pool.length, Math.max(supportNeeded, Math.min(pool.length, 12))) : 0;
  const supporting = pool.slice(0, supportCount).map(copyTrack);
  return { copies, supporting, gap, targetMs };
}

/* ---------------- Suggested names and descriptions ---------------- */

const NAME_STYLES = [
  (c) => c.focus + " " + c.lengthLabel + " Streaming Mix",
  (c) => c.focus + " Focus Playlist" + (c.lengthLabel ? " (" + hoursWords(c.lengthLabel) + ")" : ""),
  (c) => (c.timeWord ? c.timeWord + " " : "") + (c.era ? c.era + " " : "") + c.focus + " Rotation",
  (c) => c.focus + " on Repeat" + (c.songs ? " (" + c.songs + (c.songs === 1 ? " song" : " songs") + ")" : ""),
  (c) => "Stream " + c.focus + " With Me" + (c.lengthLabel ? " (" + hoursWords(c.lengthLabel) + ")" : ""),
  (c) => (c.era ? c.era + " " : "Jimin ") + c.focus + " Loop"
];

const DESC_STYLES = [
  (c) => (c.copies > 1 ? c.focus + " comes back every few songs" : "A playlist of " + c.focus + " songs") + (c.lengthText ? ", about " + c.lengthText + " in all" : "") + ". Keep shuffle off so the order stays the same.",
  (c) => (c.lengthText ? "About " + c.lengthText + " of music" : "A playlist") + " built around " + c.focus + (c.support ? ", with " + c.support + " in between" : "") + ".",
  (c) => "Made for streaming " + c.focus + ". " + (c.copies ? c.copies + " plays of " + c.focus + " per loop" : "Play it on repeat") + (c.songs ? " across " + c.songs + (c.songs === 1 ? " song" : " songs") : "") + ".",
  (c) => (c.era ? c.era + " era picks with " : "Jimin picks with ") + c.focus + " spread through the playlist. Turn off shuffle and let it play.",
  (c) => c.focus + " plus songs to fill the gaps" + (c.lengthText ? ", roughly " + c.lengthText + " long" : "") + ". Loop it as many times as you like."
];

/** "2-Hour" -> "2 Hours", "1-Hour" -> "1 Hour", "45-Minute" -> "45 Minutes". */
function hoursWords(label) {
  const m = /^([\d.]+)-(Hour|Minute)$/.exec(String(label || ""));
  if (!m) return String(label || "").replace("-", " ");
  return m[1] + " " + m[2] + (m[1] === "1" ? "" : "s");
}

export function lengthLabelFromMs(ms) {
  const mins = Math.round(Number(ms || 0) / 60000);
  if (!mins) return "";
  if (mins < 50) return mins + "-Minute";
  const hours = mins / 60;
  const rounded = Math.round(hours * 2) / 2;
  if (Math.abs(hours - rounded) <= 0.2) return (Number.isInteger(rounded) ? rounded : rounded.toFixed(1)) + "-Hour";
  return Math.round(hours) + "-Hour";
}

function lengthTextFromMs(ms) {
  const mins = Math.round(Number(ms || 0) / 60000);
  if (!mins) return "";
  if (mins < 60) return mins + " minutes";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!m) return h + (h === 1 ? " hour" : " hours");
  return h + " hr " + m + " min";
}

export function eraOfTracks(tracks) {
  const albums = (tracks || []).map(t => String((t && t.album) || ""));
  const muse = albums.filter(a => /muse/i.test(a)).length;
  const face = albums.filter(a => /^face/i.test(a)).length;
  if (muse && muse >= face) return "MUSE";
  if (face) return "FACE";
  const names = (tracks || []).map(t => title(t));
  if (names.some(n => /^WHO\b/.test(n) || /^(Be Mine|Smeraldo|Slow Dance|Rebirth|Interlude : Showtime)/.test(n))) return "MUSE";
  if (names.some(n => /^(Like Crazy|Set Me Free|Face-off|Alone|Interlude : Dive)/.test(n))) return "FACE";
  return "";
}

function timeWord(hour) {
  if (hour === undefined || hour === null) return "";
  if (hour >= 22 || hour < 5) return "Late Night";
  if (hour < 11) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

/** Clean up generated text: WHO in caps, no comma right before "and", no emoji. */
export function tidySuggestion(s) {
  return String(s || "")
    .replace(/\bWho\b/g, "WHO")
    .replace(/,\s+and\b/g, " and")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Suggest a playlist name and description.
 * info: { focusNames: [], tracks: [], durationMs, copies, hour }
 * variant picks which wording to use, so "Try another" can cycle.
 */
export function suggestNameAndDescription(info = {}, variant = 0) {
  const tracks = info.tracks || [];
  const focusNames = (info.focusNames || []).map(n => trackDisplayTitle({ name: n })).filter(Boolean);
  const focus = focusNames.length === 0 ? "Jimin" : focusNames.length === 1 ? focusNames[0]
    : focusNames.length === 2 ? focusNames[0] + " and " + focusNames[1]
    : focusNames.slice(0, -1).join(", ") + " and " + focusNames[focusNames.length - 1];
  const durationMs = Number(info.durationMs || 0) || tracks.reduce((s, t) => s + durOf(t), 0);
  const c = {
    focus,
    lengthLabel: lengthLabelFromMs(durationMs),
    lengthText: lengthTextFromMs(durationMs),
    songs: tracks.length,
    copies: Number(info.copies || 0),
    era: eraOfTracks(tracks.length ? tracks : focusNames.map(n => ({ name: n }))),
    timeWord: timeWord(info.hour),
    support: info.supportLabel || "other songs"
  };
  const v = Math.max(0, Math.floor(Number(variant) || 0));
  const name = tidySuggestion(NAME_STYLES[v % NAME_STYLES.length](c));
  const description = tidySuggestion(DESC_STYLES[v % DESC_STYLES.length](c));
  return { name, description, variants: Math.max(NAME_STYLES.length, DESC_STYLES.length) };
}

export const SUGGESTION_VARIANTS = Math.max(NAME_STYLES.length, DESC_STYLES.length);

/* ---------------- Several versions at once ---------------- */

export function clampVersionCount(n) {
  return Math.max(2, Math.min(5, Math.floor(Number(n) || 2)));
}

function signature(list) {
  return list.map(t => keyOf(t) + (t.role ? ":" + t.role : "")).join("|");
}

/**
 * Build count (2 to 5) versions of a playlist. Songs that are fixed stay where they are:
 * focus songs (isFixed) and locked songs. The other songs are shuffled into the open spots.
 * Version 1 is the current order. Returns an array of track arrays, all different when possible.
 */
export function makeVersions(tracks, count, { isFixed = () => false, rng = Math.random } = {}) {
  const base = (tracks || []).map(copyTrack);
  const n = clampVersionCount(count);
  const fixed = base.map(t => Boolean(isFixed(t)) || isLocked(t));
  const openIdx = base.map((_, i) => i).filter(i => !fixed[i]);
  const movable = openIdx.map(i => base[i]);
  const out = [base];
  const seen = new Set([signature(base)]);
  if (movable.length < 2) return out;
  let guard = 0;
  while (out.length < n && guard < 400) {
    guard++;
    const shuffled = shuffleTracks(movable, rng);
    const next = base.map(copyTrack);
    openIdx.forEach((slot, j) => { next[slot] = copyTrack(shuffled[j]); });
    const sig = signature(next);
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(next);
  }
  return out;
}

/** "WHO Focus #1" style names for generated versions. */
export function versionName(baseName, focusName, index) {
  const base = String(baseName || "").trim();
  if (base) return base + " #" + (index + 1);
  const f = focusName ? trackDisplayTitle({ name: focusName }) : "Jimin";
  return f + " Focus #" + (index + 1);
}

/* ---------------- Split into parts ---------------- */

export const SPLIT_LENGTH_HOURS = [1, 2, 3];
export const SPLIT_SONG_LIMITS = [25, 50, 100];

function partStats(tracks, isJimin) {
  const list = tracks || [];
  const jimin = list.filter(t => isJimin(t)).length;
  return {
    tracks: list,
    count: list.length,
    durationMs: list.reduce((s, t) => s + durOf(t), 0),
    jiminCount: jimin,
    jiminPct: list.length ? Math.round((jimin / list.length) * 100) : 0,
    unknownDurations: list.some(t => !durOf(t))
  };
}

/**
 * Split a playlist into evenly balanced parts.
 * mode "length": target hours per part (parts = ceil(total / target)).
 * mode "songs": max songs per part (parts = ceil(count / max)).
 * Order is kept. Returns [] for an empty playlist.
 */
export function splitIntoParts(tracks, { mode = "length", hours = 1, maxSongs = 25 } = {}, isJimin = () => false) {
  const list = (tracks || []).map(copyTrack);
  if (!list.length) return [];
  let parts;
  if (mode === "songs") {
    const max = Math.max(1, Math.floor(Number(maxSongs) || 25));
    parts = Math.ceil(list.length / max);
  } else {
    const target = Math.max(1, Number(hours) || 1) * 3600000;
    const total = list.reduce((s, t) => s + lenOf(t), 0);
    parts = Math.max(1, Math.ceil(total / target - 1e-9));
    parts = Math.min(parts, list.length);
  }
  parts = Math.max(1, Math.min(parts, list.length));
  if (parts === 1) return [partStats(list, isJimin)];

  const out = [];
  if (mode === "songs") {
    const baseSize = Math.floor(list.length / parts);
    let extra = list.length % parts;
    let i = 0;
    for (let p = 0; p < parts; p++) {
      const size = baseSize + (extra > 0 ? 1 : 0);
      if (extra > 0) extra--;
      out.push(partStats(list.slice(i, i + size), isJimin));
      i += size;
    }
    return out;
  }
  // Length: aim for equal runtime per part, never leaving later parts empty.
  const total = list.reduce((s, t) => s + lenOf(t), 0);
  const goal = total / parts;
  let i = 0;
  let acc = 0;
  for (let p = 0; p < parts; p++) {
    const remainingParts = parts - p;
    if (remainingParts === 1) {
      out.push(partStats(list.slice(i), isJimin));
      break;
    }
    const start = i;
    const limit = list.length - (remainingParts - 1);
    while (i < limit) {
      const next = acc + lenOf(list[i]);
      // Stop before this song if adding it goes further past the goal than stopping here,
      // as long as the part already has a song.
      if (i > start && Math.abs(acc - goal) <= Math.abs(next - goal)) break;
      acc = next;
      i++;
      if (acc >= goal) break;
    }
    if (i === start) { acc += lenOf(list[i]); i++; }
    out.push(partStats(list.slice(start, i), isJimin));
    acc = 0;
  }
  return out;
}

export function partName(baseName, index) {
  const base = String(baseName || "").trim() || "Playlist";
  return base + " Part " + (index + 1);
}
