/**
 * Pure domain logic for JIMERICA Playlist Studio:
 * - Track Focus Playlist Builder (exact copy counts, grouped vs distributed, supporting tracks, never auto-dedupes)
 * - Playlist Organizer (sorting, duplicate review, unavailable track detection, reordering, merging)
 * - Playlist Creator (search query builder from artists, songs, albums, genres, moods, descriptions)
 */

import { trackDisplayTitle } from "./jimin-catalog.js?v=20261221-0821";

export function normalizeTrack(raw, index = 0) {
  if (!raw) {
    return {
      id: null,
      uri: null,
      name: "Unavailable / Removed Track",
      artists: ["Unknown Artist"],
      artist: "Unknown Artist",
      album: "",
      release_date: "",
      duration_ms: 0,
      added_at: "",
      is_playable: false,
      is_local: false,
      unavailableReason: "Track metadata is missing from Spotify",
      image: "",
      position: index
    };
  }
  const item = raw.item || raw.track || raw;
  if (!item || typeof item !== "object") {
    return normalizeTrack(null, index);
  }
  const artists = Array.isArray(item.artists)
    ? item.artists.map(a => (typeof a === "string" ? a : a?.name || "Unknown Artist"))
    : [item.artist || "Unknown Artist"];
  const albumName = typeof item.album === "string" ? item.album : (item.album?.name || "");
  const releaseDate = item.release_date || item.album?.release_date || "";
  const image = item.image || item.album?.images?.[item.album.images.length - 1]?.url || item.album?.images?.[0]?.url || "";
  const isLocal = Boolean(item.is_local || raw.is_local || (item.uri && String(item.uri).startsWith("spotify:local:")));
  const restrictionReason = item.restrictions?.reason || null;
  const explicitlyUnplayable = item.is_playable === false;
  const noMarkets = Array.isArray(item.available_markets) && item.available_markets.length === 0 && !isLocal;

  let unavailableReason = null;
  if (explicitlyUnplayable) unavailableReason = restrictionReason ? `Unplayable (${restrictionReason})` : "Marked unplayable in your region";
  else if (restrictionReason) unavailableReason = `Restricted (${restrictionReason})`;
  else if (isLocal) unavailableReason = "Local file (not synced to Spotify catalog)";
  else if (noMarkets) unavailableReason = "Unavailable in all Spotify markets";
  else if (!item.uri) unavailableReason = "Missing Spotify URI";

  return {
    id: item.id || null,
    uri: item.uri || null,
    name: trackDisplayTitle({ id: item.id, uri: item.uri, name: item.name || "Untitled Track" }),
    artists,
    artist: artists.join(", "),
    album: albumName,
    release_date: releaseDate,
    duration_ms: Number(item.duration_ms || 0),
    added_at: raw.added_at || item.added_at || "",
    is_playable: !unavailableReason,
    is_local: isLocal,
    unavailableReason,
    image,
    role: item.role || raw.role || null,
    position: index
  };
}

