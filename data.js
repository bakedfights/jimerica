// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-23";
const LIVE_AS_OF = "2026-12-24 06:22 KST";
const REFRESHED = "2026-12-24";
const TOTALS = {
  "streams": 8847882850,
  "daily": 2184667,
  "tracks": 34,
  "solo": 8171884834,
  "feat": 675998016
};
const SONGS = [
  [
    "WHO",
    2619328821,
    752977,
    false
  ],
  [
    "Like Crazy",
    1500264094,
    183446,
    false
  ],
  [
    "Set Me Free Pt.2",
    501372252,
    118574,
    false
  ],
  [
    "Be Mine",
    429279659,
    193783,
    false
  ],
  [
    "Like Crazy (English Version)",
    410669983,
    62779,
    false
  ],
  [
    "Closer Than This",
    346869149,
    79313,
    false
  ],
  [
    "With you",
    333578273,
    48107,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287170542,
    74089,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285119088,
    49489,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252244860,
    35447,
    true
  ],
  [
    "Face-off",
    175821838,
    43191,
    false
  ],
  [
    "Alone",
    162151968,
    40432,
    false
  ],
  [
    "Promise",
    160916534,
    73820,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160006359,
    67977,
    false
  ],
  [
    "Rebirth (Intro)",
    151166151,
    55635,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138634068,
    40247,
    true
  ],
  [
    "Interlude : Showtime",
    132101797,
    39823,
    false
  ],
  [
    "Interlude : Dive",
    129559151,
    19981,
    false
  ],
  [
    "WHO - Rock Remix",
    83802001,
    45424,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79820456,
    28261,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64434345,
    13815,
    false
  ],
  [
    "WHO - Instrumental",
    63184845,
    13068,
    false
  ],
  [
    "WHO - Funky Remix",
    61912068,
    13899,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61658293,
    13575,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56059638,
    5476,
    false
  ],
  [
    "Christmas Love",
    52527244,
    44384,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38565797,
    6536,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36685812,
    6068,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27080359,
    4616,
    false
  ],
  [
    "With you - Instrumental",
    22106354,
    1466,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8457215,
    4514,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5865038,
    1804,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5110805,
    569,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4357993,
    2082,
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
