// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-03";
const LIVE_AS_OF = "2026-12-04 12:11 PT";
const REFRESHED = "2026-12-04";
const TOTALS = {
  "streams": 8801319198,
  "daily": 2517424,
  "tracks": 34,
  "solo": 8127866077,
  "feat": 673453121
};
const SONGS = [
  [
    "WHO",
    2602813454,
    862309,
    false
  ],
  [
    "Like Crazy",
    1496323125,
    212713,
    false
  ],
  [
    "Set Me Free Pt.2",
    498578792,
    163910,
    false
  ],
  [
    "Be Mine",
    425191770,
    212060,
    false
  ],
  [
    "Like Crazy (English Version)",
    409476903,
    69427,
    false
  ],
  [
    "Closer Than This",
    345221598,
    89115,
    false
  ],
  [
    "With you",
    332597123,
    52259,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    285783425,
    80251,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284045604,
    55023,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251551882,
    35729,
    true
  ],
  [
    "Face-off",
    174883937,
    50427,
    false
  ],
  [
    "Alone",
    161272026,
    55997,
    false
  ],
  [
    "Promise",
    159319813,
    86143,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158511565,
    81470,
    false
  ],
  [
    "Rebirth (Intro)",
    149997630,
    66287,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    137855635,
    41800,
    true
  ],
  [
    "Interlude : Showtime",
    131261896,
    50120,
    false
  ],
  [
    "Interlude : Dive",
    129191424,
    22544,
    false
  ],
  [
    "WHO - Rock Remix",
    82975823,
    41969,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79191278,
    34356,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64102753,
    19515,
    false
  ],
  [
    "WHO - Instrumental",
    62881490,
    18099,
    false
  ],
  [
    "WHO - Funky Remix",
    61592315,
    19131,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61341716,
    18962,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55940307,
    6463,
    false
  ],
  [
    "Christmas Love",
    51702653,
    43515,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38435335,
    7642,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36566217,
    6586,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    26982433,
    5408,
    false
  ],
  [
    "With you - Instrumental",
    22075114,
    1583,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8397569,
    3923,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5833241,
    1443,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5097273,
    0,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4326079,
    1245,
    false
  ]
];
const WHO_DATE = "2026-12-02";
const WHO = [["BY", 3, "up 9", 1, 7419, 3974], ["KR", 6, "up 2", 1, 60696, 2921], ["SG", 10, "re", 1, 24523, null], ["CR", 43, "re", 1, 12809, null], ["CL", 46, "re", 1, 63438, null], ["UY", 48, "re", 10, 6483, null], ["PY", 51, "re", 1, 7625, null], ["TW", 68, "re", 1, 18891, null], ["JP", 76, "re", 1, 80622, null]];
