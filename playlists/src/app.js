/**
 * JIMERICA Playlist Studio — Main UI Controller
 * Planned page: jimerica.net/playlists (short page name: "Playlists")
 */

import {
  buildAuthorizationUrl,
  clearTokens,
  getDefaultRedirectUri,
  handleAuthCallback,
  loadTokens
} from "./auth.js?v=20261221-0821";
import {
  createBackupPayload,
  exportAsCsv,
  exportAsSpotifyUris,
  exportAsText,
  formatDuration,
  formatTotalDurationVerbose,
  parseBackupJson,
  slugifyFilename,
  triggerDownload
} from "./export.js?v=20261221-0821";
import { canEditPlaylist, comparePlaylists, compareSummaryText } from "./playlist-compare.js?v=20261221-0821";
import { DEMO_CATALOG, MockSpotifyClient } from "./mock-spotify.js?v=20261221-0821";
import { SpotifyApiClient } from "./spotify-api.js?v=20261221-0821";
import { StudioStore } from "./storage.js?v=20261221-0821";
import {
  buildCreatorSearchQueries,
  buildTrackFocusPlaylist,
  detectDuplicates,
  detectUnavailableTracks,
  focusPreviewTracks,
  focusPreviewUris,
  mergeTrackLists,
  moveTrackAt,
  moveTrackInList,
  removeTrackIndices,
  sortTracks,
  summarizeFocusTracks
} from "./studio-logic.js?v=20261221-0821";
import {
  appendUniqueTracks,
  filterJiminTracksByAlbum,
  isJiminName,
  isJiminSearchText,
  jiminCatalogTracks,
  mergeJiminDetails,
  trackDisplayTitle
} from "./jimin-catalog.js?v=20261221-0821";
import {
  CREATOR_NOTE_MAX,
  CREATOR_TEMPLATES,
  JIMIN_GROUPS,
  STARTER_TEMPLATES,
  buildStarterTemplate,
  cleanCreatorNote,
  buildTemplateTracks,
  creatorKey,
  decodeTracklistLink,
  encodeTracklistLink,
  isJiminTrack,
  isVersionTitle,
  mixJiminWithOthers,
  moveItem,
  shuffleTracks,
  spreadSongCopies,
  tracksInGroup
} from "./creator-tools.js?v=20261221-0821";
import {
  fillToTarget,
  findRepeatedSongs,
  hasUnknownDurations,
  parseTarget,
  prepareImportedTracks,
  removeAllExtraCopies,
  removeExtraCopies,
  replaceUris,
  spotifyEmbedUrl,
  targetLabel,
  targetStatus,
  totalDurationMs,
  trimToTarget
} from "./creator-extras.js?v=20261221-0821";
import {
  breakdownLabel,
  distinctSongs,
  formatSessionLength,
  jiminBreakdown,
  loopsLabel,
  parseSessionHours,
  streamingSession,
  swapSong
} from "./creator-session.js?v=20261221-0821";
import {
  MIN_SONGS_BETWEEN,
  checkSpacing,
  minSongsBetween,
  spaceOutTracks,
  spacingSummary
} from "./creator-spacing.js?v=20261221-0821";
import {
  cleanFocusDraft,
  cleanTemplateName,
  clearDraft,
  creatorDraftHasWork,
  deleteTemplate,
  draftSignature,
  draftTimeLabel,
  listTemplates,
  loadDraft,
  restoreTemplate,
  saveDraft,
  saveTemplate,
  templateSongCount
} from "./studio-drafts.js?v=20261221-0821";
import {
  formatStreams,
  liveAsOfLabel,
  loadSiteData,
  milestoneLabel,
  milestonePicks
} from "./milestone-picks.js?v=20261231spotifyday";
import {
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
  spotifyTrackIdFromLine,
  toggleFavorite
} from "./batch2-tools.js?v=20261221-0821";
import {
  addDoNotUse,
  artistSpacingSummary,
  checkArtistSpacing,
  clearRecent,
  doNotUseReason,
  fixArtistSpacing,
  isLocked,
  keepLockedInPlace,
  loadDoNotUse,
  loadRecent,
  lockedCount,
  rememberRecent,
  removeDoNotUse,
  setLockedAt,
  shuffleKeepingLocked,
  skippedNote,
  spaceFocusSupportingArtists,
  splitDoNotUse
} from "./batch3-tools.js?v=20261221-0821";
import {
  VERSION_FAMILIES,
  clampVersionCount,
  familyVersions,
  makeVersions,
  partName,
  planQuickBuild,
  quickBuildSupportPool,
  rotateFocusVersions,
  rotationCounts,
  splitIntoParts,
  suggestNameAndDescription,
  versionFamilyOf,
  versionName
} from "./batch4-tools.js?v=20261221-0821";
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
} from "./batch5-tools.js?v=20261221-0821";
import {
  COVER_THEMES,
  POST_VARIATION_COUNT,
  SEARCH_BOX_FOR_VIEW,
  SHORTCUT_LIST,
  buildPartyPost,
  centerCropRect,
  checkCoverPayload,
  defaultCoverSubtitle,
  drawCoverDesign,
  drawShareCard,
  fixWhoCaps,
  normalizePlaylistLink,
  shareCardData,
  shortcutForEvent,
  spotifyPlaylistLink
} from "./batch6-tools.js?v=202612281230";
import { DEMO_CATALOG as DEMO_SONGS_FOR_PASTE } from "./mock-spotify.js?v=20261221-0821";

// Public Client ID of the JIMERICA Playlist Studio app in Spotify's developer dashboard.
const JIMERICA_CLIENT_ID = "b10c346e2d6d4869a95e51a9afc78de2";

const creatorSelection = new Set();

/* Batch 4 state (declared early because the first render runs before the Batch 4 code below). */
const focusRotation = {}; // familyId -> { enabled, keys: [] | null (null = all versions) }
let creatorRotation = { enabled: false, keys: null };
let creatorRotatedBase = null; // playlist before the last creator rotation, so turning it off puts versions back
let quickBuildBefore = null;
const suggestState = {
  creator: { variant: -1, before: null },
  focus: { variant: -1, before: null }
};
let focusVersions = [];
let focusVersionIndex = 0;
let creatorParts = [];
let creatorPartIndex = 0;
const focusSupportSelection = new Set();

/* Batch 5 state (declared early because the first render runs before the Batch 5 code below). */
const librarySelection = new Set();
let libraryVisibleIds = [];
let libraryBulkPanel = ""; // "", "add", "remove" or "category"
let libraryBulkUndo = null; // { label, entries: [{ id, uris, categories, freshness }] }
let libraryBulkBusy = false;
const libraryTrackCache = new Map(); // playlist id -> tracks, for the Remove a song list
let refreshUndo = null; // { id, uris, freshness, name }
const replacePickers = new Map(); // "org:3" / "creator:3" / "focus:3" -> { query }
const finalCheckUndo = { creator: null, focus: null };
let creatorDemoUnavailableAdded = false;
let orgUndoTracks = null;
const focusSetupUndo = [];


const store = new StudioStore();
const mockClient = new MockSpotifyClient();

const state = {
  mode: "demo", // "live" | "demo" | "offline"
  client: mockClient,
  user: null,
  playlists: [],
  activeView: "dashboard",

  // Creator workspace
  creatorResults: [],
  creatorPager: null, // { client, queries: [{ q, offset, done }], heading } for Load more
  creatorSelected: [],
  creatorJiminTracks: [],
  creatorJiminLoadToken: 0,
  creatorUndo: [],
  creatorDragFrom: null,
  creatorImported: null, // { id, name } of the existing playlist loaded into the creator
  creatorPreviewKey: null,
  creatorNoteFromLink: "", // song shown in the one-at-a-time preview player

  // Organizer workspace
  orgPlaylistId: null,
  orgTracks: [],
  orgOriginalTracks: [],
  orgHasPendingOrder: false,
  orgSelectedDupIndices: new Set(),

  // Track Focus workspace
  focusJiminTracks: [],
  focusJiminFilter: "",
  focusHideVersions: false,
  focusSearchResults: [],
  focusPager: null, // { client, q, offset, done } for Load more
  focusItems: [], // [{ track, copies }]
  focusSupporting: [],
  focusPreview: null,
  focusCustomOrder: null, // rearranged preview tracks, or null while the preview follows the auto order
  focusSkipSeed: false, // true after restoring a draft that was intentionally empty

  // Active backup preview
  previewBackup: null
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toast(message, type = "info") {
  const stack = $("#toast-stack");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.25s";
    setTimeout(() => el.remove(), 260);
  }, 4200);
}

function setProgress(pct) {
  const bar = $("#global-progress");
  if (!bar) return;
  bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  if (pct >= 100) {
    setTimeout(() => { bar.style.width = "0%"; }, 450);
  }
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add("open");
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("open");
}

let confirmResolver = null;
function askConfirm({ title, bodyHtml, confirmLabel = "Confirm", danger = true }) {
  $("#modal-confirm-title").textContent = title;
  $("#modal-confirm-body").innerHTML = bodyHtml;
  const okBtn = $("#btn-confirm-ok");
  okBtn.textContent = confirmLabel;
  okBtn.className = danger ? "btn btn-danger" : "btn btn-primary";
  openModal("modal-confirm");
  return new Promise(resolve => {
    confirmResolver = resolve;
  });
}

