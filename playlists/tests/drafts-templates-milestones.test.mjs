import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  DRAFT_KEYS,
  TEMPLATES_KEY,
  cleanCreatorDraft,
  cleanFocusDraft,
  cleanTemplateName,
  clearDraft,
  creatorDraftHasWork,
  deleteTemplate,
  draftSignature,
  listTemplates,
  loadDraft,
  restoreTemplate,
  saveDraft,
  saveTemplate,
  templateSongCount
} from "../src/studio-drafts.js";
import {
  formatStreams,
  liveAsOfLabel,
  loadSiteData,
  milestoneLabel,
  milestonePicks,
  nextMilestone,
  parseSiteData
} from "../src/milestone-picks.js";

function mem() {
  const map = new Map();
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
    map
  };
}

const track = (name, n, artist = "Jimin") => ({
  id: String(n).padStart(22, "0"),
  uri: "spotify:track:" + String(n).padStart(22, "0"),
  name,
  artist,
  artists: [artist],
  album: "MUSE",
  duration_ms: 160000,
  is_playable: true
});

/* ---------- Drafts ---------- */

test("drafts: creator draft round-trips through storage with songs, name and note", () => {
  const s = mem();
  const data = { tracks: [track("WHO", 1), track("WHO", 1), track("Dynamite", 9, "BTS")], name: "My mix", description: "d", note: "No shuffle", privacy: "true", category: "Streaming Focus", imported: { id: "p1", name: "Old" } };
  assert.equal(saveDraft("creator", data, s, 1000), true);
  const back = loadDraft("creator", s);
  assert.equal(back.savedAt, 1000);
  assert.equal(back.data.tracks.length, 3, "duplicate copies are kept");
  assert.equal(back.data.name, "My mix");
  assert.equal(back.data.note, "No shuffle");
  assert.equal(back.data.privacy, "true");
  assert.deepEqual(back.data.imported, { id: "p1", name: "Old" });
});

test("drafts: focus draft keeps copies, supporting songs, settings and custom order", () => {
  const s = mem();
  const data = {
    items: [{ track: track("Closer Than This", 2), copies: 7 }],
    supporting: [track("Run BTS", 3, "BTS")],
    placement: "grouped", spacing: "1", cycle: "false",
    name: "Closer push", description: "", privacy: "false",
    customOrder: [{ ...track("Closer Than This", 2), role: "focus" }, { ...track("Run BTS", 3, "BTS"), role: "support" }]
  };
  saveDraft("focus", data, s);
  const back = loadDraft("focus", s).data;
  assert.equal(back.items[0].copies, 7);
  assert.equal(back.placement, "grouped");
  assert.equal(back.spacing, "1");
  assert.equal(back.cycle, "false");
  assert.equal(back.customOrder.length, 2);
  assert.equal(back.customOrder[1].role, "support");
});

test("drafts: creator and focus drafts use separate keys and clearing one keeps the other", () => {
  const s = mem();
  saveDraft("creator", { tracks: [track("WHO", 1)] }, s);
  saveDraft("focus", { items: [{ track: track("WHO", 1), copies: 5 }] }, s);
  assert.notEqual(DRAFT_KEYS.creator, DRAFT_KEYS.focus);
  clearDraft("creator", s);
  assert.equal(loadDraft("creator", s), null);
  assert.ok(loadDraft("focus", s));
});

test("drafts: broken or missing stored data loads as no draft", () => {
  const s = mem();
  s.setItem(DRAFT_KEYS.creator, "{not json");
  assert.equal(loadDraft("creator", s), null);
  s.setItem(DRAFT_KEYS.focus, JSON.stringify({ v: 1 }));
  assert.equal(loadDraft("focus", s), null);
  assert.equal(loadDraft("creator", null), null);
});

test("drafts: storage that throws (private mode or quota) fails quietly", () => {
  const bad = { getItem() { throw new Error("no"); }, setItem() { throw new Error("quota"); }, removeItem() { throw new Error("no"); } };
  assert.equal(saveDraft("creator", { tracks: [] }, bad), false);
  assert.equal(loadDraft("creator", bad), null);
  clearDraft("creator", bad);
});

