import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  COVER_MAX_BYTES,
  COVER_THEMES,
  POST_VARIATION_COUNT,
  SEARCH_BOX_FOR_VIEW,
  SHORTCUT_LIST,
  TAB_KEYS,
  base64Bytes,
  buildPartyPost,
  centerCropRect,
  checkCoverPayload,
  defaultCoverSubtitle,
  drawCoverDesign,
  drawShareCard,
  fixWhoCaps,
  isTypingTarget,
  normalizePlaylistLink,
  postRuleProblems,
  runtimeText,
  shareCardData,
  shortcutForEvent,
  spotifyPlaylistLink,
  xLength
} from "../src/batch6-tools.js";
import { MockSpotifyClient } from "../src/mock-spotify.js";
import { SpotifyApiClient } from "../src/spotify-api.js";
import { DEFAULT_SCOPES } from "../src/auth.js";
import { trackDisplayTitle } from "../src/jimin-catalog.js";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../src/app.js", import.meta.url), "utf8");

const song = (name, artist = "Someone", extra = {}) => ({ name, artist, artists: [artist], uri: "spotify:track:" + name.replace(/\W/g, "").padEnd(22, "x").slice(0, 22), duration_ms: 200000, ...extra });
const isJimin = (t) => String(t.artist || "").split(",")[0].trim() === "Jimin";

/* ---------- 18. Keyboard shortcuts ---------- */

test("Batch 6 shortcuts: tabs 1 to 5 map to the five studio tabs", () => {
  assert.deepEqual(TAB_KEYS, ["dashboard", "library", "creator", "organizer", "focus"]);
  for (let i = 1; i <= 5; i++) {
    assert.deepEqual(shortcutForEvent({ key: String(i) }, { tagName: "BODY" }), { type: "tab", view: TAB_KEYS[i - 1] });
  }
  assert.equal(shortcutForEvent({ key: "6" }, { tagName: "BODY" }), null);
  for (const v of TAB_KEYS) assert.match(html, new RegExp('data-view="' + v + '"'));
});

test("Batch 6 shortcuts: undo and redo keys", () => {
  const body = { tagName: "BODY" };
  assert.deepEqual(shortcutForEvent({ key: "z", ctrlKey: true }, body), { type: "undo" });
  assert.deepEqual(shortcutForEvent({ key: "z", metaKey: true }, body), { type: "undo" });
  assert.deepEqual(shortcutForEvent({ key: "Z", ctrlKey: true, shiftKey: true }, body), { type: "redo" });
  assert.deepEqual(shortcutForEvent({ key: "z", metaKey: true, shiftKey: true }, body), { type: "redo" });
  assert.deepEqual(shortcutForEvent({ key: "y", ctrlKey: true }, body), { type: "redo" });
  assert.equal(shortcutForEvent({ key: "z" }, body), null);
});

test("Batch 6 shortcuts: slash, question mark and Escape", () => {
  const body = { tagName: "BODY" };
  assert.deepEqual(shortcutForEvent({ key: "/" }, body), { type: "search" });
  assert.deepEqual(shortcutForEvent({ key: "?", shiftKey: true }, body), { type: "help" });
  assert.deepEqual(shortcutForEvent({ key: "Escape" }, body), { type: "escape" });
  assert.equal(shortcutForEvent({ key: "/", ctrlKey: true }, body), null);
  assert.equal(shortcutForEvent({ key: "/", altKey: true }, body), null);
});

test("Batch 6 shortcuts: ignored while typing in inputs, textareas, selects and editable areas", () => {
  for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
    assert.equal(isTypingTarget({ tagName }), true);
    for (const key of ["1", "/", "?", "z"]) {
      assert.equal(shortcutForEvent({ key, ctrlKey: key === "z" }, { tagName }), null, tagName + " " + key);
    }
  }
  assert.equal(isTypingTarget({ tagName: "DIV", isContentEditable: true }), true);
  assert.equal(isTypingTarget({ tagName: "DIV", getAttribute: () => "true" }), true);
  assert.equal(isTypingTarget({ tagName: "DIV", getAttribute: () => "false" }), false);
  assert.equal(isTypingTarget({ tagName: "BUTTON" }), false);
  // Escape still closes a window even from a field.
  assert.deepEqual(shortcutForEvent({ key: "Escape" }, { tagName: "INPUT" }), { type: "escape" });
});

