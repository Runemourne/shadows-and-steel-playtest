/* Sprint 19, package P1 (ui-frontend, number 99_zzzz_s19n): the sideways table on the project lead's own phone.
   docs/plans/sprint19/briefs/Brief_S19_P1_The_Phone_Is_Unplayable_Find_And_Mend_v0.1.md (his words: drafts entry AH). Acts only while the
   sideways table is on (S19A.on()) and not where the wide-screen panels act (html.s19m, page/99_zzzz_s19m_wide.js).

   1. The question's panel. Safari's engine (WebKit: every browser on an iPhone, his among them) cuts a "position: fixed" piece to the box
      of the fixed, "overflow: hidden" panel it stands inside; Chromium does not. The action button (PASS, Done arranging) and the panel
      opened by More were such pieces, so on his phone neither was drawn. Here the panel hides nothing (overflow: visible; even
      a piece inside its box was cut in WebKit while it was hidden), nothing in it is fixed, it takes the room its pieces need, and only
      the answers and the lists scroll, each in its own box. From the top: More and Undo and "?" in one row; the list of a Ready or Repair question; the
      answers, the step's own ending choice last. Where they do not fit above the hand and no hand card can be played (or a choice is
      half made), the panel runs down over the hand's place; what still does not fit scrolls, with a mark at the foot. With More, Undo
      and "?" all there, "?" stands in the panel More opens, beside SHUT, so each stays 44 px or more.
   2. A turn of the phone. The page moved its bars but kept the other layout's words in them, and the field kept its rows and Zones empty
      (battle.js s19bOff empties #s19bField but leaves the note of what it last drew). At each change of layout or size: the kept notes
      and heights are cleared and the page draws itself again (SS.applyPrefs: the table, the fit and the bars), three times as the phone
      settles. (SS.fit, which page/99_zzzz_s19a_frame.js calls at a turn, is not a name the page gives, so that call never did anything.)
   The styles are set on the pieces themselves (inline, important) and taken off when this stops acting. S19N.info() is for a proof. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  var $ = function (id) { return document.getElementById(id); }, DE = document.documentElement;
  var N = window.S19N = { turns: 0, places: 0 }, MARKED = [], KEY = null, busy = false;
  function side() { try { return !!(window.S19A && S19A.on()); } catch (e) { return false; } }
  function on() { return !(window.S19Q && S19Q.on()) && side() && DE.classList.contains("s19s") && !DE.classList.contains("s19m"); }
  function G() { return (window.SS && SS.G) || {}; }

  // ---- the styles on the pieces
  function put(e, css, seen) {
    if (!e) return; seen.push(e); var was = e._s19n || {}, k;
    for (k in was) if (!(k in css)) e.style.removeProperty(k);
    for (k in css) if (e.style.getPropertyValue(k) !== css[k] || e.style.getPropertyPriority(k) !== "important") e.style.setProperty(k, css[k], "important");
    e._s19n = css;
  }
  function clean(keep) { MARKED.forEach(function (e) { if (keep.indexOf(e) >= 0) return; for (var k in e._s19n || {}) e.style.removeProperty(k); e._s19n = null; }); MARKED = keep; }
  function shown(e) { return !!e && getComputedStyle(e).display !== "none" && !(e.classList && e.classList.contains("s19gNone")); }
  function canPlay() { try { return S19C.info().playable.length > 0; } catch (e) { return false; } }

  // ---- 1. the panel
  function place() {
    if (busy) return; var p = $("prompt"); if (!p) return;
    if (!on()) { if (MARKED.length) clean([]); DE.classList.remove("s19nTall", "s19nOn"); var q = $("s19nCue"); if (q) q.hidden = true; return; }
    var wrap = p.querySelector(".pwrap"), body = wrap && wrap.querySelector(".pbody"), foot = p.querySelector(".pfoot"), row = foot && foot.querySelector(".btns"), rt = $("route"), hand = $("s19cHand");
    if (!wrap || !body || !hand) return;
    busy = true; try {
      var B = S19A.bands(), g = 4, W = B.right.w, seen = [], u = 44, abs = function (l, t, w, h) { return { position: "absolute", left: l + "px", top: t + "px", width: w + "px", height: h + "px", right: "auto", bottom: "auto", margin: "0", "max-width": "none", "max-height": "none", "min-width": "0", "min-height": "0", "box-sizing": "border-box", transform: "none" }; };
      var more = p.querySelector(".pmore"), hint = $("pHint"), undo = $("pUndo"), why = $("s19lWhy"), open = p.classList.contains("s19bOpen"), list = !open && p.classList.contains("s19kList");
      if (undo && undo.parentNode !== row) undo = null;   // the greyed Undo in the panel More opens keeps its own place
      if (more && more.parentNode !== wrap) wrap.appendChild(more);   // the upright table keeps More beside its buttons; here it stands where the sideways table drew it
      if (hint && !hint.getClientRects().length && !(hint._s19n && hint._s19n.display === "none")) hint = null; var mb = more;
      /* a list question: More stands there exactly when the panel holds words besides the list, whatever the page measured at this size */
      if (list) { if (!Array.prototype.some.call(body.children, function (c) { return !/\b(rsup|rlist)\b/.test(c.className) && c.id !== "s19lQ" && !!c.textContent.trim(); })) more = null; }
      else if (more && !shown(more)) more = null;
      var util = [more, undo, hint].filter(Boolean), away = util.length === 3 && !open; if (away) util.pop();
      var ans = row ? Array.prototype.filter.call(row.children, function (b) { return b.tagName === "BUTTON" && b !== hint && b !== undo && shown(b); }) : [];
      var rb = rt && rt.getClientRects().length ? rt.getBoundingClientRect().bottom : B.right.t + 100, top = Math.round(rb + g), handT = parseFloat(DE.style.getPropertyValue("--s19c-handT")) || B.right.b - 108;
      var short = Math.round(handT - g - top), tall = Math.round(B.right.b - top), head = util.length ? u + g : 0;
      if (open) { top = B.right.t; }
      var H = open ? B.right.h : short;
      ans.forEach(function (b) { put(b, { position: "relative", left: "auto", top: "auto", right: "auto", bottom: "auto", width: "100%", "max-width": "none", flex: "0 0 auto", height: "auto", "min-height": u + "px", "max-height": "none", margin: "0", order: b.classList.contains("s19cAct") ? "3" : "1", "overflow": "hidden", "white-space": "normal", "line-height": "1.15", "text-align": "center", "justify-content": "center", padding: "3px 4px", "box-sizing": "border-box" }, seen); });
      if (row) put(row, { display: "flex", "flex-direction": "column", "flex-wrap": "nowrap", gap: g + "px", margin: "0", padding: "0", position: "static" }, seen);
      put(p, { position: "fixed", left: B.right.l + "px", top: top + "px", width: W + "px", "--s19n-pH": H + "px", "min-height": "0", padding: "0", overflow: "visible", display: "block", "clip-path": "none", background: "transparent", border: "0" }, seen);
      put(wrap, { position: "static", display: "block", height: "0", "min-height": "0", overflow: "visible", margin: "0", padding: "0" }, seen);
      if (foot) put(foot, { position: "static", display: "block", margin: "0", padding: "0", height: "auto", "min-height": "0", "max-height": "none", overflow: "visible", visibility: open ? "hidden" : "visible" }, seen);
      var need = ans.reduce(function (t, b) { return t + Math.ceil(b.getBoundingClientRect().height); }, 0) + g * Math.max(0, ans.length - 1), rl = list ? Math.min(3, body.querySelectorAll(".rlist button").length) * (u + g) + 26 : 0;
      var grow = !open && head + need + (rl ? rl + g : 0) > short && (list || !canPlay() || !!G().sel) && !DE.classList.contains("s19cUp");
      if (grow) { H = tall; put(p, Object.assign({}, p._s19n, { "--s19n-pH": H + "px" }), seen); }
      DE.classList.toggle("s19nTall", grow); DE.classList.add("s19nOn"); put(hand, grow ? { visibility: "hidden" } : {}, seen);
      var fh = Math.max(0, H - head); if (list) { fh = Math.min(need, Math.max(u, H - head - g - (u + g) - 20)); var lh = H - head - fh - g; }
      if (foot) put(foot, Object.assign({}, foot._s19n, { "margin-top": (list ? H - fh : head) + "px", height: fh + "px", "max-height": fh + "px", overflow: need > fh + 1 ? "hidden auto" : "visible", "touch-action": "pan-y" }), seen);
      /* what scrolls starts with the step's own ending choice, so PASS or Done is never the one below the edge */
      var rolls = need > fh + 1; ans.forEach(function (b) { if (b.classList.contains("s19cAct")) put(b, Object.assign({}, b._s19n, { order: rolls ? "0" : "3" }), seen); });
      if (open) put(body, Object.assign(abs(0, 0, W, H), { overflow: "hidden auto", "z-index": "9", display: "block", padding: "0 4px" }), seen);
      else if (list) put(body, Object.assign(abs(0, head, W, lh), { overflow: "hidden auto", "touch-action": "pan-y", padding: "0", display: "flex", "flex-direction": "column" }), seen);
      else put(body, Object.assign(abs(0, head, W, 0), { overflow: "hidden", padding: "0" }), seen);
      if (list && mb && !more) put(mb, { display: "none" }, seen);
      var uw = util.length ? Math.floor((W - g * (util.length - 1)) / util.length) : 0, x = 0;
      if (!open) util.forEach(function (b) { put(b, Object.assign(abs(x, 0, uw, u), { visibility: "visible", "white-space": "nowrap", padding: "0 2px", "font-size": "13px", "letter-spacing": "0", "line-height": (u - 6) + "px", flex: "none", overflow: "hidden", "z-index": "2" }, list && b === more ? { display: "block" } : {}), seen); x += uw + g; });
      else { if (hint) put(hint, Object.assign(abs(0, 0, u, u), { visibility: "visible", "z-index": "10" }), seen); if (more) put(more, { visibility: "hidden", position: "absolute", top: "0" }, seen); }
      if (away && hint) put(hint, { display: "none" }, seen);   // shown beside SHUT when More opens the panel
      if (why && why.parentNode === row) put(why, { display: "none" }, seen);   // the words that say why stand in the panel More opens
      clean(seen); cue(!open && foot ? (list && body.scrollHeight > body.clientHeight + 4 ? body : foot.scrollHeight > foot.clientHeight + 4 ? foot : null) : null);
      N.places++; window.S19_ON += 1; N.last = { open: open, list: list, tall: grow, short: short, need: need, head: head, away: away };
    } finally { busy = false; }
  }
  // the mark that more answers lie below: at the foot of what scrolls, gone at its end
  var CS = null; function cue(box) {
    var c = $("s19nCue"); if (box && !box._s19nS) { box._s19nS = 1; box.addEventListener("scroll", function () { cue(CS); }, { passive: true }); }
    CS = box; var want = box && box.scrollTop + box.clientHeight < box.scrollHeight - 4; if (!want) { if (c) c.hidden = true; return; }
    if (!c) { c = document.createElement("div"); c.id = "s19nCue"; c.setAttribute("aria-hidden", "true"); c.textContent = "\u25BC"; $("bot").appendChild(c); }
    c.hidden = false; var q = box.getBoundingClientRect(); c.style.left = Math.round(q.left) + "px"; c.style.width = Math.round(q.width) + "px"; c.style.top = Math.round(q.bottom - 16) + "px";
  }

  // ---- 2. a turn of the phone, or a change of size
  function relay() {
    var pr = $("prompt"), f = $("s19bField"), g = G(); if (!window.SS || !g.view) return;
    clean([]); if (f) f.removeAttribute("data-h");
    ["top", "me", "feed"].forEach(function (id) { var e = $(id); if (e) { e.style.minHeight = ""; e.style.maxHeight = ""; } });
    if (pr) { pr.style.height = ""; pr.style.maxHeight = ""; ["cap", "grown", "h"].forEach(function (k) { pr.dataset[k] = ""; }); }
    if (g.pend) g.pend = Object.assign({}, g.pend);
    try { SS.applyPrefs(); SS.applyPrefs(); } catch (e) { N.error = String(e); } N.turns++; place();
  }
  function watch() {
    var g = G(), key = side() + "|" + innerWidth + "x" + innerHeight; if (!g.view) { KEY = key; return; }
    if (S19A.chosen() && (key !== KEY || side() !== DE.classList.contains("s19s"))) { var first = KEY === null; KEY = key; if (!first) { relay(); [350, 1000].forEach(function (ms) { setTimeout(relay, ms); }); } }
    place();
  }
  addEventListener("resize", function () { setTimeout(watch, 0); });
  setInterval(function () { try { watch(); } catch (e) { N.error = String(e); } }, 120);
  function obs() { var p = $("prompt"); if (!p || N.mo || !window.MutationObserver) return; N.mo = new MutationObserver(function () { try { place(); } catch (e) { N.error = String(e); } }); N.mo.observe(p, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); }
  obs(); document.addEventListener("DOMContentLoaded", obs);
  if (window.SSHooks) ["pending", "frame"].forEach(function (k) { SSHooks.on(k, function () { setTimeout(function () { try { place(); } catch (e) { } }, 0); }); });
  N.info = function () { return { on: on(), turns: N.turns, places: N.places, last: N.last, error: N.error || null, cue: !!($("s19nCue") && !$("s19nCue").hidden) }; };
})();
