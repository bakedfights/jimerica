import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  QUICK_BUILD_GAP,
  SPLIT_LENGTH_HOURS,
  SPLIT_SONG_LIMITS,
  SUGGESTION_VARIANTS,
  VERSION_FAMILIES,
  clampVersionCount,
  familyVersions,
  lengthLabelFromMs,
  makeVersions,
  partName,
  planQuickBuild,
  quickBuildSupportPool,
  rotateFocusVersions,
  rotationCounts,
  splitIntoParts,
  suggestNameAndDescription,
  tidySuggestion,
  versionFamilyOf,
  versionName
} from "../src/batch4-tools.js";
import { jiminCatalogTracks } from "../src/jimin-catalog.js";
import { DEMO_CATALOG } from "../src/mock-spotify.js";
import { buildTrackFocusPlaylist } from "../src/studio-logic.js";
import { creatorKey } from "../src/creator-tools.js";
import { doNotUseReason } from "../src/batch3-tools.js";

const catalog = jiminCatalogTracks();
const byName = (n) => catalog.find(t => t.name === n);
const who = byName("WHO");
const key = (t) => creatorKey(t);
const song = (name, artist = "Someone", duration_ms = 200000) => ({ name, artist, artists: [artist], uri: "spotify:track:" + name.replace(/\W/g, "").padEnd(22, "x").slice(0, 22), duration_ms });

/* ---------- Version rotator ---------- */

test("rotator: WHO family has the 4 main WHO releases plus the 6 remix versions", () => {
  const names = familyVersions(who, catalog).map(t => t.name);
  assert.equal(names.length, 10);
  assert.ok(names.includes("WHO (Remixes ver.)"));
  assert.ok(names.includes("WHO - Acoustic Remix"));
  assert.ok(names.includes("WHO - Beautiful Mind Remix"));
});

test("rotator: Like Crazy, With you, Angel Pt. 1 and Angel Pt. 2 families; songs with one version have none", () => {
  assert.equal(familyVersions(byName("Like Crazy (UK Garage Remix)"), catalog).length, 5);
  assert.equal(familyVersions(byName("With you - Instrumental"), catalog).length, 2);
  assert.equal(familyVersions(byName("Angel Pt. 2 - Sped Up"), catalog).length, 3);
  assert.equal(familyVersions(byName("Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up"), catalog).length, 3);
  assert.equal(versionFamilyOf(byName("Promise")), null);
  assert.equal(familyVersions(byName("Promise"), catalog).length, 0);
  assert.equal(VERSION_FAMILIES.length, 5);
});

function whoFocusPreview(copies = 6) {
  const support = [song("A"), song("B"), song("C")];
  return buildTrackFocusPlaylist({ focusItems: [{ track: who, copies }], supportingTracks: support, placement: "distributed", supportingBetween: 3, cycleSupporting: true }).tracks;
}

test("rotator: consecutive focus spots cycle across the chosen versions and supporting songs stay put", () => {
  const tracks = whoFocusPreview(6);
  const versions = familyVersions(who, catalog);
  const chosen = [versions[0], versions[5], versions[8]].map(key);
  const out = rotateFocusVersions(tracks, { who: { enabled: true, keys: chosen } }, catalog);
  const focus = out.filter(t => t.role === "focus").map(t => t.name);
  assert.deepEqual(focus, ["WHO", "WHO - Acoustic Remix", "WHO - Funky Remix", "WHO", "WHO - Acoustic Remix", "WHO - Funky Remix"]);
  for (let i = 1; i < focus.length; i++) assert.notEqual(focus[i], focus[i - 1]);
  out.forEach((t, i) => { if (t.role !== "focus") assert.equal(t.name, tracks[i].name); });
  assert.deepEqual(rotationCounts(out).map(c => c.count), [2, 2, 2]);
});

test("rotator: off, or fewer than 2 versions ticked, leaves the playlist unchanged", () => {
  const tracks = whoFocusPreview(4);
  const versions = familyVersions(who, catalog);
  assert.deepEqual(rotateFocusVersions(tracks, { who: { enabled: false, keys: versions.map(key) } }, catalog).map(t => t.name), tracks.map(t => t.name));
  assert.deepEqual(rotateFocusVersions(tracks, { who: { enabled: true, keys: [key(versions[3])] } }, catalog).map(t => t.name), tracks.map(t => t.name));
  assert.deepEqual(rotateFocusVersions(tracks, null, catalog).map(t => t.name), tracks.map(t => t.name));
});