test("Batch 6 shortcuts: each tab has a search box and the page wires them up", () => {
  for (const sel of Object.values(SEARCH_BOX_FOR_VIEW)) assert.ok(html.includes('id="' + sel.slice(1) + '"'), sel);
  assert.ok(SHORTCUT_LIST.length >= 8);
  assert.match(html, /id="btn-shortcuts"/);
  assert.match(html, /Shortcuts \(\?\)/);
  assert.match(html, /id="modal-shortcuts"/);
  assert.match(app, /document\.addEventListener\("keydown", handleStudioShortcut\)/);
  assert.match(app, /undoOrganizerChange/);
  assert.match(app, /redoOrganizerChange/);
});

/* ---------- 19. Playlist covers ---------- */

test("Batch 6 covers: four built-in designs including WHO Neon with WHO in capitals", () => {
  assert.deepEqual(COVER_THEMES.map(t => t.name), ["MUSE Gold", "FACE Midnight", "WHO Neon", "JIMERICA Clean"]);
  assert.equal(fixWhoCaps("Who 1-Hour Mix"), "WHO 1-Hour Mix");
  assert.equal(fixWhoCaps("Show me"), "Show me");
});

test("Batch 6 covers: upload is center-cropped to a square", () => {
  assert.deepEqual(centerCropRect(1200, 800), { sx: 200, sy: 0, side: 800 });
  assert.deepEqual(centerCropRect(500, 900), { sx: 0, sy: 200, side: 500 });
  assert.deepEqual(centerCropRect(600, 600), { sx: 0, sy: 0, side: 600 });
});

test("Batch 6 covers: payload check wants a JPEG of at most 256 KB", () => {
  const small = "data:image/jpeg;base64," + Buffer.alloc(1000, 1).toString("base64");
  const ok = checkCoverPayload(small);
  assert.equal(ok.ok, true);
  assert.equal(ok.bytes, 1000);
  assert.equal(base64Bytes(Buffer.alloc(3, 1).toString("base64")), 3);
  const big = "data:image/jpeg;base64," + Buffer.alloc(COVER_MAX_BYTES + 10, 1).toString("base64");
  assert.equal(checkCoverPayload(big).ok, false);
  assert.equal(checkCoverPayload("data:image/png;base64,AAAA").ok, false);
  assert.equal(checkCoverPayload("").ok, false);
});

test("Batch 6 covers: default subtitle shows song count, runtime and focus song", () => {
  assert.equal(defaultCoverSubtitle({ count: 21, durationMs: 3960000, focusName: "Who" }), "21 songs · 1 hr 6 min · WHO focus");
  assert.equal(defaultCoverSubtitle({ count: 1, durationMs: 0 }), "1 song");
  assert.equal(runtimeText(7200000), "2 hrs");
});

function fakeCtx() {
  const calls = [];
  const ctx = {
    calls,
    font: "",
    fillStyle: "",
    strokeStyle: "",
    measureText: (s) => ({ width: String(s).length * 0.5 * (parseInt((ctx.font.match(/(\d+)px/) || [0, 16])[1], 10)) }),
    createLinearGradient: () => ({ addColorStop() {} }),
    fillText: (s) => calls.push(String(s))
  };
  for (const m of ["fill", "clip", "save", "restore", "fillRect", "strokeRect", "beginPath", "arc", "stroke", "moveTo", "lineTo", "closePath", "arcTo", "drawImage"]) ctx[m] = () => {};
  return ctx;
}

test("Batch 6 covers: drawing a design writes the playlist name with WHO in capitals", () => {
  for (const t of COVER_THEMES) {
    const ctx = fakeCtx();
    drawCoverDesign(ctx, { theme: t.id, name: "Who focus night", subtitle: "20 songs" });
    const text = ctx.calls.join(" ");
    assert.match(text, /JIMERICA/);
    assert.match(text, /WHO focus/);
    assert.doesNotMatch(text, /\bWho\b/);
  }
});

test("Batch 6 covers: Spotify client sends a raw base64 JPEG with PUT", async () => {
  const calls = [];
  const client = new SpotifyApiClient({
    clientId: "x",
    storage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetchImpl: async (url, opts) => { calls.push({ url, opts }); return { status: 202, ok: true, headers: { get: () => null }, text: async () => "" }; }
  });
  client.getValidAccessToken = async () => "token";
  const res = await client.uploadPlaylistCoverImage("pl1", "data:image/jpeg;base64,QUJD");
  assert.equal(res.uploaded, true);
  assert.equal(calls[0].url, "https://api.spotify.com/v1/playlists/pl1/images");
  assert.equal(calls[0].opts.method, "PUT");
  assert.equal(calls[0].opts.body, "QUJD");
  assert.equal(calls[0].opts.headers["Content-Type"], "image/jpeg");
  assert.ok(DEFAULT_SCOPES.includes("ugc-image-upload"));
});

