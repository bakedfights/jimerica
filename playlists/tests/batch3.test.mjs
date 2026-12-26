import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  DNU_KEY,
  RECENT_KEY,
  RECENT_LIMIT,
  addDoNotUse,
  artistSpacingSummary,
  checkArtistSpacing,
  clearRecent,
  doNotUseReason,
  fixArtistSpacing,
  isLocked,
  keepLockedInPlace,
  loadDoNotUse,
  loadRecent,
  lockedCount,
  rememberRecent,
  removeDoNotUse,
  setLockedAt,
  shuffleKeepingLocked,
  skippedNote,
  spaceFocusSupportingArtists,
  splitDoNotUse
} from "../src/batch3-tools.js";
import { cleanCreatorDraft, loadDraft, saveDraft, saveTemplate, listTemplates } from "../src/studio-drafts.js";
import { buildTrackFocusPlaylist } from "../src/studio-logic.js";
import { jiminCatalogTracks } from "../src/jimin-catalog.js";

function mem() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
}

const song = (name, artist, extra = {}) => ({ id: "id-" + name.replace(/\W/g, ""), uri: "spotify:track:id-" + name.replace(/\W/g, ""), name, artist, artists: [artist], duration_ms: 200000, ...extra });
const isJimin = (t) => String(t.artist || "").split(",")[0].trim() === "Jimin";
const names = (list) => list.map(t => t.name + (t.locked ? "*" : ""));

/* ---------- Lock songs in place ---------- */

test("lock: setLockedAt locks and unlocks only the chosen rows", () => {
  const list = [song("A", "SZA"), song("B", "BTS"), song("C", "IU")];
  const locked = setLockedAt(list, [1], true);
  assert.deepEqual(locked.map(isLocked), [false, true, false]);
  assert.equal(lockedCount(locked), 1);
  assert.deepEqual(setLockedAt(locked, [1], false).map(isLocked), [false, false, false]);
  assert.equal(list[1].locked, undefined, "original list is not changed");
});

test("lock: shuffle keeps locked songs at their exact index and keeps every song", () => {
  for (let trial = 0; trial < 300; trial++) {
    const n = 3 + Math.floor(Math.random() * 10);
    const list = Array.from({ length: n }, (_, i) => song("S" + i, "A" + (i % 3), Math.random() < 0.3 ? { locked: true } : {}));
    const out = shuffleKeepingLocked(list);
    assert.equal(out.length, n);
    list.forEach((t, i) => { if (t.locked) { assert.equal(out[i].name, t.name); assert.equal(out[i].locked, true); } });
    out.forEach((t, i) => { if (!list[i].locked) assert.ok(!t.locked); });
    assert.deepEqual(out.map(t => t.name).sort(), list.map(t => t.name).sort());
  }
});

test("lock: repeated copies, with only one copy locked, stay pinned correctly", () => {
  const list = [song("WHO", "Jimin"), song("X", "SZA", { locked: true }), song("WHO", "Jimin", { locked: true }), song("Y", "BTS"), song("X", "SZA")];
  for (let trial = 0; trial < 100; trial++) {
    const out = shuffleKeepingLocked(list);
    assert.equal(out[1].name, "X");
    assert.equal(out[2].name, "WHO");
    assert.deepEqual(names(out).sort(), names(list).sort());
  }
});

test("lock: keepLockedInPlace puts a reordered list back around locked songs", () => {
  const before = [song("A", "SZA"), song("B", "BTS", { locked: true }), song("C", "IU"), song("D", "BTS")];
  const after = [song("D", "BTS"), song("C", "IU"), song("B", "BTS", { locked: true }), song("A", "SZA")];
  assert.deepEqual(names(keepLockedInPlace(before, after)), ["D", "B*", "C", "A"]);
  const none = [song("A", "SZA"), song("B", "BTS")];
  assert.deepEqual(names(keepLockedInPlace(none, [none[1], none[0]])), ["B", "A"]);
});

test("lock: locked state survives drafts and personal templates", () => {
  const storage = mem();
  const tracks = [song("A", "SZA"), song("B", "BTS", { locked: true })];
  const data = { tracks, name: "Mine", description: "", note: "", privacy: "false", category: "", imported: null };
  assert.equal(cleanCreatorDraft(data).tracks[1].locked, true);
  assert.equal(cleanCreatorDraft(data).tracks[0].locked, undefined);
  saveDraft("creator", data, storage);
  assert.equal(loadDraft("creator", storage).data.tracks[1].locked, true);
  saveTemplate({ name: "Locked one", kind: "creator", data }, storage);
  assert.equal(listTemplates(storage)[0].data.tracks[1].locked, true);
});

/* ---------- Artist spacing ---------- */

