// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-11-29";
const LIVE_AS_OF = "2026-11-30 12:18 PT";
const REFRESHED = "2026-11-30";
const TOTALS = {
  "streams": 8795305926,
  "daily": 2208449,
  "tracks": 34,
  "solo": 8122230491,
  "feat": 673075435
};
const SONGS = [
  [
    "WHO",
    2601017980,
    795046,
    false
  ],
  [
    "Like Crazy",
    1495756532,
    189944,
    false
  ],
  [
    "Set Me Free Pt.2",
    498154424,
    143754,
    false
  ],
  [
    "Be Mine",
    424753781,
    203154,
    false
  ],
  [
    "Like Crazy (English Version)",
    409294031,
    55319,
    false
  ],
  [
    "Closer Than This",
    344991753,
    74574,
    false
  ],
  [
    "With you",
    332447548,
    41168,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    285596346,
    67266,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    283892738,
    45041,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251448124,
    32058,
    true
  ],
  [
    "Face-off",
    174737359,
    44032,
    false
  ],
  [
    "Alone",
    161127388,
    41440,
    false
  ],
  [
    "Promise",
    159085746,
    67240,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158296561,
    72156,
    false
  ],
  [
    "Rebirth (Intro)",
    149833824,
    58827,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    137734573,
    35168,
    true
  ],
  [
    "Interlude : Showtime",
    131144123,
    43153,
    false
  ],
  [
    "Interlude : Dive",
    129132775,
    18967,
    false
  ],
  [
    "WHO - Rock Remix",
    82867051,
    33028,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79106002,
    25295,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64055330,
    15799,
    false
  ],
  [
    "WHO - Instrumental",
    62835917,
    15725,
    false
  ],
  [
    "WHO - Funky Remix",
    61544752,
    15776,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61294686,
    16060,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55923957,
    5733,
    false
  ],
  [
    "Christmas Love",
    51593238,
    28502,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38413737,
    6362,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36548151,
    5628,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    26967110,
    4639,
    false
  ],
  [
    "With you - Instrumental",
    22072103,
    1225,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8391232,
    3946,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5828919,
    1278,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5095549,
    0,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4322586,
    1146,
    false
  ]
];
const WHO_DATE = "2026-11-29";
const WHO = [["BY", 5, "down 2", 1, 5862, -1944], ["KR", 9, "down 3", 1, 58627, -6983], ["SG", 9, "same", 1, 21041, -796], ["VE", 9, "up 2", 1, 21470, -170], ["CR", 33, "up 30", 1, 13546, -157], ["CL", 38, "up 5", 1, 60627, -6238], ["PY", 39, "up 22", 1, 10235, 1531], ["TW", 89, "up 1", 1, 17678, 735], ["JP", 114, "down 6", 1, 75741, 1829], ["UY", 141, "re", 10, 4596, null]];
