/* JIMERICA Award & Poll Voting Command Center */
(function () {
  "use strict";
  var DATA = window.VOTING_DATA || { polls: [], apps: [], checkedLabel: "" };
  var STORE = "jimerica-voting-v1";
  var KST = "Asia/Seoul";

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return { checks: {}, days: {}, custom: [] };
      var o = JSON.parse(raw);
      return {
        checks: o && typeof o.checks === "object" && o.checks ? o.checks : {},
        days: o && typeof o.days === "object" && o.days ? o.days : {},
        custom: o && Array.isArray(o.custom) ? o.custom.filter(validCustom) : []
      };
    } catch (e) {
      return { checks: {}, days: {}, custom: [] };
    }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }
  function validCustom(c) {
    return c && typeof c.id === "string" && typeof c.title === "string" && typeof c.url === "string" && safeUrl(c.url);
  }
  function safeUrl(u) {
    try {
      var x = new URL(u);
      return x.protocol === "https:" || x.protocol === "http:";
    } catch (e) { return false; }
  }

  var state = load();
  var filter = "all";

  var kstFmt = new Intl.DateTimeFormat("en-CA", { timeZone: KST, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  function kstParts(d) {
    var p = {};
    kstFmt.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return p;
  }
  function kstDate(d) {
    var p = kstParts(d || new Date());
    return p.year + "-" + p.month + "-" + p.day;
  }
  function prevDate(iso) {
    var t = Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) - 86400000;
    var d = new Date(t);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function kstLabel(ms) {
    return new Intl.DateTimeFormat("en-US", { timeZone: KST, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(ms)) + " KST";
  }

  function checksToday() {
    var day = kstDate();
    if (!state.checks[day] || typeof state.checks[day] !== "object") state.checks[day] = {};
    return state.checks[day];
  }
  function isChecked(id) { return !!checksToday()[id]; }

  function refreshDays() {
    var day = kstDate();
    var any = Object.keys(checksToday()).some(function (k) { return checksToday()[k]; });
    if (any) state.days[day] = true; else delete state.days[day];
    // keep the last 400 days only
    var keys = Object.keys(state.checks).sort();
    while (keys.length > 400) { var old = keys.shift(); delete state.checks[old]; delete state.days[old]; }
  }

  function streak() {
    var today = kstDate();
    var d = state.days[today] ? today : prevDate(today);
    var n = 0;
    while (state.days[d] && n < 1000) { n++; d = prevDate(d); }
    return n;
  }

  function pollState(p, now) {
    if (!p.endsAt) return "open";
    var end = Date.parse(p.endsAt);
    if (isNaN(end)) return "open";
    if (now >= end) return "closed";
    if (end - now <= 48 * 3600000) return "soon";
    return "open";
  }
  function customState(c, now) {
    if (!c.deadline) return "open";
    var end = Date.parse(c.deadline);
    if (isNaN(end)) return "open";
    return now >= end ? "closed" : (end - now <= 48 * 3600000 ? "soon" : "open");
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function pill(kind, label) {
    return el("span", "vote-pill " + kind, label);
  }

  function linkBtn(url, label) {
    var a = el("a", "vote-btn", label + " ↗");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }

  function voteToggle(id, closed) {
    var b = el("button", "vote-btn vote-toggle");
    b.type = "button";
    b.dataset.id = id;
    var done = isChecked(id);
    b.setAttribute("aria-pressed", done ? "true" : "false");
    b.textContent = done ? "Voted today ✓" : "Mark voted today";
    if (closed) b.disabled = true;
    b.addEventListener("click", function () {
      var c = checksToday();
      if (c[id]) delete c[id]; else c[id] = true;
      refreshDays();
      save();
      render();
      try { document.dispatchEvent(new CustomEvent("jimerica-voting-change")); } catch (e) {}
    });
    return b;
  }

  function card(item, kind, now) {
    var st = kind === "custom" ? customState(item, now) : (kind === "poll" ? pollState(item, now) : "open");
    var closed = st === "closed";
    var c = el("article", "vote-card" + (isChecked(item.id) ? " is-done" : "") + (closed ? " is-closed" : ""));
    c.dataset.id = item.id;
    var meta = el("div", "vote-meta");
    if (kind === "app") meta.appendChild(pill("open", "Open daily"));
    else if (closed) meta.appendChild(pill("closed", "Closed"));
    else if (st === "soon") meta.appendChild(pill("soon", "Ends soon"));
    else meta.appendChild(pill("open", "Open"));
    if (item.app) meta.appendChild(pill("", item.app));
    if (kind === "custom" && item.remind) meta.appendChild(pill("soon", "Daily reminder"));
    c.appendChild(meta);
    c.appendChild(el("h3", "", item.title));
    if (item.detail) c.appendChild(el("p", "", item.detail));
    if (item.where) c.appendChild(el("p", "vote-sub", item.where));
    if (item.daily) c.appendChild(el("p", "vote-sub", item.daily));
    if (item.reset) c.appendChild(el("p", "vote-sub", item.reset));
    if (kind === "poll") {
      // End date in a high-contrast red badge so nobody misses a deadline.
      var endLine = el("p", "vote-end");
      endLine.appendChild(el("span", "vote-end-label", "Ends:"));
      endLine.appendChild(el("span", "vote-end-date", item.endsLabel));
      if (item.endsNote) endLine.appendChild(el("span", "vote-end-note", "(" + item.endsNote.replace(/\.$/, "") + ")"));
      c.appendChild(endLine);
    }
    if (kind === "custom") {
      if (item.deadline) {
        var dlLine = el("p", "vote-end");
        dlLine.appendChild(el("span", "vote-end-label", "Deadline:"));
        dlLine.appendChild(el("span", "vote-end-date", kstLabel(Date.parse(item.deadline))));
        c.appendChild(dlLine);
      } else {
        c.appendChild(el("p", "vote-sub", "No deadline set"));
      }
    }
    var actions = el("div", "vote-actions");
    actions.appendChild(linkBtn(item.url, item.linkLabel || "Open link"));
    actions.appendChild(voteToggle(item.id, closed));
    if (kind === "app" && item.guide) actions.appendChild(guideButton(item));
    if (kind === "poll" && item.app) {
      var matchedApp = DATA.apps.filter(function (a) { return a.guide && a.title && a.title.toLowerCase() === item.app.toLowerCase(); })[0];
      if (matchedApp) actions.appendChild(guideButton(matchedApp));
    }
    if (kind === "custom") {
      var del = el("button", "vote-btn vote-delete", "Delete");
      del.type = "button";
      del.addEventListener("click", function () {
        state.custom = state.custom.filter(function (x) { return x.id !== item.id; });
        Object.keys(state.checks).forEach(function (d) { delete state.checks[d][item.id]; });
        refreshDays();
        save();
        render();
      });
      actions.appendChild(del);
    }
    c.appendChild(actions);
    return c;
  }

  function activeItems(now) {
    var list = [];
    DATA.polls.forEach(function (p) { if (pollState(p, now) !== "closed") list.push(p.id); });
    DATA.apps.forEach(function (a) { list.push(a.id); });
    state.custom.forEach(function (c) { if (customState(c, now) !== "closed") list.push(c.id); });
    return list;
  }

  function renderProgress(now) {
    var ids = activeItems(now);
    var done = ids.filter(isChecked).length;
    $("progress-text").textContent = done + " / " + ids.length + " done today";
    var pct = ids.length ? Math.round(done / ids.length * 100) : 0;
    $("progress-fill").style.width = pct + "%";
    $("progress-bar").setAttribute("aria-valuenow", String(pct));
    var s = streak();
    $("streak-text").textContent = "Streak: " + s + (s === 1 ? " day" : " days");

    var reminders = state.custom.filter(function (c) {
      return c.remind && customState(c, now) !== "closed" && !isChecked(c.id);
    });
    var box = $("reminder-box");
    if (reminders.length) {
      box.hidden = false;
      box.textContent = "Reminder: " + reminders.map(function (c) { return c.title; }).join(", ") + (reminders.length === 1 ? " is" : " are") + " not marked voted yet today.";
    } else {
      box.hidden = true;
      box.textContent = "";
    }
  }

  function render() {
    var now = Date.now();
    var pl = $("polls-list");
    pl.innerHTML = "";
    var polls = DATA.polls.slice().sort(function (a, b) {
      var ca = pollState(a, now) === "closed" ? 1 : 0, cb = pollState(b, now) === "closed" ? 1 : 0;
      if (ca !== cb) return ca - cb;
      return Date.parse(a.endsAt || "9999-01-01") - Date.parse(b.endsAt || "9999-01-01");
    });
    var openCount = polls.filter(function (p) { return pollState(p, now) !== "closed"; }).length;
    polls.forEach(function (p) { pl.appendChild(card(p, "poll", now)); });
    if (!polls.length) pl.appendChild(el("p", "vote-empty", "No polls are listed right now."));
    $("polls-intro").textContent = (openCount
      ? openCount + (openCount === 1 ? " vote is" : " votes are") + " open for Jimin right now. "
      : "No major award or poll vote for Jimin is open right now. The daily apps below are still open every day. ")
      + "Checked " + DATA.checkedLabel + ". Deadlines are in KST and closed votes stay listed but drop out of today's count.";

    var al = $("apps-list");
    al.innerHTML = "";
    DATA.apps.forEach(function (a) { al.appendChild(card(a, "app", now)); });

    var cl = $("custom-list");
    cl.innerHTML = "";
    state.custom.forEach(function (c) { cl.appendChild(card(c, "custom", now)); });
    $("custom-empty").hidden = state.custom.length > 0;

    applyFilter();
    renderProgress(now);
  }

  function applyFilter() {
    document.querySelectorAll("[data-group]").forEach(function (s) {
      s.hidden = !(filter === "all" || s.dataset.group === filter);
    });
    document.querySelectorAll(".vote-tabs button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.filter === filter ? "true" : "false");
    });
  }

  function tick() {
    var now = new Date();
    var p = kstParts(now);
    $("kst-clock").textContent = new Intl.DateTimeFormat("en-US", { timeZone: KST, hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(now);
    $("kst-date").textContent = new Intl.DateTimeFormat("en-US", { timeZone: KST, weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(now) + " KST";
    $("local-clock").textContent = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(now);
    var zone = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    $("local-zone").textContent = zone;
    var secs = (+p.hour) * 3600 + (+p.minute) * 60 + (+p.second);
    var left = 86400 - secs;
    if (left === 86400) left = 0;
    var h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
    $("reset-countdown").textContent = pad(h) + ":" + pad(m) + ":" + pad(s);
    var day = p.year + "-" + p.month + "-" + p.day;
    if (tick.day && tick.day !== day) render();
    tick.day = day;
  }

  // Filters
  document.querySelectorAll(".vote-tabs button").forEach(function (b) {
    b.addEventListener("click", function () { filter = b.dataset.filter; applyFilter(); });
  });

  // Custom polls
  $("custom-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("custom-error");
    var title = $("custom-title").value.trim();
    var url = $("custom-url").value.trim();
    var dl = $("custom-deadline").value;
    err.hidden = true;
    if (!title) { err.textContent = "Add a name for the poll."; err.hidden = false; return; }
    if (!/^https?:\/\//i.test(url) || !safeUrl(url)) { err.textContent = "Add a link that starts with https:// or http://."; err.hidden = false; return; }
    var deadline = null;
    if (dl) {
      // datetime-local value is read as Korea Standard Time
      var ms = Date.parse(dl.length === 16 ? dl + ":00+09:00" : dl + "+09:00");
      if (isNaN(ms)) { err.textContent = "That deadline doesn't look right."; err.hidden = false; return; }
      deadline = new Date(ms).toISOString();
    }
    state.custom.push({
      id: "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
      title: title,
      url: url,
      deadline: deadline,
      remind: $("custom-remind").checked
    });
    save();
    $("custom-form").reset();
    render();
  });

  $("export-btn").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify({ app: "jimerica-voting", custom: state.custom }, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "jimerica-my-polls.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    $("io-status").textContent = "Exported " + state.custom.length + (state.custom.length === 1 ? " poll." : " polls.");
  });
  $("import-btn").addEventListener("click", function () { $("import-file").click(); });
  $("import-file").addEventListener("change", function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var input = this;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var o = JSON.parse(String(reader.result));
        var list = Array.isArray(o) ? o : (o && Array.isArray(o.custom) ? o.custom : null);
        if (!list) throw new Error("bad");
        var added = 0;
        list.forEach(function (c) {
          if (!c || typeof c.title !== "string" || typeof c.url !== "string" || !safeUrl(c.url)) return;
          var deadline = null;
          if (c.deadline && !isNaN(Date.parse(c.deadline))) deadline = new Date(Date.parse(c.deadline)).toISOString();
          state.custom.push({
            id: "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7),
            title: c.title.slice(0, 120),
            url: c.url,
            deadline: deadline,
            remind: !!c.remind
          });
          added++;
        });
        save();
        render();
        $("io-status").textContent = "Imported " + added + (added === 1 ? " poll." : " polls.");
      } catch (e) {
        $("io-status").textContent = "That file couldn't be read. Use a file exported from this page.";
      }
      input.value = "";
    };
    reader.readAsText(f);
  });


  // How to use guides for the daily voting apps
  var guideDialog = $("guide-dialog");
  var guideOpener = null;
  var guideOpenId = null;

  function guideButton(item) {
    var b = el("button", "vote-btn vote-guide-btn", "How to use");
    b.type = "button";
    b.dataset.guide = item.id;
    b.setAttribute("aria-haspopup", "dialog");
    b.setAttribute("aria-label", "How to use " + item.title);
    b.addEventListener("click", function () { openGuide(item.id, b, true); });
    return b;
  }

  function guideSection(num, title, steps) {
    var box = el("section", "vote-guide-step");
    box.appendChild(el("h3", "", num + ". " + title));
    var ol = el("ul");
    (steps || []).forEach(function (t) {
      var li = el("li");
      // Turn @itJIMINvote into a link to the PJM voting team on X.
      var parts = String(t).split("@itJIMINvote");
      parts.forEach(function (part, i) {
        if (i > 0) {
          var a = el("a", "", "@itJIMINvote");
          a.href = "https://x.com/itJIMINvote";
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          li.appendChild(a);
        }
        if (part) li.appendChild(document.createTextNode(part));
      });
      ol.appendChild(li);
    });
    box.appendChild(ol);
    return box;
  }

  function findApp(id) {
    for (var i = 0; i < DATA.apps.length; i++) if (DATA.apps[i].id === id) return DATA.apps[i];
    return null;
  }

  function setGuideHash(id) {
    try {
      var base = location.pathname + location.search;
      history.replaceState(null, "", id ? base + "#guide-" + id : base + (location.hash && location.hash.indexOf("#guide-") !== 0 ? location.hash : ""));
    } catch (e) {}
  }

  function openGuide(id, opener, updateHash) {
    var app = findApp(id);
    if (!app || !app.guide || !guideDialog) return false;
    guideOpener = opener || document.querySelector('.vote-guide-btn[data-guide="' + id + '"]');
    guideOpenId = id;
    $("guide-title").textContent = app.title;
    var body = $("guide-body");
    body.innerHTML = "";
    body.appendChild(guideSection(1, "Create an account", app.guide.account));
    body.appendChild(guideSection(2, "Collect free daily votes", app.guide.collect));
    body.appendChild(guideSection(3, "Vote for Jimin", app.guide.vote));
    body.appendChild(el("p", "vote-guide-note", "App menus can move after updates. If a button isn't where it says here, look for the same name nearby."));
    var foot = $("guide-foot");
    var old = foot.querySelector("a");
    if (old) old.remove();
    if (safeUrl(app.url)) {
      var link = linkBtn(app.url, app.linkLabel || "Open " + app.title);
      link.classList.add("primary");
      foot.insertBefore(link, foot.firstChild);
    }
    if (typeof guideDialog.showModal === "function") {
      if (!guideDialog.open) guideDialog.showModal();
    } else {
      guideDialog.setAttribute("open", "");
    }
    document.documentElement.style.overflow = "hidden";
    body.scrollTop = 0;
    try { body.focus({ preventScroll: true }); } catch (e) { body.focus(); }
    if (updateHash) setGuideHash(id);
    return true;
  }

  function closeGuide() {
    if (!guideDialog || !guideDialog.open) return;
    if (typeof guideDialog.close === "function") guideDialog.close(); else guideDialog.removeAttribute("open");
    afterGuideClose();
  }

  function afterGuideClose() {
    document.documentElement.style.overflow = "";
    if (guideOpenId && location.hash === "#guide-" + guideOpenId) setGuideHash(null);
    guideOpenId = null;
    var back = guideOpener;
    guideOpener = null;
    if (back && document.contains(back)) { try { back.focus({ preventScroll: true }); } catch (e) { back.focus(); } }
    else if (back && back.dataset && back.dataset.guide) {
      var again = document.querySelector('.vote-guide-btn[data-guide="' + back.dataset.guide + '"]');
      if (again) again.focus({ preventScroll: true });
    }
  }

  if (guideDialog) {
    $("guide-close").addEventListener("click", closeGuide);
    $("guide-close-x").addEventListener("click", closeGuide);
    guideDialog.addEventListener("close", afterGuideClose);
    guideDialog.addEventListener("cancel", function () { /* Escape: the dialog closes itself, then the close event runs afterGuideClose */ });
    // Backdrop click: a click on the dialog element itself lands outside the content box.
    guideDialog.addEventListener("click", function (e) {
      if (e.target !== guideDialog) return;
      var r = guideDialog.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeGuide();
    });
    if (typeof guideDialog.showModal !== "function") {
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeGuide(); });
    }
  }

  function openGuideFromHash() {
    var h = location.hash || "";
    if (h.indexOf("#guide-") !== 0) return;
    var id = h.slice(7);
    if (guideDialog && guideDialog.open && guideOpenId === id) return;
    if (guideDialog && guideDialog.open) closeGuide();
    if (filter !== "all" && filter !== "apps") { filter = "all"; applyFilter(); }
    openGuide(id, null, false);
  }
  window.addEventListener("hashchange", openGuideFromHash);

  render();
  tick();
  setInterval(tick, 1000);
  openGuideFromHash();
})();
