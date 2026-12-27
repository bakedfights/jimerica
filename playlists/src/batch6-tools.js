/**
 * Batch 6 helpers for Playlist Studio: keyboard shortcuts, playlist covers,
 * the shareable summary card and the streaming party post helper.
 * Pure functions, no DOM, so the tests can run them in Node.
 */

/* ---------------- Small text helpers ---------------- */

/** Standing rule: the song title WHO is always written in capitals. */
export function fixWhoCaps(text) {
  return String(text ?? "").replace(/\bWho\b/g, "WHO");
}

export function songWord(n) {
  return n + (n === 1 ? " song" : " songs");
}

export function timeWord(n, unit) {
  return n + " " + unit + (n === 1 ? "" : "s");
}

/** "48 min", "1 hr 12 min", "2 hr". */
export function runtimeText(ms) {
  const mins = Math.max(0, Math.round(Number(ms || 0) / 60000));
  if (mins < 60) return mins + " min";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return timeWord(h, "hr") + (m ? " " + m + " min" : "");
}

export function formatClock(ms) {
  const total = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h) return h + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  return m + ":" + String(s).padStart(2, "0");
}

function titleOf(t, titleFn) {
  if (!t) return "";
  const raw = typeof titleFn === "function" ? titleFn(t) : (t.name || "");
  return fixWhoCaps(raw);
}

function artistOf(t) {
  if (!t) return "";
  if (t.artist) return String(t.artist);
  if (Array.isArray(t.artists)) return t.artists.map(a => (typeof a === "string" ? a : a && a.name) || "").filter(Boolean).join(", ");
  return "";
}

function keyOf(t, titleFn) {
  if (t && t.uri) return String(t.uri);
  return (titleOf(t, titleFn) + "|" + artistOf(t)).toLowerCase();
}

/* ---------------- 18. Keyboard shortcuts ---------------- */

export const TAB_KEYS = ["dashboard", "library", "creator", "organizer", "focus"];

export const SHORTCUT_LIST = [
  { keys: ["Ctrl/Cmd", "Z"], label: "Undo the last change in Playlist Creator, Track Focus or Organizer" },
  { keys: ["Ctrl/Cmd", "Shift", "Z"], alt: ["Ctrl/Cmd", "Y"], label: "Redo" },
  { keys: ["/"], label: "Jump to the search box on this tab" },
  { keys: ["1"], label: "Dashboard" },
  { keys: ["2"], label: "Playlist Library" },
  { keys: ["3"], label: "Playlist Creator" },
  { keys: ["4"], label: "Organizer" },
  { keys: ["5"], label: "Track Focus" },
  { keys: ["?"], label: "Show or hide this list" },
  { keys: ["Esc"], label: "Close an open window" }
];

