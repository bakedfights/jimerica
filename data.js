// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-07";
const LIVE_AS_OF = "2026-12-07 14:45 PT";
const REFRESHED = "2026-12-07";
const TOTALS = {
  "streams": 8810865077,
  "daily": 2201654,
  "tracks": 34,
  "solo": 8136907306,
  "feat": 673957771
};
const SONGS = [
  [
    "WHO",
    2606211595,
    825073,
    false
  ],
  [
    "Like Crazy",
    1497133145,
    179158,
    false
  ],
  [
    "Set Me Free Pt.2",
    499192096,
    135200,
    false
  ],
  [
    "Be Mine",
    426024561,
    190015,
    false
  ],
  [
    "Like Crazy (English Version)",
    409723052,
    55019,
    false
  ],
  [
    "Closer Than This",
    345547433,
    71664,
    false
  ],
  [
    "With you",
    332788523,
    41831,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286067222,
    62549,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284258049,
    45925,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251687074,
    30661,
    true
  ],
  [
    "Face-off",
    175077824,
    44258,
    false
  ],
  [
    "Alone",
    161462148,
    43845,
    false
  ],
  [
    "Promise",
    159647493,
    75028,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158832112,
    72926,
    false
  ],
  [
    "Rebirth (Intro)",
    150237289,
    53428,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138012648,
    34485,
    true
  ],
  [
    "Interlude : Showtime",
    131441123,
    40335,
    false
  ],
  [
    "Interlude : Dive",
    129272239,
    18589,
    false
  ],
  [
    "WHO - Rock Remix",
    83121242,
    30940,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79309432,
    25248,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64169341,
    14079,
    false
  ],
  [
    "WHO - Instrumental",
    62944084,
    13030,
    false
  ],
  [
    "WHO - Funky Remix",
    61657032,
    13950,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61408831,
    14078,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55964268,
    5256,
    false
  ],
  [
    "Christmas Love",
    51855252,
    35564,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38464263,
    6251,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36591344,
    5614,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27003207,
    4380,
    false
  ],
  [
    "With you - Instrumental",
    22081247,
    1478,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8410276,
    2425,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5838833,
    1234,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5099854,
    7010,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4330945,
    1128,
    false
  ]
];
const WHO_DATE = "2026-12-05";
const WHO = [["BY", 3, "up 3", 1, 7605, 1578], ["KR", 6, "up 1", 1, 60133, -841], ["VE", 6, "up 2", 1, 22020, 384], ["SG", 8, "up 4", 1, 21550, -2097], ["PY", 37, "up 18", 1, 11770, 2771], ["CL", 39, "up 10", 1, 65185, -3584], ["CR", 59, "down 8", 1, 12275, -517], ["JP", 80, "down 8", 1, 84918, 1683], ["TW", 84, "up 11", 1, 18384, -71], ["CZ", 185, "re", 1, 11778, null]];
