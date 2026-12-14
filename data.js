// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-14";
const LIVE_AS_OF = "2026-12-14 13:54 PT";
const REFRESHED = "2026-12-14";
const TOTALS = {
  "streams": 8827588950,
  "daily": 2168751,
  "tracks": 34,
  "solo": 8152707615,
  "feat": 674881335
};
const SONGS = [
  [
    "WHO",
    2612143943,
    784073,
    false
  ],
  [
    "Like Crazy",
    1498498468,
    183399,
    false
  ],
  [
    "Set Me Free Pt.2",
    500264330,
    130893,
    false
  ],
  [
    "Be Mine",
    427502193,
    198687,
    false
  ],
  [
    "Like Crazy (English Version)",
    410130798,
    51608,
    false
  ],
  [
    "Closer Than This",
    346151651,
    76254,
    false
  ],
  [
    "With you",
    333145284,
    43596,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286542423,
    59583,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284659227,
    50339,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251934735,
    30066,
    true
  ],
  [
    "Face-off",
    175414712,
    40994,
    false
  ],
  [
    "Alone",
    161774667,
    37180,
    false
  ],
  [
    "Promise",
    160232169,
    68343,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159377194,
    66118,
    false
  ],
  [
    "Rebirth (Intro)",
    150647195,
    51624,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138287373,
    31732,
    true
  ],
  [
    "Interlude : Showtime",
    131733555,
    37061,
    false
  ],
  [
    "Interlude : Dive",
    129397330,
    15346,
    false
  ],
  [
    "WHO - Rock Remix",
    83405676,
    39959,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79555470,
    33380,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64293828,
    19864,
    false
  ],
  [
    "WHO - Instrumental",
    63055840,
    17290,
    false
  ],
  [
    "WHO - Funky Remix",
    61775099,
    18331,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61526026,
    18031,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56008088,
    5492,
    false
  ],
  [
    "Christmas Love",
    52138324,
    38676,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38508098,
    5124,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36632793,
    4759,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27037850,
    4165,
    false
  ],
  [
    "With you - Instrumental",
    22092048,
    1625,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8428784,
    2217,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5848518,
    1149,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5105103,
    596,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4340158,
    1197,
    false
  ]
];
const WHO_DATE = "2026-12-13";
const WHO = [["SG", 2, "down 1", 1, 24275, -992], ["BY", 3, "same", 1, 7644, -76], ["VE", 6, "up 1", 1, 19978, -961], ["KR", 7, "up 1", 1, 59555, 238], ["PY", 18, "re", 1, 13340, null], ["CL", 19, "up 8", 1, 71278, 1386], ["KZ", 57, "up 19", 1, 7389, 245], ["CR", 78, "re", 1, 9663, null], ["JP", 86, "down 1", 1, 82145, 845]];
