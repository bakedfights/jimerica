// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-16";
const LIVE_AS_OF = "2026-12-16 16:15 PT";
const REFRESHED = "2026-12-16";
const TOTALS = {
  "streams": 8832558339,
  "daily": 2514873,
  "tracks": 34,
  "solo": 8157408401,
  "feat": 675149938
};
const SONGS = [
  [
    "WHO",
    2613897691,
    894021,
    false
  ],
  [
    "Like Crazy",
    1498930106,
    218388,
    false
  ],
  [
    "Set Me Free Pt.2",
    500561979,
    150104,
    false
  ],
  [
    "Be Mine",
    427959861,
    235368,
    false
  ],
  [
    "Like Crazy (English Version)",
    410254838,
    62137,
    false
  ],
  [
    "Closer Than This",
    346338579,
    95103,
    false
  ],
  [
    "With you",
    333252519,
    54787,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286677559,
    67504,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284783498,
    64174,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252003647,
    34588,
    true
  ],
  [
    "Face-off",
    175517724,
    51778,
    false
  ],
  [
    "Alone",
    161872040,
    49037,
    false
  ],
  [
    "Promise",
    160405993,
    87292,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159541433,
    81882,
    false
  ],
  [
    "Rebirth (Intro)",
    150769358,
    61478,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138362793,
    38509,
    true
  ],
  [
    "Interlude : Showtime",
    131818329,
    42293,
    false
  ],
  [
    "Interlude : Dive",
    129433253,
    17081,
    false
  ],
  [
    "WHO - Rock Remix",
    83492905,
    43551,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79619330,
    29901,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64326474,
    15314,
    false
  ],
  [
    "WHO - Instrumental",
    63085694,
    14470,
    false
  ],
  [
    "WHO - Funky Remix",
    61806795,
    15355,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61556749,
    14801,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56020087,
    5943,
    false
  ],
  [
    "Christmas Love",
    52224281,
    43263,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38520861,
    6491,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36644807,
    6135,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27048060,
    5124,
    false
  ],
  [
    "With you - Instrumental",
    22095356,
    1728,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8434450,
    3238,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5851740,
    1674,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5106664,
    876,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4342886,
    1485,
    false
  ]
];
const WHO_DATE = "2026-12-15";
const WHO = [["BY", 3, "same", 1, 8144, 500], ["KR", 7, "same", 1, 60570, 1015], ["SG", 9, "down 7", 1, 25098, 823], ["VE", 23, "down 17", 1, 14123, -5855], ["CL", 25, "down 6", 1, 74619, 3341], ["PY", 34, "down 16", 1, 8541, -4799], ["KZ", 55, "up 2", 1, 7571, 182], ["JP", 68, "up 18", 1, 83639, 1494], ["CR", 72, "up 6", 1, 9945, 282], ["TW", 186, "re", 1, 14120, null], ["UY", 193, "re", 10, 3746, null]];
