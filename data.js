// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-22";
const LIVE_AS_OF = "2026-12-22 14:24 PT";
const REFRESHED = "2026-12-22";
const TOTALS = {
  "streams": 8845698183,
  "daily": 2187165,
  "tracks": 34,
  "solo": 8169825350,
  "feat": 675872833
};
const SONGS = [
  [
    "WHO",
    2618575844,
    755599,
    false
  ],
  [
    "Like Crazy",
    1500080648,
    192396,
    false
  ],
  [
    "Set Me Free Pt.2",
    501253678,
    115719,
    false
  ],
  [
    "Be Mine",
    429085876,
    185715,
    false
  ],
  [
    "Like Crazy (English Version)",
    410607204,
    59708,
    false
  ],
  [
    "Closer Than This",
    346789836,
    76475,
    false
  ],
  [
    "With you",
    333530166,
    48632,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287096453,
    70681,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285069599,
    48852,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252209413,
    35040,
    true
  ],
  [
    "Face-off",
    175778647,
    42172,
    false
  ],
  [
    "Alone",
    162111536,
    39537,
    false
  ],
  [
    "Promise",
    160842714,
    67280,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159938382,
    69545,
    false
  ],
  [
    "Rebirth (Intro)",
    151110516,
    58022,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138593821,
    39291,
    true
  ],
  [
    "Interlude : Showtime",
    132061974,
    40140,
    false
  ],
  [
    "Interlude : Dive",
    129539170,
    17826,
    false
  ],
  [
    "WHO - Rock Remix",
    83756577,
    45604,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79792195,
    32458,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64420530,
    17805,
    false
  ],
  [
    "WHO - Instrumental",
    63171777,
    16588,
    false
  ],
  [
    "WHO - Funky Remix",
    61898169,
    17770,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61644718,
    16905,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56054162,
    6021,
    false
  ],
  [
    "Christmas Love",
    52482860,
    44460,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38559261,
    6519,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36679744,
    5844,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27075743,
    4777,
    false
  ],
  [
    "With you - Instrumental",
    22104888,
    1615,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8452701,
    3419,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5863234,
    1994,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5110236,
    511,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4355911,
    2245,
    false
  ]
];
const WHO_DATE = "2026-12-21";
const WHO = [
  ["BY", 3, "same", 1, 5693, -505],
  ["KR", 6, "up 2", 1, 59320, 3109],
  ["SG", 25, "up 5", 1, 20278, 2980],
  ["CL", 35, "down 7", 1, 63300, 2688],
  ["CR", 67, "down 31", 1, 10281, -3128],
  ["JP", 76, "up 8", 1, 81949, 609],
  ["KZ", 98, "up 28", 1, 6240, 855],
  ["VE", 158, "down 149", 1, 6596, -10366],
  ["PY", 185, "re", 1, 5442, null]
];
