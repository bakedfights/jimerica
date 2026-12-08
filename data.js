// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-08";
const LIVE_AS_OF = "2026-12-08 15:44 PT";
const REFRESHED = "2026-12-08";
const TOTALS = {
  "streams": 8813333741,
  "daily": 2468664,
  "tracks": 34,
  "solo": 8139241428,
  "feat": 674092313
};
const SONGS = [
  [
    "WHO",
    2607076794,
    865199,
    false
  ],
  [
    "Like Crazy",
    1497331023,
    197878,
    false
  ],
  [
    "Set Me Free Pt.2",
    499350920,
    158824,
    false
  ],
  [
    "Be Mine",
    426230855,
    206294,
    false
  ],
  [
    "Like Crazy (English Version)",
    409786163,
    63111,
    false
  ],
  [
    "Closer Than This",
    345633515,
    86082,
    false
  ],
  [
    "With you",
    332839998,
    51475,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286138929,
    71707,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284316017,
    57968,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251722838,
    35764,
    true
  ],
  [
    "Face-off",
    175131163,
    53339,
    false
  ],
  [
    "Alone",
    161514830,
    52682,
    false
  ],
  [
    "Promise",
    159738071,
    90578,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158915976,
    83864,
    false
  ],
  [
    "Rebirth (Intro)",
    150299495,
    62206,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138053458,
    40810,
    true
  ],
  [
    "Interlude : Showtime",
    131485012,
    43889,
    false
  ],
  [
    "Interlude : Dive",
    129292935,
    20696,
    false
  ],
  [
    "WHO - Rock Remix",
    83162755,
    41513,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79346178,
    36746,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64188204,
    18863,
    false
  ],
  [
    "WHO - Instrumental",
    62960801,
    16717,
    false
  ],
  [
    "WHO - Funky Remix",
    61675242,
    18210,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61426941,
    18110,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55971055,
    6787,
    false
  ],
  [
    "Christmas Love",
    51897724,
    42472,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38471413,
    7150,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36597893,
    6549,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27008447,
    5240,
    false
  ],
  [
    "With you - Instrumental",
    22082895,
    1648,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8412936,
    2660,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5840331,
    1498,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5100682,
    828,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4332252,
    1307,
    false
  ]
];
const WHO_DATE = "2026-12-06";
const WHO = [["BY", 3, "same", 1, 8712, 1107], ["SG", 5, "up 3", 1, 23445, 1895], ["VE", 5, "up 1", 1, 23332, 1312], ["KR", 8, "down 2", 1, 58764, -1369], ["CL", 27, "up 12", 1, 68228, 3043], ["CR", 34, "up 25", 1, 13244, 969], ["TW", 89, "down 5", 1, 17995, -389], ["JP", 92, "down 12", 1, 80330, -4588], ["PY", 97, "down 60", 1, 5740, -6030], ["TH", 129, "re", 1, 41677, null], ["KZ", 143, "re", 1, 5300, null]];
