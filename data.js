// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-11-28";
const LIVE_AS_OF = "2026-11-29 12:14 PT";
const REFRESHED = "2026-11-29";
const TOTALS = {
  "streams": 8793165822,
  "daily": 2452399,
  "tracks": 34,
  "solo": 8120195037,
  "feat": 672970785
};
const SONGS = [
  [
    "WHO",
    2600216610,
    918819,
    false
  ],
  [
    "Like Crazy",
    1495579068,
    202340,
    false
  ],
  [
    "Set Me Free Pt.2",
    498027689,
    151917,
    false
  ],
  [
    "Be Mine",
    424557122,
    213486,
    false
  ],
  [
    "Like Crazy (English Version)",
    409244361,
    66065,
    false
  ],
  [
    "Closer Than This",
    344922275,
    81741,
    false
  ],
  [
    "With you",
    332408973,
    47218,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    285536698,
    71680,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    283851893,
    52262,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251418334,
    34063,
    true
  ],
  [
    "Face-off",
    174695921,
    46291,
    false
  ],
  [
    "Alone",
    161088458,
    48263,
    false
  ],
  [
    "Promise",
    159022110,
    78164,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158230354,
    79015,
    false
  ],
  [
    "Rebirth (Intro)",
    149776394,
    63230,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    137700558,
    38438,
    true
  ],
  [
    "Interlude : Showtime",
    131103268,
    43962,
    false
  ],
  [
    "Interlude : Dive",
    129114924,
    21257,
    false
  ],
  [
    "WHO - Rock Remix",
    82833697,
    36583,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79078889,
    29289,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64037552,
    16242,
    false
  ],
  [
    "WHO - Instrumental",
    62817983,
    15498,
    false
  ],
  [
    "WHO - Funky Remix",
    61527180,
    15323,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61277375,
    16710,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55918275,
    6181,
    false
  ],
  [
    "Christmas Love",
    51563563,
    31960,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38407972,
    6785,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36543004,
    6042,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    26962712,
    4771,
    false
  ],
  [
    "With you - Instrumental",
    22070845,
    1280,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8387514,
    4894,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5827670,
    1310,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5095024,
    0,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4321557,
    1320,
    false
  ]
];
const WHO_DATE = "2026-11-28";
const WHO = [["BY", 3, "up 3", 1, 7806, 2305], ["KR", 6, "same", 1, 65610, -1269], ["SG", 9, "up 6", 1, 21837, 1726], ["VE", 11, "up 10", 1, 21640, -826], ["CL", 43, "up 7", 1, 66865, 4439], ["PY", 61, "re", 1, 8704, null], ["CR", 63, "down 2", 1, 13703, -982], ["TW", 90, "up 7", 1, 16943, -481], ["JP", 108, "down 37", 1, 73912, -5918], ["CZ", 149, "up 27", 1, 11638, -268]];
