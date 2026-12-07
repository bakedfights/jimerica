// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-06";
const LIVE_AS_OF = "2026-12-07 12:08 PT";
const REFRESHED = "2026-12-07";
const TOTALS = {
  "streams": 8808669856,
  "daily": 2333572,
  "tracks": 34,
  "solo": 8134823156,
  "feat": 673846700
};
const SONGS = [
  [
    "WHO",
    2605386522,
    835845,
    false
  ],
  [
    "Like Crazy",
    1496953987,
    199047,
    false
  ],
  [
    "Set Me Free Pt.2",
    499056896,
    147283,
    false
  ],
  [
    "Be Mine",
    425834546,
    201390,
    false
  ],
  [
    "Like Crazy (English Version)",
    409668033,
    58870,
    false
  ],
  [
    "Closer Than This",
    345475769,
    77711,
    false
  ],
  [
    "With you",
    332746692,
    44502,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    286004673,
    70209,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    284212124,
    54219,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    251656413,
    32224,
    true
  ],
  [
    "Face-off",
    175033566,
    45694,
    false
  ],
  [
    "Alone",
    161418303,
    44692,
    false
  ],
  [
    "Promise",
    159572465,
    82879,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    158759186,
    76350,
    false
  ],
  [
    "Rebirth (Intro)",
    150183861,
    59460,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    137978163,
    37103,
    true
  ],
  [
    "Interlude : Showtime",
    131400788,
    44931,
    false
  ],
  [
    "Interlude : Dive",
    129253650,
    19747,
    false
  ],
  [
    "WHO - Rock Remix",
    83090302,
    35211,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79284184,
    28351,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64155262,
    16346,
    false
  ],
  [
    "WHO - Instrumental",
    62931054,
    15813,
    false
  ],
  [
    "WHO - Funky Remix",
    61643082,
    16240,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61394753,
    17011,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    55959012,
    5765,
    false
  ],
  [
    "Christmas Love",
    51819688,
    41589,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38458012,
    6766,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36585730,
    5791,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    26998827,
    4622,
    false
  ],
  [
    "With you - Instrumental",
    22079769,
    1640,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8407851,
    3322,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5837599,
    1341,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5099277,
    596,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4329817,
    1012,
    false
  ]
];
const WHO_DATE = "2026-12-05";
const WHO = [["BY", 3, "up 3", 1, 7605, 1578], ["KR", 6, "up 1", 1, 60133, -841], ["VE", 6, "up 2", 1, 22020, 384], ["SG", 8, "up 4", 1, 21550, -2097], ["PY", 37, "up 18", 1, 11770, 2771], ["CL", 39, "up 10", 1, 65185, -3584], ["CR", 59, "down 8", 1, 12275, -517], ["JP", 80, "down 8", 1, 84918, 1683], ["TW", 84, "up 11", 1, 18384, -71], ["CZ", 185, "re", 1, 11778, null]];
