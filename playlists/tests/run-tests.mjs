import test from "node:test";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";

import {
  buildAuthorizationUrl,
  clearTokens,
  generateCodeChallenge,
  handleAuthCallback,
  isTokenExpired,
  loadTokens,
  refreshAccessToken,
  saveTokens,
  validateClientId
} from "../src/auth.js";
import {
  createBackupPayload,
  exportAsCsv,
  exportAsSpotifyUris,
  exportAsText,
  formatDuration,
  parseBackupJson,
  slugifyFilename
} from "../src/export.js";
import { DEMO_CATALOG, MockSpotifyClient } from "../src/mock-spotify.js";
import { SpotifyApiClient, SpotifyApiError } from "../src/spotify-api.js";
import {
  buildCreatorSearchQueries,
  buildTrackFocusPlaylist,
  detectDuplicates,
  detectUnavailableTracks,
  mergeTrackLists,
  moveTrackInList,
  removeTrackIndices,
  sortTracks
} from "../src/studio-logic.js";

function makeMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear()
  };
}

const VALID_CLIENT_ID = "0123456789abcdef0123456789abcdef";

/* ==================== 1. OAUTH PKCE TESTS ==================== */

test("OAuth PKCE: validates Client ID format", () => {
  assert.equal(validateClientId("").valid, false);
  assert.equal(validateClientId("not-valid-id").valid, false);
  assert.equal(validateClientId(VALID_CLIENT_ID).valid, true);
});

test("OAuth PKCE: builds authorization URL with S256 challenge and state", async () => {
  const storage = makeMemoryStorage();
  const res = await buildAuthorizationUrl({
    clientId: VALID_CLIENT_ID,
    redirectUri: "https://jimerica.wiki/playlists/",
    storage,
    cryptoImpl: webcrypto
  });

  const parsed = new URL(res.url);
  assert.equal(parsed.origin + parsed.pathname, "https://accounts.spotify.com/authorize");
  assert.equal(parsed.searchParams.get("response_type"), "code");
  assert.equal(parsed.searchParams.get("client_id"), VALID_CLIENT_ID);
  assert.equal(parsed.searchParams.get("code_challenge_method"), "S256");
  assert.equal(parsed.searchParams.get("redirect_uri"), "https://jimerica.wiki/playlists/");
  assert.equal(parsed.searchParams.get("state"), res.state);
  const expectedChallenge = await generateCodeChallenge(res.codeVerifier, webcrypto);
  assert.equal(parsed.searchParams.get("code_challenge"), expectedChallenge);
});

test("OAuth PKCE: rejects callback with mismatched state", async () => {
  const storage = makeMemoryStorage();
  await buildAuthorizationUrl({
    clientId: VALID_CLIENT_ID,
    redirectUri: "https://jimerica.wiki/playlists/",
    storage,
    cryptoImpl: webcrypto
  });

  await assert.rejects(
    () =>
      handleAuthCallback({
        search: "?code=abc123&state=wrong-state",
        redirectUri: "https://jimerica.wiki/playlists/",
        clientId: VALID_CLIENT_ID,
        storage,
        fetchImpl: async () => { throw new Error("should not call fetch"); }
      }),
    /OAuth state mismatch/
  );
});

