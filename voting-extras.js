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

  // ---------- ended polls ----------
  function renderEnded() {
    var list = $("ended-list");
    if (!list) return;
    list.innerHTML = "";
    var ended = (DATA.endedPolls || []).slice();
    ended.forEach(function (p) {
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
      list.appendChild(c);
    });
    if (!ended.length) list.appendChild(el("p", "vote-empty", "No ended polls are listed right now."));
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
    lines.push("Voting list: jimerica.wiki/voting.html");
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

  function renderAll() {
    renderSoon();
    renderCollector();
    renderEnded();
    renderWins();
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
      var d = kstDate();
      if (d !== day) { day = d; renderCollector(); renderReminders(); }
    }, 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