async function copyTextToClipboard(text, label = "Copied to clipboard") {
  try {
    await navigator.clipboard.writeText(text);
    toast(label, "success");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast(label, "success");
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = $("#btn-theme");
  if (btn) btn.textContent = theme === "dark" ? "Light" : "Dark";
  store.setTheme(theme);
}

const VALID_VIEWS = new Set(["dashboard", "library", "creator", "organizer", "focus"]);
const ACTIVE_VIEW_STORAGE_KEY = "jimerica_playlist_active_view";

function getSavedView() {
  const hashView = String(window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
  if (VALID_VIEWS.has(hashView)) return hashView;
  try {
    const stored = String(window.sessionStorage.getItem(ACTIVE_VIEW_STORAGE_KEY) || "").trim().toLowerCase();
    if (VALID_VIEWS.has(stored)) return stored;
  } catch {
    // sessionStorage unavailable
  }
  return "dashboard";
}

function switchView(viewName, { updateHash = true } = {}) {
  if (!VALID_VIEWS.has(viewName)) return;
  state.activeView = viewName;
  $$(".view").forEach(v => v.classList.toggle("active", v.id === `view-${viewName}`));
  $$(".nav-tab").forEach(tab => {
    const active = tab.dataset.view === viewName;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  try {
    window.sessionStorage.setItem(ACTIVE_VIEW_STORAGE_KEY, viewName);
  } catch {
    // ignore storage errors
  }
  if (updateHash && !/(?:^|[#&])tracklist=/.test(window.location.hash || "")) {
    const nextHash = `#${viewName}`;
    if (window.location.hash !== nextHash) {
      try {
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${nextHash}`);
      } catch {
        // ignore history errors
      }
    }
  }
  if (viewName === "organizer") renderOrganizerSelector();
  if (viewName === "focus") { renderFocusWorkspace(); ensureFocusJiminLoaded(); }
  updateCreatorMobileBar();
}

function updateModeChrome() {
  const pill = $("#mode-pill");
  const pillText = $("#mode-pill-text");
  const connectBtn = $("#btn-connect-modal");
  const disconnectBtn = $("#btn-disconnect");

  pill.className = `mode-pill ${state.mode}`;
  if (state.mode === "live") {
    pillText.textContent = `Spotify: ${state.user?.display_name || "Connected"}`;
    connectBtn.hidden = true;
    disconnectBtn.hidden = false;
  } else if (state.mode === "demo") {
    pillText.textContent = "Demo Mode (Mock Data)";
    connectBtn.hidden = false;
    disconnectBtn.hidden = true;
  } else {
    pillText.textContent = "Offline Export Mode";
    connectBtn.hidden = false;
    disconnectBtn.hidden = true;
  }

  const saveLabel = state.mode === "live"
    ? "Save to Spotify"
    : state.mode === "demo"
      ? "Save to Demo Library"
      : "Export Tracklist (Offline)";
  $("#btn-creator-save").textContent = saveLabel;
  $("#btn-focus-save-spotify").textContent = saveLabel;
}

async function setMode(mode) {
  state.mode = mode;
  if (mode === "live") {
    const clientId = JIMERICA_CLIENT_ID;
    state.client = new SpotifyApiClient({
      clientId,
      onProgress: ({ step, totalSteps }) => setProgress(Math.round((step / totalSteps) * 90))
    });
    try {
      setProgress(25);
      state.user = await state.client.getCurrentUser();
      await loadPlaylists();
      setProgress(100);
      toast(`Connected to Spotify as ${state.user.display_name}.`, "success");
    } catch (err) {
      setProgress(100);
      toast(err.message, "error");
      clearTokens();
      return setMode("demo");
    }
  } else if (mode === "demo") {
    state.client = mockClient;
    state.user = await mockClient.getCurrentUser();
    await loadPlaylists();
  } else {
    state.client = null;
    state.user = null;
    state.playlists = [];
  }

  updateModeChrome();
  renderAll();
  loadCreatorJiminColumn();
}

async function loadPlaylists() {
  if (!state.client) {
    state.playlists = [];
    return;
  }
  setProgress(35);
  const lists = await state.client.getUserPlaylists();
  for (const pl of lists) {
    store.syncPlaylistSnapshot(pl);
  }
  state.playlists = lists;
  setProgress(100);
  if (!state.orgPlaylistId && lists.length > 0) {
    state.orgPlaylistId = lists[0].id;
    await loadOrganizerTracks(state.orgPlaylistId);
  }
}

function renderAll() {
  renderDashboard();
  renderCategorySelects();
  renderLibrary();
  renderCreatorSelected();
  renderOrganizerSelector();
  renderCompareCard();
  if (state.mode === "live") {
    state.focusSupporting = state.focusSupporting.filter(t => !String(t.id || "").startsWith("0K69172222"));
    state.focusJiminTracks = [];
  }
  renderFocusWorkspace();
  if (state.activeView === "focus") ensureFocusJiminLoaded();
}

/* ==================== DASHBOARD ==================== */

function renderDashboard() {
  const totalTracks = state.playlists.reduce((s, p) => s + Number(p.trackCount || 0), 0);
  const categories = store.getCategories();
  const backups = store.getBackups();

  $("#stat-playlists").textContent = String(state.playlists.length);
  $("#stat-tracks").textContent = String(totalTracks);
  $("#stat-categories").textContent = String(categories.length);
  $("#stat-backups").textContent = String(backups.length);
  $("#nav-count-library").textContent = String(state.playlists.length);

  const statusBox = $("#dash-connection-status");
  if (state.mode === "live") {
    statusBox.className = "notice notice-green";
    statusBox.innerHTML = `<strong>Connected to Spotify:</strong> Signed in as <strong>${esc(state.user?.display_name)}</strong>. All playlist saves and edits write directly to your Spotify account after confirmation.`;
  } else if (state.mode === "demo") {
    statusBox.className = "notice notice-gold";
    statusBox.innerHTML = `<strong>Demo Mode active:</strong> You're trying sample JIMERICA playlists and nothing here changes a real Spotify account. Connect Spotify anytime to manage your real playlists, or switch to Offline Export Mode.`;
  } else {
    statusBox.className = "notice notice-blue";
    statusBox.innerHTML = `<strong>Offline Export Mode:</strong> No Spotify login needed. Build Track Focus or custom playlists and export them as copyable text, Spotify URIs, CSV, or JSON backup.`;
  }

  const activity = store.getActivity();
  const actEl = $("#dash-activity-list");
  if (!activity.length) {
    actEl.innerHTML = `<div class="empty-state">No actions logged yet. Create a playlist, run Track Focus, or back up a playlist to see confirmed operations here.</div>`;
  } else {
    actEl.innerHTML = activity.slice(0, 8).map(item => `
      <div class="track-row" style="grid-template-columns: minmax(0,1fr) auto;">
        <div class="track-info">
          <div class="track-title">${esc(item.summary)}</div>
          <div class="track-sub">${esc(item.detail)}</div>
        </div>
        <span class="badge">${new Date(item.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
      </div>
    `).join("");
  }
}

/* ==================== CATEGORIES & LIBRARY ==================== */

function renderCategorySelects() {
  const cats = store.getCategories();
  const libSel = $("#lib-filter-cat");
  const curLib = libSel.value || "all";
  libSel.innerHTML = `<option value="all">All categories</option>` + cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  libSel.value = cats.includes(curLib) ? curLib : "all";

  const crSel = $("#cr-category");
  const curCr = crSel.value || "";
  crSel.innerHTML = `<option value="">None</option>` + cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  crSel.value = cats.includes(curCr) ? curCr : "";

  const chipWrap = $("#category-chips");
  chipWrap.innerHTML = cats.map(c => `
    <span class="chip">
      ${esc(c)}
      <button type="button" data-del-category="${esc(c)}" title="Delete category" aria-label="Remove category ${esc(c)}">×</button>
    </span>
  `).join("");
}

function renderLibrary() {
  const grid = $("#library-grid");
  const q = ($("#lib-search").value || "").trim().toLowerCase();
  const catFilter = $("#lib-filter-cat").value || "all";
  const visFilter = $("#lib-filter-vis").value || "all";
  const sortMode = $("#lib-sort").value || "modified_desc";

  let items = state.playlists.map(pl => ({
    ...pl,
    meta: store.getPlaylistMeta(pl.id)
  }));

  if (q) {
    items = items.filter(p =>
      p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q)
    );
  }
  if (catFilter !== "all") {
    items = items.filter(p => (p.meta.categories || []).includes(catFilter));
  }
  if (visFilter === "public") items = items.filter(p => p.public);
  if (visFilter === "private") items = items.filter(p => !p.public);

  items.sort((a, b) => {
    if (sortMode === "name_asc") return a.name.localeCompare(b.name);
    if (sortMode === "tracks_desc") return b.trackCount - a.trackCount;
    return (b.meta.modifiedAt || "").localeCompare(a.meta.modifiedAt || "");
  });

  if (!items.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">${
      state.mode === "offline"
        ? "Offline Export Mode does not load Spotify library playlists. Switch to Connect Spotify or Demo Mode, or use Playlist Creator and Track Focus directly."
        : "No playlists match your current search or filter."
    }</div>`;
  } else {
    grid.innerHTML = items.map(pl => {
      const modDate = pl.meta.modifiedAt ? new Date(pl.meta.modifiedAt).toLocaleDateString() : "Tracked today";
      const catsHtml = (pl.meta.categories || []).map(c => `<span class="badge badge-gold">${esc(c)}</span>`).join("");
      const fresh = libraryFreshness(pl);
      const picked = librarySelection.has(pl.id);
      return `
        <article class="pl-card${picked ? " is-picked" : ""}" data-lib-card="${esc(pl.id)}">
          ${/^(data:image\/|https:\/\/)/.test(pl.image || "") ? `<img class="pl-cover-thumb" src="${esc(pl.image)}" alt="Cover of ${esc(pl.name)}">` : ""}
          <div class="pl-card-top">
            <h3 class="pl-name">${esc(pl.name)}</h3>
            <span class="pl-pick-wrap">
              <span class="badge ${pl.public ? "badge-green" : ""}">${pl.public ? "Public" : "Private"}</span>
              <label class="pl-pick" title="Select this playlist to update it together with others">
                <input type="checkbox" data-lib-select="${esc(pl.id)}" aria-label="Select ${esc(pl.name)}"${picked ? " checked" : ""}>
                <span>Select</span>
              </label>
            </span>
          </div>
          <p class="pl-desc">${esc(pl.description || "No description")}</p>
          <div class="pl-meta">
            <span><strong>${pl.trackCount}</strong> tracks</span>
            <span>·</span>
            <span>Updated ${esc(modDate)}</span>
          </div>
          <div class="fresh-row">
            <span class="fresh-badge ${fresh.stale ? "is-stale" : fresh.days === 0 ? "is-fresh" : ""}" title="Last updated ${esc(fresh.date)} KST">${esc(fresh.label)}</span>
          </div>
          ${catsHtml ? `<div class="chip-list">${catsHtml}</div>` : ""}
          <div class="pl-actions">
            <button class="btn btn-primary btn-sm" data-open-org="${esc(pl.id)}" type="button">Organize</button>
            <button class="btn btn-sm" data-refresh-order="${esc(pl.id)}" type="button" title="Reshuffle supporting songs and keep Jimin songs and locked songs in place">Refresh order</button>
            <button class="btn btn-sm" data-backup-pl="${esc(pl.id)}" type="button">Backup</button>
            <button class="btn btn-ghost btn-sm" data-send-focus="${esc(pl.id)}" type="button">Use in Focus</button>
          </div>
        </article>
      `;
    }).join("");
  }

  renderBackupsList();
  renderLibraryBulkBar(items.map(p => p.id));
}

function renderBackupsList() {
  const backups = store.getBackups();
  const wrap = $("#backups-list");
  if (!backups.length) {
    wrap.innerHTML = `<div class="empty-state">No local backups saved yet. Click <strong>Backup</strong> on any playlist to save a snapshot.</div>`;
    return;
  }
  wrap.innerHTML = backups.map(b => `
    <div class="track-row" style="grid-template-columns: minmax(0,1fr) auto;">
      <div class="track-info">
        <div class="track-title">${esc(b.name)} <span class="badge">${b.trackCount} tracks</span></div>
        <div class="track-sub">Saved ${new Date(b.exportedAt).toLocaleString()}</div>
      </div>
      <div class="track-right">
        <button class="btn btn-sm" data-preview-backup="${esc(b.id)}" type="button">Preview / Restore</button>
        <button class="btn btn-sm" data-download-backup="${esc(b.id)}" type="button">JSON</button>
        <button class="btn btn-ghost btn-sm" data-delete-backup="${esc(b.id)}" type="button">Delete</button>
      </div>
    </div>
  `).join("");
}

async function backupPlaylistById(playlistId) {
  if (!state.client) return;
  const pl = state.playlists.find(p => p.id === playlistId);
  if (!pl) return;
  setProgress(40);
  const tracks = await state.client.getPlaylistTracks(playlistId);
  const meta = store.getPlaylistMeta(playlistId);
  const payload = createBackupPayload({ ...pl, categories: meta.categories }, tracks);
  store.saveBackupRecord(payload);
  triggerDownload(
    slugifyFilename(`${pl.name}-backup`, "json"),
    JSON.stringify(payload, null, 2),
    "application/json;charset=utf-8"
  );
  store.logActivity(`Backed up "${pl.name}"`, `${tracks.length} tracks saved to browser & downloaded as JSON`);
  setProgress(100);
  renderDashboard();
  renderBackupsList();
  toast(`Backup downloaded for "${pl.name}" (${tracks.length} tracks).`, "success");
}

/* ==================== PLAYLIST CREATOR (two-column preview) ==================== */

const SEARCH_PAGE_SIZE = 10;
const CREATOR_UNDO_LIMIT = 30;
const JIMIN_ID_SET = new Set(jiminCatalogTracks().map(t => t.id));

function loadMoreButtonHtml(id) {
  return '<div class="load-more-row" style="display:flex; justify-content:center; margin-top:8px;">' +
    '<button id="' + id + '" class="btn btn-sm" type="button">Load more</button></div>';
}

/** Save the current playlist so Undo can bring it back. */
const creatorRedo = [];

function pushCreatorUndo() {
  state.creatorUndo.push(state.creatorSelected.map(t => ({ ...t })));
  if (state.creatorUndo.length > CREATOR_UNDO_LIMIT) state.creatorUndo.shift();
  creatorRedo.length = 0;
}

function undoCreatorChange() {
  if (!state.creatorUndo.length) return;
  creatorRedo.push(state.creatorSelected.map(t => ({ ...t })));
  state.creatorSelected = state.creatorUndo.pop();
  creatorSelection.clear();
  renderCreatorSelected();
  toast("Undid the last change.", "info");
}

function redoCreatorChange() {
  if (!creatorRedo.length) return;
  state.creatorUndo.push(state.creatorSelected.map(t => ({ ...t })));
  if (state.creatorUndo.length > CREATOR_UNDO_LIMIT) state.creatorUndo.shift();
  state.creatorSelected = creatorRedo.pop();
  creatorSelection.clear();
  renderCreatorSelected();
  toast("Redid the change.", "info");
}

/** Cover art from Spotify when the track has it; otherwise a plain placeholder. */
function coverHtml(t) {
  const img = t && typeof t.image === "string" ? t.image : "";
  if (/^https:\/\//.test(img)) {
    return '<img class="creator-cover" src="' + esc(img) + '" alt="" loading="lazy" decoding="async">';
  }
  return '<span class="creator-cover creator-cover-placeholder" aria-hidden="true">♪</span>';
}

/** How many copies of a song are already in the playlist being built. */
function creatorCopiesInPlaylist(t) {
  const key = creatorKey(t);
  return state.creatorSelected.filter(s => creatorKey(s) === key).length;
}

function inPlaylistBadge(t) {
  const n = creatorCopiesInPlaylist(t);
  return n ? '<span class="creator-in-count" title="Already in your playlist">' + (n > 1 ? "×" + n + " added" : "Added") + '</span>' : "";
}

function trackIsJimin(t) {
  return isJiminTrack(t, JIMIN_ID_SET);
}

/**
 * Full list of Jimin songs tracked by JIMERICA. In signed-in mode, album, duration,
 * cover art and availability are filled in from Spotify when possible.
 */
async function loadJiminSongList({ song = "", album = "" } = {}) {
  let tracks = jiminCatalogTracks({ song });
  if (state.client && typeof state.client.getTracksByIds === "function" && tracks.length) {
    try {
      const details = await state.client.getTracksByIds(tracks.map(t => t.id));
      tracks = mergeJiminDetails(tracks, details);
    } catch {
      // Keep the embedded list.
    }
  }
  return filterJiminTracksByAlbum(tracks, album);
}

/** Left column: all tracked Jimin songs, shown as soon as the creator opens. */
async function loadCreatorJiminColumn() {
  const token = ++state.creatorJiminLoadToken;
  try {
    const tracks = await loadJiminSongList();
    if (token !== state.creatorJiminLoadToken) return;
    state.creatorJiminTracks = tracks;
  } catch {
    if (token !== state.creatorJiminLoadToken) return;
    state.creatorJiminTracks = jiminCatalogTracks();
  }
  renderCreatorTemplates();
  renderCreatorStarters();
  renderCreatorJiminList();
  renderCreatorSelected();
}

function creatorHideVersions() {
  const box = $("#creator-hide-versions");
  return Boolean(box && box.checked);
}

/** Songs shown in the Jimin column after the filter and the hide-versions switch. */
function visibleJiminSongs() {
  const all = state.creatorJiminTracks || [];
  const filter = ($("#creator-jimin-filter").value || "").trim().toLowerCase();
  const hide = creatorHideVersions();
  return all.map((t, idx) => ({ t, idx })).filter(({ t }) =>
    (!filter || trackDisplayTitle(t).toLowerCase().includes(filter)) &&
    (!hide || !isVersionTitle(t.name))
  );
}

function renderCreatorGroupSelect() {
  const sel = $("#creator-jimin-group");
  if (!sel || sel.options.length) return;
  sel.innerHTML = JIMIN_GROUPS.map(g => {
    const n = tracksInGroup(state.creatorJiminTracks.length ? state.creatorJiminTracks : jiminCatalogTracks(), g.id).length;
    return '<option value="' + g.id + '">' + esc(g.label) + " (" + n + ")</option>";
  }).join("");
}

function renderCreatorJiminList() {
  const wrap = $("#creator-jimin-list");
  if (!wrap) return;
  renderCreatorGroupSelect();
  const all = state.creatorJiminTracks || [];
  const shown = visibleJiminSongs();
  const filtered = shown.length !== all.length;
  $("#creator-jimin-count").textContent = filtered
    ? shown.length + " of " + all.length + " songs"
    : "All " + all.length + " Jimin songs tracked by JIMERICA";
  $("#btn-creator-add-all-jimin").textContent = filtered ? "Add shown" : "Add all";
  if (!all.length) {
    wrap.innerHTML = '<div class="empty-state">Loading Jimin\'s songs…</div>';
    return;
  }
  if (!shown.length) {
    wrap.innerHTML = '<div class="empty-state">No Jimin songs match.</div>';
    return;
  }
  wrap.innerHTML = shown.map(({ t, idx }) =>
    '<div class="track-row">' +
      '<span class="track-num">' + (idx + 1) + '</span>' +
      coverHtml(t) +
      '<div class="track-info">' +
        '<div class="track-title">' + esc(trackDisplayTitle(t)) + '</div>' +
        '<div class="track-sub">' + esc(t.artist) + (t.album ? " · " + esc(t.album) : "") + '</div>' +
      '</div>' +
      '<div class="track-right">' + inPlaylistBadge(t) + previewButtonHtml(t, "jimin", idx) +
        '<button class="btn btn-sm" data-cr-jimin-add="' + idx + '" type="button" aria-label="Add ' + esc(trackDisplayTitle(t)) + '">+ Add</button>' +
      '</div>' +
    '</div>'
  ).join("");
}

function addSongsToCreator(tracks, message) {
  if (!tracks.length) return;
  rememberAddedSongs(tracks);
  pushCreatorUndo();
  for (const t of tracks) state.creatorSelected.push({ ...t });
  renderCreatorSelected();
  if (message) toast(message, "success");
}

function addAllJiminSongs() {
  const shown = visibleJiminSongs().map(x => x.t);
  if (!shown.length) return;
  addSongsToCreator(shown, "Added " + shown.length + " Jimin song" + (shown.length === 1 ? "" : "s") + " to your playlist.");
}

function addJiminGroup() {
  const id = $("#creator-jimin-group").value;
  const group = JIMIN_GROUPS.find(g => g.id === id);
  const base = state.creatorJiminTracks.length ? state.creatorJiminTracks : jiminCatalogTracks();
  const tracks = tracksInGroup(base, id);
  if (!group || !tracks.length) return toast("That group has no songs.", "error");
  addSongsToCreator(tracks, "Added " + group.label + " (" + tracks.length + " songs).");
}

function renderCreatorTemplates() {
  const wrap = $("#creator-template-buttons");
  if (!wrap || wrap.children.length) return;
  wrap.innerHTML = CREATOR_TEMPLATES.map(tp =>
    '<button class="creator-chip" type="button" data-cr-template="' + tp.id + '" title="' + esc(tp.description) + '">' + esc(tp.name) + '</button>'
  ).join("");
}

async function useCreatorTemplate(id) {
  const tp = CREATOR_TEMPLATES.find(x => x.id === id);
  if (!tp) return;
  const base = state.creatorJiminTracks.length ? state.creatorJiminTracks : jiminCatalogTracks();
  const tracks = buildTemplateTracks(tp, base);
  if (state.creatorSelected.length) {
    const ok = await askConfirm({
      title: "Use this ready-made playlist?",
      bodyHtml: "This replaces the " + state.creatorSelected.length + " song" + (state.creatorSelected.length === 1 ? "" : "s") +
        " in Your Playlist with <strong>" + esc(tp.name) + "</strong> (" + tracks.length + " songs). You can undo this.",
      confirmLabel: "Replace",
      danger: false
    });
    if (!ok) return;
  }
  pushCreatorUndo();
  state.creatorSelected = tracks;
  if (!$("#cr-name").value.trim()) $("#cr-name").value = tp.name;
  renderCreatorSelected();
  toast("Loaded " + tp.name + ". Add, remove or reorder songs as you like.", "success");
}

function renderCreatorStarters() {
  const wrap = $("#creator-starter-buttons");
  if (!wrap || wrap.children.length) return;
  wrap.innerHTML = STARTER_TEMPLATES.map(tp =>
    '<button class="creator-chip" type="button" data-cr-starter="' + tp.id + '" title="' + esc(tp.description) + '">' + esc(tp.name) + '</button>'
  ).join("");
}

function useCreatorStarter(id) {
  const tp = STARTER_TEMPLATES.find(x => x.id === id);
  if (!tp) return;
  const base = state.creatorJiminTracks.length ? state.creatorJiminTracks : jiminCatalogTracks();
  const built = buildStarterTemplate(tp, base);
  if (!built.length) return toast("That starter template isn't available right now.", "error");
  const dnuSplit = splitDoNotUse(built, doNotUseList);
  const tracks = dnuSplit.kept;
  const skipNote = skippedNote(dnuSplit.skipped.length);
  if (!tracks.length) return toast("Every song in " + tp.name + " is on your Do-not-use list so nothing was applied.", "error");
  rememberAddedSongs(tracks);
  pushCreatorUndo();
  state.creatorSelected = tracks;
  const nameEl = $("#cr-name");
  const current = nameEl.value.trim();
  if (!current || current === "My New Playlist" || CREATOR_TEMPLATES.some(x => x.name === current) || STARTER_TEMPLATES.some(x => x.name === current)) {
    nameEl.value = tp.name;
  }
  renderCreatorSelected();
  toast("Applied template " + tp.name + " (" + tracks.length + " songs). Undo available." + (skipNote ? " " + skipNote : ""), "success");
}

/* ---------- Streaming spacing check ---------- */

function renderCreatorSpacing() {
  const status = $("#creator-spacing-status");
  const listEl = $("#creator-spacing-list");
  const btn = $("#btn-creator-space-out");
  if (!status || !listEl || !btn) return;
  const list = state.creatorSelected;
  if (!list.length) {
    status.textContent = "Add songs to check how far apart repeated copies are.";
    status.className = "creator-hint";
    listEl.hidden = true;
    listEl.innerHTML = "";
    btn.disabled = true;
    return;
  }
  const res = checkSpacing(list, MIN_SONGS_BETWEEN);
  status.textContent = spacingSummary(res);
  status.className = res.pairs.length ? "creator-hint creator-spacing-warn" : "creator-hint creator-spacing-ok";
  const shown = res.pairs.slice(0, 8);
  listEl.innerHTML = shown.map(p =>
    '<li>' + esc(trackDisplayTitle(p.track)) + ': positions ' + p.a + ' and ' + p.b + ' (' +
      (p.backToBack ? "back-to-back, 0 songs between" : p.between + (p.between === 1 ? " song" : " songs") + " between") + ')</li>'
  ).join("") + (res.pairs.length > shown.length ? '<li>and ' + (res.pairs.length - shown.length) + ' more</li>' : "");
  listEl.hidden = !res.pairs.length;
  btn.disabled = !res.pairs.length;
}

function spaceOutCreatorPlaylist() {
  const list = state.creatorSelected;
  if (!checkSpacing(list, MIN_SONGS_BETWEEN).pairs.length) return;
  const next = keepLockedInPlace(list, spaceOutTracks(list));
  pushCreatorUndo();
  state.creatorSelected = next;
  renderCreatorSelected();
  const gap = minSongsBetween(next);
  if (gap >= MIN_SONGS_BETWEEN) {
    toast("Spaced out. Every repeated song now has at least 3 songs between copies. Undo brings back the old order.", "success");
  } else {
    toast("Spaced out as evenly as possible. The closest copies now have " + gap + (gap === 1 ? " song" : " songs") +
      " between them. Add more filler songs for at least 3 songs between every copy. Undo brings back the old order.", "info");
  }
}

/* ---------- Jimin vs. other artists breakdown, session calculator, song swap ---------- */

function renderCreatorBreakdown() {
  const text = $("#creator-breakdown-text");
  if (!text) return;
  const b = jiminBreakdown(state.creatorSelected, trackIsJimin);
  text.textContent = breakdownLabel(b);
  $("#creator-breakdown-jimin").style.width = (b.empty ? 0 : (b.jiminCount / b.total) * 100) + "%";
  $("#creator-breakdown-other").style.width = (b.empty ? 0 : (b.otherCount / b.total) * 100) + "%";
  $(".creator-breakdown-bar").setAttribute("aria-label", b.empty ? "Jimin vs. other artists: empty playlist" : breakdownLabel(b));
}

function currentSessionMs() {
  const preset = $("#creator-session-preset").value;
  const custom = $("#creator-session-custom");
  custom.hidden = preset !== "custom";
  return parseSessionHours(preset, custom.value);
}

function renderCreatorSession() {
  const summary = $("#creator-session-summary");
  const listEl = $("#creator-session-list");
  if (!summary || !listEl) return;
  const ms = currentSessionMs();
  const list = state.creatorSelected;
  listEl.hidden = true;
  listEl.innerHTML = "";
  if (!list.length) {
    summary.textContent = "Add songs to see how many loops and Jimin streams a session gives you.";
    return;
  }
  if (ms === null) {
    summary.textContent = "Enter a custom session length from 0.5 to 24 hours.";
    return;
  }
  const r = streamingSession(list, ms, trackIsJimin);
  const about = r.estimated ? "about " : "";
  let text = "In " + formatSessionLength(ms) + " your playlist (" + about + formatSessionLength(r.playlistMs) + ") plays " + loopsLabel(r) + ".";
  if (!r.jiminSongs.length) {
    summary.textContent = text + " There are no Jimin songs in this playlist yet.";
    return;
  }
  text += " Total Jimin streams: " + about + r.totalJiminStreams + ".";
  if (r.estimated) text += " Some song lengths aren't known so 3:15 is estimated for them.";
  summary.textContent = text;
  listEl.innerHTML = r.jiminSongs.map(g => {
    const detail = g.partial ? " (" + g.full + " from full loops + " + g.partial + " in the last loop)" : "";
    return "<li>" + esc(trackDisplayTitle(g.track)) + ": " + about + g.plays + (g.plays === 1 ? " stream" : " streams") + detail +
      (g.copies > 1 ? " · " + g.copies + " copies in the playlist" : "") + "</li>";
  }).join("");
  listEl.hidden = false;
}

function fillSelect(sel, opts) {
  const prev = sel.value;
  sel.innerHTML = opts.map(o => '<option value="' + esc(o.key) + '">' + esc(o.label) + "</option>").join("");
  if (prev && opts.some(o => o.key === prev)) sel.value = prev;
}

function renderCreatorSwap() {
  const from = $("#creator-swap-from");
  const to = $("#creator-swap-to");
  const btn = $("#btn-creator-swap");
  const status = $("#creator-swap-status");
  if (!from || !to || !btn || !status) return;
  const distinct = distinctSongs(state.creatorSelected);
  fillSelect(from, distinct.map(d => ({ key: d.key, label: trackDisplayTitle(d.track) + (trackIsJimin(d.track) ? "" : " · " + d.track.artist) +
    " (" + d.count + (d.count === 1 ? " copy" : " copies") + ")" })));
  const seen = new Set();
  const opts = [];
  for (const t of [...(state.creatorJiminTracks || []), ...state.creatorSelected, ...(state.creatorResults || [])]) {
    const key = creatorKey(t);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    opts.push({ key, label: trackDisplayTitle(t) + (trackIsJimin(t) ? "" : " · " + (t.artist || "")) });
  }
  fillSelect(to, opts);
  from.disabled = !distinct.length;
  to.disabled = !distinct.length;
  if (!distinct.length) {
    btn.disabled = true;
    status.textContent = "Add songs to swap one for another.";
    return;
  }
  if (from.value && from.value === to.value) {
    btn.disabled = true;
    status.textContent = "Pick a different song to swap with.";
    return;
  }
  btn.disabled = false;
  status.textContent = "Every copy of the first song is replaced in the same spots.";
}

function swapCreatorSong() {
  const fromKey = $("#creator-swap-from").value;
  const toKey = $("#creator-swap-to").value;
  if (!state.creatorSelected.length) return toast("Add songs to swap one for another.", "error");
  if (!fromKey || !toKey) return toast("Pick the song to replace and the song to swap with.", "error");
  if (fromKey === toKey) return toast("Pick a different song to swap with.", "error");
  const target = findCreatorSongByKey(toKey);
  const source = distinctSongs(state.creatorSelected).find(d => d.key === fromKey);
  if (!target || !source) return toast("That song isn't available anymore. Pick another one.", "error");
  const res = swapSong(state.creatorSelected, fromKey, target);
  if (!res.swapped) return;
  pushCreatorUndo();
  state.creatorSelected = res.tracks;
  renderCreatorSelected();
  toast("Swapped " + res.swapped + (res.swapped === 1 ? " copy" : " copies") + " of " + trackDisplayTitle(source.track) +
    " with " + trackDisplayTitle(target) + " (Undo available).", "success");
}

/* ---------- Creator note on share links ---------- */

function showCreatorNoteBanner(note) {
  const banner = $("#creator-note-banner");
  const body = $("#creator-note-banner-body");
  if (!banner || !body) return;
  state.creatorNoteFromLink = note || "";
  body.textContent = state.creatorNoteFromLink;
  banner.hidden = !state.creatorNoteFromLink;
}

/** Middle column: search for other songs. Same search behavior as before in every mode. */
async function runCreatorSearch() {
  const text = ($("#creator-other-query").value || "").trim();
  if (!text) {
    toast("Type a song title or artist to search.", "error");
    $("#creator-other-query").focus();
    return;
  }
  state.creatorPager = null;

  if (isJiminSearchText(text)) {
    try {
      setProgress(35);
      const tracks = await loadJiminSongList();
      state.creatorResults = tracks;
      setProgress(100);
      renderCreatorResults("All Jimin songs tracked by JIMERICA (" + tracks.length + " songs)");
    } catch (err) {
      setProgress(100);
      toast(err.message, "error");
    }
    return;
  }

  const client = state.client || mockClient;
  const pager = {
    client,
    queries: [{ q: text, offset: 0, done: false }],
    heading: state.client ? "Search results" : "Offline quick-pick matches"
  };

  try {
    setProgress(35);
    state.creatorResults = [];
    await fetchCreatorPages(pager);
    state.creatorPager = pager;
    setProgress(100);
    renderCreatorResults(pager.heading + " (" + state.creatorResults.length + " songs)");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

async function fetchCreatorPages(pager) {
  for (const entry of pager.queries) {
    if (entry.done) continue;
    const batch = await pager.client.searchTracks(entry.q, { limit: SEARCH_PAGE_SIZE, offset: entry.offset });
    entry.offset += SEARCH_PAGE_SIZE;
    if (!batch || batch.length < SEARCH_PAGE_SIZE) entry.done = true;
    state.creatorResults = appendUniqueTracks(state.creatorResults, batch || []);
  }
}

async function loadMoreCreatorResults() {
  const pager = state.creatorPager;
  if (!pager) return;
  try {
    setProgress(40);
    await fetchCreatorPages(pager);
    setProgress(100);
    renderCreatorResults(pager.heading + " (" + state.creatorResults.length + " songs)");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

function renderCreatorResults(heading = "") {
  const wrap = $("#creator-results");
  if (!state.creatorResults.length) {
    wrap.innerHTML = '<div class="empty-state">No songs found. Try a different search.</div>';
    return;
  }
  const headerHtml = heading ? '<div class="badge badge-gold" style="align-self:flex-start; margin-bottom:4px;">' + esc(heading) + '</div>' : "";
  const more = state.creatorPager && state.creatorPager.queries.some(e => !e.done);
  wrap.innerHTML = headerHtml + state.creatorResults.map((t, idx) =>
    '<div class="track-row' + (doNotUseReason(t, doNotUseList) ? " is-dnu" : "") + '">' +
      '<span class="track-num">' + (idx + 1) + '</span>' +
      coverHtml(t) +
      '<div class="track-info">' +
        '<div class="track-title">' + esc(trackDisplayTitle(t)) + doNotUseFlagHtml(t) + '</div>' +
        '<div class="track-sub">' + esc(t.artist) + (t.album ? " · " + esc(t.album) : "") + (t.release_date ? " (" + esc(t.release_date.slice(0, 4)) + ")" : "") + '</div>' +
      '</div>' +
      '<div class="track-right">' + inPlaylistBadge(t) + previewButtonHtml(t, "results", idx) + favButtonHtml(t, "creator-results", idx) + doNotUseButtonHtml(t, "creator-results", idx) +
        '<button class="btn btn-sm" data-cr-add="' + idx + '" type="button" aria-label="Add ' + esc(trackDisplayTitle(t)) + '">+ Add</button>' +
      '</div>' +
    '</div>'
  ).join("") + (more ? loadMoreButtonHtml("btn-creator-load-more") : "");
  const moreBtn = $("#btn-creator-load-more");
  if (moreBtn) moreBtn.addEventListener("click", loadMoreCreatorResults);
}

function renderCreatorRepeatOptions() {
  const sel = $("#creator-repeat-song");
  if (!sel) return;
  const prev = sel.value;
  const seen = new Set();
  const opts = [];
  // Jimin songs first, then other songs in the playlist.
  const pool = [...(state.creatorJiminTracks || []), ...state.creatorSelected];
  for (const t of pool) {
    const key = creatorKey(t);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    opts.push({ key, label: trackDisplayTitle(t) + (trackIsJimin(t) ? "" : " · " + t.artist) });
  }
  sel.innerHTML = opts.map(o => '<option value="' + esc(o.key) + '">' + esc(o.label) + "</option>").join("");
  if (prev && opts.some(o => o.key === prev)) sel.value = prev;
}

function findCreatorSongByKey(key) {
  return [...state.creatorSelected, ...(state.creatorJiminTracks || []), ...state.creatorResults].find(t => creatorKey(t) === key) || null;
}

function renderCreatorSaveTargets() {
  const sel = $("#creator-save-target");
  if (!sel) return;
  const prev = sel.value;
  const canUseExisting = state.mode !== "offline" && state.client && state.playlists.length;
  sel.innerHTML = '<option value="new">A new playlist</option>' + (canUseExisting
    ? state.playlists.map(p => '<option value="' + esc(p.id) + '">Add to "' + esc(p.name) + '" (' + p.trackCount + ")</option>").join("") +
      state.playlists.map(p => '<option value="replace:' + esc(p.id) + '">Replace songs in "' + esc(p.name) + '"</option>').join("")
    : "");
  if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
  sel.disabled = !canUseExisting && sel.options.length === 1 ? false : false;
  const saveBtn = $("#btn-creator-save");
  if (sel.value && sel.value.startsWith("replace:")) saveBtn.textContent = "Save Changes";
  else if (sel.value && sel.value !== "new") saveBtn.textContent = "Add to Playlist";
  else updateModeChromeSaveLabelOnly();
}

function updateModeChromeSaveLabelOnly() {
  const saveLabel = state.mode === "live" ? "Save to Spotify" : state.mode === "demo" ? "Save to Demo Library" : "Export Tracklist (Offline)";
  $("#btn-creator-save").textContent = saveLabel;
}

function renderCreatorSelected() {
  const wrap = $("#creator-selected-list");
  const n = state.creatorSelected.length;
  const totalMs = state.creatorSelected.reduce((s, t) => s + Number(t.duration_ms || 0), 0);
  $("#creator-preview-stats").textContent = n + (n === 1 ? " song" : " songs") + (totalMs ? " · " + formatTotalDurationVerbose(totalMs) : "");
  const mobileCount = $("#creator-mobile-count");
  if (mobileCount) mobileCount.textContent = n + (n === 1 ? " song" : " songs");
  const undoBtn = $("#btn-creator-undo");
  if (undoBtn) undoBtn.disabled = !state.creatorUndo.length;
  const redoBtn = $("#btn-creator-redo");
  if (redoBtn) redoBtn.disabled = !creatorRedo.length;

  if (!n) {
    wrap.innerHTML = '<div class="empty-state">Your playlist is empty. Press + Add next to any song, or pick a ready-made playlist.</div>';
  } else {
    wrap.innerHTML = state.creatorSelected.map((t, idx) =>
      '<div class="track-row' + (creatorSelection.has(idx) ? " is-selected" : "") + (isLocked(t) ? " is-locked" : "") + '" data-cr-row="' + idx + '">' +
        '<input class="bulk-check" type="checkbox" data-cr-select="' + idx + '" aria-label="Select ' + esc(trackDisplayTitle(t)) + ' (song ' + (idx + 1) + ')"' + (creatorSelection.has(idx) ? " checked" : "") + '>' +
        '<span class="creator-drag" draggable="true" data-cr-drag="' + idx + '" title="Drag to reorder" aria-hidden="true">⠿</span>' +
        '<span class="track-num">' + (idx + 1) + '</span>' +
        coverHtml(t) +
        '<div class="track-info">' +
          '<div class="track-title">' + esc(trackDisplayTitle(t)) + (isLocked(t) ? '<span class="locked-tag">Locked</span>' : "") + '</div>' +
          '<div class="track-sub">' + esc(t.artist) + '</div>' +
        '</div>' +
        '<div class="track-right">' + previewButtonHtml(t, "playlist", idx) +
          '<button class="btn btn-ghost btn-sm lock-btn" data-cr-lock="' + idx + '" type="button" aria-pressed="' + (isLocked(t) ? "true" : "false") + '" title="' + (isLocked(t) ? "Unlock this song so it can move when you shuffle" : "Lock this song in place when you shuffle, mix or space out") + '" aria-label="' + (isLocked(t) ? "Unlock " : "Lock ") + esc(trackDisplayTitle(t)) + ' (song ' + (idx + 1) + ')">' + (isLocked(t) ? "Unlock" : "Lock") + '</button>' +
          '<button class="btn btn-ghost btn-sm" data-cr-up="' + idx + '" type="button" title="Move up" aria-label="Move up">↑</button>' +
          '<button class="btn btn-ghost btn-sm" data-cr-down="' + idx + '" type="button" title="Move down" aria-label="Move down">↓</button>' +
          '<button class="btn btn-ghost btn-sm" data-cr-rm="' + idx + '" type="button" title="Remove" aria-label="Remove ' + esc(trackDisplayTitle(t)) + '">✕</button>' +
        '</div>' +
      '</div>'
    ).join("");
  }
  renderCreatorBulkBar();
  renderCreatorJiminList();
  renderCreatorRepeatOptions();
  renderCreatorRotator();
  renderCreatorSaveTargets();
  renderCreatorImportOptions();
  renderCreatorTargetStatus();
  renderCreatorRepeats();
  renderCreatorSpacing();
  renderCreatorArtistSpacing();
  renderCreatorBreakdown();
  renderCreatorSession();
  renderCreatorSwap();
  scheduleDraftSave("creator");
  renderFinalCheck("creator");
  if (state.creatorResults.length) {
    const badge = $("#creator-results .badge");
    renderCreatorResults(badge ? badge.textContent : "");
  }
}

function moveCreatorSong(from, to) {
  if (from === to || to < 0 || to >= state.creatorSelected.length) return;
  pushCreatorUndo();
  state.creatorSelected = moveItem(state.creatorSelected, from, to);
  renderCreatorSelected();
}

function mixCreatorPlaylist() {
  const list = state.creatorSelected;
  const hasJimin = list.some(trackIsJimin);
  const hasOther = list.some(t => !trackIsJimin(t));
  if (!hasJimin || !hasOther) return toast("Add at least one Jimin song and one other song to mix.", "error");
  const between = Math.max(0, Math.min(20, Math.floor(Number($("#creator-mix-between").value) || 0)));
  pushCreatorUndo();
  state.creatorSelected = keepLockedInPlace(list, mixJiminWithOthers(list, between, trackIsJimin));
  renderCreatorSelected();
  toast("Mixed: " + between + " other song" + (between === 1 ? "" : "s") + " between Jimin songs.", "success");
}

function shuffleCreatorPlaylist() {
  if (state.creatorSelected.length < 2) return toast("Add at least two songs to shuffle.", "error");
  pushCreatorUndo();
  const locked = lockedCount(state.creatorSelected);
  if (locked >= state.creatorSelected.length - 1) return toast("All or all but one of your songs are locked so there's nothing to shuffle.", "error");
  state.creatorSelected = shuffleKeepingLocked(state.creatorSelected);
  renderCreatorSelected();
  toast(locked ? "Shuffled your playlist. " + locked + " locked song" + (locked === 1 ? "" : "s") + " stayed in place." : "Shuffled your playlist.", "success");
}

function repeatCreatorSong() {
  const key = $("#creator-repeat-song").value;
  const song = findCreatorSongByKey(key);
  if (!song) return toast("Pick a song to repeat.", "error");
  const copies = Math.max(1, Math.min(500, Math.floor(Number($("#creator-repeat-count").value) || 1)));
  pushCreatorUndo();
  state.creatorSelected = spreadSongCopies(state.creatorSelected, song, copies);
  renderCreatorSelected();
  toast(trackDisplayTitle(song) + " is now in your playlist " + copies + " time" + (copies === 1 ? "" : "s") + ", spread through it.", "success");
}

function creatorShareLink() {
  const noteEl = $("#cr-creator-note");
  const code = encodeTracklistLink($("#cr-name").value || "", state.creatorSelected, noteEl ? cleanCreatorNote(noteEl.value) : "");
  return location.origin + location.pathname + "#tracklist=" + code;
}

function loadCreatorTracklistFromLink() {
  const m = /(?:^|[#&])tracklist=([A-Za-z0-9_-]+)/.exec(location.hash || "");
  if (!m) return;
  const data = decodeTracklistLink(m[1]);
  if (!data) {
    toast("That tracklist link could not be read.", "error");
    return;
  }
  state.creatorSelected = data.tracks;
  state.creatorUndo = [];
  creatorRedo.length = 0;
  if (data.name) $("#cr-name").value = data.name;
  const noteField = $("#cr-creator-note");
  if (noteField) noteField.value = data.note || "";
  showCreatorNoteBanner(data.note || "");
  switchView("creator");
  renderCreatorSelected();
  toast("Opened the shared tracklist (" + data.tracks.length + " songs).", "success");
}

/** Touch and pen dragging with the handle (mouse uses HTML5 drag). */
function wireCreatorTouchDrag(list) {
  let drag = null;
  const clearMarks = () => list.querySelectorAll(".creator-drop-target").forEach(r => r.classList.remove("creator-drop-target"));
  const rowAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    return el ? el.closest("[data-cr-row]") : null;
  };
  list.addEventListener("pointerdown", (e) => {
    const handle = e.target.closest("[data-cr-drag]");
    if (!handle || e.pointerType === "mouse") return;
    drag = { from: Number(handle.dataset.crDrag), over: null };
    handle.closest("[data-cr-row]").classList.add("creator-dragging");
    try { handle.setPointerCapture(e.pointerId); } catch {}
    e.preventDefault();
  });
  list.addEventListener("pointermove", (e) => {
    if (!drag) return;
    e.preventDefault();
    clearMarks();
    const row = rowAt(e.clientX, e.clientY);
    if (row && list.contains(row)) {
      drag.over = Number(row.dataset.crRow);
      row.classList.add("creator-drop-target");
    }
    const box = list.getBoundingClientRect();
    if (e.clientY < box.top + 24) list.scrollTop -= 12;
    else if (e.clientY > box.bottom - 24) list.scrollTop += 12;
  });
  const finish = () => {
    if (!drag) return;
    const { from, over } = drag;
    drag = null;
    clearMarks();
    list.querySelectorAll(".creator-dragging").forEach(r => r.classList.remove("creator-dragging"));
    if (over !== null && over !== from) moveCreatorSong(from, over);
  };
  list.addEventListener("pointerup", finish);
  list.addEventListener("pointercancel", finish);
}

function updateCreatorMobileBar() {
  const bar = $("#creator-mobile-bar");
  if (bar) bar.hidden = state.activeView !== "creator";
}

async function saveCreatorPlaylist() {
  const name = ($("#cr-name").value || "").trim();
  const description = ($("#cr-description").value || "").trim();
  const isPublic = $("#cr-privacy").value === "true";
  const category = $("#cr-category").value;

  const targetSel = $("#creator-save-target");
  const targetId = targetSel ? targetSel.value : "new";
  if (targetId && targetId.startsWith("replace:") && state.mode !== "offline") {
    return replaceExistingPlaylistWithCreator(targetId.slice("replace:".length));
  }
  if (targetId && targetId !== "new" && state.mode !== "offline") {
    if (!state.creatorSelected.length) return toast("Add at least one track before saving.", "error");
    return addCreatorSongsToExistingPlaylist(targetId);
  }

  if (!name) {
    toast("Give your playlist a name before saving.", "error");
    $("#cr-name").focus();
    return;
  }
  if (!state.creatorSelected.length) {
    toast("Add at least one track before saving.", "error");
    return;
  }

  if (state.mode === "offline") {
    const txt = exportAsText(name, state.creatorSelected);
    triggerDownload(slugifyFilename(name, "txt"), txt);
    toast(`Exported "${name}" as a text tracklist.`, "success");
    return;
  }

  const uris = state.creatorSelected.map(t => t.uri).filter(Boolean);
  if (uris.length !== state.creatorSelected.length) {
    toast("Some manual offline tracks lack Spotify URIs and will be skipped when saving to Spotify.", "info");
  }
  if (!uris.length) {
    toast("No tracks with valid Spotify URIs to save. Use Copy or Download CSV/JSON for manual offline tracks.", "error");
    return;
  }

  try {
    setProgress(25);
    const created = await state.client.createPlaylist({ name, description, isPublic });
    const added = await state.client.addTracksToPlaylist(created.id, uris);
    store.upsertPlaylistMeta(created.id, {
      categories: category ? [category] : [],
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString(),
      lastSnapshotId: added.snapshot_id
    });
    store.logActivity(`Created "${created.name}"`, `Confirmed ${added.addedCount} tracks saved`);
    await b6ApplyPendingCover("creator", created.id);
    await loadPlaylists();
    setProgress(100);
    renderAll();
    toast(`Created "${created.name}" with ${added.addedCount} tracks!`, "success");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

/** Add the songs in Your Playlist to the end of a playlist the user already has, after confirmation. */
async function addCreatorSongsToExistingPlaylist(playlistId) {
  const pl = state.playlists.find(p => p.id === playlistId);
  if (!pl) return toast("Pick a playlist to add to.", "error");
  const uris = state.creatorSelected.map(t => t.uri).filter(Boolean);
  if (!uris.length) return toast("No songs with Spotify links to add. Use Copy Tracklist or Download instead.", "error");
  const skipped = state.creatorSelected.length - uris.length;
  const where = state.mode === "demo" ? "your Demo Library" : "Spotify";
  const ok = await askConfirm({
    title: "Add to existing playlist?",
    bodyHtml: "Add " + uris.length + " song" + (uris.length === 1 ? "" : "s") + " to the end of <strong>" + esc(pl.name) + "</strong> in " + where +
      ". Songs already in that playlist stay as they are and repeated songs are kept." +
      (skipped ? " " + skipped + " typed-in song" + (skipped === 1 ? "" : "s") + " without a Spotify link will be skipped." : ""),
    confirmLabel: "Add Songs",
    danger: false
  });
  if (!ok) return;
  try {
    setProgress(30);
    const added = await state.client.addTracksToPlaylist(playlistId, uris);
    store.logActivity('Added to "' + pl.name + '"', "Confirmed " + added.addedCount + " songs added");
    await b6ApplyPendingCover("creator", playlistId);
    await loadPlaylists();
    setProgress(100);
    renderAll();
    toast('Added ' + added.addedCount + ' songs to "' + pl.name + '".', "success");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

/* ==================== CREATOR EXTRAS: target length, import, repeats, preview ==================== */

/** Small preview button for one song. */
function previewButtonHtml(t, list, idx) {
  const title = trackDisplayTitle(t);
  const key = list + ":" + idx;
  const active = state.creatorPreviewKey && state.creatorPreviewKey === key;
  return '<button class="btn btn-ghost btn-sm creator-preview-btn' + (active ? " active" : "") + '" data-cr-preview-list="' + list +
    '" data-cr-preview-idx="' + idx + '" type="button" title="Preview" aria-label="Preview ' + esc(title) + '">▶</button>';
}

function previewTrackFromButton(btn) {
  const list = btn.dataset.crPreviewList;
  const idx = Number(btn.dataset.crPreviewIdx);
  if (list === "jimin") return (state.creatorJiminTracks || [])[idx];
  if (list === "results") return state.creatorResults[idx];
  return state.creatorSelected[idx];
}

/** Show Spotify's official embed player for one song, replacing any preview already open. */
function showCreatorPreview(t, key) {
  const panel = $("#creator-preview-panel");
  const body = $("#creator-preview-body");
  if (!panel || !body || !t) return;
  if (state.creatorPreviewKey === key && !panel.hidden) return closeCreatorPreview();
  state.creatorPreviewKey = key;
  const title = trackDisplayTitle(t);
  $("#creator-preview-title").textContent = "Preview: " + title + " · " + t.artist;
  const url = spotifyEmbedUrl(t);
  if (!url) {
    body.innerHTML = '<p class="creator-hint">No preview is available for this song because it has no Spotify link.</p>';
  } else {
    body.innerHTML = '<iframe class="creator-preview-frame" src="' + esc(url) + '" title="Spotify preview of ' + esc(title) +
      '" width="100%" height="152" frameborder="0" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>' +
      '<p class="creator-hint">Uses Spotify\'s own player. If Spotify shows no player here, the preview isn\'t available for this song.</p>';
  }
  panel.hidden = false;
  refreshPreviewButtons();
}

function closeCreatorPreview() {
  const panel = $("#creator-preview-panel");
  if (panel) {
    panel.hidden = true;
    $("#creator-preview-body").innerHTML = "";
  }
  state.creatorPreviewKey = null;
  refreshPreviewButtons();
}

function refreshPreviewButtons() {
  $$("[data-cr-preview-list]").forEach(b => {
    b.classList.toggle("active", Boolean(state.creatorPreviewKey) && state.creatorPreviewKey === b.dataset.crPreviewList + ":" + b.dataset.crPreviewIdx);
  });
}

/* ---------- Target length ---------- */

function currentCreatorTarget() {
  return parseTarget($("#creator-target-preset").value, $("#creator-target-custom").value, $("#creator-target-kind").value);
}

function updateTargetCustomVisibility() {
  const custom = $("#creator-target-preset").value === "custom";
  $("#creator-target-custom").hidden = !custom;
  $("#creator-target-kind").hidden = !custom;
}

/**
 * Demo Mode only: Jimin's tracked list has no song lengths, so fill missing lengths
 * (and album/cover when missing) from the demo catalog by Spotify ID or exact title.
 */
function withDemoDetails(tracks) {
  if (state.mode !== "demo") return tracks;
  const byId = new Map(DEMO_CATALOG.map(t => [t.id, t]));
  const byTitle = new Map(DEMO_CATALOG.map(t => [trackDisplayTitle(t), t]));
  return tracks.map(t => {
    if (Number(t.duration_ms) > 0) return t;
    const d = byId.get(t.id) || byTitle.get(trackDisplayTitle(t));
    if (!d || !(Number(d.duration_ms) > 0)) return t;
    return { ...t, duration_ms: d.duration_ms, album: t.album || d.album || "", image: t.image || d.image || "" };
  });
}

function renderCreatorTargetStatus() {
  const el = $("#creator-target-status");
  if (!el) return;
  updateTargetCustomVisibility();
  const target = currentCreatorTarget();
  const list = withDemoDetails(state.creatorSelected);
  if (!target) {
    el.textContent = "Enter a target above 0.";
    return;
  }
  const unknownNow = hasUnknownDurations(list);
  const now = list.length + (list.length === 1 ? " song" : " songs") + " · " + (unknownNow ? "about " : "") + formatTotalDurationVerbose(totalDurationMs(list));
  const status = targetStatus(list, target);
  const msg = status === "under" ? "under the target" : status === "over" ? "over the target" : "at the target";
  const unknown = hasUnknownDurations(list) && target.kind === "time" ? " Some song lengths aren't known so 3:15 is estimated for them." : "";
  el.textContent = "Now: " + now + ". Target: " + targetLabel(target) + (list.length ? ", " + msg : "") + "." + unknown;
}

function targetFillPool() {
  const source = $("#creator-target-source").value;
  const jimin = state.creatorJiminTracks.length ? state.creatorJiminTracks : jiminCatalogTracks();
  if (source === "jimin") return { pool: jimin, label: "Jimin's songs" };
  if (source === "jimin-main") return { pool: jimin.filter(t => !isVersionTitle(t.name)), label: "Jimin's main songs" };
  if (source === "results") return { pool: state.creatorResults, label: "the Other Songs search results" };
  return { pool: state.creatorSelected, label: "the songs already in your playlist" };
}

function fillCreatorToTarget() {
  const target = currentCreatorTarget();
  if (!target) return toast("Enter a target above 0.", "error");
  const source = $("#creator-target-source").value;
  const { pool, label } = targetFillPool();
  if (!pool.length) {
    if (source === "results") return toast("Search Other Songs first, then fill with those results.", "error");
    return toast("Add a song first, or choose Jimin's songs to fill with.", "error");
  }
  if (targetStatus(state.creatorSelected, target) !== "under") {
    return toast("Your playlist already reaches " + targetLabel(target) + ".", "info");
  }
  const res = fillToTarget(withDemoDetails(state.creatorSelected), withDemoDetails(pool), target);
  if (!res.added) return;
  pushCreatorUndo();
  state.creatorSelected = res.tracks;
  renderCreatorSelected();
  toast("Added " + res.added + (res.added === 1 ? " song" : " songs") + " from " + label +
    (res.reached ? " to reach " + targetLabel(target) + "." : ", stopping at 1,000 songs."), "success");
}

function trimCreatorToTarget() {
  const target = currentCreatorTarget();
  if (!target) return toast("Enter a target above 0.", "error");
  if (!state.creatorSelected.length) return toast("Your playlist is empty.", "error");
  const res = trimToTarget(withDemoDetails(state.creatorSelected), target);
  if (!res.removed) return toast("Your playlist isn't over " + targetLabel(target) + ".", "info");
  pushCreatorUndo();
  state.creatorSelected = res.tracks;
  renderCreatorSelected();
  toast("Removed " + res.removed + (res.removed === 1 ? " song" : " songs") + " from the end. Undo brings them back.", "success");
}

/* ---------- Repeated songs ---------- */

function renderCreatorRepeats() {
  const wrap = $("#creator-repeats-list");
  if (!wrap) return;
  const groups = findRepeatedSongs(state.creatorSelected);
  if (!state.creatorSelected.length) {
    wrap.innerHTML = '<p class="creator-hint">Add songs to see which ones repeat.</p>';
    return;
  }
  if (!groups.length) {
    wrap.innerHTML = '<p class="creator-hint">No song repeats in your playlist.</p>';
    return;
  }
  wrap.innerHTML = groups.map(g =>
    '<div class="creator-repeat-item">' +
      '<div class="creator-repeat-info">' +
        '<div class="track-title">' + esc(trackDisplayTitle(g.track)) + ' <span class="creator-in-count">×' + g.count + '</span></div>' +
        '<div class="track-sub">' + esc(g.track.artist) + " · positions " + g.positions.join(", ") + '</div>' +
      '</div>' +
      '<button class="btn btn-sm" data-cr-remove-extras="' + esc(g.key) + '" type="button">Remove extras</button>' +
    '</div>'
  ).join("") +
    '<div class="creator-tool-row creator-repeat-all">' +
      '<span class="creator-hint">Repeats stay unless you remove them.</span>' +
      '<button class="btn btn-sm" id="btn-creator-remove-all-extras" type="button">Remove all extras</button>' +
    '</div>';
}

function removeCreatorExtras(key) {
  const before = state.creatorSelected.length;
  const next = removeExtraCopies(state.creatorSelected, key);
  if (next.length === before) return;
  pushCreatorUndo();
  state.creatorSelected = next;
  renderCreatorSelected();
  const n = before - next.length;
  toast("Removed " + n + " extra " + (n === 1 ? "copy" : "copies") + ". Undo brings them back.", "success");
}

function removeCreatorAllExtras() {
  const before = state.creatorSelected.length;
  const next = removeAllExtraCopies(state.creatorSelected);
  if (next.length === before) return;
  pushCreatorUndo();
  state.creatorSelected = next;
  renderCreatorSelected();
  const n = before - next.length;
  toast("Removed " + n + " extra " + (n === 1 ? "copy" : "copies") + ". Undo brings them back.", "success");
}

/* ---------- Compare Two Playlists (Organizer) ---------- */

const compareState = { a: null, b: null, result: null, tracksA: [], tracksB: [], busy: false };

function renderCompareCard() {
  const card = $("#org-compare-card");
  if (!card) return;
  const offline = state.mode === "offline" || !state.client;
  $("#compare-offline-note").hidden = !offline;
  $("#compare-body").hidden = offline;
  if (offline) return;
  const lists = state.playlists;
  const ids = lists.map(p => p.id);
  if (!compareState.a || !ids.includes(compareState.a)) compareState.a = ids[0] || null;
  if (!compareState.b || !ids.includes(compareState.b)) {
    compareState.b = ids.find(id => id !== compareState.a) || ids[0] || null;
  }
  const opts = lists.length
    ? lists.map(p => '<option value="' + esc(p.id) + '">' + esc(p.name) + " (" + p.trackCount + ")</option>").join("")
    : '<option value="">No playlists available</option>';
  for (const [sel, val] of [["#compare-a", compareState.a], ["#compare-b", compareState.b]]) {
    const el = $(sel);
    el.innerHTML = opts;
    if (val) el.value = val;
    el.disabled = !lists.length;
  }
  $("#btn-compare").disabled = lists.length < 2;
}

function compareListHtml(entries, side) {
  if (!entries.length) return '<li class="compare-empty">None</li>';
  return entries.map(e => {
    const t = e.track;
    let copies = "";
    if (side === "both" && (e.countA > 1 || e.countB > 1)) copies = " (A: " + e.countA + ", B: " + e.countB + ")";
    else if (side === "a" && e.countA > 1) copies = " (" + e.countA + " copies)";
    else if (side === "b" && e.countB > 1) copies = " (" + e.countB + " copies)";
    return "<li><strong>" + esc(t.name || "Untitled Track") + "</strong>" + esc(copies) +
      '<span class="compare-artist">' + esc(t.artist || "") + "</span></li>";
  }).join("");
}

function renderCompareResults() {
  const r = compareState.result;
  const box = $("#compare-results");
  const note = $("#compare-note");
  const summary = $("#compare-summary");
  if (!r) { box.hidden = true; summary.hidden = true; return; }
  note.hidden = true;
  box.hidden = false;
  summary.hidden = false;
  summary.textContent = compareSummaryText(r);
  $("#compare-both-count").textContent = String(r.bothCount);
  $("#compare-onlya-count").textContent = String(r.onlyACount);
  $("#compare-onlyb-count").textContent = String(r.onlyBCount);
  $("#compare-both-list").innerHTML = compareListHtml(r.both, "both");
  $("#compare-onlya-list").innerHTML = compareListHtml(r.onlyA, "a");
  $("#compare-onlyb-list").innerHTML = compareListHtml(r.onlyB, "b");

  const plA = state.playlists.find(p => p.id === compareState.a);
  const plB = state.playlists.find(p => p.id === compareState.b);
  const nameA = plA ? plA.name : "Playlist A";
  const nameB = plB ? plB.name : "Playlist B";
  const editB = canEditPlaylist(plB, state.user, state.mode);
  const editA = canEditPlaylist(plA, state.user, state.mode);
  const copyableToB = r.onlyA.filter(e => e.track.uri).length;
  const copyableToA = r.onlyB.filter(e => e.track.uri).length;
  const btnB = $("#btn-compare-copy-b");
  const btnA = $("#btn-compare-copy-a");
  btnB.textContent = "Copy " + copyableToB + " missing to Playlist B";
  btnB.title = 'Add songs only in "' + nameA + '" to "' + nameB + '"';
  btnB.disabled = compareState.busy || !copyableToB || !editB;
  btnA.textContent = "Copy " + copyableToA + " missing to Playlist A";
  btnA.title = 'Add songs only in "' + nameB + '" to "' + nameA + '"';
  btnA.disabled = compareState.busy || !copyableToA || !editA;
  const ro = [];
  if (!editB && copyableToB) ro.push('"' + nameB + '" (Playlist B) is read-only because you do not own it so songs cannot be copied into it.');
  if (!editA && copyableToA) ro.push('"' + nameA + '" (Playlist A) is read-only because you do not own it so songs cannot be copied into it.');
  $("#compare-readonly-note").hidden = !ro.length;
  $("#compare-readonly-note").textContent = ro.join(" ");
}

async function runCompare() {
  const note = $("#compare-note");
  compareState.a = $("#compare-a").value || null;
  compareState.b = $("#compare-b").value || null;
  compareState.result = null;
  if (!state.client || !compareState.a || !compareState.b) { renderCompareResults(); return; }
  if (compareState.a === compareState.b) {
    renderCompareResults();
    note.textContent = "Pick two different playlists to compare.";
    note.hidden = false;
    return;
  }
  try {
    setProgress(35);
    const [ta, tb] = await Promise.all([
      state.client.getPlaylistTracks(compareState.a),
      state.client.getPlaylistTracks(compareState.b)
    ]);
    setProgress(100);
    compareState.tracksA = ta;
    compareState.tracksB = tb;
    compareState.result = comparePlaylists(ta, tb);
    renderCompareResults();
  } catch (err) {
    setProgress(100);
    renderCompareResults();
    toast(err.message, "error");
  }
}

/** direction "toB" copies songs only in A into B; "toA" copies songs only in B into A. */
async function copyMissingSongs(direction) {
  const r = compareState.result;
  if (!r || !state.client || compareState.busy) return;
  const toB = direction === "toB";
  const targetId = toB ? compareState.b : compareState.a;
  const target = state.playlists.find(p => p.id === targetId);
  if (!target) return;
  if (!canEditPlaylist(target, state.user, state.mode)) return toast('"' + target.name + '" is read-only.', "error");
  const entries = toB ? r.onlyA : r.onlyB;
  const uris = entries.map(e => e.track.uri).filter(Boolean);
  if (!uris.length) return;
  compareState.busy = true;
  renderCompareResults();
  try {
    setProgress(40);
    const added = await state.client.addTracksToPlaylist(targetId, uris);
    setProgress(100);
    const n = added && Number.isFinite(added.addedCount) ? added.addedCount : uris.length;
    store.logActivity('Copied ' + n + ' missing ' + (n === 1 ? "song" : "songs") + ' to "' + target.name + '"', "From playlist compare");
    await loadPlaylists();
    if (state.orgPlaylistId === targetId) await loadOrganizerTracks(targetId);
    renderLibrary();
    renderDashboard();
    renderCompareCard();
    compareState.busy = false;
    await runCompare();
    toast("Copied " + n + " missing " + (n === 1 ? "song" : "songs") + " to " + target.name + ".", "success");
  } catch (err) {
    setProgress(100);
    compareState.busy = false;
    renderCompareResults();
    toast(err.message, "error");
  }
}

function wireCompareEvents() {
  if (!$("#org-compare-card")) return;
  $("#compare-a").addEventListener("change", () => { compareState.a = $("#compare-a").value; runCompare(); });
  $("#compare-b").addEventListener("change", () => { compareState.b = $("#compare-b").value; runCompare(); });
  $("#btn-compare").addEventListener("click", runCompare);
  $("#btn-compare-copy-b").addEventListener("click", () => copyMissingSongs("toB"));
  $("#btn-compare-copy-a").addEventListener("click", () => copyMissingSongs("toA"));
}

/* ---------- Import an existing playlist ---------- */

function renderCreatorImportOptions() {
  const sel = $("#creator-import-select");
  const btn = $("#btn-creator-import");
  if (!sel) return;
  const canImport = state.mode !== "offline" && state.client && state.playlists.length;
  const prev = sel.value;
  sel.innerHTML = canImport
    ? state.playlists.map(p => '<option value="' + esc(p.id) + '">' + esc(p.name) + " (" + p.trackCount + ")</option>").join("")
    : '<option value="">' + (state.mode === "offline" ? "Connect Spotify or use Demo Mode to import" : "No playlists to import") + "</option>";
  if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev;
  sel.disabled = !canImport;
  btn.disabled = !canImport;
  const note = $("#creator-import-note");
  if (note) {
    note.textContent = state.creatorImported
      ? 'Editing "' + state.creatorImported.name + '". To save changes back to it, pick "Replace songs in" under Save to.'
      : "Loads its songs here so you can add Jimin songs, reorder and save.";
  }
}

async function importCreatorPlaylist() {
  const id = $("#creator-import-select").value;
  const pl = state.playlists.find(p => p.id === id);
  if (!pl) return toast("Pick a playlist to import.", "error");
  let tracks;
  try {
    setProgress(30);
    tracks = prepareImportedTracks(await state.client.getPlaylistTracks(id));
    setProgress(100);
  } catch (err) {
    setProgress(100);
    return toast(err.message, "error");
  }
  if (!tracks.length) return toast('"' + pl.name + '" has no songs to import.', "error");
  let mode = "replace";
  if (state.creatorSelected.length) {
    const choice = await askImportChoice(pl.name, tracks.length, state.creatorSelected.length);
    if (!choice) return;
    mode = choice;
  }
  pushCreatorUndo();
  if (mode === "append") {
    state.creatorSelected = [...state.creatorSelected, ...tracks];
  } else {
    state.creatorSelected = tracks;
    if (!$("#cr-name").value.trim()) $("#cr-name").value = pl.name;
  }
  state.creatorImported = { id: pl.id, name: pl.name };
  renderCreatorSelected();
  const saveSel = $("#creator-save-target");
  if (mode === "replace" && saveSel && [...saveSel.options].some(o => o.value === "replace:" + pl.id)) {
    saveSel.value = "replace:" + pl.id;
    renderCreatorSaveTargets();
  }
  renderCreatorImportOptions();
  toast((mode === "append" ? "Added " : "Imported ") + tracks.length + ' songs from "' + pl.name + '".', "success");
}

/** Import choice when Your Playlist already has songs: replace, add to end, or cancel. */
function askImportChoice(name, count, current) {
  return new Promise(resolve => {
    $("#modal-import-body").innerHTML = "Your Playlist already has <strong>" + current + (current === 1 ? " song" : " songs") +
      "</strong>. Import <strong>" + count + (count === 1 ? " song" : " songs") + "</strong> from <strong>" + esc(name) +
      "</strong> by replacing them, or add them to the end? Order and repeated songs are kept either way.";
    openModal("modal-import");
    const done = (value) => {
      closeModal("modal-import");
      $("#btn-import-replace").onclick = null;
      $("#btn-import-append").onclick = null;
      $("#btn-import-cancel").onclick = null;
      resolve(value);
    };
    $("#btn-import-replace").onclick = () => done("replace");
    $("#btn-import-append").onclick = () => done("append");
    $("#btn-import-cancel").onclick = () => done(null);
  });
}

/** Replace the songs of an existing playlist with Your Playlist, after confirmation. Keeps order and duplicates. */
async function replaceExistingPlaylistWithCreator(playlistId) {
  const pl = state.playlists.find(p => p.id === playlistId);
  if (!pl) return toast("Pick a playlist to save to.", "error");
  if (!state.creatorSelected.length) return toast("Add at least one song before saving changes.", "error");
  const uris = replaceUris(state.creatorSelected);
  if (!uris.length) return toast("No songs with Spotify links to save. Use Copy Tracklist or Download instead.", "error");
  const skipped = state.creatorSelected.length - uris.length;
  const where = state.mode === "demo" ? "your Demo Library" : "Spotify";
  let currentCount = pl.trackCount;
  try {
    const fresh = await state.client.getPlaylist(playlistId);
    if (fresh && Number.isFinite(fresh.trackCount)) currentCount = fresh.trackCount;
  } catch {
    // Use the count from the playlist list.
  }
  const ok = await askConfirm({
    title: "Replace songs in this playlist?",
    bodyHtml: "This replaces the " + currentCount + (currentCount === 1 ? " song" : " songs") + " now in <strong>" + esc(pl.name) +
      "</strong> in " + where + " with the " + uris.length + (uris.length === 1 ? " song" : " songs") +
      " in Your Playlist. The new order and any repeated songs are saved exactly as shown here." +
      (skipped ? " " + skipped + " typed-in song" + (skipped === 1 ? "" : "s") + " without a Spotify link will be skipped." : ""),
    confirmLabel: "Replace Songs",
    danger: true
  });
  if (!ok) return;
  try {
    setProgress(30);
    const res = await state.client.replacePlaylistTracks(playlistId, uris);
    store.logActivity('Replaced songs in "' + pl.name + '"', "Confirmed " + res.totalCount + " songs saved");
    await b6ApplyPendingCover("creator", playlistId);
    await loadPlaylists();
    setProgress(100);
    renderAll();
    toast("Saved " + res.totalCount + ' songs to "' + pl.name + '".', "success");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

/* ==================== PLAYLIST ORGANIZER ==================== */

function renderOrganizerSelector() {
  const sel = $("#org-playlist-select");
  if (!state.playlists.length) {
    sel.innerHTML = `<option value="">No playlists available</option>`;
    $("#org-empty").hidden = false;
    $("#org-workspace").hidden = true;
    return;
  }
  $("#org-empty").hidden = true;
  $("#org-workspace").hidden = false;

  sel.innerHTML = state.playlists.map(p =>
    `<option value="${esc(p.id)}">${esc(p.name)} (${p.trackCount})</option>`
  ).join("");

  if (state.orgPlaylistId && state.playlists.some(p => p.id === state.orgPlaylistId)) {
    sel.value = state.orgPlaylistId;
  } else {
    state.orgPlaylistId = state.playlists[0].id;
    sel.value = state.orgPlaylistId;
    loadOrganizerTracks(state.orgPlaylistId);
  }
}

async function loadOrganizerTracks(playlistId) {
  if (!state.client || !playlistId) return;
  try {
    setProgress(35);
    state.orgPlaylistId = playlistId;
    const tracks = await state.client.getPlaylistTracks(playlistId);
    state.orgTracks = tracks;
    state.orgOriginalTracks = tracks.map(t => ({ ...t }));
    state.orgHasPendingOrder = false;
    state.orgSelectedDupIndices = new Set();
    setProgress(100);
    renderOrganizerWorkspace();
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

function renderOrganizerWorkspace() {
  const pl = state.playlists.find(p => p.id === state.orgPlaylistId);
  if (!pl) return;
  const meta = store.getPlaylistMeta(pl.id);
  const cats = store.getCategories();

  $("#org-name").value = pl.name;
  $("#org-desc").value = pl.description || "";
  $("#org-visibility").value = String(Boolean(pl.public));
  const createdStr = meta.createdAt ? new Date(meta.createdAt).toLocaleDateString() : "—";
  const modStr = meta.modifiedAt ? new Date(meta.modifiedAt).toLocaleDateString() : "—";
  $("#org-dates").textContent = `Tracked ${createdStr} · Mod ${modStr}`;

  $("#org-category-toggles").innerHTML = cats.map(c => {
    const active = (meta.categories || []).includes(c);
    return `<button type="button" class="chip ${active ? "active" : ""}" data-org-cat="${esc(c)}">${esc(c)}</button>`;
  }).join("");

  const totalMs = state.orgTracks.reduce((s, t) => s + Number(t.duration_ms || 0), 0);
  $("#org-summary-badge").textContent = `${state.orgTracks.length} tracks · ${formatTotalDurationVerbose(totalMs)}`;

  $("#btn-org-apply-order").disabled = !state.orgHasPendingOrder;
  $("#btn-org-reset-order").hidden = !state.orgHasPendingOrder;
  $("#org-order-note").textContent = state.orgHasPendingOrder
    ? "Previewing unsaved sort/reorder changes — click Apply Order to Spotify to commit, or Revert Preview."
    : "Reorder tracks, move/copy to another playlist, or remove individual tracks with confirmation.";

  // Health alerts: duplicates & unavailable tracks
  const dupInfo = detectDuplicates(state.orgTracks);
  const unavail = detectUnavailableTracks(state.orgTracks);
  const alerts = [];

  if (dupInfo.duplicateGroupCount > 0) {
    alerts.push(`
      <div class="notice notice-gold" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <span><strong>${dupInfo.extraCopiesCount} duplicate ${dupInfo.extraCopiesCount === 1 ? "copy" : "copies"}</strong> across ${dupInfo.duplicateGroupCount} ${dupInfo.duplicateGroupCount === 1 ? "song" : "songs"} (never removed automatically).</span>
        <button id="btn-toggle-dup-panel" class="btn btn-sm" type="button">Review Duplicates</button>
      </div>
    `);
  } else {
    alerts.push(`<div class="notice notice-green">No duplicate tracks detected in this playlist.</div>`);
  }

  if (unavail.length > 0) {
    alerts.push(`
      <div class="notice notice-red" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <span><strong>${unavail.length} unavailable ${unavail.length === 1 ? "track" : "tracks"}</strong> detected (marked in red below).</span>
        <button id="btn-remove-unavailable" class="btn btn-danger btn-sm" type="button">Remove Unavailable…</button>
      </div>
    `);
  }

  $("#org-health-alerts").innerHTML = alerts.join("");
  renderOrganizerUnavailable();
  renderDuplicateReviewPanel(dupInfo);
  renderOrganizerTracksList();
}

function renderDuplicateReviewPanel(dupInfo) {
  const panel = $("#org-dup-panel");
  if (dupInfo.duplicateGroupCount === 0) {
    panel.hidden = true;
    return;
  }
  const list = $("#org-dup-list");
  list.innerHTML = dupInfo.groups.map(g => `
    <div class="card" style="padding:12px 14px; background:var(--bg-subtle); box-shadow:none;">
      <div style="font-weight:700; margin-bottom:6px;">${esc(trackDisplayTitle(g.track))} <span style="color:var(--muted); font-weight:500;">— ${esc(g.track.artist)} (${g.occurrences.length} copies)</span></div>
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        ${g.occurrences.map((occ, occNum) => `
          <label class="chip" style="cursor:pointer;">
            <input type="checkbox" data-dup-idx="${occ.index}" ${state.orgSelectedDupIndices.has(occ.index) ? "checked" : ""}>
            #${occ.index + 1} ${occNum === 0 ? "(first copy)" : "(extra copy)"}
          </label>
        `).join("")}
      </div>
    </div>
  `).join("");
}

function renderOrganizerTracksList() {
  const filter = ($("#org-track-filter").value || "").trim().toLowerCase();
  const wrap = $("#org-tracks-list");
  const otherPlaylists = state.playlists.filter(p => p.id !== state.orgPlaylistId);

  const rows = state.orgTracks
    .map((track, idx) => ({ track, idx }))
    .filter(({ track }) => {
      if (!filter) return true;
      return `${trackDisplayTitle(track)} ${track.name} ${track.artist} ${track.album}`.toLowerCase().includes(filter);
    });

  if (!rows.length) {
    wrap.innerHTML = `<div class="empty-state">No tracks to show.</div>`;
    return;
  }

  wrap.innerHTML = rows.map(({ track, idx }) => `
    <div class="track-row ${track.is_playable ? "" : "unplayable-row"}">
      <span class="track-num">${idx + 1}</span>
      <div class="track-info">
        <div class="track-title">
          ${esc(trackDisplayTitle(track))}
          ${!track.is_playable ? `<span class="badge badge-red">${esc(track.unavailableReason || "Unavailable")}</span>` : ""}
        </div>
        <div class="track-sub">${esc(track.artist)}${track.album ? ` · ${esc(track.album)}` : ""}${track.release_date ? ` · ${esc(track.release_date)}` : ""}</div>
      </div>
      <div class="track-right">
        <span class="track-dur">${formatDuration(track.duration_ms)}</span>
        <button class="btn btn-ghost btn-sm" data-org-up="${idx}" type="button" title="Move up" ${idx === 0 ? "disabled" : ""}>↑</button>
        <button class="btn btn-ghost btn-sm" data-org-down="${idx}" type="button" title="Move down" ${idx === state.orgTracks.length - 1 ? "disabled" : ""}>↓</button>
        ${otherPlaylists.length ? `
          <select class="input" data-org-copy-to="${idx}" style="width:auto; max-width:140px; padding:4px 6px; font-size:0.78rem;" aria-label="Copy track to another playlist">
            <option value="">Copy to…</option>
            ${otherPlaylists.map(op => `<option value="${esc(op.id)}">${esc(op.name)}</option>`).join("")}
          </select>
          <select class="input" data-org-move-to="${idx}" style="width:auto; max-width:140px; padding:4px 6px; font-size:0.78rem;" aria-label="Move track to another playlist">
            <option value="">Move to…</option>
            ${otherPlaylists.map(op => `<option value="${esc(op.id)}">${esc(op.name)}</option>`).join("")}
          </select>
        ` : ""}
        <button class="btn btn-ghost btn-sm" data-org-rm="${idx}" type="button" title="Remove track">✕</button>
      </div>
    </div>
  `).join("");
}

async function applyOrganizerTrackSequence(newTracks, actionSummary) {
  if (!state.client || !state.orgPlaylistId) return;
  const uris = newTracks.map(t => t.uri).filter(Boolean);
  try {
    setProgress(30);
    const res = await state.client.replacePlaylistTracks(state.orgPlaylistId, uris);
    store.upsertPlaylistMeta(state.orgPlaylistId, {
      lastSnapshotId: res.snapshot_id,
      modifiedAt: new Date().toISOString()
    });
    store.logActivity(actionSummary, `Confirmed ${res.totalCount} tracks in playlist`);
    await loadPlaylists();
    await loadOrganizerTracks(state.orgPlaylistId);
    setProgress(100);
    renderDashboard();
    renderLibrary();
    toast(`${actionSummary} (${res.totalCount} tracks confirmed).`, "success");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

// Helpers used by the Track Focus lists (the 17:20 Track Focus update called these without defining them).
function trackArtHtml(t) {
  return coverHtml(t);
}

function trackDurationLabel(t) {
  return Number(t && t.duration_ms) > 0 ? formatDuration(t.duration_ms) : "";
}

/* ==================== TRACK FOCUS BUILDER ==================== */

function getFocusJiminFiltered() {
  let list = state.focusJiminTracks.length ? state.focusJiminTracks : jiminCatalogTracks();
  if (state.focusHideVersions) list = list.filter(t => !isVersionTitle(t.name));
  const q = (state.focusJiminFilter || "").trim().toLowerCase();
  if (q) {
    list = list.filter(t =>
      trackDisplayTitle(t).toLowerCase().includes(q) ||
      (t.album || "").toLowerCase().includes(q)
    );
  }
  return list;
}

function renderFocusJiminList() {
  const wrap = $("#focus-jimin-list");
  if (!wrap) return;
  const list = getFocusJiminFiltered();
  const countEl = $("#focus-jimin-count");
  if (countEl) countEl.textContent = `${list.length} song${list.length === 1 ? "" : "s"}`;
  if (!list.length) {
    wrap.innerHTML = `<div class="empty-state">No Jimin songs match that filter.</div>`;
    return;
  }
  wrap.innerHTML = list.map((t, idx) => `
    <div class="track-row">
      ${trackArtHtml(t)}
      <div class="track-info">
        <div class="track-title">${esc(trackDisplayTitle(t))}</div>
        <div class="track-sub">${esc(t.artist)}${t.album ? ` · ${esc(t.album)}` : ""}</div>
      </div>
      <div class="track-right">
        <span class="track-dur">${trackDurationLabel(t)}</span>
        <button class="btn btn-primary btn-sm" data-fj-focus="${idx}" type="button">+ Focus</button>
        <button class="btn btn-sm" data-fj-support="${idx}" type="button">+ Support</button>
      </div>
    </div>
  `).join("");
}

async function ensureFocusJiminLoaded() {
  if (!state.focusJiminTracks.length) {
    state.focusJiminTracks = jiminCatalogTracks();
    renderFocusJiminList();
  }
  try {
    const loaded = await loadJiminSongList();
    state.focusJiminTracks = loaded;
    renderFocusJiminList();
  } catch {
    // keep fallback list
  }
}

function seedDefaultFocusIfEmpty() {
  if (state.focusSkipSeed) return;
  if (state.focusItems.length === 0 && state.focusSupporting.length === 0) {
    const jiminList = state.focusJiminTracks.length ? state.focusJiminTracks : jiminCatalogTracks();
    const who = jiminList.find(t => trackDisplayTitle(t) === "WHO") || DEMO_CATALOG.find(t => t.name === "WHO");
    if (who) state.focusItems.push({ track: { ...who }, copies: 5 });
    // In Demo Mode, seed a mix of other artists + Jimin as supporting tracks.
    // In Live Spotify mode, leave supporting songs clean so every saved URI is real.
    if (state.mode !== "live") {
      const demoSup = ["Dynamite", "Kill Bill", "Blinding Lights", "Like Crazy"]
        .map(n => DEMO_CATALOG.find(t => t.name === n))
        .filter(Boolean);
      for (const tr of demoSup) state.focusSupporting.push({ ...tr });
    }
    if (!$("#focus-pl-name").value) $("#focus-pl-name").value = "WHO Track Focus Playlist";
  }
}

function renderFocusWorkspace() {
  seedDefaultFocusIfEmpty();
  renderFocusJiminList();
  if (!state.focusSearchResults.length) {
    const wrap = $("#focus-search-results");
    if (wrap) {
      wrap.innerHTML = `<div class="empty-state">Search any artist or song above (like BTS, SZA, The Weeknd or Jimin) to add supporting songs.</div>`;
    }
  }

  // Existing playlist target selector
  const exSel = $("#focus-existing-select");
  exSel.innerHTML = state.playlists.length
    ? state.playlists.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${p.trackCount})</option>`).join("")
    : `<option value="">No playlists loaded</option>`;

  // Focus items list (order here decides which focus song comes first in the auto order)
  const focusWrap = $("#focus-items-list");
  if (!state.focusItems.length) {
    focusWrap.innerHTML = `<div class="empty-state">Add one or more focus songs above.</div>`;
  } else {
    const last = state.focusItems.length - 1;
    focusWrap.innerHTML = state.focusItems.map((item, idx) => `
      <div class="focus-item-row focus-setup-row" data-fl-kind="focus" data-fl-row="${idx}">
        <span class="focus-drag" draggable="true" data-fl-drag="${idx}" title="Drag to reorder" aria-hidden="true">⠿</span>
        <div class="track-info">
          <div class="track-title">★ ${esc(trackDisplayTitle(item.track))}</div>
          <div class="track-sub">${esc(item.track.artist)} · ${formatDuration(item.track.duration_ms)}</div>
        </div>
        <div class="copy-stepper">
          <button class="btn btn-sm" data-focus-dec="${idx}" type="button" aria-label="Decrease copies">−</button>
          <input class="input" type="number" min="1" max="200" value="${item.copies}" data-focus-copies="${idx}" aria-label="Copy count">
          <button class="btn btn-sm" data-focus-inc="${idx}" type="button" aria-label="Increase copies">+</button>
          <span style="font-size:0.78rem; color:var(--muted);">copies</span>
        </div>
        <div class="focus-move">
          <button class="btn btn-ghost btn-sm" data-fl-up="${idx}" type="button" title="Move up" aria-label="Move ${esc(trackDisplayTitle(item.track))} up" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button class="btn btn-ghost btn-sm" data-fl-down="${idx}" type="button" title="Move down" aria-label="Move ${esc(trackDisplayTitle(item.track))} down" ${idx === last ? "disabled" : ""}>↓</button>
          <button class="btn btn-ghost btn-sm" data-focus-rm="${idx}" type="button" title="Remove focus song" aria-label="Remove ${esc(trackDisplayTitle(item.track))}">✕</button>
        </div>
      </div>
    `).join("");
  }

  // Supporting list (order here decides which supporting song is placed first)
  const supWrap = $("#focus-support-list");
  if (!state.focusSupporting.length) {
    supWrap.innerHTML = `<div class="empty-state">Optional: add supporting songs to place between focus tracks.</div>`;
  } else {
    const last = state.focusSupporting.length - 1;
    supWrap.innerHTML = state.focusSupporting.map((t, idx) => `
      <div class="track-row focus-setup-row${focusSupportSelection.has(idx) ? " is-selected" : ""}" data-fl-kind="support" data-fl-row="${idx}">
        <input class="bulk-check" type="checkbox" data-sup-select="${idx}" aria-label="Select ${esc(trackDisplayTitle(t))} (supporting song ${idx + 1})"${focusSupportSelection.has(idx) ? " checked" : ""}>
        <span class="focus-drag" draggable="true" data-fl-drag="${idx}" title="Drag to reorder" aria-hidden="true">⠿</span>
        <span class="track-num">${idx + 1}</span>
        <div class="track-info">
          <div class="track-title">${esc(trackDisplayTitle(t))}</div>
          <div class="track-sub">${esc(t.artist)}</div>
        </div>
        <div class="track-right">
          <span class="track-dur">${formatDuration(t.duration_ms)}</span>
          ${favButtonHtml(t, "focus-support", idx)}
          <button class="btn btn-ghost btn-sm" data-fl-up="${idx}" type="button" title="Move up" aria-label="Move ${esc(trackDisplayTitle(t))} up" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button class="btn btn-ghost btn-sm" data-fl-down="${idx}" type="button" title="Move down" aria-label="Move ${esc(trackDisplayTitle(t))} down" ${idx === last ? "disabled" : ""}>↓</button>
          <button class="btn btn-ghost btn-sm" data-sup-rm="${idx}" type="button" title="Remove" aria-label="Remove ${esc(trackDisplayTitle(t))}">✕</button>
        </div>
      </div>
    `).join("");
  }

  // Build live preview: auto order from the settings, or the user's rearranged order
  const placement = $("#focus-placement").value;
  const supportingBetween = Number($("#focus-spacing").value);
  const cycleSupporting = $("#focus-cycle").value === "true";

  const builtPreview = buildTrackFocusPlaylist({
    focusItems: state.focusItems,
    supportingTracks: state.focusSupporting,
    placement,
    supportingBetween,
    cycleSupporting
  });
  // Keep the same supporting artist from landing back-to-back when another artist can go between.
  const spacedTracks = spaceFocusSupportingArtists(builtPreview.tracks, trackIsJimin);
  const autoPreview = spacedTracks.every((t, i) => t === builtPreview.tracks[i]) ? builtPreview : summarizeFocusTracks(spacedTracks, { focusBreakdown: builtPreview.focusBreakdown });
  const custom = Array.isArray(state.focusCustomOrder) && state.focusCustomOrder.length === autoPreview.tracks.length && autoPreview.tracks.length > 0;
  if (!custom) state.focusCustomOrder = null;
  let preview = custom ? summarizeFocusTracks(state.focusCustomOrder, { focusBreakdown: autoPreview.focusBreakdown }) : autoPreview;
  state.focusPreview = preview;
  applyFocusRotation();
  preview = state.focusPreview;

  const pctFocus = preview.totalTracks ? Math.round((preview.focusCopiesTotal / preview.totalTracks) * 100) : 0;
  $("#focus-preview-summary").textContent = `${preview.totalTracks} total tracks (${preview.focusCopiesTotal} focus + ${preview.supportingCount} supporting) · Est. ${formatTotalDurationVerbose(preview.totalDurationMs)}`;
  $("#focus-ratio-badge").textContent = `${preview.focusCopiesTotal} focus (${pctFocus}%)`;
  const orderBar = $("#focus-order-bar");
  if (orderBar) orderBar.hidden = !custom;
  const orderHint = $("#focus-order-hint");
  if (orderHint) orderHint.hidden = !preview.tracks.length;

  const prevWrap = $("#focus-preview-list");
  if (!preview.tracks.length) {
    prevWrap.innerHTML = `<div class="empty-state">Your ordered Track Focus preview will appear here.</div>`;
  } else {
    const last = preview.tracks.length - 1;
    prevWrap.innerHTML = preview.tracks.map((t, i) => `
      <div class="track-row focus-preview-row ${t.role === "focus" ? "focus-row" : ""}" data-fp-row="${i}">
        <span class="focus-drag" draggable="true" data-fp-drag="${i}" title="Drag to reorder" aria-hidden="true">⠿</span>
        <span class="track-num">${i + 1}</span>
        <div class="track-info">
          <div class="track-title">${t.role === "focus" ? "★ " : ""}${esc(trackDisplayTitle(t))}</div>
          <div class="track-sub">${esc(t.artist)}</div>
        </div>
        <div class="track-right">
          <span class="badge ${t.role === "focus" ? "badge-gold" : ""}">${t.role === "focus" ? "Focus" : "Support"}</span>
          <span class="track-dur">${formatDuration(t.duration_ms)}</span>
          <button class="btn btn-ghost btn-sm" data-fp-up="${i}" type="button" title="Move up" aria-label="Move ${esc(trackDisplayTitle(t))} (track ${i + 1}) up" ${i === 0 ? "disabled" : ""}>↑</button>
          <button class="btn btn-ghost btn-sm" data-fp-down="${i}" type="button" title="Move down" aria-label="Move ${esc(trackDisplayTitle(t))} (track ${i + 1}) down" ${i === last ? "disabled" : ""}>↓</button>
        </div>
      </div>
    `).join("");
  }
  scheduleDraftSave("focus");
  renderFocusBulkBar();
  renderFocusRotator();
  fillQuickBuildSongs();
  renderFinalCheck("focus");
}

/** Any change to the Track Focus setup goes back to the auto-generated order (no stale custom order). */
function resetFocusCustomOrder() {
  state.focusCustomOrder = null;
}

function moveFocusPreviewTrack(from, to, { refocus = null } = {}) {
  const tracks = state.focusPreview && state.focusPreview.tracks;
  if (!tracks || from === to || to < 0 || to >= tracks.length || from < 0 || from >= tracks.length) return;
  state.focusCustomOrder = moveTrackAt(tracks, from, to);
  renderFocusWorkspace();
  if (refocus) {
    const list = $("#focus-preview-list");
    const btn = list.querySelector(`[data-fp-${refocus}="${to}"]`);
    if (btn && !btn.disabled) btn.focus({ preventScroll: true });
    else {
      const other = list.querySelector(`[data-fp-${refocus === "up" ? "down" : "up"}="${to}"]`);
      if (other) other.focus({ preventScroll: true });
    }
  }
}

function moveFocusSetupItem(kind, from, to) {
  const list = kind === "focus" ? state.focusItems : state.focusSupporting;
  if (from === to || to < 0 || to >= list.length || from < 0 || from >= list.length) return;
  const next = moveTrackAt(list, from, to);
  if (kind === "focus") state.focusItems = next;
  else state.focusSupporting = next;
  resetFocusCustomOrder();
  renderFocusWorkspace();
}

/** Mouse drag (HTML5) and touch/pen drag (pointer events) for a Track Focus list. */
function wireFocusDrag(list, rowSelector, handleSelector, indexOf, onDrop) {
  let from = null;
  const clearMarks = () => list.querySelectorAll(".focus-drop-target, .focus-dragging").forEach(r => r.classList.remove("focus-drop-target", "focus-dragging"));
  list.addEventListener("dragstart", (e) => {
    const handle = e.target.closest(handleSelector);
    if (!handle) { e.preventDefault(); return; }
    from = indexOf(handle);
    try { e.dataTransfer.setData("text/plain", String(from)); e.dataTransfer.effectAllowed = "move"; } catch {}
    const row = handle.closest(rowSelector);
    if (row) row.classList.add("focus-dragging");
  });
  list.addEventListener("dragover", (e) => {
    if (from === null) return;
    const row = e.target.closest(rowSelector);
    if (!row || !list.contains(row)) return;
    e.preventDefault();
    list.querySelectorAll(".focus-drop-target").forEach(r => r.classList.remove("focus-drop-target"));
    row.classList.add("focus-drop-target");
  });
  list.addEventListener("drop", (e) => {
    if (from === null) return;
    const row = e.target.closest(rowSelector);
    e.preventDefault();
    const start = from;
    from = null;
    clearMarks();
    if (row && list.contains(row)) onDrop(start, indexOf(row));
  });
  list.addEventListener("dragend", () => { from = null; clearMarks(); });

  let touch = null;
  const rowAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const row = el ? el.closest(rowSelector) : null;
    return row && list.contains(row) ? row : null;
  };
  list.addEventListener("pointerdown", (e) => {
    const handle = e.target.closest(handleSelector);
    if (!handle || e.pointerType === "mouse") return;
    touch = { from: indexOf(handle), over: null };
    const row = handle.closest(rowSelector);
    if (row) row.classList.add("focus-dragging");
    try { handle.setPointerCapture(e.pointerId); } catch {}
    e.preventDefault();
  });
  list.addEventListener("pointermove", (e) => {
    if (!touch) return;
    e.preventDefault();
    list.querySelectorAll(".focus-drop-target").forEach(r => r.classList.remove("focus-drop-target"));
    const row = rowAt(e.clientX, e.clientY);
    if (row) {
      touch.over = indexOf(row);
      row.classList.add("focus-drop-target");
    }
    const box = list.getBoundingClientRect();
    if (e.clientY < box.top + 24) list.scrollTop -= 12;
    else if (e.clientY > box.bottom - 24) list.scrollTop += 12;
  });
  const finish = () => {
    if (!touch) return;
    const { from: start, over } = touch;
    touch = null;
    clearMarks();
    if (over !== null && over !== start) onDrop(start, over);
  };
  list.addEventListener("pointerup", finish);
  list.addEventListener("pointercancel", finish);
}

function sendFocusToCreator() {
  const tracks = focusPreviewTracks(state.focusPreview).map(t => {
    const copy = { ...t };
    delete copy.role;
    return copy;
  });
  if (!tracks.length) return toast("Add at least one focus song first.", "error");
  if (state.creatorSelected.length) pushCreatorUndo();
  state.creatorSelected = tracks;
  state.creatorImported = null;
  const name = ($("#focus-pl-name").value || "").trim();
  const nameInput = $("#cr-name");
  if (name && nameInput) nameInput.value = name;
  switchView("creator");
  renderCreatorSelected();
  toast(`Sent ${tracks.length} tracks to Playlist Creator in the preview order.`, "success");
}

function renderFocusSearchResults(tracks) {
  state.focusSearchResults = tracks;
  const wrap = $("#focus-search-results");
  if (!tracks.length) {
    wrap.innerHTML = `<div class="empty-state">No tracks found. Try another search or enter a manual song title above.</div>`;
    return;
  }
  const more = state.focusPager && !state.focusPager.done;
  wrap.innerHTML = tracks.map((t, idx) => `
    <div class="track-row${doNotUseReason(t, doNotUseList) ? " is-dnu" : ""}">
      ${trackArtHtml(t)}
      <div class="track-info">
        <div class="track-title">${esc(trackDisplayTitle(t))}${doNotUseFlagHtml(t)}</div>
        <div class="track-sub">${esc(t.artist)}${t.album ? ` · ${esc(t.album)}` : ""}</div>
      </div>
      <div class="track-right">
        <span class="track-dur">${trackDurationLabel(t)}</span>
        ${favButtonHtml(t, "focus-results", idx)}${doNotUseButtonHtml(t, "focus-results", idx)}
        <button class="btn btn-primary btn-sm" data-fs-support="${idx}" type="button">+ Support</button>
      </div>
    </div>
  `).join("") + (more ? loadMoreButtonHtml("btn-focus-load-more") : "");
  const moreBtn = $("#btn-focus-load-more");
  if (moreBtn) moreBtn.addEventListener("click", loadMoreFocusResults);
}

async function runFocusSearch() {
  const q = $("#focus-search-input").value.trim();
  state.focusPager = null;
  if (!q) return renderFocusSearchResults(DEMO_CATALOG.filter(t => t.is_playable));
  if (isJiminSearchText(q)) {
    try {
      setProgress(35);
      const tracks = await loadJiminSongList();
      setProgress(100);
      renderFocusSearchResults(tracks);
    } catch (err) {
      setProgress(100);
      toast(err.message, "error");
    }
    return;
  }
  try {
    setProgress(35);
    const client = state.client || mockClient;
    const results = await client.searchTracks(q, { limit: SEARCH_PAGE_SIZE, offset: 0 });
    state.focusPager = { client, q, offset: SEARCH_PAGE_SIZE, done: results.length < SEARCH_PAGE_SIZE };
    setProgress(100);
    renderFocusSearchResults(appendUniqueTracks([], results));
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

async function loadMoreFocusResults() {
  const pager = state.focusPager;
  if (!pager) return;
  try {
    setProgress(40);
    const batch = await pager.client.searchTracks(pager.q, { limit: SEARCH_PAGE_SIZE, offset: pager.offset });
    pager.offset += SEARCH_PAGE_SIZE;
    if (!batch || batch.length < SEARCH_PAGE_SIZE) pager.done = true;
    setProgress(100);
    renderFocusSearchResults(appendUniqueTracks(state.focusSearchResults, batch || []));
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

async function saveFocusPlaylist() {
  const preview = state.focusPreview;
  if (!preview || !preview.tracks.length) {
    toast("Add at least one focus song first.", "error");
    return;
  }
  const name = ($("#focus-pl-name").value || "").trim() || "Track Focus Playlist";
  const description = ($("#focus-pl-desc").value || "").trim();
  const targetMode = $("#focus-target-mode").value;
  const isPublic = $("#focus-privacy").value === "true";

  if (state.mode === "offline") {
    const text = exportAsText(name, preview.tracks);
    triggerDownload(slugifyFilename(name, "txt"), text);
    toast(`Downloaded "${name}" (${preview.totalTracks} tracks) for offline use.`, "success");
    return;
  }

  const uris = focusPreviewUris(preview);
  if (!uris.length) {
    toast("Manual offline tracks don't have Spotify URIs. Use Copy Text or CSV/JSON export, or pick tracks from Spotify search.", "error");
    return;
  }

  try {
    setProgress(25);
    let targetId = $("#focus-existing-select").value;
    let targetName = name;

    if (targetMode === "new" || !targetId) {
      const created = await state.client.createPlaylist({ name, description, isPublic });
      targetId = created.id;
      targetName = created.name;
    } else {
      const found = state.playlists.find(p => p.id === targetId);
      if (found) targetName = found.name;
    }

    const res = await state.client.addTracksToPlaylist(targetId, uris);
    await b6ApplyPendingCover("focus", targetId);
    store.upsertPlaylistMeta(targetId, {
      categories: ["Streaming Focus"],
      lastSnapshotId: res.snapshot_id,
      modifiedAt: new Date().toISOString()
    });
    store.logActivity(`Saved Track Focus "${targetName}"`, `Confirmed ${res.addedCount} tracks (duplicates preserved)`);
    await loadPlaylists();
    setProgress(100);
    renderAll();
    toast(`Saved "${targetName}" with ${res.addedCount} tracks (all ${preview.focusCopiesTotal} focus copies preserved)!`, "success");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

/* ==================== MERGE & BACKUP MODALS ==================== */

function openMergeModal() {
  if (state.playlists.length < 2) {
    toast("Load at least 2 playlists to merge.", "error");
    return;
  }
  $("#merge-playlist-checkboxes").innerHTML = state.playlists.map(p => `
    <label class="track-row" style="grid-template-columns: 24px minmax(0,1fr) auto; cursor:pointer;">
      <input type="checkbox" value="${esc(p.id)}" data-merge-pl>
      <div class="track-info">
        <div class="track-title">${esc(p.name)}</div>
        <div class="track-sub">${p.trackCount} tracks</div>
      </div>
      <span class="badge">${p.public ? "Public" : "Private"}</span>
    </label>
  `).join("");
  $("#merge-name").value = "Merged Playlist";
  $("#merge-dedupe").checked = false;
  openModal("modal-merge");
}

async function submitMerge() {
  const ids = $$("[data-merge-pl]:checked").map(el => el.value);
  const name = ($("#merge-name").value || "").trim();
  const deduplicate = $("#merge-dedupe").checked;
  if (ids.length < 2) {
    toast("Select at least 2 playlists to merge.", "error");
    return;
  }
  if (!name) {
    toast("Enter a name for the merged playlist.", "error");
    return;
  }
  try {
    setProgress(25);
    const lists = [];
    for (const id of ids) {
      lists.push(await state.client.getPlaylistTracks(id));
    }
    const merged = mergeTrackLists(lists, { deduplicate });
    const uris = merged.tracks.map(t => t.uri).filter(Boolean);
    const created = await state.client.createPlaylist({
      name,
      description: `Merged ${ids.length} playlists in JIMERICA Playlist Studio`,
      isPublic: false
    });
    const res = await state.client.addTracksToPlaylist(created.id, uris);
    store.logActivity(`Merged ${ids.length} playlists into "${created.name}"`, `${res.addedCount} tracks saved`);
    await loadPlaylists();
    closeModal("modal-merge");
    setProgress(100);
    renderAll();
    toast(`Created merged playlist "${created.name}" (${res.addedCount} tracks).`, "success");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

function showBackupPreview(backupObj) {
  state.previewBackup = backupObj;
  $("#backup-preview-meta").innerHTML = `
    <strong>${esc(backupObj.playlist.name)}</strong> · ${backupObj.tracks.length} tracks ·
    Exported ${new Date(backupObj.exportedAt).toLocaleString()}
  `;
  $("#backup-preview-tracks").innerHTML = backupObj.tracks.slice(0, 100).map((t, i) => `
    <div class="track-row">
      <span class="track-num">${i + 1}</span>
      <div class="track-info">
        <div class="track-title">${esc(trackDisplayTitle(t))}</div>
        <div class="track-sub">${esc((t.artists || []).join(", "))}</div>
      </div>
      <span class="track-dur">${formatDuration(t.duration_ms)}</span>
    </div>
  `).join("");
  openModal("modal-backup");
}

/* ==================== EVENT WIRING ==================== */

function wireEvents() {
  // Navigation tabs & dashboard jump buttons
  $$(".nav-tab").forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));
  $$("[data-jump]").forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.jump)));

  // Theme toggle
  $("#btn-theme").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  // Connect modal & mode switches
  const openConnect = () => {
    $("#connect-error").hidden = true;
    openModal("modal-connect");
  };
  $("#btn-connect-modal").addEventListener("click", openConnect);
  $("#dash-btn-connect").addEventListener("click", openConnect);
  $("#dash-btn-demo").addEventListener("click", () => setMode("demo"));
  $("#dash-btn-offline").addEventListener("click", () => setMode("offline"));
  $("#btn-disconnect").addEventListener("click", () => {
    clearTokens();
    toast("Disconnected from Spotify. Session tokens cleared.", "info");
    setMode("demo");
  });

  $("#btn-start-oauth").addEventListener("click", async () => {
    const errBox = $("#connect-error");
    errBox.hidden = true;
    try {
      const { url } = await buildAuthorizationUrl({
        clientId: JIMERICA_CLIENT_ID,
        redirectUri: getDefaultRedirectUri()
      });
      window.location.assign(url);
    } catch (err) {
      errBox.textContent = err.message;
      errBox.hidden = false;
    }
  });

  // Generic modal close
  $$("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  $$(".modal-backdrop").forEach(bd => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd) bd.classList.remove("open");
    });
  });

  // Confirm modal
  $("#btn-confirm-cancel").addEventListener("click", () => {
    closeModal("modal-confirm");
    confirmResolver?.(false);
    confirmResolver = null;
  });
  $("#btn-confirm-ok").addEventListener("click", () => {
    closeModal("modal-confirm");
    confirmResolver?.(true);
    confirmResolver = null;
  });

  // Library events
  $("#btn-refresh-playlists").addEventListener("click", async () => {
    try {
      await loadPlaylists();
      renderAll();
      toast("Playlists refreshed.", "success");
    } catch (err) {
      toast(err.message, "error");
    }
  });
  $("#lib-search").addEventListener("input", renderLibrary);
  $("#lib-filter-cat").addEventListener("change", renderLibrary);
  $("#lib-filter-vis").addEventListener("change", renderLibrary);
  $("#lib-sort").addEventListener("change", renderLibrary);

  $("#btn-add-category").addEventListener("click", () => {
    const val = $("#input-new-category").value.trim();
    if (!val) return;
    store.addCategory(val);
    $("#input-new-category").value = "";
    renderCategorySelects();
    renderDashboard();
    if (state.orgPlaylistId) renderOrganizerWorkspace();
    toast(`Added category "${val}".`, "success");
  });

  $("#category-chips").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-category]");
    if (!btn) return;
    store.removeCategory(btn.dataset.delCategory);
    renderCategorySelects();
    renderLibrary();
    renderDashboard();
  });

  $("#library-grid").addEventListener("click", async (e) => {
    const orgBtn = e.target.closest("[data-open-org]");
    if (orgBtn) {
      switchView("organizer");
      await loadOrganizerTracks(orgBtn.dataset.openOrg);
      return;
    }
    const bkpBtn = e.target.closest("[data-backup-pl]");
    if (bkpBtn) {
      await backupPlaylistById(bkpBtn.dataset.backupPl);
      return;
    }
    const focBtn = e.target.closest("[data-send-focus]");
    if (focBtn && state.client) {
      const tracks = await state.client.getPlaylistTracks(focBtn.dataset.sendFocus);
      resetFocusCustomOrder();
      state.focusSupporting = tracks.filter(t => t.is_playable).slice(0, 12);
      switchView("focus");
      toast(`Loaded ${state.focusSupporting.length} tracks into Supporting Songs.`, "success");
    }
  });

  $("#btn-open-merge").addEventListener("click", openMergeModal);
  $("#btn-merge-submit").addEventListener("click", submitMerge);

  // Backups import / preview / restore
  $("#input-import-backup").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      store.saveBackupRecord(parsed);
      renderBackupsList();
      renderDashboard();
      showBackupPreview(parsed);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      e.target.value = "";
    }
  });

  $("#backups-list").addEventListener("click", (e) => {
    const prevBtn = e.target.closest("[data-preview-backup]");
    if (prevBtn) {
      const rec = store.getBackups().find(b => b.id === prevBtn.dataset.previewBackup);
      if (rec) showBackupPreview(rec.data);
      return;
    }
    const dlBtn = e.target.closest("[data-download-backup]");
    if (dlBtn) {
      const rec = store.getBackups().find(b => b.id === dlBtn.dataset.downloadBackup);
      if (rec) {
        triggerDownload(slugifyFilename(`${rec.name}-backup`, "json"), JSON.stringify(rec.data, null, 2), "application/json");
      }
      return;
    }
    const delBtn = e.target.closest("[data-delete-backup]");
    if (delBtn) {
      store.deleteBackupRecord(delBtn.dataset.deleteBackup);
      renderBackupsList();
      renderDashboard();
    }
  });

  $("#btn-backup-restore-new").addEventListener("click", async () => {
    const bkp = state.previewBackup;
    if (!bkp) return;
    if (!state.client) {
      toast("Connect Spotify or switch to Demo Mode to restore a backup as a playlist.", "error");
      return;
    }
    try {
      setProgress(30);
      const uris = bkp.tracks.map(t => t.uri).filter(Boolean);
      const created = await state.client.createPlaylist({
        name: `${bkp.playlist.name} (Restored)`,
        description: bkp.playlist.description || "Restored from JIMERICA Playlist Studio backup",
        isPublic: false
      });
      const res = await state.client.addTracksToPlaylist(created.id, uris);
      store.logActivity(`Restored "${created.name}"`, `${res.addedCount} tracks restored`);
      await loadPlaylists();
      closeModal("modal-backup");
      setProgress(100);
      renderAll();
      toast(`Restored "${created.name}" (${res.addedCount} tracks).`, "success");
    } catch (err) {
      setProgress(100);
      toast(err.message, "error");
    }
  });

  // Creator events (two-column preview)
  $("#creator-other-form").addEventListener("submit", (e) => { e.preventDefault(); runCreatorSearch(); });
  $("#creator-jimin-filter").addEventListener("input", renderCreatorJiminList);
  $("#creator-hide-versions").addEventListener("change", renderCreatorJiminList);
  $("#btn-creator-add-all-jimin").addEventListener("click", addAllJiminSongs);
  $("#btn-creator-add-group").addEventListener("click", addJiminGroup);
  $("#btn-creator-undo").addEventListener("click", undoCreatorChange);
  $("#btn-creator-mix").addEventListener("click", mixCreatorPlaylist);
  $("#btn-creator-shuffle").addEventListener("click", shuffleCreatorPlaylist);
  $("#btn-creator-repeat").addEventListener("click", repeatCreatorSong);
  $("#creator-save-target").addEventListener("change", renderCreatorSaveTargets);
  $("#btn-creator-import").addEventListener("click", importCreatorPlaylist);
  $("#btn-creator-preview-close").addEventListener("click", closeCreatorPreview);
  $("#btn-import-cancel-x").addEventListener("click", () => $("#btn-import-cancel").click());
  ["#creator-jimin-list", "#creator-results", "#creator-selected-list"].forEach(sel => {
    $(sel).addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cr-preview-list]");
      if (!btn) return;
      const t = previewTrackFromButton(btn);
      if (t) showCreatorPreview(t, btn.dataset.crPreviewList + ":" + btn.dataset.crPreviewIdx);
    });
  });
  $("#creator-target-preset").addEventListener("change", renderCreatorTargetStatus);
  $("#creator-target-custom").addEventListener("input", renderCreatorTargetStatus);
  $("#creator-target-kind").addEventListener("change", renderCreatorTargetStatus);
  $("#btn-creator-fill-target").addEventListener("click", fillCreatorToTarget);
  $("#btn-creator-trim-target").addEventListener("click", trimCreatorToTarget);
  $("#creator-repeats-list").addEventListener("click", (e) => {
    const one = e.target.closest("[data-cr-remove-extras]");
    if (one) return removeCreatorExtras(one.dataset.crRemoveExtras);
    if (e.target.closest("#btn-creator-remove-all-extras")) removeCreatorAllExtras();
  });
  $("#creator-starter-buttons").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cr-starter]");
    if (btn) useCreatorStarter(btn.dataset.crStarter);
  });
  $("#btn-creator-space-out").addEventListener("click", spaceOutCreatorPlaylist);
  $("#creator-session-preset").addEventListener("change", renderCreatorSession);
  $("#creator-session-custom").addEventListener("input", renderCreatorSession);
  $("#creator-swap-from").addEventListener("change", renderCreatorSwap);
  $("#creator-swap-to").addEventListener("change", renderCreatorSwap);
  $("#btn-creator-swap").addEventListener("click", swapCreatorSong);
  $("#btn-creator-note-dismiss").addEventListener("click", () => showCreatorNoteBanner(""));
  $("#cr-creator-note").maxLength = CREATOR_NOTE_MAX;
  $("#creator-template-buttons").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cr-template]");
    if (btn) useCreatorTemplate(btn.dataset.crTemplate);
  });
  $("#btn-creator-mobile-save").addEventListener("click", () => $("#btn-creator-save").click());
  $("#creator-mobile-bar-link").addEventListener("click", (e) => {
    e.preventDefault();
    $(".creator-col-playlist").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#creator-jimin-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cr-jimin-add]");
    if (!btn) return;
    const t = (state.creatorJiminTracks || [])[Number(btn.dataset.crJiminAdd)];
    if (t) addSongsToCreator([t]);
  });
  $("#btn-creator-clear").addEventListener("click", () => {
    if (!state.creatorSelected.length) return;
    pushCreatorUndo();
    state.creatorSelected = [];
    renderCreatorSelected();
  });
  $("#btn-creator-add-manual").addEventListener("click", () => {
    const title = ($("#cr-manual-title").value || "").trim() || "Custom Track";
    const artist = ($("#cr-manual-artist").value || "").trim() || "Unknown Artist";
    addSongsToCreator([{
      id: "", uri: "", name: title, artist, artists: [artist],
      album: "", duration_ms: 195000, is_playable: true, image: ""
    }]);
    $("#cr-manual-title").value = "";
    $("#cr-manual-artist").value = "";
  });
  $("#creator-results").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cr-add]");
    if (!btn) return;
    const t = state.creatorResults[Number(btn.dataset.crAdd)];
    if (t) addSongsToCreator([t]);
  });

  // Mouse drag to reorder (touch uses pointer events below)
  const creatorListEl = $("#creator-selected-list");
  creatorListEl.addEventListener("dragstart", (e) => {
    const handle = e.target.closest("[data-cr-drag]");
    if (!handle) return;
    state.creatorDragFrom = Number(handle.dataset.crDrag);
    e.dataTransfer.effectAllowed = "move";
    try { e.dataTransfer.setData("text/plain", String(state.creatorDragFrom)); } catch {}
    handle.closest("[data-cr-row]").classList.add("creator-dragging");
  });
  creatorListEl.addEventListener("dragover", (e) => {
    if (state.creatorDragFrom === null || state.creatorDragFrom === undefined) return;
    const row = e.target.closest("[data-cr-row]");
    if (!row) return;
    e.preventDefault();
    creatorListEl.querySelectorAll(".creator-drop-target").forEach(r => r.classList.remove("creator-drop-target"));
    row.classList.add("creator-drop-target");
  });
  creatorListEl.addEventListener("drop", (e) => {
    const row = e.target.closest("[data-cr-row]");
    const from = state.creatorDragFrom;
    state.creatorDragFrom = null;
    if (!row || from === null || from === undefined) return;
    e.preventDefault();
    moveCreatorSong(from, Number(row.dataset.crRow));
  });
  creatorListEl.addEventListener("dragend", () => {
    state.creatorDragFrom = null;
    creatorListEl.querySelectorAll(".creator-drop-target, .creator-dragging").forEach(r => r.classList.remove("creator-drop-target", "creator-dragging"));
  });
  wireCreatorTouchDrag(creatorListEl);

  $("#btn-creator-copy-link").addEventListener("click", () => {
    if (!state.creatorSelected.length) return toast("Add tracks first.", "error");
    copyTextToClipboard(creatorShareLink(), "Link copied. Anyone who opens it sees this tracklist.");
  });

  $("#creator-selected-list").addEventListener("click", (e) => {
    const up = e.target.closest("[data-cr-up]");
    if (up) {
      const i = Number(up.dataset.crUp);
      pushCreatorUndo();
      state.creatorSelected = moveTrackInList(state.creatorSelected, i, i - 1);
      renderCreatorSelected();
      return;
    }
    const dn = e.target.closest("[data-cr-down]");
    if (dn) {
      const i = Number(dn.dataset.crDown);
      pushCreatorUndo();
      state.creatorSelected = moveTrackInList(state.creatorSelected, i, i + 1);
      renderCreatorSelected();
      return;
    }
    const rm = e.target.closest("[data-cr-rm]");
    if (rm) {
      pushCreatorUndo();
      state.creatorSelected.splice(Number(rm.dataset.crRm), 1);
      renderCreatorSelected();
    }
  });

  $("#btn-creator-save").addEventListener("click", saveCreatorPlaylist);
  $("#btn-creator-copy").addEventListener("click", () => {
    if (!state.creatorSelected.length) return toast("Add tracks first.", "error");
    copyTextToClipboard(exportAsText($("#cr-name").value || "New Playlist", state.creatorSelected), "Tracklist copied");
  });
  $("#btn-creator-export-csv").addEventListener("click", () => {
    if (!state.creatorSelected.length) return toast("Add tracks first.", "error");
    triggerDownload(slugifyFilename($("#cr-name").value || "playlist", "csv"), exportAsCsv(state.creatorSelected), "text/csv;charset=utf-8");
  });
  $("#btn-creator-export-json").addEventListener("click", () => {
    if (!state.creatorSelected.length) return toast("Add tracks first.", "error");
    const payload = createBackupPayload({ name: $("#cr-name").value || "New Playlist", description: $("#cr-description").value }, state.creatorSelected);
    triggerDownload(slugifyFilename($("#cr-name").value || "playlist", "json"), JSON.stringify(payload, null, 2), "application/json");
  });

  // Organizer events
  $("#org-playlist-select").addEventListener("change", (e) => loadOrganizerTracks(e.target.value));
  wireCompareEvents();
  $("#btn-org-backup").addEventListener("click", () => backupPlaylistById(state.orgPlaylistId));
  $("#org-track-filter").addEventListener("input", renderOrganizerTracksList);

  $("#org-category-toggles").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-org-cat]");
    if (!btn || !state.orgPlaylistId) return;
    const cat = btn.dataset.orgCat;
    const meta = store.getPlaylistMeta(state.orgPlaylistId);
    const set = new Set(meta.categories || []);
    if (set.has(cat)) set.delete(cat);
    else set.add(cat);
    store.upsertPlaylistMeta(state.orgPlaylistId, { categories: [...set] });
    renderOrganizerWorkspace();
    renderLibrary();
  });

  $("#btn-org-save-details").addEventListener("click", async () => {
    if (!state.client || !state.orgPlaylistId) return;
    try {
      setProgress(35);
      const updated = await state.client.updatePlaylistDetails(state.orgPlaylistId, {
        name: $("#org-name").value,
        description: $("#org-desc").value,
        isPublic: $("#org-visibility").value === "true"
      });
      store.upsertPlaylistMeta(state.orgPlaylistId, { modifiedAt: new Date().toISOString() });
      store.logActivity(`Updated details for "${updated.name}"`, updated.public ? "Public" : "Private");
      await loadPlaylists();
      setProgress(100);
      renderAll();
      toast(`Saved details for "${updated.name}".`, "success");
    } catch (err) {
      setProgress(100);
      toast(err.message, "error");
    }
  });

  $("#btn-org-preview-sort").addEventListener("click", () => {
    const field = $("#org-sort-field").value;
    const dir = $("#org-sort-dir").value;
    state.orgTracks = sortTracks(state.orgTracks, field, dir);
    state.orgHasPendingOrder = true;
    renderOrganizerWorkspace();
    toast(`Previewing sort by ${field} (${dir}). Click Apply Order to save.`, "info");
  });

  $("#btn-org-reset-order").addEventListener("click", () => {
    state.orgTracks = state.orgOriginalTracks.map(t => ({ ...t }));
    state.orgHasPendingOrder = false;
    renderOrganizerWorkspace();
  });

  $("#btn-org-apply-order").addEventListener("click", async () => {
    const ok = await askConfirm({
      title: "Apply New Track Order?",
      bodyHtml: `This will update the track order of <strong>${esc($("#org-name").value)}</strong> (${state.orgTracks.length} tracks). All tracks and duplicates are preserved.`,
      confirmLabel: "Apply Order",
      danger: false
    });
    if (ok) {
      await applyOrganizerTrackSequence(state.orgTracks, `Reordered "${$("#org-name").value}"`);
    }
  });

  $("#org-health-alerts").addEventListener("click", async (e) => {
    if (e.target.id === "btn-toggle-dup-panel") {
      const p = $("#org-dup-panel");
      p.hidden = !p.hidden;
      return;
    }
    if (e.target.id === "btn-remove-unavailable") {
      const unavail = detectUnavailableTracks(state.orgTracks);
      const ok = await askConfirm({
        title: "Remove Unavailable Tracks?",
        bodyHtml: `Remove <strong>${unavail.length}</strong> unavailable ${unavail.length === 1 ? "track" : "tracks"} from this playlist? You can download a JSON backup first.`,
        confirmLabel: "Remove Unavailable",
        danger: true
      });
      if (ok) {
        const next = removeTrackIndices(state.orgTracks, unavail.map(u => u.index));
        await applyOrganizerTrackSequence(next, `Removed ${unavail.length} unavailable tracks`);
      }
    }
  });

  $("#org-dup-list").addEventListener("change", (e) => {
    const cb = e.target.closest("[data-dup-idx]");
    if (!cb) return;
    const idx = Number(cb.dataset.dupIdx);
    if (cb.checked) state.orgSelectedDupIndices.add(idx);
    else state.orgSelectedDupIndices.delete(idx);
  });

  $("#btn-dup-select-extras").addEventListener("click", () => {
    const dupInfo = detectDuplicates(state.orgTracks);
    state.orgSelectedDupIndices = new Set();
    for (const g of dupInfo.groups) {
      for (let i = 1; i < g.occurrences.length; i++) {
        state.orgSelectedDupIndices.add(g.occurrences[i].index);
      }
    }
    renderDuplicateReviewPanel(dupInfo);
  });

  $("#btn-dup-remove-selected").addEventListener("click", async () => {
    if (state.orgSelectedDupIndices.size === 0) {
      toast("Check at least one duplicate occurrence to remove.", "error");
      return;
    }
    const count = state.orgSelectedDupIndices.size;
    const ok = await askConfirm({
      title: "Remove Selected Duplicate Copies?",
      bodyHtml: `Remove <strong>${count}</strong> selected duplicate ${count === 1 ? "copy" : "copies"}? Unchecked copies will be kept intact.`,
      confirmLabel: `Remove ${count} Selected`,
      danger: true
    });
    if (ok) {
      const next = removeTrackIndices(state.orgTracks, [...state.orgSelectedDupIndices]);
      await applyOrganizerTrackSequence(next, `Removed ${count} reviewed duplicate copies`);
    }
  });

  $("#org-tracks-list").addEventListener("click", async (e) => {
    const up = e.target.closest("[data-org-up]");
    if (up) {
      const i = Number(up.dataset.orgUp);
      state.orgTracks = moveTrackInList(state.orgTracks, i, i - 1);
      state.orgHasPendingOrder = true;
      renderOrganizerWorkspace();
      return;
    }
    const dn = e.target.closest("[data-org-down]");
    if (dn) {
      const i = Number(dn.dataset.orgDown);
      state.orgTracks = moveTrackInList(state.orgTracks, i, i + 1);
      state.orgHasPendingOrder = true;
      renderOrganizerWorkspace();
      return;
    }
    const rm = e.target.closest("[data-org-rm]");
    if (rm) {
      const i = Number(rm.dataset.orgRm);
      const tr = state.orgTracks[i];
      const ok = await askConfirm({
        title: "Remove Track?",
        bodyHtml: `Remove <strong>${esc(trackDisplayTitle(tr))}</strong> (position #${i + 1}) from this playlist?`,
        confirmLabel: "Remove Track",
        danger: true
      });
      if (ok) {
        const next = removeTrackIndices(state.orgTracks, [i]);
        await applyOrganizerTrackSequence(next, `Removed "${tr.name}"`);
      }
    }
  });

  $("#org-tracks-list").addEventListener("change", async (e) => {
    const sel = e.target.closest("[data-org-copy-to]");
    if (!sel || !sel.value) return;
    const idx = Number(sel.dataset.orgCopyTo);
    const targetId = sel.value;
    const tr = state.orgTracks[idx];
    sel.value = "";
    if (!tr?.uri || !state.client) return;
    try {
      await state.client.addTracksToPlaylist(targetId, [tr.uri]);
      const targetPl = state.playlists.find(p => p.id === targetId);
      store.logActivity(`Copied "${tr.name}" to "${targetPl?.name || "playlist"}"`, "Confirmed on Spotify");
      await loadPlaylists();
      renderDashboard();
      renderLibrary();
      toast(`Copied "${tr.name}" to "${targetPl?.name}".`, "success");
    } catch (err) {
      toast(err.message, "error");
    }
  });

  // Move one selected occurrence to another playlist. The destination is
  // updated and checked first, and only then is that one occurrence removed
  // from the source, so other duplicate copies stay where they are.
  $("#org-tracks-list").addEventListener("change", async (e) => {
    const sel = e.target.closest("[data-org-move-to]");
    if (!sel || !sel.value) return;
    const idx = Number(sel.dataset.orgMoveTo);
    const targetId = sel.value;
    const tr = state.orgTracks[idx];
    const sourceId = state.orgPlaylistId;
    sel.value = "";
    if (!tr?.uri || !state.client || !sourceId) return;
    if (state.orgHasPendingOrder) {
      toast("Apply or reset the new track order before moving a song.", "error");
      return;
    }
    const targetPl = state.playlists.find(p => p.id === targetId);
    const sourcePl = state.playlists.find(p => p.id === sourceId);
    const targetName = targetPl?.name || "the other playlist";
    const sourceName = sourcePl?.name || "this playlist";
    const ok = await askConfirm({
      title: "Move Track?",
      bodyHtml: `Move <strong>${esc(trackDisplayTitle(tr))}</strong> (position #${idx + 1}) from <strong>${esc(sourceName)}</strong> to <strong>${esc(targetName)}</strong>? It will be added to ${esc(targetName)} first and removed from ${esc(sourceName)} only after Spotify confirms the addition. Other copies of this song stay in place.`,
      confirmLabel: "Move Track",
      danger: true
    });
    if (!ok) return;

    const sourceBefore = state.orgTracks.map(t => t.uri);
    let added = false;
    try {
      setProgress(20);
      const targetBefore = await state.client.getPlaylistTracks(targetId);
      const beforeCount = targetBefore.filter(t => t.uri === tr.uri).length;
      const addRes = await state.client.addTracksToPlaylist(targetId, [tr.uri]);
      if (!addRes?.snapshot_id) throw new Error("Spotify did not confirm adding the song to the other playlist.");
      const targetAfter = await state.client.getPlaylistTracks(targetId);
      if (targetAfter.filter(t => t.uri === tr.uri).length !== beforeCount + 1) {
        throw new Error(`Could not confirm that "${tr.name}" was added to "${targetName}". Nothing was removed from "${sourceName}".`);
      }
      added = true;

      setProgress(60);
      const sourceNow = (await state.client.getPlaylistTracks(sourceId)).map(t => t.uri);
      if (sourceNow.length !== sourceBefore.length || sourceNow.some((u, i) => u !== sourceBefore[i])) {
        throw new Error(`"${sourceName}" changed while the move was running so "${tr.name}" was left in it.`);
      }
      const nextUris = sourceBefore.filter((_, i) => i !== idx);
      const rep = await state.client.replacePlaylistTracks(sourceId, nextUris);
      if (!rep?.snapshot_id) throw new Error("Spotify did not confirm removing the song from the original playlist.");
      const sourceAfter = (await state.client.getPlaylistTracks(sourceId)).map(t => t.uri);
      if (sourceAfter.length !== nextUris.length || sourceAfter.some((u, i) => u !== nextUris[i])) {
        throw new Error(`Could not confirm that "${tr.name}" was removed from "${sourceName}".`);
      }
      store.upsertPlaylistMeta(sourceId, { lastSnapshotId: rep.snapshot_id, modifiedAt: new Date().toISOString() });
      store.logActivity(`Moved "${tr.name}" from "${sourceName}" to "${targetName}"`, "Confirmed on Spotify");
      await loadPlaylists();
      await loadOrganizerTracks(sourceId);
      setProgress(100);
      renderDashboard();
      renderLibrary();
      toast(`Moved "${tr.name}" to "${targetName}".`, "success");
    } catch (err) {
      setProgress(100);
      try { await loadPlaylists(); await loadOrganizerTracks(sourceId); renderDashboard(); renderLibrary(); } catch {}
      if (added) {
        toast(`"${tr.name}" was added to "${targetName}", but it could not be removed from "${sourceName}": ${err.message} Check both playlists before trying again.`, "error");
      } else {
        toast(`Move stopped. ${err.message}`, "error");
      }
    }
  });

  // Track Focus events
  $("#focus-jimin-filter").addEventListener("input", (e) => {
    state.focusJiminFilter = e.target.value;
    renderFocusJiminList();
  });
  $("#focus-jimin-hide-versions").addEventListener("change", (e) => {
    state.focusHideVersions = e.target.checked;
    renderFocusJiminList();
  });
  $("#focus-jimin-list").addEventListener("click", (e) => {
    const list = getFocusJiminFiltered();
    const fBtn = e.target.closest("[data-fj-focus]");
    if (fBtn) {
      const t = list[Number(fBtn.dataset.fjFocus)];
      if (t) {
        resetFocusCustomOrder();
        const existing = state.focusItems.find(fi => fi.track.uri && fi.track.uri === t.uri);
        if (existing) existing.copies += 1;
        else state.focusItems.push({ track: { ...t }, copies: 5 });
        renderFocusWorkspace();
      }
      return;
    }
    const sBtn = e.target.closest("[data-fj-support]");
    if (sBtn) {
      const t = list[Number(sBtn.dataset.fjSupport)];
      if (t) {
        pushFocusSupportUndo();
        resetFocusCustomOrder();
        state.focusSupporting.push({ ...t });
        rememberAddedSongs([t]);
        renderFocusWorkspace();
      }
    }
  });

  $("#btn-focus-search").addEventListener("click", runFocusSearch);
  $("#focus-search-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); runFocusSearch(); }
  });

  $("#btn-focus-add-manual-support").addEventListener("click", () => {
    const title = ($("#focus-manual-title").value || "").trim();
    const artist = ($("#focus-manual-artist").value || "").trim() || "Unknown Artist";
    if (!title) return toast("Enter a song title first.", "error");
    pushFocusSupportUndo();
    resetFocusCustomOrder();
    state.focusSupporting.push({
      id: null, uri: null, name: title, artists: [artist], artist,
      album: "", duration_ms: 195000, is_playable: true
    });
    rememberAddedSongs([state.focusSupporting[state.focusSupporting.length - 1]]);
    $("#focus-manual-title").value = "";
    renderFocusWorkspace();
  });

  $("#focus-search-results").addEventListener("click", (e) => {
    const sBtn = e.target.closest("[data-fs-support]");
    if (sBtn) {
      const t = state.focusSearchResults[Number(sBtn.dataset.fsSupport)];
      if (t) {
        pushFocusSupportUndo();
        resetFocusCustomOrder();
        state.focusSupporting.push({ ...t });
        rememberAddedSongs([t]);
        renderFocusWorkspace();
      }
    }
  });

  $("#focus-items-list").addEventListener("click", (e) => {
    const dec = e.target.closest("[data-focus-dec]");
    if (dec) {
      const item = state.focusItems[Number(dec.dataset.focusDec)];
      if (item) { item.copies = Math.max(1, item.copies - 1); resetFocusCustomOrder(); renderFocusWorkspace(); }
      return;
    }
    const inc = e.target.closest("[data-focus-inc]");
    if (inc) {
      const item = state.focusItems[Number(inc.dataset.focusInc)];
      if (item) { item.copies = Math.min(200, item.copies + 1); resetFocusCustomOrder(); renderFocusWorkspace(); }
      return;
    }
    const rm = e.target.closest("[data-focus-rm]");
    if (rm) {
      state.focusItems.splice(Number(rm.dataset.focusRm), 1);
      resetFocusCustomOrder();
      renderFocusWorkspace();
    }
  });

  $("#focus-items-list").addEventListener("change", (e) => {
    const inp = e.target.closest("[data-focus-copies]");
    if (!inp) return;
    const item = state.focusItems[Number(inp.dataset.focusCopies)];
    if (item) {
      item.copies = Math.max(1, Math.min(200, Math.floor(Number(inp.value || 1))));
      resetFocusCustomOrder();
      renderFocusWorkspace();
    }
  });

  $("#focus-support-list").addEventListener("click", (e) => {
    const rm = e.target.closest("[data-sup-rm]");
    if (rm) {
      pushFocusSupportUndo();
      state.focusSupporting.splice(Number(rm.dataset.supRm), 1);
      resetFocusCustomOrder();
      renderFocusWorkspace();
    }
  });

  $("#btn-focus-clear-support").addEventListener("click", () => {
    if (state.focusSupporting.length) pushFocusSupportUndo();
    state.focusSupporting = [];
    resetFocusCustomOrder();
    renderFocusWorkspace();
  });

  const onFocusSettingChange = () => { resetFocusCustomOrder(); renderFocusWorkspace(); };
  $("#focus-placement").addEventListener("change", onFocusSettingChange);
  $("#focus-spacing").addEventListener("change", onFocusSettingChange);
  $("#focus-cycle").addEventListener("change", onFocusSettingChange);

  // Preview reordering: up/down buttons, mouse drag and touch drag
  $("#focus-preview-list").addEventListener("click", (e) => {
    const up = e.target.closest("[data-fp-up]");
    if (up) {
      const i = Number(up.dataset.fpUp);
      moveFocusPreviewTrack(i, i - 1, { refocus: "up" });
      return;
    }
    const down = e.target.closest("[data-fp-down]");
    if (down) {
      const i = Number(down.dataset.fpDown);
      moveFocusPreviewTrack(i, i + 1, { refocus: "down" });
    }
  });
  wireFocusDrag($("#focus-preview-list"), "[data-fp-row]", "[data-fp-drag]",
    el => Number((el.dataset.fpDrag ?? el.dataset.fpRow)),
    (from, to) => moveFocusPreviewTrack(from, to));
  $("#btn-focus-reset-order").addEventListener("click", () => {
    resetFocusCustomOrder();
    renderFocusWorkspace();
    toast("Preview is back to the auto order.", "success");
  });

  // Setup lists (Focus Songs and Supporting Songs) reordering
  for (const [sel, kind] of [["#focus-items-list", "focus"], ["#focus-support-list", "support"]]) {
    const listEl = $(sel);
    listEl.addEventListener("click", (e) => {
      const up = e.target.closest("[data-fl-up]");
      if (up) {
        const i = Number(up.dataset.flUp);
        moveFocusSetupItem(kind, i, i - 1);
        return;
      }
      const down = e.target.closest("[data-fl-down]");
      if (down) {
        const i = Number(down.dataset.flDown);
        moveFocusSetupItem(kind, i, i + 1);
      }
    });
    wireFocusDrag(listEl, "[data-fl-row]", "[data-fl-drag]",
      el => Number((el.dataset.flDrag ?? el.dataset.flRow)),
      (from, to) => moveFocusSetupItem(kind, from, to));
  }

  $("#btn-focus-send-creator").addEventListener("click", sendFocusToCreator);
  $("#focus-target-mode").addEventListener("change", () => {
    const existing = $("#focus-target-mode").value === "existing";
    $("#focus-existing-wrap").hidden = !existing;
    $("#focus-privacy-wrap").hidden = existing;
  });

  $("#btn-focus-save-spotify").addEventListener("click", saveFocusPlaylist);
  $("#btn-focus-copy-text").addEventListener("click", () => {
    if (!state.focusPreview?.tracks.length) return toast("Add a focus song first.", "error");
    copyTextToClipboard(exportAsText($("#focus-pl-name").value || "Track Focus Playlist", state.focusPreview.tracks), "Track Focus list copied");
  });
  $("#btn-focus-copy-uris").addEventListener("click", () => {
    if (!state.focusPreview?.tracks.length) return toast("Add a focus song first.", "error");
    const uris = exportAsSpotifyUris(state.focusPreview.tracks);
    if (!uris) return toast("No Spotify URIs in manual tracks.", "error");
    copyTextToClipboard(uris, "Spotify URIs copied");
  });
  $("#btn-focus-download-csv").addEventListener("click", () => {
    if (!state.focusPreview?.tracks.length) return toast("Add a focus song first.", "error");
    triggerDownload(slugifyFilename($("#focus-pl-name").value || "track-focus", "csv"), exportAsCsv(state.focusPreview.tracks), "text/csv;charset=utf-8");
  });
  $("#btn-focus-download-json").addEventListener("click", () => {
    if (!state.focusPreview?.tracks.length) return toast("Add a focus song first.", "error");
    const payload = createBackupPayload({ name: $("#focus-pl-name").value || "Track Focus Playlist", description: $("#focus-pl-desc").value }, state.focusPreview.tracks);
    triggerDownload(slugifyFilename($("#focus-pl-name").value || "track-focus", "json"), JSON.stringify(payload, null, 2), "application/json");
  });
}


