// Daily Spotify data. UPDATED and WHO_DATE are source dataset dates, never the retrieval time.
// REFRESHED is the Pacific (America/Los_Angeles) calendar date the daily routine last published this file.
// LIVE_AS_OF is the Pacific date and time the displayed song totals were read from Spotify's live play counts.
// SONGS: [title, total streams, daily gain or null, is feature]
// WHO: [country code, rank, movement, peak or null, daily streams, daily change or null]
const UPDATED = "2026-12-21";
const LIVE_AS_OF = "2026-12-21 14:45 PT";
const REFRESHED = "2026-12-21";
const TOTALS = {
  "streams": 8843511018,
  "daily": 1931136,
  "tracks": 34,
  "solo": 8167761368,
  "feat": 675749650
};
const SONGS = [
  [
    "WHO",
    2617820245,
    685329,
    false
  ],
  [
    "Like Crazy",
    1499888252,
    171672,
    false
  ],
  [
    "Set Me Free Pt.2",
    501137959,
    100905,
    false
  ],
  [
    "Be Mine",
    428900161,
    164629,
    false
  ],
  [
    "Like Crazy (English Version)",
    410547496,
    53126,
    false
  ],
  [
    "Closer Than This",
    346713361,
    68481,
    false
  ],
  [
    "With you",
    333481534,
    41286,
    false
  ],
  [
    "Smeraldo Garden Marching Band (feat. Loco)",
    287025772,
    64599,
    false
  ],
  [
    "VIBE (feat. Jimin of BTS)",
    285020747,
    42135,
    true
  ],
  [
    "Angel Pt. 1 (feat. Kodak Black, NLE Choppa, Jimin of BTS, JVKE & Muni Long)",
    252174373,
    30342,
    true
  ],
  [
    "Face-off",
    175736475,
    36656,
    false
  ],
  [
    "Alone",
    162071999,
    33174,
    false
  ],
  [
    "Promise",
    160775434,
    62317,
    false
  ],
  [
    "Slow Dance (feat. Sofia Carson)",
    159868837,
    60054,
    false
  ],
  [
    "Rebirth (Intro)",
    151052494,
    50242,
    false
  ],
  [
    "Angel Pt. 2 (feat. Jimin of BTS & JVKE feat. Charlie Puth & Muni Long)",
    138554530,
    34063,
    true
  ],
  [
    "Interlude : Showtime",
    132021834,
    38993,
    false
  ],
  [
    "Interlude : Dive",
    129521344,
    15637,
    false
  ],
  [
    "WHO - Rock Remix",
    83710973,
    36596,
    false
  ],
  [
    "WHO - Acoustic Remix",
    79759737,
    24662,
    false
  ],
  [
    "WHO - Shibuyakei Remix",
    64402725,
    13063,
    false
  ],
  [
    "WHO - Instrumental",
    63155189,
    11819,
    false
  ],
  [
    "WHO - Funky Remix",
    61880399,
    12615,
    false
  ],
  [
    "WHO - Beautiful Mind Remix",
    61627813,
    11725,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Trailer Version",
    56048141,
    5426,
    false
  ],
  [
    "Christmas Love",
    52438400,
    38159,
    false
  ],
  [
    "Like Crazy (Deep House Remix)",
    38552742,
    5761,
    false
  ],
  [
    "Like Crazy (UK Garage Remix)",
    36673900,
    5056,
    false
  ],
  [
    "Like Crazy (Instrumental)",
    27070966,
    4354,
    false
  ],
  [
    "With you - Instrumental",
    22103273,
    1774,
    false
  ],
  [
    "Angel Pt. 2 - Acoustic Version",
    8449282,
    2367,
    false
  ],
  [
    "Angel (feat. Muni Long, JVKE, NLE Choppa) (Anniversary Edition)",
    5861240,
    1719,
    false
  ],
  [
    "Angel Pt. 1 (feat. Jimin of BTS, JVKE & Muni Long) - Sped Up",
    5109725,
    545,
    false
  ],
  [
    "Angel Pt. 2 - Sped Up",
    4353666,
    1855,
    false
  ]
];
const WHO_DATE = "2026-12-19";
const WHO = [["BY", 4, "down 1", 1, 5551, -1573], ["KR", 8, "down 2", 1, 57894, 58], ["SG", 26, "down 1", 1, 20601, -551], ["VE", 30, "up 22", 1, 12131, 1066], ["CL", 40, "up 6", 1, 60898, -34], ["CR", 49, "up 28", 1, 13250, 2590], ["TH", 71, "re", 1, 61834, null], ["JP", 97, "down 20", 1, 76934, -1356], ["KZ", 111, "down 17", 1, 5994, -459]];
