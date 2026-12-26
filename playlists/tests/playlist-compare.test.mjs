import test from "node:test";
import assert from "node:assert/strict";
import { canEditPlaylist, compareKey, comparePlaylists, compareSummaryText } from "../src/playlist-compare.js";

const song = (n, artist = "Jimin") => ({ name: "S" + n, artist, uri: "spotify:track:" + String(n).padStart(22, "0"), id: String(n).padStart(22, "0") });
const local = (name, artist) => ({ name, artist, uri: null, id: null });
const names = es => es.map(e => e.track.name);

test("detects overlap, only-in-A and only-in-B by URI", () => {
  const r = comparePlaylists([song(1), song(2), song(3)], [song(3), song(4)]);
  assert.deepEqual(names(r.both), ["S3"]);
  assert.deepEqual(names(r.onlyA), ["S1", "S2"]);
  assert.deepEqual(names(r.onlyB), ["S4"]);
  assert.equal(r.bothCount, 1);
  assert.equal(compareSummaryText(r), "1 in both · 2 only in Playlist A · 1 only in Playlist B");
});

test("normalized title + artist fallback matches tracks without a URI", () => {
  const r = comparePlaylists([local(" WHO ", "Jimin"), local("Like Crazy", "Jimin")], [local("who", "jimin"), local("Like Crazy", "Other")]);
  assert.deepEqual(names(r.both), [" WHO "]);
  assert.deepEqual(names(r.onlyA), ["Like Crazy"]);
  assert.deepEqual(names(r.onlyB), ["Like Crazy"]);
  assert.equal(compareKey(song(5)), "uri:" + song(5).uri);
});

test("counts copies inside A or B and returns one entry per missing song", () => {
  const who = song(1);
  const r = comparePlaylists([who, song(2), who, who, song(3), song(3)], [who, song(4), song(4), song(4)]);
  assert.equal(r.both.length, 1);
  assert.equal(r.both[0].countA, 3);
  assert.equal(r.both[0].countB, 1);
  assert.deepEqual(names(r.onlyA), ["S2", "S3"]);
  assert.equal(r.onlyA.find(e => e.track.name === "S3").countA, 2);
  assert.deepEqual(names(r.onlyB), ["S4"]);
  assert.equal(r.onlyB[0].countB, 3);
  assert.equal(r.totalA, 6);
  assert.equal(r.totalB, 4);
});

test("identical playlists have no missing songs on either side", () => {
  const list = [song(1), song(2), song(2)];
  const r = comparePlaylists(list, [...list].reverse());
  assert.equal(r.bothCount, 2);
  assert.equal(r.onlyACount, 0);
  assert.equal(r.onlyBCount, 0);
});

test("disjoint playlists share nothing", () => {
  const r = comparePlaylists([song(1), song(2)], [song(3)]);
  assert.equal(r.bothCount, 0);
  assert.equal(r.onlyACount, 2);
  assert.equal(r.onlyBCount, 1);
});

test("handles empty playlists", () => {
  let r = comparePlaylists([], [song(1), song(1)]);
  assert.equal(r.bothCount, 0);
  assert.equal(r.onlyACount, 0);
  assert.equal(r.onlyBCount, 1);
  r = comparePlaylists([song(2)], []);
  assert.equal(r.onlyACount, 1);
  assert.equal(r.onlyBCount, 0);
  r = comparePlaylists([], []);
  assert.equal(r.bothCount + r.onlyACount + r.onlyBCount, 0);
  r = comparePlaylists(undefined, null);
  assert.equal(r.totalA + r.totalB, 0);
});

test("editability: demo always, live only owned or collaborative", () => {
  const me = { id: "me" };
  assert.equal(canEditPlaylist({ owner: { id: "other" } }, null, "demo"), true);
  assert.equal(canEditPlaylist({ owner: { id: "me" } }, me, "live"), true);
  assert.equal(canEditPlaylist({ owner: { id: "other" }, collaborative: true }, me, "live"), true);
  assert.equal(canEditPlaylist({ owner: { id: "other" } }, me, "live"), false);
  assert.equal(canEditPlaylist(null, me, "demo"), false);
});
