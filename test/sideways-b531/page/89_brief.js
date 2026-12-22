// Sprint 13, the menus, package B (ui-frontend, number 89; marks section 8, B1 to B3 and B6): a mission's briefing as one short screen
// with three tabs, and the difficulty as three emblems. Built on the kit (page/88_kit.js: the tab strip, the emblems' drawings) and on the
// operation screens (page/30_ops.js), which patches_89_brief.py lets call S89Brief.show(m) in place of their own order screen.
//   BRIEF     the heading MISSION over the mission's one sentence, its three key tasks (words file: brief.<id>.intent and .tasks[]), the
//             ground's sketch (page/40_brief.js's picture; where the screen is tall enough), the forces, the ground's printed rule and the
//             rules line (where the screen is wide and tall enough; always on ORDER), the difficulty and START THE MISSION.
//   ORDER     the mission's whole order, as the operation screens draw it (orderBody): place, forces, the ground's rule and the rules line,
//             the sketch, the five paragraphs with the commander's intent, every word of the data.
//   DOCTRINE  DOCTRINE IN PRACTICE, as today.
// The difficulty: three emblems (Easy, Medium, Hard: one, two, three chevrons), each a button carrying data-s80lv, so page/80_ops.js and
// page/81_slip.js keep, send and note the level exactly as before (the level's own note, #s80note, under the emblems). The chosen emblem is
// lit, ticked and labelled CHOSEN. No line says what the bot does (marks section 4; RD-306).
// Every word is the data's, the words file's (window.S89_WORDS, put in at stage time by patches_89_brief.py) or the page's own, except
// CHOSEN and two names read only by a screen reader (listed in the hand-back). Without the words file BRIEF uses the data's intent.
(function () {
  "use strict";
  var NEW = { chosen: "CHOSEN", tabs: "Briefing", difficulty: "Difficulty" };   // the words this file adds ("Difficulty" is page/80_ops.js's own)
  var LV = ["easy", "medium", "hard"], CHEV = { easy: "chev1", medium: "chev2", hard: "chev3" };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function O() { return window.S7OPS; }
  function op() { return (O() && O().op && O().op()) || {}; }
  function lab(k) { var c = (op().copy && op().copy.labels) || {}; return c[k] || ""; }
  function BW() { return (window.S89_WORDS && window.S89_WORDS.brief) || {}; }
  function bl(k) { return (BW().labels || {})[k] || ""; }
  function tab(k) { return (BW().tabs || {})[k] || k.toUpperCase(); }
  function L80() { return (window.S80Ops && window.S80Ops.words) || {}; }
  function lvName(k) { var n = L80().name || {}; return n[k] || k; }
  function saved() { try { return window.S80Ops ? window.S80Ops.saved("mission") : "medium"; } catch (e) { return "medium"; } }
  function noteOf(m, k) { var x = m && m.levels && m.levels[k]; return x && typeof x.note === "string" ? x.note.trim() : ""; }
  function groundRule(name) { var d = window.SS && window.SS.G && window.SS.G.setupData, t = ((d && d.terrain) || []).filter(function (x) { return x.name === name; })[0]; return t ? t.text : ""; }
  // the ground's printed rule and the rules line, in page/80_ops.js's words and form (they were on the order's head)
  function groundLines(m) { var L = L80(), h = "";
    if (m.terrain) { var r = groundRule(m.terrain); h += '<p class="s80g"><b>' + esc(L.ground || "TERRAIN") + "</b> " + esc(m.terrain) + (r ? ": " + esc(r) : "") + "</p>"; }
    if (L.rules) h += '<p class="s80g s80r"><b>' + esc(L.rules) + "</b> " + esc(m.table_limit_and_withdraw === false ? L.rulesOff : L.rulesOn) + "</p>";
    return h; }
  function shortOp(s) { return String(s || "").replace(/^OPERATION\s+/i, ""); }

  function emblem(k, lv) {
    return '<button type="button" class="s89lv" data-s80lv="' + k + '" aria-pressed="' + (k === lv) + '"><span class="s89em" aria-hidden="true">' + (window.K88 ? window.K88.piece(CHEV[k]) : "") + "</span>" +
      '<span class="s89ln"><b>' + esc(lvName(k)) + '</b><small class="s89on" aria-hidden="true" data-w="' + esc("✓ " + NEW.chosen) + '"></small></span></button>'; }   // the mark is drawn (CSS), so the button's own text stays its level's name, as before

  function show(m) {
    var S = O(); if (!S || !S.show || !S.orderBody || !m) return false;
    var o = op(), c = o.copy || {}, w = BW()[m.id] || null, lv = saved(), back = c.list_heading || o.name || "";
    // ORDER: the operation screens' own order, every word; its title is the screen's (above), its doctrine goes to DOCTRINE
    var t = document.createElement("div"); t.innerHTML = S.orderBody(m);
    var h2 = t.querySelector(".s7oh h2"); if (h2) { h2.removeAttribute("id"); h2.className = "s89oh"; }   // the order keeps its own head (MISSION 1: THE BERM); the screen's title holds the id
    var learn = t.querySelector(".s7learn"); if (learn) learn.remove();
    var hd = t.querySelector(".s7oh"); if (hd) hd.insertAdjacentHTML("beforeend", groundLines(m));
    var forces = t.querySelector(".s7f"), intent = (w && w.intent) || m.intent || "", tasks = (w && w.tasks) || [], nt = noteOf(m, lv);
    var head = '<header class="s89h"><button class="ghost s7back s89back" data-s7="op" aria-label="' + esc("‹ " + back) + '"><span aria-hidden="true">‹</span><span class="s89bw" aria-hidden="true">' + esc(shortOp(back)) + "</span></button>" +
      '<div class="s89ht"><p class="s89k">' + esc((o.name || "") + " · " + lab("mission") + " " + m.number) + '</p><h2 class="s7t s89t" id="s7h">' + esc(m.title) + "</h2></div></header>";
    var brief = '<section class="s89p s89brief" data-p="brief"><div class="s89bs">' +
      (m.picture && window.S7Picture ? '<div class="s89pic">' + window.S7Picture.figure(m) + "</div>" : "") +
      '<div class="s89txt"><h3 class="s89lab" id="s89iL">' + esc(bl("commanders_intent") || lab("intent")) + '</h3><p class="s89int">' + esc(intent) + "</p>" +
      (tasks.length ? '<h3 class="s89lab s89kt">' + esc(bl("key_tasks")) + '</h3><ol class="s89tasks">' + tasks.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" : "") +
      '<div class="s89more">' + (forces ? forces.outerHTML : "") + groundLines(m) + "</div></div></div>" +
      // the level's note sits above the emblems: the emblems and START are anchored at the foot, so a note that comes or goes with a
      // press never moves a button under the finger (the kit's third fault, found by its proofs)
      '<div class="s89go"><p class="s89note" id="s80note" aria-live="polite"' + (nt ? "" : " hidden") + ">" + esc(nt) + "</p>" +
      '<div class="s89lvs" role="group" aria-labelledby="s89lvL"><span class="s89lvl" id="s89lvL">' + esc(L80().label || NEW.difficulty) + "</span>" + LV.map(function (k) { return emblem(k, lv); }).join("") + "</div>" +
      '<button class="big s7start s89start" data-s7="start" data-m="' + esc(m.id) + '">' + esc(bl("start") || c.brief_button || "") + "</button></div></section>";
    var order = '<section class="s89p s89order s7scroll" data-p="order"><div class="s7in">' + t.innerHTML + "</div></section>";
    var doc = '<section class="s89p s89doc s7scroll" data-p="doctrine"><div class="s7in">' + (learn ? learn.outerHTML : "") + "</div></section>";
    S.show('<div class="s89" data-m="' + esc(m.id) + '">' + head + '<div class="s89tabs"></div><div class="s89body">' + brief + order + doc + "</div></div>",
      (lab("mission") + " " + m.number + ": " + m.title), ".s7start");
    var el = document.querySelector("#s7ops .s89"); if (!el) return true;
    var panel = function (k) { return el.querySelector('.s89p[data-p="' + k + '"]'); };
    if (window.K88 && window.K88.tabs) {
      window.K88.tabs(el.querySelector(".s89tabs"), { label: NEW.tabs, tabs: [{ id: "brief", label: tab("brief") }, { id: "order", label: tab("order") }, { id: "doctrine", label: tab("doctrine") }],
        panel: panel, start: "brief", onChange: function (k) { var p = panel(k); if (p) p.scrollTop = 0; var b = p && p.querySelector(".s89bs"); if (b) b.scrollTop = 0; redraw(); } });
    }
    redraw(); return true;
  }
  function redraw() { if (window.S7Picture) try { window.S7Picture.draw(); } catch (e) { } requestAnimationFrame(function () { if (window.S7Picture) try { window.S7Picture.draw(); } catch (e) { } }); }
  addEventListener("resize", function () { if (document.querySelector("#s7ops .s89")) redraw(); });

  window.S89Brief = { show: show, words: NEW };
})();