test("rotator: rotated versions carry their own Spotify URI and keep the focus role", () => {
  const tracks = whoFocusPreview(3);
  const versions = familyVersions(who, catalog);
  const out = rotateFocusVersions(tracks, { who: { enabled: true, keys: versions.map(key) } }, catalog);
  const focus = out.filter(t => t.role === "focus");
  assert.equal(focus[1].uri, versions[1].uri);
  assert.equal(focus[2].name, "WHO (WONDER ver.)");
  assert.ok(focus.every(t => t.role === "focus"));
});

test("rotator: Creator slots are the copies of the repeat song's family, and locked songs stay", () => {
  const acoustic = byName("WHO - Acoustic Remix");
  const list = [song("Dynamite", "BTS"), { ...who }, song("Kill Bill", "SZA"), { ...who, locked: true }, song("Espresso", "Sabrina Carpenter"), { ...acoustic }];
  const versions = familyVersions(who, catalog);
  const out = rotateFocusVersions(list, { who: { enabled: true, keys: [key(who), key(acoustic)] } }, catalog, t => versionFamilyOf(t) && versionFamilyOf(t).id === "who");
  assert.equal(out[1].name, "WHO");
  assert.equal(out[3].name, "WHO", "locked copy stays WHO");
  assert.equal(out[5].name, "WHO - Acoustic Remix");
  assert.equal(out[0].name, "Dynamite");
  assert.equal(versions.length, 10);
});

/* ---------- Quick build ---------- */

test("quick build: supporting pool prefers favorites, then recently used, then current supporting songs, then defaults", () => {
  const pool = quickBuildSupportPool({
    focusTrack: who,
    favorites: [song("Fav Song", "Fav Artist")],
    recent: [song("Recent Song", "Recent Artist"), song("Fav Song", "Fav Artist")],
    current: [song("Current Song", "Current Artist")],
    catalog,
    demo: DEMO_CATALOG,
    doNotUse: [],
    isBlocked: (t, l) => Boolean(doNotUseReason(t, l))
  });
  const names = pool.songs.map(t => t.name);
  assert.deepEqual(names.slice(0, 3), ["Fav Song", "Recent Song", "Current Song"]);
  assert.ok(names.includes("Like Crazy"));
  assert.ok(names.includes("Dynamite"));
  assert.equal(new Set(names).size, names.length, "no duplicates");
});

test("quick build: skips the focus song, other WHO versions, remixes and the Do-not-use list in defaults", () => {
  const dnu = [{ type: "song", name: "Dynamite", artist: "BTS" }, { type: "artist", name: "SZA" }];
  const pool = quickBuildSupportPool({ focusTrack: who, catalog, demo: DEMO_CATALOG, doNotUse: dnu, isBlocked: (t, l) => Boolean(doNotUseReason(t, l)) });
  const names = pool.songs.map(t => t.name);
  assert.ok(!names.includes("WHO"));
  assert.ok(!names.some(n => /^WHO\b/.test(n)), names.join(", "));
  assert.ok(!names.includes("Like Crazy (Instrumental)"));
  assert.ok(!names.includes("Dynamite"));
  assert.ok(!names.includes("Kill Bill"));
  assert.ok(!names.includes("Filter"));
  assert.ok(!names.includes("Serendipity (Full Length Edition)"));
  assert.ok(!names.some(n => /Region-Locked/.test(n)));
  assert.equal(pool.skipped, 2);
});

test("quick build: a favorite on the Do-not-use list is skipped too", () => {
  const pool = quickBuildSupportPool({ focusTrack: who, favorites: [song("Blocked", "X")], catalog: [], demo: [], doNotUse: [{ type: "artist", name: "X" }], isBlocked: (t, l) => Boolean(doNotUseReason(t, l)) });
  assert.equal(pool.songs.length, 0);
  assert.equal(pool.skipped, 1);
});

test("quick build: copy counts grow with the target length and land near it, with 3 supporting songs between copies", () => {
  const pool = quickBuildSupportPool({ focusTrack: who, catalog, demo: DEMO_CATALOG }).songs;
  const focusTrack = { ...who, duration_ms: 171000 };
  const withDur = pool.map(t => ({ ...t, duration_ms: t.duration_ms || 200000 }));
  let last = 0;
  for (const h of [1, 2, 4, 8]) {
    const plan = planQuickBuild({ focusTrack, hours: h, pool: withDur });
    assert.ok(plan.copies > last, "copies grow for " + h + " hr");
    last = plan.copies;
    assert.equal(plan.gap, QUICK_BUILD_GAP);
    const built = buildTrackFocusPlaylist({ focusItems: [{ track: focusTrack, copies: plan.copies }], supportingTracks: plan.supporting, placement: "distributed", supportingBetween: plan.gap, cycleSupporting: true });
    const ratio = built.totalDurationMs / (h * 3600000);
    assert.ok(ratio > 0.85 && ratio < 1.15, h + " hr ratio " + ratio.toFixed(2));
    const idx = built.tracks.map((t, i) => t.role === "focus" ? i : -1).filter(i => i >= 0);
    for (let i = 1; i < idx.length; i++) assert.ok(idx[i] - idx[i - 1] - 1 >= 3, "streaming spacing");
  }
});

