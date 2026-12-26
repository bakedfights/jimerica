import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  JIMIN_TRACKED_SONGS, appendUniqueTracks, displayTrackTitle, filterJiminTracksByAlbum,
  isJiminName, isJiminSearchText, jiminCatalogTracks, mergeJiminDetails
} from "../src/jimin-catalog.js";
import { normalizeTrack } from "../src/studio-logic.js";
import { MockSpotifyClient } from "../src/mock-spotify.js";
import { SpotifyApiClient } from "../src/spotify-api.js";
import { saveTokens } from "../src/auth.js";
import { exportAsText } from "../src/export.js";

test("Jimin catalog matches the 34 verified JIMERICA Spotify IDs plus 3 WHO releases", () => {
  const site = readFileSync(new URL("../../jimerica-site/spotify-tracks.js", import.meta.url), "utf8");
  const ids = {};
  for (const m of site.matchAll(/^  "(.*)": "(\w+)"/gm)) ids[m[1]] = m[2];
  assert.equal(Object.keys(ids).length, 34);
  assert.equal(JIMIN_TRACKED_SONGS.length, 37);
  const extra = new Set(["WHO (WANDER ver.)", "WHO (WONDER ver.)", "WHO (Remixes ver.)"]);
  for (const [name, id] of JIMIN_TRACKED_SONGS) if (!extra.has(name)) assert.equal(ids[name], id, name);
  assert.deepEqual(JIMIN_TRACKED_SONGS.filter(([n]) => !extra.has(n)).map(([n]) => n).sort(), Object.keys(ids).sort());
  const tracks = jiminCatalogTracks();
  assert.equal(tracks.length, 37);
  assert.equal(new Set(tracks.map(t => t.uri)).size, 37);
  assert.ok(tracks.every(t => /^spotify:track:\w{22}$/.test(t.uri)));
  assert.ok(tracks.some(t => t.name === "WHO - Acoustic Remix"));
});

test("Jimin artist detection and song narrowing", () => {
  for (const v of ["Jimin", "jimin", " JIMIN ", "지민"]) assert.ok(isJiminName(v), v);
  for (const v of ["", "Jiminx", "BTS"]) assert.ok(!isJiminName(v), v);
  for (const v of ["Jimin", "artist:Jimin", 'artist:"jimin"']) assert.ok(isJiminSearchText(v), v);
  assert.ok(!isJiminSearchText("Like Crazy"));
  assert.equal(jiminCatalogTracks({ song: "who" }).length, 10);
  assert.equal(jiminCatalogTracks({ song: "Like Crazy" }).length, 5);
});

test("WHO display: leading Who becomes WHO, other words unchanged", () => {
  assert.equal(displayTrackTitle("Who"), "WHO");
  assert.equal(displayTrackTitle("Who - Acoustic Remix"), "WHO - Acoustic Remix");
  assert.equal(displayTrackTitle("Whoever"), "Whoever");
  assert.equal(displayTrackTitle("Guess Who"), "Guess Who");
  assert.equal(displayTrackTitle("who"), "who");
  assert.equal(normalizeTrack({ id: "x", uri: "spotify:track:x", name: "Who" }).name, "WHO");
  assert.match(exportAsText("T", [{ name: "Who", artist: "Jimin" }]), /1\. WHO — Jimin/);
});

test("Detail merge keeps songs when lookups fail; album filter narrows only with album data", () => {
  const list = jiminCatalogTracks();
  const details = new Map([[list[0].id, normalizeTrack({ id: list[0].id, uri: list[0].uri, name: "Who", album: { name: "MUSE" }, duration_ms: 170000 })]]);
  const merged = mergeJiminDetails(list, details);
  assert.equal(merged.length, 37);
  assert.equal(merged[0].name, "WHO");
  assert.equal(merged[0].album, "MUSE");
  assert.equal(merged[1].uri, list[1].uri);
  assert.equal(mergeJiminDetails(list, new Map()).length, 37);
  assert.equal(filterJiminTracksByAlbum(list, "MUSE").length, 37);
  assert.equal(filterJiminTracksByAlbum(merged, "FACE").length, 36);
  const withAlbums = merged.map((t, i) => ({ ...t, album: i % 2 ? "FACE" : "MUSE" }));
  assert.equal(filterJiminTracksByAlbum(withAlbums, "face").length, 18);
});

test("appendUniqueTracks skips duplicates", () => {
  const a = [{ uri: "a" }, { uri: "b" }];
  assert.deepEqual(appendUniqueTracks(a, [{ uri: "b" }, { uri: "c" }, { uri: "c" }]).map(t => t.uri), ["a", "b", "c"]);
});

test("Mock search supports offset paging", async () => {
  const m = new MockSpotifyClient();
  const p1 = await m.searchTracks("zzzz", { limit: 10, offset: 0 });
  const p2 = await m.searchTracks("zzzz", { limit: 10, offset: 10 });
  assert.equal(p1.length, 10);
  assert.equal(p2.length, 10);
  assert.equal(appendUniqueTracks(p1, p2).length, 20);
});

function apiWith(fetchImpl) {
  const storage = new Map();
  const store = { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) };
  saveTokens({ access_token: "t", expires_in: 3600, token_type: "Bearer" }, store);
  return new SpotifyApiClient({ clientId: "0123456789abcdef0123456789abcdef", storage: store, fetchImpl });
}
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

test("getTracksByIds uses batch lookup, falls back to single lookups, never throws", async () => {
  const ids = JIMIN_TRACKED_SONGS.map(s => s[1]);
  const calls = [];
  let api = apiWith(async (url) => {
    calls.push(String(url));
    const u = new URL(url);
    const list = u.searchParams.get("ids").split(",");
    return json({ tracks: list.map(id => ({ id, uri: `spotify:track:${id}`, name: "Who", duration_ms: 1000 })) });
  });
  let found = await api.getTracksByIds(ids);
  assert.equal(found.size, 37);
  assert.equal(calls.length, 1);
  assert.equal(found.get(ids[0]).name, "WHO");

  calls.length = 0;
  api = apiWith(async (url) => {
    calls.push(String(url));
    if (String(url).includes("/tracks?")) return json({ error: { status: 403 } }, 403);
    const id = String(url).split("/tracks/")[1];
    return json({ id, uri: `spotify:track:${id}`, name: "Song" });
  });
  found = await api.getTracksByIds(ids.slice(0, 3));
  assert.equal(found.size, 3);
  assert.equal(calls.length, 4);

  api = apiWith(async () => json({ error: { status: 403 } }, 403));
  found = await api.getTracksByIds(ids);
  assert.equal(found.size, 0);
});
