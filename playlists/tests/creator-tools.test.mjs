import test from "node:test";
import assert from "node:assert/strict";
import { jiminCatalogTracks } from "../src/jimin-catalog.js";
import {
  CREATOR_TEMPLATES, JIMIN_GROUPS, buildTemplateTracks, decodeTracklistLink, encodeTracklistLink,
  isVersionTitle, mixJiminWithOthers, moveItem, shuffleTracks, spreadSongCopies, tracksInGroup
} from "../src/creator-tools.js";

const cat = jiminCatalogTracks();
const names = ts => ts.map(t => t.name);

test("tracked list has 37 songs (34 site songs plus 3 WHO releases) and WHO stays in caps", () => {
  assert.equal(cat.length, 37);
  assert.equal(cat[0].name, "WHO");
});

test("title groups pick the right songs", () => {
  assert.deepEqual(names(tracksInGroup(cat, "who-remixes")), ["WHO - Rock Remix", "WHO - Acoustic Remix", "WHO - Shibuyakei Remix", "WHO - Funky Remix", "WHO - Beautiful Mind Remix"]);
  assert.equal(tracksInGroup(cat, "who").length, 10);
  assert.deepEqual(names(tracksInGroup(cat, "instrumentals")), ["WHO - Instrumental", "Like Crazy (Instrumental)", "With you - Instrumental"]);
  assert.equal(tracksInGroup(cat, "like-crazy").length, 5);
  assert.ok(JIMIN_GROUPS.every(g => tracksInGroup(cat, g.id).length > 0));
});

test("hide versions leaves main songs, including English Version and features", () => {
  const main = cat.filter(t => !isVersionTitle(t.name));
  assert.ok(main.every(t => !/remix\b|instrumental|sped up/i.test(t.name)));
  assert.ok(main.some(t => t.name === "WHO (Remixes ver.)"));
  assert.ok(main.some(t => t.name === "Like Crazy (English Version)"));
  assert.ok(main.some(t => /feat\./.test(t.name)));
  assert.equal(cat.length - main.length, 12);
});

test("mix places N other songs between Jimin songs and keeps leftovers", () => {
  const J = n => ({ name: "J" + n, artist: "Jimin", uri: "j" + n });
  const O = n => ({ name: "O" + n, artist: "Other", uri: "o" + n });
  const isJ = t => t.artist === "Jimin";
  const list = [J(1), J(2), O(1), O(2), O(3), J(3), O(4)];
  assert.deepEqual(names(mixJiminWithOthers(list, 1, isJ)), ["J1", "O1", "J2", "O2", "J3", "O3", "O4"]);
  assert.deepEqual(names(mixJiminWithOthers(list, 2, isJ)), ["J1", "O1", "O2", "J2", "O3", "O4", "J3"]);
  assert.deepEqual(names(mixJiminWithOthers(list, 0, isJ)), ["J1", "J2", "J3", "O1", "O2", "O3", "O4"]);
  assert.equal(mixJiminWithOthers(list, 1, isJ).length, list.length);
});

test("shuffle keeps every song and duplicate", () => {
  const list = [{ uri: "a" }, { uri: "a" }, { uri: "b" }, { uri: "c" }];
  const out = shuffleTracks(list, () => 0.42);
  assert.deepEqual(out.map(t => t.uri).sort(), ["a", "a", "b", "c"]);
  assert.equal(list.length, 4);
});

test("spread copies sets exact count, spreads them, keeps other duplicates", () => {
  const who = { name: "WHO", uri: "w" };
  const list = [{ uri: "a" }, { uri: "b" }, { uri: "b" }, { uri: "c" }, { uri: "d" }, { uri: "e" }, { uri: "f" }];
  const out = spreadSongCopies(list, who, 3);
  assert.equal(out.filter(t => t.uri === "w").length, 3);
  assert.equal(out.length, 10);
  assert.equal(out.filter(t => t.uri === "b").length, 2);
  const pos = out.map((t, i) => t.uri === "w" ? i : -1).filter(i => i >= 0);
  assert.ok(pos[1] - pos[0] >= 2 && pos[2] - pos[1] >= 2, "copies are spread: " + pos);
  const fewer = spreadSongCopies([...out, { ...who }], who, 2);
  assert.equal(fewer.filter(t => t.uri === "w").length, 2);
  assert.equal(fewer.length, 9);
  const onlyWho = spreadSongCopies([], who, 4);
  assert.equal(onlyWho.length, 4);
});

test("moveItem reorders without losing songs", () => {
  assert.deepEqual(moveItem([1, 2, 3, 4], 3, 0), [4, 1, 2, 3]);
  assert.deepEqual(moveItem([1, 2, 3, 4], 0, 2), [2, 3, 1, 4]);
});

test("share link round-trips order and duplicates", () => {
  const list = [cat[0], cat[0], { uri: "", name: "Typed", artist: "Someone", album: "", duration_ms: 1000 }, cat[7]];
  const code = encodeTracklistLink("My 지민 list", list);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  const back = decodeTracklistLink(code);
  assert.equal(back.name, "My 지민 list");
  assert.deepEqual(names(back.tracks), names(list));
  assert.equal(back.tracks[0].id, cat[0].id);
  assert.equal(decodeTracklistLink("not-valid!!"), null);
});

test("templates use only tracked songs and keep WHO repeats", () => {
  const ids = new Set(cat.map(t => t.id));
  for (const tp of CREATOR_TEMPLATES) {
    const tracks = buildTemplateTracks(tp, cat);
    assert.ok(tracks.length > 0, tp.id);
    assert.ok(tracks.every(t => ids.has(t.id)), tp.id);
  }
  const who = buildTemplateTracks(CREATOR_TEMPLATES.find(t => t.id === "who-focus"), cat);
  assert.equal(who.length, 12);
  assert.equal(who.filter(t => t.name === "WHO").length, 6);
  assert.equal(buildTemplateTracks(CREATOR_TEMPLATES.find(t => t.id === "all-jimin"), cat).length, 37);
});

import { mergeJiminDetails } from "../src/jimin-catalog.js";

test("signed-in details keep tracked titles even when Spotify names are placeholders or missing", () => {
  const details = new Map();
  cat.forEach((t, i) => {
    if (i === 0) details.set(t.id, { ...t, name: "Who", album: "MUSE", duration_ms: 166000, image: "https://i.scdn.co/image/x" });
    else if (i % 3 === 0) { /* missing details */ }
    else details.set(t.id, { ...t, name: i % 2 ? "Track" : "", album: i % 5 ? "MUSE" : "", duration_ms: i % 5 ? 180000 : 0, image: "" });
  });
  const merged = mergeJiminDetails(cat, details);
  assert.deepEqual(merged.map(t => t.name), cat.map(t => t.name));
  assert.equal(merged[0].album, "MUSE");
  assert.equal(merged[0].image, "https://i.scdn.co/image/x");
  assert.equal(merged[1].album, "MUSE");
  assert.equal(merged[1].duration_ms, 180000);
  assert.ok(merged.every(t => t.uri === `spotify:track:${t.id}` && t.fromJiminCatalog));
});
