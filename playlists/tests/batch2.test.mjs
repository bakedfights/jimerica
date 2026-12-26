import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  FAVORITES_KEY,
  QUICK_PACKS,
  addMissingSongs,
  favoriteKey,
  isFavorite,
  loadFavorites,
  manualTrackFromLine,
  matchPastedLines,
  moveSelectedDown,
  moveSelectedUp,
  packTracks,
  pasteSummary,
  pickSearchMatch,
  removeSelected,
  splitPastedLines,
  spotifyTrackIdFromLine,
  toggleFavorite
} from "../src/batch2-tools.js";
import { jiminCatalogTracks } from "../src/jimin-catalog.js";
import { DEMO_CATALOG } from "../src/mock-spotify.js";

const catalog = jiminCatalogTracks();
const match = (text) => matchPastedLines(text, { jiminCatalog: catalog, otherPool: DEMO_CATALOG });
function mem() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
    map
  };
}

/* ---------- Paste a list ---------- */

test("paste: reads Spotify track IDs from links, intl links and URIs", () => {
  assert.equal(spotifyTrackIdFromLine("https://open.spotify.com/track/10I5rhhFoWZDIN3kEc6Dbo?si=abc"), "10I5rhhFoWZDIN3kEc6Dbo");
  assert.equal(spotifyTrackIdFromLine("https://open.spotify.com/intl-de/track/3LWVXp636uLT356Rj08Jaz"), "3LWVXp636uLT356Rj08Jaz");
  assert.equal(spotifyTrackIdFromLine("spotify:track:6qafqn8bBMy7t5c5WqpyRk"), "6qafqn8bBMy7t5c5WqpyRk");
  assert.equal(spotifyTrackIdFromLine("Like Crazy"), "");
  assert.equal(spotifyTrackIdFromLine("https://open.spotify.com/album/10I5rhhFoWZDIN3kEc6Dbo"), "");
});

test("paste: splits lines and drops blank lines and numbering", () => {
  assert.deepEqual(splitPastedLines("1. WHO\n\n2) Promise\n- Dynamite\n  "), ["WHO", "Promise", "Dynamite"]);
});

test("paste: matches Jimin songs by link, URI and title, ignoring case", () => {
  const rows = match("who\nspotify:track:6qafqn8bBMy7t5c5WqpyRk\nhttps://open.spotify.com/track/10I5rhhFoWZDIN3kEc6Dbo?si=x\nLIKE CRAZY (english version)");
  assert.deepEqual(rows.map(r => r.status), ["matched", "matched", "matched", "matched"]);
  assert.deepEqual(rows.map(r => r.track.name), ["WHO", "Closer Than This", "WHO - Acoustic Remix", "Like Crazy (English Version)"]);
  assert.ok(rows.every(r => r.source === "jimin"));
});

test("paste: WHO (Acoustic Remix) and WHO (Remixes) style titles match the catalog songs", () => {
  const rows = match("WHO (Acoustic Remix)\nWHO - Rock Remix\nwho rock remix");
  assert.deepEqual(rows.map(r => r.track && r.track.name), ["WHO - Acoustic Remix", "WHO - Rock Remix", "WHO - Rock Remix"]);
});

test("paste: the 4 WHO releases stay distinct by link", () => {
  const ids = ["7tI8dRuH2Yc6RuoTjxo4dU", "32lSgbCqRcIOyUSnfuUZEQ", "5wPnPIZS8wr4lPNLz4qvHK", "1yqdD2ScjkqvaNBUzPQ4vR"];
  const rows = match(ids.map(id => "https://open.spotify.com/track/" + id).join("\n"));
  assert.deepEqual(rows.map(r => r.track.name), ["WHO", "WHO (WANDER ver.)", "WHO (WONDER ver.)", "WHO (Remixes ver.)"]);
});

test("paste: other artists match demo songs, and unknown lines are unmatched", () => {
  const rows = match("Dynamite - BTS\nKill Bill\nSome Unknown Song - Someone\nhttps://open.spotify.com/track/0000000000000000000000");
  assert.equal(rows[0].track.name, "Dynamite");
  assert.equal(rows[0].source, "other");
  assert.equal(rows[1].status, "matched");
  assert.equal(rows[2].status, "unmatched");
  assert.equal(rows[3].status, "unmatched");
  assert.equal(rows[3].needsLookup, true);
  assert.deepEqual(pasteSummary(rows), { total: 4, matched: 2, unmatched: 2 });
});

test("paste: partial titles match only when exactly one song fits", () => {
  assert.equal(match("Set Me Free")[0].track.name, "Set Me Free Pt.2");
  assert.equal(match("Smeraldo")[0].track.name, "Smeraldo Garden Marching Band (feat. Loco)");
});

test("paste: Spotify search picks the exact title when there is one", () => {
  const results = [{ name: "Dynamite (Holiday Remix)", artist: "BTS" }, { name: "Dynamite", artist: "BTS" }];
  assert.equal(pickSearchMatch("Dynamite", results).name, "Dynamite");
  assert.equal(pickSearchMatch("something else", results).name, "Dynamite (Holiday Remix)");
  assert.equal(pickSearchMatch("x", []), null);
});

test("paste: unmatched lines can become typed-in songs", () => {
  const t = manualTrackFromLine("Unknown Song - Nobody");
  assert.equal(t.name, "Unknown Song");
  assert.equal(t.artist, "Nobody");
  assert.equal(t.uri, "");
  assert.equal(manualTrackFromLine("Just A Title").artist, "Unknown Artist");
});

