/**
 * Spotify Web API Client (updated for Spotify's December 2026 Personal tier).
 *
 * Key Personal tier facts (Dec 2026):
 * - Create playlist: POST /me/playlists (POST /users/{id}/playlists was removed Feb 2026)
 * - Playlist items: GET/POST/PUT/DELETE /playlists/{id}/items (replaced /tracks Feb 2026)
 * - Search: GET /search has a maximum limit of 10 (reduced from 50 Feb 2026)
 * - Recommendations endpoint (/recommendations) and /artists/{id}/top-tracks are unavailable
 *   for new Personal apps; suggestions use honest search + artist-album track lookups.
 * - HTTP 429 may be a transient rate limit OR "reason": "QUOTA_EXCEEDED".
 */

import { isTokenExpired, loadTokens, refreshAccessToken } from "./auth.js?v=20261221-0821";
import { normalizeTrack } from "./studio-logic.js?v=20261221-0821";

export const SPOTIFY_API_BASE = "https://api.spotify.com/v1";
export const MAX_ITEMS_PER_REQUEST = 100;
export const MAX_SEARCH_LIMIT = 10;

export class SpotifyApiError extends Error {
  constructor(message, { status = 0, reason = null, retryAfter = null, endpoint = "" } = {}) {
    super(message);
    this.name = "SpotifyApiError";
    this.status = status;
    this.reason = reason;
    this.retryAfter = retryAfter;
    this.endpoint = endpoint;
  }
}

export function chunkArray(list, size = MAX_ITEMS_PER_REQUEST) {
  const chunks = [];
  for (let i = 0; i < list.length; i += size) {
    chunks.push(list.slice(i, i + size));
  }
  return chunks;
}

export function normalizePlaylistSummary(raw) {
  const itemsObj = raw.items || raw.tracks || {};
  return {
    id: raw.id,
    name: raw.name || "Untitled Playlist",
    description: raw.description || "",
    public: raw.public !== false,
    collaborative: Boolean(raw.collaborative),
    snapshot_id: raw.snapshot_id || null,
    owner: {
      id: raw.owner?.id || "",
      display_name: raw.owner?.display_name || raw.owner?.id || "Spotify User"
    },
    trackCount: Number(itemsObj.total ?? raw.trackCount ?? 0),
    image: raw.images?.[0]?.url || "",
    external_url: raw.external_urls?.spotify || "",
    uri: raw.uri || ""
  };
}

export class SpotifyApiClient {
  constructor({
    clientId,
    storage = globalThis.sessionStorage,
    fetchImpl = globalThis.fetch,
    sleepImpl = (ms) => new Promise(r => setTimeout(r, ms)),
    maxRateLimitRetries = 2,
    onProgress = null
  } = {}) {
    this.clientId = clientId;
    this.storage = storage;
    // Call fetch as a plain function. Calling it as this.fetchImpl(...) makes the
    // browser reject it with "Illegal invocation".
    this.fetchImpl = (...args) => fetchImpl(...args);
    this.sleepImpl = sleepImpl;
    this.maxRateLimitRetries = maxRateLimitRetries;
    this.onProgress = onProgress;
  }

  async getValidAccessToken() {
    let tokens = loadTokens(this.storage);
    if (!tokens) {
      throw new SpotifyApiError("Not connected to Spotify. Sign in first.", { status: 401 });
    }
    if (isTokenExpired(tokens)) {
      tokens = await refreshAccessToken({
        clientId: this.clientId || tokens.client_id,
        storage: this.storage,
        fetchImpl: this.fetchImpl
      });
    }
    return tokens.access_token;
  }

