// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-28";
const LIVE_AS_OF = "2026-12-29 15:54 KST";
const REFRESHED = "2026-12-29";
const TOTALS = {
  "streams": 8857931749,
  "daily": 1968199,
  "tracks": 34,
  "solo": 8181384645,
  "feat": 676547104
};
const SONGS = [
  [
    "WHO",
    2622772785,
    705545,
    false
  ],
  [
    "Like Crazy",
    1501176077,
    176289,
    false
  ],
  [
    "Set Me Free Pt.2",
    501945497,
    111789,
    false
  ],
  [
    "Be Mine",
    430184221,
    175515,
    false
  ],
  [
    "Like Crazy (English Version)",
    410932167,
    50760,
    false
  ],
  [
    "Closer Than This",
    347229992,
    68337,
    false
  ],
  [
    "With you",
    333820095,
    44444,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287451839,
    56499,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285371901,
    43818,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252391538,
    28027,
    true
  ],
  [
    "Face-off",
    175997554,
    33564,
    false
  ],
  [
    "Alone",
    162319060,
    31783,
    false
  ],
  [
    "Promise",
    161233712,
    58410,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160326181,
    59534,
    false
  ],
  [
    "Rebirth (Intro)",
    151450664,
    59539,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138783665,
    28009,
    true
  ],
  [
    "Interlude : Showtime",
    132288263,
    38757,
    false
  ],
  [
    "Interlude : Dive",
    129637133,
    14666,
    false
  ],
  [
    "WHO - Rock Remix",
    83970727,
    34220,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79966006,
    30047,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64498859,
    15367,
    false
  ],
  [
    "WHO - Instrumental",
    63244524,
    15112,
    false
  ],
  [
    "WHO - Funky Remix",
    61975558,
    15576,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61719431,
    14937,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56085865,
    5010,
    false
  ],
  [
    "Christmas Love",
    52817119,
    32768,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38597035,
    5592,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36713074,
    4972,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27102406,
    3910,
    false
  ],
  [
    "With you - Instrumental",
    22113012,
    1244,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8466417,
    1498,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5872067,
    1301,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5113453,
    496,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4363852,
    864,
    false
  ]
];
const WHO_DATE = "2026-12-27";
const WHO = [["BY", 4, "same", 1, 5457, -1172], ["KR", 6, "down 2", 1, 61035, -7429], ["SG", 11, "up 1", 1, 18256, -1700], ["CR", 30, "up 34", 1, 13095, 2956], ["CL", 60, "down 18", 1, 44743, -8617], ["JP", 96, "up 3", 1, 77704, -85]];
