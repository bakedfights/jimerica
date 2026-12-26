import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  bulkAddSong,
  bulkRemoveSong,
  bulkSetCategory,
  finalCheck,
  findUnavailable,
  freshnessInfo,
  loadFreshness,
  pluralPlaylists,
  refreshOrder,
  replacementChoices,
  replaceTrackAt,
  sameSong,
  seedDemoFreshness,
  setFreshness,
  songsAcrossPlaylists,
  unavailableReasonFor
} from "../src/batch5-tools.js";
import { jiminCatalogTracks } from "../src/jimin-catalog.js";
import { DEMO_CATALOG } from "../src/mock-spotify.js";
import { checkSpacing } from "../src/creator-spacing.js";
import { checkArtistSpacing, doNotUseReason } from "../src/batch3-tools.js";
import { creatorKey } from "../src/creator-tools.js";

const catalog = jiminCatalogTracks();
const byName = (n) => catalog.find(t => t.name === n) || DEMO_CATALOG.find(t => t.name === n);
const song = (name, artist = "Someone", extra = {}) => ({ name, artist, artists: [artist], uri: "spotify:track:" + name.replace(/\W/g, "").padEnd(22, "x").slice(0, 22), id: name.replace(/\W/g, "").padEnd(22, "x").slice(0, 22), duration_ms: 200000, is_playable: true, ...extra });
const isJimin = (t) => String(t.artist || "").split(",")[0].trim() === "Jimin";
function mem() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
}
const DAY = 86400000;

/* ---------- 9. Update several playlists at once ---------- */

test("bulk: add a song puts it at the end and skips playlists that already have it", () => {
  const a = [song("WHO", "Jimin"), song("Kill Bill", "SZA")];
  const r = bulkAddSong(a, song("Christmas Love", "Jimin"));
  assert.equal(r.added, true);
  assert.equal(r.tracks.length, 3);
  assert.equal(r.tracks[2].name, "Christmas Love");
  assert.equal(a.length, 2, "input not changed");
  const again = bulkAddSong(r.tracks, song("Christmas Love", "Jimin"));
  assert.equal(again.added, false);
  assert.equal(again.tracks.length, 3);
});

test("bulk: remove a song takes out every copy and leaves the rest in order", () => {
  const list = [song("WHO", "Jimin"), song("Like Crazy", "Jimin"), song("WHO", "Jimin"), song("Alone", "Jimin")];
  const r = bulkRemoveSong(list, song("WHO", "Jimin"));
  assert.equal(r.removed, 2);
  assert.deepEqual(r.tracks.map(t => t.name), ["Like Crazy", "Alone"]);
  assert.equal(bulkRemoveSong(list, song("Promise", "Jimin")).removed, 0);
});

test("bulk: same song matches by Spotify ID, or by title when IDs are missing", () => {
  assert.equal(sameSong({ uri: "spotify:track:abc" }, { id: "abc" }), true);
  assert.equal(sameSong({ name: "Dynamite", artist: "BTS" }, { name: "dynamite", artist: "BTS" }), true);
  assert.equal(sameSong({ id: "a", name: "X" }, { id: "b", name: "X" }), false);
});

test("bulk: songs across selected playlists count how many playlists hold each song", () => {
  const p1 = [song("WHO", "Jimin"), song("WHO", "Jimin"), song("Be Mine", "Jimin")];
  const p2 = [song("WHO", "Jimin"), song("Alone", "Jimin")];
  const songs = songsAcrossPlaylists([p1, p2]);
  assert.equal(songs[0].track.name, "WHO");
  assert.equal(songs[0].count, 2);
  assert.equal(songs.length, 3);
});

test("bulk: set category adds or replaces, and an empty category clears", () => {
  assert.deepEqual(bulkSetCategory(["Mood & Chill"], "Daily Rotation"), ["Mood & Chill", "Daily Rotation"]);
  assert.deepEqual(bulkSetCategory(["Daily Rotation"], "Daily Rotation"), ["Daily Rotation"]);
  assert.deepEqual(bulkSetCategory(["Mood & Chill"], "Daily Rotation", "replace"), ["Daily Rotation"]);
  assert.deepEqual(bulkSetCategory(["Mood & Chill"], ""), []);
  assert.equal(pluralPlaylists(1), "1 playlist");
  assert.equal(pluralPlaylists(3), "3 playlists");
});

/* ---------- 13. Unavailable songs ---------- */

