/* JIMERICA Voting tab extras (Dec 29, 2026 KST):
   Ending Soon banner, Daily Heart & Ticket Collector, Voting App Directory, App Reset Time Guide, Jimin Voting Win Counter,
   Beginner's 5-Minute Starter Pack, One-Click Voting Reminder Posts and Recent Ended Polls.
   Everything a visitor ticks is saved only in their own browser, keyed by the KST day. */
(function () {
  "use strict";
  var DATA = window.VOTING_DATA || { polls: [], apps: [], endedPolls: [] };
  var COLLECT_STORE = "jimerica-voting-collect-v1";
  var KST = "Asia/Seoul";
  var SOON_MS = 48 * 3600000;

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var kstFmt = new Intl.DateTimeFormat("en-CA", { timeZone: KST, year: "numeric", month: "2-digit", day: "2-digit" });
  function kstDate(d) {
    var p = {};
    kstFmt.formatToParts(d || new Date()).forEach(function (x) { p[x.type] = x.value; });
    return p.year + "-" + p.month + "-" + p.day;
  }
  function shiftDate(iso, days) {
    var t = Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) + days * 86400000;
    var d = new Date(t);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function weekdayMon0(iso) {
    var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)));
    return (d.getUTCDay() + 6) % 7;
  }
  function dayLabel(iso) {
    var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), 12));
    return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }).format(d);
  }

  // ---------- storage ----------
  function readJSON(key) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function loadCollect() {
    var o = readJSON(COLLECT_STORE);
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  }
  function saveCollect(o) {
    var keys = Object.keys(o).sort();
    while (keys.length > 400) delete o[keys.shift()];
    try { localStorage.setItem(COLLECT_STORE, JSON.stringify(o)); } catch (e) {}
  }

  // ---------- collector items (from each app's How to use guide on this page) ----------
  var COLLECT = [
    { id: "mubeat", app: "Mubeat", task: "Watch video ads and do the quizzes and missions on the Heart Beats tab in the store.", url: "https://mubeat.tv/" },
    { id: "idolchamp", app: "IdolChamp", task: "Tap attendance for your Time Chamsims.", url: "https://www.idolchamp.co.kr/" },
    { id: "fanplus", app: "FanPlus", task: "Open the app for your daily VTs, check in under Home, Attendance and watch ads.", url: "https://fanplus.co.kr/en/votes" },
    { id: "podoal", app: "PODOAL", task: "Check attendance, claim the mealtime rewards and watch ads.", url: "https://podoal.io/en" },
    { id: "choeaedol", app: "CHOEAEDOL", task: "Log in for your daily hearts and watch ads for Ever Hearts.", url: "https://www.choeaedol.com/" },
    { id: "kooky", app: "Kooky", task: "Check in for your daily Kooky and watch video ads.", url: "https://www.kooky.io/" },
    { id: "kiwing", app: "KIWING", task: "Check in for Green Kiwis and watch ads or do daily missions.", url: "https://play.google.com/store/apps/details?id=kr.donga.kiwingAOS&hl=en_US" },
    { id: "kingchoice", app: "KingChoice", task: "Sign in and claim the daily bonus votes.", url: "https://kingchoice.me/" }
  ];

  function renderCollector() {
    var list = $("collect-list");
    if (!list) return;
    var day = kstDate();
    var all = loadCollect();
    var today = all[day] && typeof all[day] === "object" ? all[day] : {};
    list.innerHTML = "";
    COLLECT.forEach(function (item) {
      var li = el("li", "vx-collect-item" + (today[item.id] ? " is-done" : ""));
      var label = el("label", "vx-collect-label");
      var box = document.createElement("input");
      box.type = "checkbox";
      box.checked = !!today[item.id];
      box.dataset.id = item.id;
      box.addEventListener("change", function () {
        var store = loadCollect();
        var d = kstDate();
        if (!store[d] || typeof store[d] !== "object") store[d] = {};
        if (box.checked) store[d][item.id] = true; else delete store[d][item.id];
        saveCollect(store);
        renderCollector();
      });
      label.appendChild(box);
      var txt = el("span", "vx-collect-text");
      txt.appendChild(el("strong", "", item.app));
      txt.appendChild(el("span", "vx-collect-task", item.task));
      label.appendChild(txt);
      li.appendChild(label);
      var a = el("a", "vx-collect-link", "Open ↗");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", "Open " + item.app);
      li.appendChild(a);
      list.appendChild(li);
    });
    var done = COLLECT.filter(function (i) { return today[i.id]; }).length;
    $("collect-progress-text").textContent = done + " of " + COLLECT.length + " collected today";
    var pct = Math.round(done / COLLECT.length * 100);
    $("collect-fill").style.width = pct + "%";
    $("collect-bar").setAttribute("aria-valuenow", String(pct));
    $("collect-day").textContent = "Today is " + dayLabel(day) + " KST. The list clears at 12:00 AM KST.";
  }

  // ---------- ending soon ----------
  function fmtLeft(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var dd = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return (dd ? dd + "d " : "") + pad(h) + ":" + pad(m) + ":" + pad(ss);
  }
  function soonPolls(now) {
    return (DATA.polls || []).filter(function (p) {
      if (!p.endsAt) return false;
      var end = Date.parse(p.endsAt);
      return !isNaN(end) && end > now && end - now <= SOON_MS;
    }).sort(function (a, b) { return Date.parse(a.endsAt) - Date.parse(b.endsAt); });
  }
  var soonKey = "";
  function renderSoon() {
    var box = $("ending-soon");
    if (!box) return;
    var now = Date.now();
    var list = soonPolls(now);
    var key = list.map(function (p) { return p.id; }).join("|");
    if (key !== soonKey) {
      soonKey = key;
      var ul = $("ending-soon-list");
      ul.innerHTML = "";
      list.forEach(function (p) {
        var li = el("li", "vx-soon-item");
        li.dataset.id = p.id;
        var head = el("div", "vx-soon-head");
        head.appendChild(el("strong", "vx-soon-title", p.title));
        if (p.app) head.appendChild(el("span", "vote-pill", p.app));
        li.appendChild(head);
        var end = el("p", "vote-end");
        end.appendChild(el("span", "vote-end-label", "Ends:"));
        end.appendChild(el("span", "vote-end-date", p.endsLabel));
        li.appendChild(end);
        var cd = el("p", "vx-soon-count");
        cd.appendChild(el("span", "vx-soon-count-label", "Time left"));
        var t = el("strong", "vx-countdown", "");
        t.dataset.end = p.endsAt;
        cd.appendChild(t);
        li.appendChild(cd);
        if (p.url) {
          var a = el("a", "vote-btn primary", (p.linkLabel || "Open link") + " ↗");
          a.href = p.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          li.appendChild(a);
        }
        ul.appendChild(li);
      });
    }
    box.hidden = list.length === 0;
    box.querySelectorAll(".vx-countdown").forEach(function (t) {
      t.textContent = fmtLeft(Date.parse(t.dataset.end) - now);
    });
  }

  // ---------- ended polls & year-grouped archive ----------
  function endedYearOf(p) {
    if (typeof p.endedYear === "number" && p.endedYear > 2000) return p.endedYear;
    var m = String(p.endedLabel || "").match(/\b(20\d{2})\b/);
    return m ? Number(m[1]) : 2026;
  }
  function renderEnded() {
    var container = $("ended-list");
    if (!container) return;
    container.innerHTML = "";
    var ended = (DATA.endedPolls || []).slice();
    if (!ended.length) {
      container.appendChild(el("p", "vote-empty", "No ended polls are listed right now."));
      return;
    }
    var byYear = {};
    ended.forEach(function (p) {
      var y = endedYearOf(p);
      if (!byYear[y]) byYear[y] = [];
      byYear[y].push(p);
    });
    var years = Object.keys(byYear).map(Number).sort(function (a, b) { return b - a; });
    years.forEach(function (y, idx) {
      var items = byYear[y];
      var wins = items.filter(function (p) { return p.jiminWon === true; }).length;
      var det = document.createElement("details");
      det.className = "vx-year";
      if (idx === 0) det.open = true;
      var sum = document.createElement("summary");
      sum.appendChild(el("span", "vx-year-title", String(y)));
      var statText = wins + (wins === 1 ? " Jimin win" : " Jimin wins") + " · " + items.length + (items.length === 1 ? " poll" : " polls");
      sum.appendChild(el("span", "vx-year-stats", statText));
      det.appendChild(sum);
      var grid = el("div", "vote-list");
      items.forEach(function (p) {
        var c = el("article", "vote-card vx-ended-card" + (p.jiminWon === true ? " is-won" : ""));
        c.dataset.id = p.id;
        var meta = el("div", "vote-meta");
        meta.appendChild(el("span", "vote-pill closed", "Ended"));
        if (p.app) meta.appendChild(el("span", "vote-pill", p.app));
        c.appendChild(meta);
        c.appendChild(el("h3", "", p.title));
        if (p.jiminWon === true) c.appendChild(el("p", "vx-won", "Jimin won"));
        var end = el("p", "vote-end");
        end.appendChild(el("span", "vote-end-label", "Ended:"));
        end.appendChild(el("span", "vote-end-date", p.endedLabel || ""));
        c.appendChild(end);
        if (p.sourceUrl && /^https?:\/\//.test(p.sourceUrl)) {
          var actions = el("div", "vote-actions");
          var a = el("a", "vote-btn", (p.sourceLabel || "See the result") + " ↗");
          a.href = p.sourceUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          actions.appendChild(a);
          c.appendChild(actions);
        }
        grid.appendChild(c);
      });
      det.appendChild(grid);
      container.appendChild(det);
    });
  }

  // ---------- reminder posts (always English so they are ready to share) ----------
  function activePolls(now) {
    return (DATA.polls || []).filter(function (p) {
      if (!p.endsAt) return true;
      var end = Date.parse(p.endsAt);
      return isNaN(end) || end > now;
    }).sort(function (a, b) { return Date.parse(a.endsAt || "9999-01-01") - Date.parse(b.endsAt || "9999-01-01"); });
  }
  function reminderText(kind) {
    var polls = activePolls(Date.now());
    var lines = [];
    lines.push(kind === "x" ? "PJMs, here are the Jimin votes open right now:" : "PJMs, these Jimin votes are open right now:");
    lines.push("");
    if (polls.length) {
      polls.forEach(function (p) {
        lines.push("- " + p.title + (p.endsLabel ? " (ends " + p.endsLabel + ")" : ""));
      });
    } else {
      lines.push("- No big poll is open right now but the daily apps are always open for collecting.");
    }
    lines.push("");
    lines.push(kind === "x"
      ? "Every vote helps so let's show up for Jimin."
      : "Pick the ones you can join and vote for Jimin today. Every vote helps so let's keep going together.");
    lines.push("");
    lines.push("Voting list: jimerica.net/voting.html");
    return lines.join("\n");
  }
  function renderReminders() {
    if (!$("remind-x-text")) return;
    $("remind-x-text").value = reminderText("x");
    $("remind-threads-text").value = reminderText("threads");
  }
  function fallbackCopy(ta) {
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      return document.execCommand("copy");
    } catch (e) { return false; }
  }
  function setupCopy(btnId, taId, statusId) {
    var btn = $(btnId), ta = $(taId), status = $(statusId);
    if (!btn || !ta) return;
    btn.addEventListener("click", function () {
      function done(ok) {
        btn.textContent = ok ? "Copied!" : "Copy";
        status.textContent = ok ? "Copied!" : "Select the text and copy it yourself.";
        if (ok) setTimeout(function () { btn.textContent = "Copy"; status.textContent = ""; }, 2200);
        if (!ok) { ta.focus(); ta.select(); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(function () { done(true); }, function () { done(fallbackCopy(ta)); });
      } else {
        done(fallbackCopy(ta));
      }
    });
  }

  // ---------- voting app directory ----------
  function renderDirectory() {
    var list = $("app-directory-list");
    if (!list) return;
    list.innerHTML = "";
    (DATA.appDirectory || []).forEach(function (a) {
      var c = el("article", "vx-dir-card");
      c.appendChild(el("h3", "", a.app));
      var facts = el("p", "vx-dir-facts");
      facts.appendChild(el("span", "vote-pill open", a.free ? "Free" : "Paid"));
      facts.appendChild(el("span", "vote-pill", a.account));
      c.appendChild(facts);
      var links = el("div", "vx-dir-links");
      [["iOS", a.ios], ["Android", a.android], ["Web", a.web]].forEach(function (pair) {
        if (!pair[1] || !/^https:\/\//.test(pair[1])) return;
        var link = el("a", "vote-btn", pair[0] + " ↗");
        link.href = pair[1];
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", a.app + " on " + pair[0]);
        links.appendChild(link);
      });
      if (!a.web) links.appendChild(el("span", "vote-note", "App only"));
      c.appendChild(links);
      list.appendChild(c);
    });
  }

  // ---------- app reset time guide ----------
  function kstClockToDate(hhmm, now) {
    // next occurrence of hhmm KST at or after now (today's occurrence if still ahead, else tomorrow)
    var parts = {};
    new Intl.DateTimeFormat("en-CA", { timeZone: KST, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now).forEach(function (x) { parts[x.type] = x.value; });
    var base = Date.parse(parts.year + "-" + parts.month + "-" + parts.day + "T" + hhmm + ":00+09:00");
    return base;
  }
  function localTime(ms) {
    return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(ms));
  }
  function kstTimeLabel(hhmm) {
    var h = +hhmm.slice(0, 2), m = hhmm.slice(3);
    var ap = h >= 12 ? "PM" : "AM";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + m + " " + ap + " KST";
  }
  function localDayNote(ms) {
    var kstDay = new Intl.DateTimeFormat("en-CA", { timeZone: KST, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
    var locDay = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
    if (locDay === kstDay) return "";
    return locDay < kstDay ? " (the day before)" : " (the next day)";
  }
  function renderResets() {
    var list = $("reset-list");
    if (!list) return;
    var now = new Date();
    var zone = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    $("reset-zone").textContent = zone ? "Your time zone: " + zone : "";
    list.innerHTML = "";
    (DATA.appResets || []).forEach(function (r) {
      var c = el("article", "vx-reset-card");
      c.dataset.app = r.app;
      c.appendChild(el("h3", "", r.app));
      if (r.resetKST && (r.type === "daily" || r.bonusOnly)) {
        var ms = kstClockToDate(r.resetKST, now);
        var line = el("p", "vx-reset-local");
        line.appendChild(el("span", "vx-reset-label", r.bonusOnly ? "Daily bonus resets at " : "Resets at "));
        line.appendChild(el("span", "vx-reset-time", localTime(ms) + localDayNote(ms)));
        line.appendChild(el("span", "vx-reset-label", " your time"));
        c.appendChild(line);
        c.appendChild(el("p", "vx-reset-kst", kstTimeLabel(r.resetKST)));
      } else if (r.type === "hourly") {
        c.appendChild(el("p", "vx-reset-local", "Refills every hour"));
      } else if (r.type === "monthly") {
        c.appendChild(el("p", "vx-reset-local", "No daily reset"));
      } else {
        c.appendChild(el("p", "vx-reset-local", "Reset time not confirmed"));
      }
      c.appendChild(el("p", "", r.text));
      list.appendChild(c);
    });
  }

  // ---------- win counter ----------
  function renderWins() {
    var box = $("win-counter");
    if (!box) return;
    var wins = (DATA.endedPolls || []).filter(function (p) { return p.jiminWon === true; }).length;
    $("win-count").textContent = String(wins);
    var st = $("win-streaks");
    st.innerHTML = "";
    (DATA.winStreaks || []).forEach(function (w, i) {
      if (i) st.appendChild(document.createElement("br"));
      st.appendChild(document.createTextNode(w.text + " "));
      if (w.sourceUrl && /^https:\/\//.test(w.sourceUrl)) {
        var a = el("a", "", "See the post ↗");
        a.href = w.sourceUrl;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        st.appendChild(a);
      }
    });
    box.hidden = !(DATA.endedPolls || []).length;
  }

  // ---------- where to vote first (derived from verified standings + deadlines) ----------
  function fmtNum(n) {
    return Number(n).toLocaleString("en-US");
  }
  function renderVoteFirst() {
    var box = $("vote-first"), ul = $("vote-first-list"), jump = $("jump-vote-first");
    if (!box || !ul) return;
    var now = Date.now();
    var candidates = (DATA.polls || []).filter(function (p) {
      if (!p.standing || typeof p.standing.rank !== "number") return false;
      if (p.endsAt) {
        var end = Date.parse(p.endsAt);
        if (!isNaN(end) && end <= now) return false;
      }
      return true;
    });
    if (!candidates.length) {
      box.hidden = true;
      if (jump) jump.hidden = true;
      return;
    }
    candidates.sort(function (a, b) {
      var aBehind = a.standing.rank > 1 ? 0 : 1;
      var bBehind = b.standing.rank > 1 ? 0 : 1;
      if (aBehind !== bBehind) return aBehind - bBehind;
      var endA = Date.parse(a.endsAt || "9999-01-01");
      var endB = Date.parse(b.endsAt || "9999-01-01");
      if (aBehind === 0) {
        var gapDiff = (a.standing.gap || 0) - (b.standing.gap || 0);
        return gapDiff !== 0 ? gapDiff : endA - endB;
      }
      var soonA = endA - now <= 48 * 3600000 ? 0 : 1;
      var soonB = endB - now <= 48 * 3600000 ? 0 : 1;
      if (soonA !== soonB) return soonA - soonB;
      if (endA !== endB) return endA - endB;
      return (a.standing.gap || 0) - (b.standing.gap || 0);
    });
    var top = candidates.slice(0, 3);
    ul.innerHTML = "";
    top.forEach(function (p, i) {
      var li = el("li", "vx-priority-item");
      var head = el("div", "vx-priority-head");
      head.appendChild(el("span", "vx-priority-num", String(i + 1)));
      head.appendChild(el("h3", "", p.title));
      li.appendChild(head);
      var st = p.standing;
      var endMs = p.endsAt ? Date.parse(p.endsAt) : NaN;
      var closingSoon = !isNaN(endMs) && (endMs - now <= 48 * 3600000);
      var reason = "";
      if (st.rank > 1 && typeof st.gap === "number") {
        reason = "Jimin is #" + st.rank + " and " + fmtNum(st.gap) + " votes behind #1.";
      } else if (st.rank === 1 && typeof st.gap === "number") {
        reason = closingSoon
          ? "Jimin is #1, leading by " + fmtNum(st.gap) + " votes and closing soon."
          : "Jimin is #1, leading by " + fmtNum(st.gap) + " votes.";
      } else {
        reason = "Jimin is #" + st.rank + ".";
      }
      li.appendChild(el("p", "vx-priority-reason", reason));
      if (p.endsLabel) {
        var endP = el("p", "vote-end vx-priority-end");
        endP.appendChild(el("span", "vote-end-label", "Ends:"));
        endP.appendChild(el("span", "vote-end-date", p.endsLabel));
        li.appendChild(endP);
      }
      if (p.url && /^https?:\/\//.test(p.url)) {
        var acts = el("div", "vote-actions");
        var a = el("a", "vote-btn primary", (p.linkLabel || "Open vote") + " ↗");
        a.href = p.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        acts.appendChild(a);
        li.appendChild(acts);
      }
      ul.appendChild(li);
    });
    box.hidden = false;
    if (jump) jump.hidden = false;
  }

  // ---------- mass voting event (verified @itJIMINvote group sessions) ----------
  var togetherSig = "";
  function renderVoteTogether() {
    var box = $("vote-together"), ul = $("vote-together-list"), jump = $("jump-vote-together");
    if (!box || !ul) return;
    var now = Date.now();
    var sessions = (DATA.groupSessions || []).filter(function (s) {
      if (!s.startsAt) return false;
      var t = Date.parse(s.startsAt);
      return !isNaN(t) && t > now - 3600000;
    }).sort(function (a, b) { return Date.parse(a.startsAt) - Date.parse(b.startsAt); });
    var sig = sessions.map(function (s) { return s.id + ":" + s.startsAt; }).join("|");
    if (sig !== togetherSig) {
      togetherSig = sig;
      ul.innerHTML = "";
      ul.dataset.count = String(sessions.length);
      sessions.forEach(function (s) {
        var li = el("li", "vx-together-item");
        if (s.app) {
          var meta = el("div", "vote-meta");
          meta.appendChild(el("span", "vote-pill", s.app));
          li.appendChild(meta);
        }
        li.appendChild(el("h3", "", s.title));
        var startMs = Date.parse(s.startsAt);
        var localTime = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short" }).format(new Date(startMs));
        li.appendChild(el("p", "vx-reset-local", "Your time: " + localTime));
        if (s.startsLabel) li.appendChild(el("p", "vx-reset-kst", s.startsLabel));
        var cd = el("p", "vx-soon-cd");
        var tEl = el("strong", "vx-together-cd", "");
        tEl.dataset.start = s.startsAt;
        cd.appendChild(tEl);
        li.appendChild(cd);
        if (s.note) li.appendChild(el("p", "vote-sub", s.note));
        if (s.sourceUrl && /^https?:\/\//.test(s.sourceUrl)) {
          var acts = el("div", "vote-actions");
          var a = el("a", "vote-btn primary", (s.sourceLabel || "See announcement") + " ↗");
          a.href = s.sourceUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          acts.appendChild(a);
          li.appendChild(acts);
        }
        ul.appendChild(li);
      });
    }
    var layout = $("vote-together-layout"), imageBox = $("vote-together-image");
    if (layout && imageBox) {
      layout.dataset.count = sessions.length >= 3 ? "3plus" : String(sessions.length);
      imageBox.hidden = sessions.length === 0;
      ul.querySelectorAll(".vx-together-item").forEach(function (item, index) {
        item.classList.toggle("vx-together-wide", sessions.length >= 3 && sessions.length % 2 === 1 && index === sessions.length - 1);
      });
    }
    var hasAny = sessions.length > 0;
    box.hidden = !hasAny;
    if (jump) jump.hidden = !hasAny;
    box.querySelectorAll(".vx-together-cd").forEach(function (tEl) {
      var diff = Date.parse(tEl.dataset.start) - now;
      tEl.textContent = diff <= 0 ? "Live now" : "Starts in " + fmtLeft(diff);
    });
  }

  // ---------- vote converter ----------
  function renderConverter() {
    var sel = $("conv-app"), inp = $("conv-amount"), res = $("conv-result"), grid = $("conv-grid");
    var items = DATA.voteConverter || [];
    var sec = $("converter");
    if (!sec) return;
    if (!items.length) { sec.hidden = true; return; }
    sec.hidden = false;
    if (sel && !sel.options.length) {
      items.forEach(function (item, idx) {
        var opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = item.app + " — " + item.currency;
        sel.appendChild(opt);
      });
    }
    function updateCalc() {
      if (!sel || !inp || !res) return;
      var item = items[Number(sel.value) || 0] || items[0];
      var raw = parseInt(inp.value, 10);
      var amt = isNaN(raw) || raw < 0 ? 0 : raw;
      var votes = Math.floor(amt / item.perVote);
      var rem = amt % item.perVote;
      res.innerHTML = "";
      var line = fmtNum(amt) + " " + item.currency + " = " + fmtNum(votes) + (votes === 1 ? " vote" : " votes");
      if (rem > 0) line += " (" + fmtNum(rem) + " left over)";
      res.appendChild(el("strong", "", line));
      var sub = item.rateLabel;
      if (item.maxVotesPerDay && votes > item.maxVotesPerDay) {
        sub += " · Daily cap: " + fmtNum(item.maxVotesPerDay) + " votes per day.";
      } else if (item.maxVotesPerAccount && votes > item.maxVotesPerAccount) {
        sub += " · Account cap: " + fmtNum(item.maxVotesPerAccount) + " votes per account.";
      } else if (item.note) {
        sub += " · " + item.note;
      }
      res.appendChild(el("small", "", sub));
    }
    if (sel && !sel.dataset.bound) {
      sel.dataset.bound = "1";
      sel.addEventListener("change", updateCalc);
      if (inp) inp.addEventListener("input", updateCalc);
    }
    updateCalc();
    if (grid) {
      grid.innerHTML = "";
      items.forEach(function (item) {
        var c = el("article", "vx-conv-card");
        c.appendChild(el("h3", "", item.app));
        c.appendChild(el("p", "vx-conv-rate", item.rateLabel));
        if (item.note) c.appendChild(el("p", "vx-conv-note", item.note));
        if (item.sourceUrl && /^https?:\/\//.test(item.sourceUrl)) {
          var src = el("p", "vx-conv-src");
          var a = el("a", "", (item.sourceLabel || "Source") + " ↗");
          a.href = item.sourceUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          src.appendChild(a);
          c.appendChild(src);
        }
        grid.appendChild(c);
      });
    }
  }

  function renderAll() {
    renderSoon();
    renderVoteTogether();
    renderVoteFirst();
    renderCollector();
    renderEnded();
    renderWins();
    renderConverter();
    renderDirectory();
    renderResets();
    renderReminders();
  }

  function init() {
    if (!$("ending-soon")) return;
    var reset = $("collect-reset");
    if (reset) reset.addEventListener("click", function () {
      var store = loadCollect();
      delete store[kstDate()];
      saveCollect(store);
      renderCollector();
      });
    setupCopy("remind-x-copy", "remind-x-text", "remind-x-status");
    setupCopy("remind-threads-copy", "remind-threads-text", "remind-threads-status");
    window.addEventListener("storage", function (e) {
      if (!e.key || e.key === COLLECT_STORE) renderCollector();
    });
    renderAll();
    var day = kstDate();
    setInterval(function () {
      renderSoon();
      renderVoteTogether();
      var d = kstDate();
      if (d !== day) { day = d; renderCollector(); renderVoteFirst(); renderReminders(); }
    }, 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