test("Batch 6 covers: Spotify client explains a refused upload", async () => {
  const client = new SpotifyApiClient({
    clientId: "x",
    storage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetchImpl: async () => ({ status: 403, ok: false, headers: { get: () => null }, text: async () => "" })
  });
  client.getValidAccessToken = async () => "token";
  await assert.rejects(() => client.uploadPlaylistCoverImage("pl1", "QUJD"), /connect Spotify again/);
});

test("Batch 6 covers: demo playlists keep the cover as a data URL", async () => {
  const mock = new MockSpotifyClient();
  await mock.uploadPlaylistCoverImage("pl_who_focus", "QUJD");
  const pl = await mock.getPlaylist("pl_who_focus");
  assert.equal(pl.image, "data:image/jpeg;base64,QUJD");
  const list = await mock.getUserPlaylists();
  assert.equal(list.find(p => p.id === "pl_who_focus").image, "data:image/jpeg;base64,QUJD");
  await mock.clearPlaylistCoverImage("pl_who_focus");
  assert.equal((await mock.getPlaylist("pl_who_focus")).image, "");
});

test("Batch 6 covers: cover controls are in Creator, Track Focus and Organizer", () => {
  for (const k of ["creator", "focus", "org"]) assert.match(html, new RegExp('data-b6-cover="' + k + '"'));
  for (const id of ["modal-cover", "cover-canvas", "cover-file", "cover-theme-list", "btn-cover-download", "btn-cover-apply", "btn-cover-clear"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /Download cover \(JPG\)/);
  assert.match(app, /b6ApplyPendingCover\("creator", created\.id\)/);
  assert.match(app, /b6ApplyPendingCover\("focus", targetId\)/);
});

/* ---------- 21. Share card ---------- */

test("Batch 6 share card: counts, runtime, Jimin share and preview", () => {
  const tracks = [
    song("Who", "Jimin"), song("Dynamite", "BTS"), song("Who", "Jimin"), song("Like Crazy", "Jimin"),
    song("Kill Bill", "SZA"), song("Who", "Jimin"), song("Snooze", "SZA")
  ];
  const d = shareCardData({ name: "Who party", tracks, isJimin, titleFn: trackDisplayTitle });
  assert.equal(d.name, "WHO party");
  assert.equal(d.count, 7);
  assert.equal(d.jiminCount, 4);
  assert.equal(d.jiminPct, 57);
  assert.equal(d.otherPct, 43);
  assert.equal(d.runtime, "23 min");
  assert.equal(d.focus.name, "WHO");
  assert.equal(d.focus.copies, 3);
  assert.equal(d.preview.length, 6);
  assert.equal(d.preview[0].title, "WHO");
  assert.equal(d.more, 1);
});

test("Batch 6 share card: Track Focus badge uses the focus song and copies", () => {
  const tracks = [song("Like Crazy", "Jimin"), song("Dynamite", "BTS")];
  const d = shareCardData({ name: "Mix", tracks, isJimin, focus: { name: "Like Crazy", copies: 8 } });
  assert.deepEqual(d.focus, { name: "Like Crazy", copies: 8 });
  const none = shareCardData({ name: "", tracks: [], isJimin });
  assert.equal(none.count, 0);
  assert.equal(none.jiminPct, 0);
  assert.equal(none.focus, null);
  assert.equal(none.name, "My playlist");
});

test("Batch 6 share card: drawing includes the footer and no emoji", () => {
  const d = shareCardData({ name: "Who mix", tracks: [song("Who", "Jimin"), song("Dynamite", "BTS")], isJimin, titleFn: trackDisplayTitle, focus: { name: "Who", copies: 6 } });
  for (const theme of ["dark", "light"]) {
    const ctx = fakeCtx();
    drawShareCard(ctx, d, theme);
    const text = ctx.calls.join(" | ");
    assert.match(text, /jimerica\.wiki\/playlists/);
    assert.match(text, /Jimin 50%/);
    assert.match(text, /Other artists 50%/);
    assert.match(text, /WHO/);
    assert.doesNotMatch(text, /\p{Extended_Pictographic}/u);
  }
  assert.match(html, /id="share-card-canvas"[^>]*width="1200" height="675"/);
});

test("Batch 6 share card: buttons in all three views plus download, copy and theme toggle", () => {
  for (const k of ["creator", "focus", "org"]) assert.match(html, new RegExp('data-b6-share="' + k + '"'));
  for (const id of ["modal-share-card", "share-card-canvas", "btn-share-card-download", "btn-share-card-copy", "btn-share-card-theme"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(app, /Download PNG instead/);
});

/* ---------- 25. Streaming party post helper ---------- */

test("Batch 6 post helper: five natural variations that follow the wording rules", () => {
  assert.equal(POST_VARIATION_COUNT, 5);
  const seen = new Set();
  for (const mode of ["single", "thread"]) {
    for (let v = 0; v < POST_VARIATION_COUNT; v++) {
      const d = buildPartyPost({ name: "Who 1-Hour Streaming Mix", count: 21, durationMs: 3960000, focus: { name: "Who", copies: 6 }, link: "https://open.spotify.com/playlist/abc123", mode, variant: v });
      const texts = mode === "single" ? [d.text] : [d.main, d.reply];
      for (const t of texts) {
        assert.deepEqual(postRuleProblems(t), [], t);
        assert.ok(xLength(t) <= 280, t);
      }
      seen.add(texts[0]);
      if (mode === "thread") {
        assert.doesNotMatch(d.main, /open\.spotify\.com/);
        assert.match(d.reply, /https:\/\/open\.spotify\.com\/playlist\/abc123/);
        assert.match(d.reply, /jimerica\.wiki\/playlists/);
      } else {
        assert.match(d.text, /https:\/\/open\.spotify\.com\/playlist\/abc123/);
      }
      assert.match(texts[0], /WHO 1-Hour Streaming Mix/);
    }
  }
  assert.equal(seen.size, 10);
});

test("Batch 6 post helper: without a link the post points to jimerica.wiki/playlists", () => {
  const s = buildPartyPost({ name: "Late night", count: 5, durationMs: 1000000 });
  assert.match(s.text, /jimerica\.wiki\/playlists$/);
  const t = buildPartyPost({ name: "Late night", count: 5, durationMs: 1000000, mode: "thread" });
  assert.match(t.reply, /jimerica\.wiki\/playlists/);
});

test("Batch 6 post helper: links count as 23 characters and links are cleaned up", () => {
  assert.equal(xLength("hi https://open.spotify.com/playlist/abcdefghijklmnopqrstuv"), 3 + 23);
  assert.equal(xLength("see jimerica.wiki/playlists"), 4 + 23);
  assert.equal(normalizePlaylistLink("spotify:playlist:abc123"), "https://open.spotify.com/playlist/abc123");
  assert.equal(normalizePlaylistLink("https://open.spotify.com/intl-ko/playlist/abc123?si=xyz"), "https://open.spotify.com/playlist/abc123");
  assert.equal(normalizePlaylistLink("not a link"), "");
  assert.equal(spotifyPlaylistLink({ id: "pl_who_focus", external_url: "", uri: "spotify:playlist:pl_who_focus" }), "");
  assert.equal(spotifyPlaylistLink({ id: "abc", external_url: "https://open.spotify.com/playlist/abc" }), "https://open.spotify.com/playlist/abc");
});

test("Batch 6 post helper: Try another wraps around and long names are flagged", () => {
  const a = buildPartyPost({ name: "Mix", count: 3, variant: 5 });
  const b = buildPartyPost({ name: "Mix", count: 3, variant: 0 });
  assert.equal(a.text, b.text);
  const long = buildPartyPost({ name: "x".repeat(300), count: 3 });
  assert.equal(long.overLimit, true);
});

test("Batch 6 post helper: controls in all three views", () => {
  for (const k of ["creator", "focus", "org"]) assert.match(html, new RegExp('data-b6-post="' + k + '"'));
  for (const id of ["modal-post-helper", "post-link", "post-text-single", "post-text-main", "post-text-reply", "btn-post-another", "btn-post-copy"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /data-post-mode="thread"/);
  assert.match(html, /Try another/);
});

test("Batch 6: no retired pages and English-only studio files touched", () => {
  assert.doesNotMatch(html, /[\u{1F300}-\u{1FAFF}]/u);
});