test("unavailable: detects unplayable, unavailable flag, local files, typed-in songs and bad IDs when connected", () => {
  const locked = DEMO_CATALOG.find(t => t.is_playable === false);
  assert.ok(locked, "demo catalog has a region-locked sample");
  assert.match(unavailableReasonFor(locked), /Unplayable|market/);
  assert.equal(unavailableReasonFor({ name: "X", unavailable: true, uri: "spotify:track:7tI8dRuH2Yc6RuoTjxo4dU", id: "7tI8dRuH2Yc6RuoTjxo4dU" }), "Marked unavailable");
  assert.equal(unavailableReasonFor({ name: "Local", uri: "spotify:local:a:b:c:1", is_playable: true }), "Local file");
  assert.equal(unavailableReasonFor({ name: "Typed", uri: "", id: "" }), "No Spotify link (typed-in song)");
  const short = { name: "Odd", id: "abc", uri: "spotify:track:abc", is_playable: true };
  assert.equal(unavailableReasonFor(short), "");
  assert.equal(unavailableReasonFor(short, { connected: true }), "Missing or invalid Spotify track ID");
  assert.equal(unavailableReasonFor(byName("WHO")), "");
  const found = findUnavailable([byName("WHO"), locked, { name: "Typed", uri: "" }]);
  assert.deepEqual(found.map(f => f.index), [1, 2]);
});

test("replace: choices put a Jimin song with the same title first, then catalog and favorites, skipping blocked songs", () => {
  const favs = [song("Kill Bill", "SZA")];
  const choices = replacementChoices({ name: "Like Crazy (Live)" }, { catalog, favorites: favs });
  assert.equal(choices[0].track.name, "Like Crazy");
  assert.equal(choices[0].titleMatch, true);
  assert.ok(choices.some(c => c.source === "favorite"));
  const searched = replacementChoices({ name: "Region-Locked Bonus Track (Demo)" }, { catalog, favorites: favs, query: "kill" });
  assert.deepEqual(searched.map(c => c.track.name), ["Kill Bill"]);
  const blocked = replacementChoices({ name: "Like Crazy" }, { catalog, favorites: favs, isBlocked: t => t.name === "Like Crazy" });
  assert.ok(!blocked.some(c => c.track.name === "Like Crazy"));
});

test("replace: swapping keeps the spot, the focus role and the lock", () => {
  const list = [song("A"), { ...song("Bad"), role: "focus", locked: true }, song("C")];
  const next = replaceTrackAt(list, 1, song("WHO", "Jimin"));
  assert.equal(next[1].name, "WHO");
  assert.equal(next[1].role, "focus");
  assert.equal(next[1].locked, true);
  assert.deepEqual([next[0].name, next[2].name], ["A", "C"]);
  assert.equal(list[1].name, "Bad");
});

/* ---------- 12. Final check ---------- */

const deps = {
  doNotUseReason: (t) => doNotUseReason(t, [{ type: "song", name: "Dynamite", artist: "BTS" }]),
  checkSpacing: (list) => checkSpacing(list, 3),
  checkArtistSpacing: (list) => checkArtistSpacing(list, isJimin)
};

test("final check: ready when name, Do-not-use list, spacing and playable songs are fine", () => {
  const tracks = [song("WHO", "Jimin"), song("Kill Bill", "SZA"), song("Like Crazy", "Jimin"), song("Espresso", "Sabrina Carpenter")];
  const r = finalCheck({ name: "WHO mix", tracks }, deps);
  assert.equal(r.ready, true);
  assert.deepEqual(r.issues, []);
});

test("final check: lists missing name, Do-not-use songs, unavailable songs, close copies and back-to-back artists", () => {
  const tracks = [
    song("WHO", "Jimin"), song("WHO", "Jimin"),
    song("Dynamite", "BTS"),
    song("Kill Bill", "SZA"), song("Good Days", "SZA"),
    { name: "Typed", artist: "Nobody", uri: "", id: "", is_playable: true }
  ];
  const r = finalCheck({ name: "  ", tracks }, deps);
  const ids = r.issues.map(i => i.id);
  assert.equal(r.ready, false);
  for (const id of ["name", "dnu", "unavailable", "spacing", "artist"]) assert.ok(ids.includes(id), id);
  const un = r.issues.find(i => i.id === "unavailable");
  assert.equal(un.items.length, 1);
  assert.ok(r.issues.every(i => i.id === "empty" || i.fixLabel));
});

test("final check: missing name is ignored when saving into an existing playlist, empty playlist is flagged", () => {
  const r = finalCheck({ name: "", tracks: [song("WHO", "Jimin")], needsName: false }, deps);
  assert.equal(r.ready, true);
  const e = finalCheck({ name: "Named", tracks: [] }, deps);
  assert.deepEqual(e.issues.map(i => i.id), ["empty"]);
});

/* ---------- 24. Freshness ---------- */

