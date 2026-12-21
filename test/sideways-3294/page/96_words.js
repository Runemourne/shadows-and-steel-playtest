/* Sprint 15, package 4, the words pass, first part (ui-frontend, number 96; marks docs/plans/sprint15/marks_package_4.md). It takes the
   place of page/10_enemy.js (Sprint 7), which put "The enemy" for "The bot" in a mission only: the same mechanism now serves every kind
   of game. The seat's name inside the game is not changed (the page tests it, the lessons are keyed on it, and the engine is the
   simulator's too): only the text shown, and every aria-label, are changed, as the player reads them.

   The opponent's name, by where the player is (the lead's ruling, 4 Dec 2026; docs/plans/sprint15/term_list.md, row 1):
     a mission of the campaign (window.S7Mission, or the operation's screens)  Red Cell
     Basic Training (info.tutorial) and an AIT drill (info.mode "AIT"), and the Training screen  the OPFOR
     a game from PLAY against the game (and its set-up, and the two-player screens' play-on choice)  the AI Opponent
     a game between two people (window.S86Two.on(), the other seat not handed to the game)  the enemy (row 2: a person)
     anywhere else: the Main Menu, the Library, the Field Manual, Settings, the notices  the Automa
   The words are docs/plans/sprint15/words/opponent_words.json, put in by patches_96_words.py as window.S96_WORDS.
   Never touched: a card's text in the reader (#zBody, #zGlos) and the Field Manual's pages (.fmb): printed rules text. */