/* ==================== AUTOSAVED DRAFTS, PERSONAL TEMPLATES, MILESTONE PICKS ==================== */

const DRAFT_DELAY_MS = 600;
const draftCtl = {
  creator: { timer: null, pending: null, ready: false, lastSig: null },
  focus: { timer: null, pending: null, ready: false, lastSig: null }
};
let focusBaselineSig = null;
let focusBaseline = null;

function creatorSnapshot() {
  const noteEl = $("#cr-creator-note");
  return {
    tracks: state.creatorSelected,
    name: $("#cr-name") ? $("#cr-name").value : "",
    description: $("#cr-description") ? $("#cr-description").value : "",
    note: noteEl ? noteEl.value : "",
    privacy: $("#cr-privacy") ? $("#cr-privacy").value : "false",
    category: $("#cr-category") ? $("#cr-category").value : "",
    imported: state.creatorImported
  };
}

function focusSnapshot() {
  return {
    items: state.focusItems,
    supporting: state.focusSupporting,
    placement: $("#focus-placement").value,
    spacing: $("#focus-spacing").value,
    cycle: $("#focus-cycle").value,
    name: $("#focus-pl-name").value,
    description: $("#focus-pl-desc").value,
    privacy: $("#focus-privacy").value,
    customOrder: state.focusCustomOrder
  };
}

