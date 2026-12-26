// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-25";
const LIVE_AS_OF = "2026-12-26 15:54 KST";
const REFRESHED = "2026-12-26";
const TOTALS = {
  "streams": 8852191871,
  "daily": 2053051,
  "tracks": 34,
  "solo": 8175940608,
  "feat": 676251263
};
const SONGS = [
  [
    "WHO",
    2620767067,
    681445,
    false
  ],
  [
    "Like Crazy",
    1500659847,
    195286,
    false
  ],
  [
    "Set Me Free Pt.2",
    501626184,
    124277,
    false
  ],
  [
    "Be Mine",
    429662948,
    190848,
    false
  ],
  [
    "Like Crazy (English Version)",
    410787148,
    55630,
    false
  ],
  [
    "Closer Than This",
    347032002,
    78514,
    false
  ],
  [
    "With you",
    333683719,
    51395,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287292683,
    54940,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285238322,
    58132,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252310546,
    30714,
    true
  ],
  [
    "Face-off",
    175902077,
    37195,
    false
  ],
  [
    "Alone",
    162226329,
    35395,
    false
  ],
  [
    "Promise",
    161058870,
    68510,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160149278,
    66584,
    false
  ],
  [
    "Rebirth (Intro)",
    151284409,
    54965,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138702395,
    30816,
    true
  ],
  [
    "Interlude : Showtime",
    132176256,
    33502,
    false
  ],
  [
    "Interlude : Dive",
    129593253,
    15682,
    false
  ],
  [
    "WHO - Rock Remix",
    83873158,
    30517,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79880303,
    25810,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64455684,
    6701,
    false
  ],
  [
    "WHO - Instrumental",
    63203943,
    5339,
    false
  ],
  [
    "WHO - Funky Remix",
    61932999,
    6455,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61677948,
    5958,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56071143,
    5400,
    false
  ],
  [
    "Christmas Love",
    52665078,
    80365,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38579589,
    6347,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36697378,
    5463,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27089729,
    4341,
    false
  ],
  [
    "With you - Instrumental",
    22109188,
    1186,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8461723,
    2367,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5868057,
    1389,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5111961,
    517,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4360657,
    1066,
    false
  ]
];
const WHO_DATE = "2026-12-24";
const WHO = [["BY", 5, "down 1", 1, 5226, 295], ["KR", 9, "down 3", 1, 66814, 8550], ["SG", 28, "down 2", 1, 21502, 2303], ["CL", 69, "down 23", 1, 62402, 3630], ["JP", 110, "down 20", 1, 78176, -844], ["CR", 142, "down 106", 1, 9838, -4170], ["KZ", 189, "re", 1, 4865, null]];
