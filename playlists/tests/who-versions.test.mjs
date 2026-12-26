import test from "node:test";
import assert from "node:assert/strict";
import {
  JIMIN_TRACKED_SONGS, displayTrackTitle, jiminCatalogTracks, mergeJiminDetails, trackDisplayTitle
} from "../src/jimin-catalog.js";
import { normalizeTrack } from "../src/studio-logic.js";
import { decodeTracklistLink, encodeTracklistLink, isVersionTitle, tracksInGroup } from "../src/creator-tools.js";
import { swapSong } from "../src/creator-session.js";
import { exportAsCsv, exportAsText } from "../src/export.js";
import { detectDuplicates } from "../src/studio-logic.js";

const WHO_VERSIONS = [
  ["WHO", "7tI8dRuH2Yc6RuoTjxo4dU"],
  ["WHO (WANDER ver.)", "32lSgbCqRcIOyUSnfuUZEQ"],
  ["WHO (WONDER ver.)", "5wPnPIZS8wr4lPNLz4qvHK"],
  ["WHO (Remixes ver.)", "1yqdD2ScjkqvaNBUzPQ4vR"]
];
const spotifyWho = (id, album) => ({ id, uri: `spotify:track:${id}`, name: "Who", artists: [{ name: "Jimin" }], album: { name: album }, duration_ms: 170887, is_playable: true });

test("all 4 WHO versions are listed right after WHO with exact unique Spotify IDs and URIs", () => {
  assert.deepEqual(JIMIN_TRACKED_SONGS.slice(0, 4), WHO_VERSIONS);
  const tracks = jiminCatalogTracks();
  assert.deepEqual(tracks.slice(0, 4).map(t => [t.name, t.id, t.uri]), WHO_VERSIONS.map(([n, id]) => [n, id, `spotify:track:${id}`]));
  assert.equal(new Set(WHO_VERSIONS.map(v => v[1])).size, 4);
  for (const keep of ["WHO - Rock Remix", "WHO - Acoustic Remix", "WHO - Shibuyakei Remix", "WHO - Instrumental", "WHO - Funky Remix", "WHO - Beautiful Mind Remix"]) {
    assert.ok(tracks.some(t => t.name === keep), keep);
  }
  assert.equal(tracks.length, 37);
});

test("version labels survive merging Spotify details where Spotify returns 'Who'", () => {
  const list = jiminCatalogTracks();
  const albums = ["MUSE", "MUSE (WANDER ver.)", "MUSE (WONDER ver.)", "WHO (Remixes)"];
  const details = new Map(WHO_VERSIONS.map(([, id], i) => [id, normalizeTrack(spotifyWho(id, albums[i]))]));
  const merged = mergeJiminDetails(list, details);
  assert.deepEqual(merged.slice(0, 4).map(t => t.name), WHO_VERSIONS.map(v => v[0]));
  assert.deepEqual(merged.slice(0, 4).map(t => t.album), albums);
  assert.deepEqual(merged.slice(0, 4).map(trackDisplayTitle), WHO_VERSIONS.map(v => v[0]));
});

test("tracks loaded straight from Spotify keep the version label by track ID", () => {
  const loaded = WHO_VERSIONS.map(([, id]) => normalizeTrack(spotifyWho(id, "x")));
  assert.deepEqual(loaded.map(t => t.name), WHO_VERSIONS.map(v => v[0]));
  assert.deepEqual(loaded.map(trackDisplayTitle), WHO_VERSIONS.map(v => v[0]));
  // Even if a stored name is plain WHO (older share link or backup), the ID decides the label.
  for (const [label, id] of WHO_VERSIONS) assert.equal(trackDisplayTitle({ id, name: "WHO" }), label);
  for (const [label, id] of WHO_VERSIONS) assert.equal(trackDisplayTitle({ uri: `spotify:track:${id}`, name: "Who" }), label);
  assert.equal(normalizeTrack({ ...spotifyWho("10I5rhhFoWZDIN3kEc6Dbo", "x"), name: "Who - Acoustic Remix" }).name, "WHO - Acoustic Remix");
  assert.equal(displayTrackTitle("Who"), "WHO");
  assert.equal(trackDisplayTitle({ name: "Who" }), "WHO");
  assert.match(exportAsText("T", loaded), /2\. WHO \(WANDER ver\.\) — Jimin/);
  assert.match(exportAsCsv([{ uri: "spotify:track:5wPnPIZS8wr4lPNLz4qvHK", name: "WHO", artist: "Jimin" }]), /WHO \(WONDER ver\.\)/);
});

test("share links keep the 4 WHO versions distinct", () => {
  const tracks = WHO_VERSIONS.map(([name, id]) => ({ uri: `spotify:track:${id}`, name, artist: "Jimin" }));
  const back = decodeTracklistLink(encodeTracklistLink("Mix", tracks)).tracks;
  assert.deepEqual(back.map(trackDisplayTitle), WHO_VERSIONS.map(v => v[0]));
  assert.equal(new Set(back.map(t => t.uri)).size, 4);
});

test("Hide versions keeps all 4 main WHO versions and still hides remixes, instrumentals and sped-up songs", () => {
  for (const [label] of WHO_VERSIONS) assert.equal(isVersionTitle(label), false, label);
  const hidden = jiminCatalogTracks().filter(t => isVersionTitle(t.name)).map(t => t.name);
  assert.equal(hidden.length, 12);
  assert.ok(hidden.includes("WHO - Acoustic Remix") && hidden.includes("Angel Pt. 2 - Sped Up"));
  assert.ok(!hidden.includes("WHO (Remixes ver.)"));
  assert.equal(tracksInGroup(jiminCatalogTracks(), "who-remixes").length, 5);
  const main = jiminCatalogTracks().filter(t => !isVersionTitle(t.name)).map(t => t.name);
  for (const [label] of WHO_VERSIONS) assert.ok(main.includes(label), label);
});

test("the 4 WHO versions stay distinct in playlist building, swap and duplicate checks", () => {
  const list = WHO_VERSIONS.map(([name, id]) => ({ id, uri: `spotify:track:${id}`, name, artist: "Jimin", duration_ms: 170887 }));
  const playlist = [list[0], list[1], list[0], list[2], list[3], list[1]];
  assert.equal(detectDuplicates(playlist).duplicateGroupCount, 2);
  const swapped = swapSong(playlist, list[1].uri, list[3]);
  assert.deepEqual(swapped.tracks.map(t => t.id), [list[0].id, list[3].id, list[0].id, list[2].id, list[3].id, list[3].id]);
});
