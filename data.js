// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-21";
const LIVE_AS_OF = "2026-12-21 12:11 PT";
const REFRESHED = "2026-12-21";
const TOTALS = {
  "streams": 8841579882,
  "daily": 2100893,
  "tracks": 34,
  "solo": 8165936772,
  "feat": 675643110
};
const SONGS = [
  [
    "WHO",
    2617134916,
    787055,
    false
  ],
  [
    "Like Crazy",
    1499716580,
    189422,
    false
  ],
  [
    "Set Me Free Pt.2",
    501037054,
    106822,
    false
  ],
  [
    "Be Mine",
    428735532,
    177257,
    false
  ],
  [
    "Like Crazy (English Version)",
    410494370,
    58004,
    false
  ],
  [
    "Closer Than This",
    346644880,
    71057,
    false
  ],
  [
    "With you",
    333440248,
    43384,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286961173,
    67702,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284978612,
    44900,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252144031,
    32055,
    true
  ],
  [
    "Face-off",
    175699819,
    40263,
    false
  ],
  [
    "Alone",
    162038825,
    34805,
    false
  ],
  [
    "Promise",
    160713117,
    66869,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159808783,
    61780,
    false
  ],
  [
    "Rebirth (Intro)",
    151002252,
    52469,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138520467,
    36410,
    true
  ],
  [
    "Interlude : Showtime",
    131982841,
    36639,
    false
  ],
  [
    "Interlude : Dive",
    129505707,
    16704,
    false
  ],
  [
    "WHO - Rock Remix",
    83674377,
    39028,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79735075,
    23533,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64389662,
    12359,
    false
  ],
  [
    "WHO - Instrumental",
    63143370,
    11036,
    false
  ],
  [
    "WHO - Funky Remix",
    61867784,
    11386,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61616088,
    11708,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56042715,
    5042,
    false
  ],
  [
    "Christmas Love",
    52400241,
    39190,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38546981,
    5505,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36668844,
    5411,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27066612,
    4124,
    false
  ],
  [
    "With you - Instrumental",
    22101499,
    1365,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8446915,
    3653,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5859521,
    1579,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5109180,
    596,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4351811,
    1781,
    false
  ]
];
const WHO_DATE = "2026-12-17";
const WHO = [["BY", 4, "down 1", 1, 5551, -1573], ["KR", 8, "down 2", 1, 57894, 58], ["SG", 26, "down 1", 1, 20601, -551], ["VE", 30, "up 22", 1, 12131, 1066], ["CL", 40, "up 6", 1, 60898, -34], ["CR", 49, "up 28", 1, 13250, 2590], ["TH", 71, "re", 1, 61834, null], ["JP", 97, "down 20", 1, 76934, -1356], ["KZ", 111, "down 17", 1, 5994, -459]];
