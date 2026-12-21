/**
 * Pure helpers for the two-column Playlist Creator preview:
 * title-based song groups, hiding versions, mixing, shuffling, streaming repeats,
 * and shareable tracklist links.
 */

export function creatorKey(t) {
  return (t && (t.uri || (t.name + "::" + t.artist))) || "";
}

// "Remixes ver." is the main WHO recording on the WHO (Remixes) album, not a remix, so it is not a version.
const VERSION_RE = /\bremix\b(?!es\b)|\binstrumental\b|\bsped up\b/i;

/** Remixes, instrumentals and sped-up versions, judged by the song title. */
export function isVersionTitle(name) {
  return VERSION_RE.test(String(name || ""));
}

/**
 * Groups offered in Jimin's Songs. The tracked list stores only titles and Spotify IDs,
 * so every group is based on the song title.
 */
export const JIMIN_GROUPS = [
  { id: "who", label: "WHO songs", test: n => /^WHO\b/.test(n) },
  { id: "who-remixes", label: "WHO remixes", test: n => /^WHO\b/.test(n) && /\bremix\b/i.test(n) },
  { id: "like-crazy", label: "Like Crazy songs", test: n => /^Like Crazy\b/.test(n) },
  { id: "angel", label: "Angel songs", test: n => /^Angel\b/.test(n) },
  { id: "remixes", label: "All remixes", test: n => /\bremix\b/i.test(n) },
  { id: "instrumentals", label: "Instrumentals", test: n => /\binstrumental\b/i.test(n) },
  { id: "features", label: "Songs with featured artists", test: n => /\bfeat\./i.test(n) }
];

export function tracksInGroup(tracks, groupId) {
  const g = JIMIN_GROUPS.find(x => x.id === groupId);
  if (!g) return [];
  return tracks.filter(t => g.test(String(t.name || "")));
}

export function isJiminTrack(t, jiminIds) {
  if (!t) return false;
  if (t.fromJiminCatalog) return true;
  if (t.id && jiminIds && jiminIds.has(t.id)) return true;
  // Only the main (first) artist counts, so BTS songs with Jimin credited, like Filter, are other songs.
  const artists = Array.isArray(t.artists) && t.artists.length ? t.artists : String(t.artist || "").split(",");
  return String(artists[0] || "").trim().toLowerCase() === "jimin";
}

