// Land 4.2.1 on the live page (Sprint 17, package 10d): the shell and its words. Staged only with stage.py --land421 (files
// named l421_*), so the released page never loads this file. It uses no private name of battle.js: the DOM, the frame's
// hooks, and window.SSL421D, which patches_l421_10d_shell.py's two edits call (How each side can win; the round line).
// What it does (each listed in the hand-back, handback_land421_shell.md):
//  1. Main Menu: a "What's in this build" fold for the lead's team; the Notices bell (the released game's What's New and
//     Roadmap) and the first-visit Welcome note (it points to Training) are hidden.
//  2. Words on the plates that describe the released game are said for this build (WORDS below, exact phrases only).
//  3. LIBRARY: the Field Manual and Saved Replays are shown and marked "Not in this development build" (the Field Manual
//     teaches the released rules; replays are not kept for 4.2.1 games); CARDS lists the 63 designs (session/l421_10d_shell.py).
//  4. Skirmish, CHANGE SETTINGS: the Map and Difficulty tabs are hidden (the summary line and the SKIRMISH plate: patches_l421_10d_shell.py) (4.2.1 plays the Open
//     Plain against one AI Opponent); in RULES, "Hand at round end" and the Concept benefits line are hidden (4.2.1 has no
//     Concept benefits, and its own hand rule).
//  5. In a game: Save replay, Provide Feedback and Span are hidden; the Field Manual in the menu is marked; How each side can
//     win is drawn from the 4.2.1 ways to win (SSL421D.win).
//  6. ABOUT, THIS BUILD: the same "What's in this build" words.
(function () {
  "use strict";
  var OFF = "Not in this development build";
  var WHATS = {
    head: "What's in this build",
    intro: "Land 4.2.1 development build, for the team.",
    isNew: ["Skirmish plays the Land 4.2.1 game against the Land 4.2.1 AI Opponent, with its four forces (Bulwark, Kill Chain, Spearhead, Spectrum) on the Open Plain.",
      "The Card library lists the 63 Land 4.2.1 designs.",
      "The steps of the round, How each side can win and the end of a match follow the Land 4.2.1 rules: a match is won by Homefront, Devastation or Supremacy, or by the higher Homefront after round 8."],
    notIn: ["Campaign, Training, Player vs Player and Watch a match.",
      "The Field Manual, saved replays and Provide Feedback.",
      "On the table: Zone numbers, FOBs and Degraded Bases drawn apart, attached pairs, the Response window and the two-way exchange."],
    last: "Cards are chosen by touch: touch a card, then its move, then its target."   // 10j, J7: the notice's last line
  };
  var WORDS = [
    ["Cards, the Field Manual and saved replays.", "The 63 Land 4.2.1 cards."],
    ["Every card in the game, in full.", "The 63 Land 4.2.1 designs, by printed title."]
  ];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function whatsHtml() {
    return '<p class="l421d-intro">' + esc(WHATS.intro) + '</p><p class="l421d-sub">New</p><ul>' + WHATS.isNew.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
      '</ul><p class="l421d-sub">Not in it yet</p><ul>' + WHATS.notIn.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" +
      '<p class="l421d-intro l421d-last">' + esc(WHATS.last) + "</p>";
  }

  // How each side can win, the 4.2.1 way (rules as read, sections 3 and 13), in the panel's own markup (.wr, .wbar)
  function win(v, info) {
    var hf0 = info.hf0 || 20, last = info.last || v.last || 8, y = v.you || {}, b = v.bot || {}, Z = v.Z || 5;
    var bar = function (cls, who, val, max, txt) { return '<div class="wbar ' + cls + '"><span>' + who + '</span><i><em style="width:' + Math.max(0, Math.min(100, 100 * val / max)) + '%"></em></i><u>' + txt + "</u></div>"; };
    var perm = function (s) { return (s.bases || []).filter(function (x) { return !x.fob; }); };
    var roomY = Math.abs((y.marker || 1) - 1), roomB = Math.abs(Z - (b.marker || Z));
    var devY = perm(y).filter(function (x) { return x.dev; }).length, devB = perm(b).filter(function (x) { return x.dev; }).length, nY = Math.max(perm(y).length, 1), nB = Math.max(perm(b).length, 1);
    var lead = y.hf === b.hf ? "the Homefronts are level" : (y.hf > b.hf ? "you lead by " + (y.hf - b.hf) : "the AI Opponent leads by " + (b.hf - y.hf));
    var row = function (hot, title, sub, body) { return '<div class="wr' + (hot ? " hot" : "") + '"><b>' + title + "</b><small>" + sub + "</small>" + body + "</div>"; };
    return '<h4>How each side can win</h4><small style="color:var(--dim)">Checked at Assessment, the end of each round. If both sides qualify, the higher Homefront wins, then more conditions met. Amber marks a side close to it.</small>' +
      row(Math.min(y.hf, b.hf) <= 6, "Homefront", "A side whose Homefront falls to 0 or less loses.", bar("you", "You", y.hf, hf0, y.hf + " of " + hf0) + bar("foe", "AI Opponent", b.hf, hf0, b.hf + " of " + hf0)) +
      row(v.contact && Math.min(roomY, roomB) === 0, "Supremacy", "In Contact (both Force Markers in one Zone), the side that loses the Frontline contest at the end of Operations while at its home end, or is pushed past it, gives the other side Supremacy. Room left before that end:",
        bar("you", "You", roomY, Z - 1, roomY + " Zone" + (roomY === 1 ? "" : "s")) + bar("foe", "AI Opponent", roomB, Z - 1, roomB + " Zone" + (roomB === 1 ? "" : "s"))) +
      row(Math.max(devY, devB) >= 1, "Devastation", "A side whose Sustainment Base and Intermediate Staging Base are both Degraded loses. FOBs never count.",
        bar("you", "You", devY, nY, devY + " of " + nY + " Degraded") + bar("foe", "AI Opponent", devB, nB, devB + " of " + nB + " Degraded")) +
      row(v.round >= last - 1, "End of round " + last, "If no one has won by then, the higher Homefront wins; equal Homefront is a draw. Round " + v.round + " of " + last + "; " + lead + ".", "");
  }
  // 10j, J6: the card reader's header. A face's own type word ("ENABLER" -> "Enabler"); an Effect's line from the rules as
  // read, section 10 (none for a kind the rules do not name)
  function typeWord(t) { return String(t).toLowerCase().replace(/(^|[\s·-])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function effectLine(sub, tm) {
    if (sub === "Order") return "Order: placed at H on the Mission Track; the other player may answer with one Response, then it resolves.";
    if (sub === "Response") return "Response: played at H on the Mission Track when its event happens.";
    if (sub === "Plan") return "Plan: placed at " + (tm > 0 ? tm : "its printed timer") + " on the Mission Track; it resolves at H.";
    if (sub === "Condition") return "Condition: applies while it waits on the Mission Track; at H it follows any final instruction and is discarded.";
    return "";
  }
  window.SSL421D = { win: win, whats: WHATS, off: OFF, typeWord: typeWord, effectLine: effectLine };

  // 10j, J8: the "Ends after round" line (page/81_end.js) gives way while a panel is open: Steps of the round, Status, How
  // each side can win (and the in-game menu and Card library, which it also lay over). Its full words (a tap on the round line) give the 4.2.1 ways to win (rules as read, section 13).
  if (window.S81End && S81End.text) {
    var E81 = S81End.text;
    E81.sooner = "It ends sooner, at Assessment at the end of any round, when a side:";
    E81.ways = ["has 0 or less Homefront;", "has both its permanent Bases Degraded (Devastation; FOBs never count);",
      "loses the Frontline contest in Contact at its home end, or is pushed past it (the other side earns Supremacy)."];
    E81.ways_end = "That side loses. If both sides qualify, the higher Homefront wins, then more conditions met.";
  }
  function panelOpen() {
    var ids = ["stepsP", "piles", "wint", "menu", "lib"];
    for (var i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e && e.getClientRects().length && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden") return true; }
    return false;
  }
  setInterval(function () { if (!window.SS_LAND421 || !document.body) return; var o = panelOpen(); if (o !== document.body.classList.contains("l421d-panel")) document.body.classList.toggle("l421d-panel", o); }, 150);

  function hide(e) { if (e && !e.classList.contains("l421d-hide")) e.classList.add("l421d-hide"); }   // only when not yet hidden: no mutation record each run
  function shown(e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); }
  function mark(el) {
    if (!el || el.classList.contains("l421-off")) return;
    el.classList.add("l421-off", "l421d-off");
    el.setAttribute("aria-disabled", "true");
    var s = document.createElement("span");
    s.className = "l421-offnote";
    s.textContent = OFF;
    el.appendChild(s);
  }
  // each element is reworded at most a few times: if another add-on draws the words again each time they change, the two
  // never chase each other (a page that rewrites in a loop stops taking taps)
  var TIMES = typeof WeakMap === "function" ? new WeakMap() : null;
  function once(el) { if (!TIMES || !el) return false; var k = TIMES.get(el) || 0; if (k >= 3) return false; TIMES.set(el, k + 1); return true; }
  function reword(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, todo = [];
    while ((n = w.nextNode())) for (var i = 0; i < WORDS.length; i++) if (n.nodeValue.indexOf(WORDS[i][0]) >= 0) todo.push([n, WORDS[i]]);
    todo.forEach(function (t) { if (once(t[0].parentNode)) t[0].nodeValue = t[0].nodeValue.split(t[1][0]).join(t[1][1]); });
  }
  function menuFold() {
    var su = document.getElementById("suBody"), play = document.querySelector('#suBody [data-go="play"]');
    if (!su || !shown(play) || document.getElementById("l421dWhats")) return;
    var d = document.createElement("details");
    d.id = "l421dWhats"; d.className = "l421d-whats";
    d.innerHTML = "<summary>" + esc(WHATS.head) + "</summary>" + whatsHtml();
    var after = document.querySelector('#suBody [data-go="about"]');
    var host = after && after.parentNode && su.contains(after.parentNode) ? after.parentNode : su;
    host.appendChild(d);
  }
  function aboutBuild() {
    var tab = document.querySelector('#suBody .k88-tab[data-tab="build"]');   // the tab bar numbers its ids as it is drawn
    var panel = tab && document.getElementById(tab.getAttribute("aria-controls"));
    if (!panel || panel.querySelector(".l421d-about")) return;
    var s = document.createElement("section");
    s.className = "l421d-about";
    s.innerHTML = "<h3>" + esc(WHATS.head) + "</h3>" + whatsHtml();
    panel.appendChild(s);
  }
  function rulesTab() {
    var p = document.querySelector('.z99p[aria-labelledby$="_rules"]');
    if (!p) return;
    var all = p.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var e = all[i], t = (e.textContent || "").trim();
      if (e.children.length === 0 && /^Concept benefits/.test(t)) hide(e);
      if (/^Hand at round end/i.test(t) && e.children.length === 0) { var g = e.closest("[data-set]") || e.parentNode; if (g && g !== p) { hide(g); var lab = g.previousElementSibling; if (lab && /^Hand at round end/i.test(lab.textContent.trim())) hide(lab); } hide(e); }
    }
    var hs = p.querySelectorAll('[data-set="fd"]');
    for (var j = 0; j < hs.length; j++) { hide(hs[j]); var pv = hs[j].previousElementSibling; if (pv && !pv.querySelector("button")) hide(pv); }
  }
  function statusSpan() {
    var p = document.getElementById("piles");
    if (!p || !shown(p)) return;
    var all = p.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) { var e = all[i]; if (e.children.length <= 1 && /^Span\s*\d*$/.test((e.textContent || "").trim())) hide(e); }
  }
  function decorate() {
    if (!window.SS_LAND421) return;
    menuFold();
    if (!(window.SS && SS.G && SS.G.view)) reword(document.body);   // the screens around the table only
    var lib = document.querySelector('#suBody #suLib');
    if (lib) { mark(document.getElementById("suFM")); mark(document.getElementById("suReps")); }
    mark(document.getElementById("bFM"));
    aboutBuild();
    rulesTab();
    statusSpan();
  }
  var busy = false;
  function run() { if (busy) return; busy = true; try { decorate(); } catch (e) { } busy = false; }
  if (window.SSHooks && SSHooks.on) SSHooks.on("menu", run);
  try { new MutationObserver(run).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected", "hidden"] }); } catch (e) { }

  // a tap on a marked item goes nowhere (the same rule as page/l421_live.js, so it holds whichever file loads first)
  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest(".l421d-off");
    if (!el) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    el.classList.add("l421-said");
    setTimeout(function () { el.classList.remove("l421-said"); }, 1800);
  }, true);
})();
