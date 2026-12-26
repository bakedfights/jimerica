/**
 * Realistic in-memory Mock Spotify API & catalog for:
 * 1) Instant interactive Demo Mode (no Spotify login required)
 * 2) Offline quick-pick catalog (Jimin & general pop/K-pop tracks)
 * 3) Automated end-to-end tests of playlist creation, editing, sorting, merging & Track Focus
 */

import { normalizeTrack } from "./studio-logic.js?v=20261221-0821";

export const DEMO_CATALOG = [
  {
    id: "7tI8dRuH2Yc6RuoTjxo4dU",
    uri: "spotify:track:7tI8dRuH2Yc6RuoTjxo4dU",
    name: "WHO",
    artists: [{ name: "Jimin" }],
    album: { name: "MUSE", release_date: "2024-07-19", images: [] },
    duration_ms: 170887,
    is_playable: true
  },
  {
    id: "32lSgbCqRcIOyUSnfuUZEQ",
    uri: "spotify:track:32lSgbCqRcIOyUSnfuUZEQ",
    name: "WHO (WANDER ver.)",
    artists: [{ name: "Jimin" }],
    album: { name: "MUSE (WANDER ver.)", release_date: "2024-07-23", images: [] },
    duration_ms: 170887,
    is_playable: true
  },
  {
    id: "5wPnPIZS8wr4lPNLz4qvHK",
    uri: "spotify:track:5wPnPIZS8wr4lPNLz4qvHK",
    name: "WHO (WONDER ver.)",
    artists: [{ name: "Jimin" }],
    album: { name: "MUSE (WONDER ver.)", release_date: "2024-07-23", images: [] },
    duration_ms: 170887,
    is_playable: true
  },
  {
    id: "1yqdD2ScjkqvaNBUzPQ4vR",
    uri: "spotify:track:1yqdD2ScjkqvaNBUzPQ4vR",
    name: "WHO (Remixes ver.)",
    artists: [{ name: "Jimin" }],
    album: { name: "WHO (Remixes)", release_date: "2024-07-23", images: [] },
    duration_ms: 170887,
    is_playable: true
  },
  {
    id: "3Ua0m0YmEjrMi9XErKcNiR",
    uri: "spotify:track:3Ua0m0YmEjrMi9XErKcNiR",
    name: "Like Crazy",
    artists: [{ name: "Jimin" }],
    album: { name: "FACE", release_date: "2023-03-24", images: [] },
    duration_ms: 212241,
    is_playable: true
  },
  {
    id: "59hBR0BCtJsfIsV9VzcvUO",
    uri: "spotify:track:59hBR0BCtJsfIsV9VzcvUO",
    name: "Set Me Free Pt.2",
    artists: [{ name: "Jimin" }],
    album: { name: "FACE", release_date: "2023-03-17", images: [] },
    duration_ms: 200929,
    is_playable: true
  },
  {
    id: "0K69172222000000000001",
    uri: "spotify:track:0K69172222000000000001",
    name: "Be Mine",
    artists: [{ name: "Jimin" }],
    album: { name: "MUSE", release_date: "2024-07-19", images: [] },
    duration_ms: 207040,
    is_playable: true
  },
  {
    id: "0K69172222000000000002",
    uri: "spotify:track:0K69172222000000000002",
    name: "Smeraldo Garden Marching Band (feat. Loco)",
    artists: [{ name: "Jimin" }, { name: "Loco" }],
    album: { name: "MUSE", release_date: "2024-06-28", images: [] },
    duration_ms: 182000,
    is_playable: true
  },
  {
    id: "0K69172222000000000003",
    uri: "spotify:track:0K69172222000000000003",
    name: "Slow Dance (feat. Sofia Carson)",
    artists: [{ name: "Jimin" }, { name: "Sofia Carson" }],
    album: { name: "MUSE", release_date: "2024-07-19", images: [] },
    duration_ms: 188210,
    is_playable: true
  },
  {
    id: "0K69172222000000000004",
    uri: "spotify:track:0K69172222000000000004",
    name: "Rebirth (Intro)",
    artists: [{ name: "Jimin" }],
    album: { name: "MUSE", release_date: "2024-07-19", images: [] },
    duration_ms: 144500,
    is_playable: true
  },
  {
    id: "0K69172222000000000005",
    uri: "spotify:track:0K69172222000000000005",
    name: "Closer Than This",
    artists: [{ name: "Jimin" }],
    album: { name: "MUSE", release_date: "2023-12-22", images: [] },
    duration_ms: 223100,
    is_playable: true
  },
  {
    id: "0K69172222000000000006",
    uri: "spotify:track:0K69172222000000000006",
    name: "Face-off",
    artists: [{ name: "Jimin" }],
    album: { name: "FACE", release_date: "2023-03-24", images: [] },
    duration_ms: 229500,
    is_playable: true
  },
  {
    id: "0K69172222000000000007",
    uri: "spotify:track:0K69172222000000000007",
    name: "Alone",
    artists: [{ name: "Jimin" }],
    album: { name: "FACE", release_date: "2023-03-24", images: [] },
    duration_ms: 211300,
    is_playable: true
  },
  {
    id: "0K69172222000000000008",
    uri: "spotify:track:0K69172222000000000008",
    name: "Promise",
    artists: [{ name: "Jimin" }],
    album: { name: "Promise", release_date: "2018-12-30", images: [] },
    duration_ms: 150600,
    is_playable: true
  },
  {
    id: "0K69172222000000000009",
    uri: "spotify:track:0K69172222000000000009",
    name: "Christmas Love",
    artists: [{ name: "Jimin" }],
    album: { name: "Christmas Love", release_date: "2020-12-24", images: [] },
    duration_ms: 185200,
    is_playable: true
  },
  {
    id: "0K69172222000000000010",
    uri: "spotify:track:0K69172222000000000010",
    name: "Filter",
    artists: [{ name: "BTS" }, { name: "Jimin" }],
    album: { name: "MAP OF THE SOUL : 7", release_date: "2020-02-21", images: [] },
    duration_ms: 180221,
    is_playable: true
  },
  {
    id: "0K69172222000000000011",
    uri: "spotify:track:0K69172222000000000011",
    name: "Serendipity (Full Length Edition)",
    artists: [{ name: "BTS" }, { name: "Jimin" }],
    album: { name: "Love Yourself 結 'Answer'", release_date: "2018-08-24", images: [] },
    duration_ms: 277000,
    is_playable: true
  },
  {
    id: "0K69172222000000000012",
    uri: "spotify:track:0K69172222000000000012",
    name: "With you",
    artists: [{ name: "Jimin" }, { name: "HA SUNG WOON" }],
    album: { name: "Our Blues OST", release_date: "2022-04-24", images: [] },
    duration_ms: 201640,
    is_playable: true
  },
  {
    id: "0K69172222000000000013",
    uri: "spotify:track:0K69172222000000000013",
    name: "WHO (Acoustic Remix)",
    artists: [{ name: "Jimin" }],
    album: { name: "WHO (Remixes)", release_date: "2024-07-23", images: [] },
    duration_ms: 185900,
    is_playable: true
  },
  {
    id: "0K69172222000000000014",
    uri: "spotify:track:0K69172222000000000014",
    name: "Region-Locked Bonus Track (Demo)",
    artists: [{ name: "Archive Artist" }],
    album: { name: "Limited Edition", release_date: "2021-05-01", images: [] },
    duration_ms: 194000,
    is_playable: false,
    restrictions: { reason: "market" }
  },
  {
    id: "0K69172222000000000015",
    uri: "spotify:track:0K69172222000000000015",
    name: "Dynamite",
    artists: [{ name: "BTS" }],
    album: { name: "BE", release_date: "2020-08-21", images: [] },
    duration_ms: 199053,
    is_playable: true
  },
  {
    id: "0K69172222000000000016",
    uri: "spotify:track:0K69172222000000000016",
    name: "Kill Bill",
    artists: [{ name: "SZA" }],
    album: { name: "SOS", release_date: "2022-12-09", images: [] },
    duration_ms: 153946,
    is_playable: true
  },
  {
    id: "0K69172222000000000017",
    uri: "spotify:track:0K69172222000000000017",
    name: "Blinding Lights",
    artists: [{ name: "The Weeknd" }],
    album: { name: "After Hours", release_date: "2020-03-20", images: [] },
    duration_ms: 200040,
    is_playable: true
  },
  {
    id: "0K69172222000000000018",
    uri: "spotify:track:0K69172222000000000018",
    name: "Espresso",
    artists: [{ name: "Sabrina Carpenter" }],
    album: { name: "Short n' Sweet", release_date: "2024-04-11", images: [] },
    duration_ms: 175459,
    is_playable: true
  },
  {
    id: "0K69172222000000000019",
    uri: "spotify:track:0K69172222000000000019",
    name: "Birds of a Feather",
    artists: [{ name: "Billie Eilish" }],
    album: { name: "HIT ME HARD AND SOFT", release_date: "2024-05-17", images: [] },
    duration_ms: 210373,
    is_playable: true
  }
].map((t, i) => normalizeTrack(t, i));

