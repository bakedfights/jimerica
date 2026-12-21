import { displayTrackTitle } from "./jimin-catalog.js?v=20261220-1905";
/**
 * Export & backup utilities for both connected Spotify playlists and offline tracklists.
 */

export function formatDuration(ms) {
  const totalSec = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function formatTotalDurationVerbose(ms) {
  const totalSec = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hours > 0) return `${hours} hr ${mins} min`;
  if (mins > 0) return `${mins} min ${secs} sec`;
  return `${secs} sec`;
}

export function createBackupPayload(playlist, tracks) {
  return {
    schema: "jimerica-playlist-studio-backup-v1",
    exportedAt: new Date().toISOString(),
    playlist: {
      id: playlist.id || null,
      name: playlist.name || "Untitled Playlist",
      description: playlist.description || "",
      public: Boolean(playlist.public),
      snapshot_id: playlist.snapshot_id || null,
      categories: playlist.categories || []
    },
    stats: {
      trackCount: tracks.length,
      totalDurationMs: tracks.reduce((sum, t) => sum + Number(t.duration_ms || 0), 0)
    },
    tracks: tracks.map((t, index) => ({
      position: index + 1,
      id: t.id || null,
      uri: t.uri || null,
      name: displayTrackTitle(t.name || "Unknown Track"),
      artists: Array.isArray(t.artists) ? t.artists : [t.artist || "Unknown Artist"],
      album: t.album || "",
      release_date: t.release_date || "",
      duration_ms: Number(t.duration_ms || 0),
      is_playable: t.is_playable !== false,
      is_local: Boolean(t.is_local),
      role: t.role || null
    }))
  };
}

export function parseBackupJson(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("That file is not valid JSON.");
  }
  if (!parsed || !parsed.playlist || !Array.isArray(parsed.tracks)) {
    throw new Error("Backup file is missing required playlist or tracks fields.");
  }
  return parsed;
}

export function exportAsText(playlistName, tracks) {
  const header = [
    `# JIMERICA Playlist Studio (jimerica.wiki/playlists)`,
    `Playlist: ${playlistName || "Untitled Playlist"}`,
    `Tracks: ${tracks.length} | Est. duration: ${formatTotalDurationVerbose(tracks.reduce((s, t) => s + Number(t.duration_ms || 0), 0))}`,
    ""
  ];
  const lines = tracks.map((t, i) => {
    const artist = Array.isArray(t.artists) ? t.artists.join(", ") : (t.artist || "Unknown Artist");
    const dur = t.duration_ms ? ` [${formatDuration(t.duration_ms)}]` : "";
    const tag = t.role === "focus" ? " ★" : "";
    return `${i + 1}. ${displayTrackTitle(t.name)} — ${artist}${dur}${tag}`;
  });
  return [...header, ...lines].join("\n");
}

export function exportAsSpotifyUris(tracks) {
  return tracks
    .map(t => t.uri)
    .filter(Boolean)
    .join("\n");
}

function csvCell(val) {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportAsCsv(tracks) {
  const headers = ["Position", "Title", "Artists", "Album", "Release Date", "Duration", "Spotify URI", "Role"];
  const rows = tracks.map((t, i) => [
    i + 1,
    displayTrackTitle(t.name || ""),
    Array.isArray(t.artists) ? t.artists.join("; ") : (t.artist || ""),
    t.album || "",
    t.release_date || "",
    formatDuration(t.duration_ms || 0),
    t.uri || "",
    t.role || ""
  ]);
  return [headers, ...rows].map(r => r.map(csvCell).join(",")).join("\n");
}

export function slugifyFilename(name, ext) {
  const base = String(name || "playlist")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "playlist";
  return `jimerica-playlist-studio-${base}.${ext}`;
}

export function triggerDownload(filename, content, mimeType = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