test("artist spacing: flags back-to-back songs by the same supporting artist, not Jimin songs", () => {
  const list = [song("a", "SZA"), song("b", "SZA"), song("c", "Jimin"), song("d", "Jimin"), song("e", "BTS"), song("f", "IU"), song("g", "BTS"), song("h", "BTS")];
  const res = checkArtistSpacing(list, isJimin);
  assert.deepEqual(res.pairs.map(p => [p.artist, p.a, p.b]), [["SZA", 1, 2], ["BTS", 7, 8]]);
  assert.match(artistSpacingSummary(res, list), /^2 pairs of songs/);
  assert.match(artistSpacingSummary(checkArtistSpacing([song("c", "Jimin"), song("d", "Jimin")], isJimin), list), /looks good/);
  assert.match(artistSpacingSummary(checkArtistSpacing([], isJimin), []), /Add songs/);
});

test("artist spacing: fix separates same-artist songs, keeps Jimin songs and locked songs in place", () => {
  const list = [song("a", "SZA"), song("b", "SZA"), song("j", "Jimin"), song("c", "BTS"), song("d", "BTS"), song("e", "IU"), song("f", "SZA", { locked: true }), song("g", "The Weeknd")];
  const out = fixArtistSpacing(list, isJimin);
  assert.equal(checkArtistSpacing(out, isJimin).pairs.length, 0);
  assert.equal(out[2].name, "j");
  assert.equal(out[6].name, "f");
  assert.equal(out[6].locked, true);
  assert.deepEqual(out.map(t => t.name).sort(), list.map(t => t.name).sort());
});

test("artist spacing: fix never moves locked songs even when that leaves a pair", () => {
  const list = [song("a", "SZA", { locked: true }), song("b", "SZA", { locked: true }), song("c", "SZA")];
  const out = fixArtistSpacing(list, isJimin);
  assert.equal(out[0].name, "a");
  assert.equal(out[1].name, "b");
  assert.deepEqual(out.map(t => t.name).sort(), ["a", "b", "c"]);
});

test("artist spacing: Track Focus interleaving avoids the same supporting artist back-to-back", () => {
  const focus = jiminCatalogTracks().find(t => t.name === "WHO");
  const supporting = [song("k1", "SZA"), song("k2", "SZA"), song("d1", "BTS"), song("e1", "Billie Eilish")];
  const built = buildTrackFocusPlaylist({ focusItems: [{ track: focus, copies: 4 }], supportingTracks: supporting, placement: "distributed", supportingBetween: 3, cycleSupporting: true });
  const runs = (tracks) => {
    let bad = 0;
    for (let i = 1; i < tracks.length; i++) {
      if (tracks[i].role !== "focus" && tracks[i - 1].role !== "focus" && tracks[i].artist === tracks[i - 1].artist) bad++;
    }
    return bad;
  };
  assert.ok(runs(built.tracks) > 0, "plain interleaving puts SZA songs back-to-back");
  const spaced = spaceFocusSupportingArtists(built.tracks, isJimin);
  assert.equal(runs(spaced), 0);
  assert.deepEqual(spaced.map(t => t.role), built.tracks.map(t => t.role), "focus songs stay in their spots");
  built.tracks.forEach((t, i) => { if (t.role === "focus") assert.equal(spaced[i].name, t.name); });
  assert.deepEqual(spaced.map(t => t.name).sort(), built.tracks.map(t => t.name).sort());
});

test("artist spacing: a run with only one supporting artist is left as it is", () => {
  const run = [song("F", "Jimin", { role: "focus" }), song("k1", "SZA", { role: "supporting" }), song("k2", "SZA", { role: "supporting" })];
  assert.deepEqual(spaceFocusSupportingArtists(run, isJimin).map(t => t.name), ["F", "k1", "k2"]);
});

/* ---------- Recently used songs ---------- */

test("recent: newest first, deduped by track ID or title, capped at 15", () => {
  const storage = mem();
  assert.equal(RECENT_LIMIT, 15);
  rememberRecent([song("A", "SZA"), song("B", "BTS")], storage);
  let list = loadRecent(storage);
  assert.deepEqual(list.map(t => t.name), ["B", "A"]);
  rememberRecent([song("A", "SZA")], storage);
  list = loadRecent(storage);
  assert.deepEqual(list.map(t => t.name), ["A", "B"]);
  rememberRecent([{ name: "Manual Song", artist: "Someone" }, { name: "manual song", artist: "Other" }], storage);
  list = loadRecent(storage);
  assert.equal(list.filter(t => t.name.toLowerCase() === "manual song").length, 1);
  rememberRecent(Array.from({ length: 20 }, (_, i) => song("N" + i, "X")), storage);
  list = loadRecent(storage);
  assert.equal(list.length, 15);
  assert.equal(list[0].name, "N19");
  assert.ok(storage.getItem(RECENT_KEY));
  assert.deepEqual(clearRecent(storage), []);
  assert.deepEqual(loadRecent(storage), []);
});