export class MockSpotifyClient {
  constructor() {
    this.user = {
      id: "demo_jimerica",
      display_name: "Demo Listener (@JIMERICA)",
      image: "",
      uri: "spotify:user:demo_jimerica"
    };
    this.snapshotCounter = 10;
    this.playlists = new Map();
    this._seed();
  }

  _nextSnapshot() {
    this.snapshotCounter++;
    return `mock_snap_${this.snapshotCounter}`;
  }

  _seed() {
    const byName = (name) => DEMO_CATALOG.find(t => t.name === name);
    const seedPlaylists = [
      {
        id: "pl_who_focus",
        name: "WHO Daily Focus (Demo)",
        description: "Sample Track Focus playlist with intentional repeated copies of WHO spaced by MUSE & FACE tracks.",
        public: true,
        collaborative: false,
        owner: { id: this.user.id, display_name: this.user.display_name },
        snapshot_id: this._nextSnapshot(),
        tracks: [
          byName("WHO"),
          byName("Be Mine"),
          byName("Like Crazy"),
          byName("WHO"),
          byName("Slow Dance (feat. Sofia Carson)"),
          byName("Set Me Free Pt.2"),
          byName("WHO"),
          byName("Closer Than This")
        ].filter(Boolean)
      },
      {
        id: "pl_muse_face_mix",
        name: "MUSE + FACE Essentials (Demo)",
        description: "Includes an accidental duplicate and an unavailable track so you can test Organizer review tools.",
        public: false,
        collaborative: false,
        owner: { id: this.user.id, display_name: this.user.display_name },
        snapshot_id: this._nextSnapshot(),
        tracks: [
          byName("Rebirth (Intro)"),
          byName("WHO"),
          byName("Be Mine"),
          byName("Like Crazy"),
          byName("Face-off"),
          byName("Like Crazy"),
          byName("Alone"),
          byName("Region-Locked Bonus Track (Demo)"),
          byName("Set Me Free Pt.2")
        ].filter(Boolean)
      },
      {
        id: "pl_late_night",
        name: "Late Night Walk (Demo)",
        description: "Calm, melodic songs for walking around town.",
        public: true,
        collaborative: false,
        owner: { id: this.user.id, display_name: this.user.display_name },
        snapshot_id: this._nextSnapshot(),
        tracks: [
          byName("Promise"),
          byName("Serendipity (Full Length Edition)"),
          byName("With you"),
          byName("Christmas Love"),
          byName("WHO (Acoustic Remix)")
        ].filter(Boolean)
      }
    ];

    for (const pl of seedPlaylists) {
      this.playlists.set(pl.id, pl);
    }
  }

