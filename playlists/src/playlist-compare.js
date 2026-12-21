/**
 * Playlist compare tool for JIMERICA Playlist Studio (Playlist Organizer).
 * Pure comparison logic: overlap, only-in-A, only-in-B, copy counts.
 */

/** Same identity rules as the Organizer duplicate check: URI first, then normalized title + artist. */
export function compareKey(track) {
  if (!track) return "meta:::";
  if (track.uri) return "uri:" + track.uri;
  return "meta:" + (track.name || "").trim().toLowerCase() + "::" + (track.artist || "").trim().toLowerCase();
}

function countByKey(tracks) {
  const map = new Map();
  for (const t of tracks || []) {
    if (!t) continue;
    const key = compareKey(t);
    const entry = map.get(key);
    if (entry) entry.count++;
    else map.set(key, { key, track: t, count: 1 });
  }
  return map;
}

/**
 * Compare two playlists by unique songs.
 * Each group entry: { key, track, countA, countB }.
 * onlyA / onlyB hold one entry per unique song, so copying adds each missing song once.
 */
export function comparePlaylists(tracksA, tracksB) {
  const a = countByKey(tracksA);
  const b = countByKey(tracksB);
  const both = [];
  const onlyA = [];
  const onlyB = [];
  for (const [key, ea] of a) {
    const eb = b.get(key);
    if (eb) both.push({ key, track: ea.track, countA: ea.count, countB: eb.count });
    else onlyA.push({ key, track: ea.track, countA: ea.count, countB: 0 });
  }
  for (const [key, eb] of b) {
    if (!a.has(key)) onlyB.push({ key, track: eb.track, countA: 0, countB: eb.count });
  }
  return {
    both,
    onlyA,
    onlyB,
    bothCount: both.length,
    onlyACount: onlyA.length,
    onlyBCount: onlyB.length,
    totalA: (tracksA || []).length,
    totalB: (tracksB || []).length
  };
}

/** Whether the signed-in user can add songs to a playlist (owned or collaborative). */
export function canEditPlaylist(playlist, user, mode) {
  if (!playlist) return false;
  if (mode === "demo") return true;
  if (!user || !user.id) return false;
  if (playlist.collaborative) return true;
  return Boolean(playlist.owner && playlist.owner.id === user.id);
}

export function compareSummaryText(result) {
  return result.bothCount + " in both · " + result.onlyACount + " only in Playlist A · " + result.onlyBCount + " only in Playlist B";
}
