// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the KST (Asia/Seoul) calendar date the daily routine last published this file.
// LIVE_AS_OF is the KST date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-27";
const LIVE_AS_OF = "2026-12-28 15:55 KST";
const REFRESHED = "2026-12-28";
const TOTALS = {
  "streams": 8855963550,
  "daily": 1972802,
  "tracks": 34,
  "solo": 8179516300,
  "feat": 676447250
};
const SONGS = [
  [
    "WHO",
    2622067240,
    684227,
    false
  ],
  [
    "Like Crazy",
    1500999788,
    178295,
    false
  ],
  [
    "Set Me Free Pt.2",
    501833708,
    112075,
    false
  ],
  [
    "Be Mine",
    430008706,
    191583,
    false
  ],
  [
    "Like Crazy (English Version)",
    410881407,
    50009,
    false
  ],
  [
    "Closer Than This",
    347161655,
    66507,
    false
  ],
  [
    "With you",
    333775651,
    47565,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287395340,
    53051,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285328083,
    47328,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252363511,
    28011,
    true
  ],
  [
    "Face-off",
    175963990,
    33075,
    false
  ],
  [
    "Alone",
    162287277,
    32773,
    false
  ],
  [
    "Promise",
    161175302,
    60442,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    160266647,
    62470,
    false
  ],
  [
    "Rebirth (Intro)",
    151391125,
    55749,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138755656,
    28050,
    true
  ],
  [
    "Interlude : Showtime",
    132249506,
    39066,
    false
  ],
  [
    "Interlude : Dive",
    129622467,
    15127,
    false
  ],
  [
    "WHO - Rock Remix",
    83936507,
    32478,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79935959,
    28846,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64483492,
    14312,
    false
  ],
  [
    "WHO - Instrumental",
    63229412,
    13158,
    false
  ],
  [
    "WHO - Funky Remix",
    61959982,
    14025,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61704494,
    14059,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56080855,
    5248,
    false
  ],
  [
    "Christmas Love",
    52784351,
    42570,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38591443,
    6184,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36708102,
    5485,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27098496,
    4432,
    false
  ],
  [
    "With you - Instrumental",
    22111768,
    1478,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8464919,
    1762,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5870766,
    1479,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5112957,
    498,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4362988,
    1385,
    false
  ]
];
const WHO_DATE = "2026-12-26";
const WHO = [["KR", 4, "up 6", 1, 68464, 6247], ["BY", 4, "up 3", 1, 6629, 1403], ["SG", 12, "up 17", 1, 19956, 163], ["CL", 42, "up 33", 1, 53360, -2297], ["CR", 64, "re", 1, 10139, null], ["JP", 99, "up 2", 1, 77789, -2903], ["CZ", 136, "up 23", 1, 10776, 568], ["KZ", 162, "re", 1, 5218, null]];