  _summary(pl) {
    return {
      id: pl.id,
      name: pl.name,
      description: pl.description,
      public: pl.public,
      collaborative: pl.collaborative,
      snapshot_id: pl.snapshot_id,
      owner: pl.owner,
      trackCount: pl.tracks.length,
      image: pl.coverImage || "",
      external_url: "",
      uri: `spotify:playlist:${pl.id}`
    };
  }

  async getCurrentUser() {
    return { ...this.user };
  }

  async getUserPlaylists() {
    return [...this.playlists.values()].map(pl => this._summary(pl));
  }

  async getPlaylist(playlistId) {
    const pl = this.playlists.get(playlistId);
    if (!pl) throw new Error("Demo playlist not found.");
    return this._summary(pl);
  }

  async getPlaylistTracks(playlistId) {
    const pl = this.playlists.get(playlistId);
    if (!pl) throw new Error("Demo playlist not found.");
    return pl.tracks.map((t, i) => ({ ...t, position: i }));
  }

  async createPlaylist({ name, description = "", isPublic = false }) {
    const id = `pl_demo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const pl = {
      id,
      name: String(name || "").trim() || "Untitled Playlist",
      description: String(description || "").trim(),
      public: Boolean(isPublic),
      collaborative: false,
      owner: { id: this.user.id, display_name: this.user.display_name },
      snapshot_id: this._nextSnapshot(),
      tracks: []
    };
    this.playlists.set(id, pl);
    return this._summary(pl);
  }

  /** Demo cover upload: keeps the image on the demo playlist as a data URL. */
  async uploadPlaylistCoverImage(playlistId, jpegBase64) {
    const pl = this.playlists.get(playlistId);
    if (!pl) throw new Error("Demo playlist not found.");
    const raw = String(jpegBase64 || "");
    pl.coverImage = raw.startsWith("data:") ? raw : "data:image/jpeg;base64," + raw;
    pl.snapshot_id = this._nextSnapshot();
    return { uploaded: true };
  }

  /** Demo only: Spotify has no way to remove a custom cover, so this exists for the demo playlists. */
  async clearPlaylistCoverImage(playlistId) {
    const pl = this.playlists.get(playlistId);
    if (pl) delete pl.coverImage;
    return { cleared: true };
  }

  async getPlaylistCoverImage(playlistId) {
    const pl = this.playlists.get(playlistId);
    return pl ? (pl.coverImage || "") : "";
  }

  async updatePlaylistDetails(playlistId, { name, description, isPublic }) {
    const pl = this.playlists.get(playlistId);
    if (!pl) throw new Error("Demo playlist not found.");
    if (name !== undefined) pl.name = String(name).trim();
    if (description !== undefined) pl.description = String(description).trim();
    if (isPublic !== undefined) pl.public = Boolean(isPublic);
    pl.snapshot_id = this._nextSnapshot();
    return this._summary(pl);
  }

  _resolveUri(uri) {
    const found = DEMO_CATALOG.find(t => t.uri === uri);
    if (found) return { ...found };
    return normalizeTrack({
      id: uri.split(":").pop(),
      uri,
      name: `Custom Track (${uri.slice(-6)})`,
      artists: [{ name: "Custom Artist" }],
      album: { name: "Custom", release_date: "2026-01-01" },
      duration_ms: 180000,
      is_playable: true
    });
  }

  async addTracksToPlaylist(playlistId, uris) {
    const pl = this.playlists.get(playlistId);
    if (!pl) throw new Error("Demo playlist not found.");
    const clean = uris.filter(Boolean);
    for (const uri of clean) {
      pl.tracks.push(this._resolveUri(uri));
    }
    pl.snapshot_id = this._nextSnapshot();
    return { snapshot_id: pl.snapshot_id, addedCount: clean.length };
  }

  async replacePlaylistTracks(playlistId, uris) {
    const pl = this.playlists.get(playlistId);
    if (!pl) throw new Error("Demo playlist not found.");
    const clean = uris.filter(Boolean);
    pl.tracks = clean.map(uri => this._resolveUri(uri));
    pl.snapshot_id = this._nextSnapshot();
    return { snapshot_id: pl.snapshot_id, totalCount: pl.tracks.length };
  }

  async reorderPlaylistTrack(playlistId, rangeStart, insertBefore) {
    const pl = this.playlists.get(playlistId);
    if (!pl) throw new Error("Demo playlist not found.");
    const [moved] = pl.tracks.splice(rangeStart, 1);
    const target = insertBefore > rangeStart ? insertBefore - 1 : insertBefore;
    pl.tracks.splice(Math.max(0, Math.min(pl.tracks.length, target)), 0, moved);
    pl.snapshot_id = this._nextSnapshot();
    return { snapshot_id: pl.snapshot_id };
  }

  async removeTracksByUri(playlistId, uris) {
    const pl = this.playlists.get(playlistId);
    if (!pl) throw new Error("Demo playlist not found.");
    const drop = new Set(uris);
    pl.tracks = pl.tracks.filter(t => !drop.has(t.uri));
    pl.snapshot_id = this._nextSnapshot();
    return { snapshot_id: pl.snapshot_id };
  }

  async searchTracks(query, { limit = 10, offset = 0 } = {}) {
    const q = String(query || "").toLowerCase().replace(/(artist|album|genre):"?([^"]+)"?/g, "$2").trim();
    if (!q) return DEMO_CATALOG.slice(0, limit);
    const terms = q.split(/\s+/).filter(Boolean);
    const matched = DEMO_CATALOG.filter(t => {
      const hay = `${t.name} ${t.artist} ${t.album} ${t.release_date}`.toLowerCase();
      return terms.some(term => hay.includes(term));
    });
    const start = Math.max(0, Number(offset || 0));
    return (matched.length ? matched : DEMO_CATALOG).slice(start, start + limit);
  }

  async getSuggestedTracks(seedTracks = [], { excludeUris = [] } = {}) {
    const exclude = new Set(excludeUris.filter(Boolean));
    return DEMO_CATALOG.filter(t => t.is_playable && !exclude.has(t.uri)).slice(0, 8);
  }
}
