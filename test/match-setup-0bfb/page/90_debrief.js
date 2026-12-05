// Sprint 13, the menus, package L (ui-frontend, number 90; marks section 9, L2 to L4): the end of a game has its own look for a loss
// and for a win. Built on the Debrief hook (page/00_hooks.js, "debrief"), after the table lane's result block (patches_10_table.py,
// #s7-result) and the operation screens' panel (page/30_ops.js, #s7-deb) are drawn; this file only moves the page's own pieces into a
// new order and adds the result word, its symbol, the shade and one Homefront line. Every button is the page's own element, with its
// id, so each does what it did (FIGHT IT AGAIN, NEXT MISSION, the operation's list, Redeploy, Provide Feedback, Save replay,
// After-action review, Battle log, Exit to the Main Menu, Look at the board).
//   - L2: a loss is shaded dark red and says DEFEAT with a broken-cross symbol; a win is shaded dark green and says VICTORY with a check;
//     a draw has neither shade and says DRAW with an even sign. Then the result's name (the page's: "Defeat on Homefront"), the
//     mission's ending, the line about the next mission, the Homefront line, and the ways on: the page's own lit way first (the
//     operation screens' big button: FIGHT IT AGAIN after a loss, NEXT MISSION after a win that opens one; Redeploy in a Skirmish),
//     then the rest. Under them: the engine's reason, the mission's intent in one sentence, the rules played, what was weighed (one
//     press away), and where the turning points and the chart are (AFTER-ACTION REVIEW shows both).
//   - L3: the shade is never the only signal (the word and the symbol are always there). With reduced transparency or more contrast
//     set on the device, the shade gives way to a plain ground (page/90_debrief.css).
//   - L4: a mission's end and a Skirmish's end take the look; Basic Training, an AIT drill, a watched game and a replay keep the page's
//     Debrief as it is.
// The words: docs/plans/sprint13/words/menus_words.json (debrief.*, and each mission's one-sentence intent, brief.<id>.intent), put in at
// stage time by patches_90_end.py as window.S90_WORDS. Without it, the page's own words are used.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var count = function (t) { return (String(t || "").match(/[A-Za-z0-9À-ɏ]+(?:['’.,-][A-Za-z0-9]+)*/g) || []).length; };
  function W() { var w = window.S90_WORDS; return w && typeof w === "object" ? w : {}; }
  function word(path, dflt) { var o = W(); path.split(".").forEach(function (k) { o = o && typeof o === "object" ? o[k] : undefined; }); return typeof o === "string" && o ? o : dflt; }
  // our own sign for a draw (the kit draws the win and the loss): a hexagon ring with an even sign
  var EVEN = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><polygon points="32,3 58,17 58,47 32,61 6,47 6,17" fill="none" stroke="currentColor" stroke-width="4"/><path d="M19 26h26M19 38h26" fill="none" stroke="currentColor" stroke-width="6"/></svg>';
  function sym(kind) { return '<span class="k88-pc l90sym" aria-hidden="true">' + (kind === "draw" ? EVEN : window.K88 ? K88.piece(kind === "win" ? "win" : "lose") : "") + "</span>"; }

  var last = null;   // what the last Debrief was, for the proofs: {kind, scope, before, after, lit}
  function kindOf(o) { var r = o && o.result;
    if (r) return r.winner == null ? "draw" : r.winner === 0 ? "win" : "lose";
    return o && o.winner === "You" ? "win" : o && o.winner === "The bot" ? "lose" : "draw"; }
  function words(el) { var t = el && el.innerText; return count(t); }

  function plain(el) { el.classList.remove("l90", "l90-win", "l90-lose", "l90-draw"); }

  function dress(d) {
    var el = d && d.el, G = window.SS && window.SS.G, info = (G && G.info) || {}, o = d && d.over; if (!el) return; plain(el);
    var scope = G && G.replay ? "replay" : info.tutorial ? "training" : info.ait ? "drill" : info.spectate ? "watched" : window.S7Mission ? "mission" : "skirmish";
    var db = el.querySelector(".db"); last = { kind: kindOf(o), scope: scope, before: words(db), after: null, lit: "" };
    if (!db || !o || (scope !== "mission" && scope !== "skirmish")) return;   // L4: the others keep the page's Debrief
    var kind = last.kind, ops = window.S7OPS, m = scope === "mission" && ops && ops.current ? ops.current() : null, op = m && ops.op ? ops.op() : null;
    el.classList.add("l90", "l90-" + kind);
    var res = db.querySelector("#s7-result"), deb = db.querySelector("#s7-deb"), dba = db.querySelector(".dba");
    // the head: the mission's name, the result word with its symbol, the notched rule
    var head = document.createElement("header"); head.className = "l90h";
    head.innerHTML = (m ? '<p class="l90kick">' + esc((op && op.name ? op.name + " · " : "") + (m.title || "")) + "</p>" : "") +
      '<h2 class="l90v" id="l90v" data-result="' + kind + '">' + sym(kind) + "<span>" + esc(word("debrief.result." + kind, kind === "win" ? "VICTORY" : kind === "lose" ? "DEFEAT" : "DRAW")) + "</span></h2>" +
      (window.K88 ? K88.pc("rule", "l90rule") : "");
    db.insertBefore(head, db.firstChild);
    var top = document.createElement("div"); top.className = "l90top"; head.after(top);
    // the result in words: its name (the table lane's block, or the page's own headline), the mission's ending, the next mission's line
    var name = res && res.querySelector(".s7r-name"), ending = res && res.querySelector(".s7r-mission"), next = deb && deb.querySelector(".s7next"), h2 = db.querySelector(":scope > h2:not(.l90v)");
    if (name) { name.classList.add("l90name"); top.appendChild(name); } else if (h2) { h2.classList.add("l90name"); top.appendChild(h2); }
    if (ending && !ending.hidden && ending.textContent) top.appendChild(ending);
    if (next) top.appendChild(next);
    // the Homefront line
    if (o.you_hf != null && o.bot_hf != null) { var hf = document.createElement("p"); hf.className = "l90hf";
      hf.innerHTML = "<small>" + esc(word("debrief.labels.homefront", "HOMEFRONT")) + '</small><span class="you"><i aria-hidden="true"></i>' + esc(word("debrief.labels.you", "YOU")) + " " + esc(o.you_hf) + "</span>" +
        '<span class="foe"><i aria-hidden="true"></i>' + esc(word("debrief.labels.bot", "ENEMY")) + " " + esc(o.bot_hf) + "</span>"; top.appendChild(hf); }
    // the ways on: the lit one first, then the rest (the mission's own, then the page's)
    var acts = document.createElement("div"); acts.className = "l90acts"; top.after(acts);
    var mine = deb ? Array.prototype.slice.call(deb.querySelectorAll(".s7db button")) : [], lit = mine.filter(function (b) { return b.classList.contains("big"); })[0] || (scope === "skirmish" ? $("dRedeploy") : null);
    if (lit && !lit.hidden) { lit.classList.add("l90lit"); acts.appendChild(lit); last.lit = lit.textContent.trim(); }
    var row = document.createElement("div"); row.className = "l90row"; acts.appendChild(row);
    mine.forEach(function (b) { if (b !== lit) { b.classList.remove("big"); b.classList.add("ghost"); row.appendChild(b); } });
    if (dba) Array.prototype.slice.call(dba.querySelectorAll("button")).forEach(function (b) { if (b !== lit && !b.hidden) row.appendChild(b); });
    // under the ways on: the reason, the intent in one sentence, the rules played, what was weighed (one press away), the review's pointer
    var more = document.createElement("div"); more.className = "l90more"; acts.after(more);
    if (res) { more.appendChild(res);
      var tb = res.querySelector("table.s7w"); if (tb) { var cap = tb.querySelector("caption"), det = document.createElement("details"); det.className = "l90w";
        det.innerHTML = "<summary>" + esc(cap ? cap.textContent : "") + "</summary>"; tb.before(det); det.appendChild(tb); }
      var il = res.querySelector("#s7-intent"), id = m && m.id, one = id && W().intents && W().intents[id];
      if (il && one) il.textContent = word("debrief.labels.intent", "MISSION") + ": " + one; }
    Array.prototype.forEach.call(db.querySelectorAll(":scope > .dtr, :scope > .dbs"), function (p) { more.appendChild(p); });
    var ptr = word("debrief.lines.more", ""); if (ptr) { var pp = document.createElement("p"); pp.className = "l90aar"; pp.textContent = ptr; more.appendChild(pp); }
    var msg = $("dMsg"); if (msg) more.appendChild(msg);
    // what has moved out: the old result word (the head says it), the chart and the turning points (AFTER-ACTION REVIEW shows both)
    Array.prototype.forEach.call(db.querySelectorAll(":scope > .dbk, :scope > .dbc, :scope > .dbt, :scope > .dba"), function (x) { x.classList.add("l90gone"); });
    if (deb) deb.classList.add("l90gone");
    db.scrollTop = 0; last.after = words(db);
  }

  // the Debrief is drawn again when "Look at the board" is closed and Debrief is pressed: it is dressed again each time
  if (window.SSHooks) SSHooks.on("debrief", function (d) { try { dress(d); } catch (e) { if (window.console) console.warn("S90Debrief", e); } });
  window.S90Debrief = { last: function () { return last; }, count: count, kindOf: kindOf };
})();
