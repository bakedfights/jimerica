// Solo achievements. Refresh manually (see FANSITE.md). Credit Spotify only; do not cite the internal data aggregator.
// Chart rows: [title, days charted, days in top 10, peak, days at peak, total chart streams]
const ACH_CHART_ASOF = "2026-11-29";
const ACH_US = [["WHO", 545, 137, 1, 1, 459929417], ["Like Crazy", 268, 2, 5, 0, 114055874], ["Smeraldo Garden Marching Band", 22, 0, 24, 0, 15065134], ["Be Mine", 42, 0, 82, 0, 14378363], ["Like Crazy (English Version)", 22, 1, 6, 0, 8797034], ["Set Me Free Pt.2", 12, 0, 39, 0, 4975621], ["Closer Than This", 3, 0, 164, 0, 1094297], ["Face-off", 2, 0, 110, 0, 730058], ["Alone", 2, 0, 151, 0, 645539], ["With you", 2, 0, 92, 0, 524568]];
const ACH_US_SRC = "https://charts.spotify.com/charts/view/regional-us-daily/latest";
// Set by ach_charts.py when WHO strictly leads all K-pop-act songs on US Daily (days and streams). Weekly fields only if WHO also leads US Weekly. Null hides the site line.
const ACH_US_KPOP_LEAD = {"days":545,"streams":459929417,"weeks":79,"weeklyStreams":461949221};
const ACH_KR = [["WHO", 864, 806, 1, 548, 110125636], ["Like Crazy", 1104, 580, 1, 268, 54194685], ["Be Mine", 844, 408, 2, 69, 30175972], ["Like Crazy (English Version)", 500, 480, 1, 1, 25966831], ["Closer Than This", 763, 305, 2, 6, 23537913], ["Set Me Free Pt.2", 514, 484, 1, 1, 21851515], ["Smeraldo Garden Marching Band", 575, 238, 2, 21, 17427982], ["Rebirth (Intro)", 551, 133, 4, 0, 14395329], ["Slow Dance", 552, 105, 5, 0, 13489301], ["Interlude : Showtime", 498, 63, 4, 0, 11867832], ["Alone", 486, 45, 5, 0, 8789937], ["Face-off", 486, 51, 5, 0, 8656631], ["Interlude : Dive", 486, 34, 7, 0, 7388039], ["Who (Rock Remix)", 398, 6, 5, 0, 5715593], ["Who (Acoustic Remix)", 392, 3, 5, 0, 5578317], ["Who (Shibuyakei Remix)", 381, 3, 6, 0, 5295390], ["Who (Funky Remix)", 378, 3, 8, 0, 5201687], ["Who (Instrumental)", 376, 0, 11, 0, 5164996], ["Who (Beautiful Mind Remix)", 376, 2, 9, 0, 5139409], ["With you", 683, 50, 2, 1, 5079578], ["Promise", 501, 7, 8, 0, 3555329], ["Christmas Love", 464, 0, 17, 0, 3071424], ["Like Crazy (Deep House Remix)", 305, 0, 22, 0, 2294976], ["Like Crazy (UK Garage Remix)", 309, 0, 27, 0, 2241103], ["Like Crazy (Instrumental)", 257, 0, 40, 0, 1590996], ["With You - Instrumental", 93, 0, 14, 0, 420460]];
const ACH_KR_SRC = "https://charts.spotify.com/charts/view/regional-kr-daily/latest";
// Korean Business Research Institute boy group member brand reputation: [month, rank, index, source url, published]
const ACH_BRAND = [
 ["November 2026",1,4733558,"https://www.soompi.com/article/1886853wpp/november-boy-group-member-brand-reputation-rankings-announced-8","2026-11-14"],
 ["October 2026",1,4822962,"https://www.soompi.com/article/1879096wpp/october-boy-group-member-brand-reputation-rankings-announced-8","2026-10-17"],
 ["September 2026",1,3905514,"https://www.starnewskorea.com/music/2026/09/19/2026091908430512782","2026-09-19"],
 ["August 2026",1,3992107,"https://www.starnewskorea.com/music/2026/08/19/2026081907380080934","2026-08-19"]
];
const ACH_BRAND_NOTE = ["61 total #1s, a record, as reported after the August 2026 ranking (StarNews/TopStarNews). The September, October, and November reports did not restate the cumulative count.","https://www.topstarnews.net/news/articleView.html?idxno=16166992"];
