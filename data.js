// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-09";
const LIVE_AS_OF = "2026-12-10 13:10 PT";
const REFRESHED = "2026-12-10";
const TOTALS = {
  "streams": 8818300953,
  "daily": 2463620,
  "tracks": 34,
  "solo": 8143929666,
  "feat": 674371287
};
const SONGS = [
  [
    "WHO",
    2608874768,
    885605,
    false
  ],
  [
    "Like Crazy",
    1497737363,
    204506,
    false
  ],
  [
    "Set Me Free Pt.2",
    499661322,
    152867,
    false
  ],
  [
    "Be Mine",
    426647953,
    206393,
    false
  ],
  [
    "Like Crazy (English Version)",
    409903719,
    57812,
    false
  ],
  [
    "Closer Than This",
    345812697,
    89209,
    false
  ],
  [
    "With you",
    332949150,
    54337,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286278883,
    71093,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284429338,
    57658,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251800569,
    39050,
    true
  ],
  [
    "Face-off",
    175227982,
    47934,
    false
  ],
  [
    "Alone",
    161608642,
    47333,
    false
  ],
  [
    "Promise",
    159919650,
    89512,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159064093,
    73871,
    false
  ],
  [
    "Rebirth (Intro)",
    150421510,
    61199,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138141380,
    43908,
    true
  ],
  [
    "Interlude : Showtime",
    131572009,
    45046,
    false
  ],
  [
    "Interlude : Dive",
    129330755,
    19444,
    false
  ],
  [
    "WHO - Rock Remix",
    83247769,
    42110,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79424369,
    35869,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64223380,
    17209,
    false
  ],
  [
    "WHO - Instrumental",
    62992683,
    15569,
    false
  ],
  [
    "WHO - Funky Remix",
    61708166,
    16488,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61459164,
    15973,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55984379,
    6867,
    false
  ],
  [
    "Christmas Love",
    51979301,
    40081,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38484740,
    6780,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36610641,
    6383,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27018906,
    5253,
    false
  ],
  [
    "With you - Instrumental",
    22086311,
    1816,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8418968,
    2904,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5843203,
    1484,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5102385,
    882,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4334805,
    1175,
    false
  ]
];
const WHO_DATE = "2026-12-08";
const WHO = [["BY", 3, "same", 1, 7751, 1594], ["SG", 5, "up 3", 1, 26283, 1448], ["VE", 6, "up 2", 1, 23225, 3600], ["KR", 8, "up 2", 1, 56613, 5465], ["PY", 23, "up 33", 1, 10025, 1233], ["CL", 30, "up 3", 1, 66466, -2662], ["CR", 65, "down 37", 1, 10911, -2778], ["JP", 71, "down 4", 1, 80434, -889], ["KZ", 79, "up 1", 1, 7285, 487], ["TW", 105, "down 31", 1, 16938, -1736], ["TH", 139, "up 2", 1, 41846, 157], ["CZ", 185, "re", 1, 11938, null]];
