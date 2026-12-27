/* JIMERICA Radio Request & Shazam Hub */
(function () {
  "use strict";
  var DATA = window.RADIO_DATA || { songs: [], stations: [], countries: [], shazamChecklist: [] };
  var STORE = "jimerica-radio-v1";
  var KST = "Asia/Seoul";
  var TAGS = "#JIMIN #지민";

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function safeUrl(u) {
    try { var x = new URL(u); return x.protocol === "https:" || x.protocol === "http:"; } catch (e) { return false; }
  }
  function cleanHandle(h) {
    h = String(h || "").trim().replace(/^@+/, "");
    return /^[A-Za-z0-9_]{1,15}$/.test(h) ? h : "";
  }
  function validCustom(c) {
    if (!c || typeof c.id !== "string" || typeof c.name !== "string" || !c.name) return false;
    if (c.url && !safeUrl(c.url)) return false;
    if (c.x && !cleanHandle(c.x)) return false;
    return !!(c.url || c.x);
  }
  function load() {
    var empty = { checks: {}, days: {}, custom: [], song: "who" };
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return empty;
      var o = JSON.parse(raw);
      return {
        checks: o && typeof o.checks === "object" && o.checks ? o.checks : {},
        days: o && typeof o.days === "object" && o.days ? o.days : {},
        custom: o && Array.isArray(o.custom) ? o.custom.filter(validCustom) : [],
        song: o && typeof o.song === "string" ? o.song : "who"
      };
    } catch (e) { return empty; }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  var state = load();

  /* KST day helpers */
  var kstFmt = new Intl.DateTimeFormat("en-CA", { timeZone: KST, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  function kstParts(d) {
    var p = {};
    kstFmt.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return p;
  }
  function kstDate(d) { var p = kstParts(d || new Date()); return p.year + "-" + p.month + "-" + p.day; }
  function prevDate(iso) {
    var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) - 86400000);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function checksToday() {
    var day = kstDate();
    if (!state.checks[day] || typeof state.checks[day] !== "object") state.checks[day] = {};
    return state.checks[day];
  }
  function isChecked(id) { return !!checksToday()[id]; }
  function setChecked(id, on) {
    var c = checksToday();
    if (on) c[id] = true; else delete c[id];
    refreshDays();
    save();
  }
  function refreshDays() {
    var day = kstDate();
    var any = Object.keys(checksToday()).some(function (k) { return checksToday()[k]; });
    if (any) state.days[day] = true; else delete state.days[day];
    var keys = Object.keys(state.checks).sort();
    while (keys.length > 400) { var old = keys.shift(); delete state.checks[old]; delete state.days[old]; }
    var dkeys = Object.keys(state.days).sort();
    while (dkeys.length > 400) { delete state.days[dkeys.shift()]; }
  }
  function streak() {
    var today = kstDate();
    var d = state.days[today] ? today : prevDate(today);
    var n = 0;
    while (state.days[d] && n < 1000) { n++; d = prevDate(d); }
    return n;
  }

  /* Songs & templates */
  function songById(id) {
    for (var i = 0; i < DATA.songs.length; i++) if (DATA.songs[i].id === id) return DATA.songs[i];
    return DATA.songs[0] || { id: "who", title: "WHO", artist: "Jimin" };
  }
  if (!DATA.songs.some(function (s) { return s.id === state.song; })) state.song = "who";
  function songLabel(song) {
    return song.artist && song.artist !== "Jimin" ? song.artist + "'s " + song.title : "Jimin's " + song.title;
  }

  var X_TEMPLATES = [
    function (h, s) { return "Hi " + h + "! Could you please play " + s + "? I'd love to hear it on air. " + TAGS; },
    function (h, s) { return "Hey " + h + " requesting " + s + " please! Thank you so much " + TAGS; },
    function (h, s) { return h + " would you play " + s + " today? Pretty please! " + TAGS; },
    function (h, s) { return "Hello " + h + "! A song request for you: " + s + ". Thanks for taking requests! " + TAGS; },
    function (h, s) { return "Can we hear " + s + " on " + h + "? It would make my day. Thank you! " + TAGS; },
    function (h, s) { return "Hi " + h + " hope you're having a good day! Could you add " + s + " to the playlist? " + TAGS; }
  ];
  var X_TEMPLATES_NOHANDLE = [
    function (s) { return "Hi! Could you please play " + s + " on your station? I'd love to hear it on air. " + TAGS; },
    function (s) { return "Song request: " + s + " please! Thank you so much " + TAGS; },
    function (s) { return "Would you play " + s + " today? Pretty please! " + TAGS; },
    function (s) { return "Hello! A song request for you: " + s + ". Thanks for taking requests! " + TAGS; }
  ];
  var EMAIL_SUBJECTS = [
    function (s) { return "Song request: " + s; },
    function (s) { return "Could you play " + s + "?"; },
    function (s) { return "A request for " + s; }
  ];
  var EMAIL_BODIES = [
    function (n, s) { return "Hi " + n + " team,\n\nI'd love to hear " + s + " on your station. Could you please play it when you get a chance?\n\nThank you so much!"; },
    function (n, s) { return "Hello " + n + ",\n\nI'm writing to request " + s + ". It's one of my favorite songs and I think your listeners would enjoy it too.\n\nThanks for taking requests!"; },
    function (n, s) { return "Hi there,\n\nCould you please play " + s + " on " + n + "? I'd really appreciate it.\n\nThank you and have a great day!"; },
    function (n, s) { return "Dear " + n + " team,\n\nJust a friendly request for " + s + ". Thank you for all the great music you play!\n\nBest wishes"; }
  ];
  var SMS_TEMPLATES = [
    function (s) { return "Hi! Could you please play " + s + "? Thank you!"; },
    function (s) { return "Song request please: " + s + ". Thanks so much!"; },
    function (s) { return "Hello! I'd love to hear " + s + " on air today. Thank you!"; },
    function (s) { return "Requesting " + s + " please! Have a great day!"; }
  ];
  var variant = { x: 0, email: 0, sms: 0 };

  function stationName(st) { return st ? st.name : "your station"; }
  function xText(st, song) {
    var s = songLabel(song);
    if (st && st.x) return X_TEMPLATES[variant.x % X_TEMPLATES.length]("@" + st.x, s);
    return X_TEMPLATES_NOHANDLE[variant.x % X_TEMPLATES_NOHANDLE.length](s);
  }
  function emailSubject(song) { return EMAIL_SUBJECTS[variant.email % EMAIL_SUBJECTS.length](songLabel(song)); }
  function emailBody(st, song) { return EMAIL_BODIES[variant.email % EMAIL_BODIES.length](stationName(st), songLabel(song)); }
  function smsText(song) { return SMS_TEMPLATES[variant.sms % SMS_TEMPLATES.length](songLabel(song)); }
  function xIntent(text) { return "https://x.com/intent/tweet?text=" + encodeURIComponent(text); }

  /* Clipboard */
  var toastTimer = null;
  function toast(msg) {
    var t = $("radio-toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2200);
  }
  function fallbackCopy(text) {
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
  function copyText(text, label) {
    var done = function () { toast((label || "Copied") + " to your clipboard"); };
    var fail = function () { toast("Couldn't copy. Please select the text and copy it yourself."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text) ? done() : fail(); });
    } else {
      fallbackCopy(text) ? done() : fail();
    }
  }

  /* Generator */
  var genStation = "";
  function allStations() {
    return DATA.stations.concat(state.custom.map(function (c) {
      return { id: c.id, name: c.name, place: c.city || "", x: c.x || "", url: c.url || "", custom: true };
    }));
  }
  function findStation(id) {
    var all = allStations();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function fillStationSelect() {
    var sel = $("gen-station");
    var keep = genStation;
    sel.innerHTML = "";
    var none = el("option", "", "No station (general request)");
    none.value = "";
    sel.appendChild(none);
    var groups = DATA.countries.map(function (c) { return { id: c.id, label: c.label, list: DATA.stations.filter(function (s) { return s.country === c.id; }) }; });
    if (state.custom.length) groups.push({ id: "custom", label: "My local stations", list: state.custom });
    groups.forEach(function (g) {
      if (!g.list.length) return;
      var og = document.createElement("optgroup");
      og.label = g.label;
      g.list.forEach(function (s) {
        var o = el("option", "", s.name + (s.place ? " · " + s.place : "") + (s.x ? " (@" + s.x + ")" : ""));
        o.value = s.id;
        og.appendChild(o);
      });
      sel.appendChild(og);
    });
    sel.value = keep;
    if (sel.value !== keep) { genStation = ""; sel.value = ""; }
  }
  function renderGenerator() {
    var song = songById(state.song);
    var st = genStation ? findStation(genStation) : null;
    var x = xText(st, song);
    $("gen-x-text").textContent = x;
    var post = $("gen-x-post");
    post.href = xIntent(x);
    $("gen-x-count").textContent = x.length + " characters";
    $("gen-email-subject").textContent = emailSubject(song);
    $("gen-email-body").textContent = emailBody(st, song);
    $("gen-sms-text").textContent = smsText(song);
    var mail = $("gen-email-open");
    mail.href = "mailto:?subject=" + encodeURIComponent(emailSubject(song)) + "&body=" + encodeURIComponent(emailBody(st, song));
  }

  /* Directory */
  var filterCountry = "all";
  var filterState = "all";
  var query = "";

  function countryLabel(id) {
    for (var i = 0; i < DATA.countries.length; i++) if (DATA.countries[i].id === id) return DATA.countries[i].label;
    return id === "custom" ? "My local stations" : id;
  }
  function fillStateSelect() {
    var sel = $("state-filter");
    var states = [];
    DATA.stations.forEach(function (s) { if (s.country === "us" && s.state && states.indexOf(s.state) < 0) states.push(s.state); });
    states.sort();
    sel.innerHTML = "";
    var all = el("option", "", "All states");
    all.value = "all";
    sel.appendChild(all);
    states.forEach(function (st) { var o = el("option", "", st); o.value = st; sel.appendChild(o); });
    sel.value = filterState;
  }
  function matches(st) {
    if (filterCountry === "custom") { if (!st.custom) return false; }
    else if (filterCountry !== "all" && st.country !== filterCountry) return false;
    if (filterCountry === "us" && filterState !== "all" && st.state !== filterState) return false;
    if (query) {
      var hay = [st.name, st.place, st.city, st.state, st.freq, st.x ? "@" + st.x : "", countryLabel(st.country)].join(" ").toLowerCase();
      if (hay.indexOf(query) < 0) return false;
    }
    return true;
  }

  function linkBtn(url, label, primary) {
    var a = el("a", "radio-btn" + (primary ? " primary" : ""), label + " ↗");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }

  function stationCard(st) {
    var song = songById(state.song);
    var key = "st:" + st.id;
    var done = isChecked(key);
    var card = el("article", "radio-card" + (done ? " is-done" : ""));
    card.dataset.station = st.id;

    var h = el("h3", "", st.name);
    card.appendChild(h);
    var meta = el("div", "radio-meta");
    if (st.freq) meta.appendChild(el("span", "radio-pill", st.freq));
    meta.appendChild(el("span", "radio-pill", st.custom ? "My local station" : countryLabel(st.country)));
    card.appendChild(meta);
    var place = st.custom ? (st.city || "") : st.place;
    if (place) card.appendChild(el("p", "radio-sub", place));
    if (st.contact) card.appendChild(el("p", "radio-contact", st.contact));
    if (st.note) card.appendChild(el("p", "radio-sub", st.note));
    if (st.x) card.appendChild(el("p", "radio-sub", "X: @" + st.x));

    var actions = el("div", "radio-actions");
    if (st.url && safeUrl(st.url)) actions.appendChild(linkBtn(st.url, st.urlLabel || "Station website", true));
    if (st.contactUrl && safeUrl(st.contactUrl) && st.contactUrl !== st.url) actions.appendChild(linkBtn(st.contactUrl, "Contact page"));
    if (st.x) {
      var rx = linkBtn(xIntent(xText(st, song)), "Request on X");
      rx.classList.add("radio-x-link");
      rx.setAttribute("aria-label", "Request " + song.title + " from " + st.name + " on X");
      actions.appendChild(rx);
    }
    var copy = el("button", "radio-btn radio-copy", "Copy message");
    copy.type = "button";
    copy.addEventListener("click", function () { copyText(xText(st, songById(state.song)), "Request message"); });
    actions.appendChild(copy);
    if (st.custom) {
      var rm = el("button", "radio-btn radio-remove", "Remove");
      rm.type = "button";
      rm.addEventListener("click", function () {
        state.custom = state.custom.filter(function (c) { return c.id !== st.id; });
        Object.keys(state.checks).forEach(function (d) { if (state.checks[d]) delete state.checks[d][key]; });
        refreshDays();
        save();
        if (genStation === st.id) genStation = "";
        fillStationSelect();
        renderGenerator();
        renderDirectory();
        updateProgress();
        toast("Removed " + st.name);
      });
      actions.appendChild(rm);
    }
    card.appendChild(actions);

    var lab = el("label", "radio-done");
    var cb = el("input");
    cb.type = "checkbox";
    cb.checked = done;
    cb.dataset.check = key;
    cb.addEventListener("change", function () {
      setChecked(key, cb.checked);
      card.classList.toggle("is-done", cb.checked);
      updateProgress();
    });
    lab.appendChild(cb);
    lab.appendChild(el("span", "", "Requested today"));
    card.appendChild(lab);
    return card;
  }

  function renderDirectory() {
    var list = $("station-list");
    list.innerHTML = "";
    var all = allStations();
    var shown = all.filter(matches);
    shown.forEach(function (st) { list.appendChild(stationCard(st)); });
    $("station-empty").hidden = shown.length > 0;
    $("station-count").textContent = shown.length + (shown.length === 1 ? " station" : " stations") + " shown";
    $("state-wrap").hidden = filterCountry !== "us";
  }

  function refreshStationLinks() {
    var song = songById(state.song);
    document.querySelectorAll("#station-list .radio-card").forEach(function (card) {
      var st = findStation(card.dataset.station);
      if (!st) return;
      var a = card.querySelector(".radio-x-link");
      if (a) {
        a.href = xIntent(xText(st, song));
        a.setAttribute("aria-label", "Request " + song.title + " from " + st.name + " on X");
      }
    });
  }

  /* Shazam checklist */
  function renderShazam() {
    var list = $("shazam-list");
    list.innerHTML = "";
    DATA.shazamChecklist.forEach(function (id) {
      var song = songById(id);
      var key = "sh:" + id;
      var li = el("li", "radio-shazam-item" + (isChecked(key) ? " is-done" : ""));
      var lab = el("label", "radio-done");
      var cb = el("input");
      cb.type = "checkbox";
      cb.checked = isChecked(key);
      cb.dataset.check = key;
      cb.addEventListener("change", function () {
        setChecked(key, cb.checked);
        li.classList.toggle("is-done", cb.checked);
        updateProgress();
      });
      lab.appendChild(cb);
      lab.appendChild(el("span", "", "Shazamed " + song.title + " today"));
      li.appendChild(lab);
      if (song.shazam) li.appendChild(linkBtn(song.shazam, "Open on Shazam"));
      list.appendChild(li);
    });
  }

  function syncChecks() {
    document.querySelectorAll("input[data-check]").forEach(function (cb) {
      var on = isChecked(cb.dataset.check);
      cb.checked = on;
      var box = cb.closest(".radio-card, .radio-shazam-item");
      if (box) box.classList.toggle("is-done", on);
    });
  }

  /* Progress */
  function updateProgress() {
    var stations = allStations();
    var total = stations.length + DATA.shazamChecklist.length;
    var c = checksToday();
    var done = 0;
    stations.forEach(function (s) { if (c["st:" + s.id]) done++; });
    DATA.shazamChecklist.forEach(function (id) { if (c["sh:" + id]) done++; });
    var pct = total ? Math.round(done / total * 100) : 0;
    $("progress-text").textContent = done + " / " + total + " done today";
    $("progress-fill").style.width = pct + "%";
    $("progress-bar").setAttribute("aria-valuenow", String(pct));
    var s = streak();
    $("streak-text").innerHTML = "";
    $("streak-text").appendChild(document.createTextNode("Streak: "));
    $("streak-text").appendChild(el("b", "", s + (s === 1 ? " day" : " days")));
  }

  /* Clocks */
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
    $("reset-countdown").textContent = pad(Math.floor(left / 3600)) + ":" + pad(Math.floor((left % 3600) / 60)) + ":" + pad(left % 60);
    var day = p.year + "-" + p.month + "-" + p.day;
    if (tick.day && tick.day !== day) {
      syncChecks();
      updateProgress();
    }
    tick.day = day;
  }

  /* Song picker */
  function renderSongPicker() {
    var wrap = $("song-picker");
    wrap.innerHTML = "";
    DATA.songs.forEach(function (s) {
      var b = el("button", "", s.title);
      b.type = "button";
      b.dataset.song = s.id;
      b.setAttribute("aria-pressed", s.id === state.song ? "true" : "false");
      b.addEventListener("click", function () {
        state.song = s.id;
        save();
        wrap.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.song === s.id ? "true" : "false"); });
        renderGenerator();
        refreshStationLinks();
      });
      wrap.appendChild(b);
    });
  }

  /* Custom stations */
  function setupCustomForm() {
    $("custom-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var err = $("custom-error");
      err.hidden = true;
      var name = $("custom-name").value.trim();
      var city = $("custom-city").value.trim();
      var url = $("custom-url").value.trim();
      var handle = $("custom-handle").value.trim();
      if (!name) { err.textContent = "Add the station name."; err.hidden = false; return; }
      if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
      if (url && !safeUrl(url)) { err.textContent = "That link doesn't look right. Use a link that starts with https://."; err.hidden = false; return; }
      var x = "";
      if (handle) {
        var m = handle.match(/(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})/i);
        x = cleanHandle(m ? m[1] : handle);
        if (!x) { err.textContent = "That X handle doesn't look right. Use letters, numbers or _ only, like @MyStation."; err.hidden = false; return; }
      }
      if (!url && !x) { err.textContent = "Add a request link or an X handle so you can send your request."; err.hidden = false; return; }
      state.custom.push({ id: "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7), name: name.slice(0, 80), city: city.slice(0, 80), url: url, x: x });
      save();
      $("custom-form").reset();
      fillStationSelect();
      renderDirectory();
      updateProgress();
      toast("Added " + name);
    });
  }

  function init() {
    if (!$("station-list")) return;
    renderSongPicker();
    fillStationSelect();
    fillStateSelect();
    renderGenerator();
    renderDirectory();
    renderShazam();
    updateProgress();
    tick();
    setInterval(tick, 1000);
    setupCustomForm();

    $("gen-station").addEventListener("change", function () { genStation = this.value; renderGenerator(); });
    document.querySelectorAll("[data-shuffle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.shuffle;
        if (k === "all") { variant.x++; variant.email++; variant.sms++; }
        else variant[k]++;
        renderGenerator();
      });
    });
    $("gen-x-copy").addEventListener("click", function () { copyText($("gen-x-text").textContent, "X request"); });
    $("gen-email-copy-subject").addEventListener("click", function () { copyText($("gen-email-subject").textContent, "Subject"); });
    $("gen-email-copy").addEventListener("click", function () { copyText($("gen-email-body").textContent, "Email message"); });
    $("gen-sms-copy").addEventListener("click", function () { copyText($("gen-sms-text").textContent, "Text message"); });

    $("country-filter").addEventListener("change", function () {
      filterCountry = this.value;
      if (filterCountry !== "us") filterState = "all";
      $("state-filter").value = filterState;
      renderDirectory();
    });
    $("state-filter").addEventListener("change", function () { filterState = this.value; renderDirectory(); });
    $("station-search").addEventListener("input", function () { query = this.value.trim().toLowerCase(); renderDirectory(); });

    window.addEventListener("storage", function (e) {
      if (e.key !== STORE) return;
      state = load();
      renderSongPicker();
      fillStationSelect();
      renderGenerator();
      renderDirectory();
      syncChecks();
      updateProgress();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
