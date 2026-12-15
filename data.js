// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-15";
const LIVE_AS_OF = "2026-12-15 14:52 PT";
const REFRESHED = "2026-12-15";
const TOTALS = {
  "streams": 8830043466,
  "daily": 2454516,
  "tracks": 34,
  "solo": 8155030799,
  "feat": 675012667
};
const SONGS = [
  [
    "WHO",
    2613003670,
    859727,
    false
  ],
  [
    "Like Crazy",
    1498711718,
    213250,
    false
  ],
  [
    "Set Me Free Pt.2",
    500411875,
    147545,
    false
  ],
  [
    "Be Mine",
    427724493,
    222300,
    false
  ],
  [
    "Like Crazy (English Version)",
    410192701,
    61903,
    false
  ],
  [
    "Closer Than This",
    346243476,
    91825,
    false
  ],
  [
    "With you",
    333197732,
    52448,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286610055,
    67632,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284719324,
    60097,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251969059,
    34324,
    true
  ],
  [
    "Face-off",
    175465946,
    51234,
    false
  ],
  [
    "Alone",
    161823003,
    48336,
    false
  ],
  [
    "Promise",
    160318701,
    86532,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159459551,
    82357,
    false
  ],
  [
    "Rebirth (Intro)",
    150707880,
    60685,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138324284,
    36911,
    true
  ],
  [
    "Interlude : Showtime",
    131776036,
    42481,
    false
  ],
  [
    "Interlude : Dive",
    129416172,
    18842,
    false
  ],
  [
    "WHO - Rock Remix",
    83449354,
    43678,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79589429,
    33959,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64311160,
    17332,
    false
  ],
  [
    "WHO - Instrumental",
    63071224,
    15384,
    false
  ],
  [
    "WHO - Funky Remix",
    61791440,
    16341,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61541948,
    15922,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56014144,
    6056,
    false
  ],
  [
    "Christmas Love",
    52181018,
    42694,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38514370,
    6272,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36638672,
    5879,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27042936,
    5086,
    false
  ],
  [
    "With you - Instrumental",
    22093628,
    1580,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8431212,
    2428,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5850066,
    1548,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5105788,
    685,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4341401,
    1243,
    false
  ]
];
const WHO_DATE = "2026-12-14";
const WHO = [["BY", 3, "same", 1, 8144, 500], ["KR", 7, "same", 1, 60570, 1015], ["SG", 9, "down 7", 1, 25098, 823], ["VE", 23, "down 17", 1, 14123, -5855], ["CL", 25, "down 6", 1, 74619, 3341], ["PY", 34, "down 16", 1, 8541, -4799], ["KZ", 55, "up 2", 1, 7571, 182], ["JP", 68, "up 18", 1, 83639, 1494], ["CR", 72, "up 6", 1, 9945, 282], ["TW", 186, "re", 1, 14120, null], ["UY", 193, "re", 10, 3746, null]];