test("freshness: labels today, yesterday, a few days ago and stale after 14 days, by KST day", () => {
  const now = Date.UTC(2026, 11, 26, 5, 0); // Dec 26, 2 PM KST
  assert.equal(freshnessInfo(now - 3600000, now).label, "Updated today");
  assert.equal(freshnessInfo(now - DAY, now).label, "Updated yesterday");
  assert.equal(freshnessInfo(now - 5 * DAY, now).label, "Updated 5 days ago");
  const stale = freshnessInfo(now - 18 * DAY, now);
  assert.equal(stale.label, "18 days ago, ready for a refresh");
  assert.equal(stale.stale, true);
  assert.equal(freshnessInfo(now - 14 * DAY, now).stale, false);
  // 11 PM KST Dec 25 is still yesterday on Dec 26 KST, even though UTC dates match
  assert.equal(freshnessInfo(Date.UTC(2026, 11, 25, 14, 0), Date.UTC(2026, 11, 25, 16, 0)).days, 1);
  assert.match(stale.date, /Dec 8, 2026/);
});

test("freshness: stored per playlist, demo seed makes Late Night Walk 18 days old and never overwrites", () => {
  const s = mem();
  const now = Date.now();
  const map = seedDemoFreshness(["pl_who_focus", "pl_muse_face_mix", "pl_late_night"], "pl_late_night", now, s);
  assert.equal(freshnessInfo(map.pl_late_night, now).days, 18);
  assert.ok(freshnessInfo(map.pl_who_focus, now).days < 14);
  setFreshness("pl_late_night", now, s);
  const again = seedDemoFreshness(["pl_late_night"], "pl_late_night", now, s);
  assert.equal(freshnessInfo(again.pl_late_night, now).days, 0);
  setFreshness("pl_late_night", null, s);
  assert.equal(loadFreshness(s).pl_late_night, undefined);
});

test("refresh order: repeated focus song copies stay put, other songs are reshuffled", () => {
  const list = [song("WHO", "Jimin"), song("Be Mine", "Jimin"), song("Like Crazy", "Jimin"), song("WHO", "Jimin"), song("Kill Bill", "SZA"), song("Set Me Free Pt.2", "Jimin"), song("WHO", "Jimin"), song("Alone", "Jimin")];
  let seed = 7;
  const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const r = refreshOrder(list, isJimin, rng);
  assert.equal(r.changed, true);
  [0, 3, 6].forEach(i => assert.equal(r.tracks[i].name, "WHO"));
  assert.deepEqual(r.tracks.map(t => t.name).sort(), list.map(t => t.name).sort());
  assert.notDeepEqual(r.tracks.map(creatorKey), list.map(creatorKey));
});

test("refresh order: locked songs stay, roles are respected, and too few movable songs means no change", () => {
  const list = [song("A"), { ...song("B"), locked: true }, song("C"), song("D")];
  const r = refreshOrder(list, () => false, () => 0.3);
  assert.equal(r.tracks[1].name, "B");
  const roles = [{ ...song("WHO", "Jimin"), role: "focus" }, { ...song("Kill Bill", "SZA"), role: "supporting" }, { ...song("WHO", "Jimin"), role: "focus" }, { ...song("Espresso", "Sabrina Carpenter"), role: "supporting" }];
  const rr = refreshOrder(roles, isJimin, () => 0);
  assert.equal(rr.tracks[0].name, "WHO");
  assert.equal(rr.tracks[2].name, "WHO");
  assert.equal(refreshOrder([song("A"), { ...song("B"), locked: true }], () => false).changed, false);
});

test("refresh order: a playlist of Jimin songs with no repeats still gets a new order", () => {
  const list = [song("Promise", "Jimin"), song("Serendipity", "Jimin"), song("With you", "Jimin"), song("Christmas Love", "Jimin")];
  const r = refreshOrder(list, isJimin, () => 0.5);
  assert.equal(r.changed, true);
  assert.notDeepEqual(r.tracks.map(t => t.name), list.map(t => t.name));
});

/* ---------- Page ---------- */

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");

test("page: Batch 5 controls are in the Library, Organizer, Creator and Track Focus", () => {
  assert.match(html, /id="library-bulk-bar"/);
  assert.match(html, /id="btn-org-refresh-order"/);
  assert.match(html, /id="creator-final-check"/);
  assert.match(html, /id="focus-final-check"/);
  assert.ok(html.indexOf('id="creator-final-check"') < html.indexOf('id="btn-creator-save"'));
  assert.ok(html.indexOf('id="focus-final-check"') < html.indexOf('id="btn-focus-save-spotify"'));
  for (const s of ["data-lib-select", "Refresh order", "Add a song", "Remove a song", "Set category", "Fix all", "Replace", "Add a sample unavailable song"]) {
    assert.ok(app.includes(s), s);
  }
});

test("page: Batch 5 wording is natural, has no emojis and keeps WHO in caps", () => {
  const start = app.indexOf("/* ==================== BATCH 5 ==================== */");
  const tools = readFileSync(new URL("../src/batch5-tools.js", import.meta.url), "utf8");
  const text = app.slice(start) + tools;
  assert.ok(!/\p{Extended_Pictographic}/u.test(text.replace(/[↑↓✕⠿★▶−]/g, "")));
  assert.ok(!/\bWho\b/.test(text));
  assert.ok(!/successfully|utilize|in order to/i.test(text));
});
