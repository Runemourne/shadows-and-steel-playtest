// Sprint 16, package 6a, the mission's order (ui-frontend, number 99_x; marks docs/plans/sprint16/build_marks.md, C-1 to C-9, O-1 to O-7).
// Sketch 2 as redrawn on 8 Dec 2026 (docs/plans/sprint16/sketches/REDRAWN_8_DEC.md), built on the page's own screens:
//   the briefing's ORDER tab (page/89_brief.js draws it from page/30_ops.js's orderBody): from the top, the operation and mission line, the
//     place and the forces, the TERRAIN line and the RULES line, today's picture of the terrain (page/40_brief.js's own drawing, not a saved
//     picture, drawn larger), the order's five paragraphs as five rows (the first open, each other folded to its heading and its first
//     line), the line that says how to read with READ ALL, and START MISSION lit at the foot. Every word of the order stays in the page: a folded row only hides.
//   the BRIEF tab: as today, but for the button's words (O-6). The DOCTRINE tab: as today.
//   the order read during a mission (the table's menu, the mission's name; page/30_ops.js's showOrdersInGame, reached through
//     patches_99_x_order.py): the same rows, the MISSION row open (the paragraph that screen showed before), with CLOSE and no start.
// The briefing keeps the tab last opened for each mission while the page is open (C-8). Nothing is removed from the page that the
// add-ons and the older proofs read: the order's .s7oh, .s7o, its h3s and its paragraphs stay; the start button is the page's own
// data-s7="start". With window.S99X_OFF set (a proof's before-and-after) nothing here runs.
(function () {
  "use strict";
  // ---- this screen's words, in one place: a change of wording is a change of one line (docs/plans/sprint16/words/menus_words.json,
  //      "mission_order", taken word for word; rulesOff is the Studio Lead's line, owed a second read) ----
  var WORDS = {
    go: "Start Mission",                                     // O-6: the BRIEF tab and the ORDER tab alike ("Keep" makes it "Start the mission")
    opLine: "Operation {operation} · Mission {n}",
    rulesOn: "Table limit (10 cards) and Withdraw are in play.",
    rulesOff: "Table limit (10 cards) and Withdraw are not in play for this mission.",
    howTo: "Tap a paragraph to read it in full. Read all opens all five.",
    hide: "Hide ▴",
    read: "Read ▾",
    readAll: "Read all"
  };
  var LAST = {};   // C-8: the tab last opened, per mission, while the page is open
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var uid = 0;
  function S() { return window.S7OPS; }
  function off() { return !!window.S99X_OFF; }
  function opName() { var o = (S() && S().op && S().op()) || {}; return String(o.name || ""); }
  function opLine(m) { return WORDS.opLine.replace("{operation}", opName().replace(/^OPERATION\s+/i, "")).replace("{n}", String(m.number)); }

  // ---- the five rows: each li of the order's list gets a heading button (aria-expanded) and a body that folds to its first line ----
  function rows(ol, openIdx) {
    if (!ol || ol.dataset.s99x) return; ol.dataset.s99x = "1"; ol.classList.add("s99xo");
    Array.prototype.forEach.call(ol.children, function (li, i) {
      var h3 = li.querySelector(":scope > h3"); if (!h3) return;
      var id = "s99xb" + (++uid), body = document.createElement("div"); body.className = "s99xb"; body.id = id;
      while (h3.nextSibling) body.appendChild(h3.nextSibling);
      li.appendChild(body); li.classList.add("s99xr");
      var first = body.querySelector("p"); if (first) { first.classList.add("s99xf"); var c = first; while (c.parentNode !== body) c = c.parentNode; c.classList.add("s99xhasf"); }
      var head = h3.textContent;
      h3.innerHTML = '<button type="button" class="s99xt" aria-controls="' + id + '"><span class="s99xh">' + esc(head) + '</span><span class="s99xm" aria-hidden="true"></span></button>';
      set(li, i === openIdx);
    });
  }
  function set(li, open) { li.classList.toggle("s99xshut", !open); var b = li.querySelector(".s99xt"), m = li.querySelector(".s99xm");
    if (b) b.setAttribute("aria-expanded", String(open)); if (m) m.textContent = open ? WORDS.hide : WORDS.read; }
  // package 18: on a wide and tall screen (the BRIEF tab's own switch, page/89_brief.css; page/99_x_order.css lays it out) the order is
  // open, all five rows, each saying so; the rows still fold and open by a press. A style alone cannot open them: each heading's
  // aria-expanded must say the truth, so the rows are opened here. A phone's layout is untouched (the first row open, the others folded).
  var WIDE = "(min-width: 900px) and (min-height: 640px)";
  function wide() { try { return window.matchMedia(WIDE).matches; } catch (e) { return false; } }
  function openAll(root) { Array.prototype.forEach.call(root.querySelectorAll(".s89order .s99xr"), function (li) { set(li, true); }); }
  try { var mq = window.matchMedia(WIDE), grow = function () { var ov = document.getElementById("s7ops"); if (mq.matches && !off() && ov) openAll(ov); };
    if (mq.addEventListener) mq.addEventListener("change", grow); else if (mq.addListener) mq.addListener(grow); } catch (e) { }
  function howTo() { return '<div class="s99xhow"><p>' + esc(WORDS.howTo) + '</p><button type="button" class="s99xall">' + esc(WORDS.readAll) + "</button></div>"; }
  // one listener on the overlay: a row's heading opens or closes it; a tap anywhere on a folded row opens it; READ ALL opens all five
  function wire(root) {
    if (!root || root.dataset.s99xw) return; root.dataset.s99xw = "1";
    root.addEventListener("click", function (e) {
      var all = e.target.closest(".s99xall");
      if (all) { var list = all.parentNode.parentNode.querySelectorAll(".s99xr"); Array.prototype.forEach.call(list, function (li) { set(li, true); }); return; }
      var t = e.target.closest(".s99xt"), li = e.target.closest(".s99xr");
      if (t && li) { set(li, li.classList.contains("s99xshut")); return; }
      if (li && li.classList.contains("s99xshut")) set(li, true);
    });
  }

  // ---- the briefing (page/89_brief.js), after it is drawn ----
  function dress(m) {
    var ov = document.getElementById("s7ops"), el = ov && ov.querySelector(".s89"); if (!el) return;
    el.querySelectorAll(".s89start").forEach(function (b) { b.textContent = WORDS.go; });   // O-6 on BRIEF; the rest of BRIEF as today (O-7)
    var sec = el.querySelector('.s89p[data-p="order"]'), inn = sec && sec.querySelector(".s7in"); if (!inn) return;
    sec.classList.add("s99x");
    var hd = inn.querySelector(".s7oh");
    if (hd) {
      var p0 = hd.querySelector(":scope > p"), h2 = hd.querySelector(":scope > h2");
      var k = document.createElement("p"); k.className = "s99xk"; k.textContent = opLine(m); hd.insertBefore(k, hd.firstChild);
      if (p0) p0.remove(); if (h2) h2.remove();   // the one line says them both; the mission's name is the screen's title above the tabs
      var r = hd.querySelector(".s80r"), b = r && r.querySelector("b");
      if (r && b) r.innerHTML = "<b>" + esc(b.textContent) + "</b> " + esc(m.table_limit_and_withdraw === false ? WORDS.rulesOff : WORDS.rulesOn);
    }
    // how to read and READ ALL under the rows (READ ALL where the sketch draws it): the first view keeps the terrain and the first row
    var ol = inn.querySelector(".s7o"); if (ol) { ol.insertAdjacentHTML("afterend", howTo()); rows(ol, 0); if (wide()) openAll(sec.parentNode); }
    inn.classList.add("s99xin");
    sec.insertAdjacentHTML("beforeend", '<div class="s7foot s99xfoot"><button class="big s7start s99xgo" data-s7="start" data-m="' + esc(m.id) + '">' + esc(WORDS.go) + "</button></div>");
    wire(ov);
    // C-8: the tab last opened for this mission; the tab strip is the kit's, so a tab is chosen as a press chooses it
    var tabs = el.querySelector(".s89tabs");
    if (tabs) {
      var note = function () { setTimeout(function () { var s = tabs.querySelector('.k88-tab[aria-selected="true"]'); if (s) LAST[m.id] = s.dataset.tab; }, 0); };
      tabs.addEventListener("click", note); tabs.addEventListener("keydown", note);
      var want = LAST[m.id], tb = want && want !== "brief" && tabs.querySelector('.k88-tab[data-tab="' + want + '"]');
      if (tb) tb.click();
    }
  }
  function hook() {
    var B = window.S89Brief; if (!B || B.s99x) return !!B;
    var show = B.show;
    B.show = function (m) { var r = show.apply(this, arguments); if (r && !off()) try { dress(m); } catch (e) { try { console.warn("99_x_order: the briefing", e); } catch (x) { } } return r; };
    B.s99x = true; return true;
  }
  if (!hook()) document.addEventListener("DOMContentLoaded", hook);

  // ---- the order read during a mission (row 32): called by page/30_ops.js's showOrdersInGame (patches_99_x_order.py) ----
  function inGame(cur) {
    var s = S(); if (off() || !s || !s.show || !s.orderBody || !s.lab || !cur) return false;
    var t = document.createElement("div"); t.innerHTML = s.orderBody(cur);
    var ol = t.querySelector(".s7o"); if (!ol) return false;
    var open = 0; Array.prototype.forEach.call(ol.children, function (li, i) { var h = li.querySelector("h3"); if (h && h.textContent.indexOf(s.lab("mission")) >= 0) open = i; });
    var head = esc(s.lab("mission")) + " " + esc(cur.number) + ": " + esc(cur.title);
    s.show('<div class="s7scroll"><div class="s7in s99xin s99xplay"><header class="s7oh"><p>' + esc(opName()) + '</p><h2 class="s7t" id="s7h">' + head + "</h2></header>" + '<ol class="s7o"></ol>' + howTo() + "</div></div>" +
      '<div class="s7foot"><button class="big" data-s7="close">' + esc(s.lab("close")) + "</button></div>", (s.lab("mission") + " " + cur.number + ": " + cur.title), "[data-s7=close]");
    var ov = document.getElementById("s7ops"), dst = ov && ov.querySelector(".s99xplay .s7o"); if (!dst) return true;
    dst.parentNode.replaceChild(ol, dst); rows(ol, open); wire(ov);
    return true;
  }

  window.S99xOrder = { words: WORDS, wide: WIDE, inGame: inGame, lastTab: function (id) { return LAST[id] || "brief"; } };
})();