test("OAuth PKCE: exchanges code for tokens and refreshes expired token", async () => {
  const storage = makeMemoryStorage();
  const auth = await buildAuthorizationUrl({
    clientId: VALID_CLIENT_ID,
    redirectUri: "https://jimerica.wiki/playlists/",
    storage,
    cryptoImpl: webcrypto
  });

  const calls = [];
  const fakeFetch = async (url, init) => {
    calls.push({ url, body: init.body });
    if (init.body.includes("grant_type=authorization_code")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          access_token: "tok_initial",
          refresh_token: "ref_1",
          expires_in: 3600,
          token_type: "Bearer"
        })
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        access_token: "tok_refreshed",
        expires_in: 3600
      })
    };
  };

  const saved = await handleAuthCallback({
    search: `?code=auth_code_xyz&state=${encodeURIComponent(auth.state)}`,
    redirectUri: "https://jimerica.wiki/playlists/",
    clientId: VALID_CLIENT_ID,
    storage,
    fetchImpl: fakeFetch,
    now: 1_000_000
  });

  assert.equal(saved.access_token, "tok_initial");
  assert.equal(saved.refresh_token, "ref_1");
  assert.equal(isTokenExpired(saved, 1_000_000), false);
  assert.equal(isTokenExpired(saved, 1_000_000 + 3_550_000), true);

  const refreshed = await refreshAccessToken({
    clientId: VALID_CLIENT_ID,
    storage,
    fetchImpl: fakeFetch,
    now: 5_000_000
  });
  assert.equal(refreshed.access_token, "tok_refreshed");
  assert.equal(refreshed.refresh_token, "ref_1");
  assert.equal(loadTokens(storage).access_token, "tok_refreshed");

  clearTokens(storage);
  assert.equal(loadTokens(storage), null);
});

/* ==================== 2. SPOTIFY API CLIENT TESTS (DEC 2026 PERSONAL TIER) ==================== */

test("SpotifyApiClient: uses Dec 2026 Personal tier endpoints & preserves 145 duplicate URIs across chunks", async () => {
  const storage = makeMemoryStorage();
  saveTokens({ access_token: "valid_tok", refresh_token: "r1", expires_in: 3600, client_id: VALID_CLIENT_ID }, storage);

  const requests = [];
  const fakeFetch = async (url, init) => {
    const parsedBody = init.body ? JSON.parse(init.body) : null;
    requests.push({ method: init.method, url, body: parsedBody });
    if (url.endsWith("/me/playlists") && init.method === "POST") {
      return { ok: true, status: 201, text: async () => JSON.stringify({ id: "pl_999", name: parsedBody.name, public: parsedBody.public, items: { total: 0 } }) };
    }
    if (url.includes("/playlists/pl_999/items") && init.method === "POST") {
      return { ok: true, status: 201, text: async () => JSON.stringify({ snapshot_id: `snap_${requests.length}` }) };
    }
    if (url.includes("/search?")) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ tracks: { items: [] } }) };
    }
    return { ok: true, status: 200, text: async () => "{}" };
  };

  const api = new SpotifyApiClient({ clientId: VALID_CLIENT_ID, storage, fetchImpl: fakeFetch });
  const created = await api.createPlaylist({ name: "WHO 145x", description: "Test", isPublic: false });
  assert.equal(created.id, "pl_999");

  const dupUris = Array.from({ length: 145 }, () => "spotify:track:7tI8dRuH2Yc6RuoTjxo4dU");
  const addRes = await api.addTracksToPlaylist("pl_999", dupUris);
  assert.equal(addRes.addedCount, 145);
  assert.ok(addRes.snapshot_id);

  // Verify exact endpoints & 100 + 45 chunking
  assert.equal(requests[0].url, "https://api.spotify.com/v1/me/playlists");
  assert.equal(requests[1].url, "https://api.spotify.com/v1/playlists/pl_999/items");
  assert.equal(requests[1].body.uris.length, 100);
  assert.equal(requests[2].url, "https://api.spotify.com/v1/playlists/pl_999/items");
  assert.equal(requests[2].body.uris.length, 45);

  // Verify search caps limit at 10 (Feb 2026 Personal tier rule)
  await api.searchTracks("WHO", { limit: 50 });
  assert.match(requests[3].url, /limit=10/);
});

