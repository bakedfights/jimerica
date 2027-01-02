// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2027-01-01";
const LIVE_AS_OF = "2027-01-02 10:58 KST";
const REFRESHED = "2027-01-02";
const TOTALS = {
  "streams": 8866399712,
  "daily": 2010281,
  "tracks": 34,
  "solo": 8189386871,
  "feat": 677012841
};
const SONGS = [
  [
    "WHO",
    2625583018,
    681066,
    false
  ],
  [
    "Like Crazy",
    1501966694,
    174129,
    false
  ],
  [
    "Set Me Free Pt.2",
    502454656,
    125132,
    false
  ],
  [
    "Be Mine",
    430986706,
    194747,
    false
  ],
  [
    "Like Crazy (English Version)",
    411201892,
    81272,
    false
  ],
  [
    "Closer Than This",
    347526010,
    67741,
    false
  ],
  [
    "With you",
    334025070,
    43178,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287687787,
    58246,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285578395,
    47003,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252518543,
    30572,
    true
  ],
  [
    "Face-off",
    176168293,
    49277,
    false
  ],
  [
    "Alone",
    162472633,
    39632,
    false
  ],
  [
    "Promise",
    161555512,
    94122,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160590927,
    63011,
    false
  ],
  [
    "Rebirth (Intro)",
    151670779,
    47036,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138915903,
    33686,
    true
  ],
  [
    "Interlude : Showtime",
    132439688,
    34411,
    false
  ],
  [
    "Interlude : Dive",
    129703027,
    15368,
    false
  ],
  [
    "WHO - Rock Remix",
    84114155,
    26083,
    false
  ],
  [
    "WHO - Acoustic Remix",
    80084719,
    19627,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64555773,
    6939,
    false
  ],
  [
    "WHO - Instrumental",
    63298586,
    6374,
    false
  ],
  [
    "WHO - Funky Remix",
    62032084,
    6850,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61774355,
    6132,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56107936,
    5279,
    false
  ],
  [
    "Christmas Love",
    52941308,
    29480,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38623361,
    5588,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36740275,
    7106,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27122025,
    4503,
    false
  ],
  [
    "With you - Instrumental",
    22118395,
    1199,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8478110,
    2191,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5877985,
    1256,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5115882,
    602,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4369230,
    1443,
    false
  ]
];
const WHO_DATE = "2026-12-30";
const WHO = [["KR", 5, "up 1", 1, 67381, 1745], ["BY", 10, "down 6", 1, 4875, -594], ["SG", 12, "up 5", 1, 21049, 1372], ["CR", 44, "up 47", 1, 13096, 3879], ["JP", 86, "up 22", 1, 78948, 6041], ["CL", 86, "down 21", 1, 46686, -1370], ["PY", 134, "re", 1, 6151, null]];