export function sortTracks(tracks, field = "title", direction = "asc") {
  const factor = direction === "desc" ? -1 : 1;
  return [...tracks].sort((a, b) => {
    let cmp = 0;
    switch (field) {
      case "title":
        cmp = (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" });
        break;
      case "artist":
        cmp = (a.artist || "").localeCompare(b.artist || "", undefined, { sensitivity: "base" });
        break;
      case "album":
        cmp = (a.album || "").localeCompare(b.album || "", undefined, { sensitivity: "base" });
        break;
      case "release_date":
        cmp = (a.release_date || "").localeCompare(b.release_date || "");
        break;
      case "duration_ms":
        cmp = Number(a.duration_ms || 0) - Number(b.duration_ms || 0);
        break;
      case "added_at":
        cmp = (a.added_at || "").localeCompare(b.added_at || "");
        break;
      default:
        cmp = 0;
    }
    if (cmp !== 0) return cmp * factor;
    return (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" });
  });
}

export function detectDuplicates(tracks) {
  const groups = new Map();
  tracks.forEach((track, index) => {
    const key = track.uri
      ? `uri:${track.uri}`
      : `meta:${(track.name || "").trim().toLowerCase()}::${(track.artist || "").trim().toLowerCase()}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        track,
        occurrences: []
      });
    }
    groups.get(key).occurrences.push({ index, track });
  });

  const duplicateGroups = [];
  let extraCount = 0;
  for (const group of groups.values()) {
    if (group.occurrences.length > 1) {
      duplicateGroups.push(group);
      extraCount += group.occurrences.length - 1;
    }
  }
  return {
    groups: duplicateGroups,
    duplicateGroupCount: duplicateGroups.length,
    extraCopiesCount: extraCount
  };
}

export function removeTrackIndices(tracks, indicesToRemove) {
  const drop = new Set(indicesToRemove);
  return tracks.filter((_, idx) => !drop.has(idx));
}

export function detectUnavailableTracks(tracks) {
  const found = [];
  tracks.forEach((track, index) => {
    if (!track.is_playable || track.unavailableReason) {
      found.push({
        index,
        track,
        reason: track.unavailableReason || "Unavailable"
      });
    }
  });
  return found;
}

export function moveTrackInList(tracks, fromIndex, toIndex) {
  if (fromIndex < 0 || fromIndex >= tracks.length) return [...tracks];
  const clamped = Math.max(0, Math.min(tracks.length - 1, toIndex));
  if (fromIndex === clamped) return [...tracks];
  const copy = [...tracks];
  const [item] = copy.splice(fromIndex, 1);
  copy.splice(clamped, 0, item);
  return copy;
}

export function mergeTrackLists(trackLists, { deduplicate = false } = {}) {
  const combined = [];
  const seen = new Set();
  for (const list of trackLists) {
    for (const track of list) {
      const key = track.uri || `${track.name}::${track.artist}`.toLowerCase();
      if (deduplicate && seen.has(key)) continue;
      seen.add(key);
      combined.push(track);
    }
  }
  return {
    tracks: combined,
    totalTracks: combined.length,
    totalDurationMs: combined.reduce((s, t) => s + Number(t.duration_ms || 0), 0)
  };
}

/**
 * Track Focus Playlist Builder.
 *
 * @param {Object} config
 * @param {Array<{track: Object, copies: number}>} config.focusItems - One or more focus tracks with exact copy counts (>= 1)
 * @param {Array<Object>} config.supportingTracks - Optional supporting tracks placed between focus tracks
 * @param {"grouped"|"distributed"} config.placement - Group repeated copies or distribute them evenly
 * @param {number} config.supportingBetween - Number of supporting tracks between focus tracks in distributed mode (0 = none, 1..5)
 * @param {boolean} config.cycleSupporting - Whether to cycle through supporting tracks to fill every gap between focus tracks
 */
export function buildTrackFocusPlaylist({
  focusItems = [],
  supportingTracks = [],
  placement = "distributed",
  supportingBetween = 2,
  cycleSupporting = true
}) {
  const validFocus = focusItems
    .map(item => ({
      track: item.track,
      copies: Math.max(1, Math.min(200, Math.floor(Number(item.copies || 1))))
    }))
    .filter(item => item.track);

  if (validFocus.length === 0) {
    return {
      tracks: [],
      totalTracks: 0,
      focusCopiesTotal: 0,
      supportingCount: 0,
      totalDurationMs: 0,
      focusBreakdown: []
    };
  }

  const gapCount = Math.max(0, Math.min(10, Math.floor(Number(supportingBetween ?? 2))));
  const result = [];
  let supportCursor = 0;

  const takeSupporting = (count) => {
    if (!supportingTracks.length || count <= 0) return [];
    const picked = [];
    for (let i = 0; i < count; i++) {
      if (!cycleSupporting && supportCursor >= supportingTracks.length) break;
      const src = supportingTracks[supportCursor % supportingTracks.length];
      picked.push({ ...src, role: "supporting" });
      supportCursor++;
    }
    return picked;
  };

  if (placement === "grouped") {
    // Group repeated copies of each focus song together, placing supporting tracks between focus groups (and after if any remain)
    validFocus.forEach((item, groupIdx) => {
      for (let c = 0; c < item.copies; c++) {
        result.push({ ...item.track, role: "focus" });
      }
      if (supportingTracks.length > 0 && gapCount > 0) {
        const isLastGroup = groupIdx === validFocus.length - 1;
        if (!isLastGroup || validFocus.length === 1) {
          result.push(...takeSupporting(gapCount));
        }
      }
    });
    // If not cycling and there are leftover supporting tracks, append them at the end
    if (!cycleSupporting && supportCursor < supportingTracks.length && gapCount > 0) {
      while (supportCursor < supportingTracks.length) {
        result.push({ ...supportingTracks[supportCursor++], role: "supporting" });
      }
    }
  } else {
    // Distributed mode: interleave focus songs evenly across the sequence so repeated copies are spaced apart
    const focusSlots = [];
    const remaining = validFocus.map(f => ({ track: f.track, left: f.copies }));
    const totalFocus = remaining.reduce((s, r) => s + r.left, 0);

    // Weighted round-robin so multiple focus songs spread evenly
    const counts = remaining.map(() => 0);
    for (let step = 0; step < totalFocus; step++) {
      let bestIdx = -1;
      let bestRatio = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        if (remaining[i].left <= 0) continue;
        const targetRatio = counts[i] / validFocus[i].copies;
        if (targetRatio < bestRatio) {
          bestRatio = targetRatio;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        focusSlots.push({ ...remaining[bestIdx].track, role: "focus" });
        remaining[bestIdx].left--;
        counts[bestIdx]++;
      }
    }

    focusSlots.forEach((focusTrack, idx) => {
      result.push(focusTrack);
      const isLast = idx === focusSlots.length - 1;
      if (!isLast && supportingTracks.length > 0 && gapCount > 0) {
        result.push(...takeSupporting(gapCount));
      }
    });
  }

  const focusCopiesTotal = result.filter(t => t.role === "focus").length;
  const supportingCount = result.filter(t => t.role === "supporting").length;
  const totalDurationMs = result.reduce((sum, t) => sum + Number(t.duration_ms || 0), 0);

  return {
    tracks: result,
    totalTracks: result.length,
    focusCopiesTotal,
    supportingCount,
    totalDurationMs,
    focusBreakdown: validFocus.map(f => ({
      name: f.track.name,
      artist: f.track.artist || (Array.isArray(f.track.artists) ? f.track.artists.join(", ") : ""),
      copies: f.copies
    }))
  };
}

const MOOD_KEYWORDS = {
  chill: ["chill", "acoustic", "mellow"],
  focus: ["focus", "instrumental", "calm"],
  upbeat: ["upbeat", "dance", "pop"],
  late_night: ["late night", "r&b", "slow"],
  workout: ["workout", "energetic", "remix"],
  emotional: ["ballad", "emotional", "piano"]
};

export function buildCreatorSearchQueries({ artist = "", song = "", album = "", genre = "", mood = "", description = "" }) {
  const queries = [];
  const clean = s => String(s || "").trim();

  if (clean(song) || clean(artist) || clean(album)) {
    const parts = [];
    if (clean(song)) parts.push(clean(song));
    if (clean(artist)) parts.push(`artist:${clean(artist)}`);
    if (clean(album)) parts.push(`album:${clean(album)}`);
    queries.push(parts.join(" "));
  }
  if (clean(genre)) {
    queries.push(clean(artist) ? `artist:${clean(artist)} ${clean(genre)}` : `genre:${clean(genre)}`);
  }
  if (clean(mood) && MOOD_KEYWORDS[mood]) {
    const kw = MOOD_KEYWORDS[mood][0];
    queries.push(clean(artist) ? `${clean(artist)} ${kw}` : kw);
  }
  if (clean(description)) {
    // Extract meaningful terms from natural-language description
    const stop = new Set(["a", "an", "the", "for", "with", "and", "or", "of", "to", "in", "on", "playlist", "songs", "tracks", "music", "vibe", "vibes", "my"]);
    const words = clean(description)
      .replace(/[^a-zA-Z0-9\s'-]/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 2 && !stop.has(w.toLowerCase()))
      .slice(0, 5);
    if (words.length > 0) queries.push(words.join(" "));
  }

  return [...new Set(queries.filter(Boolean))];
}

/**
 * Move the item at fromIdx to toIdx (the index it ends up at after the move).
 * Returns a new array. Invalid indices (out of range, not whole numbers) or fromIdx === toIdx
 * return an unchanged copy, so callers can use it safely at list edges.
 */
export function moveTrackAt(list, fromIdx, toIdx) {
  const copy = Array.isArray(list) ? [...list] : [];
  const from = Number(fromIdx);
  const to = Number(toIdx);
  if (!Number.isInteger(from) || !Number.isInteger(to)) return copy;
  if (from < 0 || from >= copy.length || to < 0 || to >= copy.length) return copy;
  if (from === to) return copy;
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

/** Recount a Track Focus preview after the user rearranged it, keeping the same songs and copies. */
export function summarizeFocusTracks(tracks, base = {}) {
  const list = Array.isArray(tracks) ? tracks : [];
  const focusCopiesTotal = list.filter(t => t && t.role === "focus").length;
  return {
    ...base,
    tracks: list,
    totalTracks: list.length,
    focusCopiesTotal,
    supportingCount: list.length - focusCopiesTotal,
    totalDurationMs: list.reduce((sum, t) => sum + Number((t && t.duration_ms) || 0), 0)
  };
}

/**
 * Tracks a custom-ordered Track Focus preview hands to Save to Spotify, exports and
 * "Send to Playlist Creator": the preview order exactly, duplicates kept.
 */
export function focusPreviewTracks(preview) {
  return preview && Array.isArray(preview.tracks) ? preview.tracks.map(t => ({ ...t })) : [];
}

/** Spotify URIs for Save to Spotify, in preview order, duplicates kept, entries without a URI skipped. */
export function focusPreviewUris(preview) {
  return focusPreviewTracks(preview).map(t => t.uri).filter(Boolean);
}
