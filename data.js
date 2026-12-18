// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-18";
const LIVE_AS_OF = "2026-12-18 15:22 PT";
const REFRESHED = "2026-12-18";
const TOTALS = {
  "streams": 8837292239,
  "daily": 2313225,
  "tracks": 34,
  "solo": 8161885340,
  "feat": 675406899
};
const SONGS = [
  [
    "WHO",
    2615591404,
    820944,
    false
  ],
  [
    "Like Crazy",
    1499338309,
    198255,
    false
  ],
  [
    "Set Me Free Pt.2",
    500810781,
    122929,
    false
  ],
  [
    "Be Mine",
    428369358,
    203586,
    false
  ],
  [
    "Like Crazy (English Version)",
    410376364,
    61226,
    false
  ],
  [
    "Closer Than This",
    346498104,
    69556,
    false
  ],
  [
    "With you",
    333350897,
    48266,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286821542,
    71993,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284885508,
    50118,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252077024,
    36150,
    true
  ],
  [
    "Face-off",
    175613200,
    47007,
    false
  ],
  [
    "Alone",
    161963558,
    44044,
    false
  ],
  [
    "Promise",
    160572136,
    80462,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159677913,
    67514,
    false
  ],
  [
    "Rebirth (Intro)",
    150891622,
    61186,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138444367,
    39980,
    true
  ],
  [
    "Interlude : Showtime",
    131905513,
    44892,
    false
  ],
  [
    "Interlude : Dive",
    129470736,
    18148,
    false
  ],
  [
    "WHO - Rock Remix",
    83592415,
    49385,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79682931,
    31428,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64361166,
    17282,
    false
  ],
  [
    "WHO - Instrumental",
    63117627,
    15890,
    false
  ],
  [
    "WHO - Funky Remix",
    61840887,
    16986,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61589230,
    16428,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56032135,
    6062,
    false
  ],
  [
    "Christmas Love",
    52316845,
    45592,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38534995,
    6837,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36656830,
    6034,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27058005,
    4984,
    false
  ],
  [
    "With you - Instrumental",
    22098608,
    1616,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8440396,
    3005,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5855970,
    2194,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5107989,
    691,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4347874,
    2555,
    false
  ]
];
const WHO_DATE = "2026-12-17";
const WHO = [["BY", 3, "same", 1, 5795, -812], ["KR", 8, "down 1", 1, 56842, -3757], ["VE", 11, "up 3", 1, 16592, 626], ["SG", 24, "down 13", 1, 21102, -3923], ["CL", 32, "down 1", 1, 66135, -678], ["CR", 43, "down 12", 1, 12820, -1271], ["JP", 82, "down 5", 1, 76705, -5008], ["KZ", 87, "down 20", 1, 6598, -282]];
