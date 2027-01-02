/* Sprint 19, package L4 (ui-frontend, 99_zzzz_s19u): the new table after the lead's second play.
   docs/plans/sprint19/briefs/Brief_S19_L4_The_New_Table_After_His_Second_Play_v0.1.md; drafts entries CI to CM. Everything here acts only
   while the new look is on (S19Q.on() at the table, S19Q.chosen() outside it). Called from the new table's own file (99_zzzz_s19q_table.js)
   and from the hooks in patches_99_zzzz_s19u_second.py. */
(function () {
  "use strict";
  if (!window.S19Q || !window.S19Q_IN) return;
  var Q = window.S19Q, IN = window.S19Q_IN, DE = document.documentElement, $ = function (i) { return document.getElementById(i); };
  function G() { return IN.G(); }
  function on() { return Q.on(); }
  function r45() { return !!(window.S45 && S45.on()); }

  // ---------------------------------------------------------------- 1. gold and large is only ever the one thing to do now
  // One answer left, or the press that finishes what the player has set (DONE ARRANGING, a picked set, a confirm): gold. A question with several
  // answers to choose from shows them as equals; an ending answer beside other plays (a card, a unit) is quiet, as PASS is.
  function choices(p) {
    if (window.S45W && S45W.still()) return !!p.querySelector(".s19uEq");   /* M0-52a */
    var g = G(), pd = g.pend, bs = Array.prototype.filter.call(p.querySelectorAll(".pfoot .btns > button"), function (b) { return !/^(pHint|pUndo|pNote|mClr|cfNo)$/.test(b.id); });
    var act = p.querySelector(".pfoot .s19cAct"), ans = bs.filter(function (b) { return b.hasAttribute("data-i"); }), live = on() && !!pd && !g.playing && !pd.coach && (pd.kind !== "arrange" || (window.S45W && S45W.on())) && (pd.options || []).length > 1;
    if (live && g.sel != null && $("pView") && $("pCancel")) ans = [$("pView"), $("pCancel")];   // a unit is chosen and the next thing is a target on the table: READ THE CARD and CANCEL are neither of them it
    var eq = live && !((window.S45W && S45W.on()) && S45W.halts(pd)) && ans.length > 1 && ans.indexOf(act) >= 0, picked = g.multi && pd && g.multi.kind === pd.kind ? g.multi.picked.length : 0;
    var quiet = live && !eq && !((window.S45W && S45W.on()) && S45W.spent(pd)) && !!act && ((window.S45W && S45W.on()) && act.dataset.s45 === "ask" || act.hasAttribute("data-i") || (act.id === "mGo" && !picked));
    bs.concat(ans).forEach(function (b) { b.classList.toggle("s19uEq", eq && ans.indexOf(b) >= 0); }); if (act) act.classList.toggle("s19uQuiet", quiet);
    if (eq) ans.forEach(function (b) { b.classList.remove("s19fTwo"); if (b.style.fontSize !== "var(--s19uF)") b.style.setProperty("font-size", "var(--s19uF)", "important"); });   // one size for all, in the place of the page's own fitting one by one
    if (Q.sizes() && !Q.sizes().phone && on()) Array.prototype.forEach.call(p.querySelectorAll(".pfoot .btns > .s19gAns"), function (b) { if (b.style.fontSize !== "var(--s19uF)") b.style.setProperty("font-size", "var(--s19uF)", "important"); });   // the page fits these at 13 px at most, which a very wide window makes tiny beside the rest
    return eq;
  }

  // ---------------------------------------------------------------- 2. the round and phase plate
  // The phase stands in the first line, so the second says only whose step it is and the step's own name; what is still too long is set
  // smaller, then on two lines, never past the plate.
  // Sprint 19 L5: Shaping belongs to no side; in a step both sides play in turn, the enemy's part is named as its own; in a game that is only
  // watched each side has its deck's name.
  function side(who, step) {
    var t = String(step || "").trim(), k = t.indexOf(": "); if (/^Steps of the round$/i.test(t)) t = ""; if (/^Game over in /i.test(t)) t = ""; else if (k > 0) t = t.slice(k + 2);
    var s = G().stepNow || {}, i = G().info || {}, by = i.spectate ? function (n) { return String(n).toUpperCase() + "\u2019S "; } : function () { return "ENEMY\u2019S "; };
    var w = who && s.title === "Shaping" ? "BOTH SIDES" : /^you$/i.test(who) ? "YOUR TURN" : /^both sides$/i.test(who) ? (s.together && (s.player === 1 || (s.player === 0 && i.spectate)) ? by((i.names || [])[s.player]) + "PART" : "BOTH SIDES") : who ? by(who) + "TURN" : ""; return w + (w && t ? " \u00b7 " : "") + t.toUpperCase();
  }
  function fit(ph) {
    var key = ph.textContent + "|" + innerWidth + "x" + innerHeight + "|" + getComputedStyle(DE).getPropertyValue("--ts"); if (ph.dataset.fit === key) return; ph.dataset.fit = key;
    var cs = getComputedStyle(ph), room = ph.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), floor = Q.sizes() && Q.sizes().phone ? 10 : 11; ph.classList.remove("s19uTwo");
    [ph.firstChild, ph.lastChild].forEach(function (e, i) { e.style.fontSize = e.style.letterSpacing = ""; if (e.getBoundingClientRect().width > room + .3) e.style.letterSpacing = ".015em"; var z = parseFloat(getComputedStyle(e).fontSize), lo = i ? floor : 12; while (e.getBoundingClientRect().width > room + .3 && z > lo) { z = Math.max(lo, z - .5); e.style.setProperty("font-size", z + "px", "important"); } });
    if (ph.lastChild.getBoundingClientRect().width > room + .3) ph.classList.add("s19uTwo");
  }

  // ---------------------------------------------------------------- 3. the Battle Log: a heading is a heading
  // battle.js asks this when the next step begins. A step with its own account or a line of its own needs nothing more; for one with none, what
  // changed on the open table, or that nothing did, stands on a line of its own under the heading.
  function step(last, view, diff) {
    var g = G(); if (r45() || g.hist.length !== last.hi + 1) return; var ch = diff(last.view, view), s = g.stepNow || {}, nm = (g.info && g.info.names) || ["You", "The bot"], a = last.view, b = view;
    var held = s.title === "Move" && s.player != null && a && b && a.you && b.you && a.you.marker === b.you.marker && a.bot.marker === b.bot.marker;
    if (ch.length) ch.forEach(function (t) { g.hist.push("\u25b8 " + t + "."); }); else g.hist.push("\u25b8 " + (held ? nm[s.player] + ": " + (nm[s.player] === "You" ? "your" : two() ? "their" : "its") + " Force Marker did not move." : "Nothing happened in this step."));
  }

  // ---------------------------------------------------------------- 4. the names of two buttons, and a skip that says when there is nothing to skip
  // The menu's skip shows what is left of the computer's moves at once and brings the player's next choice. Off, with its reason, when nothing is being shown.
  var SKIP = "Skip enemy\u2019s moves", NOSKIP = "Nothing to skip: no enemy move is being shown.";
  // A game between two people: held from the last time its table was on, as 96_words.js holds it, because the table is left before the end screen
  // stands. Not one the host played on against the computer. It lets go when another game is under way.
  var TWO = false;
  function two() { var T = window.S86Two, g = G(); if (T && T.on()) TWO = !(T.facts && T.facts().bot); else if (TWO && g.info && !g.over) TWO = false; return TWO; }
  function moving() { var g = G(); return !!(g.playing || (g.queue && g.queue.length)) && !g.replay; }
  function menu() {
    var b = $("bSkip"), m = $("menu"); if (!b || !m || !Q.chosen()) return; if (b.dataset.s19u !== "1") { b.dataset.s19u = "1"; b.textContent = ""; b.appendChild(document.createElement("span")).textContent = SKIP; var w = b.appendChild(document.createElement("small")); w.id = "s19uWhy"; w.textContent = NOSKIP;
      b.addEventListener("click", function (e) { if (b.getAttribute("aria-disabled") === "true") { e.preventDefault(); e.stopImmediatePropagation(); } }, true); }
    var off = !moving(); if (b.getAttribute("aria-disabled") !== String(off)) { b.setAttribute("aria-disabled", String(off)); if (off) b.setAttribute("aria-describedby", "s19uWhy"); else b.removeAttribute("aria-describedby"); $("s19uWhy").hidden = !off; }
  }
  function endNames() { if (!Q.chosen()) return; var r = $("dRedeploy"), w = two() ? "PLAY THE COMPUTER" : "PLAY AGAIN"; if (r && r.textContent !== w) r.textContent = w; Array.prototype.forEach.call(document.querySelectorAll('#debrief [data-s7d="again"]'), function (b) { if (b.textContent !== "PLAY AGAIN") b.textContent = "PLAY AGAIN"; }); }
  if (window.MutationObserver) { var db = $("debrief"), mn = $("menu"); if (db) new MutationObserver(endNames).observe(db, { childList: true, subtree: true }); if (mn) new MutationObserver(function () { if (!mn.hidden) menu(); }).observe(mn, { attributes: true, attributeFilter: ["hidden"] }); }
  setInterval(function () { two(); var m = $("menu"); if (m && !m.hidden) menu(); }, 250);

  // ---------------------------------------------------------------- 5. the attack's preview: what is ready is not what applies
  // The page is told which face-up enemy cards are Ready and what their Reactions print; it is not told which of them the rules let answer this
  // attack. So it marks none as a threat: how many there are stands under the forecast, and the list, with each one's printed words, a press away.
  var LIST = { at: 0, open: false };
  // Sprint 19 L5: the count is of cards, each copy counted; a Hidden card has no lines, so it is never counted; the enemy may also hold a Reaction in its hand
  function reactions(er, esc) {
    var g = G(), bot = (g.view || {}).bot || {}, copies = {}, n = 0, seen = {}; if (LIST.at !== g.pvAt) { LIST.at = g.pvAt; LIST.open = false; }
    (bot.front || []).concat(bot.rear || []).forEach(function (u) { if (u.hidden || u.ex || !((g.faces[u.name] || {}).lines || []).some(function (l) { return /^REACTION/.test(l); })) return; n++; copies[u.name] = (copies[u.name] || 0) + 1; });
    var hand = er.hand > 0; if (!n && !hand) return "";
    var say = (n > 1 ? n + " Ready enemy cards have a Reaction" + (hand ? ", and one may be in its hand" : "") : n ? "1 Ready enemy card has a Reaction" + (hand ? ", and one may be in its hand" : "") : "No Ready enemy card has a Reaction, but one may be in its hand") + ". A Reaction can cancel or weaken an attack.";
    if (!n) return '<p class="s19uRx">' + say + "</p>";
    var rows = er.list.filter(function (r) { var k = r.name + r.title; if (!copies[r.name] || seen[k]) return false; seen[k] = 1; return true; });
    return '<details class="s19uRx"' + (LIST.open ? " open" : "") + "><summary><span>" + say + "</span></summary><p>Not every Reaction here can answer this attack.</p>" + rows.map(function (r) { return "<p><b>" + esc(r.name) + (copies[r.name] > 1 ? " (" + copies[r.name] + " cards)" : "") + " \u00b7 " + esc(r.title) + ":</b> " + esc(r.body) + "</p>"; }).join("") + "</details>";
  }
  document.addEventListener("toggle", function (e) { var d = e.target; if (d && d.classList && d.classList.contains("s19uRx")) LIST.open = d.open; }, true);

  // ---------------------------------------------------------------- 6. one outline on the chosen card; the arrow passes behind words and numbers
  // The chosen unit has its gold frame and the word SELECTED, so the light edge of "this can act", which stands still while the card lifts, goes.
  var PK = null;
  function picked(o) { var id = o ? o.uid : ""; if (id === PK) return; PK = id; var e = $("s19uPick"); if (!e) { e = document.createElement("style"); e.id = "s19uPick"; document.head.appendChild(e); } e.textContent = id ? '#s19dCues .s19dC.act[data-uid="' + String(id).replace(/["\\]/g, "") + '"]{display:none!important}' : ""; }
  // the places the arrow is not drawn on: each tile's name and numbers, the word TARGET, a Base's plate, SELECTED and SUPPORT
  var KEEP = { k: "", t: 0, r: [] };
  function keep(a) {
    var n = performance.now(), k = [a.x0, a.y0, a.x1, a.y1].map(Math.round).join(); if (k === KEEP.k && n - KEEP.t < 400) return KEEP.r; KEEP.k = k; KEEP.t = n;
    var P = Q.plan(), z = Q.sizes(), out = [], add = function (l, t, w, h) { out.push([l - 1, t - 1, w + 2, h + 2]); }; if (!P || !z) return KEEP.r = out;
    P.units.forEach(function (q) { var k = window.S45T && S45T.on() && S45T.kept(q.un.uid), m = z.val * 1.32; if (k) return k.no.concat(k.name || []).forEach(function (b) { add(b.l, b.t, b.w, b.h); }); add(q.l, q.t, q.w, z.nm * 1.25); add(q.l, q.t + q.h - m, q.w, m); });   // the redesign's pieces carry their words and numbers elsewhere
    Array.prototype.forEach.call(document.querySelectorAll("#tplates span, .qB .p, #s19sSel b, #s19dCues .s19dC.sup b"), function (e) { var r = e.getBoundingClientRect(); if (r.width) add(r.left, r.top, r.width, r.height); });
    return KEEP.r = out;
  }
  function behind(g, a) {
    var m = 90 * Math.max(.8, Q.sizes() ? Q.sizes().u : 1), l = Math.min(a.x0, a.x1) - m, t = Math.min(a.y0, a.y1) - m, r = Math.max(a.x0, a.x1) + m, b = Math.max(a.y0, a.y1) + m;
    keep(a).forEach(function (q) { if (q[0] > r || q[0] + q[2] < l || q[1] > b || q[1] + q[3] < t) return; g.beginPath(); g.rect(0, 0, innerWidth, innerHeight); g.rect(q[0], q[1], q[2], q[3]); g.clip("evenodd"); });
  }

  // the older line of an attack on you (20_moments.js draws it while the page asks "Do you react?"): behind the same places
  function line() {
    if ((window.S45 && S45.on()) && window.S45F) { return; }
    var v = $("ssmSvg"); if (!v) return; if (!v._s19uSee) { v._s19uSee = new MutationObserver(line); v._s19uSee.observe(v, { childList: true }); }   // as soon as a line is drawn
    var l = on() && v.querySelector("line"), c = ""; if (l) { var n = function (k) { return +l.getAttribute(k) || 0; }; c = 'path(evenodd,"M0 0H' + innerWidth + "V" + innerHeight + "H0Z" + keep({ x0: n("x1"), y0: n("y1"), x1: n("x2"), y1: n("y2") }).map(function (q) { q = q.map(Math.round); return "M" + q[0] + " " + q[1] + "h" + q[2] + "v" + q[3] + "h" + -q[2] + "Z"; }).join("") + '")'; }
    if (v._s19u !== c) { v._s19u = c; v.style.clipPath = c; }
  }

  // ---------------------------------------------------------------- 9. a card tossed away at the Command discard
  // A card dragged from the hand onto the player's own plate is discarded at once: the same answer the PICK box and its button give, one card at
  // a time, so the table's own Undo brings it back. A press still reads the card and a press on the plate still opens it. With a finger the
  // card must be carried a real way and let go on the plate, so a slip never discards.
  var TOSS = null, EAT = 0, tossed = 0;
  function mine() { return document.querySelector("#you .s19bC"); }
  function discarding() { var pd = G().pend; return on() && !r45() && !!pd && pd.kind === "discard" && !pd.coach && IN.live() && !G().busy; }
  function one() { return G().pend.meta.filter(function (m) { return m && m.card; }).length === 1; }
  function answer(id) { var m = (G().pend && G().pend.meta) || []; for (var i = 0; i < m.length; i++) if (m[i] && m[i].card === id) return i; return -1; }
  function piece(id) { var e = $(id); if (!e) { e = document.createElement("div"); e.id = id; e.setAttribute("aria-hidden", "true"); e.hidden = true; document.body.appendChild(e); } return e; }
  function overPlate(x, y) { var e = mine(), r = e && e.getBoundingClientRect(), g = 6; return !!r && x > r.left - g && x < r.right + g && y > r.top - g && y < r.bottom + g; }
  function bin(x, y) {
    var b = piece("s19uBin"), e = mine(), r = e && e.getBoundingClientRect(); if (!r || !r.width) { b.hidden = true; return false; } var o = overPlate(x, y), w = o ? (one() ? "LET GO: PICK" : "LET GO: DISCARD") : "DISCARD HERE"; b.hidden = false; b.classList.toggle("over", o);
    b.style.cssText = "left:" + Math.round(r.left) + "px;top:" + Math.round(r.top) + "px;width:" + Math.round(r.width) + "px;height:" + Math.round(r.height) + "px"; if (b.textContent !== w) { b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3v11M7 10l5 5 5-5M4 15v5h16v-5"/></svg><b></b>'; b.lastChild.textContent = w; } return o;
  }
  function putDown() { $("s19uBin") && ($("s19uBin").hidden = true); $("s19uCard") && ($("s19uCard").hidden = true); if (TOSS && TOSS.el) TOSS.el.classList.remove("s19uAway"); TOSS = null; DE.classList.remove("s19uHold"); }
  function lifted(e) {
    var g = piece("s19uCard"), im = document.createElement("img"); im.alt = ""; im.src = TOSS.src; g.textContent = ""; g.appendChild(im); g.className = ""; g.style.cssText = ""; g.hidden = false; TOSS.on = true; TOSS.el.classList.add("s19uAway"); DE.classList.add("s19uHold");
    try { window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: e.pointerId, pointerType: e.pointerType, bubbles: false })); } catch (x) { }   // the table's own drag, if it had begun to watch this press, lets go of it
  }
  function carry(x, y) { $("s19uCard").style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)"; bin(x, y); }
  // The only card left to discard: with it gone the game draws at once and Undo locks, so the toss picks it and the gold button says the rest
  function last(t) {
    putDown(); var g = G(), b = document.querySelector('#hand .pick[data-card="' + t.id + '"]'); if (b && !(g.multi && g.multi.kind === "discard" && g.multi.picked.length)) b.click(); try { window.S45_IN.SFX.select(); } catch (x) { } said(t.name + " picked. Press Discard 1 and draw.");
  }
  function said(w) { var s = piece("s19uSay"); s.hidden = false; s.removeAttribute("aria-hidden"); s.setAttribute("role", "status"); s.textContent = w; }
  function toss() {
    var t = TOSS, i = answer(t.id), r = mine().getBoundingClientRect(), c = $("s19uCard"), g = G(); if (i < 0) return putDown(); if (one()) return last(t); if (g.multi && g.multi.kind === "discard") { g.multi.picked = g.multi.picked.filter(function (q) { return !(q.id === t.id && q.ix === t.ix); }).map(function (q) { return q.ix > t.ix ? { id: q.id, ix: q.ix - 1 } : q; }); }
    TOSS = null; $("s19uBin").hidden = true; DE.classList.remove("s19uHold"); c.classList.add(DE.classList.contains("s19sCalm") ? "calm" : "go"); c.style.transform = "translate(" + Math.round((r.left + r.right) / 2) + "px," + Math.round((r.top + r.bottom) / 2) + "px)"; setTimeout(function () { c.hidden = true; }, 330);
    var a = window.S45_IN; try { a.SFX.select(); } catch (x) { } tossed++; said(t.name + " discarded."); a.choose(i);
  }
  addEventListener("pointerdown", function (e) {
    if (TOSS) putDown(); if (!discarding() || (window.SSInput && !SSInput.primary(e)) || !e.target.closest || e.target.closest(".pick")) return; var r = e.target.closest("#s19cHand .r[data-s19c]"), im = r ? r.querySelector("img") : e.target.closest("#hand img[data-card]"); if (!im) return;
    var id = r ? r.dataset.s19c : im.dataset.card, ix = r ? Array.prototype.indexOf.call(r.parentNode.children, r) : +im.dataset.ix, c = (G().view.you.hand || []).filter(function (q) { return q.id === id; })[0]; if (answer(id) < 0) return;
    TOSS = { id: id, ix: ix, name: (c && c.name) || "The card", el: r || im, src: im.src, x: e.clientX, y: e.clientY, at: performance.now(), pid: e.pointerId, touch: e.pointerType !== "mouse", raised: !r, far: 0, on: false };
  }, true);
  addEventListener("pointermove", function (e) {
    var t = TOSS; if (!t || e.pointerId !== t.pid || !e.isTrusted) return; var dx = e.clientX - t.x, dy = e.clientY - t.y, d = Math.hypot(dx, dy); if (!discarding() || (!t.touch && !e.buttons)) return putDown(); t.far = Math.max(t.far, d);
    if (!t.on) { if (d <= (t.touch ? 14 : 7)) return; var st = t.touch && t.raised && $("hand").querySelector(".strip"); if (st && st.scrollWidth - st.clientWidth > 2 && dy < Math.abs(dx) * .35) { TOSS = null; return; } lifted(e); }   // a finger along a raised hand too wide for the screen scrolls it; downward, to the plate, lifts the card
    e.stopImmediatePropagation(); e.preventDefault(); carry(e.clientX, e.clientY);
  }, { capture: true, passive: false });
  addEventListener("pointerup", function (e) { var t = TOSS; if (!t || e.pointerId !== t.pid) return; if (!t.on) { TOSS = null; return; } e.stopImmediatePropagation(); EAT = performance.now(); if (discarding() && overPlate(e.clientX, e.clientY) && (!t.touch || (t.far >= 60 && performance.now() - t.at >= 180))) toss(); else putDown(); }, true);
  addEventListener("pointercancel", function (e) { if (TOSS && e.isTrusted && e.pointerId === TOSS.pid) putDown(); }, true);
  addEventListener("click", function (e) { if (e.isTrusted && EAT && performance.now() - EAT < 400) { EAT = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  addEventListener("keydown", function (e) { if (TOSS && e.key === "Escape") putDown(); }, true);
  var HOW = "Drag a card onto your Homefront box at the lower left: it is discarded at once. Or press a card, choose DISCARD THIS CARD, then confirm.", HOW1 = "Last card: drag it onto your Homefront box to pick it, then press DISCARD 1 AND DRAW.";
  function how(p) { if (!discarding()) return; var w = one() ? HOW1 : HOW; Array.prototype.forEach.call(p.querySelectorAll(".pbody .tip, .pwrap .tip"), function (e) { if (/PICK box|Homefront box/.test(e.textContent) && e.textContent !== w) e.textContent = w; }); }   // a "First time" tip may stand before it

  window.S19U = { how: how, tossed: function () { return tossed; }, line: line, picked: picked, behind: behind, keep: keep, reactions: reactions, on: on, choices: choices, side: side, fit: fit, step: step };
})();
