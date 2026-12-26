import test from "node:test";
import assert from "node:assert/strict";
import { checkSpacing, spaceOutTracks, minSongsBetween, spacingSummary } from "../src/creator-spacing.js";
import { STARTER_TEMPLATES, buildStarterTemplate, encodeTracklistLink, decodeTracklistLink, cleanCreatorNote, CREATOR_NOTE_MAX } from "../src/creator-tools.js";
import { jiminCatalogTracks } from "../src/jimin-catalog.js";

const t = (name, i = 0) => ({ uri: "spotify:track:" + name.padEnd(22, "x").slice(0, 22), name, artist: "Jimin", n: i });
const list = names => names.map((n, i) => ({ ...t(n, i), tag: i }));
const names = ts => ts.map(x => x.name);

test("spacing: back-to-back copies are flagged", () => {
  const r = checkSpacing(list(["A", "A", "B", "C", "D", "E"]));
  assert.equal(r.pairs.length, 1);
  assert.equal(r.pairs[0].backToBack, true);
  assert.equal(r.pairs[0].between, 0);
  assert.deepEqual([r.pairs[0].a, r.pairs[0].b], [1, 2]);
});

test("spacing: fewer than 3 songs between is too close", () => {
  for (const between of [1, 2]) {
    const arr = ["A", ...Array(between).fill(0).map((_, i) => "F" + i), "A", "G", "H", "I"];
    const r = checkSpacing(list(arr));
    assert.equal(r.pairs.length, 1, "between " + between);
    assert.equal(r.pairs[0].between, between);
    assert.equal(r.pairs[0].backToBack, false);
  }
});

test("spacing: 3 or more songs between is fine", () => {
  const r = checkSpacing(list(["A", "B", "C", "D", "A", "E", "F", "G", "H", "A"]));
  assert.equal(r.pairs.length, 0);
  assert.equal(r.repeats, 1);
  assert.match(spacingSummary(r), /Spacing looks good/);
});

test("spacing: no repeats is fine", () => {
  const r = checkSpacing(list(["A", "B", "C"]));
  assert.equal(r.pairs.length, 0);
  assert.equal(r.repeats, 0);
  assert.match(spacingSummary(r), /No song repeats/);
});

test("spacing: same song matched by name and artist when there is no URI", () => {
  const r = checkSpacing([{ name: "A", artist: "Jimin" }, { name: "B", artist: "Jimin" }, { name: "A", artist: "Jimin" }]);
  assert.equal(r.pairs.length, 1);
});

const multiset = ts => ts.map(x => x.name + "#" + x.tag).sort().join("|");

test("spaceOut keeps every song and copy and spaces them out", () => {
  const src = list(["W", "W", "W", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "W"]);
  const out = spaceOutTracks(src);
  assert.equal(out.length, src.length);
  assert.equal(multiset(out), multiset(src));
  assert.ok(minSongsBetween(out) >= 3, names(out).join(" "));
  assert.equal(checkSpacing(out).pairs.length, 0);
});

test("spaceOut maximizes spacing when 3 songs between is impossible", () => {
  const src = list(["W", "W", "W", "A", "B", "W", "C", "D", "E"]);
  const out = spaceOutTracks(src);
  assert.equal(multiset(out), multiset(src));
  // 4 copies in 9 spots: best possible is 1 song between (index gap 2).
  assert.equal(minSongsBetween(out), 1);
});

test("spaceOut reaches the best possible spacing on small random playlists", () => {
  let seed = 3;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let trial = 0; trial < 300; trial++) {
    const n = 2 + Math.floor(rnd() * 7);
    const kinds = 1 + Math.floor(rnd() * 4);
    const src = list(Array.from({ length: n }, () => "S" + Math.floor(rnd() * kinds)));
    let opt = -Infinity;
    const perm = (arr, k) => {
      if (k === arr.length) { opt = Math.max(opt, minSongsBetween(arr)); return; }
      const seen = new Set();
      for (let i = k; i < arr.length; i++) {
        if (seen.has(arr[i].name)) continue;
        seen.add(arr[i].name);
        [arr[k], arr[i]] = [arr[i], arr[k]]; perm(arr, k + 1); [arr[k], arr[i]] = [arr[i], arr[k]];
      }
    };
    perm(src.slice(), 0);
    const out = spaceOutTracks(src);
    assert.equal(multiset(out), multiset(src));
    if (opt !== Infinity) assert.equal(minSongsBetween(out), opt, names(src).join(""));
    else assert.deepEqual(names(out), names(src));
  }
});

