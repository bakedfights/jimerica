/* JIMERICA Streaming Checker: setup audit + playlist anti-filter audit. Runs fully in the browser. */
(function () {
  "use strict";

  var STORE_KEY = "jimerica-stream-check";
  var PL_KEY = "jimerica-stream-check-playlist";

  function capsWho(t) { return String(t).replace(/^Who(?=$| - | \()/i, "WHO"); }
  var TRACKS = [];
  try {
    if (typeof SONGS !== "undefined" && Array.isArray(SONGS)) {
      TRACKS = SONGS.map(function (s) { return capsWho(s[0]); });
    }
  } catch (e) { TRACKS = []; }
  if (!TRACKS.length) TRACKS = ["WHO", "Like Crazy", "Set Me Free Pt.2", "Be Mine", "Closer Than This", "WHO - Acoustic Remix", "WHO - Rock Remix"];

  var AVG_SECONDS = 200;

  var QUESTIONS = {
    spotify: [
      { id: "account", label: "Account type", help: "Which Spotify account do you stream with?", options: [
        { v: "premium", t: "Premium", p: 0, s: "pass", why: "Premium and Free streams both count and Premium lets you pick songs in any order." },
        { v: "free", t: "Free", p: 0, s: "pass", why: "Free streams count too. The catch is that Free shuffles on phones, so a playlist won't always play in the order you built it." }
      ] },
      { id: "repeat", label: "Repeat / loop mode", help: "What is repeat set to while you stream?", options: [
        { v: "off", t: "Off", p: 0, s: "pass", why: "With repeat off, songs play once and move on, which looks like normal listening." },
        { v: "playlist", t: "Repeat playlist", p: 4, s: "warn", why: "Repeating a whole playlist is fine if the playlist is well mixed, but if it's short or mostly one song, that song comes back too often.", fix: "Make the playlist longer and well mixed, or turn repeat off and restart it yourself later." },
        { v: "track", t: "Repeat track", p: 25, s: "fix", why: "Repeat track plays the same song back-to-back with nothing in between, which looks automated and is a common reason streams get filtered.", fix: "Turn repeat off and use a playlist that puts 2 or 3 other songs between repeats." }
      ] },
      { id: "autoplay", label: "Autoplay", help: "Is Autoplay on? (It keeps playing similar songs after your playlist ends.)", options: [
        { v: "off", t: "Off", p: 0, s: "pass", why: "Autoplay off is fine. Just start your playlist again yourself when it ends." },
        { v: "on", t: "On", p: 0, s: "pass", why: "Autoplay is fine. It adds similar songs after your playlist ends, so your focus song won't loop." }
      ] },
      { id: "volume", label: "Volume", help: "Is the sound on in Spotify and on your device?", options: [
        { v: "audible", t: "Audible", p: 0, s: "pass", why: "Listening with the sound on is normal listening." },
        { v: "muted", t: "Muted", p: 20, s: "fix", why: "Muted plays aren't real listening and streams that don't look like real listening are the kind platforms filter.", fix: "Unmute Spotify and your device and keep the volume low instead of at zero." }
      ] },
      { id: "pattern", label: "Listening pattern", help: "How do repeats of your focus song happen?", options: [
        { v: "spaced", t: "Spaced out, with 2–3 other songs between repeats", p: 0, s: "pass", why: "Spacing repeats with other songs looks like a normal playlist." },
        { v: "loop", t: "Back-to-back looping", p: 25, s: "fix", why: "Playing the same song back-to-back over and over looks automated and can get those plays filtered.", fix: "Put 2 or 3 different songs between each play of your focus song." }
      ] },
      { id: "daily", type: "slider", label: "Daily plays of your focus song", help: "About how many times a day do you play the one song you're focusing on?", min: 5, max: 60 },
      { id: "vpn", label: "VPN or multiple tabs / devices", help: "Do you use a VPN, or play Spotify in several tabs or on several devices at the same time?", options: [
        { v: "no", t: "No", p: 0, s: "pass", why: "Streaming from your normal location on one device at a time looks like normal listening." },
        { v: "yes", t: "Yes", p: 12, s: "warn", why: "Playing the same account in several places at once looks unnatural and a VPN can make your streams count for a different country than yours.", fix: "Turn off the VPN and play Spotify on one device at a time." }
      ] },
      { id: "duration", label: "Listening duration", help: "Do you let songs play through?", options: [
        { v: "full", t: "Full track", p: 0, s: "pass", why: "Playing the full song is the natural way to listen." },
        { v: "skip", t: "Skip after 30 seconds", p: 8, s: "warn", why: "A play counts after 30 seconds, but skipping every song right at 30 seconds is a repetitive pattern that doesn't look like normal listening.", fix: "Let songs play through, or at least don't skip every song at the same spot." }
      ] }
    ],
    youtube: [
      { id: "login", label: "Signed in", help: "Are you signed in to YouTube while watching?", options: [
        { v: "yes", t: "Yes", p: 0, s: "pass", why: "Watching while signed in to your own account looks like normal viewing." },
        { v: "no", t: "No", p: 6, s: "warn", why: "Signed-out views can count, but lots of signed-out views from the same place look less like normal viewing.", fix: "Sign in to your own YouTube account before watching." }
      ] },
      { id: "quality", label: "Video quality", help: "What quality do you watch at?", options: [
        { v: "high", t: "720p or higher", p: 0, s: "pass", why: "Watching at normal quality is fine." },
        { v: "low", t: "Lower than 720p", p: 3, s: "warn", why: "Low quality isn't against any published rule, but many fan streaming guides suggest 720p or higher for normal viewing.", fix: "Set the quality to 720p or higher if your connection allows it." }
      ] },
      { id: "volume", label: "Volume", help: "How loud is the video?", options: [
        { v: "audible", t: "50% or higher, unmuted", p: 0, s: "pass", why: "Watching with the sound on is normal viewing." },
        { v: "muted", t: "Muted or very low", p: 15, s: "fix", why: "Muted views aren't real watching and views that don't look like real watching are the kind YouTube filters.", fix: "Unmute the video and keep the volume at 50% or higher, or use headphones at a low volume." }
      ] },
      { id: "loop", label: "Loop / autoplay", help: "Is the video set to loop, or are you replaying it yourself over and over?", options: [
        { v: "off", t: "Off", p: 0, s: "pass", why: "With loop off, the video plays once and moves on, which looks natural." },
        { v: "on", t: "On", p: 20, s: "fix", why: "Looping the same video back-to-back looks automated and those replays can be filtered.", fix: "Turn loop off and put other videos or a playlist between views." }
      ] },
      { id: "interaction", label: "Interaction", help: "How do you move between views?", options: [
        { v: "natural", t: "Natural pace, no spam comments or replays", p: 0, s: "pass", why: "Watching at a normal pace looks like a real viewer." },
        { v: "rapid", t: "Rapid refreshing or replaying", p: 20, s: "fix", why: "Refreshing or restarting the video again and again looks automated and YouTube says it removes artificial views.", fix: "Stop refreshing and let each video play through at a normal pace." }
      ] },
      { id: "source", label: "How you find the video", help: "Where do you usually start the video from?", options: [
        { v: "playlist", t: "A playlist", p: 0, s: "pass", why: "Playlists are a normal way to watch, as long as the same video isn't packed in back-to-back." },
        { v: "mix", t: "Search, recommendations or a mix", p: 0, s: "pass", why: "Coming from search, recommendations and other pages is normal viewing." },
        { v: "same", t: "Searching the same video again and again", p: 8, s: "warn", why: "Searching for the same video over and over is a repetitive pattern that doesn't look like normal viewing.", fix: "Watch from a playlist or from recommendations, with other videos in between." }
      ] },
      { id: "watch", label: "Watch duration", help: "How much of the video do you watch?", options: [
        { v: "full", t: "Full MV", p: 0, s: "pass", why: "Watching the full video is normal viewing." },
        { v: "partial", t: "Only part of it", p: 8, s: "warn", why: "Leaving early again and again looks less like normal viewing and very short views may not count.", fix: "Let the video play to the end, or at least watch most of it." }
      ] }
    ]
  };

  function dailyResult(n) {
    if (n <= 20) return { p: 0, s: "pass", why: "About " + n + " plays a day of one song is a reasonable pace." };
    if (n <= 35) return { p: 8, s: "warn", why: "About " + n + " plays a day of the same song is getting high. Fan guides often suggest staying around 20 plays a day of one song, though Spotify doesn't publish a limit.", fix: "Spread your plays out and give some of them to other Jimin songs." };
    return { p: 15, s: "fix", why: "About " + n + " plays a day of the same song is a lot from one listener and can look automated. Fan guides often suggest staying around 20 plays a day of one song, though Spotify doesn't publish a limit.", fix: "Bring it down to around 20 plays a day of this song and stream other Jimin songs too." };
  }

  var state = { platform: "spotify", answers: { spotify: {}, youtube: {} } };
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (raw && typeof raw === "object") {
        if (raw.platform === "youtube" || raw.platform === "spotify") state.platform = raw.platform;
        ["spotify", "youtube"].forEach(function (pl) {
          var src = raw.answers && raw.answers[pl];
          if (!src || typeof src !== "object") return;
          QUESTIONS[pl].forEach(function (q) {
            var v = src[q.id];
            if (v == null) return;
            if (q.type === "slider") { v = Number(v); if (v >= q.min && v <= q.max) state.answers[pl][q.id] = v; }
            else if (q.options.some(function (o) { return o.v === v; })) state.answers[pl][q.id] = v;
          });
        });
      }
    } catch (e) {}
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function dailyText(v, q) { return (v >= q.max ? q.max + "+" : v) + " plays a day"; }

  function renderQuestions(pl) {
    var host = document.getElementById("panel-" + pl);
    if (!host) return;
    host.innerHTML = QUESTIONS[pl].map(function (q) {
      var val = state.answers[pl][q.id];
      var body;
      if (q.type === "slider") {
        var has = val != null;
        body = '<div class="sc-slider"><input type="range" id="q-' + pl + '-' + q.id + '" min="' + q.min + '" max="' + q.max + '" step="1" value="' + (has ? val : 20) + '" data-q="' + q.id + '" data-pl="' + pl + '" aria-describedby="h-' + pl + '-' + q.id + '"><output id="o-' + pl + '-' + q.id + '" for="q-' + pl + '-' + q.id + '">' + (has ? dailyText(val, q) : "Not set") + '</output></div>';
      } else {
        body = '<div class="sc-opts">' + q.options.map(function (o) {
          return '<label class="sc-opt"><input type="radio" name="' + pl + '-' + q.id + '" value="' + o.v + '"' + (val === o.v ? " checked" : "") + ' data-q="' + q.id + '" data-pl="' + pl + '"><span>' + esc(o.t) + '</span></label>';
        }).join("") + '</div>';
      }
      return '<fieldset class="sc-q"><legend>' + esc(q.label) + '</legend><p class="sc-help" id="h-' + pl + '-' + q.id + '">' + esc(q.help) + '</p>' + body + '</fieldset>';
    }).join("");
  }

  function evaluate(pl) {
    var ans = state.answers[pl];
    var items = [], penalty = 0, answered = 0;
    QUESTIONS[pl].forEach(function (q) {
      var v = ans[q.id];
      if (v == null) { items.push({ q: q, state: "todo" }); return; }
      answered++;
      var r;
      if (q.type === "slider") r = dailyResult(v);
      else r = q.options.filter(function (o) { return o.v === v; })[0];
      penalty += r.p;
      var chosen = q.type === "slider" ? dailyText(v, q) : r.t;
      items.push({ q: q, state: r.s, why: r.why, fix: r.fix, chosen: chosen });
    });
    var score = Math.max(0, Math.min(100, 100 - penalty));
    var hasFix = items.some(function (i) { return i.state === "fix"; });
    var level, label;
    if (!answered) { level = "none"; label = "Not checked yet"; }
    else if (score >= 85 && !hasFix) { level = "safe"; label = "Chart-Safe"; }
    else if (score >= 60) { level = "tweak"; label = "Needs Tweaks"; }
    else { level = "risk"; label = "High Filter Risk"; }
    return { items: items, score: score, answered: answered, total: QUESTIONS[pl].length, level: level, label: label };
  }

  var TAG = { pass: "Pass", warn: "Tweak", fix: "Fix", todo: "–" };

  function renderResults() {
    var pl = state.platform;
    var r = evaluate(pl);
    var name = pl === "spotify" ? "Spotify" : "YouTube";
    var scoreEl = document.getElementById("sc-score");
    var ring = document.getElementById("sc-ring");
    var badge = document.getElementById("sc-badge");
    var note = document.getElementById("sc-score-note");
    var shown = r.answered ? r.score : null;
    scoreEl.textContent = shown == null ? "–" : String(shown);
    ring.style.setProperty("--p", shown == null ? 0 : shown);
    ring.style.setProperty("--c", r.level === "safe" ? "var(--green)" : r.level === "tweak" ? "var(--gold)" : r.level === "risk" ? "var(--red)" : "var(--muted)");
    badge.dataset.level = r.level;
    badge.textContent = r.label;
    if (!r.answered) note.textContent = "Answer the " + name + " questions to see your score.";
    else if (r.answered < r.total) note.textContent = name + " score based on " + r.answered + " of " + r.total + " questions. Answer the rest for a full check.";
    else if (r.level === "safe") note.textContent = "Your " + name + " setup looks good. Keep it up!";
    else note.textContent = "Check the list below for what to change in your " + name + " setup.";
    document.getElementById("sc-check-title").textContent = name + " pass / fix checklist";

    var order = { fix: 0, warn: 1, todo: 2, pass: 3 };
    var items = r.items.slice().sort(function (a, b) { return order[a.state] - order[b.state]; });
    document.getElementById("sc-checklist").innerHTML = items.map(function (i) {
      var html = '<span class="sc-tag">' + TAG[i.state] + '</span><strong>' + esc(i.q.label) + '</strong>';
      if (i.state === "todo") return '<li data-state="todo">' + html + '<span class="sc-why">Not answered yet.</span></li>';
      html += ' <span class="sc-why" style="display:inline">(' + esc(i.chosen) + ')</span>';
      html += '<span class="sc-why">' + esc(i.why) + '</span>';
      if (i.fix && i.state !== "pass") html += '<span class="sc-fixline"><strong>Fix:</strong> ' + esc(i.fix) + '</span>';
      return '<li data-state="' + i.state + '">' + html + '</li>';
    }).join("");
  }

  function setPlatform(pl, focus) {
    state.platform = pl;
    ["spotify", "youtube"].forEach(function (p) {
      var tab = document.getElementById("tab-" + p);
      var on = p === pl;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.setAttribute("aria-pressed", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      document.getElementById("panel-" + p).hidden = !on;
      if (on && focus) tab.focus();
    });
    renderResults();
    save();
  }

  function summaryText() {
    var lines = ["JIMERICA Streaming Checker"];
    ["spotify", "youtube"].forEach(function (pl) {
      var r = evaluate(pl);
      var name = pl === "spotify" ? "Spotify" : "YouTube";
      lines.push("");
      if (!r.answered) { lines.push(name + ": not checked yet"); return; }
      lines.push(name + ": " + r.score + "/100 (" + r.label + ")" + (r.answered < r.total ? ", " + r.answered + " of " + r.total + " answered" : ""));
      var todo = r.items.filter(function (i) { return i.state === "warn" || i.state === "fix"; });
      if (!todo.length) lines.push("- Nothing to fix.");
      todo.forEach(function (i) { lines.push("- " + (i.state === "fix" ? "Fix" : "Tweak") + ": " + i.q.label + ". " + (i.fix || "")); });
    });
    var plr = playlistLast;
    if (plr) {
      lines.push("");
      lines.push("Playlist: " + plr.verdict);
      plr.cards.filter(function (c) { return c.state !== "pass"; }).forEach(function (c) { lines.push("- " + c.title + (c.fix ? ". " + c.fix : "")); });
    }
    lines.push("");
    lines.push("jimerica.wiki/stream-check.html");
    return lines.join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }

  var EXAMPLES = {
    good: ["WHO", "Like Crazy", "Be Mine", "Set Me Free Pt.2", "Closer Than This", "WHO - Acoustic Remix", "Like Crazy (English Version)", "Face-off", "WHO", "Alone", "Promise", "Be Mine", "WHO - Rock Remix", "Slow Dance (feat. Sofia Carson)", "Set Me Free Pt.2", "Like Crazy", "WHO", "Closer Than This", "Face-off", "WHO - Shibuyakei Remix"],
    bad: ["WHO", "WHO", "WHO", "Like Crazy", "WHO", "WHO", "Be Mine", "WHO", "WHO", "WHO", "Set Me Free Pt.2", "WHO", "WHO"]
  };
  var playlistLast = null;

  function cleanLine(raw) {
    var s = String(raw).replace(/\u00a0/g, " ").trim();
    if (!s) return "";
    s = s.replace(/^\d{1,3}\s*[.)\-:]\s+/, "").replace(/^\d{1,3}\t+/, "");
    if (s.indexOf("\t") >= 0) {
      var cols = s.split("\t").map(function (c) { return c.trim(); }).filter(Boolean);
      if (cols.length && /^\d+$/.test(cols[0])) cols.shift();
      s = cols[0] || "";
    }
    s = s.replace(/\s+[·•|]\s+.*$/, "");
    s = s.replace(/\s+[-–—]\s+(Jimin|지민)(\s*,.*)?$/i, "");
    s = s.replace(/\s+by\s+Jimin.*$/i, "");
    return capsWho(s.trim());
  }
  function normKey(t) {
    return t.toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ").replace(/\s*([()\-:])\s*/g, "$1").trim();
  }
  function baseSong(t) {
    // Use the raw title so "Face-off" keeps its hyphen while "WHO - Rock Remix" drops the version.
    var k = String(t).toLowerCase().replace(/\s+/g, " ").trim();
    k = k.replace(/\s*[\(\[].*$/, "");
    k = k.replace(/\s+-\s+.*$/, "");
    return k.trim();
  }
  function isVersion(t) { return /\bremix\b(?!es\b)|\binstrumental\b|\bsped up\b|\bversion\b|\bacoustic\b/i.test(t); }

  function fmtRuntime(n) {
    var secs = n * AVG_SECONDS;
    var m = Math.round(secs / 60);
    if (m < 60) return "about " + m + " min";
    var h = Math.floor(m / 60), mm = m % 60;
    return "about " + h + " hr" + (mm ? " " + mm + " min" : "");
  }

  function listLines(arr, max) {
    var shown = arr.slice(0, max).map(function (x) { return "<li>" + x + "</li>"; }).join("");
    if (arr.length > max) shown += "<li>and " + (arr.length - max) + " more</li>";
    return "<ul>" + shown + "</ul>";
  }

  function analyzePlaylist(text) {
    var lines = String(text || "").split(/\r?\n/);
    var tracks = [];
    lines.forEach(function (raw, i) {
      var t = cleanLine(raw);
      if (t) tracks.push({ title: t, key: normKey(t), base: baseSong(t), line: i + 1 });
    });
    if (!tracks.length) return null;
    var n = tracks.length;

    var counts = {}, order = [];
    tracks.forEach(function (t) { if (!counts[t.key]) { counts[t.key] = { title: t.title, n: 0, lines: [] }; order.push(t.key); } counts[t.key].n++; counts[t.key].lines.push(t.line); });
    var topKey = order.slice().sort(function (a, b) { return counts[b].n - counts[a].n; })[0];
    var top = counts[topKey];
    var share = top.n / n;

    var b2b = [];
    for (var i = 1; i < n; i++) if (tracks[i].key === tracks[i - 1].key) b2b.push({ title: tracks[i].title, a: tracks[i - 1].line, b: tracks[i].line });

    var tight = [];
    order.forEach(function (k) {
      var pos = [];
      tracks.forEach(function (t, idx) { if (t.key === k) pos.push(idx); });
      for (var j = 1; j < pos.length; j++) {
        var between = pos[j] - pos[j - 1] - 1;
        if (between > 0 && between < 3) tight.push({ title: counts[k].title, a: tracks[pos[j - 1]].line, b: tracks[pos[j]].line, between: between });
      }
    });

    var bases = {};
    tracks.forEach(function (t) { if (!bases[t.base]) bases[t.base] = { titles: {}, n: 0 }; bases[t.base].n++; bases[t.base].titles[t.key] = t.title; });
    var distinct = order.length;

    var cards = [];
    if (b2b.length) cards.push({ state: "fix", title: "Back-to-back repeats: " + b2b.length, body: "The same song plays right after itself here:" + listLines(b2b.map(function (p) { return esc(p.title) + " on lines " + p.a + " and " + p.b; }), 8), fix: "Fix: move other songs between these copies so no song plays twice in a row." });
    else cards.push({ state: "pass", title: "No back-to-back repeats", body: "No song plays right after itself." });

    var repeated = order.some(function (k) { return counts[k].n > 1; });
    if (tight.length) cards.push({ state: tight.some(function (p) { return p.between === 1; }) ? "fix" : "warn", title: "Repeats too close together: " + tight.length, body: "These repeats have fewer than 3 other songs between them:" + listLines(tight.map(function (p) { return esc(p.title) + " on lines " + p.a + " and " + p.b + " (" + p.between + (p.between === 1 ? " song" : " songs") + " between)"; }), 8), fix: "Fix: keep at least 3 different songs between repeats of the same song." });
    else if (repeated) cards.push({ state: "pass", title: "Repeats are well spaced", body: "Every repeated song has at least 3 other songs between copies." });
    else cards.push({ state: "pass", title: "No repeated songs", body: "Every song appears only once." });

    var pct = Math.round(share * 100);
    if (n >= 4 && share > 0.4) cards.push({ state: "fix", title: "One song takes over the playlist", body: esc(top.title) + " is " + top.n + " of " + n + " tracks (" + pct + "%). When one song is more than about 40% of a playlist, the repeats come around too often.", fix: "Fix: remove some copies of " + esc(top.title) + " or add more other songs so it stays under about a third of the playlist." });
    else if (n >= 4 && share > 0.35) cards.push({ state: "warn", title: "One song is a big share of the playlist", body: esc(top.title) + " is " + top.n + " of " + n + " tracks (" + pct + "% ). That's close to the point where repeats start to look heavy.".replace("% )", "%)."), fix: "Tip: add a few more other songs so " + esc(top.title) + " stays under about a third of the playlist." });
    else cards.push({ state: "pass", title: "Song mix looks balanced", body: "The most repeated song is " + esc(top.title) + " with " + top.n + " of " + n + " tracks (" + pct + "%).".replace("% )", "%).") });

    var topBase = baseSong(top.title);
    var baseInfo = bases[topBase];
    var baseTitles = Object.keys(baseInfo.titles).map(function (k) { return baseInfo.titles[k]; });
    var versionsOfTop = baseTitles.filter(function (t) { return normKey(t) !== topBase; });
    if (top.n > 1 && !versionsOfTop.length) {
      var suggestions = TRACKS.filter(function (t) { return baseSong(t) === topBase && normKey(t) !== topBase && !/instrumental/i.test(t); }).slice(0, 3);
      var others = ["Like Crazy", "Be Mine", "Set Me Free Pt.2"].filter(function (t) { return baseSong(t) !== topBase; });
      var sug = suggestions.length ? suggestions.join(", ") : "";
      cards.push({ state: "warn", title: "Tip: mix in other versions", body: esc(top.title) + " repeats " + top.n + " times and no other version of it is in the playlist." + (sug ? " Try swapping a few copies for " + esc(sug) + "." : "") + (others.length ? " Other Jimin songs like " + esc(others.join(", ")) + " also help space things out." : ""), fix: "" });
    } else if (distinct < 3 && n >= 4) {
      cards.push({ state: "warn", title: "Tip: add more variety", body: "This playlist only has " + distinct + (distinct === 1 ? " different song." : " different songs.") + " Adding more Jimin songs like Like Crazy, Be Mine and Set Me Free Pt.2 makes it feel more natural.", fix: "" });
    } else {
      cards.push({ state: "pass", title: "Good variety", body: distinct + " different songs" + (versionsOfTop.length ? ", including other versions like " + esc(versionsOfTop.slice(0, 3).join(", ")) : "") + "." });
    }

    if (n < 5) cards.push({ state: "warn", title: "Short playlist", body: "With only " + n + (n === 1 ? " track" : " tracks") + ", repeats come back quickly if you play it on repeat.", fix: "Tip: build a longer playlist so each song has room between repeats." });

    var fixes = cards.filter(function (c) { return c.state === "fix"; }).length;
    var warns = cards.filter(function (c) { return c.state === "warn"; }).length;
    var verdict, level;
    if (fixes) { verdict = "Needs fixes"; level = "fix"; }
    else if (warns) { verdict = "Pretty good, a few tweaks"; level = "warn"; }
    else { verdict = "Looks chart-safe"; level = "pass"; }

    return { n: n, distinct: distinct, runtime: fmtRuntime(n), top: top, pct: pct, cards: cards, verdict: verdict, level: level, b2b: b2b.length, tight: tight.length };
  }

  function renderPlaylist(text) {
    var out = document.getElementById("pl-results");
    var r = analyzePlaylist(text);
    playlistLast = r;
    if (!r) { out.innerHTML = '<p class="pl-empty">Paste a playlist or try one of the examples to see the results.</p>'; return; }
    var html = '<div class="pl-stats">' +
      '<div class="pl-stat"><strong>' + r.n + '</strong><span>Tracks</span></div>' +
      '<div class="pl-stat"><strong>' + esc(r.runtime) + '</strong><span>Estimated runtime</span></div>' +
      '<div class="pl-stat"><strong>' + r.distinct + '</strong><span>Different songs</span></div>' +
      '<div class="pl-stat"><strong>' + r.pct + '%</strong><span>Top song: ' + esc(r.top.title) + '</span></div>' +
      '</div>';
    var msg = r.level === "pass" ? "Nice spacing and mix. This playlist looks good for streaming." : r.level === "warn" ? "This playlist is close. The tips below would make it even better." : "This playlist has repeats that could get streams filtered. See the fixes below.";
    html += '<div class="pl-verdict" data-level="' + r.level + '"><span class="sc-badge" data-level="' + (r.level === "pass" ? "safe" : r.level === "warn" ? "tweak" : "risk") + '">' + esc(r.verdict) + '</span><p>' + msg + '</p></div>';
    html += '<div class="pl-cards">' + r.cards.map(function (c) {
      return '<div class="pl-card" data-state="' + c.state + '"><span class="sc-tag">' + (c.state === "pass" ? "Pass" : c.state === "warn" ? "Warn" : "Fix") + '</span><strong>' + esc(c.title) + '</strong><p>' + c.body + '</p>' + (c.fix ? '<p class="sc-fixline">' + c.fix + '</p>' : "") + '</div>';
    }).join("") + '</div>';
    out.innerHTML = html;
  }

  function init() {
    if (!document.getElementById("panel-spotify")) return;
    load();
    renderQuestions("spotify");
    renderQuestions("youtube");
    setPlatform(state.platform, false);

    var page = document.querySelector(".sc-page");
    page.addEventListener("change", function (e) {
      var t = e.target;
      if (!t || !t.dataset || !t.dataset.q) return;
      var pl = t.dataset.pl, q = t.dataset.q;
      if (t.type === "radio") { if (t.checked) state.answers[pl][q] = t.value; }
      else if (t.type === "range") {
        state.answers[pl][q] = Number(t.value);
        var o = document.getElementById("o-" + pl + "-" + q);
        var qd = QUESTIONS[pl].filter(function (x) { return x.id === q; })[0];
        if (o) o.textContent = dailyText(Number(t.value), qd);
      }
      save();
      renderResults();
    });
    page.addEventListener("input", function (e) {
      var t = e.target;
      if (t && t.type === "range" && t.dataset && t.dataset.q) {
        var o = document.getElementById("o-" + t.dataset.pl + "-" + t.dataset.q);
        var qd = QUESTIONS[t.dataset.pl].filter(function (x) { return x.id === t.dataset.q; })[0];
        if (o) o.textContent = dailyText(Number(t.value), qd);
      }
    });

    ["spotify", "youtube"].forEach(function (p) {
      document.getElementById("tab-" + p).addEventListener("click", function () { setPlatform(p, false); });
    });
    document.querySelector(".sc-tabs").addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); setPlatform(state.platform === "spotify" ? "youtube" : "spotify", true); }
    });

    var status = document.getElementById("sc-status");
    document.getElementById("sc-reset").addEventListener("click", function () {
      state.answers = { spotify: {}, youtube: {} };
      save();
      renderQuestions("spotify");
      renderQuestions("youtube");
      renderResults();
      status.textContent = "Answers cleared.";
    });
    document.getElementById("sc-copy").addEventListener("click", function () {
      copyText(summaryText()).then(function () { status.textContent = "Fix summary copied."; }, function () { status.textContent = "Couldn't copy. Please try again."; });
    });

    var input = document.getElementById("pl-input");
    var exNote = document.getElementById("pl-example-note");
    var exampleKind = null;
    try {
      var savedPl = JSON.parse(localStorage.getItem(PL_KEY) || "null");
      if (savedPl && typeof savedPl.text === "string") { input.value = savedPl.text; exampleKind = savedPl.example || null; }
    } catch (e) {}
    function savePl() { try { localStorage.setItem(PL_KEY, JSON.stringify({ text: input.value, example: exampleKind })); } catch (e) {} }
    function showExampleNote() {
      if (exampleKind) { exNote.hidden = false; exNote.textContent = exampleKind === "good" ? "Example only: a sample of a well-spaced WHO playlist, not a real saved playlist." : "Example only: a sample of a badly looped playlist, to show what gets flagged."; }
      else exNote.hidden = true;
    }
    function useExample(kind) {
      exampleKind = kind;
      input.value = EXAMPLES[kind].join("\n");
      savePl(); showExampleNote(); renderPlaylist(input.value);
    }
    document.getElementById("pl-good").addEventListener("click", function () { useExample("good"); });
    document.getElementById("pl-bad").addEventListener("click", function () { useExample("bad"); });
    document.getElementById("pl-clear").addEventListener("click", function () { exampleKind = null; input.value = ""; savePl(); showExampleNote(); renderPlaylist(""); input.focus(); });
    input.addEventListener("input", function () { exampleKind = null; savePl(); showExampleNote(); renderPlaylist(input.value); });
    showExampleNote();
    renderPlaylist(input.value);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.JimericaStreamCheck = { analyzePlaylist: analyzePlaylist, cleanLine: cleanLine };
})();
