// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-02";
const LIVE_AS_OF = "2026-12-03 12:15 PT";
const REFRESHED = "2026-12-03";
const TOTALS = {
  "streams": 8798801117,
  "daily": 1126650,
  "tracks": 34,
  "solo": 8125480548,
  "feat": 673320569
};
const SONGS = [
  [
    "WHO",
    2601951145,
    83985,
    false
  ],
  [
    "Like Crazy",
    1496110412,
    146953,
    false
  ],
  [
    "Set Me Free Pt.2",
    498414882,
    102337,
    false
  ],
  [
    "Be Mine",
    424979710,
    11532,
    false
  ],
  [
    "Like Crazy (English Version)",
    409407476,
    56968,
    false
  ],
  [
    "Closer Than This",
    345132483,
    56330,
    false
  ],
  [
    "With you",
    332544864,
    49537,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    285703174,
    34645,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    283990581,
    49969,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251516153,
    34049,
    true
  ],
  [
    "Face-off",
    174833510,
    45892,
    false
  ],
  [
    "Alone",
    161216029,
    43740,
    false
  ],
  [
    "Promise",
    159233670,
    73591,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158430095,
    54179,
    false
  ],
  [
    "Rebirth (Intro)",
    149931343,
    31996,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    137813835,
    40536,
    true
  ],
  [
    "Interlude : Showtime",
    131211776,
    22984,
    false
  ],
  [
    "Interlude : Dive",
    129168880,
    17142,
    false
  ],
  [
    "WHO - Rock Remix",
    82933854,
    31856,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79156922,
    25741,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64083238,
    13506,
    false
  ],
  [
    "WHO - Instrumental",
    62863391,
    13171,
    false
  ],
  [
    "WHO - Funky Remix",
    61573184,
    13640,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61322754,
    13896,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55933844,
    4255,
    false
  ],
  [
    "Christmas Love",
    51659138,
    33867,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38427693,
    7124,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36559631,
    5621,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    26977025,
    5142,
    false
  ],
  [
    "With you - Instrumental",
    22073531,
    169,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8393646,
    134,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5831798,
    1521,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5096616,
    -531,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4324834,
    1173,
    false
  ]
];
const WHO_DATE = "2026-11-29";
const WHO = [["BY", 5, "down 2", 1, 5862, -1944], ["KR", 9, "down 3", 1, 58627, -6983], ["SG", 9, "same", 1, 21041, -796], ["VE", 9, "up 2", 1, 21470, -170], ["CR", 33, "up 30", 1, 13546, -157], ["CL", 38, "up 5", 1, 60627, -6238], ["PY", 39, "up 22", 1, 10235, 1531], ["TW", 89, "up 1", 1, 17678, 735], ["JP", 114, "down 6", 1, 75741, 1829], ["UY", 141, "re", 10, 4596, null]];