test("drafts: blank creator means no songs and no custom name", () => {
  assert.equal(creatorDraftHasWork({ tracks: [], name: "" }), false);
  assert.equal(creatorDraftHasWork({ tracks: [], name: "My New Playlist" }), false);
  assert.equal(creatorDraftHasWork({ tracks: [], name: "Late night" }), true);
  assert.equal(creatorDraftHasWork({ tracks: [track("WHO", 1)] }), true);
});

test("drafts: signatures ignore fields the studio doesn't store and change with the songs", () => {
  const a = { tracks: [{ ...track("WHO", 1), extra: 1 }], name: "x" };
  const b = { tracks: [track("WHO", 1)], name: "x" };
  assert.equal(draftSignature("creator", a), draftSignature("creator", b));
  assert.notEqual(draftSignature("creator", b), draftSignature("creator", { tracks: [], name: "x" }));
  assert.equal(cleanFocusDraft({ spacing: "9" }).spacing, "2");
  assert.equal(cleanCreatorDraft(null), null);
});

test("drafts: WHO version labels are kept exactly in drafts", () => {
  const s = mem();
  saveDraft("creator", { tracks: [track("WHO (Acoustic Remix)", 4), track("WHO (Remixes ver.)", 5), track("WHO (WANDER ver.)", 6)] }, s);
  assert.deepEqual(loadDraft("creator", s).data.tracks.map(t => t.name), ["WHO (Acoustic Remix)", "WHO (Remixes ver.)", "WHO (WANDER ver.)"]);
});

/* ---------- Templates ---------- */

test("templates: save, list and keep creator and focus templates apart", () => {
  const s = mem();
  const r1 = saveTemplate({ name: "  Evening   mix ", kind: "creator", data: { tracks: [track("WHO", 1)], name: "Evening" } }, s);
  assert.equal(r1.ok, true);
  assert.equal(r1.template.name, "Evening mix");
  saveTemplate({ name: "Closer push", kind: "focus", data: { items: [{ track: track("Closer Than This", 2), copies: 4 }], supporting: [track("Run BTS", 3, "BTS")] } }, s);
  const all = listTemplates(s);
  assert.equal(all.length, 2);
  assert.equal(all.filter(t => t.kind === "creator").length, 1);
  assert.equal(templateSongCount(all.find(t => t.kind === "focus")), 5);
  assert.equal(templateSongCount(all.find(t => t.kind === "creator")), 1);
});

test("templates: same name and kind replaces and returns the old one for undo", () => {
  const s = mem();
  saveTemplate({ name: "Mix", kind: "creator", data: { tracks: [track("WHO", 1)] } }, s);
  const r = saveTemplate({ name: "mix", kind: "creator", data: { tracks: [track("WHO", 1), track("Be Mine", 2)] } }, s);
  assert.ok(r.replaced);
  assert.equal(listTemplates(s).length, 1);
  assert.equal(listTemplates(s)[0].data.tracks.length, 2);
  restoreTemplate(r.replaced, s);
  assert.equal(listTemplates(s)[0].data.tracks.length, 1);
});

test("templates: delete returns the template and undo puts it back in place", () => {
  const s = mem();
  for (const n of ["A", "B", "C"]) saveTemplate({ name: n, kind: "creator", data: { tracks: [track(n, 1)] } }, s);
  const id = listTemplates(s)[1].id;
  const entry = deleteTemplate(id, s);
  assert.deepEqual(listTemplates(s).map(t => t.name), ["A", "C"]);
  restoreTemplate(entry, s);
  assert.deepEqual(listTemplates(s).map(t => t.name), ["A", "B", "C"]);
  assert.equal(deleteTemplate("missing", s), null);
});

test("templates: empty names are rejected and long names are trimmed", () => {
  const s = mem();
  assert.equal(saveTemplate({ name: "   ", kind: "creator", data: {} }, s).ok, false);
  assert.equal(cleanTemplateName("x".repeat(100)).length, 60);
});

test("templates: templates live under their own key, apart from drafts and backups", () => {
  const s = mem();
  saveTemplate({ name: "A", kind: "creator", data: { tracks: [] } }, s);
  assert.deepEqual([...s.map.keys()], [TEMPLATES_KEY]);
  s.setItem(TEMPLATES_KEY, "garbage");
  assert.deepEqual(listTemplates(s), []);
});

/* ---------- Milestone picks ---------- */

