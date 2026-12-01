// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-11-30";
const LIVE_AS_OF = "2026-12-01 14:09 PT";
const REFRESHED = "2026-12-01";
const TOTALS = {
  "streams": 8797673400,
  "daily": 2139579,
  "tracks": 34,
  "solo": 8124477385,
  "feat": 673196015
};
const SONGS = [
  [
    "WHO",
    2601867160,
    801370,
    false
  ],
  [
    "Like Crazy",
    1495963459,
    177464,
    false
  ],
  [
    "Set Me Free Pt.2",
    498312545,
    126735,
    false
  ],
  [
    "Be Mine",
    424968178,
    196659,
    false
  ],
  [
    "Like Crazy (English Version)",
    409350508,
    49670,
    false
  ],
  [
    "Closer Than This",
    345076153,
    69478,
    false
  ],
  [
    "With you",
    332495327,
    38575,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    285668529,
    59648,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    283940612,
    40845,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251482104,
    29790,
    true
  ],
  [
    "Face-off",
    174787618,
    41438,
    false
  ],
  [
    "Alone",
    161172289,
    38930,
    false
  ],
  [
    "Promise",
    159160079,
    63636,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158375916,
    66207,
    false
  ],
  [
    "Rebirth (Intro)",
    149899347,
    57430,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    137773299,
    34015,
    true
  ],
  [
    "Interlude : Showtime",
    131188792,
    40855,
    false
  ],
  [
    "Interlude : Dive",
    129151738,
    17851,
    false
  ],
  [
    "WHO - Rock Remix",
    82901998,
    33354,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79131181,
    27113,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64069732,
    17778,
    false
  ],
  [
    "WHO - Instrumental",
    62850220,
    17934,
    false
  ],
  [
    "WHO - Funky Remix",
    61559544,
    17572,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61308858,
    17311,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55929589,
    5682,
    false
  ],
  [
    "Christmas Love",
    51625271,
    29675,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38420569,
    5765,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36554010,
    5147,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    26971883,
    4398,
    false
  ],
  [
    "With you - Instrumental",
    22073362,
    1258,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8393512,
    3718,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5830277,
    1249,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5096080,
    0,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4323661,
    1029,
    false
  ]
];
const WHO_DATE = "2026-11-29";
const WHO = [["BY", 5, "down 2", 1, 5862, -1944], ["KR", 9, "down 3", 1, 58627, -6983], ["SG", 9, "same", 1, 21041, -796], ["VE", 9, "up 2", 1, 21470, -170], ["CR", 33, "up 30", 1, 13546, -157], ["CL", 38, "up 5", 1, 60627, -6238], ["PY", 39, "up 22", 1, 10235, 1531], ["TW", 89, "up 1", 1, 17678, 735], ["JP", 114, "down 6", 1, 75741, 1829], ["UY", 141, "re", 10, 4596, null]];
