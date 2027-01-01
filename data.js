// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-31";
const LIVE_AS_OF = "2027-01-01 11:03 KST";
const REFRESHED = "2027-01-01";
const TOTALS = {
  "streams": 8864389431,
  "daily": 2197772,
  "tracks": 34,
  "solo": 8187487851,
  "feat": 676901580
};
const SONGS = [
  [
    "WHO",
    2624901952,
    737959,
    false
  ],
  [
    "Like Crazy",
    1501792565,
    203216,
    false
  ],
  [
    "Set Me Free Pt.2",
    502329524,
    128546,
    false
  ],
  [
    "Be Mine",
    430791959,
    206276,
    false
  ],
  [
    "Like Crazy (English Version)",
    411120620,
    70066,
    false
  ],
  [
    "Closer Than This",
    347458269,
    76810,
    false
  ],
  [
    "With you",
    333981892,
    53308,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287629541,
    61685,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285531392,
    52254,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252487971,
    32327,
    true
  ],
  [
    "Face-off",
    176119016,
    44602,
    false
  ],
  [
    "Alone",
    162433001,
    39522,
    false
  ],
  [
    "Promise",
    161461390,
    82878,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160527916,
    68756,
    false
  ],
  [
    "Rebirth (Intro)",
    151623743,
    54261,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138882217,
    33097,
    true
  ],
  [
    "Interlude : Showtime",
    132405277,
    35834,
    false
  ],
  [
    "Interlude : Dive",
    129687659,
    16520,
    false
  ],
  [
    "WHO - Rock Remix",
    84088072,
    38579,
    false
  ],
  [
    "WHO - Acoustic Remix",
    80065092,
    33735,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64548834,
    16613,
    false
  ],
  [
    "WHO - Instrumental",
    63292212,
    15926,
    false
  ],
  [
    "WHO - Funky Remix",
    62025234,
    16163,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61768223,
    15643,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56102657,
    5468,
    false
  ],
  [
    "Christmas Love",
    52911828,
    30037,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38617773,
    6631,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36733169,
    6926,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27117522,
    4991,
    false
  ],
  [
    "With you - Instrumental",
    22117196,
    1482,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8475919,
    4256,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5876729,
    1533,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5115280,
    568,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4367787,
    1304,
    false
  ]
];
const WHO_DATE = "2026-12-29";
const WHO = [["BY", 4, "up 2", 1, 5469, 349], ["KR", 6, "same", 1, 65636, 3299], ["SG", 17, "up 3", 1, 19677, 1334], ["CL", 65, "down 5", 1, 48056, -1228], ["CR", 91, "up 1", 1, 9217, 307], ["JP", 108, "down 11", 1, 72907, -2564], ["CZ", 174, "re", 1, 10121, null], ["TH", 190, "down 103", 1, 34468, -21307]];