test("milestones: next milestone follows the jimerica.wiki steps", () => {
  assert.equal(nextMilestone(52665078), 60000000);
  assert.equal(nextMilestone(79880303), 80000000);
  assert.equal(nextMilestone(95000000), 100000000);
  assert.equal(nextMilestone(347032002), 350000000);
  assert.equal(nextMilestone(429662948), 450000000);
  assert.equal(nextMilestone(2620767067), 2700000000);
  assert.equal(nextMilestone(100000000), 150000000);
});

test("milestones: reads the fansite data.js, including null daily gains", () => {
  const text = 'const UPDATED = "2026-12-25";\nconst LIVE_AS_OF = "2026-12-26 15:54 KST";\nconst SONGS = [\n ["WHO", 100, 5, false],\n ["Be Mine", 50, null, false]\n];\nconst WHO = [["KR", 1]];';
  const d = parseSiteData(text);
  assert.equal(d.songs.length, 2);
  assert.equal(d.songs[1].daily, null);
  assert.equal(d.liveAsOf, "2026-12-26 15:54 KST");
  assert.equal(parseSiteData("<html>not found</html>"), null);
  assert.equal(parseSiteData(""), null);
});

test("milestones: parses the real site data.js in this repo", () => {
  let text = null;
  for (const rel of ["../../data.js", "../../../data.js", "file:///workspace/jimin/jimerica-playlists-res95/data.js"]) {
    try { text = readFileSync(new URL(rel, import.meta.url), "utf8"); break; } catch {}
  }
  assert.ok(text, "data.js found");
  const d = parseSiteData(text);
  assert.ok(d.songs.length >= 30);
  assert.ok(d.songs.some(s => s.title === "WHO"));
  assert.ok(d.songs.some(s => s.title === "WHO - Acoustic Remix"));
});

test("milestones: picks are sorted by estimated days away and carry streams left", () => {
  const songs = [
    { title: "A", streams: 95_000_000, daily: 100_000 },
    { title: "B", streams: 50_000_000, daily: 5_000_000 },
    { title: "C", streams: 59_000_000, daily: null },
    { title: "D", streams: 1_480_000_000, daily: 1_000_000 }
  ];
  const picks = milestonePicks(songs, { limit: 3 });
  assert.deepEqual(picks.map(p => p.title), ["B", "D", "A"]);
  assert.equal(picks[0].target, 60_000_000);
  assert.equal(picks[0].remaining, 10_000_000);
  assert.equal(picks[0].days, 2);
  const all = milestonePicks(songs, { limit: 10 });
  assert.equal(all[3].title, "C");
  assert.equal(all[3].days, null);
  assert.equal(all[2].target, 100_000_000);
});

test("milestones: labels are readable", () => {
  assert.equal(milestoneLabel(80_000_000), "80 million");
  assert.equal(milestoneLabel(2_700_000_000), "2.7 billion");
  assert.equal(milestoneLabel(1_000_000_000), "1 billion");
  assert.equal(formatStreams(119697), "119,697");
  assert.equal(liveAsOfLabel("2026-12-26 15:54 KST"), "December 26, 2026, 3:54 PM KST");
  assert.equal(liveAsOfLabel("2026-12-26 00:05 KST"), "December 26, 2026, 12:05 AM KST");
});

test("milestones: missing data.js (standalone copy) resolves to null instead of throwing", async () => {
  assert.equal(await loadSiteData("../data.js", async () => ({ ok: false, status: 404 })), null);
  assert.equal(await loadSiteData("../data.js", async () => { throw new Error("offline"); }), null);
  const ok = await loadSiteData("../data.js", async () => ({ ok: true, text: async () => 'const SONGS = [["WHO", 10, 1, false]];' }));
  assert.equal(ok.songs[0].title, "WHO");
});

/* ---------- Page wiring ---------- */

test("page: draft, template and milestone controls are in the Playlist Studio page", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const id of ["creator-draft-banner", "btn-creator-restore-draft", "btn-creator-discard-draft", "creator-draft-status",
    "focus-draft-banner", "btn-focus-restore-draft", "btn-focus-discard-draft", "focus-draft-status",
    "creator-user-template-list", "btn-creator-save-template", "focus-user-template-list", "btn-focus-save-template",
    "milestone-picks", "milestone-picks-list", "creator-starter-buttons"]) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(html.slice(html.indexOf("creator-user-templates"), html.indexOf("creator-layout"))), "no emojis in new creator copy");
});
