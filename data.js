// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-30";
const LIVE_AS_OF = "2026-12-31 11:00 KST";
const REFRESHED = "2026-12-31";
const TOTALS = {
  "streams": 8862191659,
  "daily": 2119557,
  "tracks": 34,
  "solo": 8185407757,
  "feat": 676783902
};
const SONGS = [
  [
    "WHO",
    2624163993,
    689152,
    false
  ],
  [
    "Like Crazy",
    1501589349,
    214583,
    false
  ],
  [
    "Set Me Free Pt.2",
    502200978,
    124701,
    false
  ],
  [
    "Be Mine",
    430585683,
    188226,
    false
  ],
  [
    "Like Crazy (English Version)",
    411050554,
    55591,
    false
  ],
  [
    "Closer Than This",
    347381459,
    78167,
    false
  ],
  [
    "With you",
    333928584,
    55726,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287567856,
    59321,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285479138,
    52536,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252455644,
    32455,
    true
  ],
  [
    "Face-off",
    176074414,
    37779,
    false
  ],
  [
    "Alone",
    162393479,
    37178,
    false
  ],
  [
    "Promise",
    161378512,
    72276,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160459160,
    67920,
    false
  ],
  [
    "Rebirth (Intro)",
    151569482,
    59721,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138849120,
    33272,
    true
  ],
  [
    "Interlude : Showtime",
    132369443,
    42941,
    false
  ],
  [
    "Interlude : Dive",
    129671139,
    17102,
    false
  ],
  [
    "WHO - Rock Remix",
    84049493,
    39848,
    false
  ],
  [
    "WHO - Acoustic Remix",
    80031357,
    32902,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64532221,
    15940,
    false
  ],
  [
    "WHO - Instrumental",
    63276286,
    15180,
    false
  ],
  [
    "WHO - Funky Remix",
    62009071,
    15699,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61752580,
    15975,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56097189,
    5656,
    false
  ],
  [
    "Christmas Love",
    52881791,
    32059,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38611142,
    7034,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36726243,
    6651,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27112531,
    5241,
    false
  ],
  [
    "With you - Instrumental",
    22115714,
    1427,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8471663,
    3372,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5875196,
    1701,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5114712,
    746,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4366483,
    1479,
    false
  ]
];
const WHO_DATE = "2026-12-29";
const WHO = [["BY", 4, "up 2", 1, 5469, 349], ["KR", 6, "same", 1, 65636, 3299], ["SG", 17, "up 3", 1, 19677, 1334], ["CL", 65, "down 5", 1, 48056, -1228], ["CR", 91, "up 1", 1, 9217, 307], ["JP", 108, "down 11", 1, 72907, -2564], ["CZ", 174, "re", 1, 10121, null], ["TH", 190, "down 103", 1, 34468, -21307]];