function draftStatusEls(kind) {
  return kind === "creator"
    ? { status: $("#creator-draft-status"), discard: $("#btn-creator-discard-saved") }
    : { status: $("#focus-draft-status"), discard: $("#btn-focus-discard-saved") };
}

function setDraftStatus(kind, text, tone = "") {
  const { status, discard } = draftStatusEls(kind);
  if (!status) return;
  status.textContent = text;
  status.classList.toggle("is-saved", tone === "saved");
  status.classList.toggle("is-error", tone === "error");
  if (discard) discard.hidden = tone !== "saved";
}

function snapshotFor(kind) {
  return kind === "creator" ? creatorSnapshot() : focusSnapshot();
}

/** True when the workspace is back at its starting point, so there's nothing worth keeping. */
function draftIsBlank(kind, snap) {
  if (kind === "creator") return !creatorDraftHasWork(snap);
  return focusBaselineSig !== null && draftSignature("focus", snap) === focusBaselineSig;
}

function writeDraftNow(kind) {
  const ctl = draftCtl[kind];
  if (ctl.timer) { clearTimeout(ctl.timer); ctl.timer = null; }
  if (!ctl.ready || ctl.pending) return;
  const snap = snapshotFor(kind);
  const sig = draftSignature(kind, snap);
  if (sig === ctl.lastSig) return;
  ctl.lastSig = sig;
  if (draftIsBlank(kind, snap)) {
    clearDraft(kind, undefined);
    setDraftStatus(kind, "");
    return;
  }
  const now = Date.now();
  if (saveDraft(kind, snap, undefined, now)) setDraftStatus(kind, "Draft saved at " + draftTimeLabel(now), "saved");
  else setDraftStatus(kind, "Draft couldn't be saved on this device", "error");
}

