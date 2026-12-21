/**
 * Jimin songs in JIMERICA Playlist Studio: the 34 titles and verified Spotify track IDs from
 * ../spotify-tracks.js SPOTIFY_TRACKS on jimerica.wiki, plus the 3 other official Spotify
 * releases of the main WHO recording (MUSE (WANDER ver.), MUSE (WONDER ver.), WHO (Remixes)),
 * listed right after WHO. Spotify titles all 4 of them "Who", so each extra release carries
 * its own label here. Used so a Jimin search shows
 * every tracked song even though Spotify search returns at most 10 results per request.
 */

export const JIMIN_TRACKED_SONGS = [
  ["WHO", "7tI8dRuH2Yc6RuoTjxo4dU"],
  ["WHO (WANDER ver.)", "32lSgbCqRcIOyUSnfuUZEQ"],
  ["WHO (WONDER ver.)", "5wPnPIZS8wr4lPNLz4qvHK"],
  ["WHO (Remixes ver.)", "1yqdD2ScjkqvaNBUzPQ4vR"],
  ["Like Crazy", "3Ua0m0YmEjrMi9XErKcNiR"],
  ["Set Me Free Pt.2", "1fpj1CJPxY3YvN3AMAEYvt"],
  ["Be Mine", "3LWVXp636uLT356Rj08Jaz"],
  ["Like Crazy (English Version)", "0u8rZGtXJrLtiSe34FPjGG"],
  ["Closer Than This", "6qafqn8bBMy7t5c5WqpyRk"],
  ["With you", "2gzhQaCTeNgxpeB2TPllyY"],
  ["Smeraldo Garden Marching Band (feat. Loco)", "1agDCV4zQqaFwJQNsTgmL1"],
  ["VIBE (feat. Jimin of BTS)", "61AZsmFB3VoJdmraMk5ZSn"],
  ["Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)", "1FEGCMAqh9wzjVM7bPBORE"],
  ["Face-off", "3OdIiWnYRHPYtC313Z0Bwy"],
  ["Alone", "5Hfnps0jaWFpYg55WOPexG"],
  ["Promise", "2RUcwyW74Sv4VracHFrKdh"],
  ["Slow Dance (feat. Sofia Carson)", "3d2bsbugow8JiNvuaRupFH"],
  ["Rebirth (Intro)", "7gMfVc4zfNIxuMyMGglOHa"],
  ["Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)", "3gSobY1JXFJn6wh1ON35ni"],
  ["Interlude : Showtime", "45zLrK0668WQ5JFMyiYmCS"],
  ["Interlude : Dive", "2qg2jy3v50RwfV5FAqG3a2"],
  ["WHO - Rock Remix", "1MC8JLPV4fbvVBqvGSLoDf"],
  ["WHO - Acoustic Remix", "10I5rhhFoWZDIN3kEc6Dbo"],
  ["WHO - Shibuyakei Remix", "1ySWoGgrduSzvtJ3PUzO41"],
  ["WHO - Instrumental", "1Px44tw80Q4rcCl8FxDGOi"],
  ["WHO - Funky Remix", "7KZNgri6Jxw88FAfATw6i9"],
  ["WHO - Beautiful Mind Remix", "2isRbZIIU4PqPrECffn7QO"],
  ["Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version", "2rgCR1PPHPGJBppdBOqor0"],
  ["Christmas Love", "5oaQsszgxYAdABuXoWEOUe"],
  ["Like Crazy (Deep House Remix)", "6D90VTeGEWYX5AkAtjHZh1"],
  ["Like Crazy (UK Garage Remix)", "5tDxLjAnkojfnXnjOk6mvh"],
  ["Like Crazy (Instrumental)", "0cxhv3PpIkmREXqobuB0zG"],
  ["With you - Instrumental", "7M30L99pePlQ3wh8IxVUsD"],
  ["Angel Pt. 2 - Acoustic Version", "46rplB2GaD79JaBn94qfqi"],
  ["Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)", "2PMEMxJCxOz0RGT0mQXXZq"],
  ["Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up", "6USCIAcTHT2RMom8qXqMyk"],
  ["Angel Pt. 2 - Sped Up", "6aB2aRNg9gTj6XMQkW0yQk"]
];