test("SpotifyApiClient: retries on 429 rate limit and surfaces QUOTA_EXCEEDED clearly", async () => {
  const storage = makeMemoryStorage();
  saveTokens({ access_token: "valid_tok", refresh_token: "r1", expires_in: 3600, client_id: VALID_CLIENT_ID }, storage);

  let attempts = 0;
  const slept = [];
  const rateLimitFetch = async () => {
    attempts++;
    if (attempts === 1) {
      return {
        ok: false,
        status: 429,
        headers: { get: (h) => (h === "Retry-After" ? "1" : null) },
        json: async () => ({ error: { status: 429, message: "Too many requests" } })
      };
    }
    return { ok: true, status: 200, text: async () => JSON.stringify({ id: "u1", display_name: "Isaac" }) };
  };

  const api = new SpotifyApiClient({
    clientId: VALID_CLIENT_ID,
    storage,
    fetchImpl: rateLimitFetch,
    sleepImpl: async (ms) => { slept.push(ms); }
  });
  const me = await api.getCurrentUser();
  assert.equal(me.display_name, "Isaac");
  assert.deepEqual(slept, [1000]);

  // Now test QUOTA_EXCEEDED does not blindly retry
  const quotaFetch = async () => ({
    ok: false,
    status: 429,
    headers: { get: (h) => (h === "Retry-After" ? "60" : null) },
    json: async () => ({ error: { status: 429, message: "Too many requests", reason: "QUOTA_EXCEEDED" } })
  });
  const apiQuota = new SpotifyApiClient({ clientId: VALID_CLIENT_ID, storage, fetchImpl: quotaFetch });
  await assert.rejects(
    () => apiQuota.getCurrentUser(),
    (err) => err instanceof SpotifyApiError && err.reason === "QUOTA_EXCEEDED"
  );
});

/* ==================== 3. TRACK FOCUS PLAYLIST BUILDER TESTS ==================== */

test("Track Focus Builder: distributed mode preserves exact copy counts and spaces supporting tracks", () => {
  const who = DEMO_CATALOG.find(t => t.name === "WHO");
  const likeCrazy = DEMO_CATALOG.find(t => t.name === "Like Crazy");
  const support = [
    DEMO_CATALOG.find(t => t.name === "Be Mine"),
    DEMO_CATALOG.find(t => t.name === "Alone")
  ];

  const built = buildTrackFocusPlaylist({
    focusItems: [
      { track: who, copies: 4 },
      { track: likeCrazy, copies: 2 }
    ],
    supportingTracks: support,
    placement: "distributed",
    supportingBetween: 2,
    cycleSupporting: true
  });

  const whoCount = built.tracks.filter(t => t.name === "WHO").length;
  const lcCount = built.tracks.filter(t => t.name === "Like Crazy").length;
  assert.equal(whoCount, 4);
  assert.equal(lcCount, 2);
  assert.equal(built.focusCopiesTotal, 6);
  // 5 gaps * 2 supporting tracks = 10 supporting tracks -> 16 total
  assert.equal(built.supportingCount, 10);
  assert.equal(built.totalTracks, 16);
  assert.ok(built.totalDurationMs > 0);
  // First and last tracks are focus tracks
  assert.equal(built.tracks[0].role, "focus");
  assert.equal(built.tracks[built.tracks.length - 1].role, "focus");
});

test("Track Focus Builder: grouped mode keeps repeated copies together", () => {
  const who = DEMO_CATALOG.find(t => t.name === "WHO");
  const smf = DEMO_CATALOG.find(t => t.name === "Set Me Free Pt.2");
  const support = [DEMO_CATALOG.find(t => t.name === "Promise")];

  const built = buildTrackFocusPlaylist({
    focusItems: [
      { track: who, copies: 3 },
      { track: smf, copies: 2 }
    ],
    supportingTracks: support,
    placement: "grouped",
    supportingBetween: 1,
    cycleSupporting: true
  });

  assert.deepEqual(
    built.tracks.map(t => t.name),
    ["WHO", "WHO", "WHO", "Promise", "Set Me Free Pt.2", "Set Me Free Pt.2"]
  );
});

/* ==================== 4. ORGANIZER & MERGE TESTS ==================== */

