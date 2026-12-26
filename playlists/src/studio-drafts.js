/**
 * Autosaved drafts and personal templates for Playlist Creator and Track Focus.
 * Everything lives in localStorage on this device only. Pure helpers, no DOM.
 */

export const DRAFT_KEYS = {
  creator: "sps_draft_creator_v1",
  focus: "sps_draft_focus_v1"
};
export const TEMPLATES_KEY = "sps_user_templates_v1";
export const TEMPLATE_NAME_MAX = 60;
export const TEMPLATE_LIMIT = 50;
const DRAFT_VERSION = 1;

function safeStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

function readJson(storage, key) {
  const s = safeStorage(storage);
  if (!s) return null;
  try {
    const raw = s.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(storage, key, value) {
  const s = safeStorage(storage);
  if (!s) return false;
  try {
    s.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function removeKey(storage, key) {
  const s = safeStorage(storage);
  if (!s) return;
  try {
    s.removeItem(key);
  } catch {
    // ignore
  }
}

const str = (v) => (v == null ? "" : String(v));

/** Keep only the track fields the studio uses, so drafts stay small and safe to reload. */
export function cleanTrack(t) {
  if (!t || typeof t !== "object") return null;
  const name = str(t.name).trim();
  const uri = str(t.uri).trim();
  if (!name && !uri) return null;
  const out = {
    id: str(t.id),
    uri,
    name: name || "Untitled",
    artist: str(t.artist) || (Array.isArray(t.artists) ? t.artists.join(", ") : "") || "Unknown Artist",
    artists: Array.isArray(t.artists) ? t.artists.map(str) : [str(t.artist) || "Unknown Artist"],
    album: str(t.album),
    release_date: str(t.release_date),
    duration_ms: Number.isFinite(Number(t.duration_ms)) ? Math.max(0, Number(t.duration_ms)) : 0,
    is_playable: t.is_playable !== false,
    is_local: Boolean(t.is_local),
    image: typeof t.image === "string" && /^https:\/\//.test(t.image) ? t.image : ""
  };
  if (t.unavailableReason) out.unavailableReason = str(t.unavailableReason);
  if (t.fromJiminCatalog) out.fromJiminCatalog = true;
  if (t.role === "focus" || t.role === "support") out.role = t.role;
  if (t.locked === true) out.locked = true;
  return out;
}

const cleanTracks = (list) => (Array.isArray(list) ? list.map(cleanTrack).filter(Boolean) : []);

export function cleanCreatorDraft(d) {
  if (!d || typeof d !== "object") return null;
  return {
    tracks: cleanTracks(d.tracks),
    name: str(d.name),
    description: str(d.description),
    note: str(d.note),
    privacy: d.privacy === "true" ? "true" : "false",
    category: str(d.category),
    imported: d.imported && typeof d.imported === "object" && d.imported.id
      ? { id: str(d.imported.id), name: str(d.imported.name) }
      : null
  };
}

export function cleanFocusDraft(d) {
  if (!d || typeof d !== "object") return null;
  const items = Array.isArray(d.items)
    ? d.items.map(it => {
        const track = it && cleanTrack(it.track);
        if (!track) return null;
        const copies = Math.max(1, Math.min(200, Math.floor(Number(it.copies) || 1)));
        return { track, copies };
      }).filter(Boolean)
    : [];
  const spacing = ["0", "1", "2", "3", "4"].includes(str(d.spacing)) ? str(d.spacing) : "2";
  return {
    items,
    supporting: cleanTracks(d.supporting),
    placement: d.placement === "grouped" ? "grouped" : "distributed",
    spacing,
    cycle: d.cycle === "false" ? "false" : "true",
    name: str(d.name),
    description: str(d.description),
    privacy: d.privacy === "true" ? "true" : "false",
    customOrder: Array.isArray(d.customOrder) && d.customOrder.length ? cleanTracks(d.customOrder) : null
  };
}

const cleaners = { creator: cleanCreatorDraft, focus: cleanFocusDraft };

/** Stable text used to tell whether two setups are the same. */
export function draftSignature(kind, data) {
  const clean = cleaners[kind](data);
  return clean ? JSON.stringify(clean) : "";
}

export function creatorDraftHasWork(d) {
  const c = cleanCreatorDraft(d);
  if (!c) return false;
  return c.tracks.length > 0 || Boolean(c.description.trim()) || Boolean(c.note.trim()) ||
    (Boolean(c.name.trim()) && c.name.trim() !== "My New Playlist");
}

/** Load a stored draft. Returns { data, savedAt } or null. */
export function loadDraft(kind, storage) {
  const raw = readJson(storage, DRAFT_KEYS[kind]);
  if (!raw || typeof raw !== "object" || !raw.data) return null;
  const data = cleaners[kind](raw.data);
  if (!data) return null;
  return { data, savedAt: Number(raw.savedAt) || 0 };
}

export function saveDraft(kind, data, storage, now = Date.now()) {
  const clean = cleaners[kind](data);
  if (!clean) return false;
  return writeJson(storage, DRAFT_KEYS[kind], { v: DRAFT_VERSION, savedAt: now, data: clean });
}

export function clearDraft(kind, storage) {
  removeKey(storage, DRAFT_KEYS[kind]);
}

/** "3:42 PM" style time for the draft status line, in the viewer's own clock. */
export function draftTimeLabel(savedAt) {
  const d = new Date(Number(savedAt) || Date.now());
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Seoul" }) + " KST";
}

/* ---------------- Personal templates ---------------- */

export function cleanTemplateName(name) {
  return str(name).replace(/\s+/g, " ").trim().slice(0, TEMPLATE_NAME_MAX);
}

export function listTemplates(storage) {
  const raw = readJson(storage, TEMPLATES_KEY);
  if (!Array.isArray(raw)) return [];
  return raw.map(tp => {
    if (!tp || typeof tp !== "object") return null;
    const kind = tp.kind === "focus" ? "focus" : tp.kind === "creator" ? "creator" : null;
    const name = cleanTemplateName(tp.name);
    if (!kind || !name || !tp.id) return null;
    const data = cleaners[kind](tp.data);
    if (!data) return null;
    return { id: str(tp.id), name, kind, savedAt: Number(tp.savedAt) || 0, data };
  }).filter(Boolean);
}

function writeTemplates(list, storage) {
  return writeJson(storage, TEMPLATES_KEY, list);
}

function newId() {
  return "ut-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
}

/**
 * Save a personal template. A template with the same name and kind is replaced
 * (the old one is returned as "replaced" so it can be undone).
 */
export function saveTemplate({ name, kind, data }, storage, now = Date.now()) {
  const cleanName = cleanTemplateName(name);
  if (!cleanName) return { ok: false, error: "Give the template a name first." };
  if (kind !== "creator" && kind !== "focus") return { ok: false, error: "Unknown template type." };
  const clean = cleaners[kind](data);
  const list = listTemplates(storage);
  const idx = list.findIndex(tp => tp.kind === kind && tp.name.toLowerCase() === cleanName.toLowerCase());
  if (idx < 0 && list.length >= TEMPLATE_LIMIT) {
    return { ok: false, error: "You have " + TEMPLATE_LIMIT + " saved templates. Delete one to save another." };
  }
  const template = { id: idx >= 0 ? list[idx].id : newId(), name: cleanName, kind, savedAt: now, data: clean };
  let replaced = null;
  if (idx >= 0) {
    replaced = { template: list[idx], index: idx };
    list[idx] = template;
  } else {
    list.push(template);
  }
  if (!writeTemplates(list, storage)) return { ok: false, error: "Couldn't save the template on this device." };
  return { ok: true, template, replaced };
}

/** Delete a template and return it with its position so it can be restored. */
export function deleteTemplate(id, storage) {
  const list = listTemplates(storage);
  const index = list.findIndex(tp => tp.id === id);
  if (index < 0) return null;
  const [template] = list.splice(index, 1);
  writeTemplates(list, storage);
  return { template, index };
}

/** Put a deleted or replaced template back where it was. */
export function restoreTemplate(entry, storage) {
  if (!entry || !entry.template) return false;
  const list = listTemplates(storage).filter(tp => tp.id !== entry.template.id);
  const index = Math.max(0, Math.min(list.length, Number(entry.index) || 0));
  list.splice(index, 0, entry.template);
  return writeTemplates(list, storage);
}

export function templateSongCount(tp) {
  if (!tp || !tp.data) return 0;
  if (tp.kind === "focus") {
    return tp.data.items.reduce((s, it) => s + it.copies, 0) + tp.data.supporting.length;
  }
  return tp.data.tracks.length;
}