function scheduleDraftSave(kind) {
  const ctl = draftCtl[kind];
  if (!ctl.ready || ctl.pending) return;
  if (ctl.timer) clearTimeout(ctl.timer);
  ctl.timer = setTimeout(() => { ctl.timer = null; writeDraftNow(kind); }, DRAFT_DELAY_MS);
}

function draftBannerEls(kind) {
  return kind === "creator"
    ? { banner: $("#creator-draft-banner"), text: $("#creator-draft-banner-text") }
    : { banner: $("#focus-draft-banner"), text: $("#focus-draft-banner-text") };
}

function draftSummary(kind, data) {
  if (kind === "creator") {
    const n = data.tracks.length;
    const name = data.name.trim();
    return (name ? '"' + name + '"' : "Your playlist") + " with " + n + (n === 1 ? " song" : " songs");
  }
  const n = data.items.length;
  return n + " focus song" + (n === 1 ? "" : "s") + " and " + data.supporting.length + " supporting song" + (data.supporting.length === 1 ? "" : "s");
}

function draftDateLabel(savedAt) {
  if (!savedAt) return "";
  const d = new Date(savedAt);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  const day = (x) => x.toLocaleDateString("en-US", { timeZone: "Asia/Seoul", year: "numeric", month: "numeric", day: "numeric" });
  const sameKstDay = day(d) === day(today);
  return (sameKstDay ? "today" : "on " + d.toLocaleDateString("en-US", { timeZone: "Asia/Seoul", month: "long", day: "numeric" })) + " at " + draftTimeLabel(savedAt);
}

/** On load, offer a saved draft instead of replacing what's on screen. */
function offerDrafts() {
  for (const kind of ["creator", "focus"]) {
    const ctl = draftCtl[kind];
    const stored = loadDraft(kind);
    const { banner, text } = draftBannerEls(kind);
    if (stored && !draftIsBlank(kind, stored.data) && banner) {
      ctl.pending = stored;
      text.textContent = "You have a saved draft from " + draftDateLabel(stored.savedAt) + ": " + draftSummary(kind, stored.data) + ".";
      banner.hidden = false;
      setDraftStatus(kind, "");
    } else {
      if (stored) clearDraft(kind);
      ctl.ready = true;
      ctl.lastSig = draftSignature(kind, snapshotFor(kind));
    }
  }
}

function applyCreatorDraft(data) {
  state.creatorSelected = data.tracks.map(t => ({ ...t }));
  state.creatorUndo = [];
  creatorRedo.length = 0;
  state.creatorImported = data.imported ? { ...data.imported } : null;
  $("#cr-name").value = data.name;
  $("#cr-description").value = data.description;
  const noteEl = $("#cr-creator-note");
  if (noteEl) noteEl.value = data.note;
  if ($("#cr-privacy")) $("#cr-privacy").value = data.privacy;
  const cat = $("#cr-category");
  if (cat && [...cat.options].some(o => o.value === data.category)) cat.value = data.category;
  renderCreatorSelected();
}

function applyFocusDraft(data) {
  state.focusItems = data.items.map(it => ({ track: { ...it.track }, copies: it.copies }));
  state.focusSupporting = data.supporting.map(t => ({ ...t }));
  $("#focus-placement").value = data.placement;
  $("#focus-spacing").value = data.spacing;
  $("#focus-cycle").value = data.cycle;
  $("#focus-pl-name").value = data.name;
  $("#focus-pl-desc").value = data.description;
  $("#focus-privacy").value = data.privacy;
  state.focusCustomOrder = data.customOrder ? data.customOrder.map(t => ({ ...t })) : null;
  state.focusSkipSeed = !state.focusItems.length && !state.focusSupporting.length;
  renderFocusWorkspace();
}

function restoreDraft(kind) {
  const ctl = draftCtl[kind];
  if (!ctl.pending) return;
  const data = ctl.pending.data;
  ctl.pending = null;
  draftBannerEls(kind).banner.hidden = true;
  if (kind === "creator") applyCreatorDraft(data);
  else applyFocusDraft(data);
  ctl.ready = true;
  ctl.lastSig = draftSignature(kind, snapshotFor(kind));
  const stored = loadDraft(kind);
  setDraftStatus(kind, "Draft restored" + (stored && stored.savedAt ? " (saved " + draftDateLabel(stored.savedAt) + ")" : ""), "saved");
  toast("Draft restored.", "success");
}

function discardDraft(kind) {
  const ctl = draftCtl[kind];
  const wasPending = Boolean(ctl.pending);
  ctl.pending = null;
  draftBannerEls(kind).banner.hidden = true;
  clearDraft(kind);
  if (!wasPending) {
    // Discard from the status line: go back to a blank workspace.
    if (kind === "creator") {
      if (state.creatorSelected.length) pushCreatorUndo();
      state.creatorSelected = [];
      state.creatorImported = null;
      $("#cr-name").value = "";
      $("#cr-description").value = "";
      const noteEl = $("#cr-creator-note");
      if (noteEl) noteEl.value = "";
      renderCreatorSelected();
    } else if (focusBaseline) {
      applyFocusDraft(focusBaseline);
      state.focusSkipSeed = false;
      renderFocusWorkspace();
    }
  }
  ctl.ready = true;
  ctl.lastSig = null;
  writeDraftNow(kind);
  if (draftIsBlank(kind, snapshotFor(kind))) setDraftStatus(kind, "");
  toast(wasPending ? "Draft discarded." : "Draft discarded and cleared.", "info");
}

function flushDrafts() {
  writeDraftNow("creator");
  writeDraftNow("focus");
}

/* ---------- Personal templates ---------- */

const templateUndo = { creator: null, focus: null };

function renderUserTemplates(kind) {
  const wrap = kind === "creator" ? $("#creator-user-template-list") : $("#focus-user-template-list");
  if (!wrap) return;
  const list = listTemplates().filter(tp => tp.kind === kind);
  if (!list.length) {
    wrap.innerHTML = '<span class="user-templates-empty">None yet. Set up a playlist and save it here to reuse it.</span>';
    return;
  }
  wrap.innerHTML = list.map(tp => {
    const n = templateSongCount(tp);
    return '<span class="user-template">' +
      '<button class="creator-chip" type="button" data-user-template="' + esc(tp.id) + '" title="' + esc(tp.name + " (" + n + (n === 1 ? " song" : " songs") + ")") + '">' + esc(tp.name) + '</button>' +
      '<button class="user-template-del" type="button" data-user-template-del="' + esc(tp.id) + '" aria-label="Delete template ' + esc(tp.name) + '" title="Delete template">✕</button>' +
    '</span>';
  }).join("");
}

function renderAllUserTemplates() {
  renderUserTemplates("creator");
  renderUserTemplates("focus");
}

function showTemplateUndo(kind, message, entry) {
  templateUndo[kind] = entry;
  const el = $("#template-undo-" + kind);
  if (!el) return;
  el.innerHTML = esc(message) + ' <button class="btn-link" type="button" data-template-undo="' + kind + '">Undo</button>';
  el.hidden = false;
}

function hideTemplateUndo(kind) {
  templateUndo[kind] = null;
  const el = $("#template-undo-" + kind);
  if (el) el.hidden = true;
}

async function saveCurrentAsTemplate(kind) {
  const input = kind === "creator" ? $("#creator-template-name") : $("#focus-template-name");
  const snap = snapshotFor(kind);
  let name = cleanTemplateName(input.value);
  if (!name) name = cleanTemplateName(snap.name);
  if (!name) {
    toast("Type a name for the template first.", "error");
    input.focus();
    return;
  }
  if (kind === "creator" && !snap.tracks.length) return toast("Add some songs before saving a template.", "error");
  if (kind === "focus" && !snap.items.length) return toast("Add at least one focus song before saving a template.", "error");
  const existing = listTemplates().find(tp => tp.kind === kind && tp.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    const ok = await askConfirm({
      title: "Replace this template?",
      bodyHtml: "You already have a template called <strong>" + esc(existing.name) + "</strong>. Saving replaces it with the current setup. You can undo this.",
      confirmLabel: "Replace",
      danger: false
    });
    if (!ok) return;
  }
  const res = saveTemplate({ name, kind, data: snap });
  if (!res.ok) return toast(res.error, "error");
  input.value = "";
  renderUserTemplates(kind);
  if (res.replaced) showTemplateUndo(kind, 'Replaced template "' + res.template.name + '".', res.replaced);
  else hideTemplateUndo(kind);
  toast('Saved template "' + res.template.name + '".', "success");
}

async function loadUserTemplate(kind, id) {
  const tp = listTemplates().find(x => x.id === id && x.kind === kind);
  if (!tp) return;
  if (kind === "creator") {
    if (state.creatorSelected.length) {
      const ok = await askConfirm({
        title: "Use this template?",
        bodyHtml: "This replaces the " + state.creatorSelected.length + " song" + (state.creatorSelected.length === 1 ? "" : "s") +
          " in Your Playlist with <strong>" + esc(tp.name) + "</strong>. You can undo this.",
        confirmLabel: "Replace",
        danger: false
      });
      if (!ok) return;
    }
    pushCreatorUndo();
    const d = tp.data;
    state.creatorSelected = d.tracks.map(t => ({ ...t }));
    if (d.name) $("#cr-name").value = d.name;
    $("#cr-description").value = d.description;
    const noteEl = $("#cr-creator-note");
    if (noteEl) noteEl.value = d.note;
    renderCreatorSelected();
  } else {
    const d = tp.data;
    applyFocusDraft(d);
    state.focusSkipSeed = !state.focusItems.length && !state.focusSupporting.length;
    renderFocusWorkspace();
  }
  toast('Loaded template "' + tp.name + '".', "success");
}

async function removeUserTemplate(kind, id) {
  const tp = listTemplates().find(x => x.id === id);
  if (!tp) return;
  const ok = await askConfirm({
    title: "Delete this template?",
    bodyHtml: "Delete <strong>" + esc(tp.name) + "</strong> from your templates? Starter templates aren't affected. You can undo this.",
    confirmLabel: "Delete"
  });
  if (!ok) return;
  const entry = deleteTemplate(id);
  renderUserTemplates(kind);
  if (entry) showTemplateUndo(kind, 'Deleted template "' + entry.template.name + '".', entry);
}

function undoTemplateChange(kind) {
  const entry = templateUndo[kind];
  if (!entry) return;
  restoreTemplate(entry);
  hideTemplateUndo(kind);
  renderUserTemplates(kind);
  toast("Template change undone.", "info");
}

/* ---------- Milestone Picks ---------- */

let milestoneData = null;

function findJiminTrackByTitle(title) {
  const want = trackDisplayTitle({ name: title }).toLowerCase();
  const pools = [state.focusJiminTracks, state.creatorJiminTracks, jiminCatalogTracks()];
  for (const pool of pools) {
    const hit = (pool || []).find(t => trackDisplayTitle(t).toLowerCase() === want);
    if (hit) return hit;
  }
  return null;
}

function renderMilestonePicks() {
  const list = $("#milestone-picks-list");
  const sub = $("#milestone-picks-sub");
  if (!list) return;
  if (!milestoneData) {
    list.innerHTML = '<div class="empty-state">Milestone picks need the latest JIMERICA stream counts, which aren\'t available right now. Everything else in Track Focus still works.</div>';
    return;
  }
  const picks = milestonePicks(milestoneData.songs, { limit: 6 });
  if (sub && milestoneData.liveAsOf) {
    sub.textContent = "Jimin songs closest to their next Spotify stream milestone. Streams as of " + liveAsOfLabel(milestoneData.updated || milestoneData.liveAsOf) + ". Days are estimated from the latest daily gain.";
  }
  list.innerHTML = picks.map((p, idx) => {
    const pct = Math.round(p.progress * 100);
    const days = p.days == null ? "No daily gain yet" : "About " + p.days + (p.days === 1 ? " day" : " days") + " away";
    return '<div class="milestone-item" data-milestone-title="' + esc(p.title) + '">' +
      '<div class="milestone-item-head"><span class="milestone-title">' + esc(trackDisplayTitle({ name: p.title })) + '</span>' +
      '<span class="milestone-target">' + esc(milestoneLabel(p.target)) + '</span></div>' +
      '<div class="milestone-bar" role="img" aria-label="' + pct + '% of the way to ' + esc(milestoneLabel(p.target)) + '"><span style="width:' + pct + '%"></span></div>' +
      '<div class="milestone-meta">' + formatStreams(p.streams) + ' streams · ' + formatStreams(p.remaining) + ' to go · ' + days + '</div>' +
      '<div class="milestone-actions">' +
        '<button class="btn btn-primary btn-sm" type="button" data-ms-focus="' + idx + '">Focus this song</button>' +
        '<button class="btn btn-sm" type="button" data-ms-creator="' + idx + '">Add to Creator</button>' +
      '</div>' +
    '</div>';
  }).join("");
  list._picks = picks;
}

async function loadMilestonePicks() {
  milestoneData = await loadSiteData("../data.js");
  renderMilestonePicks();
}

function milestonePickAt(idx) {
  const list = $("#milestone-picks-list");
  return list && list._picks ? list._picks[idx] : null;
}

async function focusMilestoneSong(idx) {
  const pick = milestonePickAt(idx);
  if (!pick) return;
  const track = findJiminTrackByTitle(pick.title);
  if (!track) return toast("That song isn't in the Track Focus song list.", "error");
  const onlyThis = state.focusItems.length === 1 && trackDisplayTitle(state.focusItems[0].track) === trackDisplayTitle(track);
  if (!onlyThis) {
    const changed = focusBaselineSig !== null && draftSignature("focus", focusSnapshot()) !== focusBaselineSig;
    const hasOtherFocus = state.focusItems.some(fi => trackDisplayTitle(fi.track) !== trackDisplayTitle(track));
    if (changed && hasOtherFocus) {
      const ok = await askConfirm({
        title: "Switch the focus song?",
        bodyHtml: "This replaces your current focus song" + (state.focusItems.length === 1 ? "" : "s") + " with <strong>" + esc(trackDisplayTitle(track)) + "</strong>. Your supporting songs stay.",
        confirmLabel: "Switch",
        danger: false
      });
      if (!ok) return;
    }
    resetFocusCustomOrder();
    state.focusItems = [{ track: { ...track }, copies: 5 }];
    $("#focus-pl-name").value = trackDisplayTitle(track) + " Track Focus Playlist";
  }
  state.focusSkipSeed = false;
  switchView("focus");
  renderFocusWorkspace();
  const card = $("#focus-items-list");
  if (card && card.scrollIntoView) card.scrollIntoView({ behavior: "smooth", block: "center" });
  toast(trackDisplayTitle(track) + " is now the focus song.", "success");
}

function addMilestoneSongToCreator(idx) {
  const pick = milestonePickAt(idx);
  if (!pick) return;
  const track = findJiminTrackByTitle(pick.title);
  if (!track) return toast("That song isn't in the song list.", "error");
  addSongsToCreator([track], "Added " + trackDisplayTitle(track) + " to Playlist Creator.");
  switchView("creator");
}

function wireDraftTemplateMilestoneEvents() {
  $("#btn-creator-restore-draft").addEventListener("click", () => restoreDraft("creator"));
  $("#btn-creator-discard-draft").addEventListener("click", () => discardDraft("creator"));
  $("#btn-creator-discard-saved").addEventListener("click", () => discardDraft("creator"));
  $("#btn-focus-restore-draft").addEventListener("click", () => restoreDraft("focus"));
  $("#btn-focus-discard-draft").addEventListener("click", () => discardDraft("focus"));
  $("#btn-focus-discard-saved").addEventListener("click", () => discardDraft("focus"));

  for (const id of ["cr-name", "cr-description", "cr-creator-note", "cr-privacy", "cr-category"]) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => scheduleDraftSave("creator"));
      el.addEventListener("change", () => scheduleDraftSave("creator"));
    }
  }
  for (const id of ["focus-pl-name", "focus-pl-desc", "focus-privacy", "focus-placement", "focus-spacing", "focus-cycle"]) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => scheduleDraftSave("focus"));
      el.addEventListener("change", () => scheduleDraftSave("focus"));
    }
  }
  window.addEventListener("pagehide", flushDrafts);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushDrafts(); });

  $("#btn-creator-save-template").addEventListener("click", () => saveCurrentAsTemplate("creator"));
  $("#btn-focus-save-template").addEventListener("click", () => saveCurrentAsTemplate("focus"));
  for (const [id, kind] of [["creator-template-name", "creator"], ["focus-template-name", "focus"]]) {
    $("#" + id).addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); saveCurrentAsTemplate(kind); }
    });
  }
  for (const [id, kind] of [["creator-user-template-list", "creator"], ["focus-user-template-list", "focus"]]) {
    $("#" + id).addEventListener("click", (e) => {
      const del = e.target.closest("[data-user-template-del]");
      if (del) { removeUserTemplate(kind, del.dataset.userTemplateDel); return; }
      const btn = e.target.closest("[data-user-template]");
      if (btn) loadUserTemplate(kind, btn.dataset.userTemplate);
    });
  }
  for (const kind of ["creator", "focus"]) {
    $("#template-undo-" + kind).addEventListener("click", (e) => {
      if (e.target.closest("[data-template-undo]")) undoTemplateChange(kind);
    });
  }

  $("#milestone-picks-list").addEventListener("click", (e) => {
    const f = e.target.closest("[data-ms-focus]");
    if (f) { focusMilestoneSong(Number(f.dataset.msFocus)); return; }
    const c = e.target.closest("[data-ms-creator]");
    if (c) addMilestoneSongToCreator(Number(c.dataset.msCreator));
  });
}

function initDraftsTemplatesMilestones() {
  renderFocusWorkspace();
  focusBaseline = cleanFocusDraft(focusSnapshot());
  focusBaselineSig = draftSignature("focus", focusBaseline);
  offerDrafts();
  renderAllUserTemplates();
  wireDraftTemplateMilestoneEvents();
  loadMilestonePicks();
}


/* ==================== BATCH 2: PASTE A LIST, MULTI-SELECT, FAVORITES, ERA AND MOOD PACKS ==================== */

function pruneSelection(sel, n) {
  for (const i of [...sel]) if (i >= n) sel.delete(i);
}

function bulkBarHtml(kind, count, total) {
  return '<span class="bulk-count">' + count + ' selected</span>' +
    '<button class="btn btn-sm" type="button" data-bulk="all" data-bulk-kind="' + kind + '"' + (count === total ? " disabled" : "") + '>Select all</button>' +
    '<button class="btn btn-sm" type="button" data-bulk="clear" data-bulk-kind="' + kind + '">Clear</button>' +
    '<button class="btn btn-sm" type="button" data-bulk="up" data-bulk-kind="' + kind + '" aria-label="Move selected up">Move up</button>' +
    '<button class="btn btn-sm" type="button" data-bulk="down" data-bulk-kind="' + kind + '" aria-label="Move selected down">Move down</button>' +
    '<button class="btn btn-sm" type="button" data-bulk="remove" data-bulk-kind="' + kind + '">Remove selected</button>' +
    (kind === "creator"
      ? '<button class="btn btn-sm" type="button" data-bulk="lock" data-bulk-kind="creator">Lock selected</button>' +
        '<button class="btn btn-sm" type="button" data-bulk="unlock" data-bulk-kind="creator">Unlock selected</button>'
      : "");
}

function renderCreatorBulkBar() {
  const bar = $("#creator-bulk-bar");
  if (!bar) return;
  pruneSelection(creatorSelection, state.creatorSelected.length);
  bar.hidden = creatorSelection.size === 0;
  if (!bar.hidden) bar.innerHTML = bulkBarHtml("creator", creatorSelection.size, state.creatorSelected.length);
}

function renderFocusBulkBar() {
  const undoBtn = $("#btn-focus-support-undo");
  if (undoBtn) undoBtn.disabled = !focusSupportUndo.length;
  const redoBtn = $("#btn-focus-support-redo");
  if (redoBtn) redoBtn.disabled = !focusSupportRedo.length;
  const bar = $("#focus-bulk-bar");
  if (!bar) return;
  pruneSelection(focusSupportSelection, state.focusSupporting.length);
  bar.hidden = focusSupportSelection.size === 0;
  if (!bar.hidden) bar.innerHTML = bulkBarHtml("focus", focusSupportSelection.size, state.focusSupporting.length);
}

/* Focus supporting songs have no undo stack, so keep a few snapshots for bulk changes and packs. */
const focusSupportUndo = [];
const focusSupportRedo = [];
function pushFocusSupportUndo() {
  focusSupportUndo.push(state.focusSupporting.map(t => ({ ...t })));
  if (focusSupportUndo.length > 20) focusSupportUndo.shift();
  focusSupportRedo.length = 0;
}
function undoFocusSupport() {
  if (!focusSupportUndo.length) return;
  focusSupportRedo.push(state.focusSupporting.map(t => ({ ...t })));
  state.focusSupporting = focusSupportUndo.pop();
  focusSupportSelection.clear();
  resetFocusCustomOrder();
  renderFocusWorkspace();
  toast("Undid the last change to supporting songs.", "info");
}

function runBulkAction(kind, action) {
  const isCreator = kind === "creator";
  const sel = isCreator ? creatorSelection : focusSupportSelection;
  const list = isCreator ? state.creatorSelected : state.focusSupporting;
  if (action === "all") {
    for (let i = 0; i < list.length; i++) sel.add(i);
  } else if (action === "clear") {
    sel.clear();
  } else if (action === "up" || action === "down") {
    if (!sel.size) return;
    const res = action === "up" ? moveSelectedUp(list, sel) : moveSelectedDown(list, sel);
    const changed = res.list.some((t, i) => t !== list[i]);
    if (changed) {
      if (isCreator) pushCreatorUndo();
      else { pushFocusSupportUndo(); resetFocusCustomOrder(); }
    }
    if (isCreator) state.creatorSelected = res.list;
    else state.focusSupporting = res.list;
    sel.clear();
    for (const i of res.selected) sel.add(i);
  } else if ((action === "lock" || action === "unlock") && isCreator) {
    if (!sel.size) return;
    const want = action === "lock";
    const targets = [...sel].filter(i => list[i] && isLocked(list[i]) !== want);
    if (targets.length) {
      pushCreatorUndo();
      state.creatorSelected = setLockedAt(list, targets, want);
    }
    toast((want ? "Locked " : "Unlocked ") + sel.size + " selected song" + (sel.size === 1 ? "" : "s") + ".", "info");
  } else if (action === "remove") {
    if (!sel.size) return;
    const n = sel.size;
    if (isCreator) pushCreatorUndo();
    else { pushFocusSupportUndo(); resetFocusCustomOrder(); }
    const next = removeSelected(list, sel);
    if (isCreator) state.creatorSelected = next;
    else state.focusSupporting = next;
    sel.clear();
    toast("Removed " + n + " song" + (n === 1 ? "" : "s") + ". Use Undo to bring " + (n === 1 ? "it" : "them") + " back.", "info");
  }
  if (isCreator) renderCreatorSelected();
  else renderFocusWorkspace();
}

/* ---------- Favorites ---------- */

let favoriteSongs = [];

function favButtonHtml(t, list, idx) {
  const on = isFavorite(t, favoriteSongs);
  return '<button class="fav-btn" type="button" data-fav-list="' + list + '" data-fav-idx="' + idx + '" aria-pressed="' + on + '" title="' + (on ? "Remove from favorites" : "Add to favorite supporting songs") + '" aria-label="' + (on ? "Remove " : "Add ") + esc(trackDisplayTitle(t)) + (on ? " from" : " to") + ' favorite supporting songs">' + (on ? "★" : "☆") + '</button>';
}

function favoritesListHtml(kind) {
  if (!favoriteSongs.length) return '<div class="empty-state">No favorites yet.</div>';
  return favoriteSongs.map((t, idx) =>
    '<div class="track-row' + (doNotUseReason(t, doNotUseList) ? " is-dnu" : "") + '">' +
      '<div class="track-info">' +
        '<div class="track-title">' + esc(trackDisplayTitle(t)) + doNotUseFlagHtml(t) + '</div>' +
        '<div class="track-sub">' + esc(t.artist) + '</div>' +
      '</div>' +
      '<div class="track-right">' +
        '<button class="btn btn-sm" type="button" data-fav-add="' + idx + '" data-fav-kind="' + kind + '">' + (kind === "focus" ? "+ Support" : "+ Add") + '</button>' +
        '<button class="fav-btn" type="button" data-fav-remove="' + idx + '" aria-pressed="true" title="Remove from favorites" aria-label="Remove ' + esc(trackDisplayTitle(t)) + ' from favorite supporting songs">★</button>' +
      '</div>' +
    '</div>'
  ).join("");
}

function renderFavorites() {
  for (const kind of ["creator", "focus"]) {
    const list = $("#" + kind + "-favorites-list");
    const count = $("#" + kind + "-favorites-count");
    if (list) list.innerHTML = favoritesListHtml(kind);
    if (count) count.textContent = String(favoriteSongs.length);
    const all = $("#btn-" + kind + "-add-all-favorites");
    if (all) all.disabled = !favoriteSongs.length;
  }
}

function refreshFavoriteButtons() {
  $$("[data-fav-list]").forEach(btn => {
    const t = favoriteTrackFromButton(btn);
    if (!t) return;
    const on = isFavorite(t, favoriteSongs);
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "★" : "☆";
  });
}

function favoriteTrackFromButton(btn) {
  const idx = Number(btn.dataset.favIdx);
  const list = btn.dataset.favList;
  if (list === "creator-results") return state.creatorResults[idx];
  if (list === "focus-results") return state.focusSearchResults[idx];
  if (list === "focus-support") return state.focusSupporting[idx];
  return null;
}

function toggleFavoriteSong(t) {
  if (!t) return;
  const res = toggleFavorite(t);
  favoriteSongs = res.favorites;
  if (res.full) return toast("You have 100 favorite supporting songs. Remove one to add another.", "error");
  renderFavorites();
  refreshFavoriteButtons();
  toast((res.added ? "Added " : "Removed ") + trackDisplayTitle(t) + (res.added ? " to" : " from") + " favorite supporting songs.", "success");
}

function addFavoritesTo(kind, songs, { skipDoNotUse = false } = {}) {
  if (!songs.length) return toast("No favorite supporting songs yet.", "error");
  let note = "";
  if (skipDoNotUse) {
    const split = splitDoNotUse(songs, doNotUseList);
    note = skippedNote(split.skipped.length);
    songs = split.kept;
    if (!songs.length) return toast("Every favorite song is on your Do-not-use list so nothing was added.", "info");
  }
  if (kind === "creator") {
    addSongsToCreator(songs, "Added " + songs.length + " favorite song" + (songs.length === 1 ? "" : "s") + " to your playlist." + (note ? " " + note : ""));
  } else {
    rememberAddedSongs(songs);
    pushFocusSupportUndo();
    resetFocusCustomOrder();
    for (const t of songs) state.focusSupporting.push({ ...t });
    renderFocusWorkspace();
    toast("Added " + songs.length + " favorite song" + (songs.length === 1 ? "" : "s") + " as supporting songs." + (note ? " " + note : ""), "success");
  }
}

/* ---------- Era and mood packs ---------- */

function packCatalog() {
  const base = jiminCatalogTracks();
  const loaded = new Map();
  for (const t of [...(state.creatorJiminTracks || []), ...(state.focusJiminTracks || [])]) loaded.set(t.id, t);
  const demo = state.mode === "demo" ? new Map(DEMO_CATALOG.map(t => [t.id, t])) : null;
  const demoByTitle = new Map(DEMO_CATALOG.map(t => [trackDisplayTitle(t), t]));
  return base.map(t => {
    const d = loaded.get(t.id);
    const merged = d ? { ...d, name: t.name } : { ...t };
    // Demo Mode: fill album and length from the sample catalog when Spotify details aren't loaded.
    const dm = demo && (demo.get(t.id) || demoByTitle.get(t.name));
    if (dm) {
      if (!Number(merged.duration_ms) && Number(dm.duration_ms) > 0) merged.duration_ms = dm.duration_ms;
      if (!merged.album && dm.album) merged.album = dm.album;
    }
    return merged;
  });
}

function renderPackButtons() {
  const cat = packCatalog();
  for (const [id, kind] of [["#creator-pack-buttons", "creator"], ["#focus-pack-buttons", "focus"]]) {
    const wrap = $(id);
    if (!wrap) continue;
    wrap.innerHTML = QUICK_PACKS.map(pk => {
      const n = packTracks(pk, cat).length;
      const where = kind === "focus" ? " as focus songs" : "";
      return '<button class="creator-chip pack-chip" type="button" data-pack="' + pk.id + '" data-pack-kind="' + kind + '" title="Add ' + esc(pk.name) + ' (' + n + ' songs)' + where + '">' + esc(pk.name) + '<span class="pack-count">' + n + '</span></button>';
    }).join("");
  }
}

function applyPack(kind, id) {
  const pk = QUICK_PACKS.find(p => p.id === id);
  if (!pk) return;
  const packSongs = packTracks(pk, packCatalog());
  if (!packSongs.length) return toast("That pack isn't available right now.", "error");
  const dnuSplit = splitDoNotUse(packSongs, doNotUseList);
  const songs = dnuSplit.kept;
  const dnuNote = skippedNote(dnuSplit.skipped.length);
  if (!songs.length) return toast("Every song in " + pk.name + " is on your Do-not-use list so nothing was added.", "info");
  if (kind === "creator") {
    const res = addMissingSongs(state.creatorSelected, songs);
    if (!res.added) return toast("All " + pk.name + " songs are already in your playlist." + (dnuNote ? " " + dnuNote : ""), "info");
    rememberAddedSongs(songs);
    pushCreatorUndo();
    state.creatorSelected = res.list;
    renderCreatorSelected();
    toast("Added " + res.added + " song" + (res.added === 1 ? "" : "s") + " from " + pk.name + (res.skipped ? " (" + res.skipped + " already there)" : "") + ". Undo available." + (dnuNote ? " " + dnuNote : ""), "success");
    return;
  }
  // Track Focus: pack songs become focus songs with the default 5 copies, skipping ones already picked.
  const have = new Set(state.focusItems.map(fi => fi.track.uri || fi.track.id));
  const fresh = songs.filter(t => !have.has(t.uri || t.id));
  if (!fresh.length) return toast("All " + pk.name + " songs are already focus songs." + (dnuNote ? " " + dnuNote : ""), "info");
  rememberAddedSongs(fresh);
  resetFocusCustomOrder();
  for (const t of fresh) state.focusItems.push({ track: { ...t }, copies: 5 });
  state.focusSkipSeed = false;
  renderFocusWorkspace();
  toast("Added " + fresh.length + " " + pk.name + " song" + (fresh.length === 1 ? "" : "s") + " as focus songs." + (dnuNote ? " " + dnuNote : ""), "success");
}

/* ---------- Paste a list ---------- */

const pasteState = { target: "creator", rows: [] };

function openPasteModal(target) {
  pasteState.target = target === "focus" ? "focus" : "creator";
  pasteState.rows = [];
  $("#modal-paste-title").textContent = pasteState.target === "focus" ? "Paste a list of supporting songs" : "Paste a list";
  $("#paste-preview").hidden = true;
  $("#paste-preview").innerHTML = "";
  $("#paste-summary").textContent = "";
  $("#paste-unmatched-wrap").hidden = true;
  $("#btn-paste-add").disabled = true;
  openModal("modal-paste");
  setTimeout(() => $("#paste-text").focus(), 50);
}

function pasteOtherPool() {
  const pool = [...DEMO_SONGS_FOR_PASTE, ...(state.creatorResults || []), ...(state.focusSearchResults || []), ...favoriteSongs];
  return pool;
}

