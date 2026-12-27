// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-26";
const LIVE_AS_OF = "2026-12-27 16:01 KST";
const REFRESHED = "2026-12-27";
const TOTALS = {
  "streams": 8853990748,
  "daily": 1798877,
  "tracks": 34,
  "solo": 8177646887,
  "feat": 676343861
};
const SONGS = [
  [
    "WHO",
    2621383013,
    615946,
    false
  ],
  [
    "Like Crazy",
    1500821493,
    161646,
    false
  ],
  [
    "Set Me Free Pt.2",
    501721633,
    95449,
    false
  ],
  [
    "Be Mine",
    429817123,
    154175,
    false
  ],
  [
    "Like Crazy (English Version)",
    410831398,
    44250,
    false
  ],
  [
    "Closer Than This",
    347095148,
    63146,
    false
  ],
  [
    "With you",
    333728086,
    44367,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287342289,
    49606,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285280755,
    42433,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252335500,
    24954,
    true
  ],
  [
    "Face-off",
    175930915,
    28838,
    false
  ],
  [
    "Alone",
    162254504,
    28175,
    false
  ],
  [
    "Promise",
    161114860,
    55990,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160204177,
    54899,
    false
  ],
  [
    "Rebirth (Intro)",
    151335376,
    50967,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138727606,
    25211,
    true
  ],
  [
    "Interlude : Showtime",
    132210440,
    34184,
    false
  ],
  [
    "Interlude : Dive",
    129607340,
    14087,
    false
  ],
  [
    "WHO - Rock Remix",
    83904029,
    30871,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79907113,
    26810,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64469180,
    13496,
    false
  ],
  [
    "WHO - Instrumental",
    63216254,
    12311,
    false
  ],
  [
    "WHO - Funky Remix",
    61945957,
    12958,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61690435,
    12487,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56075607,
    4464,
    false
  ],
  [
    "Christmas Love",
    52741781,
    76703,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38585259,
    5670,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36702617,
    5239,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27094064,
    4335,
    false
  ],
  [
    "With you - Instrumental",
    22110290,
    1102,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8463157,
    1434,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5869287,
    1230,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5112459,
    498,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4361603,
    946,
    false
  ]
];
const WHO_DATE = "2026-12-25";
const WHO = [["BY", 7, "down 2", 1, 5226, 0], ["KR", 10, "down 1", 1, 62217, -4597], ["SG", 29, "down 1", 1, 19793, -1709], ["CL", 75, "down 6", 1, 55657, -6745], ["JP", 101, "up 9", 1, 80692, 2516], ["TH", 155, "re", 1, 41059, null], ["CZ", 159, "re", 1, 10208, null]];
