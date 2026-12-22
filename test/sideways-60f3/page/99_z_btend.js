// Sprint 16, package 20a (ui-frontend, number 99_z; marks docs/plans/sprint16/build_marks.md, Package 20a, E-1 to E-6, and C-3, C-5,
// C-7): the end of Basic Training, and the side column after a game (fault F30 of the live game).
//   E-1  after a game of Basic Training the game's own end-of-match screen (showDebrief) opens by itself, 1.9 seconds after the end,
//        as it does after every other game (battle.js leaves it to the trainer's DEBRIEF button). The device still counts as trained
//        after a win: the page's own line does that, and nothing here touches it.
//   E-2  the trainer's closing note (battle.js coachEnd: its kicker, title and "next" line, then its closing words) is put in that
//        screen: the words are the tutorial's own (info.tutorial.end.win or .other), unchanged; page/96_words.js names the opponent in
//        them exactly as it does in the panel.
//   E-3  the note's ways on are in that screen, whole and wrapping: PLAY THE AI OPPONENT lit (the next step for a new player, as
//        REDEPLOY is lit after a Skirmish), then PROVIDE FEEDBACK (the screen's own, where the site has it), FIELD MANUAL, EXIT TO THE
//        MAIN MENU (the screen's own) and the screen's own AFTER-ACTION REVIEW, BATTLE LOG, SAVE REPLAY and LOOK AT THE BOARD. The
//        screen's REDEPLOY is not offered here: Basic Training's next step is a game against the AI Opponent, not the lesson again.
//        Each does what the note's button did (PLAY: the bot as opponent, then the menu; FIELD MANUAL: the page's showManual, offered
//        by patches_99_z_btend.py as window.SS.z99).
//   E-4  once the game is over, the panel's last row of buttons may fold onto more lines (page/99_z_btend.css, #prompt.z99end): the
//        one-row foot made for the trainer's BACK and NEXT stays as it is during play.
//   E-5  the same class lets the side column's "How it ended" table fit its column.
// Sprint 16, package 20b (marks Q-5, Q-6 and Q-8 of build_marks.md, Package 20b): the panel after a game on a phone is no taller than
// 45 percent of the window (page/99_z_btend.css); after Basic Training it lights PLAY THE AI OPPONENT, as the screen does (lit); on a
// computer the table's words are never broken inside a word (fitTable).
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function SS() { return window.SS || {}; }
  function G() { return SS().G || {}; }
  var last = null, opened = 0;   // for the proofs: what the last dressing did; how many times this file opened the screen

  // the opponent's name in "Play the bot", as page/96_words.js writes it on the note's own button (#cPlay leads to a Skirmish)
  function playWord() { var t = "Play the bot"; try { if (window.S96Words && window.S96Words.rewrite) t = window.S96Words.rewrite(t, "skirmish", ""); } catch (e) { } return t; }

  // E-1: the end-of-match screen opens by itself after Basic Training
  function onOver(d) {
    var g = G(), info = (d && d.info) || g.info; if (!info || !info.tutorial || g.replay) return;
    var gen = g.pgen;
    setTimeout(function () { var h = G(); if (gen === h.pgen && h.over && h.info && h.info.tutorial && !h.replay && SS().showDebrief) { opened++; SS().showDebrief(); } }, 1900);
  }

  function btn(id, cls, text) { var b = document.createElement("button"); b.id = id; if (cls) b.className = cls; b.textContent = text; return b; }

  // E-2 and E-3: the note and its ways on, in the end-of-match screen
  function dress(d) {
    var el = d && d.el, g = G(), info = (g && g.info) || {}; if (!el) return;
    el.classList.remove("z99bt");
    if (!info.tutorial || g.replay) return;
    var db = el.querySelector(".db"); if (!db) return;
    var t = info.tutorial || {}, won = !!(g.over && g.over.winner === "You"), e = ((t.end || {})[won ? "win" : "other"]) || {}, pages = e.pages || [];
    el.classList.add("z99bt");
    // the head: the screen's own result word and line, then the note's kicker, title and "next" line
    var head = document.createElement("div"); head.className = "z99head";
    Array.prototype.forEach.call(db.querySelectorAll(":scope > .dbk, :scope > h2"), function (x) { head.appendChild(x); });
    var note = document.createElement("div"); note.className = "z99note";
    note.innerHTML = '<p class="z99ck">' + esc(t.name || "Basic Training") + " · complete</p>" + '<p class="z99ct">' + esc(e.title || "Basic Training is over") + "</p>" + (e.next ? '<p class="z99cd">' + esc(e.next) + "</p>" : "");
    head.appendChild(note);
    // the ways on: the lit one, then the rest in rows that fold
    var acts = document.createElement("div"); acts.className = "z99acts";
    var zzw = window.ZZWays && window.ZZWays.btLit ? window.ZZWays.btLit() : null;   /* patches_99_zz_ways.py (W-1): the way to the AIT is lit */
    var play = btn("z99Play", zzw ? "ghost" : "big z99lit", playWord()); acts.appendChild(zzw || play);
    var row = document.createElement("div"); row.className = "z99row"; acts.appendChild(row);
    var fm = btn("z99FM", "ghost", "Field Manual");
    var have = function (id) { var b = $(id); return b && db.contains(b) ? b : null; };
    [zzw ? play : null, have("dFeedback"), fm, have("dNew"), have("dAAR"), have("dLog"), have("dSave"), have("dClose")].forEach(function (b) { if (b) { if (b.id === "dFeedback") b.classList.add("ghost"); row.appendChild(b); } });
    var re = have("dRedeploy"); if (re) re.hidden = true;
    // the rest scrolls: the note's closing words, then the screen's own lines, chart, turning points and messages
    var rest = document.createElement("div"); rest.className = "z99rest";
    rest.innerHTML = pages.map(function (x) { return '<p class="z99cx">' + esc(x) + "</p>"; }).join("");
    Array.prototype.slice.call(db.children).forEach(function (x) { if (x !== head && x !== acts) rest.appendChild(x); });
    db.appendChild(head); db.appendChild(acts); db.appendChild(rest);
    db.scrollTop = 0; rest.scrollTop = 0;
    last = { won: won, title: e.title || "", next: e.next || "", pages: pages.slice(), lit: (zzw || play).textContent, buttons: Array.prototype.map.call(acts.querySelectorAll("button"), function (b) { return b.id; }) };
  }

  function press(e) {
    var b = e.target.closest && e.target.closest("button"); if (!b) return;
    if (b.id === "z99Play") { $("debrief").style.display = "none"; var s = SS(); if (s.set) s.set.mode = "bot"; if (s.z99 && s.z99.quit) s.z99.quit(); return; }   // as the note's #cPlay
    if (b.id === "z99FM") { var z = SS().z99; if (z && z.manual) z.manual(); return; }                                                                  // as the note's #cFM
  }

  // E-4 and E-5: the panel knows the game is over (a class on #prompt, set and cleared as the panel is drawn)
  function mark() { var p = $("prompt"); if (!p) return; var g = G(), on = !!(g.over && g.info); if (p.classList.contains("z99end") !== on) p.classList.toggle("z99end", on); if (on) { lit(p); fitTable(); } }

  // Sprint 16, package 20b, Q-6: after Basic Training the panel lights the button the end-of-match screen lights, PLAY THE AI OPPONENT
  // (the note's #cPlay), first in its row; PROVIDE FEEDBACK (#pSend, where the site has it) is a plain button there. The words and the
  // presses are battle.js's own; only the two classes and the order change.
  function lit(p) {
    var g = G(); if (!g.info || !g.info.tutorial || g.replay) return;
    var play = p.querySelector(".pfoot #cPlay"), send = p.querySelector(".pfoot #pSend");
    if (play && window.ZZWays && window.ZZWays.panelLit && window.ZZWays.panelLit(p, play, send)) return;   /* patches_99_zz_ways.py (W-1): PROVIDE FEEDBACK or not */
    if (!play || !send) return;
    if (!play.classList.contains("cgo")) { play.classList.remove("ghost"); play.classList.add("cgo"); }
    if (send.classList.contains("cgo")) { send.classList.remove("cgo"); send.classList.add("ghost"); }
    if (send.parentNode === play.parentNode && play.nextElementSibling !== send) play.parentNode.insertBefore(play, send);
  }

  // Q-8: on a computer, each word of the "How it ended" table whole on a line (page/99_z_btend.css, .z99fit)
  function fitTable() {
    var t = document.querySelector("#prompt.z99end table.s7w"); if (!t) return;
    t.classList.remove("z99fit"); t.style.fontSize = "";
    if (document.documentElement.classList.contains("ph")) return;   // the phone keeps package 20a's table
    var box = t.parentElement; if (!box || !t.getClientRects().length) return;
    var room = box.clientWidth, cells = t.querySelectorAll("th, td");
    var over = function () { if (t.offsetWidth > room + 0.5) return true; for (var i = 0; i < cells.length; i++) if (cells[i].scrollWidth > cells[i].clientWidth + 1) return true; return false; };
    t.classList.add("z99fit"); var fs = parseFloat(getComputedStyle(t).fontSize) || 14;
    while (over() && fs > 12) { fs = Math.max(12, fs - 0.5); t.style.fontSize = fs + "px"; }
    if (over()) { t.classList.remove("z99fit"); t.style.fontSize = ""; }
  }

  function start() {
    var d = $("debrief"); if (d) d.addEventListener("click", press);
    var p = $("prompt"); if (p && window.MutationObserver) new MutationObserver(mark).observe(p, { childList: true }); mark();
    var rt = 0; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(fitTable, 150); });
  }
  if (window.SSHooks) {
    SSHooks.on("over", function (d) { try { onOver(d); mark(); } catch (e) { if (window.console) console.warn("Z99BtEnd", e); } });
    SSHooks.on("debrief", function (d) { try { dress(d); } catch (e) { if (window.console) console.warn("Z99BtEnd", e); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.Z99BtEnd = { last: function () { return last; }, opened: function () { return opened; }, playWord: playWord };
})();