/* ---------- Multi-select ---------- */

const L = ["a", "b", "c", "d", "e"];

test("multi-select: move selected up moves each selected song one step and keeps it selected", () => {
  const r = moveSelectedUp(L, new Set([2, 3]));
  assert.deepEqual(r.list, ["a", "c", "d", "b", "e"]);
  assert.deepEqual([...r.selected].sort(), [1, 2]);
  assert.deepEqual(L, ["a", "b", "c", "d", "e"], "original list unchanged");
});

test("multi-select: move selected down", () => {
  const r = moveSelectedDown(L, new Set([1, 3]));
  assert.deepEqual(r.list, ["a", "c", "b", "e", "d"]);
  assert.deepEqual([...r.selected].sort(), [2, 4]);
});

test("multi-select: songs at the edge stay put", () => {
  assert.deepEqual(moveSelectedUp(L, new Set([0, 1])).list, ["a", "b", "c", "d", "e"]);
  assert.deepEqual(moveSelectedDown(L, new Set([3, 4])).list, ["a", "b", "c", "d", "e"]);
});

test("multi-select: duplicates are preserved when moving", () => {
  const dup = ["WHO", "x", "WHO", "y"];
  const r = moveSelectedDown(dup, new Set([0]));
  assert.deepEqual(r.list, ["x", "WHO", "WHO", "y"]);
  assert.equal(r.list.filter(x => x === "WHO").length, 2);
});

test("multi-select: remove selected drops only the checked rows", () => {
  assert.deepEqual(removeSelected(L, new Set([0, 4, 99])), ["b", "c", "d"]);
  assert.deepEqual(removeSelected(L, new Set()), L);
});

/* ---------- Favorites ---------- */

test("favorites: toggle adds and removes, and persists in storage", () => {
  const s = mem();
  const dyn = DEMO_CATALOG.find(t => t.name === "Dynamite");
  let r = toggleFavorite(dyn, s);
  assert.equal(r.added, true);
  assert.equal(loadFavorites(s).length, 1);
  assert.equal(isFavorite(dyn, loadFavorites(s)), true);
  r = toggleFavorite({ ...dyn }, s);
  assert.equal(r.added, false);
  assert.equal(loadFavorites(s).length, 0);
  assert.deepEqual([...s.map.keys()], [FAVORITES_KEY]);
});

test("favorites: typed-in songs without a URI are keyed by title and artist", () => {
  assert.equal(favoriteKey({ name: "My Song", artist: "Me" }), "manual:my song::me");
  const s = mem();
  s.setItem(FAVORITES_KEY, "not json");
  assert.deepEqual(loadFavorites(s), []);
});

/* ---------- Era and mood packs ---------- */

test("packs: the five packs exist and every title is in the 37-song catalog", () => {
  assert.deepEqual(QUICK_PACKS.map(p => p.name), ["MUSE", "FACE", "OSTs & Collabs", "BTS Jimin Solos", "Calm / Overnight"]);
  for (const p of QUICK_PACKS) {
    const songs = packTracks(p, catalog);
    assert.equal(songs.length, p.titles.length, p.name + " titles all found");
  }
});

test("packs: MUSE and FACE follow the album tracklists", () => {
  const muse = packTracks(QUICK_PACKS.find(p => p.id === "muse"), catalog).map(t => t.name);
  assert.deepEqual(muse, ["Rebirth (Intro)", "Interlude : Showtime", "Slow Dance (feat. Sofia Carson)", "Be Mine", "Smeraldo Garden Marching Band (feat. Loco)", "WHO"]);
  const face = packTracks(QUICK_PACKS.find(p => p.id === "face"), catalog).map(t => t.name);
  assert.deepEqual(face, ["Face-off", "Interlude : Dive", "Alone", "Set Me Free Pt.2", "Like Crazy", "Like Crazy (English Version)"]);
});

test("packs: Calm / Overnight includes WHO - Acoustic Remix and keeps WHO in caps", () => {
  const calm = packTracks(QUICK_PACKS.find(p => p.id === "calm"), catalog).map(t => t.name);
  assert.ok(calm.includes("WHO - Acoustic Remix"));
  assert.ok(calm.includes("Christmas Love"));
  for (const p of QUICK_PACKS) for (const t of p.titles) assert.ok(!/\bWho\b/.test(t), t);
});

test("packs: adding a pack skips songs already in the playlist", () => {
  const muse = packTracks(QUICK_PACKS[0], catalog);
  const first = addMissingSongs([], muse);
  assert.equal(first.added, 6);
  const again = addMissingSongs(first.list, muse);
  assert.equal(again.added, 0);
  assert.equal(again.skipped, 6);
  assert.equal(again.list.length, 6);
});

/* ---------- Page wiring ---------- */

test("page: Batch 2 controls are on the page with no emojis in their labels", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const id of ["creator-pack-buttons", "focus-pack-buttons", "btn-creator-paste", "btn-focus-paste", "modal-paste",
    "paste-text", "btn-paste-check", "btn-paste-add", "creator-bulk-bar", "focus-bulk-bar",
    "creator-favorites-list", "focus-favorites-list", "btn-creator-add-all-favorites", "btn-focus-add-all-favorites", "btn-focus-support-undo"]) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(html.includes("Era and mood packs:"));
  assert.ok(html.includes("Favorite supporting songs"));
  assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(html), "no emojis");
});