async function checkPastedList() {
  const text = $("#paste-text").value;
  const rows = matchPastedLines(text, { jiminCatalog: packCatalog(), otherPool: pasteOtherPool() });
  if (!rows.length) {
    $("#paste-summary").textContent = "Paste at least one link or song title.";
    $("#paste-preview").hidden = true;
    $("#btn-paste-add").disabled = true;
    return;
  }
  const live = state.mode === "live" && state.client && typeof state.client.searchTracks === "function";
  const lookup = state.client && typeof state.client.getTracksByIds === "function" ? state.client : null;
  $("#paste-summary").textContent = "Checking…";
  // Links to songs outside the Jimin list: look them up on Spotify when connected.
  const ids = rows.filter(r => r.status === "unmatched" && r.id).map(r => r.id);
  if (ids.length && lookup && state.mode !== "offline") {
    try {
      const found = await lookup.getTracksByIds(ids);
      for (const r of rows) {
        if (r.status !== "unmatched" || !r.id) continue;
        const t = found && found.get(r.id);
        if (t) { r.status = "matched"; r.track = { ...t }; r.source = "other"; }
      }
    } catch {
      // Leave them unmatched.
    }
  }
  if (live) {
    for (const r of rows) {
      if (r.status !== "unmatched" || r.id) continue;
      try {
        const res = await state.client.searchTracks(r.line, { limit: 5 });
        const items = Array.isArray(res) ? res : (res && (res.tracks || res.items)) || [];
        const hit = pickSearchMatch(r.line, items);
        if (hit) { r.status = "matched"; r.track = hit; r.source = "spotify"; }
      } catch {
        // Leave unmatched.
      }
    }
  }
  // In live mode, a link that Spotify couldn't return can still be added by its URI.
  for (const r of rows) {
    if (r.status === "unmatched" && r.id && live) {
      r.status = "matched";
      r.track = { id: r.id, uri: "spotify:track:" + r.id, name: "Spotify track " + r.id, artist: "", artists: [], duration_ms: 0, is_playable: true };
      r.source = "link";
    }
  }
  pasteState.rows = rows;
  renderPastePreview();
}

function renderPastePreview() {
  const rows = pasteState.rows;
  const sum = pasteSummary(rows);
  $("#paste-summary").textContent = sum.matched + " of " + sum.total + " line" + (sum.total === 1 ? "" : "s") + " matched" + (sum.unmatched ? ", " + sum.unmatched + " not found" : "") + ".";
  const preview = $("#paste-preview");
  preview.hidden = false;
  preview.innerHTML = rows.map((r, i) => {
    const blocked = pasteRowBlocked(r);
    return '<div class="track-row' + (blocked ? " is-dnu" : "") + '">' +
      '<span class="track-num">' + (i + 1) + '</span>' +
      '<div class="track-info">' +
        '<div class="track-title">' + esc(r.track ? trackDisplayTitle(r.track) : r.line) + '</div>' +
        '<div class="track-sub">' + esc(r.track ? (r.track.artist || "") : r.line) + (r.track && r.line !== trackDisplayTitle(r.track) ? " · from: " + esc(r.line) : "") + '</div>' +
      '</div>' +
      '<div class="track-right"><span class="paste-status ' + (blocked ? "dnu" : r.status) + '">' + (blocked ? "On your Do-not-use list" : r.status === "matched" ? "Matched" : "Not found") + '</span></div>' +
    '</div>';
  }).join("");
  const blockedCount = rows.filter(pasteRowBlocked).length;
  if (blockedCount) $("#paste-summary").textContent += " " + blockedCount + (blockedCount === 1 ? " song is" : " songs are") + " on your Do-not-use list and won't be added.";
  $("#paste-unmatched-wrap").hidden = sum.unmatched === 0;
  updatePasteAddButton();
}

function pasteRowBlocked(r) {
  if (r.track) return Boolean(doNotUseReason(r.track, doNotUseList));
  return Boolean(doNotUseReason({ name: r.line }, doNotUseList));
}

function pasteRowsToAdd() {
  const include = $("#paste-include-unmatched").checked;
  const out = [];
  for (const r of pasteState.rows) {
    if (pasteRowBlocked(r)) continue;
    if (r.status === "matched" && r.track) out.push({ ...r.track });
    else if (include && !r.id) out.push(manualTrackFromLine(r.line));
  }
  return out;
}

function updatePasteAddButton() {
  const n = pasteRowsToAdd().length;
  const btn = $("#btn-paste-add");
  btn.disabled = n === 0;
  btn.textContent = n ? "Add " + n + " song" + (n === 1 ? "" : "s") : "Add songs";
}

function addPastedSongs() {
  const songs = pasteRowsToAdd();
  if (!songs.length) return;
  closeModal("modal-paste");
  if (pasteState.target === "focus") {
    pushFocusSupportUndo();
    resetFocusCustomOrder();
    rememberAddedSongs(songs);
    pushFocusSupportUndo();
    for (const t of songs) state.focusSupporting.push({ ...t });
    renderFocusWorkspace();
    toast("Added " + songs.length + " supporting song" + (songs.length === 1 ? "" : "s") + " from your list.", "success");
  } else {
    addSongsToCreator(songs, "Added " + songs.length + " song" + (songs.length === 1 ? "" : "s") + " from your list. Undo available.");
  }
  $("#paste-text").value = "";
}

function wireBatch2Events() {
  document.addEventListener("change", (e) => {
    const c = e.target.closest && e.target.closest("[data-cr-select]");
    if (c) {
      const i = Number(c.dataset.crSelect);
      if (c.checked) creatorSelection.add(i); else creatorSelection.delete(i);
      const row = c.closest(".track-row");
      if (row) row.classList.toggle("is-selected", c.checked);
      renderCreatorBulkBar();
      return;
    }
    const f = e.target.closest && e.target.closest("[data-sup-select]");
    if (f) {
      const i = Number(f.dataset.supSelect);
      if (f.checked) focusSupportSelection.add(i); else focusSupportSelection.delete(i);
      const row = f.closest(".track-row");
      if (row) row.classList.toggle("is-selected", f.checked);
      renderFocusBulkBar();
    }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-bulk]");
    if (b) { runBulkAction(b.dataset.bulkKind, b.dataset.bulk); return; }
    const fav = e.target.closest("[data-fav-list]");
    if (fav) { toggleFavoriteSong(favoriteTrackFromButton(fav)); return; }
    const rm = e.target.closest("[data-fav-remove]");
    if (rm) { toggleFavoriteSong(favoriteSongs[Number(rm.dataset.favRemove)]); return; }
    const add = e.target.closest("[data-fav-add]");
    if (add) {
      const t = favoriteSongs[Number(add.dataset.favAdd)];
      if (t) addFavoritesTo(add.dataset.favKind, [t]);
      return;
    }
    const pack = e.target.closest("[data-pack]");
    if (pack) applyPack(pack.dataset.packKind, pack.dataset.pack);
  });
  $("#btn-creator-add-all-favorites").addEventListener("click", () => addFavoritesTo("creator", favoriteSongs, { skipDoNotUse: true }));
  $("#btn-focus-add-all-favorites").addEventListener("click", () => addFavoritesTo("focus", favoriteSongs, { skipDoNotUse: true }));
  const undoBtn = $("#btn-focus-support-undo");
  if (undoBtn) undoBtn.addEventListener("click", undoFocusSupport);
  $("#btn-creator-paste").addEventListener("click", () => openPasteModal("creator"));
  $("#btn-focus-paste").addEventListener("click", () => openPasteModal("focus"));
  $("#btn-paste-check").addEventListener("click", checkPastedList);
  $("#paste-text").addEventListener("input", () => {
    pasteState.rows = [];
    $("#btn-paste-add").disabled = true;
    $("#btn-paste-add").textContent = "Add songs";
  });
  $("#paste-include-unmatched").addEventListener("change", updatePasteAddButton);
  $("#btn-paste-add").addEventListener("click", addPastedSongs);
}

function initBatch2() {
  favoriteSongs = loadFavorites();
  renderFavorites();
  renderPackButtons();
  wireBatch2Events();
}


/* ==================== BATCH 3: LOCKS, ARTIST SPACING, RECENTLY USED, REDO, DO-NOT-USE LIST ==================== */

let recentSongs = [];
let doNotUseList = [];

function rememberAddedSongs(tracks) {
  recentSongs = rememberRecent(tracks);
  renderRecentSongs();
}

function recentListHtml(kind) {
  if (!recentSongs.length) return '<div class="empty-state">No recently used songs yet. Songs you add show up here.</div>';
  return recentSongs.map((t, idx) =>
    '<div class="track-row' + (doNotUseReason(t, doNotUseList) ? " is-dnu" : "") + '">' +
      '<div class="track-info">' +
        '<div class="track-title">' + esc(trackDisplayTitle(t)) + doNotUseFlagHtml(t) + '</div>' +
        '<div class="track-sub">' + esc(t.artist) + '</div>' +
      '</div>' +
      '<div class="track-right">' +
        '<button class="btn btn-sm" type="button" data-recent-add="' + idx + '" data-recent-kind="' + kind + '">' + (kind === "focus" ? "+ Support" : "+ Add") + '</button>' +
      '</div>' +
    '</div>'
  ).join("");
}

function renderRecentSongs() {
  for (const kind of ["creator", "focus"]) {
    const list = $("#" + kind + "-recent-list");
    const count = $("#" + kind + "-recent-count");
    if (list) list.innerHTML = recentListHtml(kind);
    if (count) count.textContent = String(recentSongs.length);
    const clear = $("#btn-" + kind + "-clear-recent");
    if (clear) clear.disabled = !recentSongs.length;
  }
}

function clearRecentSongs() {
  if (!recentSongs.length) return;
  recentSongs = clearRecent();
  renderRecentSongs();
  toast("Cleared recently used songs.", "info");
}

/* ---------- Do-not-use list ---------- */

function doNotUseFlagHtml(t) {
  const why = doNotUseReason(t, doNotUseList);
  if (!why) return "";
  return '<span class="dnu-flag" title="' + (why === "artist" ? "This artist is on your Do-not-use list" : "This song is on your Do-not-use list") + '">Do not use</span>';
}

function doNotUseButtonHtml(t, list, idx) {
  if (doNotUseReason(t, doNotUseList)) return "";
  return '<button class="btn btn-ghost btn-sm dnu-btn" type="button" data-dnu-song-list="' + list + '" data-dnu-idx="' + idx + '" title="Add this song to your Do-not-use list" aria-label="Add ' + esc(trackDisplayTitle(t)) + ' to your Do-not-use list">Do not use</button>';
}

function dnuListHtml() {
  if (!doNotUseList.length) return '<span class="dnu-empty">Nothing on your Do-not-use list yet.</span>';
  return doNotUseList.map((e, idx) =>
    '<span class="dnu-item">' +
      '<span class="dnu-kind">' + (e.type === "artist" ? "Artist" : "Song") + '</span>' +
      '<span>' + esc(e.type === "song" ? trackDisplayTitle(e) : e.name) + (e.type === "song" && e.artist ? " · " + esc(e.artist) : "") + '</span>' +
      '<button class="dnu-remove" type="button" data-dnu-remove="' + idx + '" aria-label="Remove ' + esc(e.name) + ' from your Do-not-use list" title="Remove">✕</button>' +
    '</span>'
  ).join("");
}

function rerenderDoNotUseSpots() {
  for (const kind of ["creator", "focus"]) {
    const list = $("#" + kind + "-dnu-list");
    const count = $("#" + kind + "-dnu-count");
    if (list) list.innerHTML = dnuListHtml();
    if (count) count.textContent = String(doNotUseList.length);
  }
  renderRecentSongs();
  renderFavorites();
  if (state.creatorResults.length) {
    const badge = $("#creator-results .badge");
    renderCreatorResults(badge ? badge.textContent : "");
  }
  if (state.focusSearchResults.length) renderFocusSearchResults(state.focusSearchResults);
  const pasteModal = $("#modal-paste");
  if (pasteState.rows.length && pasteModal && pasteModal.classList.contains("open")) renderPastePreview();
}

function addDoNotUseEntry(entry) {
  const res = addDoNotUse(entry);
  doNotUseList = res.list;
  rerenderDoNotUseSpots();
  const label = entry.type === "artist" ? entry.name : trackDisplayTitle(entry);
  if (res.duplicate) toast(label + " is already on your Do-not-use list.", "info");
  else if (res.added) toast("Added " + label + " to your Do-not-use list.", "success");
  return res.added;
}

function addTypedDoNotUse(kind, type) {
  const input = $("#" + kind + "-dnu-" + (type === "song" ? "song" : "artist"));
  const value = (input.value || "").trim();
  if (!value) return toast(type === "song" ? "Type a song title first." : "Type an artist name first.", "error");
  if (type === "artist") {
    addDoNotUseEntry({ type: "artist", name: value });
  } else {
    // Match a typed title to a known song so the entry follows its Spotify ID.
    const pool = [...packCatalog(), ...DEMO_SONGS_FOR_PASTE, ...(state.creatorResults || []), ...(state.focusSearchResults || []), ...favoriteSongs, ...recentSongs];
    const want = value.toLowerCase();
    const hit = pool.find(t => trackDisplayTitle(t).toLowerCase() === want || String(t.name || "").toLowerCase() === want);
    addDoNotUseEntry(hit ? { ...hit, type: "song" } : { type: "song", name: value });
  }
  input.value = "";
}

function doNotUseTrackFromButton(btn) {
  const idx = Number(btn.dataset.dnuIdx);
  const list = btn.dataset.dnuSongList;
  if (list === "creator-results") return state.creatorResults[idx];
  if (list === "focus-results") return state.focusSearchResults[idx];
  return null;
}

/* ---------- Lock songs in place ---------- */

function toggleCreatorLock(idx) {
  const t = state.creatorSelected[idx];
  if (!t) return;
  pushCreatorUndo();
  state.creatorSelected = setLockedAt(state.creatorSelected, [idx], !isLocked(t));
  renderCreatorSelected();
}

/* ---------- Artist spacing ---------- */

function renderCreatorArtistSpacing() {
  const status = $("#creator-artist-spacing-status");
  const listEl = $("#creator-artist-spacing-list");
  const btn = $("#btn-creator-fix-artist-spacing");
  if (!status || !listEl || !btn) return;
  const list = state.creatorSelected;
  const res = checkArtistSpacing(list, trackIsJimin);
  status.textContent = artistSpacingSummary(res, list);
  status.className = res.pairs.length ? "creator-hint creator-spacing-warn" : "creator-hint creator-spacing-ok";
  const shown = res.pairs.slice(0, 8);
  listEl.innerHTML = shown.map(p =>
    '<li>' + esc(p.artist) + ': positions ' + p.a + ' and ' + p.b + ' (back-to-back)' + (p.locked ? ', includes a locked song' : '') + '</li>'
  ).join("") + (res.pairs.length > shown.length ? '<li>and ' + (res.pairs.length - shown.length) + ' more</li>' : "");
  listEl.hidden = !res.pairs.length;
  btn.disabled = !res.pairs.length;
}

function fixCreatorArtistSpacing() {
  const list = state.creatorSelected;
  const before = checkArtistSpacing(list, trackIsJimin).pairs.length;
  if (!before) return;
  let next = fixArtistSpacing(list, trackIsJimin, { keepJimin: true });
  let after = checkArtistSpacing(next, trackIsJimin).pairs.length;
  let movedJimin = false;
  if (after) {
    const relaxed = fixArtistSpacing(list, trackIsJimin, { keepJimin: false });
    const relaxedAfter = checkArtistSpacing(relaxed, trackIsJimin).pairs.length;
    if (relaxedAfter < after) { next = relaxed; after = relaxedAfter; movedJimin = true; }
  }
  const same = next.length === list.length && next.every((t, i) => creatorKey(t) === creatorKey(list[i]));
  if (same) {
    return toast("Couldn't separate these songs without moving locked songs. Unlock a song or add songs by another artist.", "info");
  }
  pushCreatorUndo();
  state.creatorSelected = next;
  renderCreatorSelected();
  const kept = movedJimin ? "" : " Locked songs and Jimin songs stayed where they were.";
  if (!after) toast("Fixed artist spacing. No songs by the same supporting artist are back-to-back now." + kept + " Undo brings back the old order.", "success");
  else toast("Fixed artist spacing as far as possible. " + after + (after === 1 ? " pair is" : " pairs are") + " still back-to-back" + (movedJimin ? "" : " because of locked songs") + ". Undo brings back the old order.", "info");
}

/* ---------- Redo for Track Focus supporting songs ---------- */

function redoFocusSupport() {
  if (!focusSupportRedo.length) return;
  focusSupportUndo.push(state.focusSupporting.map(t => ({ ...t })));
  state.focusSupporting = focusSupportRedo.pop();
  focusSupportSelection.clear();
  resetFocusCustomOrder();
  renderFocusWorkspace();
  toast("Redid the change to supporting songs.", "info");
}

function wireBatch3Events() {
  document.addEventListener("click", (e) => {
    const lock = e.target.closest("[data-cr-lock]");
    if (lock) { toggleCreatorLock(Number(lock.dataset.crLock)); return; }
    const recent = e.target.closest("[data-recent-add]");
    if (recent) {
      const t = recentSongs[Number(recent.dataset.recentAdd)];
      if (!t) return;
      if (recent.dataset.recentKind === "focus") {
        pushFocusSupportUndo();
        resetFocusCustomOrder();
        state.focusSupporting.push({ ...t });
        rememberAddedSongs([t]);
        renderFocusWorkspace();
        toast("Added " + trackDisplayTitle(t) + " as a supporting song.", "success");
      } else {
        addSongsToCreator([t], "Added " + trackDisplayTitle(t) + " to your playlist.");
      }
      return;
    }
    const dnuBtn = e.target.closest("[data-dnu-song-list]");
    if (dnuBtn) {
      const t = doNotUseTrackFromButton(dnuBtn);
      if (t) addDoNotUseEntry({ ...t, type: "song" });
      return;
    }
    const rm = e.target.closest("[data-dnu-remove]");
    if (rm) {
      const entry = doNotUseList[Number(rm.dataset.dnuRemove)];
      doNotUseList = removeDoNotUse(Number(rm.dataset.dnuRemove));
      rerenderDoNotUseSpots();
      if (entry) toast("Removed " + entry.name + " from your Do-not-use list.", "info");
      return;
    }
    const addSong = e.target.closest("[data-dnu-add-song]");
    if (addSong) { addTypedDoNotUse(addSong.dataset.dnuAddSong, "song"); return; }
    const addArtist = e.target.closest("[data-dnu-add-artist]");
    if (addArtist) addTypedDoNotUse(addArtist.dataset.dnuAddArtist, "artist");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !e.target || !e.target.id) return;
    const m = /^(creator|focus)-dnu-(song|artist)$/.exec(e.target.id);
    if (!m) return;
    e.preventDefault();
    addTypedDoNotUse(m[1], m[2]);
  });
  $("#btn-creator-redo").addEventListener("click", redoCreatorChange);
  $("#btn-focus-support-redo").addEventListener("click", redoFocusSupport);
  $("#btn-creator-fix-artist-spacing").addEventListener("click", fixCreatorArtistSpacing);
  $("#btn-creator-clear-recent").addEventListener("click", clearRecentSongs);
  $("#btn-focus-clear-recent").addEventListener("click", clearRecentSongs);
}

function initBatch3() {
  recentSongs = loadRecent();
  doNotUseList = loadDoNotUse();
  rerenderDoNotUseSpots();
  renderCreatorArtistSpacing();
  wireBatch3Events();
}

/* ==================== BOOT ==================== */

async function init() {
  applyTheme(store.getTheme());
  wireEvents();

  const initialView = getSavedView();
  if (initialView !== "dashboard") {
    switchView(initialView);
  }
  window.addEventListener("hashchange", () => {
    const hashView = String(window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
    if (VALID_VIEWS.has(hashView) && hashView !== state.activeView) {
      switchView(hashView, { updateHash: false });
    }
  });

  // Handle Spotify OAuth callback if returning with ?code= or ?error=
  if (window.location.search.includes("code=") || window.location.search.includes("error=")) {
    const cleanUrl = `${window.location.pathname}${initialView !== "dashboard" ? `#${initialView}` : ""}`;
    try {
      const tokens = await handleAuthCallback({
        search: window.location.search,
        redirectUri: getDefaultRedirectUri(),
        clientId: JIMERICA_CLIENT_ID
      });
      window.history.replaceState({}, document.title, cleanUrl);
      if (tokens) {
        await setMode("live");
        loadCreatorTracklistFromLink();
        return;
      }
    } catch (err) {
      window.history.replaceState({}, document.title, cleanUrl);
      toast(err.message, "error");
    }
  }

  // Resume existing live session if tokens exist in sessionStorage
  if (loadTokens()) {
    await setMode("live");
  } else {
    await setMode("demo");
  }
  loadCreatorTracklistFromLink();
  initDraftsTemplatesMilestones();
  initBatch2();
  initBatch3();
  initBatch4();
  initBatch5();
  initBatch6();
}

init();

/* ==================== BATCH 4 ==================== */
/* Quick build, version rotator, suggested names and descriptions, several versions, split into parts. */

const b4Key = (t) => creatorKey(t) || ("title:" + String(trackDisplayTitle(t || {})).toLowerCase());

function b4Catalog() {
  const list = withDemoDetails(packCatalog());
  if (state.mode !== "demo") return list;
  // Demo Mode: songs missing from the sample catalog get the same 3:15 estimate the session calculator uses.
  return list.map(t => Number(t.duration_ms) > 0 ? t : { ...t, duration_ms: 195000 });
}

function b4JiminIds() {
  return new Set(jiminCatalogTracks().map(t => t.id));
}

/* ---------- Version rotator ---------- */


function rotationFamiliesFor(tracks) {
  const fams = [];
  for (const t of tracks) {
    const fam = versionFamilyOf(t);
    if (fam && !fams.some(f => f.id === fam.id)) fams.push(fam);
  }
  return fams.filter(f => familyVersions({ name: f.titles[0] }, b4Catalog()).length > 1);
}

function rotationKeys(cfg, versions) {
  if (!cfg || !cfg.keys) return versions.map(b4Key);
  return cfg.keys;
}

function rotatorHtml(families, cfgFor, attr) {
  const catalog = b4Catalog();
  return families.map(fam => {
    const versions = familyVersions({ name: fam.titles[0] }, catalog);
    const cfg = cfgFor(fam.id);
    const keys = rotationKeys(cfg, versions);
    return '<div class="rotator-family">' + esc(fam.label) + " versions</div>" + versions.map(v => {
      const k = b4Key(v);
      return '<label class="rotator-option"><input type="checkbox" data-' + attr + '="' + esc(fam.id) + '" value="' + esc(k) + '"' + (keys.includes(k) ? " checked" : "") + "><span>" + esc(trackDisplayTitle(v)) + "</span></label>";
    }).join("");
  }).join("");
}

function focusRotationSettings() {
  const out = {};
  for (const [id, cfg] of Object.entries(focusRotation)) out[id] = { enabled: Boolean(cfg.enabled), keys: cfg.keys };
  // Families with keys null mean every version.
  const catalog = b4Catalog();
  for (const fam of VERSION_FAMILIES) {
    if (out[fam.id] && !out[fam.id].keys) out[fam.id].keys = familyVersions({ name: fam.titles[0] }, catalog).map(b4Key);
  }
  return out;
}

function renderFocusRotator() {
  const box = $("#focus-rotator");
  if (!box) return;
  const fams = rotationFamiliesFor(state.focusItems.map(it => it.track));
  box.hidden = fams.length === 0;
  if (box.hidden) return;
  const anyOn = fams.some(f => focusRotation[f.id] && focusRotation[f.id].enabled);
  const toggle = $("#focus-rotate-toggle");
  if (toggle && document.activeElement !== toggle) toggle.checked = anyOn;
  const list = $("#focus-rotator-versions");
  list.hidden = !anyOn;
  list.innerHTML = anyOn ? rotatorHtml(fams, id => focusRotation[id], "focus-rotate-version") : "";
  const status = $("#focus-rotator-status");
  if (status) {
    if (!anyOn) status.textContent = "";
    else {
      const counts = rotationCounts(state.focusPreview ? state.focusPreview.tracks : []);
      status.textContent = counts.length ? "Focus spots now (song and how many spots): " + counts.map(c => c.name + " (" + c.count + ")").join(", ") + "." : "";
    }
  }
}

function applyFocusRotation() {
  const preview = state.focusPreview;
  if (!preview || !preview.tracks.length) return;
  const settings = focusRotationSettings();
  if (!Object.values(settings).some(c => c.enabled)) return;
  const rotated = rotateFocusVersions(preview.tracks, settings, b4Catalog(), t => t && t.role === "focus");
  state.focusPreview = summarizeFocusTracks(rotated, { focusBreakdown: preview.focusBreakdown });
}

function creatorRepeatSong() {
  const sel = $("#creator-repeat-song");
  return sel ? findCreatorSongByKey(sel.value) : null;
}

function renderCreatorRotator() {
  const box = $("#creator-rotator");
  if (!box) return;
  const song = creatorRepeatSong();
  const fam = song ? versionFamilyOf(song) : null;
  const versions = fam ? familyVersions(song, b4Catalog()) : [];
  box.hidden = versions.length < 2;
  if (box.hidden) return;
  const toggle = $("#creator-rotate-toggle");
  if (toggle && document.activeElement !== toggle) toggle.checked = creatorRotation.enabled;
  const list = $("#creator-rotator-versions");
  list.hidden = !creatorRotation.enabled;
  list.innerHTML = creatorRotation.enabled ? rotatorHtml([fam], () => creatorRotation, "creator-rotate-version") : "";
}

function creatorFamilySlot(fam) {
  return (t) => {
    const f = versionFamilyOf(t);
    return Boolean(f && fam && f.id === fam.id);
  };
}

/** Rotate the copies of the repeat song's family already in the Creator playlist. */
function rotateCreatorPlaylist({ undo = true } = {}) {
  const song = creatorRepeatSong();
  const fam = song ? versionFamilyOf(song) : null;
  if (!fam) return 0;
  const versions = familyVersions(song, b4Catalog());
  const keys = rotationKeys(creatorRotation, versions);
  if (undo) pushCreatorUndo();
  if (!creatorRotatedBase) creatorRotatedBase = state.creatorSelected.map(t => ({ ...t }));
  const settings = { [fam.id]: { enabled: true, keys } };
  const before = creatorRotatedBase;
  state.creatorSelected = rotateFocusVersions(before, settings, b4Catalog(), creatorFamilySlot(fam));
  renderCreatorSelected();
  return state.creatorSelected.filter(creatorFamilySlot(fam)).length;
}

function restoreCreatorRotation() {
  if (!creatorRotatedBase) return;
  pushCreatorUndo();
  state.creatorSelected = creatorRotatedBase.map(t => ({ ...t }));
  creatorRotatedBase = null;
  renderCreatorSelected();
}

/* ---------- Quick build ---------- */


function fillQuickBuildSongs() {
  const sel = $("#quick-build-song");
  if (!sel) return;
  const prev = sel.value;
  const catalog = b4Catalog();
  sel.innerHTML = catalog.map(t => '<option value="' + esc(t.id) + '">' + esc(trackDisplayTitle(t)) + "</option>").join("");
  if (prev && catalog.some(t => t.id === prev)) sel.value = prev;
  else {
    const current = state.focusItems[0] && state.focusItems[0].track;
    if (current && current.id && catalog.some(t => t.id === current.id)) sel.value = current.id;
  }
}

function snapshotFocusSetup() {
  return {
    items: state.focusItems.map(it => ({ track: { ...it.track }, copies: it.copies })),
    supporting: state.focusSupporting.map(t => ({ ...t })),
    placement: $("#focus-placement").value,
    spacing: $("#focus-spacing").value,
    cycle: $("#focus-cycle").value,
    name: $("#focus-pl-name").value,
    desc: $("#focus-pl-desc").value,
    customOrder: state.focusCustomOrder ? state.focusCustomOrder.map(t => ({ ...t })) : null,
    skipSeed: state.focusSkipSeed
  };
}

function runQuickBuild() {
  const catalog = b4Catalog();
  const id = $("#quick-build-song").value;
  const focusTrack = catalog.find(t => t.id === id);
  if (!focusTrack) return toast("Pick a focus song first.", "error");
  const hours = Number($("#quick-build-length").value) || 1;
  const pool = quickBuildSupportPool({
    focusTrack,
    favorites: withDemoDetails(favoriteSongs),
    recent: withDemoDetails(recentSongs),
    current: state.focusSupporting,
    catalog,
    demo: DEMO_CATALOG,
    doNotUse: doNotUseList,
    isBlocked: (t, list) => Boolean(doNotUseReason(t, list))
  });
  // Demo Mode sample catalog: fill missing lengths by title so the target length is accurate.
  if (state.mode === "demo") {
    const demoByTitle = new Map(DEMO_CATALOG.map(t => [trackDisplayTitle(t), t]));
    pool.songs = pool.songs.map(t => {
      if (Number(t.duration_ms) > 0) return t;
      const d = demoByTitle.get(trackDisplayTitle(t));
      if (d && Number(d.duration_ms) > 0) return { ...t, duration_ms: d.duration_ms, album: t.album || d.album || "" };
      // Same 3:15 estimate the streaming session calculator uses for songs with unknown length.
      return { ...t, duration_ms: 195000 };
    });
  }
  const plan = planQuickBuild({ focusTrack, hours, pool: pool.songs });
  quickBuildBefore = snapshotFocusSetup();
  state.focusItems = [{ track: { ...focusTrack }, copies: plan.copies }];
  state.focusSupporting = plan.supporting;
  focusSupportSelection.clear();
  $("#focus-placement").value = "distributed";
  const spacingSel = $("#focus-spacing");
  if ([...spacingSel.options].some(o => Number(o.value) === plan.gap)) spacingSel.value = String(plan.gap);
  $("#focus-cycle").value = "true";
  state.focusCustomOrder = null;
  state.focusSkipSeed = false;
  renderFocusWorkspace();
  const preview = state.focusPreview;
  const suggestion = suggestNameAndDescription(focusSuggestionInfo(), 0);
  $("#focus-pl-name").value = suggestion.name;
  $("#focus-pl-desc").value = suggestion.description;
  scheduleDraftSave("focus");
  const undoBtn = $("#btn-quick-build-undo");
  if (undoBtn) undoBtn.hidden = false;
  const lengthText = formatTotalDurationVerbose(preview.totalDurationMs);
  const status = $("#quick-build-status");
  const skipped = pool.skipped ? " " + skippedNote(pool.skipped) : "";
  const msg = "Built a " + hours + " hr " + trackDisplayTitle(focusTrack) + " playlist: " + preview.totalTracks + " songs, about " + lengthText + ", with " + trackDisplayTitle(focusTrack) + " " + plan.copies + " times." + skipped + " Tweak anything you like, or undo to get your old setup back.";
  if (status) status.textContent = msg;
  toast("Quick build done: " + preview.totalTracks + " songs, about " + lengthText + ".", "success");
}

function undoQuickBuild() {
  if (!quickBuildBefore) return;
  const b = quickBuildBefore;
  quickBuildBefore = null;
  state.focusItems = b.items;
  state.focusSupporting = b.supporting;
  $("#focus-placement").value = b.placement;
  $("#focus-spacing").value = b.spacing;
  $("#focus-cycle").value = b.cycle;
  $("#focus-pl-name").value = b.name;
  $("#focus-pl-desc").value = b.desc;
  state.focusCustomOrder = b.customOrder;
  state.focusSkipSeed = b.skipSeed;
  focusSupportSelection.clear();
  renderFocusWorkspace();
  const undoBtn = $("#btn-quick-build-undo");
  if (undoBtn) undoBtn.hidden = true;
  const status = $("#quick-build-status");
  if (status) status.textContent = "Quick build undone. Your earlier setup is back.";
  toast("Undid Quick build.", "info");
}

/* ---------- Suggested names and descriptions ---------- */

function focusSuggestionInfo() {
  const preview = state.focusPreview || { tracks: [], totalDurationMs: 0, focusCopiesTotal: 0 };
  return {
    focusNames: state.focusItems.map(it => trackDisplayTitle(it.track)),
    tracks: preview.tracks,
    durationMs: preview.totalDurationMs,
    copies: preview.focusCopiesTotal,
    hour: kstHour()
  };
}

function creatorSuggestionInfo() {
  const tracks = state.creatorSelected;
  const ids = b4JiminIds();
  const counts = new Map();
  for (const t of tracks) {
    if (!isJiminTrack(t, ids)) continue;
    const n = trackDisplayTitle(t);
    counts.set(n, (counts.get(n) || 0) + 1);
  }
  const repeated = [...counts.entries()].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]);
  let focusNames = repeated.map(([n]) => n).slice(0, 2);
  let copies = repeated.length ? repeated[0][1] : 0;
  if (!focusNames.length && counts.size === 1) {
    focusNames = [...counts.keys()];
    copies = counts.get(focusNames[0]);
  }
  // Several Jimin songs with none repeated: no single focus song, so the suggestion uses "Jimin".
  return {
    focusNames,
    tracks,
    durationMs: tracks.reduce((s, t) => s + Number(t.duration_ms || 0), 0),
    copies,
    hour: kstHour()
  };
}