test("spaceOut handles 1000 songs quickly", () => {
  const src = list(Array.from({ length: 1000 }, (_, i) => "S" + (i % 900)));
  const a = Date.now();
  const out = spaceOutTracks(src);
  assert.ok(Date.now() - a < 5000);
  assert.equal(multiset(out), multiset(src));
});

test("starter templates build non-empty tracklists from the catalog with WHO in caps", () => {
  const cat = jiminCatalogTracks();
  assert.equal(STARTER_TEMPLATES.length, 3);
  assert.deepEqual(STARTER_TEMPLATES.map(s => s.name), ["WHO Focus Rotation", "MUSE Album Mix", "Jimin Solo Essentials"]);
  for (const tp of STARTER_TEMPLATES) {
    const tracks = buildStarterTemplate(tp, cat);
    assert.ok(tracks.length > 0, tp.name);
    for (const tr of tracks) {
      assert.ok(cat.some(c => c.id === tr.id), tr.name + " from catalog");
      assert.doesNotMatch(tr.name, /\bWho\b/);
    }
    assert.doesNotMatch(tp.name + tp.description, /\bWho\b/);
  }
});

test("WHO Focus Rotation: 1 WHO every 4 spots, 15 to 18 songs, passes spacing check", () => {
  const cat = jiminCatalogTracks();
  const tracks = buildStarterTemplate(STARTER_TEMPLATES[0], cat);
  assert.ok(tracks.length >= 15 && tracks.length <= 18, String(tracks.length));
  tracks.forEach((tr, i) => assert.equal(tr.name === "WHO", i % 4 === 0, "position " + (i + 1)));
  assert.equal(checkSpacing(tracks).pairs.length, 0);
});

test("MUSE Album Mix is in album order and keeps WHO and the acoustic remix untouched elsewhere", () => {
  const cat = jiminCatalogTracks();
  const tracks = buildStarterTemplate(STARTER_TEMPLATES[1], cat);
  assert.deepEqual(names(tracks), ["Rebirth (Intro)", "Interlude : Showtime", "Smeraldo Garden Marching Band (feat. Loco)", "Slow Dance (feat. Sofia Carson)", "Be Mine", "WHO", "Closer Than This"]);
  assert.ok(cat.some(c => c.name === "WHO - Acoustic Remix"));
});

test("Jimin Solo Essentials includes signature songs", () => {
  const tracks = buildStarterTemplate(STARTER_TEMPLATES[2], jiminCatalogTracks());
  for (const n of ["WHO", "Like Crazy", "Set Me Free Pt.2", "Be Mine", "Promise"]) assert.ok(names(tracks).includes(n), n);
  assert.equal(new Set(names(tracks)).size, tracks.length);
});

const tracks = list(["WHO", "Like Crazy", "WHO"]);

test("share link without a note stays backward compatible", () => {
  const code = encodeTracklistLink("Mix", tracks);
  const json = JSON.parse(Buffer.from(code.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
  assert.deepEqual(Object.keys(json).sort(), ["n", "t", "v"]);
  const d = decodeTracklistLink(code);
  assert.equal(d.name, "Mix");
  assert.equal(d.note, "");
  assert.deepEqual(names(d.tracks), ["WHO", "Like Crazy", "WHO"]);
  assert.equal(decodeTracklistLink(encodeTracklistLink("Mix", tracks, "   ")).note, "");
});

test("share link with a creator note round trips special characters", () => {
  const note = 'Turn off shuffle & autoplay <3 "PJMs" \u00e9\u00e8 \uc9c0\ubbfc #WHO 100%';
  const d = decodeTracklistLink(encodeTracklistLink("Mix", tracks, note));
  assert.equal(d.note, note);
  assert.equal(d.name, "Mix");
  assert.deepEqual(names(d.tracks), ["WHO", "Like Crazy", "WHO"]);
  const xss = '<img src=x onerror=alert(1)>';
  assert.equal(decodeTracklistLink(encodeTracklistLink("", tracks, xss)).note, xss);
});

test("creator note is limited to 240 characters", () => {
  assert.equal(CREATOR_NOTE_MAX, 240);
  const long = "a".repeat(300);
  assert.equal(cleanCreatorNote(long).length, 240);
  assert.equal(decodeTracklistLink(encodeTracklistLink("", tracks, long)).note.length, 240);
});

test("bad share links still return null", () => {
  assert.equal(decodeTracklistLink("not-valid!!"), null);
});
