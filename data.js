// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-08";
const LIVE_AS_OF = "2026-12-09 13:15 PT";
const REFRESHED = "2026-12-09";
const TOTALS = {
  "streams": 8815797361,
  "daily": 2468664,
  "tracks": 34,
  "solo": 8141564432,
  "feat": 674232929
};
const SONGS = [
  [
    "WHO",
    2607962399,
    865199,
    false
  ],
  [
    "Like Crazy",
    1497535529,
    197878,
    false
  ],
  [
    "Set Me Free Pt.2",
    499503787,
    158824,
    false
  ],
  [
    "Be Mine",
    426437248,
    206294,
    false
  ],
  [
    "Like Crazy (English Version)",
    409843975,
    63111,
    false
  ],
  [
    "Closer Than This",
    345722724,
    86082,
    false
  ],
  [
    "With you",
    332894335,
    51475,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286210022,
    71707,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284373675,
    57968,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251761888,
    35764,
    true
  ],
  [
    "Face-off",
    175179097,
    53339,
    false
  ],
  [
    "Alone",
    161562163,
    52682,
    false
  ],
  [
    "Promise",
    159827583,
    90578,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158989847,
    83864,
    false
  ],
  [
    "Rebirth (Intro)",
    150360694,
    62206,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138097366,
    40810,
    true
  ],
  [
    "Interlude : Showtime",
    131530058,
    43889,
    false
  ],
  [
    "Interlude : Dive",
    129312379,
    20696,
    false
  ],
  [
    "WHO - Rock Remix",
    83204865,
    41513,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79382047,
    36746,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64205413,
    18863,
    false
  ],
  [
    "WHO - Instrumental",
    62976370,
    16717,
    false
  ],
  [
    "WHO - Funky Remix",
    61691730,
    18210,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61442914,
    18110,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55977922,
    6787,
    false
  ],
  [
    "Christmas Love",
    51937805,
    42472,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38478193,
    7150,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36604276,
    6549,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27013700,
    5240,
    false
  ],
  [
    "With you - Instrumental",
    22084711,
    1648,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8415840,
    2660,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5841815,
    1498,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5101564,
    828,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4333427,
    1307,
    false
  ]
];
const WHO_DATE = "2026-12-08";
const WHO = [["BY", 3, "same", 1, 7751, 1594], ["SG", 5, "up 3", 1, 26283, 1448], ["VE", 6, "up 2", 1, 23225, 3600], ["KR", 8, "up 2", 1, 56613, 5465], ["PY", 23, "up 33", 1, 10025, 1233], ["CL", 30, "up 3", 1, 66466, -2662], ["CR", 65, "down 37", 1, 10911, -2778], ["JP", 71, "down 4", 1, 80434, -889], ["KZ", 79, "up 1", 1, 7285, 487], ["TW", 105, "down 31", 1, 16938, -1736], ["TH", 139, "up 2", 1, 41846, 157], ["CZ", 185, "re", 1, 11938, null]];
