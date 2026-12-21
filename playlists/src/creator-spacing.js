/**
 * Streaming spacing check for Playlist Creator.
 * Copies of the same song are matched the same way as Repeated songs (creatorKey).
 * "Songs between" is how many other songs sit between two copies:
 *   0 songs between = back-to-back, fewer than 3 songs between = too close.
 */

import { creatorKey } from "./creator-tools.js?v=20261220-1905";

export const MIN_SONGS_BETWEEN = 3;

function groupPositions(tracks) {
  const groups = new Map();
  (tracks || []).forEach((t, i) => {
    const key = creatorKey(t);
    if (!groups.has(key)) groups.set(key, { key, track: t, positions: [] });
    groups.get(key).positions.push(i);
  });
  return [...groups.values()];
}

/**
 * Pairs of consecutive copies of the same song with fewer than minBetween songs between them.
 * Returns { pairs, repeats, backToBack } where each pair is
 * { key, track, a, b, between, backToBack } with 1-based positions a and b.
 */
export function checkSpacing(tracks, minBetween = MIN_SONGS_BETWEEN) {
  const pairs = [];
  let repeats = 0;
  for (const g of groupPositions(tracks)) {
    if (g.positions.length < 2) continue;
    repeats++;
    for (let j = 1; j < g.positions.length; j++) {
      const between = g.positions[j] - g.positions[j - 1] - 1;
      if (between < minBetween) {
        pairs.push({ key: g.key, track: g.track, a: g.positions[j - 1] + 1, b: g.positions[j] + 1, between, backToBack: between === 0 });
      }
    }
  }
  pairs.sort((x, y) => x.a - y.a || x.b - y.b);
  return { pairs, repeats, backToBack: pairs.filter(p => p.backToBack).length };
}

/** Smallest number of songs between any two consecutive copies of the same song, or Infinity when nothing repeats. */
export function minSongsBetween(tracks) {
  let m = Infinity;
  for (const g of groupPositions(tracks)) {
    for (let j = 1; j < g.positions.length; j++) m = Math.min(m, g.positions[j] - g.positions[j - 1] - 1);
  }
  return m;
}

/** Greedy fill: keep at least d positions between copies of the same song when possible. */
function buildSpaced(groups, n, d) {
  const gs = groups.map(g => ({ items: g.items, first: g.first, left: g.items.length, last: -Infinity }));
  const out = new Array(n);
  for (let p = 0; p < n; p++) {
    let pick = null;
    // Prefer the song with the most copies left that is allowed here (ties: first appearance).
    for (const g of gs) {
      if (!g.left || p - g.last < d) continue;
      if (!pick || g.left > pick.left || (g.left === pick.left && g.first < pick.first)) pick = g;
    }
    // Nothing allowed: use the song whose last copy is furthest back.
    if (!pick) {
      for (const g of gs) {
        if (!g.left) continue;
        if (!pick || g.last < pick.last || (g.last === pick.last && (g.left > pick.left || (g.left === pick.left && g.first < pick.first)))) pick = g;
      }
    }
    out[p] = pick.items[pick.items.length - pick.left];
    pick.left--;
    pick.last = p;
  }
  return out;
}

/**
 * Reorder the playlist so copies of the same song are spread as evenly as possible.
 * Keeps every song and every copy (same multiset), and returns copies unchanged when nothing repeats.
 */
export function spaceOutTracks(tracks) {
  const list = tracks || [];
  const n = list.length;
  const map = new Map();
  list.forEach(t => {
    const k = creatorKey(t);
    if (!map.has(k)) map.set(k, { items: [], first: map.size });
    map.get(k).items.push({ ...t });
  });
  const groups = [...map.values()];
  // Best spacing any order could reach is limited by the song with the most copies.
  let upper = Infinity;
  for (const g of groups) if (g.items.length > 1) upper = Math.min(upper, Math.floor((n - 1) / (g.items.length - 1)));
  if (upper === Infinity) return list.map(t => ({ ...t }));

  let best = null;
  let bestD = 0;
  const run = d => {
    const out = buildSpaced(groups, n, d);
    const got = minSongsBetween(out) + 1;
    if (got > bestD) { bestD = got; best = out; }
    return got;
  };
  // Larger targets also spread copies when the best possible spacing is small, so start from the top.
  // Double upward while the greedy still meets the target, then scan the untried targets downward.
  let d = 1;
  let met = 0;
  while (d <= n + 1) {
    const got = run(d);
    if (bestD >= upper) break;
    if (got < d) break;
    met = d;
    d *= 2;
  }
  if (bestD < upper) {
    for (let e = Math.min(n + 1, d - 1); e > met; e--) {
      run(e);
      if (bestD >= upper) break;
    }
  }
  // Keep the current order when it already spaces copies at least as well.
  const currentD = minSongsBetween(list) + 1;
  if (currentD >= bestD) return list.map(t => ({ ...t }));
  return best;
}

/** Short status text for the spacing check. */
export function spacingSummary(result) {
  const n = result.pairs.length;
  if (!n) return result.repeats ? "Spacing looks good. Every repeated song has at least 3 songs between copies." : "Spacing looks good. No song repeats.";
  const back = result.backToBack ? " (" + result.backToBack + " back-to-back)" : "";
  return n + (n === 1 ? " pair of copies is" : " pairs of copies are") + " too close" + back + ". Aim for at least 3 songs between copies.";
}
