import test from "node:test";
import assert from "node:assert/strict";

import {
  buildTrackFocusPlaylist,
  focusPreviewTracks,
  focusPreviewUris,
  moveTrackAt,
  summarizeFocusTracks
} from "../src/studio-logic.js";
import { exportAsText, exportAsSpotifyUris } from "../src/export.js";

const song = (name, artist = "Jimin", n = 1) => ({
  id: String(n).padStart(22, "0"),
  uri: "spotify:track:" + String(n).padStart(22, "0"),
  name,
  artist,
  artists: [artist],
  duration_ms: 180000,
  is_playable: true
});
const WHO = song("WHO", "Jimin", 1);
const SMF = song("Set Me Free Pt.2", "Jimin", 2);
const RUN_BTS = song("Run BTS", "BTS", 3);
const BST = song("Blood Sweat & Tears", "BTS", 4);
const names = tracks => tracks.map(t => t.name);

// Tester setup: WHO x3 + Set Me Free Pt.2 as focus, Run BTS and Blood Sweat & Tears as support, 1 support between.
function testerPreview() {
  return buildTrackFocusPlaylist({
    focusItems: [{ track: WHO, copies: 3 }, { track: SMF, copies: 1 }],
    supportingTracks: [RUN_BTS, BST],
    placement: "distributed",
    supportingBetween: 1,
    cycleSupporting: true
  });
}

test("moveTrackAt moves an item to the target index and does not mutate the input", () => {
  const list = ["a", "b", "c", "d"];
  assert.deepEqual(moveTrackAt(list, 3, 1), ["a", "d", "b", "c"]);
  assert.deepEqual(moveTrackAt(list, 0, 2), ["b", "c", "a", "d"]);
  assert.deepEqual(list, ["a", "b", "c", "d"]);
});

test("moveTrackAt boundary checks: index 0 up, last index down, invalid indices return an unchanged copy", () => {
  const list = ["a", "b", "c"];
  for (const [from, to] of [[0, -1], [2, 3], [-1, 0], [5, 1], [1, 1], [1.5, 0], ["x", 0], [0, NaN], [undefined, 1]]) {
    const out = moveTrackAt(list, from, to);
    assert.deepEqual(out, list, `from=${from} to=${to}`);
    assert.notEqual(out, list);
  }
  assert.deepEqual(moveTrackAt(null, 0, 1), []);
});

test("moving Blood Sweat & Tears right after the second WHO repetition", () => {
  const auto = testerPreview();
  const before = names(auto.tracks);
  // Find the second WHO and a Blood Sweat & Tears elsewhere in the list
  const whoIdx = before.map((n, i) => (n === "WHO" ? i : -1)).filter(i => i >= 0);
  assert.ok(whoIdx.length >= 2, "needs at least two WHO copies: " + before.join(", "));
  const secondWho = whoIdx[1];
  const bstIdx = before.findIndex((n, i) => n === "Blood Sweat & Tears" && i !== secondWho + 1);
  assert.ok(bstIdx >= 0, "needs a Blood Sweat & Tears not already after the second WHO: " + before.join(", "));
  // Drop it on the row right after the second WHO (adjust if it sat before that spot)
  const target = bstIdx < secondWho ? secondWho : secondWho + 1;
  const moved = moveTrackAt(auto.tracks, bstIdx, target);
  const after = names(moved);
  const newSecondWho = after.map((n, i) => (n === "WHO" ? i : -1)).filter(i => i >= 0)[1];
  assert.equal(after[newSecondWho + 1], "Blood Sweat & Tears", after.join(", "));
  assert.equal(moved.length, auto.tracks.length);
  assert.deepEqual([...after].sort(), [...before].sort());
});

test("moving a focus song up or down in the preview keeps every copy", () => {
  const auto = testerPreview();
  const firstSmf = names(auto.tracks).indexOf("Set Me Free Pt.2");
  const up = moveTrackAt(auto.tracks, firstSmf, firstSmf - 1);
  assert.equal(names(up)[firstSmf - 1], "Set Me Free Pt.2");
  const down = moveTrackAt(up, firstSmf - 1, firstSmf);
  assert.deepEqual(names(down), names(auto.tracks));
  const summary = summarizeFocusTracks(up, { focusBreakdown: auto.focusBreakdown });
  assert.equal(summary.totalTracks, auto.totalTracks);
  assert.equal(summary.focusCopiesTotal, auto.focusCopiesTotal);
  assert.equal(summary.supportingCount, auto.supportingCount);
  assert.equal(summary.totalDurationMs, auto.totalDurationMs);
  assert.equal(summary.focusCopiesTotal, 4);
});

