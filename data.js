// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-24";
const LIVE_AS_OF = "2026-12-25 15:54 KST";
const REFRESHED = "2026-12-25";
const TOTALS = {
  "streams": 8850138820,
  "daily": 2255970,
  "tracks": 34,
  "solo": 8174007219,
  "feat": 676131601
};
const SONGS = [
  [
    "WHO",
    2620085622,
    756801,
    false
  ],
  [
    "Like Crazy",
    1500464561,
    200467,
    false
  ],
  [
    "Set Me Free Pt.2",
    501501907,
    129655,
    false
  ],
  [
    "Be Mine",
    429472100,
    192441,
    false
  ],
  [
    "Like Crazy (English Version)",
    410731518,
    61535,
    false
  ],
  [
    "Closer Than This",
    346953488,
    84339,
    false
  ],
  [
    "With you",
    333632324,
    54051,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287237743,
    67201,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285180190,
    61102,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252279832,
    34972,
    true
  ],
  [
    "Face-off",
    175864882,
    43044,
    false
  ],
  [
    "Alone",
    162190934,
    38966,
    false
  ],
  [
    "Promise",
    160990360,
    73826,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160082694,
    76335,
    false
  ],
  [
    "Rebirth (Intro)",
    151229444,
    63293,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138671579,
    37511,
    true
  ],
  [
    "Interlude : Showtime",
    132142754,
    40957,
    false
  ],
  [
    "Interlude : Dive",
    129577571,
    18420,
    false
  ],
  [
    "WHO - Rock Remix",
    83842641,
    40640,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79854493,
    34037,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64448983,
    14638,
    false
  ],
  [
    "WHO - Instrumental",
    63198604,
    13759,
    false
  ],
  [
    "WHO - Funky Remix",
    61926544,
    14476,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61671990,
    13697,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56065743,
    6105,
    false
  ],
  [
    "Christmas Love",
    52584713,
    57469,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38573242,
    7445,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36691915,
    6103,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27085388,
    5029,
    false
  ],
  [
    "With you - Instrumental",
    22108002,
    1648,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8459356,
    2141,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5866668,
    1630,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5111444,
    639,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4359591,
    1598,
    false
  ]
];
const WHO_DATE = "2026-12-22";
const WHO = [["KR", 6, "same", 1, 59183, -137], ["BY", 13, "down 10", 1, 3024, -2669], ["SG", 29, "down 4", 1, 19620, -658], ["CR", 31, "up 36", 1, 14007, 3726], ["CL", 41, "down 6", 1, 60000, -3300], ["JP", 97, "down 21", 1, 75654, -6295], ["KZ", 145, "down 47", 1, 5396, -844]];
