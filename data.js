// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-11-27";
const LIVE_AS_OF = "2026-11-28 12:05 PT";
const REFRESHED = "2026-11-28";
const TOTALS = {
  "streams": 8790956882,
  "daily": 2275311,
  "tracks": 34,
  "solo": 8118098364,
  "feat": 672858518
};
const SONGS = [
  [
    "WHO",
    2599421564,
    760810,
    false
  ],
  [
    "Like Crazy",
    1495389124,
    196753,
    false
  ],
  [
    "Set Me Free Pt.2",
    497883935,
    152652,
    false
  ],
  [
    "Be Mine",
    424353968,
    218034,
    false
  ],
  [
    "Like Crazy (English Version)",
    409189042,
    65694,
    false
  ],
  [
    "Closer Than This",
    344847701,
    86349,
    false
  ],
  [
    "With you",
    332367805,
    49326,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    285469432,
    80022,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    283806852,
    52479,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251386276,
    33561,
    true
  ],
  [
    "Face-off",
    174651889,
    47289,
    false
  ],
  [
    "Alone",
    161047018,
    50121,
    false
  ],
  [
    "Promise",
    158954870,
    77046,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158158198,
    85013,
    false
  ],
  [
    "Rebirth (Intro)",
    149717567,
    64919,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    137665390,
    39288,
    true
  ],
  [
    "Interlude : Showtime",
    131060115,
    48811,
    false
  ],
  [
    "Interlude : Dive",
    129095957,
    21834,
    false
  ],
  [
    "WHO - Rock Remix",
    82800669,
    28854,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79053594,
    22340,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64021753,
    8695,
    false
  ],
  [
    "WHO - Instrumental",
    62802258,
    8395,
    false
  ],
  [
    "WHO - Funky Remix",
    61511404,
    8721,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61261315,
    9079,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55912542,
    5881,
    false
  ],
  [
    "Christmas Love",
    51535061,
    27314,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38401610,
    7070,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36537376,
    6135,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    26958073,
    5335,
    false
  ],
  [
    "With you - Instrumental",
    22069620,
    1409,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8383568,
    3322,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5826392,
    1428,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5094533,
    0,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4320411,
    1332,
    false
  ]
];
const WHO_DATE = "2026-11-27";
const WHO = [["KR", 6, "up 2", 1, 66879, 5047], ["BY", 6, "down 3", 1, 5501, -1587], ["SG", 15, "down 1", 1, 20111, -1030], ["VE", 21, "down 17", 1, 22466, -474], ["CL", 50, "down 30", 1, 62426, -10934], ["CR", 61, "down 24", 1, 14685, 1035], ["JP", 71, "up 10", 1, 79830, 269], ["TW", 97, "down 4", 1, 17424, -169], ["CZ", 176, "down 22", 1, 11906, 114]];