/** True when the key press belongs to a field the user is typing in. */
export function isTypingTarget(el) {
  if (!el || typeof el !== "object") return false;
  const tag = String(el.tagName || "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (el.isContentEditable) return true;
  const attr = el.getAttribute && el.getAttribute("contenteditable");
  if (attr != null && String(attr).toLowerCase() !== "false") return true;
  return false;
}

/**
 * Work out what a key press should do. Returns null when nothing should happen.
 * Actions: { type: "undo" | "redo" | "search" | "help" | "escape" } or { type: "tab", view }.
 */
export function shortcutForEvent(e, target) {
  if (!e || e.isComposing) return null;
  const key = String(e.key || "");
  const mod = Boolean(e.ctrlKey || e.metaKey);
  if (key === "Escape" || key === "Esc") return { type: "escape" };
  if (isTypingTarget(target || e.target)) return null;
  if (mod && !e.altKey) {
    const lower = key.toLowerCase();
    if (lower === "z") return { type: e.shiftKey ? "redo" : "undo" };
    if (lower === "y" && !e.shiftKey) return { type: "redo" };
    return null;
  }
  if (mod || e.altKey) return null;
  if (key === "/") return { type: "search" };
  if (key === "?") return { type: "help" };
  if (/^[1-5]$/.test(key) && !e.shiftKey) return { type: "tab", view: TAB_KEYS[Number(key) - 1] };
  return null;
}

/** The search box that "/" should focus on each tab. */
export const SEARCH_BOX_FOR_VIEW = {
  dashboard: "#lib-search",
  library: "#lib-search",
  creator: "#creator-jimin-filter",
  organizer: "#org-track-filter",
  focus: "#focus-search-input"
};

/* ---------------- 19. Playlist covers ---------------- */

export const COVER_SIZE = 600;
export const COVER_MAX_BYTES = 256 * 1024;

export const COVER_THEMES = [
  { id: "muse-gold", name: "MUSE Gold", bg: "#e9c46a", bg2: "#c8962e", text: "#2a2112", sub: "#4a3a17", accent: "#fff6dc", mark: "#2a2112" },
  { id: "face-midnight", name: "FACE Midnight", bg: "#141a2e", bg2: "#070a14", text: "#f3efe4", sub: "#c9c3b3", accent: "#d9b25a", mark: "#d9b25a" },
  { id: "who-neon", name: "WHO Neon", bg: "#1a0b2e", bg2: "#3b0f5c", text: "#ffffff", sub: "#f4d6ff", accent: "#ff4fd8", mark: "#5cf2ff" },
  { id: "jimerica-clean", name: "JIMERICA Clean", bg: "#f7f5ef", bg2: "#ece6d8", text: "#1f2024", sub: "#5a5f6b", accent: "#b6891d", mark: "#b6891d" }
];

export function coverTheme(id) {
  return COVER_THEMES.find(t => t.id === id) || COVER_THEMES[0];
}

/** Center square crop of a source image. */
export function centerCropRect(width, height) {
  const w = Math.max(1, Number(width) || 1);
  const h = Math.max(1, Number(height) || 1);
  const side = Math.min(w, h);
  return { sx: Math.round((w - side) / 2), sy: Math.round((h - side) / 2), side };
}

/** Bytes in a base64 string (no data: prefix). */
export function base64Bytes(b64) {
  const s = String(b64 || "").replace(/\s+/g, "");
  if (!s) return 0;
  const pad = s.endsWith("==") ? 2 : s.endsWith("=") ? 1 : 0;
  return Math.floor((s.length * 3) / 4) - pad;
}

export function dataUrlBase64(dataUrl) {
  const m = /^data:([a-z0-9.+/-]+);base64,(.*)$/i.exec(String(dataUrl || ""));
  return m ? { mime: m[1].toLowerCase(), base64: m[2] } : null;
}

/** Check a cover before it goes to Spotify: JPEG and at most 256 KB. */
export function checkCoverPayload(dataUrl) {
  const parsed = dataUrlBase64(dataUrl);
  if (!parsed) return { ok: false, reason: "The cover needs to be a JPG image." };
  if (parsed.mime !== "image/jpeg" && parsed.mime !== "image/jpg") return { ok: false, reason: "Spotify only takes JPG covers." };
  const bytes = base64Bytes(parsed.base64);
  if (!bytes) return { ok: false, reason: "The cover is empty." };
  if (bytes > COVER_MAX_BYTES) return { ok: false, reason: "The cover is bigger than 256 KB. Try a simpler image." };
  return { ok: true, bytes, base64: parsed.base64 };
}

/** Default subtitle for a cover: song count and runtime, plus the focus song when there is one. */
export function defaultCoverSubtitle({ count = 0, durationMs = 0, focusName = "" } = {}) {
  const bits = [];
  if (count) bits.push(songWord(count));
  if (durationMs) bits.push(runtimeText(durationMs));
  let text = bits.join(" · ");
  if (focusName) text = (text ? text + " · " : "") + fixWhoCaps(focusName) + " focus";
  return text;
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const trial = line ? line + " " + w : w;
    if (ctx.measureText(trial).width <= maxWidth || !line) {
      line = trial;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) last = last.slice(0, -1);
    kept[maxLines - 1] = last.trim() + "…";
    return kept;
  }
  return lines;
}

