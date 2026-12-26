import test from "node:test";
import assert from "node:assert/strict";
import {
  breakdownLabel, distinctSongs, jiminBreakdown, loopsLabel, parseSessionHours, streamingSession, swapSong
} from "../src/creator-session.js";

const id = (n) => "spotify:track:" + String(n).padStart(22, "0");
const song = (n, name, artist = "Jimin", min = 3) => ({ uri: id(n), name, artist, duration_ms: min * 60000 });
const isJimin = t => String(t.artist).toLowerCase() === "jimin";
const names = ts => ts.map(t => t.name);

// 4 songs of 3 min each = 12 min playlist; A, C are Jimin, B, D are other.
const mixed = [song(1, "A"), song(2, "B", "Other"), song(3, "C"), song(4, "D", "Other")];

test("session: presets and custom hours", () => {
  assert.equal(parseSessionHours("2", ""), 2 * 3600000);
  assert.equal(parseSessionHours("custom", "0.5"), 30 * 60000);
  assert.equal(parseSessionHours("custom", "24"), 24 * 3600000);
  assert.equal(parseSessionHours("custom", "0.25"), null);
  assert.equal(parseSessionHours("custom", "25"), null);
  assert.equal(parseSessionHours("custom", ""), null);
});

test("session: exact loops and per Jimin song streams", () => {
  // 30 min session / 12 min playlist = 2 full loops + 6 min -> partial plays A and B.
  const r = streamingSession(mixed, 30 * 60000, isJimin);
  assert.equal(r.fullLoops, 2);
  assert.equal(r.remainderMs, 6 * 60000);
  assert.equal(r.loops.toFixed(1), "2.5");
  assert.equal(loopsLabel(r), "2.5 loops (2 full loops + 6 min)");
  assert.deepEqual(r.jiminSongs.map(g => [g.track.name, g.plays, g.full, g.partial]), [["A", 3, 2, 1], ["C", 2, 2, 0]]);
  assert.equal(r.totalJiminStreams, 5);
  assert.equal(r.estimated, false);
});

test("session: even division has no partial loop", () => {
  const r = streamingSession(mixed, 60 * 60000, isJimin);
  assert.equal(r.fullLoops, 5);
  assert.equal(r.remainderMs, 0);
  assert.equal(loopsLabel(r), "5 full loops");
  assert.equal(r.totalJiminStreams, 10);
});

test("session: partial loop stops when the session ends mid-song, copies counted per position", () => {
  const list = [song(1, "WHO"), song(2, "B", "Other"), song(1, "WHO"), song(4, "C")];
  // 12 min playlist; 15 min = 1 full loop + 3 min -> only position 1 in the partial loop.
  let r = streamingSession(list, 15 * 60000, isJimin);
  assert.equal(r.jiminSongs.find(g => g.track.name === "WHO").plays, 3);
  assert.equal(r.jiminSongs.find(g => g.track.name === "C").plays, 1);
  // 18 min = 1 full loop + 6 min -> positions 1 and 2 (B starts exactly at 3 min).
  r = streamingSession(list, 18 * 60000, isJimin);
  assert.equal(r.playedInPartial, 2);
  assert.equal(r.jiminSongs.find(g => g.track.name === "WHO").plays, 3);
  // Sorted by most plays first.
  assert.equal(r.jiminSongs[0].track.name, "WHO");
  assert.equal(r.jiminSongs[0].copies, 2);
});

test("session: unknown durations use the 3:15 estimate and are flagged", () => {
  const list = [song(1, "A"), { uri: id(2), name: "B", artist: "Other" }];
  const r = streamingSession(list, 60 * 60000, isJimin);
  assert.equal(r.estimated, true);
  assert.equal(r.playlistMs, 180000 + 195000);
});

test("session: empty playlist", () => {
  assert.deepEqual(streamingSession([], 3600000, isJimin), { empty: true });
});

test("breakdown: all-Jimin, mixed, all-other and empty", () => {
  let b = jiminBreakdown([song(1, "A"), song(2, "C")], isJimin);
  assert.deepEqual([b.jiminCount, b.jiminPct, b.otherCount, b.otherPct, b.jiminMs], [2, 100, 0, 0, 360000]);
  b = jiminBreakdown([...mixed, song(5, "E", "Other"), song(6, "F", "Other")], isJimin);
  assert.deepEqual([b.jiminCount, b.otherCount, b.jiminPct, b.otherPct], [2, 4, 33, 67]);
  assert.equal(breakdownLabel(b), "Jimin: 2 songs (33%, 6 min) · Other artists: 4 songs (67%, 12 min)");
  b = jiminBreakdown([song(2, "B", "Other")], isJimin);
  assert.deepEqual([b.jiminCount, b.jiminPct, b.otherPct], [0, 0, 100]);
  b = jiminBreakdown([], isJimin);
  assert.equal(b.empty, true);
  assert.match(breakdownLabel(b), /Add songs/);
});

test("breakdown: unknown duration is estimated and marked", () => {
  const b = jiminBreakdown([song(1, "A"), { uri: id(2), name: "B", artist: "Other" }], isJimin);
  assert.equal(b.estimated, true);
  assert.equal(b.otherMs, 195000);
  assert.match(breakdownLabel(b), /~3 min/);
});

test("swap: replaces every copy in place, keeps length and other songs", () => {
  const list = [song(1, "WHO"), song(2, "B", "Other"), song(1, "WHO"), song(3, "C"), song(1, "WHO")];
  const target = song(9, "Like Crazy");
  const r = swapSong(list, id(1), target);
  assert.equal(r.swapped, 3);
  assert.equal(r.tracks.length, list.length);
  assert.deepEqual(names(r.tracks), ["Like Crazy", "B", "Like Crazy", "C", "Like Crazy"]);
  assert.equal(list[0].name, "WHO");
  assert.deepEqual(distinctSongs(list).map(d => [d.track.name, d.count]), [["WHO", 3], ["B", 1], ["C", 1]]);
});

test("swap: no-op when source equals target, missing, or no target", () => {
  const list = [song(1, "WHO"), song(2, "B", "Other")];
  assert.equal(swapSong(list, id(1), song(1, "WHO")).swapped, 0);
  assert.equal(swapSong(list, id(7), song(9, "Like Crazy")).swapped, 0);
  assert.equal(swapSong(list, id(1), null).swapped, 0);
  assert.deepEqual(names(swapSong(list, id(7), song(9, "Like Crazy")).tracks), ["WHO", "B"]);
});