function kstHour() {
  try {
    return Number(new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul", hour: "numeric", hour12: false })) % 24;
  } catch {
    return new Date().getHours();
  }
}

function suggestFields(kind) {
  return kind === "creator"
    ? { name: $("#cr-name"), desc: $("#cr-description"), another: $("#btn-creator-suggest-another"), undo: $("#btn-creator-suggest-undo") }
    : { name: $("#focus-pl-name"), desc: $("#focus-pl-desc"), another: $("#btn-focus-suggest-another"), undo: $("#btn-focus-suggest-undo") };
}

function applySuggestion(kind, next) {
  const st = suggestState[kind];
  const f = suggestFields(kind);
  const info = kind === "creator" ? creatorSuggestionInfo() : focusSuggestionInfo();
  if (kind === "creator" && !state.creatorSelected.length) return toast("Add some songs first, then I can suggest a name.", "error");
  if (kind === "focus" && !state.focusItems.length) return toast("Add a focus song first, then I can suggest a name.", "error");
  if (!st.before) st.before = { name: f.name.value, desc: f.desc.value };
  st.variant = next ? st.variant + 1 : 0;
  const s = suggestNameAndDescription(info, st.variant);
  f.name.value = s.name;
  f.desc.value = s.description;
  f.another.hidden = false;
  f.undo.hidden = false;
  if (kind === "creator") {
    const more = f.desc.closest("details");
    if (more) more.open = true;
  }
  scheduleDraftSave(kind);
  toast(next ? "Here's another idea: " + s.name : "Suggested: " + s.name, "success");
}

function undoSuggestion(kind) {
  const st = suggestState[kind];
  if (!st.before) return;
  const f = suggestFields(kind);
  f.name.value = st.before.name;
  f.desc.value = st.before.desc;
  st.before = null;
  st.variant = -1;
  f.another.hidden = true;
  f.undo.hidden = true;
  scheduleDraftSave(kind);
  toast("Put your earlier name and description back.", "info");
}

/* ---------- Several versions at once (Track Focus) ---------- */


function focusVersionBaseName(i) {
  const focusName = state.focusItems[0] ? trackDisplayTitle(state.focusItems[0].track) : "";
  return versionName($("#focus-pl-name").value, focusName, i);
}

function makeFocusVersions() {
  const preview = state.focusPreview;
  if (!preview || !preview.tracks.length) return toast("Add a focus song first.", "error");
  const count = Number($("#focus-versions-count").value) || 3;
  focusVersions = makeVersions(preview.tracks, count, { isFixed: t => t && t.role === "focus" });
  focusVersionIndex = 0;
  renderFocusVersions();
  const want = clampVersionCount(count);
  const status = $("#focus-versions-status");
  if (status) status.textContent = "";
  if (focusVersions.length < want) toast("Only " + focusVersions.length + " different versions are possible with these supporting songs.", "info");
  else toast("Made " + focusVersions.length + " versions.", "success");
}

function compactTrackRows(tracks) {
  return tracks.map((t, i) => '<div class="track-row' + (t.role === "focus" ? " focus-row" : "") + '"><span class="track-num">' + (i + 1) + '</span><div class="track-info"><div class="track-title">' + (t.role === "focus" ? "★ " : "") + esc(trackDisplayTitle(t)) + (t.locked ? '<span class="locked-tag">Locked</span>' : "") + '</div><div class="track-sub">' + esc(t.artist) + '</div></div><div class="track-right"><span class="track-dur">' + formatDuration(t.duration_ms) + "</span></div></div>").join("");
}

function renderFocusVersions() {
  const wrap = $("#focus-versions-result");
  if (!wrap) return;
  wrap.hidden = focusVersions.length === 0;
  if (wrap.hidden) return;
  if (focusVersionIndex >= focusVersions.length) focusVersionIndex = 0;
  $("#focus-versions-tabs").innerHTML = focusVersions.map((v, i) => '<button class="version-tab" role="tab" type="button" data-focus-version="' + i + '" aria-selected="' + (i === focusVersionIndex) + '">Version ' + (i + 1) + "</button>").join("");
  const v = focusVersions[focusVersionIndex];
  const focusCount = v.filter(t => t.role === "focus").length;
  const ms = v.reduce((s, t) => s + Number(t.duration_ms || 0), 0);
  $("#focus-versions-summary").textContent = focusVersionBaseName(focusVersionIndex) + ": " + v.length + " songs, " + focusCount + " focus, about " + formatTotalDurationVerbose(ms) + ".";
  $("#focus-versions-preview").innerHTML = compactTrackRows(v);
  $("#btn-focus-versions-save-one").textContent = "Save Version " + (focusVersionIndex + 1);
}

async function saveTrackListAsNewPlaylist(name, tracks, description = "") {
  if (state.mode === "offline") {
    triggerDownload(slugifyFilename(name, "txt"), exportAsText(name, tracks));
    return { name, offline: true };
  }
  const uris = tracks.map(t => t.uri).filter(Boolean);
  if (!uris.length) throw new Error("No songs with Spotify links to save in " + name + ".");
  const isPublic = $("#focus-privacy") && state.activeView === "focus" ? $("#focus-privacy").value === "true" : $("#cr-privacy").value === "true";
  const created = await state.client.createPlaylist({ name, description, isPublic });
  const added = await state.client.addTracksToPlaylist(created.id, uris);
  store.upsertPlaylistMeta(created.id, { categories: ["Streaming Focus"], lastSnapshotId: added.snapshot_id, modifiedAt: new Date().toISOString() });
  store.logActivity('Created "' + created.name + '"', "Confirmed " + added.addedCount + " tracks saved");
  return { name: created.name, addedCount: added.addedCount };
}

async function saveFocusVersions(all) {
  if (!focusVersions.length) return;
  const indexes = all ? focusVersions.map((_, i) => i) : [focusVersionIndex];
  const saved = [];
  const status = $("#focus-versions-status");
  try {
    setProgress(20);
    for (const i of indexes) {
      const res = await saveTrackListAsNewPlaylist(focusVersionBaseName(i), focusVersions[i], $("#focus-pl-desc").value || "");
      saved.push(res.name);
    }
    if (state.mode !== "offline") {
      await loadPlaylists();
      renderAll();
    }
    setProgress(100);
    const msg = (state.mode === "offline" ? "Downloaded " : "Saved ") + saved.map(n => '"' + n + '"').join(", ") + ".";
    if (status) status.textContent = msg;
    toast(msg, "success");
  } catch (err) {
    setProgress(100);
    if (status) status.textContent = "Couldn't save: " + err.message;
    toast(err.message, "error");
  }
}

/* ---------- Split into parts (Playlist Creator) ---------- */


function splitPartName(i) {
  return partName($("#cr-name").value, i);
}

function splitCreatorPlaylist() {
  if (!state.creatorSelected.length) return toast("Add some songs to your playlist first.", "error");
  const mode = $("#creator-split-mode").value === "songs" ? "songs" : "length";
  creatorParts = splitIntoParts(state.creatorSelected, {
    mode,
    hours: Number($("#creator-split-length").value) || 1,
    maxSongs: Number($("#creator-split-songs").value) || 25
  }, trackIsJimin);
  creatorPartIndex = 0;
  renderCreatorParts();
  if (creatorParts.length < 2) toast("This playlist already fits in one part.", "info");
  else toast("Split into " + creatorParts.length + " parts.", "success");
}

function renderCreatorParts() {
  const wrap = $("#creator-split-result");
  if (!wrap) return;
  wrap.hidden = creatorParts.length === 0;
  if (wrap.hidden) return;
  if (creatorPartIndex >= creatorParts.length) creatorPartIndex = 0;
  $("#creator-split-tabs").innerHTML = creatorParts.map((p, i) => '<button class="version-tab" role="tab" type="button" data-split-part="' + i + '" aria-selected="' + (i === creatorPartIndex) + '">Part ' + (i + 1) + "</button>").join("");
  const p = creatorParts[creatorPartIndex];
  $("#creator-split-summary").textContent = splitPartName(creatorPartIndex) + ": " + p.count + (p.count === 1 ? " song" : " songs") + ", " + (p.unknownDurations ? "about " : "") + formatTotalDurationVerbose(p.durationMs) + ", Jimin share " + p.jiminPct + "% (" + p.jiminCount + " of " + p.count + "). " + creatorParts.length + (creatorParts.length === 1 ? " part" : " parts") + " in all.";
  $("#creator-split-preview").innerHTML = compactTrackRows(p.tracks);
  $("#btn-creator-split-save-one").textContent = "Save Part " + (creatorPartIndex + 1);
}

async function saveCreatorParts(all) {
  if (!creatorParts.length) return;
  const indexes = all ? creatorParts.map((_, i) => i) : [creatorPartIndex];
  const saved = [];
  const status = $("#creator-split-status");
  const view = state.activeView;
  state.activeView = "creator";
  try {
    setProgress(20);
    for (const i of indexes) {
      const res = await saveTrackListAsNewPlaylist(splitPartName(i), creatorParts[i].tracks, $("#cr-description").value || "");
      saved.push(res.name);
    }
    if (state.mode !== "offline") {
      await loadPlaylists();
      renderAll();
    }
    setProgress(100);
    const msg = (state.mode === "offline" ? "Downloaded " : "Saved ") + saved.map(n => '"' + n + '"').join(", ") + ".";
    if (status) status.textContent = msg;
    toast(msg, "success");
  } catch (err) {
    setProgress(100);
    if (status) status.textContent = "Couldn't save: " + err.message;
    toast(err.message, "error");
  } finally {
    state.activeView = view;
  }
}

/* ---------- Wiring ---------- */

function wireBatch4Events() {
  $("#btn-quick-build").addEventListener("click", runQuickBuild);
  $("#btn-quick-build-undo").addEventListener("click", undoQuickBuild);

  $("#focus-rotate-toggle").addEventListener("change", (e) => {
    const on = e.target.checked;
    for (const fam of rotationFamiliesFor(state.focusItems.map(it => it.track))) {
      focusRotation[fam.id] = { enabled: on, keys: focusRotation[fam.id] ? focusRotation[fam.id].keys : null };
    }
    renderFocusWorkspace();
  });

  $("#creator-rotate-toggle").addEventListener("change", (e) => {
    creatorRotation.enabled = e.target.checked;
    if (creatorRotation.enabled) {
      const n = rotateCreatorPlaylist();
      const status = $("#creator-rotator-status");
      if (status) status.textContent = n ? "Rotated " + n + " copies. Undo brings back the old versions." : "";
    } else {
      restoreCreatorRotation();
      const status = $("#creator-rotator-status");
      if (status) status.textContent = "";
    }
    renderCreatorRotator();
  });

  document.addEventListener("change", (e) => {
    const fv = e.target.closest("[data-focus-rotate-version]");
    if (fv) {
      const famId = fv.dataset.focusRotateVersion;
      const group = [...document.querySelectorAll('[data-focus-rotate-version="' + famId + '"]')];
      const keys = group.filter(x => x.checked).map(x => x.value);
      if (keys.length < 2) {
        fv.checked = true;
        toast("Keep at least 2 versions ticked to rotate.", "info");
        return;
      }
      focusRotation[famId] = { enabled: true, keys };
      renderFocusWorkspace();
      return;
    }
    const cv = e.target.closest("[data-creator-rotate-version]");
    if (cv) {
      const keys = [...document.querySelectorAll("[data-creator-rotate-version]")].filter(x => x.checked).map(x => x.value);
      if (keys.length < 2) {
        cv.checked = true;
        toast("Keep at least 2 versions ticked to rotate.", "info");
        return;
      }
      creatorRotation.keys = keys;
      if (creatorRotation.enabled) rotateCreatorPlaylist();
      return;
    }
    if (e.target.id === "creator-repeat-song") renderCreatorRotator();
    if (e.target.id === "creator-split-mode") {
      const songs = e.target.value === "songs";
      $("#creator-split-length").hidden = songs;
      $("#creator-split-songs").hidden = !songs;
    }
  });

  $("#btn-creator-repeat").addEventListener("click", () => {
    // Runs after the existing Spread copies handler.
    setTimeout(() => {
      if (!creatorRotation.enabled) { creatorRotatedBase = null; return; }
      creatorRotatedBase = null;
      const song = creatorRepeatSong();
      const fam = song ? versionFamilyOf(song) : null;
      if (!fam || familyVersions(song, b4Catalog()).length < 2) return;
      creatorRotatedBase = state.creatorSelected.map(t => ({ ...t }));
      const versions = familyVersions(song, b4Catalog());
      state.creatorSelected = rotateFocusVersions(creatorRotatedBase, { [fam.id]: { enabled: true, keys: rotationKeys(creatorRotation, versions) } }, b4Catalog(), creatorFamilySlot(fam));
      renderCreatorSelected();
    }, 0);
  });

  $("#btn-creator-suggest").addEventListener("click", () => applySuggestion("creator", false));
  $("#btn-creator-suggest-another").addEventListener("click", () => applySuggestion("creator", true));
  $("#btn-creator-suggest-undo").addEventListener("click", () => undoSuggestion("creator"));
  $("#btn-focus-suggest").addEventListener("click", () => applySuggestion("focus", false));
  $("#btn-focus-suggest-another").addEventListener("click", () => applySuggestion("focus", true));
  $("#btn-focus-suggest-undo").addEventListener("click", () => undoSuggestion("focus"));

  $("#btn-focus-make-versions").addEventListener("click", makeFocusVersions);
  $("#btn-focus-versions-save-all").addEventListener("click", () => saveFocusVersions(true));
  $("#btn-focus-versions-save-one").addEventListener("click", () => saveFocusVersions(false));
  $("#btn-focus-versions-copy").addEventListener("click", () => {
    const v = focusVersions[focusVersionIndex];
    if (v) copyTextToClipboard(exportAsText(focusVersionBaseName(focusVersionIndex), v), "Version " + (focusVersionIndex + 1) + " tracklist copied");
  });
  $("#btn-focus-versions-csv").addEventListener("click", () => {
    const v = focusVersions[focusVersionIndex];
    if (v) triggerDownload(slugifyFilename(focusVersionBaseName(focusVersionIndex), "csv"), exportAsCsv(v), "text/csv;charset=utf-8");
  });

  $("#btn-creator-split").addEventListener("click", splitCreatorPlaylist);
  $("#btn-creator-split-save-all").addEventListener("click", () => saveCreatorParts(true));
  $("#btn-creator-split-save-one").addEventListener("click", () => saveCreatorParts(false));
  $("#btn-creator-split-copy").addEventListener("click", () => {
    const p = creatorParts[creatorPartIndex];
    if (p) copyTextToClipboard(exportAsText(splitPartName(creatorPartIndex), p.tracks), "Part " + (creatorPartIndex + 1) + " tracklist copied");
  });
  $("#btn-creator-split-csv").addEventListener("click", () => {
    const p = creatorParts[creatorPartIndex];
    if (p) triggerDownload(slugifyFilename(splitPartName(creatorPartIndex), "csv"), exportAsCsv(p.tracks), "text/csv;charset=utf-8");
  });

  document.addEventListener("click", (e) => {
    const vt = e.target.closest("[data-focus-version]");
    if (vt) { focusVersionIndex = Number(vt.dataset.focusVersion); renderFocusVersions(); return; }
    const pt = e.target.closest("[data-split-part]");
    if (pt) { creatorPartIndex = Number(pt.dataset.splitPart); renderCreatorParts(); }
  });
}

function initBatch4() {
  fillQuickBuildSongs();
  renderFocusRotator();
  renderCreatorRotator();
  wireBatch4Events();
}

/* ==================== BATCH 5 ==================== */
/* Update several playlists at once, final check before saving, replace unavailable songs, freshness tracker. */


function b5Connected() {
  return state.mode === "live";
}

function b5Catalog() {
  return b4Catalog();
}

function b5Favorites() {
  return loadFavorites();
}

function b5Blocked(t) {
  return Boolean(doNotUseReason(t, doNotUseList));
}

function playlistNameById(id) {
  const pl = state.playlists.find(p => p.id === id);
  return pl ? pl.name : "playlist";
}

/* ---------- 24. Freshness ---------- */

function libraryFreshness(pl) {
  let map = loadFreshness();
  if (state.mode === "demo") {
    map = seedDemoFreshness(state.playlists.map(p => p.id), "pl_late_night");
  }
  const at = map[pl.id] || pl.meta?.modifiedAt || null;
  return freshnessInfo(at, Date.now());
}

function touchFreshness(id) {
  setFreshness(id, Date.now());
}

/** Demo Mode: catalog songs can carry real Spotify IDs that the sample library stores under demo IDs. */
function demoUriFor(song) {
  if (state.mode !== "demo" || !song) return song;
  if (DEMO_CATALOG.some(t => t.uri === song.uri)) return song;
  const title = trackDisplayTitle(song);
  const hit = DEMO_CATALOG.find(t => trackDisplayTitle(t) === title);
  return hit ? { ...song, id: hit.id, uri: hit.uri } : song;
}

async function refreshPlaylistOrderById(id) {
  if (!state.client || !id || libraryBulkBusy) return;
  const name = playlistNameById(id);
  try {
    libraryBulkBusy = true;
    setProgress(30);
    const tracks = await state.client.getPlaylistTracks(id);
    const res = refreshOrder(tracks, trackIsJimin);
    if (!res.changed) {
      libraryBulkBusy = false;
      setProgress(100);
      return toast('"' + name + '" has fewer than 2 supporting songs that can move so the order stays the same.', "info");
    }
    const before = loadFreshness()[id] || null;
    const saved = await state.client.replacePlaylistTracks(id, res.tracks.map(t => t.uri).filter(Boolean));
    store.upsertPlaylistMeta(id, { lastSnapshotId: saved.snapshot_id, modifiedAt: new Date().toISOString() });
    refreshUndo = { id, uris: tracks.map(t => t.uri).filter(Boolean), freshness: before, name };
    touchFreshness(id);
    libraryTrackCache.delete(id);
    store.logActivity('Refreshed order of "' + name + '"', "Supporting songs reshuffled, Jimin songs kept in place");
    await loadPlaylists();
    if (state.orgPlaylistId === id) await loadOrganizerTracks(id);
    setProgress(100);
    renderLibrary();
    renderDashboard();
    setLibraryBulkStatus('Refreshed the order of "' + name + '". Focus songs and locked songs stayed in place. <button class="btn-link" type="button" data-refresh-undo>Undo</button>');
    toast('Refreshed the order of "' + name + '".', "success");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  } finally {
    libraryBulkBusy = false;
  }
}

async function undoRefreshOrder() {
  if (!refreshUndo || !state.client) return;
  const u = refreshUndo;
  refreshUndo = null;
  try {
    setProgress(30);
    await state.client.replacePlaylistTracks(u.id, u.uris);
    setFreshness(u.id, u.freshness);
    libraryTrackCache.delete(u.id);
    await loadPlaylists();
    if (state.orgPlaylistId === u.id) await loadOrganizerTracks(u.id);
    setProgress(100);
    renderLibrary();
    setLibraryBulkStatus('Put "' + u.name + '" back in its old order.');
    toast("Refresh undone.", "info");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

/* ---------- 9. Update several playlists at once ---------- */

function setLibraryBulkStatus(html) {
  const el = $("#library-bulk-status");
  if (el) el.innerHTML = html || "";
}

function selectedLibraryIds() {
  const known = new Set(state.playlists.map(p => p.id));
  for (const id of [...librarySelection]) if (!known.has(id)) librarySelection.delete(id);
  return state.playlists.map(p => p.id).filter(id => librarySelection.has(id));
}

function songOptionLabel(t) {
  return trackDisplayTitle(t) + (t.artist ? " · " + t.artist : "");
}

function renderLibraryBulkBar(visibleIds) {
  const bar = $("#library-bulk-bar");
  if (!bar) return;
  if (Array.isArray(visibleIds)) libraryVisibleIds = visibleIds;
  const ids = selectedLibraryIds();
  if (!ids.length) {
    bar.hidden = true;
    bar.innerHTML = "";
    libraryBulkPanel = "";
    return;
  }
  bar.hidden = false;
  const allVisiblePicked = libraryVisibleIds.length > 0 && libraryVisibleIds.every(id => librarySelection.has(id));
  let html =
    '<span class="lib-bulk-count">' + pluralPlaylists(ids.length) + ' selected</span>' +
    '<button class="btn btn-sm" type="button" data-lib-bulk="all"' + (allVisiblePicked ? " disabled" : "") + '>Select all</button>' +
    '<button class="btn btn-sm" type="button" data-lib-bulk="clear">Clear</button>' +
    '<button class="btn btn-sm' + (libraryBulkPanel === "add" ? " btn-primary" : "") + '" type="button" data-lib-bulk="add" aria-expanded="' + (libraryBulkPanel === "add") + '">Add a song</button>' +
    '<button class="btn btn-sm' + (libraryBulkPanel === "remove" ? " btn-primary" : "") + '" type="button" data-lib-bulk="remove" aria-expanded="' + (libraryBulkPanel === "remove") + '">Remove a song</button>' +
    '<button class="btn btn-sm' + (libraryBulkPanel === "category" ? " btn-primary" : "") + '" type="button" data-lib-bulk="category" aria-expanded="' + (libraryBulkPanel === "category") + '">Set category</button>';
  if (libraryBulkUndo) html += '<button class="btn btn-ghost btn-sm" type="button" data-lib-bulk="undo">Undo</button>';

  if (libraryBulkPanel === "add") {
    const favs = b5Favorites().filter(t => !b5Blocked(t));
    const cat = b5Catalog().filter(t => !b5Blocked(t));
    html += '<div class="lib-bulk-panel"><label for="lib-bulk-add-song">Song to add</label>' +
      '<select id="lib-bulk-add-song" class="input">' +
      (favs.length ? '<optgroup label="Favorite supporting songs">' + favs.map((t, i) => '<option value="fav:' + i + '">' + esc(songOptionLabel(t)) + '</option>').join("") + '</optgroup>' : "") +
      '<optgroup label="Jimin songs">' + cat.map((t, i) => '<option value="cat:' + i + '">' + esc(songOptionLabel(t)) + '</option>').join("") + '</optgroup>' +
      '</select>' +
      '<button class="btn btn-primary btn-sm" type="button" data-lib-bulk="apply-add">Add to selected</button></div>';
  } else if (libraryBulkPanel === "remove") {
    const loaded = ids.every(id => libraryTrackCache.has(id));
    let opts = "";
    if (loaded) {
      const songs = songsAcrossPlaylists(ids.map(id => libraryTrackCache.get(id)));
      opts = songs.length
        ? songs.map((s, i) => '<option value="' + i + '">' + esc(songOptionLabel(s.track)) + " (in " + pluralPlaylists(s.count) + ')</option>').join("")
        : '<option value="">No songs in the selected playlists</option>';
    } else {
      opts = '<option value="">Loading songs…</option>';
      loadLibraryTracksForSelection(ids);
    }
    html += '<div class="lib-bulk-panel"><label for="lib-bulk-remove-song">Song to remove</label>' +
      '<select id="lib-bulk-remove-song" class="input">' + opts + '</select>' +
      '<button class="btn btn-danger btn-sm" type="button" data-lib-bulk="apply-remove"' + (loaded ? "" : " disabled") + '>Remove from selected</button></div>';
  } else if (libraryBulkPanel === "category") {
    const cats = store.getCategories();
    html += '<div class="lib-bulk-panel"><label for="lib-bulk-category">Category</label>' +
      '<select id="lib-bulk-category" class="input">' +
      cats.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join("") +
      '<option value="">Clear all categories</option>' +
      '</select>' +
      '<button class="btn btn-primary btn-sm" type="button" data-lib-bulk="apply-category">Apply to selected</button></div>';
  }
  bar.innerHTML = html;
}

async function loadLibraryTracksForSelection(ids) {
  if (!state.client) return;
  try {
    for (const id of ids) {
      if (!libraryTrackCache.has(id)) libraryTrackCache.set(id, await state.client.getPlaylistTracks(id));
    }
    if (libraryBulkPanel === "remove") renderLibraryBulkBar();
  } catch (err) {
    toast(err.message, "error");
  }
}

async function snapshotLibraryEntries(ids) {
  const fresh = loadFreshness();
  const entries = [];
  for (const id of ids) {
    const tracks = await state.client.getPlaylistTracks(id);
    entries.push({ id, uris: tracks.map(t => t.uri).filter(Boolean), tracks, categories: (store.getPlaylistMeta(id).categories || []).slice(), freshness: fresh[id] || null });
  }
  return entries;
}

async function runLibraryBulkAdd() {
  const ids = selectedLibraryIds();
  const sel = $("#lib-bulk-add-song");
  if (!ids.length || !sel || !state.client) return;
  const [src, idxStr] = String(sel.value || "").split(":");
  const idx = Number(idxStr);
  let song = src === "fav" ? b5Favorites().filter(t => !b5Blocked(t))[idx] : b5Catalog().filter(t => !b5Blocked(t))[idx];
  if (!song || !song.uri) return toast("Pick a song to add.", "error");
  song = demoUriFor(song);
  try {
    setProgress(25);
    const entries = await snapshotLibraryEntries(ids);
    let updated = 0;
    let skipped = 0;
    // One playlist at a time, so Spotify sees clean sequential changes.
    for (const e of entries) {
      const res = bulkAddSong(e.tracks, song);
      if (!res.added) { skipped++; continue; }
      await state.client.addTracksToPlaylist(e.id, [song.uri]);
      touchFreshness(e.id);
      libraryTrackCache.delete(e.id);
      updated++;
    }
    libraryBulkUndo = updated ? { label: "add", entries } : libraryBulkUndo;
    await loadPlaylists();
    if (state.orgPlaylistId && ids.includes(state.orgPlaylistId)) await loadOrganizerTracks(state.orgPlaylistId);
    setProgress(100);
    renderLibrary();
    renderDashboard();
    const msg = "Added " + trackDisplayTitle(song) + " to " + pluralPlaylists(updated) + "." +
      (skipped ? " " + pluralPlaylists(skipped) + " already had it." : "") +
      (updated ? ' <button class="btn-link" type="button" data-lib-bulk="undo">Undo</button>' : "");
    setLibraryBulkStatus(msg);
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

async function runLibraryBulkRemove() {
  const ids = selectedLibraryIds();
  const sel = $("#lib-bulk-remove-song");
  if (!ids.length || !sel || !state.client) return;
  if (!ids.every(id => libraryTrackCache.has(id))) return;
  const songs = songsAcrossPlaylists(ids.map(id => libraryTrackCache.get(id)));
  const pick = songs[Number(sel.value)];
  if (!pick) return toast("Pick a song to remove.", "error");
  try {
    setProgress(25);
    const entries = await snapshotLibraryEntries(ids);
    let updated = 0;
    let copies = 0;
    for (const e of entries) {
      const res = bulkRemoveSong(e.tracks, pick.track);
      if (!res.removed) continue;
      await state.client.replacePlaylistTracks(e.id, res.tracks.map(t => t.uri).filter(Boolean));
      touchFreshness(e.id);
      libraryTrackCache.delete(e.id);
      updated++;
      copies += res.removed;
    }
    if (updated) libraryBulkUndo = { label: "remove", entries };
    await loadPlaylists();
    if (state.orgPlaylistId && ids.includes(state.orgPlaylistId)) await loadOrganizerTracks(state.orgPlaylistId);
    setProgress(100);
    renderLibrary();
    renderDashboard();
    setLibraryBulkStatus(updated
      ? "Removed " + trackDisplayTitle(pick.track) + " from " + pluralPlaylists(updated) + " (" + copies + (copies === 1 ? " copy" : " copies") + '). <button class="btn-link" type="button" data-lib-bulk="undo">Undo</button>'
      : "None of the selected playlists had " + esc(trackDisplayTitle(pick.track)) + ".");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

function runLibraryBulkCategory() {
  const ids = selectedLibraryIds();
  const sel = $("#lib-bulk-category");
  if (!ids.length || !sel) return;
  const cat = sel.value;
  const entries = ids.map(id => ({ id, uris: null, categories: (store.getPlaylistMeta(id).categories || []).slice(), freshness: loadFreshness()[id] || null }));
  let updated = 0;
  for (const e of entries) {
    const next = bulkSetCategory(e.categories, cat, "add");
    if (next.length === e.categories.length && next.every((c, i) => c === e.categories[i])) continue;
    store.upsertPlaylistMeta(e.id, { categories: next });
    updated++;
  }
  if (updated) libraryBulkUndo = { label: "category", entries };
  renderCategorySelects();
  renderLibrary();
  renderDashboard();
  setLibraryBulkStatus((cat
    ? "Set category " + esc(cat) + " on " + pluralPlaylists(updated) + "."
    : "Cleared categories on " + pluralPlaylists(updated) + ".") +
    (updated ? ' <button class="btn-link" type="button" data-lib-bulk="undo">Undo</button>' : " Nothing needed changing."));
}

async function undoLibraryBulk() {
  if (!libraryBulkUndo) return;
  const u = libraryBulkUndo;
  libraryBulkUndo = null;
  try {
    setProgress(30);
    for (const e of u.entries) {
      if (u.label !== "category" && Array.isArray(e.uris)) {
        await state.client.replacePlaylistTracks(e.id, e.uris);
        setFreshness(e.id, e.freshness);
        libraryTrackCache.delete(e.id);
      }
      store.upsertPlaylistMeta(e.id, { categories: e.categories });
    }
    await loadPlaylists();
    if (state.orgPlaylistId) await loadOrganizerTracks(state.orgPlaylistId);
    setProgress(100);
    renderCategorySelects();
    renderLibrary();
    renderDashboard();
    setLibraryBulkStatus("Undid the last update to " + pluralPlaylists(u.entries.length) + ".");
  } catch (err) {
    setProgress(100);
    toast(err.message, "error");
  }
}

/* ---------- 13. Replace unavailable songs ---------- */

function b5UnavailableOpts() {
  return { connected: b5Connected() };
}

function replacePickerHtml(where, index, track) {
  const key = where + ":" + index;
  const st = replacePickers.get(key) || { query: "" };
  const choices = replacementChoices(track, { catalog: b5Catalog(), favorites: b5Favorites(), query: st.query, isBlocked: b5Blocked }).slice(0, 12);
  return '<div class="replace-picker" data-replace-picker="' + esc(key) + '">' +
    '<input class="input" type="search" data-replace-search="' + esc(key) + '" placeholder="Search Jimin songs and favorites" aria-label="Search for a replacement song" value="' + esc(st.query) + '">' +
    '<div class="replace-choices">' +
    (choices.length ? choices.map((c, i) =>
      '<div class="replace-choice"><span class="replace-name">' + esc(trackDisplayTitle(c.track)) + ' <small>· ' + esc(c.track.artist || "") + (c.source === "favorite" ? " · favorite" : "") + '</small>' +
      (c.titleMatch ? '<span class="replace-match">Same title</span>' : "") + '</span>' +
      '<button class="btn btn-sm" type="button" data-replace-pick="' + esc(key) + '" data-replace-choice="' + i + '">Use this</button></div>'
    ).join("") : '<span class="creator-hint">No songs match that search.</span>') +
    '</div>' +
    '<div><button class="btn btn-ghost btn-sm" type="button" data-replace-cancel="' + esc(key) + '">Cancel</button></div>' +
    '</div>';
}

function unavailableRowsHtml(where, tracks) {
  const bad = findUnavailable(tracks, b5UnavailableOpts());
  if (!bad.length) return "";
  return '<div class="unavail-list">' + bad.map(({ index, track, reason }) => {
    const key = where + ":" + index;
    return '<div class="unavail-row"><span class="unavail-name">#' + (index + 1) + " " + esc(trackDisplayTitle(track)) +
      '<span class="unavail-reason">' + esc(reason) + '</span></span>' +
      '<button class="btn btn-sm" type="button" data-replace-open="' + esc(key) + '" aria-expanded="' + replacePickers.has(key) + '">Replace</button></div>' +
      (replacePickers.has(key) ? replacePickerHtml(where, index, track) : "");
  }).join("") + "</div>";
}

function b5TracksFor(where) {
  if (where === "org") return state.orgTracks;
  if (where === "creator") return state.creatorSelected;
  return state.focusPreview ? state.focusPreview.tracks : [];
}

/* Replace inside Track Focus by editing the setup, so the preview rebuild keeps the change. */
function replaceInFocus(index, replacement) {
  const tracks = state.focusPreview ? state.focusPreview.tracks : [];
  const old = tracks[index];
  if (!old) return false;
  const next = replaceTrackAt(tracks, index, replacement);
  if (old.role === "focus") {
    const item = state.focusItems.find(it => sameSong(it.track, old));
    if (item) {
      if (item.copies > 1) {
        item.copies -= 1;
        state.focusItems.push({ track: { ...replacement }, copies: 1 });
      } else {
        item.track = { ...replacement };
      }
    }
  } else {
    const i = state.focusSupporting.findIndex(t => sameSong(t, old));
    if (i >= 0) state.focusSupporting[i] = { ...replacement };
  }
  if (Array.isArray(state.focusCustomOrder)) state.focusCustomOrder = next;
  renderFocusWorkspace();
  return true;
}

function removeFromFocus(pred) {
  const tracks = state.focusPreview ? state.focusPreview.tracks : [];
  const removed = tracks.filter(pred);
  if (!removed.length) return 0;
  for (const old of removed) {
    if (old.role === "focus") {
      const item = state.focusItems.find(it => sameSong(it.track, old));
      if (item) item.copies -= 1;
    } else {
      const i = state.focusSupporting.findIndex(t => sameSong(t, old));
      if (i >= 0) state.focusSupporting.splice(i, 1);
    }
  }
  state.focusItems = state.focusItems.filter(it => it.copies > 0);
  if (Array.isArray(state.focusCustomOrder)) {
    const keep = tracks.filter(t => !pred(t));
    state.focusCustomOrder = keep;
  }
  renderFocusWorkspace();
  return removed.length;
}

async function applyReplacement(where, index, replacement) {
  const clean = { ...demoUriFor(replacement) };
  delete clean.role;
  if (where === "org") {
    const next = replaceTrackAt(state.orgTracks, index, clean);
    await applyOrganizerTrackSequence(next, "Replaced " + trackDisplayTitle(state.orgTracks[index]) + " with " + trackDisplayTitle(clean));
    touchFreshness(state.orgPlaylistId);
    renderLibrary();
    return;
  }
  if (where === "creator") {
    pushCreatorUndo();
    const oldName = trackDisplayTitle(state.creatorSelected[index]);
    state.creatorSelected = replaceTrackAt(state.creatorSelected, index, clean);
    renderCreatorSelected();
    toast("Replaced " + oldName + " with " + trackDisplayTitle(clean) + ". Undo brings it back.", "success");
    return;
  }
  if (where === "focus") {
    pushFocusSetupUndo();
    const oldName = trackDisplayTitle(state.focusPreview.tracks[index]);
    replaceInFocus(index, clean);
    toast("Replaced " + oldName + " with " + trackDisplayTitle(clean) + ". Undo brings it back.", "success");
  }
}

/* Snapshot of the whole Track Focus setup, for undoing final check and replace changes. */
function pushFocusSetupUndo() {
  focusSetupUndo.push({
    items: state.focusItems.map(it => ({ track: { ...it.track }, copies: it.copies })),
    supporting: state.focusSupporting.map(t => ({ ...t })),
    custom: Array.isArray(state.focusCustomOrder) ? state.focusCustomOrder.map(t => ({ ...t })) : null,
    name: $("#focus-pl-name") ? $("#focus-pl-name").value : ""
  });
  if (focusSetupUndo.length > 20) focusSetupUndo.shift();
}
function popFocusSetupUndo() {
  const s = focusSetupUndo.pop();
  if (!s) return false;
  state.focusItems = s.items;
  state.focusSupporting = s.supporting;
  state.focusCustomOrder = s.custom;
  renderFocusWorkspace();
  $("#focus-pl-name").value = s.name;
  return true;
}

/* ---------- 12. Final check ---------- */

function creatorNeedsName() {
  const sel = $("#creator-save-target");
  const v = sel ? sel.value : "new";
  return !v || v === "new";
}

function finalCheckFor(kind) {
  const tracks = kind === "creator" ? state.creatorSelected : (state.focusPreview ? state.focusPreview.tracks : []);
  const name = kind === "creator" ? $("#cr-name").value : $("#focus-pl-name").value;
  return finalCheck(
    { name, tracks, needsName: kind === "creator" ? creatorNeedsName() : true },
    {
      doNotUseReason: (t) => doNotUseReason(t, doNotUseList),
      checkSpacing: (list) => checkSpacing(list, MIN_SONGS_BETWEEN),
      checkArtistSpacing: (list) => checkArtistSpacing(list, trackIsJimin),
      connected: b5Connected()
    }
  );
}

function renderFinalCheck(kind) {
  const box = $("#" + kind + "-final-check");
  if (!box) return;
  const tracks = kind === "creator" ? state.creatorSelected : (state.focusPreview ? state.focusPreview.tracks : []);
  const res = finalCheckFor(kind);
  const undo = finalCheckUndo[kind];
  const undoHtml = undo ? '<button class="btn btn-ghost btn-sm" type="button" data-fc-undo="' + kind + '">Undo</button>' : "";
  let html = '<div class="final-check-head"><span class="final-check-title">Final check</span><span class="final-check-actions">';
  if (!res.ready && res.issues.some(i => i.fixLabel)) html += '<button class="btn btn-primary btn-sm" type="button" data-fc-fix-all="' + kind + '">Fix all</button>';
  html += undoHtml + '</span></div>';
  if (res.ready) {
    html += '<p class="final-check-state" style="margin:6px 0 0;">Ready to save. Name, Do-not-use list, spacing and playable songs all look good.</p>';
  } else {
    html += '<ul class="final-check-list">' + res.issues.map(issue => {
      let extra = "";
      if (issue.id === "unavailable") extra = unavailableRowsHtml(kind, tracks);
      return '<li class="final-check-item"><span class="final-check-text"><strong>' + esc(issue.title) + '</strong><span>' + esc(issue.detail) + '</span></span>' +
        (issue.fixLabel ? '<button class="btn btn-sm" type="button" data-fc-fix="' + issue.id + '" data-fc-kind="' + kind + '">' + esc(issue.fixLabel) + '</button>' : "") +
        extra + '</li>';
    }).join("") + '</ul>';
  }
  if (kind === "creator" && state.mode === "demo" && !findUnavailable(tracks, b5UnavailableOpts()).length) {
    html += '<p class="creator-hint" style="margin:8px 0 0;"><button class="btn-link" type="button" data-fc-demo-unavailable>Add a sample unavailable song</button> to try Replace.</p>';
  }
  box.className = "final-check " + (res.ready ? "is-ready" : "is-issues");
  box.innerHTML = html;
}

function snapshotFinalCheck(kind) {
  if (kind === "creator") {
    finalCheckUndo.creator = { tracks: state.creatorSelected.map(t => ({ ...t })), name: $("#cr-name").value };
  } else {
    finalCheckUndo.focus = {
      items: state.focusItems.map(it => ({ track: { ...it.track }, copies: it.copies })),
      supporting: state.focusSupporting.map(t => ({ ...t })),
      custom: Array.isArray(state.focusCustomOrder) ? state.focusCustomOrder.map(t => ({ ...t })) : null,
      name: $("#focus-pl-name").value
    };
  }
}

function undoFinalCheck(kind) {
  const s = finalCheckUndo[kind];
  if (!s) return;
  finalCheckUndo[kind] = null;
  if (kind === "creator") {
    pushCreatorUndo();
    state.creatorSelected = s.tracks;
    $("#cr-name").value = s.name;
    renderCreatorSelected();
  } else {
    state.focusItems = s.items;
    state.focusSupporting = s.supporting;
    state.focusCustomOrder = s.custom;
    renderFocusWorkspace();
    $("#focus-pl-name").value = s.name;
  }
  scheduleDraftSave(kind);
  toast("Final check change undone.", "info");
}

function suggestedNameFor(kind) {
  const info = kind === "creator" ? creatorSuggestionInfo() : focusSuggestionInfo();
  return suggestNameAndDescription(info, 0).name;
}

function fixFocusSpacing() {
  const tracks = state.focusPreview ? state.focusPreview.tracks : [];
  if (!tracks.length) return;
  const next = keepLockedInPlace(tracks, spaceOutTracks(tracks));
  state.focusCustomOrder = next;
  renderFocusWorkspace();
}

function fixFocusArtistSpacing() {
  const tracks = state.focusPreview ? state.focusPreview.tracks : [];
  if (!tracks.length) return;
  let next = fixArtistSpacing(tracks, trackIsJimin, { keepJimin: true });
  if (checkArtistSpacing(next, trackIsJimin).pairs.length) {
    const relaxed = fixArtistSpacing(tracks, trackIsJimin, { keepJimin: false });
    if (checkArtistSpacing(relaxed, trackIsJimin).pairs.length < checkArtistSpacing(next, trackIsJimin).pairs.length) next = relaxed;
  }
  state.focusCustomOrder = next;
  renderFocusWorkspace();
}

/** Apply one fix. Returns true when something changed. Does not snapshot. */
function applyFinalFix(kind, issueId) {
  if (issueId === "name") {
    const input = kind === "creator" ? $("#cr-name") : $("#focus-pl-name");
    if (input.value.trim()) return false;
    input.value = suggestedNameFor(kind) || (kind === "creator" ? "My Jimin Playlist" : "Jimin Focus Playlist");
    scheduleDraftSave(kind);
    return true;
  }
  if (kind === "creator") {
    const list = state.creatorSelected;
    if (issueId === "dnu") {
      const next = list.filter(t => !doNotUseReason(t, doNotUseList));
      if (next.length === list.length) return false;
      state.creatorSelected = next;
    } else if (issueId === "unavailable") {
      const bad = findUnavailable(list, b5UnavailableOpts());
      if (!bad.length) return false;
      state.creatorSelected = fixUnavailableTracks(list, bad);
    } else if (issueId === "spacing") {
      state.creatorSelected = keepLockedInPlace(list, spaceOutTracks(list));
    } else if (issueId === "artist") {
      let next = fixArtistSpacing(list, trackIsJimin, { keepJimin: true });
      if (checkArtistSpacing(next, trackIsJimin).pairs.length) {
        const relaxed = fixArtistSpacing(list, trackIsJimin, { keepJimin: false });
        if (checkArtistSpacing(relaxed, trackIsJimin).pairs.length < checkArtistSpacing(next, trackIsJimin).pairs.length) next = relaxed;
      }
      state.creatorSelected = next;
    } else return false;
    renderCreatorSelected();
    return true;
  }
  if (issueId === "dnu") return removeFromFocus(t => Boolean(doNotUseReason(t, doNotUseList))) > 0;
  if (issueId === "unavailable") return fixFocusUnavailable() > 0;
  if (issueId === "spacing") { fixFocusSpacing(); return true; }
  if (issueId === "artist") { fixFocusArtistSpacing(); return true; }
  return false;
}

function runFinalFix(kind, issueId) {
  snapshotFinalCheck(kind);
  if (kind === "creator") pushCreatorUndo();
  const changed = applyFinalFix(kind, issueId);
  if (!changed) finalCheckUndo[kind] = null;
  renderFinalCheck(kind);
  if (changed) toast("Fixed. Undo puts it back.", "success");
}

function runFinalFixAll(kind) {
  snapshotFinalCheck(kind);
  if (kind === "creator") pushCreatorUndo();
  let n = 0;
  for (let round = 0; round < 6; round++) {
    const issues = finalCheckFor(kind).issues.filter(i => i.fixLabel);
    if (!issues.length) break;
    let any = false;
    for (const i of issues) if (applyFinalFix(kind, i.id)) { any = true; n++; }
    if (!any) break;
  }
  if (!n) finalCheckUndo[kind] = null;
  renderFinalCheck(kind);
  toast(n ? "Fixed " + n + (n === 1 ? " issue" : " issues") + ". Undo puts everything back." : "Nothing could be fixed automatically.", n ? "success" : "info");
}

/** Same-title working song for an unavailable one: Jimin catalog first, then the demo catalog, then favorites. */
function sameTitleReplacement(track, taken) {
  const choices = replacementChoices(track, { catalog: b5Catalog(), favorites: b5Favorites(), isBlocked: b5Blocked });
  const pool = choices.filter(c => c.titleMatch).map(c => c.track);
  if (state.mode === "demo") {
    const want = String(track.name || "").toLowerCase().trim();
    for (const d of DEMO_CATALOG) if (d.is_playable !== false && String(d.name).toLowerCase().trim() === want) pool.push(d);
  }
  return pool.find(c => !taken.has(creatorKey(c))) || pool[0] || null;
}

/** Replace unavailable songs that have a same-title working song, remove the rest. Keeps spots. */
function fixUnavailableTracks(list, bad) {
  const badIdx = new Set(bad.map(b => b.index));
  const taken = new Set(list.filter((_, i) => !badIdx.has(i)).map(t => creatorKey(t)));
  const out = [];
  list.forEach((t, i) => {
    if (!badIdx.has(i)) { out.push(t); return; }
    const rep = sameTitleReplacement(t, taken);
    if (rep) {
      const next = replaceTrackAt([t], 0, demoUriFor(rep))[0];
      taken.add(creatorKey(next));
      out.push(next);
    }
  });
  return out;
}

function fixFocusUnavailable() {
  const opts = b5UnavailableOpts();
  let tracks = state.focusPreview ? state.focusPreview.tracks : [];
  const bad = findUnavailable(tracks, opts);
  if (!bad.length) return 0;
  const taken = new Set(tracks.filter(t => !unavailableReasonFor(t, opts)).map(t => creatorKey(t)));
  for (const { index, track } of bad) {
    tracks = state.focusPreview ? state.focusPreview.tracks : [];
    // Find this song again by position, or by name if earlier changes moved it.
    let at = tracks[index] && unavailableReasonFor(tracks[index], opts) && tracks[index].name === track.name ? index : tracks.findIndex(t => t.name === track.name && unavailableReasonFor(t, opts));
    if (at < 0) continue;
    const rep = sameTitleReplacement(tracks[at], taken);
    if (rep) {
      replaceInFocus(at, demoUriFor(rep));
      taken.add(creatorKey(rep));
    } else {
      const victim = tracks[at];
      let removedOnce = false;
      removeFromFocus(t => {
        if (removedOnce || t !== victim && !(t.name === victim.name && unavailableReasonFor(t, opts))) return false;
        removedOnce = true;
        return true;
      });
    }
  }
  return bad.length;
}

function addDemoUnavailableToCreator() {
  const sample = DEMO_CATALOG.find(t => t.is_playable === false);
  if (!sample) return;
  pushCreatorUndo();
  state.creatorSelected = [...state.creatorSelected, { ...sample }];
  creatorDemoUnavailableAdded = true;
  renderCreatorSelected();
}

/* ---------- Organizer health check: replace unavailable ---------- */


function renderOrganizerUnavailable() {
  const wrap = $("#org-health-alerts");
  if (!wrap || !state.orgPlaylistId) return;
  const old = wrap.querySelector(".org-unavail-block");
  if (old) old.remove();
  const bad = findUnavailable(state.orgTracks, b5UnavailableOpts());
  const block = document.createElement("div");
  block.className = "org-unavail-block";
  let html = "";
  if (bad.length) {
    html += unavailableRowsHtml("org", state.orgTracks);
  } else {
    // Keep the existing red alert if detectUnavailableTracks found something we don't.
  }
  if (orgUndoTracks && orgUndoTracks.id === state.orgPlaylistId) {
    html += '<p class="creator-hint" style="margin:0;">Replaced a song. <button class="btn-link" type="button" data-org-replace-undo>Undo</button></p>';
  }
  if (state.orgHasPendingOrder) return;
  block.innerHTML = html;
  if (html) wrap.appendChild(block);
}

/* ---------- Events ---------- */

function wireBatch5Events() {
  const grid = $("#library-grid");
  grid.addEventListener("change", (e) => {
    const cb = e.target.closest("[data-lib-select]");
    if (!cb) return;
    if (cb.checked) librarySelection.add(cb.dataset.libSelect);
    else librarySelection.delete(cb.dataset.libSelect);
    const card = cb.closest(".pl-card");
    if (card) card.classList.toggle("is-picked", cb.checked);
    renderLibraryBulkBar();
  });
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-refresh-order]");
    if (btn) refreshPlaylistOrderById(btn.dataset.refreshOrder);
  });
  const bar = $("#library-bulk-bar");
  bar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lib-bulk]");
    if (!btn) return;
    const a = btn.dataset.libBulk;
    if (a === "all") { libraryVisibleIds.forEach(id => librarySelection.add(id)); renderLibrary(); }
    else if (a === "clear") { librarySelection.clear(); renderLibrary(); }
    else if (a === "add" || a === "remove" || a === "category") { libraryBulkPanel = libraryBulkPanel === a ? "" : a; renderLibraryBulkBar(); }
    else if (a === "apply-add") runLibraryBulkAdd();
    else if (a === "apply-remove") runLibraryBulkRemove();
    else if (a === "apply-category") runLibraryBulkCategory();
    else if (a === "undo") undoLibraryBulk();
  });
  const status = $("#library-bulk-status");
  status.addEventListener("click", (e) => {
    if (e.target.closest("[data-lib-bulk='undo']")) undoLibraryBulk();
    if (e.target.closest("[data-refresh-undo]")) undoRefreshOrder();
  });
  const orgRefresh = $("#btn-org-refresh-order");
  if (orgRefresh) orgRefresh.addEventListener("click", () => refreshPlaylistOrderById(state.orgPlaylistId));

  document.addEventListener("click", async (e) => {
    const open = e.target.closest("[data-replace-open]");
    if (open) {
      const key = open.dataset.replaceOpen;
      if (replacePickers.has(key)) replacePickers.delete(key);
      else { replacePickers.clear(); replacePickers.set(key, { query: "" }); }
      rerenderReplaceSpots();
      return;
    }
    const cancel = e.target.closest("[data-replace-cancel]");
    if (cancel) {
      replacePickers.delete(cancel.dataset.replaceCancel);
      rerenderReplaceSpots();
      return;
    }
    const pick = e.target.closest("[data-replace-pick]");
    if (pick) {
      const key = pick.dataset.replacePick;
      const [where, idxStr] = key.split(":");
      const index = Number(idxStr);
      const st = replacePickers.get(key) || { query: "" };
      const tracks = b5TracksFor(where);
      const track = tracks[index];
      if (!track) return;
      const choices = replacementChoices(track, { catalog: b5Catalog(), favorites: b5Favorites(), query: st.query, isBlocked: b5Blocked }).slice(0, 12);
      const choice = choices[Number(pick.dataset.replaceChoice)];
      if (!choice) return;
      replacePickers.delete(key);
      if (where === "org") orgUndoTracks = { id: state.orgPlaylistId, tracks: state.orgTracks.map(t => ({ ...t })) };
      await applyReplacement(where, index, choice.track);
      rerenderReplaceSpots();
      return;
    }
    const orgUndo = e.target.closest("[data-org-replace-undo]");
    if (orgUndo && orgUndoTracks) {
      const u = orgUndoTracks;
      orgUndoTracks = null;
      await applyOrganizerTrackSequence(u.tracks, "Undid song replacement");
      return;
    }
    const fix = e.target.closest("[data-fc-fix]");
    if (fix) return runFinalFix(fix.dataset.fcKind, fix.dataset.fcFix);
    const fixAll = e.target.closest("[data-fc-fix-all]");
    if (fixAll) return runFinalFixAll(fixAll.dataset.fcFixAll);
    const fcUndo = e.target.closest("[data-fc-undo]");
    if (fcUndo) return undoFinalCheck(fcUndo.dataset.fcUndo);
    if (e.target.closest("[data-fc-demo-unavailable]")) return addDemoUnavailableToCreator();
  });

  document.addEventListener("input", (e) => {
    const s = e.target.closest("[data-replace-search]");
    if (!s) return;
    const key = s.dataset.replaceSearch;
    replacePickers.set(key, { query: s.value });
    const picker = s.closest(".replace-picker");
    const [where, idxStr] = key.split(":");
    const track = b5TracksFor(where)[Number(idxStr)];
    if (!picker || !track) return;
    const tmp = document.createElement("div");
    tmp.innerHTML = replacePickerHtml(where, Number(idxStr), track);
    const fresh = tmp.firstElementChild;
    picker.querySelector(".replace-choices").innerHTML = fresh.querySelector(".replace-choices").innerHTML;
  });

  for (const id of ["#cr-name", "#focus-pl-name"]) {
    const el = $(id);
    if (el) el.addEventListener("input", () => { renderFinalCheck("creator"); renderFinalCheck("focus"); });
  }
  const target = $("#creator-save-target");
  if (target) target.addEventListener("change", () => renderFinalCheck("creator"));
}

function rerenderReplaceSpots() {
  renderOrganizerWorkspace();
  renderFinalCheck("creator");
  renderFinalCheck("focus");
}

function initBatch5() {
  const renderLib = renderLibrary;
  wireBatch5Events();
  renderLibrary();
  renderCreatorSelected();
  renderOrganizerWorkspace();
  renderFinalCheck("creator");
  renderFinalCheck("focus");
  void renderLib;
}


/* ==================== BATCH 6 ==================== */
/* Keyboard shortcuts, playlist covers, shareable summary card and streaming party post helper. */

const b6PendingCover = { creator: null, focus: null };
const b6SavedIds = { creator: null, focus: null };
const b6Cover = { kind: "creator", mode: "design", theme: "muse-gold", upload: null, dataUrl: "" };
const b6Share = { kind: "creator", theme: "dark" };
const b6Post = { kind: "creator", mode: "single", variant: 0, draft: null };
const orgUndoStack = [];
const orgRedoStack = [];
let orgHistoryBusy = false;

function b6Slug(name) {
  return slugifyFilename(fixWhoCaps(name || "playlist"), "x").replace(/\.x$/, "") || "playlist";
}

function b6DownloadUrl(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function b6CanvasBlob(canvas, type, quality) {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality));
}