test("quick build: with no supporting songs it still plans focus copies", () => {
  const plan = planQuickBuild({ focusTrack: { ...who, duration_ms: 180000 }, hours: 1, pool: [] });
  assert.equal(plan.gap, 0);
  assert.equal(plan.copies, 20);
  assert.equal(plan.supporting.length, 0);
});

/* ---------- Suggested names and descriptions ---------- */

test("suggest: names and descriptions fit the focus song, length and track count", () => {
  const tracks = Array.from({ length: 24 }, (_, i) => ({ name: i % 4 === 0 ? "WHO" : "Song " + i, album: i % 4 === 0 ? "MUSE" : "", duration_ms: 300000 }));
  const s0 = suggestNameAndDescription({ focusNames: ["WHO"], tracks, durationMs: 7200000, copies: 6, hour: 23 }, 0);
  assert.equal(s0.name, "WHO 2-Hour Streaming Mix");
  const names = new Set();
  const descs = new Set();
  for (let v = 0; v < SUGGESTION_VARIANTS; v++) {
    const s = suggestNameAndDescription({ focusNames: ["Who"], tracks, durationMs: 7200000, copies: 6, hour: 23 }, v);
    names.add(s.name);
    descs.add(s.description);
    assert.doesNotMatch(s.name + " " + s.description, /\bWho\b/);
    assert.doesNotMatch(s.name + " " + s.description, /,\s+and\b/);
    assert.doesNotMatch(s.name + " " + s.description, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    assert.doesNotMatch(s.name, /\b1 songs\b/);
  }
  assert.ok(names.size >= 5, "varied names: " + [...names].join(" | "));
  assert.ok(descs.size >= 4, "varied descriptions");
  assert.ok([...names].some(n => /Late Night MUSE/.test(n)));
});

test("suggest: length labels and tidy rules", () => {
  assert.equal(lengthLabelFromMs(3600000), "1-Hour");
  assert.equal(lengthLabelFromMs(4 * 3600000), "4-Hour");
  assert.equal(lengthLabelFromMs(20 * 60000), "20-Minute");
  assert.equal(lengthLabelFromMs(0), "");
  assert.equal(tidySuggestion("Who and friends, and more 🎵"), "WHO and friends and more");
  const one = suggestNameAndDescription({ focusNames: ["Like Crazy"], tracks: [{ name: "Like Crazy", duration_ms: 60000 }], copies: 1 }, 3);
  assert.doesNotMatch(one.name, /1 songs/);
});

/* ---------- Several versions at once ---------- */

test("versions: 2 to 5 versions, Version 1 is the current order, all different, focus spots unchanged", () => {
  const tracks = whoFocusPreview(6);
  assert.equal(clampVersionCount(9), 5);
  assert.equal(clampVersionCount(1), 2);
  const vs = makeVersions(tracks, 5, { isFixed: t => t.role === "focus" });
  assert.equal(vs.length, 5);
  assert.deepEqual(vs[0].map(t => t.name), tracks.map(t => t.name));
  const sigs = new Set(vs.map(v => v.map(t => t.name).join("|")));
  assert.equal(sigs.size, 5);
  for (const v of vs) {
    assert.equal(v.length, tracks.length);
    v.forEach((t, i) => { if (tracks[i].role === "focus") { assert.equal(t.role, "focus"); assert.equal(t.name, tracks[i].name); } });
    assert.deepEqual(v.filter(t => t.role !== "focus").map(t => t.name).sort(), tracks.filter(t => t.role !== "focus").map(t => t.name).sort());
  }
});

test("versions: locked songs keep their spots", () => {
  const tracks = [song("L1"), { ...song("Locked"), locked: true }, song("L3"), song("L4"), song("L5"), song("L6")];
  const vs = makeVersions(tracks, 4);
  assert.ok(vs.length >= 2);
  for (const v of vs) assert.equal(v[1].name, "Locked");
});

test("versions: too few movable songs gives just the current order", () => {
  const vs = makeVersions([song("A"), song("B")], 3, { isFixed: t => t.name === "A" });
  assert.equal(vs.length, 1);
});

test("versions: names like WHO Focus #1", () => {
  assert.equal(versionName("", "Who", 0), "WHO Focus #1");
  assert.equal(versionName("My Mix", "WHO", 2), "My Mix #3");
});

/* ---------- Split into parts ---------- */

const long = Array.from({ length: 60 }, (_, i) => ({ name: "S" + i, artist: i % 3 === 0 ? "Jimin" : "Other", artists: [i % 3 === 0 ? "Jimin" : "Other"], uri: "u" + i, duration_ms: 200000 }));
const isJimin = (t) => t.artist === "Jimin";

test("split: by length gives evenly balanced parts that follow the target", () => {
  assert.deepEqual(SPLIT_LENGTH_HOURS, [1, 2, 3]);
  // 60 songs x 200 s = 200 min
  const parts = splitIntoParts(long, { mode: "length", hours: 1 }, isJimin);
  assert.equal(parts.length, 4);
  const counts = parts.map(p => p.count);
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, counts.join(","));
  assert.equal(parts.flatMap(p => p.tracks.map(t => t.name)).join(","), long.map(t => t.name).join(","), "order kept");
  for (const p of parts) assert.ok(p.durationMs <= 3600000);
  const two = splitIntoParts(long, { mode: "length", hours: 2 }, isJimin);
  assert.equal(two.length, 2);
});