test("recent: locked flag is not carried into history and broken storage is ignored", () => {
  const storage = mem();
  rememberRecent([song("A", "SZA", { locked: true, role: "supporting" })], storage);
  const [a] = loadRecent(storage);
  assert.equal(a.locked, undefined);
  assert.equal(a.role, undefined);
  storage.setItem(RECENT_KEY, "{not json");
  assert.deepEqual(loadRecent(storage), []);
});

/* ---------- Do-not-use list ---------- */

test("do-not-use: add songs and artists, no duplicates, remove, persisted", () => {
  const storage = mem();
  let res = addDoNotUse({ ...song("Kill Bill", "SZA"), type: "song" }, storage);
  assert.equal(res.added, true);
  res = addDoNotUse({ ...song("Kill Bill", "SZA"), type: "song" }, storage);
  assert.equal(res.duplicate, true);
  res = addDoNotUse({ type: "artist", name: "BTS" }, storage);
  assert.equal(res.list.length, 2);
  assert.equal(loadDoNotUse(storage).length, 2);
  assert.ok(storage.getItem(DNU_KEY));
  const left = removeDoNotUse(0, storage);
  assert.deepEqual(left.map(e => e.name), ["BTS"]);
});

test("do-not-use: matches songs by ID or title and artists by any credited artist", () => {
  const list = [{ type: "song", ...song("Kill Bill", "SZA") }, { type: "artist", name: "bts" }, { type: "song", name: "Typed Song", artist: "" }];
  assert.equal(doNotUseReason(song("Kill Bill", "SZA"), list), "song");
  assert.equal(doNotUseReason({ name: "kill bill", artist: "SZA" }, list), "song");
  assert.equal(doNotUseReason(song("Dynamite", "BTS"), list), "artist");
  assert.equal(doNotUseReason({ name: "Filter", artist: "BTS, Jimin", artists: ["BTS", "Jimin"] }, list), "artist");
  assert.equal(doNotUseReason({ name: "Typed Song", artist: "Anyone" }, list), "song");
  assert.equal(doNotUseReason(song("Espresso", "Sabrina Carpenter"), list), "");
  const split = splitDoNotUse([song("Kill Bill", "SZA"), song("Dynamite", "BTS"), song("Espresso", "Sabrina Carpenter")], list);
  assert.deepEqual(split.kept.map(t => t.name), ["Espresso"]);
  assert.equal(split.skipped.length, 2);
  assert.equal(skippedNote(1), "Skipped 1 song on your Do-not-use list.");
  assert.equal(skippedNote(2), "Skipped 2 songs on your Do-not-use list.");
  assert.equal(skippedNote(0), "");
});

/* ---------- Page wiring ---------- */

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");

test("page: Batch 3 controls are in Playlist Creator and Track Focus", () => {
  for (const id of ["btn-creator-redo", "btn-focus-support-redo", "btn-creator-fix-artist-spacing", "creator-artist-spacing-status",
    "creator-recent", "focus-recent", "btn-creator-clear-recent", "btn-focus-clear-recent", "creator-dnu", "focus-dnu",
    "creator-dnu-song", "creator-dnu-artist", "focus-dnu-song", "focus-dnu-artist"]) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(html.indexOf('id="creator-artist-spacing-block"') > html.indexOf('id="creator-spacing-block"'), "artist spacing sits after the streaming spacing check");
  assert.match(app, /data-cr-lock=/);
  assert.match(app, /data-bulk="lock"/);
  assert.match(app, /data-bulk="unlock"/);
  assert.match(app, /shuffleKeepingLocked\(/);
  assert.match(app, /keepLockedInPlace\(list, mixJiminWithOthers/);
  assert.match(app, /keepLockedInPlace\(list, spaceOutTracks/);
  assert.match(app, /spaceFocusSupportingArtists\(builtPreview\.tracks/);
  assert.match(app, /On your Do-not-use list/);
});

test("page: WHO stays in all caps in the new Batch 3 code", () => {
  const b3 = readFileSync(new URL("../src/batch3-tools.js", import.meta.url), "utf8");
  assert.doesNotMatch(b3, /\bWho\b/);
  const added = html.split("\n").filter(l => /Recently used|Do-not-use|Artist spacing|Locked|Redo/.test(l));
  assert.ok(added.length > 5);
  assert.doesNotMatch(added.join("\n"), /\bWho\b/);
});