test("moving a focus song in the Focus Songs setup list changes the auto order", () => {
  const items = [{ track: WHO, copies: 2 }, { track: SMF, copies: 2 }];
  const opts = { supportingTracks: [], placement: "grouped", supportingBetween: 1, cycleSupporting: true };
  const before = names(buildTrackFocusPlaylist({ ...opts, focusItems: items }).tracks);
  assert.deepEqual(before, ["WHO", "WHO", "Set Me Free Pt.2", "Set Me Free Pt.2"]);
  const reordered = moveTrackAt(items, 1, 0);
  assert.equal(reordered[0].track.name, "Set Me Free Pt.2");
  assert.equal(reordered[0].copies, 2);
  const after = names(buildTrackFocusPlaylist({ ...opts, focusItems: reordered }).tracks);
  assert.deepEqual(after, ["Set Me Free Pt.2", "Set Me Free Pt.2", "WHO", "WHO"]);
  // moving the top item up does nothing
  assert.deepEqual(moveTrackAt(items, 0, -1), items);
});

test("reordering Supporting Songs changes the auto-generated preview order", () => {
  const opts = { focusItems: [{ track: WHO, copies: 4 }], placement: "distributed", supportingBetween: 1, cycleSupporting: true };
  const before = names(buildTrackFocusPlaylist({ ...opts, supportingTracks: [RUN_BTS, BST] }).tracks);
  const after = names(buildTrackFocusPlaylist({ ...opts, supportingTracks: moveTrackAt([RUN_BTS, BST], 1, 0) }).tracks);
  assert.deepEqual(before, ["WHO", "Run BTS", "WHO", "Blood Sweat & Tears", "WHO", "Run BTS", "WHO"]);
  assert.deepEqual(after, ["WHO", "Blood Sweat & Tears", "WHO", "Run BTS", "WHO", "Blood Sweat & Tears", "WHO"]);
});

test("Save to Spotify and Send to Playlist Creator use the custom preview order", () => {
  const auto = testerPreview();
  const before = names(auto.tracks);
  const whoIdx = before.map((n, i) => (n === "WHO" ? i : -1)).filter(i => i >= 0);
  const bstIdx = before.lastIndexOf("Blood Sweat & Tears");
  const customTracks = moveTrackAt(auto.tracks, bstIdx, whoIdx[1] + (bstIdx < whoIdx[1] ? 0 : 1));
  const custom = summarizeFocusTracks(customTracks, { focusBreakdown: auto.focusBreakdown });

  const savedUris = focusPreviewUris(custom);
  assert.deepEqual(savedUris, customTracks.map(t => t.uri));
  assert.equal(savedUris.filter(u => u === WHO.uri).length, 3, "WHO copies preserved");

  const creatorTracks = focusPreviewTracks(custom);
  assert.deepEqual(names(creatorTracks), names(customTracks));
  assert.notDeepEqual(names(creatorTracks), before);

  const text = exportAsText("Focus", custom.tracks);
  const textOrder = names(customTracks).map(n => text.indexOf(n));
  assert.ok(exportAsSpotifyUris(custom.tracks).split(/\s+/).filter(Boolean).join("\n").includes(savedUris[0]));
  assert.ok(textOrder.length > 0);
  const lines = text.split("\n").filter(l => /WHO|Set Me Free|Run BTS|Blood Sweat/.test(l));
  assert.deepEqual(lines.map(l => names(customTracks).find(n => l.includes(n) && !(n === "WHO" && /Set Me/.test(l)))), names(customTracks));
});

test("focusPreviewTracks and focusPreviewUris handle empty previews safely", () => {
  assert.deepEqual(focusPreviewTracks(null), []);
  assert.deepEqual(focusPreviewUris({ tracks: [] }), []);
  assert.deepEqual(focusPreviewUris({ tracks: [{ name: "manual", uri: null }] }), []);
});
