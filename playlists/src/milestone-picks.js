/**
 * Milestone Picks: Jimin songs closest to their next Spotify stream milestone.
 * Reads the fansite's ../data.js (SONGS: [title, total streams, daily gain or null, is feature]).
 * Uses the same next-milestone steps as jimerica.net (extra.js nextMilestone):
 * every 10M below 100M, every 50M from 100M to 1B, every 100M after that.
 */

export function nextMilestone(n) {
  const total = Number(n) || 0;
  const step = total < 1e8 ? 1e7 : total < 1e9 ? 5e7 : 1e8;
  return Math.floor(total / step) * step + step;
}

/** Pull a top-level "const NAME = ..." JSON value out of data.js source text. */
function readConst(text, name) {
  const re = new RegExp("(?:const|let|var)\\s+" + name + "\\s*=\\s*");
  const m = re.exec(text);
  if (!m) return undefined;
  let i = m.index + m[0].length;
  const start = i;
  const open = text[i];
  if (open === "[" || open === "{") {
    let depth = 0;
    let inStr = false;
    for (; i < text.length; i++) {
      const ch = text[i];
      if (inStr) {
        if (ch === "\\") i++;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') inStr = true;
      else if (ch === "[" || ch === "{") depth++;
      else if (ch === "]" || ch === "}") {
        depth--;
        if (depth === 0) { i++; break; }
      }
    }
  } else if (open === '"') {
    i++;
    while (i < text.length && text[i] !== '"') {
      if (text[i] === "\\") i++;
      i++;
    }
    i++;
  } else {
    while (i < text.length && text[i] !== ";" && text[i] !== "\n") i++;
  }
  try {
    return JSON.parse(text.slice(start, i).trim());
  } catch {
    return undefined;
  }
}

/** Parse the fansite data.js text. Returns null when it can't be read. */
export function parseSiteData(text) {
  if (typeof text !== "string" || !text) return null;
  const songs = readConst(text, "SONGS");
  if (!Array.isArray(songs)) return null;
  const rows = songs
    .filter(s => Array.isArray(s) && typeof s[0] === "string" && Number.isFinite(Number(s[1])))
    .map(s => ({
      title: s[0],
      streams: Number(s[1]),
      daily: s[2] == null || !Number.isFinite(Number(s[2])) ? null : Number(s[2])
    }));
  if (!rows.length) return null;
  const liveAsOf = readConst(text, "LIVE_AS_OF");
  const refreshed = readConst(text, "REFRESHED");
  const updated = readConst(text, "UPDATED");
  return {
    songs: rows,
    liveAsOf: typeof liveAsOf === "string" ? liveAsOf : "",
    refreshed: typeof refreshed === "string" ? refreshed : "",
    updated: typeof updated === "string" ? updated : ""
  };
}

/** "80 million", "1.5 billion", "2.7 billion" */
export function milestoneLabel(n) {
  const v = Number(n) || 0;
  const trim = (x) => String(Math.round(x * 100) / 100);
  if (v >= 1e9) return trim(v / 1e9) + " billion";
  if (v >= 1e6) return trim(v / 1e6) + " million";
  return v.toLocaleString("en-US");
}

export function formatStreams(n) {
  return Math.round(Number(n) || 0).toLocaleString("en-US");
}

/**
 * Songs ranked by how close they are to their next milestone.
 * Closeness is measured in estimated days when a daily gain is known, otherwise by streams left.
 */
export function milestonePicks(songs, { limit = 6 } = {}) {
  const picks = (songs || []).map(s => {
    const target = nextMilestone(s.streams);
    const remaining = Math.max(0, target - s.streams);
    const days = s.daily != null && s.daily > 0 ? Math.max(1, Math.ceil(remaining / s.daily)) : null;
    const span = target - (target < 1e8 ? 0 : 0);
    return {
      title: s.title,
      streams: s.streams,
      daily: s.daily,
      target,
      remaining,
      days,
      progress: Math.max(0, Math.min(1, s.streams / span))
    };
  });
  picks.sort((a, b) => {
    if (a.days != null && b.days != null && a.days !== b.days) return a.days - b.days;
    if (a.days == null && b.days != null) return 1;
    if (a.days != null && b.days == null) return -1;
    if (a.remaining !== b.remaining) return a.remaining - b.remaining;
    return a.title.localeCompare(b.title);
  });
  return picks.slice(0, Math.max(0, limit));
}

/** "December 26, 2026, 3:54 PM KST" from "2026-12-26 15:54 KST". Falls back to the raw text. */
export function liveAsOfLabel(liveAsOf) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{1,2}):(\d{2}))?\s*(KST)?/.exec(String(liveAsOf || "").trim());
  if (!m) return String(liveAsOf || "");
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  let out = date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
  if (m[4] != null) {
    let h = +m[4];
    const ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    out += ", " + h + ":" + m[5] + " " + ap;
  }
  return out + (m[6] ? " KST" : "");
}

/** Load and parse ../data.js. Returns null when the studio is opened without the fansite files. */
export async function loadSiteData(url = "../data.js", fetchFn = globalThis.fetch) {
  if (typeof fetchFn !== "function") return null;
  try {
    const res = await fetchFn(url, { cache: "no-cache" });
    if (!res || !res.ok) return null;
    return parseSiteData(await res.text());
  } catch {
    return null;
  }
}
