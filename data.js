// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-17";
const LIVE_AS_OF = "2026-12-17 12:56 PT";
const REFRESHED = "2026-12-17";
const TOTALS = {
  "streams": 8834979014,
  "daily": 2420675,
  "tracks": 34,
  "solo": 8159698363,
  "feat": 675280651
};
const SONGS = [
  [
    "WHO",
    2614770460,
    872769,
    false
  ],
  [
    "Like Crazy",
    1499140054,
    209948,
    false
  ],
  [
    "Set Me Free Pt.2",
    500687852,
    125873,
    false
  ],
  [
    "Be Mine",
    428165772,
    205911,
    false
  ],
  [
    "Like Crazy (English Version)",
    410315138,
    60300,
    false
  ],
  [
    "Closer Than This",
    346428548,
    89969,
    false
  ],
  [
    "With you",
    333302631,
    50112,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286749549,
    71990,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284835390,
    51892,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252040874,
    37227,
    true
  ],
  [
    "Face-off",
    175566193,
    48469,
    false
  ],
  [
    "Alone",
    161919514,
    47474,
    false
  ],
  [
    "Promise",
    160491674,
    85681,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159610399,
    68966,
    false
  ],
  [
    "Rebirth (Intro)",
    150830436,
    61078,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138404387,
    41594,
    true
  ],
  [
    "Interlude : Showtime",
    131860621,
    42292,
    false
  ],
  [
    "Interlude : Dive",
    129452588,
    19335,
    false
  ],
  [
    "WHO - Rock Remix",
    83543030,
    50125,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79651503,
    32173,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64343884,
    17410,
    false
  ],
  [
    "WHO - Instrumental",
    63101737,
    16043,
    false
  ],
  [
    "WHO - Funky Remix",
    61823901,
    17106,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61572802,
    16053,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56026073,
    5986,
    false
  ],
  [
    "Christmas Love",
    52271253,
    46972,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38528158,
    7297,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36650796,
    5989,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27053021,
    4961,
    false
  ],
  [
    "With you - Instrumental",
    22096992,
    1636,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8437391,
    2941,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5853776,
    2036,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5107298,
    634,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4345319,
    2433,
    false
  ]
];
const WHO_DATE = "2026-12-15";
const WHO = [["BY", 3, "same", 1, 6651, -1493], ["KR", 6, "up 1", 1, 60247, -323], ["SG", 11, "down 2", 1, 23261, -1837], ["VE", 27, "down 4", 1, 14852, 729], ["CL", 29, "down 4", 1, 71720, -2899], ["PY", 46, "down 12", 1, 8552, 11], ["CR", 48, "up 24", 1, 11785, 1840], ["KZ", 65, "down 10", 1, 7282, -289], ["JP", 77, "down 9", 1, 79745, -3894], ["TH", 78, "re", 1, 56230, null]];
