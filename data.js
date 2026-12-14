// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-13";
const LIVE_AS_OF = "2026-12-13 08:42 PT";
const REFRESHED = "2026-12-13";
const TOTALS = {
  "streams": 8825420199,
  "daily": 2297887,
  "tracks": 34,
  "solo": 8150651001,
  "feat": 674769198
};
const SONGS = [
  [
    "WHO",
    2611359870,
    829240,
    false
  ],
  [
    "Like Crazy",
    1498315069,
    183501,
    false
  ],
  [
    "Set Me Free Pt.2",
    500133437,
    141114,
    false
  ],
  [
    "Be Mine",
    427303506,
    222157,
    false
  ],
  [
    "Like Crazy (English Version)",
    410079190,
    55502,
    false
  ],
  [
    "Closer Than This",
    346075397,
    84654,
    false
  ],
  [
    "With you",
    333101688,
    45986,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286482840,
    67841,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284608888,
    55740,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251904669,
    32445,
    true
  ],
  [
    "Face-off",
    175373718,
    45458,
    false
  ],
  [
    "Alone",
    161737487,
    40811,
    false
  ],
  [
    "Promise",
    160163826,
    75037,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159311076,
    76696,
    false
  ],
  [
    "Rebirth (Intro)",
    150595571,
    57877,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138255641,
    33507,
    true
  ],
  [
    "Interlude : Showtime",
    131696494,
    41588,
    false
  ],
  [
    "Interlude : Dive",
    129381984,
    16191,
    false
  ],
  [
    "WHO - Rock Remix",
    83365717,
    36210,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79522090,
    29406,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64273964,
    15585,
    false
  ],
  [
    "WHO - Instrumental",
    63038550,
    14779,
    false
  ],
  [
    "WHO - Funky Remix",
    61756768,
    15264,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61507995,
    14990,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56002596,
    5788,
    false
  ],
  [
    "Christmas Love",
    52099648,
    38538,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38502974,
    5464,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36628034,
    5257,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27033685,
    4429,
    false
  ],
  [
    "With you - Instrumental",
    22090423,
    1364,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8426567,
    2281,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5847369,
    1318,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5104507,
    596,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4338961,
    1273,
    false
  ]
];
const WHO_DATE = "2026-12-12";
const WHO = [["SG", 1, "up 9", 1, 25267, 2216], ["BY", 3, "same", 1, 7720, -564], ["VE", 7, "re", 1, 20939, null], ["KR", 8, "down 1", 1, 59317, -1260], ["CL", 27, "up 4", 1, 69892, -1329], ["TH", 72, "re", 1, 57300, null], ["KZ", 76, "up 12", 1, 7144, 209], ["JP", 85, "down 20", 1, 81300, -3203]];
