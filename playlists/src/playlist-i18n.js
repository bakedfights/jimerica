/* JIMERICA Playlist Studio — English / 한국어 / Español / Português language option (Dec 27, 2026 KST).
 * Translates the rendered page (text nodes + labels) so the app code keeps working in English.
 * Language: the shared jimerica.wiki key "jimerica-lang" (ko -> Korean, es -> Spanish, pt -> Portuguese, anything else -> English).
 * Song titles, album names, artist names and playlist names are never translated. */
(function () {
  "use strict";
  var SITE_KEY = "jimerica-lang";
  function compile(data) {
    data = data || { exact: {}, patterns: [] };
    return {
      exact: data.exact || {},
      patterns: (data.patterns || []).map(function (p) {
        try { return [new RegExp(p[0]), p[1]]; } catch (e) { return null; }
      }).filter(Boolean)
    };
  }
  var DICTS = { ko: compile(window.JIMERICA_PLAYLIST_KO), es: compile(window.JIMERICA_PLAYLIST_ES), pt: compile(window.JIMERICA_PLAYLIST_PT) };
  var EXACT = DICTS.ko.exact;
  var PATTERNS = DICTS.ko.patterns;

  function normalizeLang(v) { return v === "ko" || v === "es" || v === "pt" ? v : "en"; }
  var lang = "en";
  try { lang = normalizeLang(localStorage.getItem(SITE_KEY)); } catch (e) {}
  if (DICTS[lang]) { EXACT = DICTS[lang].exact; PATTERNS = DICTS[lang].patterns; }

  var EN_TITLE = "Playlists | JIMERICA";
  var KO_TITLE = "플레이리스트 | JIMERICA";
  var ES_TITLE = "Listas de reproducción | JIMERICA";
  var PT_TITLE = "Playlists | JIMERICA";
  var PT_DESC = "JIMERICA Playlist Studio: crie, organize e faça backup de playlists do Spotify, monte playlists de Track Focus ou exporte listas de músicas offline.";
  var ES_DESC = "JIMERICA Playlist Studio: crea, organiza y respalda playlists de Spotify, arma playlists de Track Focus o exporta listas de canciones sin conexión.";
  var EN_DESC = null;

  // Elements whose text is a song, album, artist, playlist or user-entered name.
  var SKIP_SELECTOR = [
    ".pl-name", ".milestone-title", ".no-tr", ".lang-switch",
    "script", "style", "noscript", "code", "kbd.no-tr"
  ].join(",");
  var PLAYLIST_SELECTS = "#creator-import-select,#creator-save-target,#org-playlist-select,#compare-a,#compare-b,#focus-existing-select,#merge-playlist-checkboxes,#library-bulk-category";
  var ATTRS = ["placeholder", "title", "aria-label", "alt", "aria-description", "aria-valuetext"];

  var textOrig = new WeakMap();   // text node -> English
  var textLast = new WeakMap();   // text node -> last value we wrote
  var attrOrig = new WeakMap();   // element -> { attr: English }
  var attrLast = new WeakMap();   // element -> { attr: last written }
  var applying = false;


  var MONTHS = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12, Jan: 1, Feb: 2, Mar: 3, Apr: 4, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Sept: 9, Oct: 10, Nov: 11, Dec: 12 };

  var LABELS_KO = [["BTS Jimin Solos", "BTS 지민 솔로"], ["Jimin Solo Essentials", "지민 솔로 대표곡"], ["WHO Focus Rotation", "WHO 포커스 로테이션"], ["MUSE Album Mix", "MUSE 앨범 믹스"], ["Calm / Overnight", "잔잔한 / 밤새 듣기"], ["OSTs & Collabs", "OST & 콜라보"], ["Songs with featured artists", "피처링이 있는 곡"], ["All remixes", "모든 리믹스"], ["Angel songs", "Angel 곡"], ["Like Crazy songs", "Like Crazy 곡"], ["WHO songs", "WHO 곡"], ["Instrumentals", "연주곡"], ["All Jimin songs", "지민의 모든 노래"], ["Jimin main songs", "지민의 메인 곡"], ["WHO remixes", "WHO 리믹스"], ["Daily Rotation", "매일 로테이션"], ["Streaming Focus", "스밍 포커스"], ["Mood & Chill", "무드 & 휴식"], ["Archives", "아카이브"]];
  var LABELS_ES = [["BTS Jimin Solos", "Solos de Jimin de BTS"], ["Jimin Solo Essentials", "Esenciales de Jimin en solitario"], ["WHO Focus Rotation", "Rotación Focus de WHO"], ["MUSE Album Mix", "Mix del álbum MUSE"], ["Calm / Overnight", "Tranquila / Para toda la noche"], ["OSTs & Collabs", "Bandas sonoras y colaboraciones"], ["Songs with featured artists", "Canciones con artistas invitados"], ["All remixes", "Todos los remixes"], ["Angel songs", "Canciones de Angel"], ["Like Crazy songs", "Canciones de Like Crazy"], ["WHO songs", "Canciones de WHO"], ["Instrumentals", "Instrumentales"], ["All Jimin songs", "Todas las canciones de Jimin"], ["Jimin main songs", "Canciones principales de Jimin"], ["WHO remixes", "Remixes de WHO"], ["Daily Rotation", "Rotación diaria"], ["Streaming Focus", "Enfoque en streaming"], ["Mood & Chill", "Ambiente y relax"], ["Archives", "Archivos"]];
  var LABELS_PT = [["BTS Jimin Solos", "Solos do Jimin do BTS"], ["Jimin Solo Essentials", "Essenciais do Jimin solo"], ["WHO Focus Rotation", "Rotação Focus de WHO"], ["MUSE Album Mix", "Mix do álbum MUSE"], ["Calm / Overnight", "Calma / Para a noite toda"], ["OSTs & Collabs", "Trilhas sonoras e colaborações"], ["Songs with featured artists", "Músicas com artistas convidados"], ["All remixes", "Todos os remixes"], ["Angel songs", "Músicas de Angel"], ["Like Crazy songs", "Músicas de Like Crazy"], ["WHO songs", "Músicas de WHO"], ["Instrumentals", "Instrumentais"], ["All Jimin songs", "Todas as músicas do Jimin"], ["Jimin main songs", "Músicas principais do Jimin"], ["WHO remixes", "Remixes de WHO"], ["Daily Rotation", "Rotação diária"], ["Streaming Focus", "Foco em streaming"], ["Mood & Chill", "Clima e relax"], ["Archives", "Arquivos"]];
  function isWordChar(ch) { return !!ch && /[A-Za-z0-9]/.test(ch); }
  function labelize(t) {
    var LABELS = lang === "es" ? LABELS_ES : lang === "pt" ? LABELS_PT : LABELS_KO;
    for (var i = 0; i < LABELS.length; i++) {
      var en = LABELS[i][0];
      var idx = t.indexOf(en);
      if (idx === -1) continue;
      var out = "";
      var pos = 0;
      while (idx !== -1) {
        var before = idx > 0 ? t.charAt(idx - 1) : "";
        var after = t.charAt(idx + en.length);
        out += t.slice(pos, idx);
        if (!isWordChar(before) && !isWordChar(after)) out += LABELS[i][1];
        else out += en;
        pos = idx + en.length;
        idx = t.indexOf(en, pos);
      }
      t = out + t.slice(pos);
    }
    return t;
  }
  function hasBatchim(ch) {
    var c = ch.charCodeAt(0);
    if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 !== 0;
    if (/[0-9]/.test(ch)) return "0136780".indexOf(ch) !== -1 && ch !== "0" ? true : "013678".indexOf(ch) !== -1;
    if (/[lmnLMN]/.test(ch)) return true;
    return false;
  }
  function particles(t) {
    return t.replace(/(["”’)A-Za-z0-9])(을|를|은|는|이|가|과|와)(?=\s|$|[,.])/g, function (all, prev, part) {
      var b = hasBatchim(prev);
      if (part === "을" || part === "를") return prev + (b ? "을" : "를");
      if (part === "은" || part === "는") return prev + (b ? "은" : "는");
      if (part === "이" || part === "가") return prev + (b ? "이" : "가");
      return prev + (b ? "과" : "와");
    });
  }

  var ES_MONTHS = ["", "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function esSingular(t) {
    // "1 canciones" -> "1 canción", and the verb that goes with it.
    t = t.replace(/\b1 (canciones|copias|versiones|partes|vueltas|horas|líneas|publicaciones|pares)\b/g, function (all, w) {
      return "1 " + { canciones: "canción", copias: "copia", versiones: "versión", partes: "parte", vueltas: "vuelta", horas: "hora", líneas: "línea", publicaciones: "publicación", pares: "par" }[w];
    });
    t = t.replace(/\b1 días\b/g, "1 día");
    t = t.replace(/\b1 (canción|copia|par)([^.]*?)\b(están|quedaron|se pueden|coincidieron|se saltarán)\b/g, function (all, noun, mid, verb) {
      return "1 " + noun + mid + { "están": "está", "quedaron": "quedó", "se pueden": "se puede", "coincidieron": "coincidió", "se saltarán": "se saltará" }[verb];
    });
    t = t.replace(/\b1 canciones? escritas\b/g, "1 canción escrita");
    t = t.replace(/\b1 copia repetidas\b/g, "1 copia repetida");
    t = t.replace(/\b1 de (\d+) líneas coincidieron\b/g, "1 de $1 líneas coincidió");
    t = t.replace(/, 1 no se encontraron\b/g, ", 1 no se encontró");
    return t;
  }
  function polishEs(t) {
    t = t.replace(/(\d+)\s*hrs?\b/g, "$1 h").replace(/(\d+)\s*hours?\b/gi, "$1 h")
      .replace(/(\d+)\s*min\b/g, "$1 min").replace(/(\d+)\s*minutes?\b/gi, "$1 min")
      .replace(/(\d+)\s*sec\b/g, "$1 s").replace(/(\d+)\s*seconds?\b/gi, "$1 s")
      .replace(/(\d+(?:\.\d+)?)\s*loops?\b/g, function (a, n) { return n + (n === "1" ? " vuelta" : " vueltas"); });
    t = t.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?\b/g, function (all, mo, d, y) {
      return d + " " + ES_MONTHS[MONTHS[mo]] + (y ? " " + y : "");
    });
    t = t.replace(/(\d+(?:\.\d+)?) billion\b/g, "$1 mil millones").replace(/(\d+(?:\.\d+)?) million\b/g, "$1 millones");
    t = labelize(t);
    t = esSingular(t);
    return t;
  }
  var PT_MONTHS = ["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function ptSingular(t) {
    // "1 músicas" -> "1 música", and the verb that goes with it.
    t = t.replace(/\b1 (músicas|cópias|versões|partes|voltas|horas|linhas|pares)\b/g, function (all, w) {
      return "1 " + { músicas: "música", cópias: "cópia", versões: "versão", partes: "parte", voltas: "volta", horas: "hora", linhas: "linha", pares: "par" }[w];
    });
    t = t.replace(/\b1 dias\b/g, "1 dia");
    t = t.replace(/\b1 (música|cópia|par)([^.]*?)\b(estão|ficaram|podem|foram encontradas|serão puladas|adicionadas|tiradas|enviadas|salvas|restauradas|confirmadas|copiadas|repetidas|marcadas)\b/g, function (all, noun, mid, verb) {
      return "1 " + noun + mid + { "estão": "está", "ficaram": "ficou", "podem": "pode", "foram encontradas": "foi encontrada", "serão puladas": "será pulada", "adicionadas": "adicionada", "tiradas": "tirada", "enviadas": "enviada", "salvas": "salva", "restauradas": "restaurada", "confirmadas": "confirmada", "copiadas": "copiada", "repetidas": "repetida", "marcadas": "marcada" }[verb];
    });
    t = t.replace(/\b1 músicas? digitadas\b/g, "1 música digitada");
    t = t.replace(/\b1 cópia repetidas\b/g, "1 cópia repetida");
    t = t.replace(/\b1 de (\d+) linhas encontradas\b/g, "1 de $1 linhas encontrada");
    t = t.replace(/, 1 não encontradas\b/g, ", 1 não encontrada");
    return t;
  }
  function polishPt(t) {
    t = t.replace(/(\d+)\s*hrs?\b/g, "$1 h").replace(/(\d+)\s*hours?\b/gi, "$1 h")
      .replace(/(\d+)\s*min\b/g, "$1 min").replace(/(\d+)\s*minutes?\b/gi, "$1 min")
      .replace(/(\d+)\s*sec\b/g, "$1 s").replace(/(\d+)\s*seconds?\b/gi, "$1 s")
      .replace(/(\d+(?:\.\d+)?)\s*loops?\b/g, function (a, n) { return n + (n === "1" ? " volta" : " voltas"); });
    t = t.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?\b/g, function (all, mo, d, y) {
      return d + " " + PT_MONTHS[MONTHS[mo]] + (y ? " " + y : "");
    });
    t = t.replace(/(\d+(?:\.\d+)?) billion\b/g, "$1 bilhões").replace(/(\d+(?:\.\d+)?) million\b/g, "$1 milhões");
    t = t.replace(/(\d)\.(\d+)(?= (?:bilhões|milhões|voltas?))/g, "$1,$2");
    t = t.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, function (all, mo, d, y) {
      return PT_MONTHS[+mo] ? d + " " + PT_MONTHS[+mo] + " " + y : all;
    });
    t = labelize(t);
    t = ptSingular(t);
    return t;
  }
  function polish(t) {
    if (lang === "es") return polishEs(t);
    if (lang === "pt") return polishPt(t);
    t = t.replace(/(\d+)\s*hr\b/g, "$1시간").replace(/(\d+)\s*min\b/g, "$1분").replace(/(\d+)\s*sec\b/g, "$1초")
      .replace(/(\d+)\s*hours?\b/g, "$1시간").replace(/(\d+)\s*minutes?\b/g, "$1분").replace(/(\d+)\s*seconds?\b/g, "$1초")
      .replace(/(\d+(?:\.\d+)?)\s*(loops?)\b/g, "$1바퀴").replace(/(\d+)\s*full loops?\b/g, "$1바퀴 전체");
    t = t.replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec) (\d{1,2})(?:, (\d{4}))?\b/g, function (all, mo, d, y) {
      return (y ? y + "년 " : "") + MONTHS[mo] + "월 " + d + "일";
    });
    t = t.replace(/(\d+(?:\.\d+)?) billion\b/g, function (a, n) { return trimNum(+n * 10) + "억"; });
    t = t.replace(/(\d+(?:\.\d+)?) million\b/g, function (a, n) { var v = +n; return v >= 100 ? trimNum(v / 100) + "억" : trimNum(v * 100) + "만"; });
    t = labelize(t);
    t = particles(t);
    return t;
  }
  function trimNum(n) { return String(Math.round(n * 100) / 100); }

  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }

  function applyTemplate(tpl, m) {
    return tpl.replace(/@\{\?(\d+)(?:=([^|]*))?\|([^}]*)\}|\$(\d+)/g, function (all, cond, eq, body, idx) {
      if (cond) {
        var v = m[+cond];
        if (v === undefined || v === "") return "";
        if (eq !== undefined && v !== eq) return "";
        return body.replace(/\$(\d+)/g, function (a, i) { return m[+i] === undefined ? "" : m[+i]; });
      }
      return m[+idx] === undefined ? "" : m[+idx];
    });
  }

  function translateCore(s) {
    if (Object.prototype.hasOwnProperty.call(EXACT, s)) return EXACT[s];
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = PATTERNS[i][0].exec(s);
      if (m) return applyTemplate(PATTERNS[i][1], m);
    }
    return null;
  }


  var CONTEXT = [
    ["#modal-confirm-body", {
      "Remove": "삭제:",
      "unavailable track from this playlist? You can download a JSON backup first.": "개 재생 불가 곡을 이 플레이리스트에서 뺄까요? 먼저 JSON 백업을 내려받을 수 있어요.", "__x1": "개 재생 불가 곡을 이 플레이리스트에서 뺄까요? 먼저 JSON 백업을 내려받을 수 있어요.",
      "unavailable tracks from this playlist? You can download a JSON backup first.": "개 재생 불가 곡을 이 플레이리스트에서 뺄까요? 먼저 JSON 백업을 내려받을 수 있어요.",
      "selected duplicate copy? Unchecked copies will be kept intact.": "개 선택한 중복 사본을 뺄까요? 체크하지 않은 사본은 그대로 남아요.",
      "selected duplicate copies? Unchecked copies will be kept intact.": "개 선택한 중복 사본을 뺄까요? 체크하지 않은 사본은 그대로 남아요.",
      "Delete": "삭제:",
      "Move": "옮기기:"
    }],
    ["#modal-import-body", {
      ". Import": "이 있어요. 가져올 곡:",
      "from": "가져온 곳:"
    }]
  ];
  var CONTEXT_ES = [
    ["#modal-confirm-body", {
      "Remove": "¿Quitar",
      "unavailable track from this playlist? You can download a JSON backup first.": "canción no disponible de esta playlist? Puedes descargar un respaldo JSON primero.",
      "unavailable tracks from this playlist? You can download a JSON backup first.": "canciones no disponibles de esta playlist? Puedes descargar un respaldo JSON primero.",
      "selected duplicate copy? Unchecked copies will be kept intact.": "copia repetida marcada? Las copias sin marcar se quedan como están.",
      "selected duplicate copies? Unchecked copies will be kept intact.": "copias repetidas marcadas? Las copias sin marcar se quedan como están.",
      "Delete": "¿Eliminar",
      "Move": "¿Mover"
    }],
    ["#modal-import-body", {
      ". Import": ". ¿Importar",
      "from": "de"
    }]
  ];
  var CONTEXT_PT = [
    ["#modal-confirm-body", {
      "Remove": "Tirar",
      "unavailable track from this playlist? You can download a JSON backup first.": "música indisponível desta playlist? Você pode baixar um backup JSON antes.",
      "unavailable tracks from this playlist? You can download a JSON backup first.": "músicas indisponíveis desta playlist? Você pode baixar um backup JSON antes.",
      "selected duplicate copy? Unchecked copies will be kept intact.": "cópia repetida marcada? As cópias desmarcadas continuam como estão.",
      "selected duplicate copies? Unchecked copies will be kept intact.": "cópias repetidas marcadas? As cópias desmarcadas continuam como estão.",
      "Delete": "Excluir",
      "Move": "Mover"
    }],
    ["#modal-import-body", {
      ". Import": ". Importar",
      "from": "de"
    }]
  ];
  function contextTranslatePt(el, raw) {
    var s = norm(raw);
    for (var i = 0; i < CONTEXT_PT.length; i++) {
      if (!el.closest(CONTEXT_PT[i][0])) continue;
      var map = CONTEXT_PT[i][1];
      if (Object.prototype.hasOwnProperty.call(map, s)) {
        var pre = /^\s*/.exec(raw)[0], post = /\s*$/.exec(raw)[0];
        return pre + map[s] + post;
      }
    }
    return null;
  }

  function contextTranslate(el, raw) {
    if (!el || !el.closest) return null;
    if (lang === "es") return contextTranslateEs(el, raw);
    if (lang === "pt") return contextTranslatePt(el, raw);
    var s = norm(raw);
    for (var i = 0; i < CONTEXT.length; i++) {
      if (!el.closest(CONTEXT[i][0])) continue;
      var map = CONTEXT[i][1];
      if (Object.prototype.hasOwnProperty.call(map, s)) {
        var pre = /^\s*/.exec(raw)[0], post = /\s*$/.exec(raw)[0];
        return pre + map[s] + post;
      }
      var m = /^(\(position #\d+\) from) (\d+) "(.+)" to "(.+)"\? It will be added to (.+) first and removed from (.+) only after Spotify confirms the addition\. Other copies of this song stay in place\.$/.exec(s);
      if (m) return null;
    }
    return null;
  }

  function contextTranslateEs(el, raw) {
    var s = norm(raw);
    for (var i = 0; i < CONTEXT_ES.length; i++) {
      if (!el.closest(CONTEXT_ES[i][0])) continue;
      var map = CONTEXT_ES[i][1];
      if (Object.prototype.hasOwnProperty.call(map, s)) {
        var pre = /^\s*/.exec(raw)[0], post = /\s*$/.exec(raw)[0];
        return pre + map[s] + post;
      }
    }
    return null;
  }

  function translate(raw) {
    var s = norm(raw);
    if (!s || !/[A-Za-z]/.test(s)) return null;
    var t = translateCore(s);
    if (t === null) {
      // Leading symbols such as "★ " before a label
      var lead = /^([★☆✕×+\-–—·]+\s*)(.+)$/.exec(s);
      if (lead) {
        var inner = translateCore(lead[2]);
        if (inner !== null) t = lead[1] + inner;
      }
    }
    if (t === null) return null;
    t = polish(t);
    var pre = /^\s*/.exec(raw)[0];
    var post = /\s*$/.exec(raw)[0];
    return pre + t + post;
  }

  function closestSkip(el) {
    if (!el || !el.closest) return false;
    if (el.closest(SKIP_SELECTOR)) return true;
    var opt = el.closest("option");
    if (opt) {
    }
    return false;
  }

  function isNameTitle(el, value) {
    // .track-title shows song or playlist names, except in the dashboard activity list and backups list.
    var tt = el.closest && el.closest(".track-title");
    if (!tt) return false;
    if (tt.closest("#dash-activity-list")) return false;
    if (tt.closest("#backups-list")) return el === tt; // backup name is the direct text; the badge beside it is UI
    return true;
  }

  function handleText(node) {
    var cur = node.nodeValue;
    if (lang !== "en") {
      var orig = textOrig.get(node);
      if (orig !== undefined && cur === textLast.get(node)) return; // already ours
      var parent = node.parentElement;
      if (!parent || closestSkip(parent)) return;
      if (parent.closest("textarea") && !parent.closest("#post-text-single, #post-text-main, #post-text-reply")) return;
      if (isNameTitle(parent, cur)) return;
      // .track-sub is "artist · album"; only translate known UI phrases there.
      var out = contextTranslate(parent, cur);
      if (out === null) out = translate(cur);
      if (parent.closest && parent.closest(".track-sub, .replace-name, .unavail-name") && out !== null) {
        // translate only the UI bits inside, handled by patterns; names never match exact keys
      }
      if (out === null || out === cur) { textOrig.delete(node); return; }
      textOrig.set(node, cur);
      textLast.set(node, out);
      node.nodeValue = out;
    } else {
      var o = textOrig.get(node);
      if (o !== undefined && cur === textLast.get(node)) node.nodeValue = o;
      textOrig.delete(node);
      textLast.delete(node);
    }
  }

  function handleAttr(el, attr) {
    if (!el.hasAttribute(attr)) return;
    var cur = el.getAttribute(attr);
    var origs = attrOrig.get(el) || {};
    var lasts = attrLast.get(el) || {};
    if (lang !== "en") {
      if (origs[attr] !== undefined && cur === lasts[attr]) return;
      if (closestSkip(el)) return;
      var out = translate(cur);
      if (out === null || out === cur) { delete origs[attr]; return; }
      origs[attr] = cur; lasts[attr] = out;
      attrOrig.set(el, origs); attrLast.set(el, lasts);
      el.setAttribute(attr, out);
    } else {
      if (origs[attr] !== undefined && cur === lasts[attr]) el.setAttribute(attr, origs[attr]);
      delete origs[attr]; delete lasts[attr];
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { handleText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      for (var a = 0; a < ATTRS.length; a++) handleAttr(root, ATTRS[a]);
    }
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) handleText(n);
      else for (var b = 0; b < ATTRS.length; b++) handleAttr(n, ATTRS[b]);
    }
  }

  function updateHead() {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
    document.title = lang === "ko" ? KO_TITLE : lang === "es" ? ES_TITLE : lang === "pt" ? PT_TITLE : EN_TITLE;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) {
      if (EN_DESC === null) EN_DESC = meta.getAttribute("content");
      meta.setAttribute("content", lang === "pt" ? PT_DESC : lang === "es" ? ES_DESC : lang === "ko" ? "JIMERICA Playlist Studio — Spotify 플레이리스트를 만들고, 정리하고, 백업하고, Track Focus 플레이리스트를 만들거나 트랙리스트를 오프라인으로 내보낼 수 있어요." : EN_DESC);
    }
    var group = document.getElementById("studio-lang-switch");
    if (group) {
      group.setAttribute("aria-label", lang === "ko" ? "언어" : lang === "es" || lang === "pt" ? "Idioma" : "Language");
      var btns = group.querySelectorAll("button[data-studio-lang]");
      for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-studio-lang") === lang ? "true" : "false");
    }
  }

  var observer = null;
  function startObserver() {
    if (observer) return;
    observer = new MutationObserver(function (records) {
      if (applying) return;
      applying = true;
      try {
        for (var i = 0; i < records.length; i++) {
          var r = records[i];
          if (r.type === "characterData") handleText(r.target);
          else if (r.type === "attributes") handleAttr(r.target, r.attributeName);
          else if (r.type === "childList") {
            for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
          }
        }
        if (lang !== "en") handleTextareas();
      } finally { applying = false; }
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }


  var areaOrig = new WeakMap();
  var areaLast = new WeakMap();
  function handleTextareas() {
    var areas = document.querySelectorAll("#post-text-single, #post-text-main, #post-text-reply");
    for (var i = 0; i < areas.length; i++) {
      var ta = areas[i];
      var cur = ta.value;
      if (lang !== "en") {
        if (areaOrig.has(ta) && cur === areaLast.get(ta)) continue;
        var lines = cur.split("\n");
        var changed = false;
        for (var j = 0; j < lines.length; j++) {
          var t = translate(lines[j]);
          if (t !== null && t !== lines[j]) { lines[j] = t; changed = true; }
        }
        if (!changed) { areaOrig.delete(ta); continue; }
        var out = lines.join("\n");
        areaOrig.set(ta, cur);
        areaLast.set(ta, out);
        ta.value = out;
      } else {
        if (areaOrig.has(ta) && cur === areaLast.get(ta)) ta.value = areaOrig.get(ta);
        areaOrig.delete(ta);
        areaLast.delete(ta);
      }
    }
  }

  function refreshAll() {
    applying = true;
    try { walk(document.documentElement); handleTextareas(); updateHead(); redrawCanvases(); }
    finally { applying = false; }
  }

  function redrawCanvases() {
    // Cover and share card previews are drawn with canvas text; redraw them in the new language if open.
    try {
      ["modal-cover", "modal-share-card"].forEach(function (id) {
        var m = document.getElementById(id);
        if (m && m.classList.contains("open")) m.dispatchEvent(new CustomEvent("studio-lang-change", { bubbles: true }));
      });
    } catch (e) {}
  }

  function setLang(next, save) {
    var target = normalizeLang(next);
    if (lang !== "en" && target !== lang) {
      // Put the English text back first so the next language translates from English.
      lang = "en";
      refreshAll();
    }
    lang = target;
    if (DICTS[lang]) { EXACT = DICTS[lang].exact; PATTERNS = DICTS[lang].patterns; }
    if (save) {
      try {
        localStorage.setItem(SITE_KEY, lang);
      } catch (e) {}
    }
    refreshAll();
  }

  // Canvas text (cover placeholder, share card labels)
  var proto = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (proto) {
    ["fillText", "strokeText"].forEach(function (fn) {
      var orig = proto[fn];
      proto[fn] = function (text) {
        if (lang !== "en" && typeof text === "string") {
          var t = translate(text);
          if (t !== null) arguments[0] = t;
        }
        return orig.apply(this, arguments);
      };
    });
  }

  function init() {
    var group = document.getElementById("studio-lang-switch");
    if (group) {
      group.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-studio-lang]");
        if (!b) return;
        setLang(b.getAttribute("data-studio-lang"), true);
      });
    }
    startObserver();
    refreshAll();
    document.addEventListener("click", function () { setTimeout(function () { applying = true; try { handleTextareas(); } finally { applying = false; } }, 0); }, true);
    setInterval(function () { if (lang !== "en") { applying = true; try { handleTextareas(); } finally { applying = false; } } }, 800);
  }

  window.addEventListener("storage", function (e) {
    if (e.key === SITE_KEY) setLang(e.newValue, false);
  });

  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.JimericaPlaylistLang = {
    get: function () { return lang; },
    set: function (l) { setLang(l, true); },
    translate: translate,
    missing: function () {
      // Debug helper: English-looking strings still showing in Korean mode.
      var out = [];
      var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var n;
      while (tw.nextNode()) {
        n = tw.currentNode;
        var p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE)$/.test(p.tagName)) continue;
        if (textOrig.has(n)) continue;
        var s = norm(n.nodeValue);
        if (/[A-Za-z]{2}/.test(s)) out.push(s);
      }
      return out;
    }
  };
})();
