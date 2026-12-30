// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-29";
const LIVE_AS_OF = "2026-12-30 15:58 KST";
const REFRESHED = "2026-12-30";
const TOTALS = {
  "streams": 8860072102,
  "daily": 2140353,
  "tracks": 34,
  "solo": 8183406463,
  "feat": 676665639
};
const SONGS = [
  [
    "WHO",
    2623474841,
    702056,
    false
  ],
  [
    "Like Crazy",
    1501374766,
    198689,
    false
  ],
  [
    "Set Me Free Pt.2",
    502076277,
    130780,
    false
  ],
  [
    "Be Mine",
    430397457,
    213236,
    false
  ],
  [
    "Like Crazy (English Version)",
    410994963,
    62796,
    false
  ],
  [
    "Closer Than This",
    347303292,
    73300,
    false
  ],
  [
    "With you",
    333872858,
    52763,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287508535,
    56696,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285426602,
    54701,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252423189,
    31651,
    true
  ],
  [
    "Face-off",
    176036635,
    39081,
    false
  ],
  [
    "Alone",
    162356301,
    37241,
    false
  ],
  [
    "Promise",
    161306236,
    72524,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160391240,
    65059,
    false
  ],
  [
    "Rebirth (Intro)",
    151509761,
    59097,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138815848,
    32183,
    true
  ],
  [
    "Interlude : Showtime",
    132326502,
    38239,
    false
  ],
  [
    "Interlude : Dive",
    129654037,
    16904,
    false
  ],
  [
    "WHO - Rock Remix",
    84009645,
    38918,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79998455,
    32449,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64516281,
    17422,
    false
  ],
  [
    "WHO - Instrumental",
    63261106,
    16582,
    false
  ],
  [
    "WHO - Funky Remix",
    61993372,
    17814,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61736605,
    17174,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56091533,
    5668,
    false
  ],
  [
    "Christmas Love",
    52849732,
    32613,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38604108,
    7073,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36719592,
    6518,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27107290,
    4884,
    false
  ],
  [
    "With you - Instrumental",
    22114287,
    1275,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8468291,
    1874,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5873495,
    1428,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5113966,
    513,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4365004,
    1152,
    false
  ]
];
const WHO_DATE = "2026-12-28";
const WHO = [["KR", 6, "same", 1, 62337, 1302], ["BY", 6, "down 2", 1, 5120, -337], ["SG", 20, "down 9", 1, 18343, 87], ["CL", 60, "same", 1, 49284, 4541], ["TH", 87, "re", 1, 55775, null], ["CR", 92, "down 62", 1, 8910, -4185], ["JP", 97, "down 1", 1, 75471, -2233]];