test("split: by most songs per part balances parts and never goes over the limit", () => {
  assert.deepEqual(SPLIT_SONG_LIMITS, [25, 50, 100]);
  const parts = splitIntoParts(long, { mode: "songs", maxSongs: 25 }, isJimin);
  assert.deepEqual(parts.map(p => p.count), [20, 20, 20]);
  const p50 = splitIntoParts(long, { mode: "songs", maxSongs: 50 }, isJimin);
  assert.deepEqual(p50.map(p => p.count), [30, 30]);
  assert.equal(splitIntoParts(long, { mode: "songs", maxSongs: 100 }, isJimin).length, 1);
});

test("split: part stats include runtime and Jimin share; empty playlist gives no parts", () => {
  const parts = splitIntoParts(long, { mode: "songs", maxSongs: 25 }, isJimin);
  assert.equal(parts[0].durationMs, 20 * 200000);
  assert.equal(parts[0].jiminCount, 7);
  assert.equal(parts[0].jiminPct, 35);
  assert.deepEqual(splitIntoParts([], { mode: "length", hours: 1 }, isJimin), []);
  assert.equal(partName("", 0), "Playlist Part 1");
  assert.equal(partName("WHO Mix", 1), "WHO Mix Part 2");
});

/* ---------- Page wiring ---------- */

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");

test("page: Batch 4 controls are in Track Focus and Playlist Creator", () => {
  for (const id of ["quick-build", "quick-build-song", "quick-build-length", "btn-quick-build", "btn-quick-build-undo",
    "focus-rotator", "focus-rotate-toggle", "focus-rotator-versions", "creator-rotator", "creator-rotate-toggle",
    "btn-creator-suggest", "btn-creator-suggest-another", "btn-focus-suggest", "btn-focus-suggest-another",
    "focus-versions-tool", "focus-versions-count", "btn-focus-make-versions", "btn-focus-versions-save-all", "btn-focus-versions-save-one", "btn-focus-versions-copy", "btn-focus-versions-csv",
    "creator-split-tool", "creator-split-mode", "btn-creator-split", "btn-creator-split-save-all", "btn-creator-split-save-one", "btn-creator-split-copy", "btn-creator-split-csv"]) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(html.indexOf('id="quick-build"') > html.indexOf('id="milestone-picks"'), "Quick build sits below Milestone Picks");
  assert.ok(html.indexOf('id="creator-split-tool"') > html.indexOf("More playlist options"), "Split sits under More playlist options");
  assert.ok(html.indexOf('id="creator-rotator"') > html.indexOf("Repeat a song for streaming"), "Creator rotator sits in the repeat section");
  assert.match(html, /Suggest name &amp; description/);
  assert.match(html, /Try another/);
  assert.match(app, /initBatch4\(\)/);
  assert.match(app, /applyFocusRotation\(\)/);
});

test("page: Batch 4 wording is natural, has no emojis and keeps WHO in caps", () => {
  const b4 = readFileSync(new URL("../src/batch4-tools.js", import.meta.url), "utf8");
  const start = html.indexOf('id="quick-build"');
  const chunks = [b4, html.slice(start, html.indexOf("</section>", start))];
  for (const c of chunks) {
    assert.doesNotMatch(c, /\bWho\b/);
    assert.doesNotMatch(c, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  }
  const labels = ["Quick build", "Rotate versions", "Make several versions", "Split into parts", "Save all parts"];
  for (const l of labels) assert.ok(html.includes(l), l);
});
