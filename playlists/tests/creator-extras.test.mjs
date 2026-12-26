import test from "node:test";
import assert from "node:assert/strict";
import {
  FALLBACK_DURATION_MS, fillToTarget, findRepeatedSongs, hasUnknownDurations, parseTarget,
  prepareImportedTracks, removeAllExtraCopies, removeExtraCopies, replaceUris, spotifyEmbedUrl,
  spotifyTrackId, targetLabel, targetStatus, totalDurationMs, trimToTarget
} from "../src/creator-extras.js";

const song = (n, ms = 180000, artist = "Jimin") => ({ name: "S" + n, artist, uri: "spotify:track:" + String(n).padStart(22, "0"), id: String(n).padStart(22, "0"), duration_ms: ms });
const names = ts => ts.map(t => t.name);

test("parseTarget understands presets and custom values", () => {
  assert.deepEqual(parseTarget("30m"), { kind: "time", ms: 1800000 });
  assert.deepEqual(parseTarget("60m"), { kind: "time", ms: 3600000 });
  assert.deepEqual(parseTarget("50s"), { kind: "count", count: 50 });
  assert.deepEqual(parseTarget("custom", "45", "minutes"), { kind: "time", ms: 2700000 });
  assert.deepEqual(parseTarget("custom", "12", "songs"), { kind: "count", count: 12 });
  assert.equal(parseTarget("custom", "0", "songs"), null);
  assert.equal(parseTarget("custom", "abc", "minutes"), null);
  assert.equal(targetLabel(parseTarget("60m")), "1 hour");
  assert.equal(targetLabel(parseTarget("50s")), "50 songs");
});

test("fill to a song count adds songs from the pool in order, cycling, and keeps existing songs", () => {
  const playlist = [song(1), song(2)];
  const pool = [song(7), song(8), song(9)];
  const res = fillToTarget(playlist, pool, { kind: "count", count: 7 });
  assert.deepEqual(names(res.tracks), ["S1", "S2", "S7", "S8", "S9", "S7", "S8"]);
  assert.equal(res.added, 5);
  assert.equal(res.reached, true);
  assert.equal(playlist.length, 2);
});

test("fill repeats the playlist's own songs when no other pool is given, keeping duplicates", () => {
  const playlist = [song(1), song(1), song(2)];
  const res = fillToTarget(playlist, playlist, { kind: "count", count: 8 });
  assert.deepEqual(names(res.tracks), ["S1", "S1", "S2", "S1", "S1", "S2", "S1", "S1"]);
});

test("fill to a time target stops once the total reaches the target", () => {
  const playlist = [song(1, 600000)];
  const pool = [song(2, 600000)];
  const res = fillToTarget(playlist, pool, { kind: "time", ms: 1800000 });
  assert.equal(res.tracks.length, 3);
  assert.ok(totalDurationMs(res.tracks) >= 1800000);
  const already = fillToTarget(res.tracks, pool, { kind: "time", ms: 1800000 });
  assert.equal(already.added, 0);
});

test("unknown song lengths use the 3:15 estimate", () => {
  const t = { name: "X", artist: "Jimin", uri: "x", duration_ms: 0 };
  assert.equal(totalDurationMs([t]), FALLBACK_DURATION_MS);
  assert.equal(hasUnknownDurations([t]), true);
  assert.equal(hasUnknownDurations([song(1)]), false);
});

test("fill with an empty playlist and empty pool changes nothing", () => {
  const res = fillToTarget([], [], { kind: "count", count: 5 });
  assert.equal(res.added, 0);
});

test("trim removes songs from the end only", () => {
  const list = [song(1), song(2), song(3), song(2), song(4)];
  assert.deepEqual(names(trimToTarget(list, { kind: "count", count: 3 }).tracks), ["S1", "S2", "S3"]);
  const timed = [song(1, 600000), song(2, 600000), song(3, 600000), song(4, 600000)];
  const res = trimToTarget(timed, { kind: "time", ms: 1500000 });
  assert.deepEqual(names(res.tracks), ["S1", "S2"]);
  assert.equal(res.removed, 2);
  assert.equal(trimToTarget([song(1, 600000)], { kind: "time", ms: 60000 }).tracks.length, 1);
});

test("target status reports under, met and over", () => {
  assert.equal(targetStatus([song(1), song(2)], { kind: "count", count: 3 }), "under");
  assert.equal(targetStatus([song(1), song(2), song(3)], { kind: "count", count: 3 }), "met");
  assert.equal(targetStatus([song(1), song(2), song(3), song(4)], { kind: "count", count: 3 }), "over");
  assert.equal(targetStatus([song(1, 600000), song(2, 600000)], { kind: "time", ms: 1500000 }), "under");
  assert.equal(targetStatus([song(1, 600000), song(2, 600000), song(3, 600000)], { kind: "time", ms: 1500000 }), "met");
  assert.equal(targetStatus([song(1, 600000), song(2, 600000), song(3, 600000), song(4, 600000)], { kind: "time", ms: 1500000 }), "over");
});

test("repeated songs are listed with counts and positions", () => {
  const list = [song(1), song(2), song(1), song(3), song(2), song(1)];
  const groups = findRepeatedSongs(list);
  assert.deepEqual(groups.map(g => [g.track.name, g.count, g.positions]), [["S1", 3, [1, 3, 6]], ["S2", 2, [2, 5]]]);
  assert.deepEqual(findRepeatedSongs([song(1), song(2)]), []);
});

test("removing extras keeps the first copy and the order of everything else", () => {
  const list = [song(1), song(2), song(1), song(3), song(2), song(1)];
  const key = findRepeatedSongs(list)[0].key;
  assert.deepEqual(names(removeExtraCopies(list, key)), ["S1", "S2", "S3", "S2"]);
  assert.deepEqual(names(removeAllExtraCopies(list)), ["S1", "S2", "S3"]);
  assert.equal(list.length, 6);
});

test("typed-in songs without URIs are matched by title and artist", () => {
  const a = { name: "Custom", artist: "Me", uri: "" };
  const groups = findRepeatedSongs([a, song(1), { ...a }]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].count, 2);
});

test("imported tracks keep order and duplicates", () => {
  const list = [song(2), song(1), song(2), null, song(1)];
  assert.deepEqual(names(prepareImportedTracks(list)), ["S2", "S1", "S2", "S1"]);
});

test("replace URIs keep order and duplicates and skip songs without Spotify links", () => {
  const list = [song(2), { name: "Typed", artist: "Me", uri: "" }, song(2), { name: "Local", uri: "spotify:local:a:b:c:1" }, song(3)];
  assert.deepEqual(replaceUris(list), [song(2).uri, song(2).uri, song(3).uri]);
});

test("preview uses Spotify's embed URL only when the song has a Spotify ID", () => {
  assert.equal(spotifyEmbedUrl(song(1)), "https://open.spotify.com/embed/track/" + song(1).id);
  assert.equal(spotifyTrackId({ id: "", uri: "", name: "Typed" }), "");
  assert.equal(spotifyEmbedUrl({ name: "Typed", artist: "Me", uri: "" }), "");
  assert.equal(spotifyEmbedUrl({ id: "abc", uri: "spotify:local:x", is_local: true }), "");
  assert.equal(spotifyTrackId({ id: "", uri: "spotify:track:7tI8dRuH2Yc6RuoTjxo4dU" }), "7tI8dRuH2Yc6RuoTjxo4dU");
});
