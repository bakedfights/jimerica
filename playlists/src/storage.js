/**
 * Local metadata store for custom categories, playlist dates, backup history, and Client ID.
 * Spotify playlists do not support custom categories natively, so these live in localStorage.
 */

const KEYS = {
  clientId: "sps_client_id_v1",
  categories: "sps_categories_v1",
  playlistMeta: "sps_playlist_meta_v1",
  backups: "sps_backups_v1",
  activity: "sps_activity_v1",
  theme: "sps_theme_v1"
};

const DEFAULT_CATEGORIES = ["Streaming Focus", "Daily Rotation", "Mood & Chill", "Archives"];

function safeRead(storage, key, fallback) {
  if (!storage) return structuredClone(fallback);
  try {
    const raw = storage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function safeWrite(storage, key, value) {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

export class StudioStore {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
  }

  getClientId() {
    if (!this.storage) return "";
    return this.storage.getItem(KEYS.clientId) || "";
  }

  setClientId(id) {
    if (!this.storage) return;
    const cleaned = String(id || "").trim();
    if (cleaned) this.storage.setItem(KEYS.clientId, cleaned);
    else this.storage.removeItem(KEYS.clientId);
  }

  getCategories() {
    return safeRead(this.storage, KEYS.categories, DEFAULT_CATEGORIES);
  }

  addCategory(name) {
    const cleaned = String(name || "").trim();
    if (!cleaned) return this.getCategories();
    const list = this.getCategories();
    if (!list.some(c => c.toLowerCase() === cleaned.toLowerCase())) {
      list.push(cleaned);
      safeWrite(this.storage, KEYS.categories, list);
    }
    return list;
  }

  removeCategory(name) {
    const list = this.getCategories().filter(c => c !== name);
    safeWrite(this.storage, KEYS.categories, list);
    const meta = this.getAllPlaylistMeta();
    let changed = false;
    for (const id of Object.keys(meta)) {
      if (Array.isArray(meta[id].categories) && meta[id].categories.includes(name)) {
        meta[id].categories = meta[id].categories.filter(c => c !== name);
        changed = true;
      }
    }
    if (changed) safeWrite(this.storage, KEYS.playlistMeta, meta);
    return list;
  }

  getAllPlaylistMeta() {
    return safeRead(this.storage, KEYS.playlistMeta, {});
  }

  getPlaylistMeta(playlistId) {
    const all = this.getAllPlaylistMeta();
    return all[playlistId] || { categories: [], createdAt: null, modifiedAt: null, lastSnapshotId: null };
  }

  upsertPlaylistMeta(playlistId, patch) {
    const all = this.getAllPlaylistMeta();
    const current = all[playlistId] || {
      categories: [],
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString(),
      lastSnapshotId: null
    };
    const next = {
      ...current,
      ...patch,
      modifiedAt: patch.modifiedAt || new Date().toISOString()
    };
    all[playlistId] = next;
    safeWrite(this.storage, KEYS.playlistMeta, all);
    return next;
  }

  syncPlaylistSnapshot(playlist) {
    const all = this.getAllPlaylistMeta();
    const existing = all[playlist.id];
    const now = new Date().toISOString();
    if (!existing) {
      all[playlist.id] = {
        categories: [],
        createdAt: playlist.createdAt || now,
        modifiedAt: playlist.modifiedAt || now,
        lastSnapshotId: playlist.snapshot_id || null
      };
      safeWrite(this.storage, KEYS.playlistMeta, all);
      return all[playlist.id];
    }
    if (playlist.snapshot_id && existing.lastSnapshotId && existing.lastSnapshotId !== playlist.snapshot_id) {
      existing.lastSnapshotId = playlist.snapshot_id;
      existing.modifiedAt = now;
      safeWrite(this.storage, KEYS.playlistMeta, all);
    }
    return existing;
  }

  getBackups() {
    return safeRead(this.storage, KEYS.backups, []);
  }

  saveBackupRecord(backupObj) {
    const list = this.getBackups();
    list.unshift({
      id: `bkp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      exportedAt: backupObj.exportedAt,
      playlistId: backupObj.playlist.id || null,
      name: backupObj.playlist.name,
      trackCount: backupObj.tracks.length,
      data: backupObj
    });
    // Keep up to 25 local backup snapshots
    safeWrite(this.storage, KEYS.backups, list.slice(0, 25));
    return list[0];
  }

  deleteBackupRecord(id) {
    const list = this.getBackups().filter(b => b.id !== id);
    safeWrite(this.storage, KEYS.backups, list);
    return list;
  }

  getActivity() {
    return safeRead(this.storage, KEYS.activity, []);
  }

  logActivity(summary, detail = "") {
    const list = this.getActivity();
    list.unshift({
      at: new Date().toISOString(),
      summary,
      detail
    });
    safeWrite(this.storage, KEYS.activity, list.slice(0, 20));
    return list;
  }

  getTheme() {
    if (!this.storage) return "light";
    return this.storage.getItem(KEYS.theme) === "dark" ? "dark" : "light";
  }

  setTheme(theme) {
    if (!this.storage) return;
    this.storage.setItem(KEYS.theme, theme === "dark" ? "dark" : "light");
  }
}
