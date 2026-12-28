// JIMERICA Billboard & Chart Tracking Week tool.
// Tracking weeks are computed in each chart's own time zone with Intl, so EST/EDT and GMT/BST are handled automatically.
(function () {
  "use strict";

  var KST = "Asia/Seoul";
  var DAY = 86400000;

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // ---------- time zone helpers ----------
  var partsCache = {};
  function parts(date, tz) {
    var f = partsCache[tz];
    if (!f) {
      f = partsCache[tz] = new Intl.DateTimeFormat("en-US", {
        timeZone: tz, hourCycle: "h23", weekday: "short",
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      });
    }
    var o = {};
    f.formatToParts(date).forEach(function (p) { o[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    return { y: +o.year, m: +o.month, d: +o.day, h: (+o.hour) % 24, mi: +o.minute, s: +o.second, wd: wd };
  }

  // Offset of tz from UTC at a given instant, in ms.
  function offsetAt(ms, tz) {
    var p = parts(new Date(ms), tz);
    var wall = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s);
    return wall - Math.floor(ms / 1000) * 1000;
  }

  // Instant for a wall-clock date/time in tz.
  function zonedToUtc(y, m, d, h, mi, s, tz) {
    var guess = Date.UTC(y, m - 1, d, h, mi, s);
    var off = offsetAt(guess, tz);
    var t = guess - off;
    var off2 = offsetAt(t, tz);
    if (off2 !== off) t = guess - off2;
    return t;
  }

  // Add days to a calendar date (no time zone involved).
  function addDays(y, m, d, n) {
    var t = new Date(Date.UTC(y, m - 1, d + n));
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  }

  // ---------- charts ----------
  var CHARTS = [
    {
      id: "billboard", name: "Billboard (US & Global 200)", tz: "America/New_York", startDay: 5,
      covers: "Hot 100, Billboard 200, Global 200 and Global Excl. U.S.",
      window: "Friday 12:00 AM to Thursday 11:59 PM Eastern Time",
      zoneLabel: "ET"
    },
    {
      id: "uk", name: "UK Official Charts", tz: "Europe/London", startDay: 5,
      covers: "Official Singles Chart and Official Albums Chart",
      window: "Friday 12:00 AM to Thursday 11:59 PM UK time",
      zoneLabel: "UK"
    },
    {
      id: "spotify", name: "Spotify Weekly Charts", tz: "UTC", startDay: 5,
      covers: "Weekly Top Songs and Top Albums, global and by country",
      window: "Friday 12:00 AM to Thursday 11:59 PM UTC",
      zoneLabel: "UTC"
    },
    {
      id: "circle", name: "Circle Chart (Korea)", tz: KST, startDay: 0,
      covers: "Circle Digital Chart, streaming, download and album charts",
      window: "Sunday 12:00 AM to Saturday 11:59 PM KST",
      zoneLabel: "KST"
    }
  ];

  function weekFor(chart, now) {
    var p = parts(now, chart.tz);
    var back = (p.wd - chart.startDay + 7) % 7;
    var s = addDays(p.y, p.m, p.d, -back);
    var e = addDays(s.y, s.m, s.d, 7);
    var last = addDays(s.y, s.m, s.d, 6);
    var start = zonedToUtc(s.y, s.m, s.d, 0, 0, 0, chart.tz);
    var end = zonedToUtc(e.y, e.m, e.d, 0, 0, 0, chart.tz); // exclusive end = start of next week
    return { start: start, end: end, s: s, last: last };
  }

  function fmtDate(cal, withYear) {
    var d = new Date(Date.UTC(cal.y, cal.m - 1, cal.d, 12));
    return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: withYear ? "numeric" : undefined }).format(d);
  }

  function fmtIn(ms, tz) {
    var o = { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true, weekday: "short" };
    if (tz) o.timeZone = tz;
    return new Intl.DateTimeFormat("en-US", o).format(new Date(ms));
  }

  function buildCards() {
    var wrap = $("week-cards");
    if (!wrap) return;
    wrap.innerHTML = CHARTS.map(function (c) {
      return '<article class="cw-card" data-chart="' + c.id + '">' +
        '<h3>' + esc(c.name) + '</h3>' +
        '<p class="cw-covers">' + esc(c.covers) + '</p>' +
        '<p class="cw-window">Tracking week: ' + esc(c.window) + '</p>' +
        '<p class="cw-window">This week: <b data-f="range">…</b></p>' +
        '<div class="cw-count" role="timer" aria-live="off" aria-label="Time left in the ' + esc(c.name) + ' tracking week">' +
          '<div><b data-f="d">--</b><span>Days</span></div>' +
          '<div><b data-f="h">--</b><span>Hours</span></div>' +
          '<div><b data-f="m">--</b><span>Min</span></div>' +
          '<div><b data-f="s">--</b><span>Sec</span></div>' +
        '</div>' +
        '<span class="cw-soon" data-f="soon" hidden>Last day of the tracking week</span>' +
        '<ul class="cw-deadlines">' +
          '<li><span>Closes in KST:</span> <b data-f="kst">…</b></li>' +
          '<li><span>Closes in your time:</span> <b data-f="local">…</b></li>' +
        '</ul>' +
        '<div class="cw-bar" role="progressbar" aria-label="' + esc(c.name) + ' tracking week progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-f="bar"><span data-f="fill"></span></div>' +
        '<p class="cw-pct" data-f="pct"></p>' +
      '</article>';
    }).join("");
  }

  function renderWeeks(now) {
    CHARTS.forEach(function (c) {
      var card = document.querySelector('.cw-card[data-chart="' + c.id + '"]');
      if (!card) return;
      var w = weekFor(c, now.getTime());
      var left = Math.max(0, w.end - now.getTime());
      var secs = Math.ceil(left / 1000);
      var d = Math.floor(secs / 86400), h = Math.floor((secs % 86400) / 3600), m = Math.floor((secs % 3600) / 60), s = secs % 60;
      var pct = Math.min(100, Math.max(0, (now.getTime() - w.start) / (w.end - w.start) * 100));
      var q = function (f) { return card.querySelector('[data-f="' + f + '"]'); };
      q("d").textContent = String(d);
      q("h").textContent = pad(h);
      q("m").textContent = pad(m);
      q("s").textContent = pad(s);
      q("range").textContent = fmtDate(w.s, false) + " to " + fmtDate(w.last, true);
      // The close is 11:59:59 PM on the last day, one second before the next week starts.
      var closeAt = w.end - 1000;
      q("kst").textContent = fmtIn(closeAt, KST) + " KST";
      q("local").textContent = fmtIn(closeAt, null);
      var pctText = pct.toFixed(1) + "% of this tracking week has passed";
      q("pct").textContent = pctText;
      q("fill").style.width = pct.toFixed(2) + "%";
      q("bar").setAttribute("aria-valuenow", pct.toFixed(1));
      var soon = left <= DAY;
      q("soon").hidden = !soon;
      card.classList.toggle("is-soon", soon);
    });
  }

  function renderClocks(now) {
    var k = $("kst-clock"), l = $("local-clock");
    if (k) k.textContent = new Intl.DateTimeFormat("en-US", { timeZone: KST, hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(now);
    if ($("kst-date")) $("kst-date").textContent = new Intl.DateTimeFormat("en-US", { timeZone: KST, weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(now) + " KST";
    if (l) l.textContent = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(now);
    var zone = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    if ($("local-zone")) $("local-zone").textContent = zone;
  }

  // ---------- versions & remixes ----------
  var SONGS_INFO = [
    {
      id: "who", tab: "WHO", title: "WHO",
      blurb: "WHO came out with MUSE and the remixes followed four days later. All seven versions are versions of the same song.",
      versions: ["WHO", "WHO - Acoustic Remix", "WHO - Rock Remix", "WHO - Shibuyakei Remix", "WHO - Funky Remix", "WHO - Beautiful Mind Remix", "WHO - Instrumental"]
    },
    {
      id: "likecrazy", tab: "Like Crazy", title: "Like Crazy",
      blurb: "Like Crazy has an English version, two remixes and an instrumental. They're all versions of Like Crazy.",
      versions: ["Like Crazy", "Like Crazy (English Version)", "Like Crazy (Deep House Remix)", "Like Crazy (UK Garage Remix)", "Like Crazy (Instrumental)"]
    },
    {
      id: "bemine", tab: "Be Mine", title: "Be Mine",
      blurb: "Be Mine has the original from MUSE and an English version released two weeks later.",
      versions: ["Be Mine", "Be Mine (English Version)"]
    },
    {
      id: "setmefree", tab: "Set Me Free Pt.2", title: "Set Me Free Pt.2",
      blurb: "Set Me Free Pt.2 has one version on streaming so every stream and download goes to that one entry.",
      versions: ["Set Me Free Pt.2"]
    },
    {
      id: "smeraldo", tab: "Smeraldo Garden Marching Band", title: "Smeraldo Garden Marching Band (feat. Loco)",
      blurb: "Smeraldo Garden Marching Band (feat. Loco) has one version so every stream and download goes to that one entry.",
      versions: ["Smeraldo Garden Marching Band (feat. Loco)"]
    }
  ];

  function songData() {
    var map = {};
    try {
      if (typeof SONGS !== "undefined" && Array.isArray(SONGS)) {
        SONGS.forEach(function (r) { map[r[0]] = r; });
      }
    } catch (e) {}
    return map;
  }

  function fmtNum(n) { return Number(n).toLocaleString("en-US"); }

  var currentSong = SONGS_INFO[0].id;

  function buildTabs() {
    var tabs = $("song-tabs");
    if (!tabs) return;
    tabs.innerHTML = SONGS_INFO.map(function (s) {
      return '<button type="button" role="tab" id="tab-' + s.id + '" data-song="' + s.id + '" aria-controls="song-panel" aria-selected="' + (s.id === currentSong ? "true" : "false") + '">' + esc(s.tab) + '</button>';
    }).join("");
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-song]");
      if (!b) return;
      currentSong = b.dataset.song;
      renderSong();
    });
    tabs.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var btns = Array.prototype.slice.call(tabs.querySelectorAll("button[data-song]"));
      var i = btns.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var n = (i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length;
      btns[n].focus();
      currentSong = btns[n].dataset.song;
      renderSong();
    });
  }

  function renderSong() {
    var panel = $("song-panel");
    if (!panel) return;
    var info = SONGS_INFO.filter(function (s) { return s.id === currentSong; })[0] || SONGS_INFO[0];
    var data = songData();
    var total = 0, haveAll = true, any = false;
    var items = info.versions.map(function (name) {
      var row = data[name];
      var right;
      if (row) {
        any = true;
        total += row[1];
        right = '<span class="cw-vstreams"><b>' + fmtNum(row[1]) + '</b> Spotify streams</span>';
      } else {
        haveAll = false;
        right = '<span class="cw-vstreams">Not tracked separately on this site</span>';
      }
      return '<li><span class="cw-vname">' + esc(name) + '</span>' + right + '</li>';
    }).join("");
    var totalLine = "";
    if (any && info.versions.length > 1) {
      totalLine = '<p class="cw-total">All versions together: <b>' + fmtNum(total) + '</b> Spotify streams' + (haveAll ? "" : " (only versions tracked on this site)") + '</p>';
    }
    var asOf = "";
    try { if (typeof LIVE_AS_OF !== "undefined") asOf = " Spotify counts as of " + esc(LIVE_AS_OF) + "."; } catch (e) {}
    var count = info.versions.length;
    panel.setAttribute("aria-labelledby", "tab-" + info.id);
    panel.innerHTML = '<h3>' + esc(info.title) + '</h3>' +
      '<p>' + esc(info.blurb) + ' ' + (count > 1 ? 'All ' + count + ' versions below count toward one ' + esc(info.tab) + ' entry on the Billboard Hot 100, Global 200 and UK Official Singles Chart.' : '') + '</p>' +
      '<ul class="cw-versions">' + items + '</ul>' +
      totalLine +
      '<p class="cw-note" style="margin:0">' + (count > 1 ? 'Buying a remix or another version still helps ' + esc(info.tab) + ' and each version is its own product so one copy of each version can count.' : 'There are no remixes or alternate versions to add here.') + asOf + '</p>';
    document.querySelectorAll("#song-tabs button[data-song]").forEach(function (b) {
      b.setAttribute("aria-selected", b.dataset.song === info.id ? "true" : "false");
      b.tabIndex = b.dataset.song === info.id ? 0 : -1;
    });
  }

  // ---------- checklist ----------
  var CHECKS = [
    { id: "one", t: "One copy of each version per store", d: "Billboard counts only 1 digital copy of the same version from the same customer. Buying the same version again on the same store won't add more. A different version is a different product so one copy of each version can count." },
    { id: "stores", t: "Spread purchases across stores if you buy more than once", d: "iTunes, Amazon and Qobuz report their sales separately. Many buying guides say the same version bought once on each store can count once on each." },
    { id: "single", t: "Buy the track on its own for singles charts", d: "For the Hot 100 or the UK Singles Chart, buy the song itself. Buying the full album counts as an album sale so skip \"Complete My Album\" if the song is your target." },
    { id: "download", t: "Download the file after you buy it", d: "Open your purchase and download it to your device so the sale is complete." },
    { id: "local", t: "Stream the online version, not your downloaded file", d: "If you own the track on Apple Music or keep it downloaded, make sure you're playing the streaming version. Playing a local file on your device isn't a stream." },
    { id: "vpn", t: "No VPN", d: "Buy and stream from your real location. VPN traffic can look unusual and may get filtered." },
    { id: "payment", t: "Use your own account and a normal payment method", d: "Use your own store account with a real billing address and payment method from your country. Don't buy on behalf of other people." },
    { id: "d2c", t: "Skip artist webstore digital singles for the Hot 100", d: "Since June 30, 2023, Billboard no longer counts digital download singles sold on artist webstores toward the Hot 100. Digital singles from iTunes, Amazon and Qobuz still count. Digital albums are treated differently from singles." },
    { id: "timing", t: "Check the countdown before the week closes", d: "A purchase or stream only counts for the tracking week it's made in. Use the countdowns above to see how long is left." }
  ];
  var STORE_KEY = "jimerica-chart-week-checklist";

  function loadChecks() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveChecks(state) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function buildChecklist() {
    var ul = $("checklist-items");
    if (!ul) return;
    ul.innerHTML = CHECKS.map(function (c) {
      return '<li data-check="' + c.id + '"><label><input type="checkbox" data-check-input="' + c.id + '"><span><strong>' + esc(c.t) + '</strong><small>' + esc(c.d) + '</small></span></label></li>';
    }).join("");
    var state = loadChecks();
    ul.querySelectorAll("input[data-check-input]").forEach(function (inp) {
      inp.checked = !!state[inp.dataset.checkInput];
      inp.addEventListener("change", function () {
        var st = loadChecks();
        st[inp.dataset.checkInput] = inp.checked;
        saveChecks(st);
        updateChecklist();
      });
    });
    var reset = $("check-reset");
    if (reset) reset.addEventListener("click", function () {
      saveChecks({});
      ul.querySelectorAll("input[data-check-input]").forEach(function (inp) { inp.checked = false; });
      updateChecklist();
    });
    updateChecklist();
  }

  function updateChecklist() {
    var ul = $("checklist-items");
    if (!ul) return;
    var done = 0;
    ul.querySelectorAll("li[data-check]").forEach(function (li) {
      var inp = li.querySelector("input");
      li.classList.toggle("is-done", inp.checked);
      if (inp.checked) done++;
    });
    var pct = CHECKS.length ? Math.round(done / CHECKS.length * 100) : 0;
    if ($("check-progress")) $("check-progress").textContent = done + " of " + CHECKS.length + " checked";
    if ($("check-fill")) $("check-fill").style.width = pct + "%";
    if ($("check-bar")) $("check-bar").setAttribute("aria-valuenow", String(pct));
  }

  // ---------- stores ----------
  var STORES = [
    {
      title: "MUSE & WHO", sub: "MUSE album and the WHO track",
      rows: [
        { item: "MUSE (digital album)", links: [["iTunes", "https://music.apple.com/us/album/muse/1751773074"], ["Amazon", "https://www.amazon.com/gp/product/B0D8M37N4B"], ["Qobuz", "https://www.qobuz.com/us-en/album/muse-jimin/h91oeo2r5r5jc"]] },
        { item: "WHO (track)", links: [["iTunes", "https://music.apple.com/us/album/who/1751773074?i=1751773093"]] }
      ]
    },
    {
      title: "WHO remixes", sub: "Each remix is sold as its own single",
      rows: [
        { item: "WHO - Acoustic Remix", links: [["iTunes", "https://music.apple.com/us/album/who-acoustic-remix-single/1757553741"], ["Amazon", "https://www.amazon.com/gp/product/B0D9JFJX76"], ["Qobuz", "https://www.qobuz.com/us-en/album/who-acoustic-remix-jimin/kdf7mbe3vt5nc"]] },
        { item: "WHO - Rock Remix", links: [["iTunes", "https://music.apple.com/us/album/who-rock-remix-single/1757553846"], ["Amazon", "https://www.amazon.com/gp/product/B0D9JH6J9L"], ["Qobuz", "https://www.qobuz.com/us-en/album/who-rock-remix-jimin/t132f6u42yt0b"]] },
        { item: "WHO - Shibuyakei Remix", links: [["iTunes", "https://music.apple.com/us/album/who-shibuyakei-remix-single/1757553853"], ["Amazon", "https://www.amazon.com/gp/product/B0D9JH9KGT"]] },
        { item: "WHO - Funky Remix", links: [["iTunes", "https://music.apple.com/us/album/who-funky-remix-single/1757553906"], ["Amazon", "https://www.amazon.com/gp/product/B0D9JH6LPL"], ["Qobuz", "https://www.qobuz.com/us-en/album/who-funky-remix-jimin/pyzibapsrqmbc"]] },
        { item: "WHO - Beautiful Mind Remix", links: [["iTunes", "https://music.apple.com/us/album/who-beautiful-mind-remix-single/1757553914"], ["Amazon", "https://www.amazon.com/gp/product/B0D9J4F1FF"], ["Qobuz", "https://www.qobuz.com/us-en/album/who-beautiful-mind-remix-jimin/dq7so3uezk5xb"]] },
        { item: "WHO - Instrumental", links: [["iTunes", "https://music.apple.com/us/album/who-instrumental-single/1757553659"], ["Amazon", "https://www.amazon.com/gp/product/B0D9J4CZXL"], ["Qobuz", "https://www.qobuz.com/us-en/album/who-instrumental-jimin/d0g3huw9awycb"]] },
        { item: "WHO (Remixes) collection", links: [["Qobuz", "https://www.qobuz.com/us-en/album/who-remixes-jimin/su83isnp3k87a"]] }
      ]
    },
    {
      title: "FACE & Like Crazy", sub: "FACE album, Like Crazy and its versions",
      rows: [
        { item: "FACE (digital album)", links: [["iTunes", "https://music.apple.com/us/album/face-ep/1676947234"], ["Amazon", "https://www.amazon.com/FACE-Explicit-Jimin/dp/B0BZ7M8LGX"], ["Qobuz", "https://www.qobuz.com/us-en/album/face-jimin/ijjusgv3im93a"]] },
        { item: "Like Crazy (track)", links: [["iTunes", "https://music.apple.com/us/album/like-crazy/1676947234?i=1676947244"]] },
        { item: "Like Crazy (English Version)", links: [["iTunes", "https://music.apple.com/us/album/like-crazy-english-version/1676947234?i=1676947499"]] },
        { item: "Like Crazy (Deep House Remix)", links: [["iTunes", "https://music.apple.com/us/album/like-crazy-deep-house-remix-single/1678754870"]] },
        { item: "Like Crazy (UK Garage Remix)", links: [["iTunes", "https://music.apple.com/us/album/like-crazy-uk-garage-remix-single/1678755153"]] },
        { item: "Like Crazy (Instrumental)", links: [["iTunes", "https://music.apple.com/us/album/like-crazy-instrumental-single/1678754661"]] },
        { item: "Like Crazy (Remixes) collection", links: [["iTunes", "https://music.apple.com/us/album/like-crazy-remixes-single/1678752083"], ["Amazon", "https://www.amazon.com/Like-Crazy-Remixes-Jimin/dp/B0BZFGZD28"], ["Qobuz", "https://www.qobuz.com/us-en/album/like-crazy-remixes-jimin/wyn6bgdro6vwc"]] }
      ]
    },
    {
      title: "Set Me Free Pt.2, Be Mine & Smeraldo Garden Marching Band", sub: "Singles and album tracks",
      rows: [
        { item: "Set Me Free Pt.2", links: [["iTunes", "https://music.apple.com/us/album/set-me-free-pt-2-single/1675962540"], ["Qobuz", "https://www.qobuz.com/us-en/album/set-me-free-pt2-jimin/dpxd0gjglu3wc"]] },
        { item: "Be Mine (on MUSE)", links: [["iTunes", "https://music.apple.com/us/album/be-mine/1751773074?i=1751773088"]] },
        { item: "Be Mine (English Version)", links: [["iTunes", "https://music.apple.com/us/album/be-mine-english-version-single/1759236955"], ["Qobuz", "https://www.qobuz.com/gb-en/album/be-mine-english-version-jimin/jn4qciqknz95b"]] },
        { item: "Smeraldo Garden Marching Band (feat. Loco)", links: [["iTunes", "https://music.apple.com/us/album/smeraldo-garden-marching-band-single/1752552180"], ["Qobuz", "https://www.qobuz.com/us-en/album/smeraldo-garden-marching-band-feat-loco-jimin-loco/otpljwnzwwsfa"]] }
      ]
    }
  ];

  function buildStores() {
    var wrap = $("store-cards");
    if (!wrap) return;
    wrap.innerHTML = STORES.map(function (c) {
      return '<div class="cw-store"><h3>' + esc(c.title) + '</h3><p>' + esc(c.sub) + '</p>' +
        c.rows.map(function (r) {
          return '<div class="cw-store-row"><span class="cw-item">' + esc(r.item) + '</span><div class="cw-links">' +
            r.links.map(function (l) {
              return '<a href="' + esc(l[1]) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(r.item) + ' on ' + esc(l[0]) + '">' + esc(l[0]) + '</a>';
            }).join("") + '</div></div>';
        }).join("") + '</div>';
    }).join("");
  }

  function tick() {
    var now = new Date();
    renderClocks(now);
    renderWeeks(now);
  }

  // ---------- Billboard chart history filter tabs ----------
  function initHistory() {
    var tabs = $("hist-tabs");
    var songs = $("hist-songs");
    var albums = $("hist-albums");
    if (!tabs || !songs || !albums) return;
    function show(view) {
      var isAlbums = view === "albums";
      albums.hidden = !isAlbums;
      songs.hidden = isAlbums;
      songs.classList.toggle("bh-single", view !== "songs");
      Array.prototype.forEach.call(tabs.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-selected", b.getAttribute("data-view") === view ? "true" : "false");
      });
      if (isAlbums) return;
      var single = view !== "songs";
      Array.prototype.forEach.call(songs.querySelectorAll("[data-chart]"), function (c) {
        c.hidden = single && c.getAttribute("data-chart") !== view;
      });
      Array.prototype.forEach.call(songs.querySelectorAll("tbody tr"), function (tr) {
        tr.hidden = single && tr.getAttribute("data-" + view) !== "1";
      });
      // group borders only make sense when all charts are shown
      Array.prototype.forEach.call(songs.querySelectorAll(".bh-grp"), function (c) {
        c.style.borderLeftWidth = single ? "0" : "";
      });
    }
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-view]");
      if (b) show(b.getAttribute("data-view"));
    });
    show("songs");
  }

  // ---------- Billboard 200 unit calculator ----------
  // 2026 Billboard 200 rates: 1 album sale = 1 unit, 10 track downloads = 1 unit,
  // 1,000 paid streams = 1 unit, 2,500 ad-supported streams = 1 unit.
  var UC_RATES = { albums: 1, tracks: 10, paid: 1000, free: 2500 };

  function ucNum(id) {
    var el = $(id);
    var v = el ? parseFloat(String(el.value).replace(/,/g, "")) : 0;
    if (!isFinite(v) || v < 0) v = 0;
    return v;
  }

  function ucFmt(n) {
    var r = Math.round(n * 100) / 100;
    return r.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }

  function ucCalc() {
    if (!$("uc-out-total")) return;
    var a = ucNum("uc-albums");
    var t = ucNum("uc-tracks") / UC_RATES.tracks;
    var p = ucNum("uc-paid") / UC_RATES.paid;
    var f = ucNum("uc-free") / UC_RATES.free;
    $("uc-out-albums").textContent = ucFmt(a);
    $("uc-out-tracks").textContent = ucFmt(t);
    $("uc-out-paid").textContent = ucFmt(p);
    $("uc-out-free").textContent = ucFmt(f);
    $("uc-out-total").textContent = ucFmt(a + t + p + f);
  }

  function ucSet(vals) {
    ["albums", "tracks", "paid", "free"].forEach(function (k) {
      var el = $("uc-" + k);
      if (el) el.value = String(vals[k] || 0);
    });
    ucCalc();
  }

  function initCalc() {
    if (!$("uc-albums")) return;
    ["albums", "tracks", "paid", "free"].forEach(function (k) {
      $("uc-" + k).addEventListener("input", ucCalc);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-preset]"), function (b) {
      b.addEventListener("click", function () {
        var p = b.getAttribute("data-preset");
        if (p === "paid") ucSet({ paid: 10000 });
        else if (p === "fan") ucSet({ albums: 1, tracks: 10 });
        else ucSet({});
      });
    });
    ucCalc();
  }

  // ---------- Comeback Budget Planner ----------
  var BP = { budget: 25, focus: "both" };

  function bpNum(id, fallback, min) {
    var el = $(id);
    var v = el ? parseFloat(String(el.value).replace(/,/g, "")) : NaN;
    if (!isFinite(v) || v < min) v = fallback;
    return v;
  }

  function bpMoney(n) {
    return "$" + (Math.round(n * 100) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function bpLine(main, small) {
    return "<li>" + main + (small ? "<small>" + small + "</small>" : "") + "</li>";
  }

  function bpCalc() {
    var lines = $("bp-lines");
    if (!lines) return;
    var budget = Math.max(0, BP.budget);
    var dPrice = bpNum("bp-digital-price", 1.29, 0.01);
    var cdPrice = bpNum("bp-cd-price", 20, 0.01);
    var versions = Math.max(1, Math.min(20, Math.floor(bpNum("bp-versions", 3, 1))));
    var dig = 0, cds = 0;
    var maxDig = Math.min(versions, Math.floor(budget / dPrice + 1e-9));
    if (BP.focus === "song") {
      dig = maxDig;
    } else if (BP.focus === "album") {
      cds = Math.min(4, Math.floor(budget / cdPrice + 1e-9));
      dig = Math.min(versions, Math.floor((budget - cds * cdPrice) / dPrice + 1e-9));
    } else {
      if (budget + 1e-9 >= cdPrice + dPrice) {
        cds = 1;
        dig = Math.min(versions, Math.floor((budget - cdPrice) / dPrice + 1e-9));
        var rest = budget - cdPrice - dig * dPrice;
        cds += Math.min(3, Math.floor(rest / cdPrice + 1e-9));
        rest = budget - cds * cdPrice - dig * dPrice;
        dig += Math.min(versions - dig, Math.floor(rest / dPrice + 1e-9));
      } else {
        dig = maxDig;
        if (dig === 0) cds = Math.min(4, Math.floor(budget / cdPrice + 1e-9));
      }
    }
    var html = "";
    if (dig > 0) {
      html += bpLine(esc("Buy " + dig + " " + (dig === 1 ? "digital track" : "digital tracks") + ", each a different version"),
        dig + " x " + bpMoney(dPrice) + " = " + bpMoney(dig * dPrice));
    }
    if (cds > 0) {
      html += bpLine(esc("Buy " + cds + " " + (cds === 1 ? "physical CD" : "physical CDs")),
        cds + " x " + bpMoney(cdPrice) + " = " + bpMoney(cds * cdPrice));
    }
    if (!html) html = bpLine("This budget is too small for a counted purchase yet.", "Save up a little more or join the streaming and radio push instead.");
    lines.innerHTML = html;
    var cost = dig * dPrice + cds * cdPrice;
    $("bp-cost").textContent = bpMoney(cost);
    $("bp-left").textContent = bpMoney(Math.max(0, budget - cost));
    var msg = "";
    if (dig > 0 && dig >= versions && BP.focus !== "album") {
      msg = "That's one copy of every version you listed. Buying the same version again this week would be filtered so the rest is better saved.";
    } else if (cds >= 4) {
      msg = "That's the most physical copies chart buying guides say can count for one customer in a week. More copies wouldn't add more counted sales.";
    } else if (budget - cost >= dPrice && dig >= versions) {
      msg = "Every version you listed is already in the plan. Buying the same version again this week would be filtered.";
    } else if (budget - cost > 0.004) {
      msg = "The money left over isn't enough for another counted purchase in this plan.";
    }
    $("bp-msg").textContent = msg;
    Array.prototype.forEach.call(document.querySelectorAll("#bp-presets button"), function (b) {
      b.setAttribute("aria-pressed", Math.abs(parseFloat(b.getAttribute("data-budget")) - budget) < 0.001 ? "true" : "false");
    });
  }

  function initBudget() {
    if (!$("bp-lines")) return;
    var amount = $("bp-amount");
    Array.prototype.forEach.call(document.querySelectorAll("#bp-presets button"), function (b) {
      b.addEventListener("click", function () {
        BP.budget = parseFloat(b.getAttribute("data-budget"));
        amount.value = String(BP.budget);
        bpCalc();
      });
    });
    amount.addEventListener("input", function () {
      var v = parseFloat(amount.value);
      BP.budget = isFinite(v) && v > 0 ? v : 0;
      bpCalc();
    });
    ["bp-digital-price", "bp-versions", "bp-cd-price"].forEach(function (id) {
      $(id).addEventListener("input", bpCalc);
      $(id).addEventListener("change", bpCalc);
    });
    Array.prototype.forEach.call(document.querySelectorAll("#bp-focus button"), function (b) {
      b.addEventListener("click", function () {
        BP.focus = b.getAttribute("data-focus");
        Array.prototype.forEach.call(document.querySelectorAll("#bp-focus button"), function (x) {
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
        bpCalc();
      });
    });
    bpCalc();
  }

  // ---------- "Will This Count?" Quick Checker ----------
  var WC = [
    { v: "filtered", t: "Using a VPN", d: "Your activity can land in the wrong country or get filtered so stream and buy from where you really are." },
    { v: "filtered", t: "Playing with the volume muted", d: "Muted playback can look automated and gets filtered out. Keep the sound on at a normal level." },
    { v: "filtered", t: "Looping one song on repeat nonstop", d: "Nonstop looping looks automated and can be filtered. Mix Jimin's songs in with other artists and listen naturally." },
    { v: "filtered", t: "Buying 2 or more digital copies of the same version in one week", d: "Billboard counts 1 digital download of the same version per customer per tracking week. Extra copies of that version are filtered out." },
    { v: "partial", t: "Buying a Weverse Albums version", d: "Weverse Albums play inside the Weverse app and those plays aren't counted like streams on platforms that report to Billboard. Whether a purchase counts depends on the store reporting it so check the latest guides from Jimin's chart teams first." },
    { v: "partial", t: "Streaming on Spotify Free instead of Premium", d: "Free streams can count, but paid streams carry more weight. Use Premium when you can and keep listening normally." },
    { v: "counts", t: "Buying 1 copy each of different official remixes", d: "Each official version or remix is its own product and Billboard combines them into the same song entry so one copy of each version can count." },
    { v: "partial", t: "Joining a listening party on Stationhead", d: "If the party plays through your own Spotify or Apple Music account, those plays can count like normal streams. Joining the party doesn't add extra chart points on its own." },
    { v: "counts", t: "Streaming on a paid or Premium account", d: "Paid streams count and carry more weight than free, ad-supported streams." },
    { v: "counts", t: "Requesting Jimin on US radio", d: "US radio airplay is part of the Hot 100 and decides Radio Songs and Pop Airplay." }
  ];
  var WC_LABEL = { counts: "Counts", filtered: "Filtered", partial: "Partial" };

  function initChecker() {
    var ul = $("wc-list");
    if (!ul) return;
    ul.innerHTML = WC.map(function (c, i) {
      return '<li class="wc-item" data-verdict="' + c.v + '">' +
        '<button type="button" aria-expanded="false" aria-controls="wc-a-' + i + '"><span>' + esc(c.t) + '</span><span class="wc-badge ' + c.v + '">' + WC_LABEL[c.v] + '</span></button>' +
        '<p class="wc-answer" id="wc-a-' + i + '" hidden>' + esc(c.d) + '</p></li>';
    }).join("");
    ul.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", open ? "false" : "true");
      var p = $(b.getAttribute("aria-controls"));
      if (p) p.hidden = open;
    });
    var filters = $("wc-filters");
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-wc]");
      if (!b) return;
      var f = b.getAttribute("data-wc");
      Array.prototype.forEach.call(filters.querySelectorAll("button"), function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      Array.prototype.forEach.call(ul.querySelectorAll(".wc-item"), function (li) {
        li.hidden = f !== "all" && li.getAttribute("data-verdict") !== f;
      });
    });
  }

  // ---------- Hot 100 Weight Visualizer (educational model) ----------
  var HV = [
    { k: "sales", w: 3, name: "US digital sales" },
    { k: "paid", w: 2, name: "Paid US streams" },
    { k: "free", w: 1, name: "Ad-supported US streams" },
    { k: "radio", w: 3, name: "US radio airplay" }
  ];

  function hvCalc() {
    if (!$("hv-stack")) return;
    var vals = HV.map(function (h) { return { h: h, v: +$("hv-" + h.k).value, pts: +$("hv-" + h.k).value * h.w }; });
    var total = vals.reduce(function (s, x) { return s + x.pts; }, 0);
    var best = null;
    vals.forEach(function (x) {
      var pct = total ? Math.round(x.pts / total * 1000) / 10 : 0;
      $("hv-" + x.h.k + "-out").textContent = String(x.v);
      $("hv-pct-" + x.h.k).textContent = pct + "%";
      $("hv-bar-" + x.h.k).style.width = pct + "%";
      if (x.pts > 0 && (!best || x.pts > best.pts)) best = x;
    });
    $("hv-top").textContent = best ? "Biggest share in this model: " + best.h.name : "Move a slider up to see the breakdown.";
  }

  function initHot100() {
    if (!$("hv-stack")) return;
    HV.forEach(function (h) { $("hv-" + h.k).addEventListener("input", hvCalc); });
    $("hv-reset").addEventListener("click", function () {
      HV.forEach(function (h) { $("hv-" + h.k).value = "50"; });
      hvCalc();
    });
    hvCalc();
  }

  // ---------- Shareable Billboard cheat sheets ----------
  var PROMOS = [
    { t: "US Push Week Rules", text: "US Billboard push week for PJMs\n\nThe tracking week runs Friday 12:00 AM ET to Thursday 11:59 PM ET.\nUS streams, US downloads and US radio airplay feed the Hot 100.\nPaid streams carry more weight than free, ad-supported streams.\nPlay songs normally and mix in other artists.\nRequest Jimin on US radio and Shazam when you hear him.\nYouTube views haven't counted on US Billboard charts since January 2026.\n\nFull guide: jimerica.wiki/chart-week.html" },
    { t: "Global 200 & Global Excl. U.S. Rules", text: "Global 200 and Global Excl. U.S. rules for PJMs\n\nThe Global 200 counts streams and digital song sales from more than 200 territories, including the US.\nGlobal Excl. U.S. counts the same mix from outside the US.\nRadio airplay doesn't count on these two charts.\nStreams and downloads from outside the US help WHO and Jimin's other songs on the global charts.\nA VPN won't move your streams into another country for the charts.\n\nFull guide: jimerica.wiki/chart-week.html" },
    { t: "Digital Buying Rules", text: "Digital buying rules for PJMs\n\nBuy from chart-reporting stores like iTunes, Amazon and Qobuz.\nBillboard counts 1 digital download of the same version per customer per tracking week.\nEach official version is its own product so one copy of each version can count.\nDownload the track after you buy it.\nUse your own account and skip the VPN.\nFor the Hot 100, buy the song on its own instead of the full album.\n\nFull guide: jimerica.wiki/chart-week.html" }
  ];

  function promoFallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function initPromos() {
    var grid = $("promo-grid");
    if (!grid) return;
    grid.innerHTML = PROMOS.map(function (p, i) {
      return '<div class="promo-card"><h3>' + esc(p.t) + '</h3>' +
        '<p class="promo-text no-tr" id="promo-text-' + i + '">' + esc(p.text) + '</p>' +
        '<div class="promo-actions"><button type="button" class="cw-btn" data-promo="' + i + '">Copy</button><span class="promo-status" id="promo-status-' + i + '" role="status" aria-live="polite"></span></div></div>';
    }).join("");
    grid.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-promo]");
      if (!b) return;
      var i = +b.getAttribute("data-promo");
      var text = PROMOS[i].text;
      var status = $("promo-status-" + i);
      var done = function (ok) {
        b.textContent = ok ? "Copied!" : "Copy failed";
        b.classList.toggle("is-copied", ok);
        if (status) status.textContent = ok ? "" : "Select the text and copy it yourself.";
        setTimeout(function () { b.textContent = "Copy"; b.classList.remove("is-copied"); }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(promoFallback(text)); });
      } else {
        done(promoFallback(text));
      }
    });
  }

  function init() {
    buildCards();
    buildTabs();
    renderSong();
    buildChecklist();
    buildStores();
    initHistory();
    initCalc();
    initBudget();
    initChecker();
    initHot100();
    initPromos();
    tick();
    setInterval(tick, 1000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
