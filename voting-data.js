// JIMERICA Award & Poll Voting Command Center data.
// Checked Sunday, December 27, 2026 (KST). Every link below was opened and returned the real app or poll page.
// Deadlines are ISO 8601 with their zone. Items with no verified deadline have endsAt: null.
// No vote counts are stored here, because they change all day.
window.VOTING_DATA = {
  checkedAt: "2026-12-27",
  checkedLabel: "December 27, 2026 (KST)",
  polls: [
    {
      id: "podoal-member-dec-w4",
      title: "PODOAL Chart, December Week 4 (Member)",
      app: "PODOAL",
      status: "Open",
      detail: "Weekly member chart vote. Jimin was No. 1 on the chart when checked.",
      where: "Vote on the PODOAL website or in the app.",
      endsAt: "2026-12-27T15:00:00Z",
      endsLabel: "December 27, 2026, 11:59 PM KST",
      url: "https://podoal.io/en/chart/member/live/2026-12-w4",
      linkLabel: "Open PODOAL chart"
    },
    {
      id: "kiwing-gold-race-13-solo",
      title: "KIWING Gold Race, Solo (13th)",
      app: "KIWING",
      status: "Open",
      detail: "Solo Gold Race in the KIWING app. Jimin fan voting teams are asking PJMs to vote for Jimin here.",
      where: "App vote only. Open KIWING and find Gold Race, Solo.",
      endsAt: "2026-12-27T23:59:00+09:00",
      endsLabel: "December 27, 2026, 11:59 PM KST",
      url: "https://play.google.com/store/apps/details?id=kr.donga.kiwingAOS&hl=en_US",
      linkLabel: "Get KIWING"
    },
    {
      id: "kooky-aoty-2026-final",
      title: "Kooky Artist of the Year 2026",
      app: "Kooky",
      status: "Open",
      detail: "Final round with four artists. Jimin was No. 1 when checked.",
      where: "Vote on the Kooky page or in the Kooky app.",
      endsAt: "2026-12-30T11:00:00+09:00",
      endsLabel: "December 30, 2026, 11:00 AM KST",
      url: "https://www.kooky.io/campaign/136",
      linkLabel: "Open Kooky vote"
    },
    {
      id: "kingchoice-hot50-dec-2026",
      title: "KingChoice Hot 50 World Songs, December 2026",
      app: "KingChoice",
      status: "Open",
      detail: "Monthly fan poll of 50 songs. WHO, Like Crazy, Set Me Free Pt.2, Smeraldo Garden Marching Band and Closer Than This were all on the ballot.",
      where: "Vote on the KingChoice website. Free votes refill every hour.",
      endsAt: "2027-01-01T00:00:00+09:00",
      endsLabel: "December 31, 2026, 11:59 PM KST",
      url: "https://kingchoice.me/hot-50-world-songs-december-2026/",
      linkLabel: "Open KingChoice poll"
    },
    {
      id: "gda-2027-choeaedol-popularity",
      title: "41st Golden Disc Awards, CHOEAEDOL Most Popular Artist Award",
      app: "CHOEAEDOL",
      status: "Open",
      detail: "Fan-voted popularity award. BTS is one of the 36 nominees, and CHOEAEDOL says votes for a member also count toward the group.",
      where: "In CHOEAEDOL, open the Golden Disc Awards voting page or Jimin's community. You can vote each day from 12:00 AM to 11:30 PM KST.",
      endsAt: "2027-01-03T23:30:00+09:00",
      endsLabel: "January 3, 2027, 11:30 PM KST",
      url: "https://www.myloveidol.com/goldendisc/en/",
      linkLabel: "Open voting guide"
    },
    {
      id: "fanplus-league-male-94",
      title: "FanPlus 2026 League Vote, Male Idols, Round 94",
      app: "FanPlus",
      status: "Open",
      detail: "Popularity league vote. Jimin was No. 1 when checked. The top three win ad rewards.",
      where: "Vote on the FanPlus website or in the app.",
      endsAt: "2027-01-05T17:00:00+09:00",
      endsLabel: "January 5, 2027, 5:00 PM KST",
      endsNote: "Closing time as listed by fan voting accounts.",
      url: "https://fanplus.co.kr/en/votes/635",
      linkLabel: "Open FanPlus vote"
    },
    {
      id: "fandora-mkma-artist-male-prer2",
      title: "2027 MKMA Fandora Choice, Artist (Male), Pre-Round 2",
      app: "Fandora",
      status: "Open",
      detail: "Fan-voted award for the 2027 MKMA. Fandora's official nominee post lists Jimin among the Artist (Male) candidates.",
      where: "App vote only. Open Fandora and find the MKMA Fandora Choice vote.",
      endsAt: "2027-01-07T12:00:00+09:00",
      endsLabel: "January 7, 2027, 12:00 PM KST",
      endsNote: "Closing time as listed by fan voting accounts.",
      url: "https://thefandora.com/?view=vote",
      linkLabel: "Open Fandora"
    }
  ],
  apps: [
    {
      id: "app-choeaedol",
      title: "CHOEAEDOL",
      detail: "Idol ranking and vote app. You get daily hearts from the login bonus and keep hearts you earn from posts until you vote.",
      daily: "Log in once a day for the daily hearts and send them before voting closes.",
      reset: "Daily hearts reset at 11:30 PM KST. Voting runs 12:00 AM to 11:30 PM KST, and daily rankings reset at 12:00 AM KST.",
      url: "https://www.choeaedol.com/",
      linkLabel: "Open CHOEAEDOL"
    },
    {
      id: "app-fanplus",
      title: "FanPlus",
      detail: "Vote app and website where votes (VTs) go toward birthday, league and ad votes.",
      daily: "Open the app once a day for the daily votes, check in, and watch ads. On the website you can cast 1,000 free votes a day.",
      reset: "Daily vote points expire at 11:59:59 PM KST on the day you get them.",
      url: "https://fanplus.co.kr/en/votes",
      linkLabel: "Open FanPlus"
    },
    {
      id: "app-kooky",
      title: "Kooky",
      detail: "Global K-pop fandom platform for voting, rankings and funding projects.",
      daily: "Check in and collect Kooky each day so you have votes ready for the next ranking.",
      reset: "The daily reset is at 12:00 AM KST.",
      url: "https://www.kooky.io/",
      linkLabel: "Open Kooky"
    },
    {
      id: "app-idolchamp",
      title: "IdolChamp",
      detail: "Vote app used for music shows and award votes. Votes use Chamsims.",
      daily: "Tap attendance once a day for Time Chamsims. They last until the end of the month you earned them and expire on the 1st of the next month.",
      reset: "Time Chamsims expire on the 1st of the following month.",
      url: "https://www.idolchamp.co.kr/",
      linkLabel: "Open IdolChamp"
    },
    {
      id: "app-mubeat",
      title: "Mubeat",
      detail: "K-pop vote, chart and fandom ad app, also used for award votes.",
      daily: "Check in and collect vote tickets each day.",
      reset: "",
      url: "https://mubeat.tv/",
      linkLabel: "Open Mubeat"
    },
    {
      id: "app-podoal",
      title: "PODOAL",
      detail: "Global fandom platform with weekly member and solo charts and award votes.",
      daily: "Collect attendance rewards and vote on the current weekly chart.",
      reset: "",
      url: "https://podoal.io/en",
      linkLabel: "Open PODOAL"
    },
    {
      id: "app-whosfan",
      title: "Whosfan",
      detail: "Hanteo's fan app for voting and the Hanteo Music Awards votes.",
      daily: "Collect votes in the app and use them on open votes.",
      reset: "",
      url: "https://whosfan.com/",
      linkLabel: "Open Whosfan"
    },
    {
      id: "app-mnetplus",
      title: "Mnet Plus",
      detail: "Mnet's K-pop platform, one of the voting platforms for awards like the Hanteo Music Awards.",
      daily: "Check the Vote tab for open votes.",
      reset: "",
      url: "https://www.mnetplus.world/en",
      linkLabel: "Open Mnet Plus"
    },
    {
      id: "app-kdol",
      title: "KDOL",
      detail: "Idol ranking, ad and photo app where fans vote to win ads for their idol.",
      daily: "Collect daily votes and save them for birthday and anniversary ads.",
      reset: "",
      url: "https://kdol.me/",
      linkLabel: "Open KDOL"
    },
    {
      id: "app-fandora",
      title: "Fandora",
      detail: "Fandom app that runs the MKMA Fandora Choice votes.",
      daily: "Check in and collect jelly and hearts for open votes.",
      reset: "",
      url: "https://thefandora.com/",
      linkLabel: "Open Fandora"
    },
    {
      id: "app-kiwing",
      title: "KIWING",
      detail: "Fandom vote app connected to LUUX signage ads.",
      daily: "Check attendance and collect kiwis for open races.",
      reset: "",
      url: "https://play.google.com/store/apps/details?id=kr.donga.kiwingAOS&hl=en_US",
      linkLabel: "Get KIWING"
    },
    {
      id: "app-kingchoice",
      title: "KingChoice",
      detail: "International fan-voting website for K-pop polls and rankings.",
      daily: "Free votes refill at the top of every hour, and you can claim bonus votes once a day.",
      reset: "Free votes refill every hour.",
      url: "https://kingchoice.me/",
      linkLabel: "Open KingChoice"
    }
  ]
};