/** Fisher-Yates shuffle on a copy. rng returns [0, 1). */
export function shuffleTracks(tracks, rng = Math.random) {
  const out = tracks.map(t => ({ ...t }));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Mix: keep Jimin songs in their current order and place up to "between" other songs
 * after each Jimin song, in order. Other songs left over go at the end.
 */
export function mixJiminWithOthers(tracks, between, isJimin) {
  const n = Math.max(0, Math.floor(Number(between) || 0));
  const jimin = tracks.filter(t => isJimin(t));
  const others = tracks.filter(t => !isJimin(t));
  if (!jimin.length || !others.length) return tracks.map(t => ({ ...t }));
  const out = [];
  let cursor = 0;
  jimin.forEach(j => {
    out.push({ ...j });
    for (let k = 0; k < n && cursor < others.length; k++) out.push({ ...others[cursor++] });
  });
  while (cursor < others.length) out.push({ ...others[cursor++] });
  return out;
}

/**
 * Streaming repeats: make the chosen song appear exactly "copies" times, spread evenly
 * through the playlist. Extra copies already there are removed from the end; missing
 * copies are added. Every other song keeps its order, and other duplicates stay.
 */
export function spreadSongCopies(tracks, song, copies) {
  const want = Math.max(0, Math.min(500, Math.floor(Number(copies) || 0)));
  const key = creatorKey(song);
  const isSong = t => creatorKey(t) === key;
  let base = tracks.map(t => ({ ...t }));
  let drop = base.filter(isSong).length - want;
  for (let i = base.length - 1; i >= 0 && drop > 0; i--) {
    if (isSong(base[i])) { base.splice(i, 1); drop--; }
  }
  const others = base.filter(t => !isSong(t));
  const existing = base.filter(isSong);
  while (existing.length < want) existing.push({ ...song });
  if (!want) return others;
  if (!others.length) return existing;

  const total = others.length + want;
  const slots = new Set();
  for (let c = 0; c < want; c++) {
    let pos = Math.min(total - 1, Math.floor(((c + 0.5) * total) / want));
    while (slots.has(pos) && pos < total - 1) pos++;
    while (slots.has(pos) && pos > 0) pos--;
    slots.add(pos);
  }
  const out = [];
  let oi = 0, si = 0;
  for (let pos = 0; pos < total; pos++) {
    if (slots.has(pos) && si < existing.length) out.push(existing[si++]);
    else if (oi < others.length) out.push(others[oi++]);
    else if (si < existing.length) out.push(existing[si++]);
  }
  while (si < existing.length) out.push(existing[si++]);
  while (oi < others.length) out.push(others[oi++]);
  return out;
}

/** Move an item from one index to another (used by drag and by up/down buttons). */
export function moveItem(list, from, to) {
  const out = list.slice();
  if (from < 0 || from >= out.length) return out;
  const target = Math.max(0, Math.min(out.length - 1, to));
  const [item] = out.splice(from, 1);
  out.splice(target, 0, item);
  return out;
}

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Encode a tracklist (order and duplicates kept) for a link fragment. */
export const CREATOR_NOTE_MAX = 240;

/** Creator note trimmed and cut to the limit. */
export function cleanCreatorNote(note) {
  return String(note ?? "").trim().slice(0, CREATOR_NOTE_MAX);
}

/** Encode a tracklist (order and duplicates kept) for a link fragment. A creator note is added only when there is one. */
export function encodeTracklistLink(name, tracks, note = "") {
  const payload = {
    v: 1,
    n: String(name || ""),
    t: tracks.map(t => [t.uri || "", t.name || "", t.artist || "", t.album || "", Number(t.duration_ms || 0)])
  };
  const cleanNote = cleanCreatorNote(note);
  if (cleanNote) payload.c = cleanNote;
  return toBase64Url(JSON.stringify(payload));
}

export function decodeTracklistLink(code) {
  try {
    const data = JSON.parse(fromBase64Url(String(code || "")));
    if (!data || data.v !== 1 || !Array.isArray(data.t)) return null;
    const tracks = data.t.map((row, i) => {
      const [uri, name, artist, album, duration] = Array.isArray(row) ? row : [];
      const id = uri && String(uri).startsWith("spotify:track:") ? String(uri).slice("spotify:track:".length) : "";
      return {
        id, uri: uri || "", name: name || "Untitled Track", artist: artist || "Unknown Artist",
        artists: [artist || "Unknown Artist"], album: album || "", duration_ms: Number(duration || 0),
        is_playable: true, is_local: false, image: "", position: i
      };
    });
    return { name: String(data.n || ""), tracks, note: typeof data.c === "string" ? cleanCreatorNote(data.c) : "" };
  } catch {
    return null;
  }
}

/**
 * Starter templates: one-click playlists built only from the tracked Jimin list (by exact title).
 * WHO Focus Rotation puts WHO in every 4th spot, so 3 other songs sit between each copy of WHO.
 */
export const STARTER_TEMPLATES = [
  {
    id: "starter-who-rotation",
    name: "WHO Focus Rotation",
    description: "WHO in every 4th spot, with 3 other Jimin songs between each copy.",
    kind: "rotation",
    focus: "WHO",
    fillers: ["Like Crazy", "Set Me Free Pt.2", "Be Mine", "Closer Than This", "Face-off", "Promise",
      "Alone", "With you", "Like Crazy (English Version)", "Interlude : Showtime", "Christmas Love", "Interlude : Dive"],
    copies: 5
  },
  {
    id: "starter-muse",
    name: "MUSE Album Mix",
    description: "The songs from Jimin's MUSE album, in album order.",
    kind: "titles",
    titles: ["Rebirth (Intro)", "Interlude : Showtime", "Smeraldo Garden Marching Band (feat. Loco)",
      "Slow Dance (feat. Sofia Carson)", "Be Mine", "WHO", "Closer Than This"]
  },
  {
    id: "starter-essentials",
    name: "Jimin Solo Essentials",
    description: "A mix of Jimin's signature solo songs.",
    kind: "titles",
    titles: ["WHO", "Like Crazy", "Set Me Free Pt.2", "Smeraldo Garden Marching Band (feat. Loco)", "Promise",
      "Be Mine", "Face-off", "Closer Than This", "Alone", "With you", "Like Crazy (English Version)", "Christmas Love"]
  }
];

export function buildStarterTemplate(template, catalogTracks) {
  const byTitle = new Map((catalogTracks || []).map(t => [t.name, t]));
  const pick = title => byTitle.get(title);
  if (template.kind === "rotation") {
    const focus = pick(template.focus);
    const fillers = template.fillers.map(pick).filter(Boolean);
    if (!focus || !fillers.length) return [];
    const out = [];
    let f = 0;
    for (let c = 0; c < template.copies; c++) {
      out.push({ ...focus });
      for (let k = 0; k < 3 && f < fillers.length; k++) out.push({ ...fillers[f++] });
    }
    return out;
  }
  return (template.titles || []).map(pick).filter(Boolean).map(t => ({ ...t }));
}

/** Ready-made playlists built only from the tracked Jimin list (by exact title). */
export const CREATOR_TEMPLATES = [
  {
    id: "all-jimin",
    name: "All Jimin songs",
    description: "Every Jimin song JIMERICA tracks, including features and versions.",
    kind: "all"
  },
  {
    id: "jimin-main",
    name: "Jimin main songs",
    description: "Jimin songs without remixes, instrumentals or sped-up versions.",
    kind: "main"
  },
  {
    id: "who-focus",
    name: "WHO focus",
    description: "WHO repeated, with its remixes and instrumental in between.",
    kind: "titles",
    titles: ["WHO", "WHO - Rock Remix", "WHO", "WHO - Acoustic Remix", "WHO", "WHO - Shibuyakei Remix", "WHO", "WHO - Instrumental", "WHO", "WHO - Funky Remix", "WHO", "WHO - Beautiful Mind Remix"]
  },
  {
    id: "like-crazy",
    name: "Like Crazy songs",
    description: "Like Crazy and its versions.",
    kind: "group",
    group: "like-crazy"
  }
];

export function buildTemplateTracks(template, catalogTracks) {
  const byTitle = new Map(catalogTracks.map(t => [t.name, t]));
  if (template.kind === "all") return catalogTracks.map(t => ({ ...t }));
  if (template.kind === "main") return catalogTracks.filter(t => !isVersionTitle(t.name)).map(t => ({ ...t }));
  if (template.kind === "group") return tracksInGroup(catalogTracks, template.group).map(t => ({ ...t }));
  return (template.titles || []).map(title => byTitle.get(title)).filter(Boolean).map(t => ({ ...t }));
}