window.S96_WORDS = {"_about": "Sprint 15, package 4, the words pass, first part (ui-frontend, number 96; marks docs/plans/sprint15/marks_package_4.md). The opponent's four names (the lead's ruling, 4 Dec 2026, docs/plans/sprint15/term_list.md, row 1) and the first hour's lines this lane rewrote (docs/plans/sprint15/words_inventory.md, section 4). patches_96_words.py puts the whole file into the staged page/96_words.js as window.S96_WORDS; page/96_words.js shows them. Keys starting with _ are notes, not screen words.", "_gloss": "The first time a player meets OPFOR or Red Cell in a sentence of the question panel (#prompt), on this device: the plain words beside the name, once.", "_kinds": "automa: outside a game (Main Menu, Library, Field Manual, Settings, notices); train: Basic Training and the AIT; skirmish: a game from PLAY against the game, and its set-up; mission: a mission of the campaign; two: a game between two people (the other side is a person: row 2's word).", "_lines": "The twenty lines' rewrites (inventory section 4, by number). {the}/{The} is the opponent's name for the kind of game; {n}, {hf}, {round} are the game's numbers.", "_short": "The top bar's side label when the long one does not fit the bar (term list: \"AI\" where the bar cannot hold AI OPPONENT at 390 wide).", "gloss": {"mission": "Red Cell (the enemy force, run by the game)", "train": "the OPFOR (the opposing force, run by the game)"}, "lines": {"action": "Operations: act, or PASS.", "basic": "Basic Training: a 15-minute guided battle.", "centre_other": "the other side holds the center", "centre_them": "{The} loses {n} Homefront: you hold the center (now {hf}).", "centre_you": "You lose {n} Homefront: {the} holds the center (now {hf}).", "deploy": "Deploy or upgrade.", "hint_note": "A suggestion only. Your plan comes first.", "maneuver": "Maneuver: advance, hold or fall back. Both markers in one Zone: the forces are in Contact.", "react": "React?", "watch": "Watch a match", "weighed": "How it ended, round {round}", "welcome_tiny": "Thanks for testing. New? Start with **TRAINING**: a 15-minute guided battle. Keep this page's address to yourself."}, "names": {"automa": {"THE": "THE AUTOMA", "The": "The Automa", "bare": "Automa", "label": "AUTOMA", "the": "the Automa"}, "mission": {"THE": "RED CELL", "The": "Red Cell", "bare": "Red Cell", "label": "RED CELL", "the": "Red Cell"}, "skirmish": {"THE": "THE AI OPPONENT", "The": "The AI Opponent", "bare": "AI Opponent", "label": "AI OPPONENT", "the": "the AI Opponent"}, "train": {"THE": "THE OPFOR", "The": "The OPFOR", "bare": "OPFOR", "label": "OPFOR", "the": "the OPFOR"}, "two": {"THE": "THE ENEMY", "The": "The enemy", "bare": "Enemy", "label": "ENEMY", "the": "the enemy"}}, "short": {"skirmish": "AI"}};
(function () {
  var W = window.S96_WORDS; if (!W || !W.names) return;
  var NM = W.names, L = W.lines || {}, GL = W.gloss || {};
  var KEEP = "#zBody, #zGlos, .fmb";
  function $(id) { return document.getElementById(id); }
  function G() { return (window.SS && window.SS.G) || {}; }
  // a game between two people. At its end page/86_two.js leaves the table (S86Two.on() turns false) before the Debrief is drawn, so the
  // answer is held from the last time the table was on (package 4b, the Studio Lead's fault of 2:57 PM: the Debrief read "AI OPPONENT"
  // for a friend); it lets go when a game is under way that is not on a two-person table, or when the host played on against the game
  var TWO = false;
  function two() { var S = window.S86Two;
    try { if (S && S.on && S.on()) { TWO = !(S.facts && S.facts().bot); return TWO; } } catch (e) { return false; }
    var g = G(); if (TWO && g.info && !g.over) TWO = false;
    return TWO; }
  function gameKind() { var g = G(), i = g.info;
    if (two()) return "two";
    if (window.S7Mission) return "mission";
    if (i && (i.mode === "AIT" || i.tutorial)) return "train";
    if (i) return "skirmish";
    return "automa"; }
  // the kind of game a piece of the screen speaks for
  function kind(el) {
    if (el && el.closest) {
      if (el.closest("#cPlay")) return "skirmish";                 // Basic Training's end: "Play the bot" leads to a Skirmish
      if (el.closest('[id^="s86"], [class^="s86"]:not(body)')) return "skirmish";   // the OPPONENT choice and the host's play-on choice
      if (el.closest('[data-s7="skirmish"]')) return "skirmish";        // the PLAY screen's Skirmish tile (package 4c, Y-1)
      var ops = el.closest("#s7ops"); if (ops) return ops.querySelector('[class^="s83"], [data-s83]') ? "train" : "mission";
    }
    var cv = $("cover"); if (cv && cv.style.display !== "none") { var sc = cv.dataset.screen || "menu"; return sc === "play" ? "skirmish" : sc === "train" ? "train" : "automa"; }
    return gameKind(); }
  function fill(t, o) { return String(t).replace(/\{(\w+)\}/g, function (x, k) { return o[k] != null ? o[k] : x; }); }

  // the first hour's lines (inventory section 4) that are the engine's or Basic Training's, rewritten where the page shows them
  function lines(v, n, k) {
    if (L.deploy) v = v.replace(/\bCommand, round \d+: deploy or upgrade\./g, L.deploy);                          // line 8
    if (L.action) v = v.replace(/\bOperations, round \d+: choose an action\./g, L.action);                       // line 10
    if (L.react) v = v.replace(/ Do you react\?/g, " " + L.react);                                                  // line 11
    if (L.centre_them) v = v.replace(/\bThe bot loses (\d+) Homefront \(the enemy holds the centre\) \(now (-?\d+)\)\./g,   // line 14, W-7
      function (x, a, b) { return fill(L.centre_them, { The: n.The, n: a, hf: b }); });
    if (L.centre_you) v = v.replace(/\bYou lose (\d+) Homefront \(the enemy holds the centre\) \(now (-?\d+)\)\./g,           // the player's own loss
      function (x, a, b) { return fill(L.centre_you, { the: n.the, n: a, hf: b }); });
    if (L.centre_other) v = v.replace(/\bthe enemy holds the centre\b/g, L.centre_other);                          // the same reason anywhere else
    v = v.replace(/\(You (-?\d+), The bot (-?\d+)\)/g, "(You $1, " + n.the + " $2)");                               // line 13
    v = v.replace(/\bPlay the bot next: tap PLAY, then choose any two forces\. Stuck\? The \? button shows what the bot would do\./g,   // line 18: it leads to a Skirmish
      "Play " + NM.skirmish.the + " next: tap PLAY, then choose any two forces. Stuck? The ? button shows what " + NM.skirmish.the + " would do.");
    return v; }
  // X-2 (package 4b): a capital only where a sentence or a label begins. The engine writes the seat's name "The bot" and the player's
  // "Your" with capitals wherever they fall ("attacks The bot's SHIELDWALL", "only Your Force Marker"): in the middle of a sentence
  // they are written "the OPFOR", "the AI Opponent", "the Automa", "your", "you". "Red Cell" is a name and keeps its capitals.
  function starts(pre) { return /(^|[.!?·—\n])[^\w,;:]*$/.test(pre); }         // nothing but marks since the last sentence's end
  function afterWord(pre) { return /[a-z][\w'’]*,?\s+$/.test(pre); }                 // a lower-case word just before
  function names(v, n, pre) { pre = pre || "";
    var cap = function (re, mid, top) { return function (x) { return x.replace(re, function (m) { var off = arguments[arguments.length - 2], s = arguments[arguments.length - 1];
      return starts(pre + s.slice(0, off)) ? top : mid; }); }; };
    v = v.replace(/\bTHE BOT'S\b/g, n.THE + "'S").replace(/\bthe bot's\b/g, n.the + "'s").replace(/\bTHE BOT\b/g, n.THE).replace(/\bthe bot\b/g, n.the);
    v = cap(/\bThe bot's\b/g, n.the + "'s", n.The + "'s")(v); v = cap(/\bThe bot\b/g, n.the, n.The)(v);
    v = v.replace(/\bBOTS?\b/g, n.label).replace(/\bBots?\b/g, n.bare).replace(/\bbots?\b/g, n.bare);
    Object.keys(NM).forEach(function (kk) { var m = NM[kk]; if (m.The !== m.the) v = cap(new RegExp("\\b" + m.The.replace(/ /g, "\\s") + "\\b", "g"), m.the, m.The)(v); });
    return v.replace(/\b(You|Your)\b/g, function (m, w, off, s) { return afterWord(pre + s.slice(0, off)) ? w.toLowerCase() : w; }); }
  function centre(v) { return v.replace(/\bcentre\b/g, "center").replace(/\bCentre\b/g, "Center").replace(/\bCENTRE\b/g, "CENTER").replace(/\bcentred\b/g, "centered"); }
  function rewrite(v, k, pre) { var n = NM[k] || NM.automa; return centre(names(lines(v, n, k), n, pre)); }
  // the text just before a text node in the same line (a card's name in bold splits a sentence into several nodes)
  function before(node) { var s = "", p = node.previousSibling, up = node.parentNode;
    if (!p && up && /^(B|I|EM|STRONG|SPAN|A)$/.test(up.nodeName)) p = up.previousSibling;
    while (p && s.length < 80) { s = (p.textContent || "") + s; p = p.previousSibling; } return s; }

  // X-1 (package 4b, mending W-3): the plain words beside OPFOR and Red Cell, once on this device: in the first sentence in view that
  // names it, wherever it is drawn (the question panel, the step line, the banner, the event line). Package 4 glossed the first
  // line written in the question panel, which was the passing "The bot: discarded 0; drew 5." shown for a moment while the OPFOR
  // played, marked the device and never showed it again. Now: a sentence only (the name at its start followed by a verb, or within
  // it; not "Name:" nor the step label's "· Name" nor "Name's"), only when it is in view, looked for again every 500 ms so a line
  // written while hidden is glossed when it comes into view; the same sentence keeps the words while it stays on screen in that game.
  var BOXES = ["prompt", "phase", "banner", "feed"], DONE = {};
  function seen(k) { try { return !!localStorage.getItem("ss.gloss96." + k); } catch (e) { return !!DONE[k]; } }
  function mark(k) { try { localStorage.setItem("ss.gloss96." + k, "1"); } catch (e) { } }
  function inView(el) { if (el.checkVisibility ? !el.checkVisibility({ checkVisibilityCSS: true }) : !el.offsetParent) return false;
    var b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.bottom > 0 && b.right > 0 && b.top < innerHeight && b.left < innerWidth; }
  function rx(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function glossNode(node, k) {
    var g = GL[k], n = NM[k], v = node.nodeValue, el = node.parentNode, d = DONE[k];
    if (!g || !n || !v || v.indexOf(g.slice(n.the.length)) >= 0) return;
    if (!d && seen(k)) return;
    var m = new RegExp("(" + rx(n.the) + (n.The !== n.the ? "|" + rx(n.The) : "") + ")(?=\\s+[a-z]|[.,;!?](\\s|$))").exec(v); if (!m || !el || !inView(el)) return;
    var sent = v.slice(m.index).match(/^[^.!?]*[.!?]?/)[0];   // the sentence from the name on: its key
    if (d && (d.sent !== sent || Date.now() - d.t > 60000)) return;   // once glossed, only that sentence (in the panel and the event line) while it stays up
    var gg = m[1] === n.the ? g : g.charAt(0).toUpperCase() + g.slice(1);
    if (!d) { DONE[k] = d = { sent: sent }; mark(k); } d.t = Date.now();
    node.nodeValue = v.slice(0, m.index) + gg + v.slice(m.index + m[1].length); }
  function glossScan() { var k = gameKind(); if (!GL[k] || (!DONE[k] && seen(k))) return;
    BOXES.forEach(function (id) { var b = $(id); if (!b) return; var tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), t, list = [];
      while ((t = tw.nextNode())) list.push(t); list.forEach(function (x) { if (!x.parentNode.closest(KEEP)) glossNode(x, k); }); }); }

  // the top bar's side label (span.who "Bot", shown in capitals): the long name where the bar holds it, else the short one
  function fitWho(node, k) { var s = node.parentNode; if (!s || !s.classList || !s.classList.contains("who")) return;
    var bar = s.closest("#foe") || s.parentNode, sh = (W.short || {})[k]; if (!bar || !sh) return;
    requestAnimationFrame(function () { if (bar.scrollWidth > bar.clientWidth + 1 && node.nodeValue !== sh) { node.nodeValue = sh; s.dataset.s96short = "1"; } }); }

  function fix(node) {
    if (node.nodeType === 3) { var v = node.nodeValue, el = node.parentNode; if (!v || !el || (el.closest && el.closest(KEEP))) return;
      if (/^ENEMY\b/.test(v) && el.classList && el.classList.contains("foe") && el.id !== "foe") {   // the Debrief's Homefront line (menus_words.json debrief.labels.bot)
        var kk = kind(el); if (kk !== "two") { var lb = (NM[kk] || NM.automa).label; node.nodeValue = v.replace(/^ENEMY\b/, lb); } return; }
      if (!/bot|centre|Command, round|Operations, round|Do you react|enemy holds/i.test(v) && !/(^|[a-z,] )(Your?|The (OPFOR|AI Opponent|Automa|enemy))\b/.test(v)) return;
      var k = kind(el), w = rewrite(v, k, before(node));
      if (w !== v) { node.nodeValue = w; if (/^\s*bot\s*$/i.test(v)) fitWho(node, k); }
      return; }
    if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(node.nodeName)) return;
    if (node.closest && node.closest(KEEP)) return;
    var tw = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null), list = [], t; while ((t = tw.nextNode())) list.push(t); list.forEach(fix);
    var els = [node].concat(Array.prototype.slice.call(node.querySelectorAll ? node.querySelectorAll("[aria-label]") : []));
    els.forEach(function (e) { if (!e.hasAttribute || !e.hasAttribute("aria-label")) return; var a = e.getAttribute("aria-label"); if (!/bot|centre/i.test(a)) return;
      var b = rewrite(a, kind(e)); if (a !== b) e.setAttribute("aria-label", b); }); }
  function start() {
    if (!window.MutationObserver || !document.body) return;
    // Y-8 (package 4c): the Welcome strip's short line wrapped under GOT IT (the button sits above the text at the strip's top right;
    // the float that keeps the text clear of it was 92 by 40, the button is about 108 by 56): the float is made as large as the button
    var st = document.createElement("style"); st.id = "s96style";
    st.textContent = "#wNote.tiny .wtx .wsp{width:114px;height:58px}"; document.head.appendChild(st);
    new MutationObserver(function (ms) { ms.forEach(function (m) {
      if (m.type === "characterData") fix(m.target);
      else if (m.type === "attributes") fix(m.target);
      else Array.prototype.forEach.call(m.addedNodes, fix); }); glossScan(); })
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-label"] });
    fix(document.body);
    var was = ""; setInterval(function () { var now = gameKind(); if (now !== was) { was = now; fix(document.body); } glossScan(); }, 500);   // the moment a kind of game starts, what is already on screen; a line come into view
  }
  // Y-7 (package 4c): the opponent's name at the end of a Homefront chart's line (a canvas): the kind of game's short name; a friend's
  // own in a game between two people. What was drawn is left on the canvas (data-s96names, "you|opponent") for a proof to read.
  function chartName(nm, cv) { var k = gameKind(), out = k === "two" ? nm[1] : (NM[k] || NM.automa).bare;
    try { if (cv && cv.dataset) cv.dataset.s96names = nm[0] + "|" + out; } catch (e) { } return out; }
  window.S96Words = { kind: kind, gameKind: gameKind, rewrite: rewrite, chartName: chartName, words: W };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
