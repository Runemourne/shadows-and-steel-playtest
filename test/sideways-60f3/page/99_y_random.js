// Sprint 16, package 17: Random as a choice of AI Opponent in a Skirmish (ui-frontend, number 99_y; marks
// docs/plans/sprint16/build_marks.md, Package 17, R-1 to R-8, and C-1, C-4, C-5, C-7, C-9).
// The lead (9 Dec 2026): "they can either choose from the ones listed or leave it at random and see who they face off against once the
// match begins."
//   1. The OPPONENT tab of a PLAYER VS AI match: one more choice at the head of battle.js's row .forces.bot, Random, the same kind of
//      button as the decks (class "force"), with a plain mark of its own where a deck has its emblem, its name and its line. The decks stay
//      the page's own buttons (data-bot, aria-pressed); while Random is chosen none of them is pressed (patches_99_y_random.py, forceTile).
//   2. The kept choice is apart from the deck: this file's own key, ss.y99.opp ("random" or "deck"). The page's SET.bot always holds a
//      real deck's name, so page/99_setup.js's fix() and every add-on that reads it work as before; while Random is chosen the words in its
//      place say "Random opponent" (the ready line, the Main Menu's line under PLAY, the page's own hidden line under START: the patches).
//      A device with nothing kept has Random; a device that kept a deck's name (page/99_setup.js's ss.s99.last) keeps that deck.
//   3. The draw: when START MATCH is pressed with Random chosen, one deck from the decks other than the player's own, each as likely as the
//      others (with one deck in the game, that deck), is put in SET.bot just before the page's own start sends it. Redeploy ("the same
//      matchup again") keeps the deck just played. Y99Random.seed(n) fixes the draw for a proof.
//   4. As the match begins, the line "Your opponent: {deck}" is shown once by the page's own banner (battle.js's banner(), the line the
//      table shows for "Round 1"), right after the round's banner, held a little longer, over no button, gone by itself.
// Every word is window.S99_WORDS.opponent (docs/plans/sprint15/words/setup_words.json); without it nothing changes.
(function () {
  "use strict";
  var KEY = "ss.y99.opp", LAST = "ss.s99.last";
  var $ = function (id) { return document.getElementById(id); };
  function words() { var W = window.S99_WORDS; return (W && W.opponent && typeof W.opponent.random === "string") ? W.opponent : null; }
  function w(k) { var o = words(); return o && typeof o[k] === "string" ? o[k] : ""; }
  function SET() { return window.SS && window.SS.set; }
  function data() { return window.SS && window.SS.G && window.SS.G.setupData; }
  function decks() { var d = data(); return ((d && d.concepts) || []).map(function (c) { return c.name; }); }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) { } }

  // ---- the kept choice (R-2) ----
  var RAND = (function () { var k = null, L = null;
    try { k = localStorage.getItem(KEY); } catch (e) { k = null; }
    if (k === "random") return true; if (k === "deck") return false;
    try { L = JSON.parse(localStorage.getItem(LAST) || "null"); } catch (e) { L = null; }
    var kept = !!(L && typeof L === "object" && typeof L.bot === "string" && L.bot);
    if (words()) store(kept ? "deck" : "random");
    return !kept; })();
  function on() { var S = SET(); return !!(words() && RAND && S && S.mode === "bot"); }
  // the words in the deck's place before the match (R-3); a watched match and every other way keep the deck's name
  function vs(bot, mode) { return words() && RAND && mode !== "watch" ? w("ready_random") : bot; }

  // ---- the draw (R-4) ----
  var RNG = null;
  function seed(n) { if (n == null) { RNG = null; return; } var a = (Number(n) >>> 0) || 1;
    RNG = function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function draw(you, names) { names = (names || decks()).slice(); if (!names.length) return "";
    var others = names.filter(function (n) { return n !== you; }); if (!others.length) return names[0];
    var r = RNG ? RNG() : Math.random(); return others[Math.min(others.length - 1, Math.floor(r * others.length))]; }
  var AT = 0, AGAIN = false, REVEAL = "", last = null;
  // called by the Start button's first listener (page/89_loading.js, through the patch) and by this file's own: once a press
  function beforeStart() { if (!on() || Date.now() - AT < 3000) return; var S = SET(); AT = Date.now();
    if (AGAIN) { AGAIN = false; REVEAL = S.bot; last = { bot: S.bot, again: true }; return; }
    var b = draw(S.you); if (!b) return; S.bot = b; REVEAL = b; last = { bot: b, again: false }; }
  window.addEventListener("click", function (e) { var t = e.target && e.target.closest && e.target.closest("#pgo, #dRedeploy, #suBody .forces.bot [data-bot], #suBody [data-y99]"); if (!t) return;
    if (t.id === "pgo") return beforeStart();
    if (t.id === "dRedeploy") { AGAIN = on(); AT = 0; return; }
    if (t.dataset.bot) { if (RAND) { RAND = false; store("deck"); } return; }   // a deck by name: the page's own handler sets it
    if (t.dataset.y99 === "random") { e.stopPropagation(); if (!RAND) { RAND = true; store("random"); } if (window.SFX && window.SFX.select) try { window.SFX.select(); } catch (x) { }
      if (data() && window.SS && typeof window.SS.y99draw === "function") window.SS.y99draw(); } }, true);   // the page's own drawing (patches_99_y_random.py, 7)

  // ---- 1. the Random tile at the head of the OPPONENT row ----
  function tile() { var b = document.createElement("button"); b.type = "button"; b.className = "force y99rand"; b.dataset.y99 = "random";
    // the deck tiles' own parts (battle.js forceTile): the line is in <em>, which page/91_wayin.js writes under the row for the chosen one
    b.innerHTML = '<span class="noart y99mark" aria-hidden="true"><i>?</i></span><span class="fx-t"><b></b><em></em></span>';
    b.querySelector("b").textContent = w("random"); b.querySelector("em").textContent = w("random_line"); return b; }
  function dress() {
    if (!words()) return;
    var body = $("suBody"), S = SET(), row = body && body.querySelector(".forces.bot");
    var want = !!(row && S && S.mode === "bot" && !body.classList.contains("s86friend"));
    var t = row && row.querySelector(":scope > .y99rand");
    if (!want) { if (t) t.remove(); return; }
    if (!t) { t = tile(); row.insertBefore(t, row.firstChild); }
    if (!row.classList.contains("y99row5")) row.classList.add("y99row5");
    var p = String(RAND); if (t.getAttribute("aria-pressed") !== p) t.setAttribute("aria-pressed", p);
    if (t.classList.contains("on") !== RAND) t.classList.toggle("on", RAND);
    banners(row, t);
  }
  // ---- the red banner on the chosen opponent (package 23, B-1, B-2) ----
  // The lead (10 Dec 2026): "just call it "AI Opponent"" and "consistent across all player selections". A chosen deck's tile carries
  // battle.js's own <span class="tag"> ("The bot", which page/96_words.js writes "The AI Opponent"); here it reads opponent.banner. The
  // Random tile, when it is the choice, carries the same element as its last child, as a deck's tile does, so the page's own style
  // (index.html and page/91_wayin.css: red, capitals, the tile's corner) draws it the same. Only on a PLAYER VS AI match (dress's want).
  function banners(row, t) {
    var bn = w("banner"); if (!bn) return;
    Array.prototype.forEach.call(row.querySelectorAll(":scope > .force:not(.y99rand) > .tag"), function (g) { if (g.textContent !== bn) g.textContent = bn; });
    var tg = t.querySelector(":scope > .tag");
    if (RAND) { if (!tg) { tg = document.createElement("span"); tg.className = "tag"; t.appendChild(tg); } if (tg.textContent !== bn) tg.textContent = bn; }
    else if (tg) tg.remove();
  }

  // ---- 4. the line as the match begins: after the round's banner, by the same banner ----
  // (the round's banner is battle.js's banner("Round 1", map) on the first frame; the reveal waits until it has faded, so neither cuts the
  // other short; with no round banner within six seconds, it is shown once the banner is clear)
  var WAIT = null;
  function say(text) { var b = $("banner"); if (!b || !text) return;
    if (typeof window.banner === "function") try { window.banner(text, ""); } catch (e) { }
    if (b.textContent !== text) { b.textContent = text; b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); }   // the banner is quiet (skipped frames): the same element, the same way
    b.classList.add("y99long"); b.dataset.y99 = "reveal";
    var done = function () { b.classList.remove("y99long"); delete b.dataset.y99; b.removeEventListener("animationend", done); };
    b.addEventListener("animationend", done); setTimeout(done, 4500);
    window.Y99Random.shown = { text: text, at: Date.now() }; }
  function reveal() { if (!REVEAL) return; var name = REVEAL; REVEAL = ""; say(w("reveal").replace("{bot}", name)); }
  function waitForRound() { if (WAIT) return; var b = $("banner"), t0 = Date.now(), seen = 0, mo = null;
    if (b && window.MutationObserver) { mo = new MutationObserver(function () { if (b.classList.contains("on") && b.dataset.y99 !== "reveal" && /^Round\b/i.test(b.textContent || "")) seen = Date.now(); });
      mo.observe(b, { attributes: true, attributeFilter: ["class"] }); }
    var clear = function () { return !b || parseFloat(getComputedStyle(b).opacity || "0") < 0.05; };
    WAIT = setInterval(function () { var n = Date.now();
      var go = !REVEAL || n - t0 > 15000 || (seen && n - seen > 1500 && clear()) || (!seen && n - t0 > 6000 && clear());
      if (!go) return; clearInterval(WAIT); WAIT = null; if (mo) mo.disconnect(); reveal(); }, 150); }
  if (window.SSHooks) {
    window.SSHooks.on("start", function (d) { var q = (d && d.request) || {}; if (!REVEAL) return; if (q.spectate || q.tutorial || q.bot !== REVEAL) { REVEAL = ""; return; }
      if (last) last.sent = q.bot; });
    window.SSHooks.on("frame", function () { if (REVEAL) waitForRound(); });   // the table is up: the round's banner comes now
  }

  var queued = false;
  function soon() { if (queued) return; queued = true; Promise.resolve().then(function () { queued = false; try { dress(); } catch (e) { try { console.warn("99_y_random", e); } catch (x) { } } }); }
  function watchPage() { if (!window.MutationObserver) return; new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-screen"] }); soon(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchPage); else watchPage();
  window.Y99Random = { isRandom: function () { return RAND; }, on: on, vs: vs, hides: on, draw: draw, seed: seed, beforeStart: beforeStart, last: function () { return last; }, pending: function () { return REVEAL; }, shown: null, dress: dress };
})();