/** Site style: Spotify writes "Who"; JIMERICA always writes "WHO". Only a leading word "Who" changes. */
export function displayTrackTitle(name) {
  return String(name ?? "").replace(/^Who\b/, "WHO");
}

export function isJiminName(value) {
  const v = String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
  return v === "jimin" || v === "지민" || v === "jimin of bts";
}

/**
 * Extra WHO releases whose Spotify title is just "Who". Keyed by Spotify track ID so a
 * playlist loaded from Spotify, a share link or search still shows the version label.
 */
export const WHO_VERSION_TITLES = new Map([
  ["32lSgbCqRcIOyUSnfuUZEQ", "WHO (WANDER ver.)"],
  ["5wPnPIZS8wr4lPNLz4qvHK", "WHO (WONDER ver.)"],
  ["1yqdD2ScjkqvaNBUzPQ4vR", "WHO (Remixes ver.)"]
]);

/**
 * Title to show for a track. The 3 extra WHO releases get their version label by Spotify ID;
 * every other song keeps its title with a leading "Who" written "WHO".
 */
export function trackDisplayTitle(track) {
  if (track) {
    const id = track.id || (String(track.uri || "").startsWith("spotify:track:") ? String(track.uri).slice(14) : "");
    const label = WHO_VERSION_TITLES.get(id);
    if (label) return label;
  }
  return displayTrackTitle(track ? track.name : "");
}

/** Track Focus search: "Jimin", "지민", or "artist:Jimin" (optionally quoted). */
export function isJiminSearchText(value) {
  const v = String(value || "").trim().replace(/^artist:\s*/i, "").replace(/^"(.*)"$/, "$1");
  return isJiminName(v);
}

function norm(s) {
  return displayTrackTitle(String(s || "")).toLowerCase().replace(/\s+/g, " ").trim();
}

/** Embedded catalog entries shaped like normalized Spotify tracks, with valid Spotify URIs. */
export function jiminCatalogTracks({ song = "", album = "" } = {}) {
  const songQ = norm(song);
  const albumQ = norm(album);
  return JIMIN_TRACKED_SONGS
    .map(([name, id], i) => ({
      id,
      uri: `spotify:track:${id}`,
      name,
      artists: ["Jimin"],
      artist: "Jimin",
      album: "",
      release_date: "",
      duration_ms: 0,
      added_at: "",
      is_playable: true,
      is_local: false,
      unavailableReason: null,
      image: "",
      position: i,
      fromJiminCatalog: true
    }))
    .filter(t => !songQ || norm(t.name).includes(songQ))
    ;
  // Album names aren't stored in the embedded list; filterJiminTracksByAlbum narrows by album
  // once Spotify details are loaded.
}

export function filterJiminTracksByAlbum(tracks, album) {
  const albumQ = norm(album);
  if (!albumQ) return tracks;
  return tracks.filter(t => !t.album || norm(t.album).includes(albumQ) || norm(t.name).includes(albumQ));
}

/**
 * Merge Spotify details into the embedded list. Songs whose details are missing keep their
 * embedded title and URI, so a failed lookup never hides a song.
 */
export function mergeJiminDetails(catalogTracks, detailsById) {
  return catalogTracks.map(t => {
    const d = detailsById && detailsById.get(t.id);
    if (!d) return t;
    // Titles always come from the tracked list, so placeholder or missing Spotify names never replace them.
    const merged = { ...d, name: t.name, uri: d.uri || t.uri, id: t.id, fromJiminCatalog: true };
    if (!merged.album) merged.album = t.album || "";
    if (!Number(merged.duration_ms)) merged.duration_ms = t.duration_ms || 0;
    if (!merged.image) merged.image = t.image || "";
    if (!merged.artist || merged.artist === "Unknown Artist") { merged.artist = t.artist; merged.artists = t.artists; }
    return merged;
  });
}

/** Append a page of search results, skipping tracks already shown. */
export function appendUniqueTracks(existing, incoming) {
  const seen = new Set(existing.map(t => t.uri || `${t.name}::${t.artist}`));
  const out = existing.slice();
  for (const t of incoming || []) {
    const key = t.uri || `${t.name}::${t.artist}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
  }
  return out;
}