/** Everything the Batch 6 tools need to know about the playlist in one view. */
function b6Context(kind) {
  if (kind === "focus") {
    const preview = state.focusPreview;
    const tracks = preview && Array.isArray(preview.tracks) ? preview.tracks : [];
    const name = (($("#focus-pl-name") && $("#focus-pl-name").value) || "").trim() || "Track Focus Playlist";
    let focus = null;
    const fb = preview && Array.isArray(preview.focusBreakdown) ? preview.focusBreakdown.filter(f => f && f.name) : [];
    if (fb.length) {
      const top = [...fb].sort((a, b) => (b.copies || 0) - (a.copies || 0))[0];
      focus = { name: fixWhoCaps(top.name), copies: Number(top.copies) || 0 };
    } else if (state.focusItems && state.focusItems.length) {
      const it = state.focusItems[0];
      if (it && it.track) focus = { name: trackDisplayTitle(it.track), copies: Number(it.copies) || 0 };
    }
    const targetMode = $("#focus-target-mode") ? $("#focus-target-mode").value : "new";
    const existingId = $("#focus-existing-select") ? $("#focus-existing-select").value : "";
    const savedId = targetMode !== "new" && existingId ? existingId : b6SavedIds.focus;
    return { kind, label: "Track Focus", name, tracks, focus, savedId: savedId || null };
  }
  if (kind === "org") {
    const pl = state.playlists.find(p => p.id === state.orgPlaylistId);
    const name = (($("#org-name") && $("#org-name").value) || "").trim() || (pl ? pl.name : "");
    return { kind, label: "Organizer", name, tracks: state.orgPlaylistId ? (state.orgTracks || []) : [], focus: null, savedId: state.orgPlaylistId || null, playlist: pl || null };
  }
  const name = (($("#cr-name") && $("#cr-name").value) || "").trim();
  return { kind: "creator", label: "Playlist Creator", name, tracks: state.creatorSelected || [], focus: null, savedId: b6SavedIds.creator };
}

function b6Duration(tracks) {
  return (tracks || []).reduce((s, t) => s + (Number(t && t.duration_ms) || 0), 0);
}

/* ---------- 18. Keyboard shortcuts ---------- */

function renderShortcutsList() {
  const dl = $("#shortcuts-list");
  if (!dl || dl.childElementCount) return;
  const kbd = (keys) => keys.map(k => "<kbd>" + esc(k) + "</kbd>").join(" ");
  dl.innerHTML = SHORTCUT_LIST.map(s =>
    "<dt>" + kbd(s.keys) + (s.alt ? ' <span class="shortcuts-or">or</span> ' + kbd(s.alt) : "") + "</dt><dd>" + esc(s.label) + "</dd>"
  ).join("");
}

function toggleShortcutsModal(forceOpen) {
  const el = $("#modal-shortcuts");
  if (!el) return;
  const open = el.classList.contains("open");
  if (open && forceOpen !== true) { closeModal("modal-shortcuts"); return; }
  renderShortcutsList();
  openModal("modal-shortcuts");
}

function closeTopModal() {
  const open = $$(".modal-backdrop.open");
  if (!open.length) return false;
  const top = open[open.length - 1];
  if (top.id === "modal-confirm") {
    closeModal("modal-confirm");
    if (confirmResolver) { confirmResolver(false); confirmResolver = null; }
    return true;
  }
  closeModal(top.id);
  return true;
}

function b6Undo() {
  const v = state.activeView;
  if (v === "creator") {
    if (!state.creatorUndo.length) return toast("Nothing to undo in Playlist Creator.", "info");
    return undoCreatorChange();
  }
  if (v === "focus") {
    if (!focusSupportUndo.length) return toast("Nothing to undo in Track Focus.", "info");
    return undoFocusSupport();
  }
  if (v === "organizer") return undoOrganizerChange();
  toast("Undo works in Playlist Creator, Track Focus and Organizer.", "info");
}

function b6Redo() {
  const v = state.activeView;
  if (v === "creator") {
    if (!creatorRedo.length) return toast("Nothing to redo in Playlist Creator.", "info");
    return redoCreatorChange();
  }
  if (v === "focus") {
    if (!focusSupportRedo.length) return toast("Nothing to redo in Track Focus.", "info");
    return redoFocusSupport();
  }
  if (v === "organizer") return redoOrganizerChange();
  toast("Redo works in Playlist Creator, Track Focus and Organizer.", "info");
}

function b6FocusSearch() {
  const v = state.activeView;
  if (v === "dashboard") switchView("library");
  const sel = SEARCH_BOX_FOR_VIEW[v] || "#lib-search";
  const el = $(sel);
  if (!el) return;
  el.focus();
  if (typeof el.select === "function") el.select();
}

function handleStudioShortcut(e) {
  const target = e.target;
  const action = shortcutForEvent(e, target);
  if (!action) return;
  const modalOpen = $$(".modal-backdrop.open").length > 0;
  if (action.type === "escape") {
    if (closeTopModal()) e.preventDefault();
    return;
  }
  if (action.type === "help" && $("#modal-shortcuts") && $("#modal-shortcuts").classList.contains("open")) {
    e.preventDefault();
    closeModal("modal-shortcuts");
    return;
  }
  if (modalOpen) return;
  if (action.type === "help") { e.preventDefault(); toggleShortcutsModal(true); return; }
  if (action.type === "undo") { e.preventDefault(); b6Undo(); return; }
  if (action.type === "redo") { e.preventDefault(); b6Redo(); return; }
  if (action.type === "search") { e.preventDefault(); b6FocusSearch(); return; }
  if (action.type === "tab") { e.preventDefault(); switchView(action.view); }
}

/* Organizer undo/redo: remember the track list before each saved change. */
async function undoOrganizerChange() {
  const top = orgUndoStack[orgUndoStack.length - 1];
  if (!top || top.id !== state.orgPlaylistId) return toast("Nothing to undo in Organizer.", "info");
  orgUndoStack.pop();
  orgRedoStack.push({ id: top.id, tracks: state.orgTracks.map(t => ({ ...t })) });
  orgHistoryBusy = true;
  try {
    await applyOrganizerTrackSequence(top.tracks, "Undid the last Organizer change");
  } finally {
    orgHistoryBusy = false;
  }
}

async function redoOrganizerChange() {
  const top = orgRedoStack[orgRedoStack.length - 1];
  if (!top || top.id !== state.orgPlaylistId) return toast("Nothing to redo in Organizer.", "info");
  orgRedoStack.pop();
  orgUndoStack.push({ id: top.id, tracks: state.orgTracks.map(t => ({ ...t })) });
  orgHistoryBusy = true;
  try {
    await applyOrganizerTrackSequence(top.tracks, "Redid the Organizer change");
  } finally {
    orgHistoryBusy = false;
  }
}

/* ---------- 19. Playlist covers ---------- */

function b6CoverTargetText(ctx) {
  if (ctx.kind === "org") {
    return ctx.savedId ? 'Cover for "' + fixWhoCaps(ctx.name || "this playlist") + '". Apply saves it to this playlist.' : "Pick a playlist in Organizer first.";
  }
  if (ctx.savedId) return 'Cover for "' + fixWhoCaps(ctx.name || "this playlist") + '". Apply saves it to the playlist you saved.';
  return "Apply keeps this cover and adds it to the playlist when you save it to Spotify.";
}

function renderCoverThemes() {
  const wrap = $("#cover-theme-list");
  if (!wrap) return;
  wrap.innerHTML = COVER_THEMES.map(t =>
    '<button type="button" class="cover-theme-btn' + (t.id === b6Cover.theme ? " is-active" : "") + '" data-cover-theme="' + t.id + '" aria-pressed="' + (t.id === b6Cover.theme) + '">' +
    '<span class="cover-theme-swatch" style="background:linear-gradient(135deg,' + t.bg + ',' + t.bg2 + ');border-color:' + t.accent + '"></span>' + esc(t.name) + "</button>"
  ).join("");
}

function setCoverMode(mode) {
  b6Cover.mode = mode === "upload" ? "upload" : "design";
  $$("[data-cover-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.coverMode === b6Cover.mode)));
  $("#cover-design-panel").hidden = b6Cover.mode !== "design";
  $("#cover-upload-panel").hidden = b6Cover.mode !== "upload";
}

async function renderCoverPreview() {
  const canvas = $("#cover-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const note = $("#cover-size-note");
  if (b6Cover.mode === "upload") {
    if (!b6Cover.upload) {
      ctx.fillStyle = "#e8e3d6";
      ctx.fillRect(0, 0, 600, 600);
      ctx.fillStyle = "#5a5f6b";
      ctx.font = "600 34px Inter, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Choose an image to see it here", 300, 310);
      ctx.textAlign = "left";
      b6Cover.dataUrl = "";
      if (note) note.textContent = "";
      return;
    }
    const img = b6Cover.upload;
    const c = centerCropRect(img.naturalWidth || img.width, img.naturalHeight || img.height);
    ctx.drawImage(img, c.sx, c.sy, c.side, c.side, 0, 0, 600, 600);
  } else {
    drawCoverDesign(ctx, { theme: b6Cover.theme, name: $("#cover-name").value, subtitle: $("#cover-subtitle").value });
  }
  let q = 0.92;
  let url = canvas.toDataURL("image/jpeg", q);
  while (!checkCoverPayload(url).ok && q > 0.4) {
    q -= 0.08;
    url = canvas.toDataURL("image/jpeg", q);
  }
  b6Cover.dataUrl = url;
  const check = checkCoverPayload(url);
  if (note) note.textContent = check.ok ? "JPG, 600 × 600, about " + Math.max(1, Math.round(check.bytes / 1024)) + " KB" : check.reason;
}

function openCoverModal(kind) {
  const info = b6Context(kind);
  b6Cover.kind = kind;
  const pending = kind !== "org" ? b6PendingCover[kind] : null;
  $("#cover-name").value = fixWhoCaps(info.name || "");
  $("#cover-subtitle").value = defaultCoverSubtitle({ count: info.tracks.length, durationMs: b6Duration(info.tracks), focusName: info.focus ? info.focus.name : "" });
  $("#cover-target-note").textContent = b6CoverTargetText(info);
  $("#cover-status").textContent = pending ? "You already picked a cover for this playlist. It goes on when you save." : "";
  if (pending && pending.theme) b6Cover.theme = pending.theme;
  setCoverMode(pending && pending.mode === "upload" ? "upload" : "design");
  if (pending && pending.mode === "upload") b6Cover.upload = pending.upload || b6Cover.upload;
  renderCoverThemes();
  openModal("modal-cover");
  if (pending && pending.dataUrl && !(pending.mode === "upload" && !b6Cover.upload)) {
    // Show the cover that was already applied.
    const img = new Image();
    img.onload = () => {
      const c = $("#cover-canvas").getContext("2d");
      c.drawImage(img, 0, 0, 600, 600);
      b6Cover.dataUrl = pending.dataUrl;
      $("#cover-size-note").textContent = "JPG, 600 × 600, about " + Math.max(1, Math.round(checkCoverPayload(pending.dataUrl).bytes / 1024)) + " KB";
    };
    img.src = pending.dataUrl;
  } else {
    renderCoverPreview();
  }
}

function loadCoverFile(file) {
  if (!file) return;
  if (!/^image\//.test(file.type || "")) {
    $("#cover-status").textContent = "That file isn't an image. Pick a JPG or PNG.";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      b6Cover.upload = img;
      setCoverMode("upload");
      $("#cover-status").textContent = "";
      renderCoverPreview();
    };
    img.onerror = () => { $("#cover-status").textContent = "That image couldn't be opened. Try another one."; };
    img.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}

async function uploadCoverToPlaylist(playlistId, dataUrl) {
  const check = checkCoverPayload(dataUrl);
  if (!check.ok) throw new Error(check.reason);
  if (!state.client || typeof state.client.uploadPlaylistCoverImage !== "function") throw new Error("Cover upload isn't available right now.");
  return state.client.uploadPlaylistCoverImage(playlistId, dataUrl);
}

async function applyCover() {
  const kind = b6Cover.kind;
  if (b6Cover.mode === "upload" && !b6Cover.upload) return toast("Choose an image first.", "error");
  await renderCoverPreview();
  const dataUrl = b6Cover.dataUrl;
  const check = checkCoverPayload(dataUrl);
  if (!check.ok) return toast(check.reason, "error");
  const info = b6Context(kind);
  const record = { dataUrl, mode: b6Cover.mode, theme: b6Cover.theme, upload: b6Cover.upload };
  if (state.mode === "offline") {
    if (kind !== "org") b6PendingCover[kind] = record;
    $("#cover-status").textContent = "You're offline so the cover can't go to Spotify. Use Download cover (JPG) to keep it.";
    return;
  }
  if (info.savedId) {
    try {
      await uploadCoverToPlaylist(info.savedId, dataUrl);
      if (kind !== "org") b6PendingCover[kind] = null;
      await loadPlaylists();
      renderLibrary();
      $("#cover-status").textContent = 'Cover saved to "' + fixWhoCaps(info.name || "the playlist") + '".';
      toast("Cover saved to the playlist.", "success");
    } catch (err) {
      $("#cover-status").textContent = err.message;
      toast(err.message, "error");
    }
    return;
  }
  if (kind === "org") return toast("Pick a playlist in Organizer first.", "error");
  b6PendingCover[kind] = record;
  $("#cover-status").textContent = "Cover ready. It goes on the playlist when you save it to Spotify.";
  toast("Cover ready. It goes on when you save.", "success");
}

async function clearCover() {
  const kind = b6Cover.kind;
  const info = b6Context(kind);
  if (kind !== "org") b6PendingCover[kind] = null;
  b6Cover.upload = null;
  const file = $("#cover-file");
  if (file) file.value = "";
  if (info.savedId && state.client && typeof state.client.getPlaylistCoverImage === "function") {
    try {
      const had = await state.client.getPlaylistCoverImage(info.savedId);
      if (had && typeof state.client.clearPlaylistCoverImage === "function") {
        await state.client.clearPlaylistCoverImage(info.savedId);
        await loadPlaylists();
        renderLibrary();
      }
    } catch { /* demo only */ }
  }
  setCoverMode("design");
  await renderCoverPreview();
  $("#cover-status").textContent = "Cover cleared.";
}

/** Called after Creator or Track Focus saves a playlist. */
async function b6ApplyPendingCover(kind, playlistId) {
  const pending = b6PendingCover[kind];
  if (!playlistId) return;
  b6SavedIds[kind] = playlistId;
  if (!pending) return;
  try {
    await uploadCoverToPlaylist(playlistId, pending.dataUrl);
    b6PendingCover[kind] = null;
    await loadPlaylists();
    renderLibrary();
    toast("Added your cover to the playlist.", "success");
  } catch (err) {
    toast("The playlist was saved, but the cover didn't upload: " + err.message, "error");
  }
}

/* ---------- 21. Share card ---------- */

function renderShareCard() {
  const canvas = $("#share-card-canvas");
  if (!canvas) return;
  const info = b6Context(b6Share.kind);
  const data = shareCardData({
    name: info.name,
    tracks: info.tracks,
    isJimin: trackIsJimin,
    titleFn: trackDisplayTitle,
    focus: b6Share.kind === "focus" ? info.focus : null
  });
  drawShareCard(canvas.getContext("2d"), data, b6Share.theme);
  $("#btn-share-card-theme").textContent = b6Share.theme === "dark" ? "Light card" : "Dark card";
  b6Share.name = info.name;
}

function openShareCard(kind) {
  b6Share.kind = kind;
  $("#share-card-status").textContent = "";
  openModal("modal-share-card");
  renderShareCard();
}

async function downloadShareCard() {
  const canvas = $("#share-card-canvas");
  const blob = await b6CanvasBlob(canvas, "image/png");
  if (!blob) return toast("Couldn't make the PNG.", "error");
  const url = URL.createObjectURL(blob);
  b6DownloadUrl(url, b6Slug(b6Share.name) + "-share-card.png");
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  $("#share-card-status").textContent = "PNG downloaded (1200 × 675).";
}

async function copyShareCard() {
  const status = $("#share-card-status");
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.write !== "function" || typeof window.ClipboardItem !== "function") {
      throw new Error("unsupported");
    }
    const blob = await b6CanvasBlob($("#share-card-canvas"), "image/png");
    await navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]);
    status.textContent = "Image copied. Paste it into your post.";
    toast("Share card copied.", "success");
  } catch {
    status.textContent = "Your browser won't let this page copy images so use Download PNG instead.";
    toast("Copying images isn't available here. Use Download PNG instead.", "info");
  }
}

/* ---------- 25. Post helper ---------- */

function b6PostLinkFor(info) {
  if (info.kind === "org" && info.playlist) return spotifyPlaylistLink(info.playlist);
  if (info.savedId) {
    const pl = state.playlists.find(p => p.id === info.savedId);
    if (pl) return spotifyPlaylistLink(pl);
  }
  return "";
}

function renderPostHelper() {
  const info = b6Context(b6Post.kind);
  const draft = buildPartyPost({
    name: info.name,
    count: info.tracks.length,
    durationMs: b6Duration(info.tracks),
    focus: b6Post.kind === "focus" ? info.focus : null,
    link: $("#post-link").value,
    mode: b6Post.mode,
    variant: b6Post.variant
  });
  b6Post.draft = draft;
  $$("[data-post-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.postMode === b6Post.mode)));
  const thread = b6Post.mode === "thread";
  $("#post-single-wrap").hidden = thread;
  $("#post-thread-wrap").hidden = !thread;
  $("#btn-post-copy-main").hidden = !thread;
  $("#btn-post-copy-reply").hidden = !thread;
  $("#btn-post-copy").textContent = thread ? "Copy thread" : "Copy post";
  const countText = (n) => n + " / 280 characters" + (n > 280 ? " (too long for X)" : "");
  if (thread) {
    $("#post-text-main").value = draft.main;
    $("#post-text-reply").value = draft.reply;
    $("#post-count-main").textContent = countText(draft.mainLength);
    $("#post-count-reply").textContent = countText(draft.replyLength);
    $("#post-count-main").classList.toggle("is-over", draft.mainLength > 280);
    $("#post-count-reply").classList.toggle("is-over", draft.replyLength > 280);
  } else {
    $("#post-text-single").value = draft.text;
    $("#post-count-single").textContent = countText(draft.length);
    $("#post-count-single").classList.toggle("is-over", draft.length > 280);
  }
  const typed = ($("#post-link").value || "").trim();
  $("#post-status").textContent = typed && !normalizePlaylistLink(typed)
    ? "That doesn't look like a Spotify playlist link so the post uses jimerica.net/playlists for now."
    : "Version " + (draft.variant + 1) + " of " + POST_VARIATION_COUNT + ". Links count as 23 characters on X.";
}

function openPostHelper(kind) {
  b6Post.kind = kind;
  b6Post.variant = 0;
  const info = b6Context(kind);
  $("#post-link").value = b6PostLinkFor(info);
  openModal("modal-post-helper");
  renderPostHelper();
}

function b6ThreadText(d) {
  return d.main + "\n\n" + d.reply;
}

/* ---------- Wiring ---------- */

function wireBatch6Events() {
  document.addEventListener("keydown", handleStudioShortcut);
  const sb = $("#btn-shortcuts");
  if (sb) sb.addEventListener("click", () => toggleShortcutsModal());

  document.addEventListener("click", (e) => {
    const cover = e.target.closest("[data-b6-cover]");
    if (cover) { openCoverModal(cover.dataset.b6Cover); return; }
    const share = e.target.closest("[data-b6-share]");
    if (share) { openShareCard(share.dataset.b6Share); return; }
    const post = e.target.closest("[data-b6-post]");
    if (post) { openPostHelper(post.dataset.b6Post); return; }
    const mode = e.target.closest("[data-cover-mode]");
    if (mode) { setCoverMode(mode.dataset.coverMode); renderCoverPreview(); return; }
    const theme = e.target.closest("[data-cover-theme]");
    if (theme) { b6Cover.theme = theme.dataset.coverTheme; renderCoverThemes(); renderCoverPreview(); return; }
    const pm = e.target.closest("[data-post-mode]");
    if (pm) { b6Post.mode = pm.dataset.postMode === "thread" ? "thread" : "single"; renderPostHelper(); }
  });

  $("#cover-file").addEventListener("change", (e) => loadCoverFile(e.target.files && e.target.files[0]));
  $("#cover-name").addEventListener("input", () => renderCoverPreview());
  $("#cover-subtitle").addEventListener("input", () => renderCoverPreview());
  $("#btn-cover-apply").addEventListener("click", applyCover);
  $("#btn-cover-clear").addEventListener("click", clearCover);
  $("#btn-cover-download").addEventListener("click", async () => {
    if (b6Cover.mode === "upload" && !b6Cover.upload) return toast("Choose an image first.", "error");
    await renderCoverPreview();
    if (!b6Cover.dataUrl) return;
    b6DownloadUrl(b6Cover.dataUrl, b6Slug($("#cover-name").value || b6Context(b6Cover.kind).name) + "-cover.jpg");
    $("#cover-status").textContent = "Cover downloaded as a JPG.";
  });

  $("#btn-share-card-theme").addEventListener("click", () => {
    b6Share.theme = b6Share.theme === "dark" ? "light" : "dark";
    renderShareCard();
  });
  $("#btn-share-card-download").addEventListener("click", downloadShareCard);
  $("#btn-share-card-copy").addEventListener("click", copyShareCard);

  $("#post-link").addEventListener("input", renderPostHelper);
  $("#btn-post-another").addEventListener("click", () => {
    b6Post.variant = (b6Post.variant + 1) % POST_VARIATION_COUNT;
    renderPostHelper();
  });
  $("#btn-post-copy").addEventListener("click", () => {
    const d = b6Post.draft;
    if (!d) return;
    if (d.mode === "thread") copyTextToClipboard(b6ThreadText(d), "Thread copied");
    else copyTextToClipboard(d.text, "Post copied");
  });
  $("#btn-post-copy-main").addEventListener("click", () => { if (b6Post.draft) copyTextToClipboard(b6Post.draft.main, "Main post copied"); });
  $("#btn-post-copy-reply").addEventListener("click", () => { if (b6Post.draft) copyTextToClipboard(b6Post.draft.reply, "Reply copied"); });
}

function initBatch6() {
  // Remember Organizer track lists so Ctrl/Cmd+Z can undo saved changes.
  const originalApply = applyOrganizerTrackSequence;
  applyOrganizerTrackSequence = async function (newTracks, actionSummary) {
    const id = state.orgPlaylistId;
    const before = (state.orgTracks || []).map(t => ({ ...t }));
    if (!orgHistoryBusy && id) {
      orgUndoStack.push({ id, tracks: before });
      if (orgUndoStack.length > 20) orgUndoStack.shift();
      orgRedoStack.length = 0;
    }
    return originalApply(newTracks, actionSummary);
  };
  wireBatch6Events();
}