  async request(pathOrUrl, { method = "GET", body = undefined, retryCount = 0, didRefresh = false } = {}) {
    const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${SPOTIFY_API_BASE}${pathOrUrl}`;
    const accessToken = await this.getValidAccessToken();

    const headers = {
      Authorization: `Bearer ${accessToken}`
    };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    let response;
    try {
      response = await this.fetchImpl(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
    } catch (err) {
      throw new SpotifyApiError(`Network error reaching Spotify: ${err.message}`, { endpoint: pathOrUrl });
    }

    // Handle 401 Unauthorized by refreshing once
    if (response.status === 401 && !didRefresh) {
      await refreshAccessToken({
        clientId: this.clientId,
        storage: this.storage,
        fetchImpl: this.fetchImpl
      });
      return this.request(pathOrUrl, { method, body, retryCount, didRefresh: true });
    }

    // Handle 429 Rate Limit vs Quota Exceeded
    if (response.status === 429) {
      const retryAfterHeader = response.headers?.get?.("Retry-After");
      const retryAfterSec = Math.max(1, Number(retryAfterHeader || 2));
      const payload = await response.json().catch(() => ({}));
      const reason = payload?.error?.reason || null;

      if (reason === "QUOTA_EXCEEDED") {
        throw new SpotifyApiError(
          `Spotify Personal tier request quota exceeded. Wait about ${retryAfterSec}s before trying again.`,
          { status: 429, reason: "QUOTA_EXCEEDED", retryAfter: retryAfterSec, endpoint: pathOrUrl }
        );
      }

      if (retryCount < this.maxRateLimitRetries && retryAfterSec <= 10) {
        await this.sleepImpl(retryAfterSec * 1000);
        return this.request(pathOrUrl, { method, body, retryCount: retryCount + 1, didRefresh });
      }

      throw new SpotifyApiError(
        `Spotify rate limit reached. Retry after ${retryAfterSec} seconds.`,
        { status: 429, reason: "RATE_LIMITED", retryAfter: retryAfterSec, endpoint: pathOrUrl }
      );
    }

    if (response.status === 204) return null;

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text };
      }
    }

    if (!response.ok) {
      const msg = data?.error?.message || `Spotify API error (HTTP ${response.status})`;
      throw new SpotifyApiError(msg, {
        status: response.status,
        reason: data?.error?.reason || null,
        endpoint: pathOrUrl
      });
    }

    return data;
  }

  async getCurrentUser() {
    const data = await this.request("/me");
    return {
      id: data.id,
      display_name: data.display_name || data.id || "Spotify User",
      image: data.images?.[0]?.url || "",
      uri: data.uri || ""
    };
  }

  async getUserPlaylists({ maxPages = 10 } = {}) {
    const all = [];
    let url = "/me/playlists?limit=50&offset=0";
    let page = 0;
    while (url && page < maxPages) {
      const data = await this.request(url);
      const items = data?.items || [];
      for (const pl of items) {
        if (pl) all.push(normalizePlaylistSummary(pl));
      }
      url = data?.next || null;
      page++;
    }
    return all;
  }

  async getPlaylist(playlistId) {
    const data = await this.request(`/playlists/${encodeURIComponent(playlistId)}`);
    return normalizePlaylistSummary(data);
  }

  async getPlaylistTracks(playlistId, { maxPages = 20 } = {}) {
    const tracks = [];
    let url = `/playlists/${encodeURIComponent(playlistId)}/items?limit=100&offset=0`;
    let page = 0;
    while (url && page < maxPages) {
      const data = await this.request(url);
      const items = data?.items || [];
      for (const entry of items) {
        tracks.push(normalizeTrack(entry, tracks.length));
      }
      url = data?.next || null;
      page++;
    }
    return tracks;
  }

  async createPlaylist({ name, description = "", isPublic = false }) {
    const trimmed = String(name || "").trim();
    if (!trimmed) throw new Error("Playlist name is required.");
    const data = await this.request("/me/playlists", {
      method: "POST",
      body: {
        name: trimmed,
        description: String(description || "").trim(),
        public: Boolean(isPublic)
      }
    });
    if (!data || !data.id) {
      throw new SpotifyApiError("Spotify did not return a created playlist ID.");
    }
    return normalizePlaylistSummary(data);
  }

  /**
   * Upload a custom playlist cover. Spotify wants a base64 JPEG of at most 256 KB
   * sent as the raw request body with Content-Type: image/jpeg.
   */
  async uploadPlaylistCoverImage(playlistId, jpegBase64) {
    const base64 = String(jpegBase64 || "").replace(/^data:[^,]*,/, "").replace(/\s+/g, "");
    if (!base64) throw new SpotifyApiError("The cover image is empty.", { endpoint: "cover" });
    const path = "/playlists/" + encodeURIComponent(playlistId) + "/images";
    const send = async (token) => this.fetchImpl(SPOTIFY_API_BASE + path, {
      method: "PUT",
      headers: { Authorization: "Bearer " + token, "Content-Type": "image/jpeg" },
      body: base64
    });
    let response;
    try {
      response = await send(await this.getValidAccessToken());
    } catch (err) {
      throw new SpotifyApiError("Network error reaching Spotify: " + err.message, { endpoint: path });
    }
    if (response.status === 401) {
      await refreshAccessToken({ clientId: this.clientId, storage: this.storage, fetchImpl: this.fetchImpl });
      response = await send(await this.getValidAccessToken());
    }
    if (response.status === 202 || response.status === 200 || response.status === 204) return { uploaded: true };
    if (response.status === 403) {
      throw new SpotifyApiError("Spotify didn't allow the cover upload. Disconnect and connect Spotify again so it can ask for cover permission.", { status: 403, endpoint: path });
    }
    if (response.status === 413) {
      throw new SpotifyApiError("Spotify says the cover is too big. It has to be a JPG under 256 KB.", { status: 413, endpoint: path });
    }
    const text = await response.text().catch(() => "");
    let msg = "Spotify couldn't save the cover (HTTP " + response.status + ")";
    try { const data = JSON.parse(text); if (data && data.error && data.error.message) msg = data.error.message; } catch { /* keep default */ }
    throw new SpotifyApiError(msg, { status: response.status, endpoint: path });
  }

  async updatePlaylistDetails(playlistId, { name, description, isPublic }) {
    const payload = {};
    if (name !== undefined) payload.name = String(name).trim();
    if (description !== undefined) payload.description = String(description).trim();
    if (isPublic !== undefined) payload.public = Boolean(isPublic);

    await this.request(`/playlists/${encodeURIComponent(playlistId)}`, {
      method: "PUT",
      body: payload
    });
    // Confirm updated metadata from Spotify
    return this.getPlaylist(playlistId);
  }

  /**
   * Add tracks in chunks of 100, preserving exact order and duplicate URIs.
   * Confirms each batch returned a snapshot_id.
   */
  async addTracksToPlaylist(playlistId, uris, { onProgress = this.onProgress } = {}) {
    const cleanUris = uris.filter(Boolean);
    if (cleanUris.length === 0) return { snapshot_id: null, addedCount: 0 };

    const chunks = chunkArray(cleanUris, MAX_ITEMS_PER_REQUEST);
    let lastSnapshot = null;
    let addedCount = 0;

    for (let i = 0; i < chunks.length; i++) {
      onProgress?.({ step: i + 1, totalSteps: chunks.length, message: `Adding tracks (${addedCount + chunks[i].length}/${cleanUris.length})…` });
      const res = await this.request(`/playlists/${encodeURIComponent(playlistId)}/items`, {
        method: "POST",
        body: { uris: chunks[i] }
      });
      if (!res || !res.snapshot_id) {
        throw new SpotifyApiError(`Spotify did not confirm batch ${i + 1} of ${chunks.length}.`);
      }
      lastSnapshot = res.snapshot_id;
      addedCount += chunks[i].length;
    }

    return { snapshot_id: lastSnapshot, addedCount };
  }

  /**
   * Replace all playlist items with the exact ordered URI sequence (preserving duplicates).
   * Uses PUT /playlists/{id}/items for the first 100 items, then POST /playlists/{id}/items
   * for any remaining chunks of 100. Confirms snapshot_id on every step.
   */
  async replacePlaylistTracks(playlistId, uris, { onProgress = this.onProgress } = {}) {
    const cleanUris = uris.filter(Boolean);
    const chunks = cleanUris.length > 0 ? chunkArray(cleanUris, MAX_ITEMS_PER_REQUEST) : [[]];
    let lastSnapshot = null;

    onProgress?.({ step: 1, totalSteps: chunks.length, message: `Updating playlist items (1/${chunks.length})…` });
    const firstRes = await this.request(`/playlists/${encodeURIComponent(playlistId)}/items`, {
      method: "PUT",
      body: { uris: chunks[0] }
    });
    if (!firstRes || !firstRes.snapshot_id) {
      throw new SpotifyApiError("Spotify did not confirm playlist replacement.");
    }
    lastSnapshot = firstRes.snapshot_id;

    for (let i = 1; i < chunks.length; i++) {
      onProgress?.({ step: i + 1, totalSteps: chunks.length, message: `Adding remaining tracks (${i + 1}/${chunks.length})…` });
      const res = await this.request(`/playlists/${encodeURIComponent(playlistId)}/items`, {
        method: "POST",
        body: { uris: chunks[i] }
      });
      if (!res || !res.snapshot_id) {
        throw new SpotifyApiError(`Spotify did not confirm batch ${i + 1} of ${chunks.length}.`);
      }
      lastSnapshot = res.snapshot_id;
    }

    return { snapshot_id: lastSnapshot, totalCount: cleanUris.length };
  }

  async reorderPlaylistTrack(playlistId, rangeStart, insertBefore, { rangeLength = 1, snapshotId = undefined } = {}) {
    const body = {
      range_start: rangeStart,
      insert_before: insertBefore,
      range_length: rangeLength
    };
    if (snapshotId) body.snapshot_id = snapshotId;
    const res = await this.request(`/playlists/${encodeURIComponent(playlistId)}/items`, {
      method: "PUT",
      body
    });
    if (!res || !res.snapshot_id) {
      throw new SpotifyApiError("Spotify did not confirm track reorder.");
    }
    return res;
  }

  async removeTracksByUri(playlistId, uris, { snapshotId = undefined } = {}) {
    const chunks = chunkArray(uris.filter(Boolean), MAX_ITEMS_PER_REQUEST);
    let lastSnapshot = snapshotId || null;
    for (const chunk of chunks) {
      const body = { items: chunk.map(uri => ({ uri })) };
      if (lastSnapshot) body.snapshot_id = lastSnapshot;
      const res = await this.request(`/playlists/${encodeURIComponent(playlistId)}/items`, {
        method: "DELETE",
        body
      });
      if (!res || !res.snapshot_id) {
        throw new SpotifyApiError("Spotify did not confirm track removal.");
      }
      lastSnapshot = res.snapshot_id;
    }
    return { snapshot_id: lastSnapshot };
  }

  /**
   * Search tracks (respects Feb 2026 Personal tier limit <= 10 per call).
   */
  async searchTracks(query, { limit = MAX_SEARCH_LIMIT, offset = 0 } = {}) {
    const q = String(query || "").trim();
    if (!q) return [];
    const safeLimit = Math.max(1, Math.min(MAX_SEARCH_LIMIT, Number(limit || MAX_SEARCH_LIMIT)));
    const params = new URLSearchParams({
      q,
      type: "track",
      limit: String(safeLimit),
      offset: String(Math.max(0, Number(offset || 0)))
    });
    const data = await this.request(`/search?${params.toString()}`);
    const items = data?.tracks?.items || [];
    return items.map((t, i) => normalizeTrack(t, i));
  }

  /**
   * Look up details for known track IDs. Tries Get Several Tracks (GET /tracks?ids=, restored for
   * the Personal tier in Dec 2026) in chunks, then GET /tracks/{id} for anything still missing.
   * Never throws: IDs that can't be loaded are simply absent from the returned map.
   */
  async getTracksByIds(ids = []) {
    const found = new Map();
    const clean = [...new Set(ids.filter(Boolean))];
    for (const chunk of chunkArray(clean, 50)) {
      try {
        const data = await this.request(`/tracks?ids=${chunk.map(encodeURIComponent).join(",")}`);
        for (const t of data?.tracks || []) {
          if (t && t.id) found.set(t.id, normalizeTrack(t));
        }
      } catch (err) {
        if (err instanceof SpotifyApiError && err.status === 429) break;
      }
    }
    const missing = clean.filter(id => !found.has(id));
    for (const id of missing) {
      try {
        const t = await this.request(`/tracks/${encodeURIComponent(id)}`);
        if (t && t.id) found.set(t.id, normalizeTrack(t));
      } catch (err) {
        if (err instanceof SpotifyApiError && (err.status === 429 || err.status === 401 || err.status === 403)) break;
      }
    }
    return found;
  }

  /**
   * Honest search-based alternative to Spotify's withdrawn /recommendations endpoint.
   * Uses the selected seed tracks' artists & genres to search for additional catalog tracks.
   */
  async getSuggestedTracks(seedTracks = [], { excludeUris = [], genre = "", mood = "" } = {}) {
    const exclude = new Set(excludeUris.filter(Boolean));
    const suggestions = [];
    const seen = new Set();

    const artistNames = [...new Set(
      seedTracks.flatMap(t => Array.isArray(t.artists) ? t.artists : [t.artist]).filter(Boolean)
    )].slice(0, 3);

    const queries = [];
    for (const artist of artistNames) {
      queries.push(`artist:"${artist}"`);
    }
    if (genre) queries.push(`genre:"${genre}"`);
    if (mood) queries.push(mood);

    for (const q of queries.slice(0, 3)) {
      const results = await this.searchTracks(q, { limit: MAX_SEARCH_LIMIT });
      for (const track of results) {
        if (!track.uri || exclude.has(track.uri) || seen.has(track.uri)) continue;
        seen.add(track.uri);
        suggestions.push(track);
      }
    }

    return suggestions.slice(0, 15);
  }
}