test("Organizer: sorts by title/release_date, detects duplicates & unavailable tracks, selectively removes extra copy", () => {
  const who = DEMO_CATALOG.find(t => t.name === "WHO");
  const promise = DEMO_CATALOG.find(t => t.name === "Promise");
  const unavail = DEMO_CATALOG.find(t => !t.is_playable);

  const list = [who, promise, who, unavail];

  const byDateAsc = sortTracks(list, "release_date", "asc");
  assert.equal(byDateAsc[0].name, "Promise"); // 2018

  const dups = detectDuplicates(list);
  assert.equal(dups.duplicateGroupCount, 1);
  assert.equal(dups.extraCopiesCount, 1);
  assert.deepEqual(dups.groups[0].occurrences.map(o => o.index), [0, 2]);

  // Remove only index 2 (extra copy), keeping index 0
  const cleaned = removeTrackIndices(list, [2]);
  assert.equal(cleaned.filter(t => t.name === "WHO").length, 1);

  const bad = detectUnavailableTracks(list);
  assert.equal(bad.length, 1);
  assert.equal(bad[0].index, 3);

  const moved = moveTrackInList(list, 3, 0);
  assert.equal(moved[0].name, unavail.name);

  const mergedKeep = mergeTrackLists([[who, promise], [who]], { deduplicate: false });
  assert.equal(mergedKeep.totalTracks, 3);
  const mergedDedupe = mergeTrackLists([[who, promise], [who]], { deduplicate: true });
  assert.equal(mergedDedupe.totalTracks, 2);
});

/* ==================== 5. CREATOR QUERY, EXPORT & MOCK E2E TESTS ==================== */

test("Creator queries & Export/Import backup round-trip", () => {
  const queries = buildCreatorSearchQueries({
    artist: "Jimin",
    song: "WHO",
    genre: "k-pop",
    mood: "upbeat",
    description: "morning walk energy"
  });
  assert.ok(queries.length >= 3);

  const sample = DEMO_CATALOG.slice(0, 3);
  const payload = createBackupPayload({ id: "p1", name: "My Mix", public: true }, sample);
  assert.equal(payload.schema, "jimerica-playlist-studio-backup-v1");
  const parsed = parseBackupJson(JSON.stringify(payload));
  assert.equal(parsed.tracks.length, 3);

  const txt = exportAsText("My Mix", sample);
  assert.match(txt, /JIMERICA Playlist Studio/);
  assert.match(exportAsCsv(sample), /Position,Title,Artists/);
  assert.equal(exportAsSpotifyUris(sample).split("\n").length, 3);
  assert.equal(formatDuration(170887), "2:51");
  assert.equal(slugifyFilename("WHO Focus", "json"), "jimerica-playlist-studio-who-focus.json");
});

test("MockSpotifyClient E2E: create, add duplicate focus tracks, edit details, reorder", async () => {
  const mock = new MockSpotifyClient();
  const pl = await mock.createPlaylist({ name: "E2E Focus", description: "Initial", isPublic: false });
  const whoUri = DEMO_CATALOG[0].uri;
  const lcUri = DEMO_CATALOG[1].uri;

  await mock.addTracksToPlaylist(pl.id, [whoUri, lcUri, whoUri, whoUri]);
  let tracks = await mock.getPlaylistTracks(pl.id);
  assert.equal(tracks.length, 4);
  assert.equal(tracks.filter(t => t.uri === whoUri).length, 3);

  const updated = await mock.updatePlaylistDetails(pl.id, { name: "E2E Focus Renamed", isPublic: true });
  assert.equal(updated.name, "E2E Focus Renamed");
  assert.equal(updated.public, true);

  await mock.reorderPlaylistTrack(pl.id, 1, 0);
  tracks = await mock.getPlaylistTracks(pl.id);
  assert.equal(tracks[0].uri, lcUri);
});

test("SpotifyApiClient: calls the browser fetch without an illegal receiver", async () => {
  const storage = new Map();
  const store = {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k)
  };
  saveTokens({ access_token: "test-token", expires_in: 3600, token_type: "Bearer" }, store);
  // Mimic the browser's native fetch, which throws "Illegal invocation" when called as a method of another object.
  async function browserLikeFetch(url) {
    if (this !== undefined && this !== globalThis) {
      throw new TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation");
    }
    return new Response(JSON.stringify({ id: "u", display_name: "Test" }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  }
  const api = new SpotifyApiClient({ clientId: VALID_CLIENT_ID, storage: store, fetchImpl: browserLikeFetch });
  const user = await api.getCurrentUser();
  assert.equal(user.display_name, "Test");
});