function fitFont(ctx, text, maxWidth, startPx, minPx, weight = "800") {
  let px = startPx;
  while (px > minPx) {
    ctx.font = weight + " " + px + "px Inter, Arial, sans-serif";
    if (ctx.measureText(text).width <= maxWidth) break;
    px -= 2;
  }
  ctx.font = weight + " " + px + "px Inter, Arial, sans-serif";
  return px;
}

/** Draw one of the built-in JIMERICA cover designs onto a 2D canvas context (600x600). */
export function drawCoverDesign(ctx, { theme = "muse-gold", name = "", subtitle = "" } = {}) {
  const t = coverTheme(theme);
  const S = COVER_SIZE;
  const title = fixWhoCaps(String(name || "").trim()) || "My playlist";
  const sub = fixWhoCaps(String(subtitle || "").trim());
  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, t.bg);
  grad.addColorStop(1, t.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  if (t.id === "muse-gold") {
    ctx.strokeStyle = "rgba(255,246,220,0.55)";
    ctx.lineWidth = 10;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(S + 20, -20, 120 + i * 55, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(42,33,18,0.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, S - 56, S - 56);
  } else if (t.id === "face-midnight") {
    ctx.fillStyle = t.accent;
    ctx.fillRect(0, 0, 18, S);
    ctx.strokeStyle = "rgba(217,178,90,0.35)";
    ctx.lineWidth = 2;
    for (let y = 70; y < S; y += 46) {
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(S - 40, y - 30);
      ctx.stroke();
    }
  } else if (t.id === "who-neon") {
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 6;
    ctx.shadowColor = t.accent;
    ctx.shadowBlur = 24;
    ctx.strokeRect(34, 34, S - 68, S - 68);
    ctx.strokeStyle = t.mark;
    ctx.lineWidth = 3;
    ctx.shadowColor = t.mark;
    ctx.beginPath();
    ctx.moveTo(70, S - 120);
    ctx.lineTo(S - 70, S - 120);
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = t.accent;
    ctx.fillRect(0, S - 26, S, 26);
    ctx.strokeStyle = "rgba(182,137,29,0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, S - 60, S - 60);
  }

  // Small JIMERICA mark at the top
  ctx.fillStyle = t.mark;
  ctx.font = "800 26px Inter, Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("JIMERICA", 64, 96);
  ctx.fillRect(64, 110, 64, 5);

  // Playlist name
  ctx.fillStyle = t.text;
  const maxW = S - 128;
  let px = 72;
  ctx.font = "800 " + px + "px Inter, Arial, sans-serif";
  let lines = wrapLines(ctx, title, maxW, 4);
  while (lines.length > 3 && px > 40) {
    px -= 4;
    ctx.font = "800 " + px + "px Inter, Arial, sans-serif";
    lines = wrapLines(ctx, title, maxW, 4);
  }
  if (lines.length === 1) {
    fitFont(ctx, title, maxW, 84, 40);
    px = parseInt(ctx.font.match(/(\d+)px/)[1], 10);
  }
  const lineH = Math.round(px * 1.12);
  const blockH = lines.length * lineH;
  let y = Math.round(S / 2 - blockH / 2 + px * 0.8) + 10;
  ctx.textAlign = "left";
  for (const ln of lines) {
    ctx.fillText(ln, 64, y);
    y += lineH;
  }

  if (sub) {
    ctx.fillStyle = t.sub;
    fitFont(ctx, sub, maxW, 30, 18, "600");
    let shown = sub;
    while (shown.length > 3 && ctx.measureText(shown).width > maxW) shown = shown.slice(0, -2);
    if (shown !== sub) shown = shown.trim() + "…";
    ctx.fillText(shown, 64, Math.min(S - 70, y + 14));
  }
  return t;
}

/* ---------------- 21. Shareable summary card ---------------- */

export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 675;

export const SHARE_CARD_THEMES = {
  dark: { bg: "#151a2b", bg2: "#0b0e18", panel: "rgba(255,255,255,0.05)", text: "#f5f1e6", muted: "#bdb7a8", gold: "#e3b94b", barOther: "#3a4158", line: "rgba(227,185,75,0.35)" },
  light: { bg: "#f7f5ef", bg2: "#ece6d8", panel: "rgba(31,32,36,0.05)", text: "#1f2024", muted: "#5a5f6b", gold: "#b6891d", barOther: "#d4cab8", line: "rgba(182,137,29,0.4)" }
};

/**
 * Numbers for the share card.
 * focus: optional { name, copies } when the playlist was built in Track Focus.
 */
export function shareCardData({ name = "", tracks = [], isJimin = () => false, titleFn = null, focus = null, previewCount = 6 } = {}) {
  const list = Array.isArray(tracks) ? tracks : [];
  const durationMs = list.reduce((s, t) => s + (Number(t && t.duration_ms) || 0), 0);
  let jiminCount = 0;
  for (const t of list) if (isJimin(t)) jiminCount++;
  const total = list.length;
  let jiminPct = total ? Math.round((jiminCount / total) * 100) : 0;
  if (total && jiminCount && !jiminPct) jiminPct = 1;
  if (total && jiminCount < total && jiminPct === 100) jiminPct = 99;

  // Focus song: given by Track Focus, otherwise the Jimin song that repeats the most (if it repeats).
  let focusInfo = null;
  if (focus && focus.name) {
    focusInfo = { name: fixWhoCaps(focus.name), copies: Number(focus.copies) || 0 };
  } else {
    const counts = new Map();
    for (const t of list) {
      if (!isJimin(t)) continue;
      const k = keyOf(t, titleFn);
      const cur = counts.get(k) || { name: titleOf(t, titleFn), copies: 0 };
      cur.copies++;
      counts.set(k, cur);
    }
    const top = [...counts.values()].sort((a, b) => b.copies - a.copies)[0];
    if (top && top.copies > 1) focusInfo = { name: top.name, copies: top.copies, repeated: true };
  }

  const topJimin = [];
  {
    const counts = new Map();
    for (const t of list) {
      if (!isJimin(t)) continue;
      const k = keyOf(t, titleFn);
      const cur = counts.get(k) || { name: titleOf(t, titleFn), copies: 0 };
      cur.copies++;
      counts.set(k, cur);
    }
    topJimin.push(...[...counts.values()].sort((a, b) => b.copies - a.copies).slice(0, 3));
  }

  const preview = [];
  for (let i = 0; i < list.length && preview.length < previewCount; i++) {
    preview.push({ n: i + 1, title: titleOf(list[i], titleFn), artist: artistOf(list[i]), jimin: Boolean(isJimin(list[i])) });
  }

  return {
    name: fixWhoCaps(String(name || "").trim()) || "My playlist",
    count: total,
    durationMs,
    runtime: runtimeText(durationMs),
    jiminCount,
    otherCount: total - jiminCount,
    jiminPct,
    otherPct: total ? 100 - jiminPct : 0,
    focus: focusInfo,
    topJimin,
    preview,
    more: Math.max(0, total - preview.length)
  };
}

function clip(ctx, text, maxWidth) {
  let s = String(text || "");
  if (ctx.measureText(s).width <= maxWidth) return s;
  while (s.length > 1 && ctx.measureText(s + "…").width > maxWidth) s = s.slice(0, -1);
  return s.trim() + "…";
}

/** Draw the 1200x675 share card. */
export function drawShareCard(ctx, data, themeName = "dark") {
  const t = SHARE_CARD_THEMES[themeName] || SHARE_CARD_THEMES.dark;
  const W = SHARE_CARD_WIDTH;
  const H = SHARE_CARD_HEIGHT;
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, t.bg);
  grad.addColorStop(1, t.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = t.gold;
  ctx.fillRect(0, 0, W, 12);
  ctx.fillRect(0, H - 8, W, 8);

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = t.gold;
  ctx.font = "800 26px Inter, Arial, sans-serif";
  ctx.fillText("JIMERICA PLAYLIST STUDIO", 64, 72);

  // Playlist name
  ctx.fillStyle = t.text;
  let px = 64;
  ctx.font = "800 " + px + "px Inter, Arial, sans-serif";
  let lines = wrapLines(ctx, data.name, 680, 3);
  while (lines.length > 2 && px > 40) {
    px -= 4;
    ctx.font = "800 " + px + "px Inter, Arial, sans-serif";
    lines = wrapLines(ctx, data.name, 680, 3);
  }
  let y = 150;
  for (const ln of lines) {
    ctx.fillText(clip(ctx, ln, 680), 64, y);
    y += Math.round(px * 1.1);
  }

  // Stats row
  y += 6;
  ctx.font = "600 30px Inter, Arial, sans-serif";
  ctx.fillStyle = t.muted;
  ctx.fillText(songWord(data.count) + "   ·   " + data.runtime, 64, y);

  // Jimin vs other bar
  y += 44;
  const barW = 680;
  const barH = 22;
  ctx.fillStyle = t.barOther;
  roundRect(ctx, 64, y, barW, barH, 11);
  ctx.fill();
  if (data.count) {
    const jw = Math.max(data.jiminPct ? 12 : 0, Math.round(barW * data.jiminPct / 100));
    ctx.fillStyle = t.gold;
    roundRect(ctx, 64, y, Math.min(barW, jw), barH, 11);
    ctx.fill();
  }
  y += barH + 34;
  ctx.font = "700 26px Inter, Arial, sans-serif";
  ctx.fillStyle = t.gold;
  const jLabel = "Jimin " + data.jiminPct + "%";
  ctx.fillText(jLabel, 64, y);
  const jw2 = ctx.measureText(jLabel).width;
  ctx.fillStyle = t.muted;
  ctx.fillText("Other artists " + data.otherPct + "%", 64 + jw2 + 28, y);

  // Focus badge or top Jimin songs
  y += 52;
  if (data.focus) {
    const label = data.focus.name + (data.focus.copies ? "  ×" + data.focus.copies : "");
    ctx.font = "800 28px Inter, Arial, sans-serif";
    const tw = Math.min(640, ctx.measureText(label).width);
    ctx.fillStyle = t.gold;
    roundRect(ctx, 64, y - 32, tw + 40, 48, 24);
    ctx.fill();
    ctx.fillStyle = themeName === "light" ? "#ffffff" : "#1a1408";
    ctx.fillText(clip(ctx, label, 640), 84, y + 2);
    ctx.font = "600 22px Inter, Arial, sans-serif";
    ctx.fillStyle = t.muted;
    const tag = data.focus.repeated ? "most repeated Jimin song" : "focus song";
    ctx.fillText(tag, 64 + tw + 56, y);
  } else if (data.topJimin.length) {
    ctx.font = "600 24px Inter, Arial, sans-serif";
    ctx.fillStyle = t.muted;
    ctx.fillText(clip(ctx, "Jimin songs: " + data.topJimin.map(s => s.name).join(", "), 680), 64, y);
  }

  // Track preview panel on the right
  const px0 = 790;
  const pw = 346;
  ctx.fillStyle = t.panel;
  roundRect(ctx, px0, 50, pw, 520, 18);
  ctx.fill();
  ctx.strokeStyle = t.line;
  ctx.lineWidth = 2;
  roundRect(ctx, px0, 50, pw, 520, 18);
  ctx.stroke();
  ctx.fillStyle = t.gold;
  ctx.font = "800 22px Inter, Arial, sans-serif";
  ctx.fillText("TRACKLIST", px0 + 26, 92);
  let ty = 136;
  if (!data.preview.length) {
    ctx.fillStyle = t.muted;
    ctx.font = "500 22px Inter, Arial, sans-serif";
    ctx.fillText("No songs yet", px0 + 26, ty);
  }
  for (const row of data.preview) {
    ctx.fillStyle = t.muted;
    ctx.font = "600 20px Inter, Arial, sans-serif";
    ctx.fillText(String(row.n), px0 + 26, ty);
    ctx.fillStyle = row.jimin ? t.gold : t.text;
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.fillText(clip(ctx, row.title, pw - 90), px0 + 60, ty);
    ctx.fillStyle = t.muted;
    ctx.font = "500 18px Inter, Arial, sans-serif";
    ctx.fillText(clip(ctx, row.artist, pw - 90), px0 + 60, ty + 24);
    ty += 66;
  }
  if (data.more > 0) {
    ctx.fillStyle = t.muted;
    ctx.font = "600 20px Inter, Arial, sans-serif";
    ctx.fillText("+ " + songWord(data.more) + " more", px0 + 26, Math.min(ty, 548));
  }

  // Footer
  ctx.fillStyle = t.muted;
  ctx.font = "600 24px Inter, Arial, sans-serif";
  ctx.fillText("jimerica.wiki/playlists", 64, H - 40);
  return t;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* ---------------- 25. Streaming party post helper ---------------- */

export const POST_LIMIT = 280;
export const STUDIO_LINK = "jimerica.wiki/playlists";

/** X counts every link as 23 characters. */
export function xLength(text) {
  const s = String(text || "");
  let n = 0;
  const re = /(https?:\/\/)?\b(?:open\.spotify\.com|[a-z0-9-]+\.[a-z]{2,})(?:\/[^\s]*)?/gi;
  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    n += [...s.slice(last, m.index)].length;
    n += 23;
    last = m.index + m[0].length;
  }
  n += [...s.slice(last)].length;
  return n;
}

/** Turn a pasted Spotify link or URI into a clean https link, or "" if it isn't one. */
export function normalizePlaylistLink(input) {
  const s = String(input || "").trim();
  if (!s) return "";
  let m = /^spotify:playlist:([A-Za-z0-9]+)$/.exec(s);
  if (m) return "https://open.spotify.com/playlist/" + m[1];
  m = /^(?:https?:\/\/)?open\.spotify\.com\/(?:intl-[a-z]+\/)?playlist\/([A-Za-z0-9]+)/i.exec(s);
  if (m) return "https://open.spotify.com/playlist/" + m[1];
  return "";
}

export function spotifyPlaylistLink(pl) {
  if (!pl) return "";
  const fromUrl = normalizePlaylistLink(pl.external_url);
  if (fromUrl) return fromUrl;
  const fromUri = normalizePlaylistLink(pl.uri);
  if (fromUri) return fromUri;
  if (pl.id && !/^pl_/.test(String(pl.id))) return "https://open.spotify.com/playlist/" + pl.id;
  return "";
}

const SINGLE_TEMPLATES = [
  (d) => "Streaming party time. " + d.name + " is ready with " + d.songs + (d.hasRuntime ? " and about " + d.runtime + " of music" : "") + d.focusBit + ". Grab your headphones and let's stream together.",
  (d) => "Anyone up for a streaming party? " + d.name + " has " + d.songs + d.focusBit + ", so there's plenty to play on repeat. Drop in whenever you can.",
  (d) => "New playlist for the streaming party: " + d.name + ". " + d.songsCap + d.focusBit + (d.hasRuntime ? " and " + d.runtime : "") + " to keep us going. Come stream along.",
  (d) => "Made a playlist for today: " + d.name + ". It's " + d.songs + " long" + d.focusBit + ". Put it on, keep it playing and let's stream together.",
  (d) => "Streaming party starts now. Queue up " + d.name + " (" + d.songs + (d.hasRuntime ? ", " + d.runtime : "") + ")" + (d.focusBit ? d.focusBit.replace(/^, with/, " with") : "") + " and let's go."
];

const THREAD_TEMPLATES = [
  (d) => "Streaming party time. " + d.name + " is ready with " + d.songs + (d.hasRuntime ? " and about " + d.runtime + " of music" : "") + d.focusBit + ". Grab your headphones and let's stream together.",
  (d) => "Anyone up for a streaming party? " + d.name + " has " + d.songs + d.focusBit + ". Drop in whenever you can and let's keep it playing.",
  (d) => "New playlist for the streaming party: " + d.name + ". " + d.songsCap + d.focusBit + (d.hasRuntime ? " and " + d.runtime : "") + " to keep us going.",
  (d) => "Made a playlist for today: " + d.name + ". It's " + d.songs + " long" + d.focusBit + ". Put it on and let's stream together.",
  (d) => "Streaming party starts now. Queue up " + d.name + " (" + d.songs + (d.hasRuntime ? ", " + d.runtime : "") + ")" + (d.focusBit ? d.focusBit.replace(/^, with/, " with") : "") + " and let's go."
];

const REPLY_LINES = [
  "Here's the playlist:",
  "Stream along here:",
  "Playlist link:",
  "Jump in here:",
  "Listen along here:"
];

export const POST_VARIATION_COUNT = SINGLE_TEMPLATES.length;

function postFacts({ name, count, durationMs, focus }) {
  const cleanName = fixWhoCaps(String(name || "").trim()) || "my new playlist";
  const focusBit = focus && focus.name
    ? ", with " + fixWhoCaps(focus.name) + (focus.copies > 1 ? " " + focus.copies + " times" : " up front")
    : "";
  return {
    name: cleanName,
    songs: songWord(count || 0),
    songsCap: (count || 0) + (count === 1 ? " song" : " songs"),
    runtime: runtimeText(durationMs),
    // No runtime yet (0, missing or under 30 sec, which rounds to "0 min"): leave the runtime phrase out.
    hasRuntime: Number(durationMs) > 0 && runtimeText(durationMs) !== "0 min",
    focusBit
  };
}

/**
 * Draft the post(s).
 * mode: "single" or "thread". variant: 0..4. link: Spotify playlist link or "".
 */
export function buildPartyPost({ name = "", count = 0, durationMs = 0, focus = null, link = "", mode = "single", variant = 0 } = {}) {
  const d = postFacts({ name, count, durationMs, focus });
  const n = POST_VARIATION_COUNT;
  const v = ((Number(variant) || 0) % n + n) % n;
  const cleanLink = normalizePlaylistLink(link);
  if (mode === "thread") {
    const main = fixWhoCaps(THREAD_TEMPLATES[v](d));
    const reply = REPLY_LINES[v] + " " + (cleanLink || STUDIO_LINK) + (cleanLink ? "\nMore playlists and stats: " + STUDIO_LINK : "");
    return {
      mode: "thread",
      variant: v,
      main,
      reply,
      mainLength: xLength(main),
      replyLength: xLength(reply),
      overLimit: xLength(main) > POST_LIMIT || xLength(reply) > POST_LIMIT
    };
  }
  let text = SINGLE_TEMPLATES[v](d);
  text += "\n\n" + (cleanLink || STUDIO_LINK);
  text = fixWhoCaps(text);
  return { mode: "single", variant: v, text, length: xLength(text), overLimit: xLength(text) > POST_LIMIT };
}

/** Quick check used by tests and the UI: JIMERICA wording rules. */
export function postRuleProblems(text) {
  const s = String(text || "");
  const problems = [];
  if (/\p{Extended_Pictographic}/u.test(s)) problems.push("emoji");
  if (/,\s+and\b/i.test(s)) problems.push("comma before and");
  if (/\bWho\b/.test(s)) problems.push("Who not capitalized");
  if (/\bby Jimin\b/i.test(s)) problems.push("by Jimin");
  return problems;
}
