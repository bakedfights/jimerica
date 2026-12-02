// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-01";
const LIVE_AS_OF = "2026-12-02 15:19 PT";
const REFRESHED = "2026-12-02";
const TOTALS = {
  "streams": 8798801117,
  "daily": 2367474,
  "tracks": 34,
  "solo": 8125480548,
  "feat": 673320569
};
const SONGS = [
  [
    "WHO",
    2601951145,
    849180,
    false
  ],
  [
    "Like Crazy",
    1496110412,
    206927,
    false
  ],
  [
    "Set Me Free Pt.2",
    498414882,
    158121,
    false
  ],
  [
    "Be Mine",
    424979710,
    214397,
    false
  ],
  [
    "Like Crazy (English Version)",
    409407476,
    56477,
    false
  ],
  [
    "Closer Than This",
    345132483,
    84400,
    false
  ],
  [
    "With you",
    332544864,
    47779,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    285703174,
    72183,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    283990581,
    47874,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251516153,
    33980,
    true
  ],
  [
    "Face-off",
    174833510,
    50259,
    false
  ],
  [
    "Alone",
    161216029,
    44901,
    false
  ],
  [
    "Promise",
    159233670,
    74333,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158430095,
    79355,
    false
  ],
  [
    "Rebirth (Intro)",
    149931343,
    65523,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    137813835,
    38726,
    true
  ],
  [
    "Interlude : Showtime",
    131211776,
    44669,
    false
  ],
  [
    "Interlude : Dive",
    129168880,
    18963,
    false
  ],
  [
    "WHO - Rock Remix",
    82933854,
    34947,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79156922,
    25179,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64083238,
    14402,
    false
  ],
  [
    "WHO - Instrumental",
    62863391,
    14303,
    false
  ],
  [
    "WHO - Funky Remix",
    61573184,
    14792,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61322754,
    14172,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55933844,
    5632,
    false
  ],
  [
    "Christmas Love",
    51659138,
    32033,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38427693,
    6832,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36559631,
    5859,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    26977025,
    4773,
    false
  ],
  [
    "With you - Instrumental",
    22073531,
    1259,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8393646,
    2280,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5831798,
    1358,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5096616,
    531,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4324834,
    1075,
    false
  ]
];
const WHO_DATE = "2026-11-29";
const WHO = [["BY", 5, "down 2", 1, 5862, -1944], ["KR", 9, "down 3", 1, 58627, -6983], ["SG", 9, "same", 1, 21041, -796], ["VE", 9, "up 2", 1, 21470, -170], ["CR", 33, "up 30", 1, 13546, -157], ["CL", 38, "up 5", 1, 60627, -6238], ["PY", 39, "up 22", 1, 10235, 1531], ["TW", 89, "up 1", 1, 17678, 735], ["JP", 114, "down 6", 1, 75741, 1829], ["UY", 141, "re", 10, 4596, null]];
