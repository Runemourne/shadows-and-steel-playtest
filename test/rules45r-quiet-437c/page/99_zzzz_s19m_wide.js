/* Sprint 19, package S3w stage 1 and 2 (ui-frontend, number 99_zzzz_s19m): the sideways table on a large display.
   docs/plans/sprint19/briefs/Brief_S19_S3w_Wide_Screen_Panels_Picture_First_v0.1.md; the lead's words, drafts entries Z, AB and AC.

   Acts only while the sideways table acts (S19A.on()) AND the window is 1400 px wide or more AND the pointer is a mouse (hover: hover,
   pointer: fine). Then html gets the class s19m and:
     1. the bands: each side column about a fifth of the width (300 px at least, 720 at most), the field between them, centred, as tall as
        the window allows and never narrower than 1.1 times its height (a tall window leaves room above and below the field, not beside it);
        the strip along the top is not drawn (item 5: the panel prints the question; the strip's words stay for a screen reader)
     2. the left column's pieces and the enemy's counts and Bases drawn larger, evenly (CSS zoom, the scale read from the window's height)
     3. the question's panel (the css): the question, then all its answers together, then Undo and "?" in one row, then "Since your last
        move" and the hints, at rest with no More press, when they fit the panel's height; when they do not, as much as fits and the page's own More
     4. the hand card's hover: resting the mouse on a hand card shows what the card reader shows (the card large, its rules written out, the
        words on it explained), placed over the field beside the right column; it goes when the pointer leaves. A click opens the reader
        as today. No hover by touch.
   With any of the three conditions false nothing here acts: S19A's own bands, frame and dock run unchanged (a phone held sideways). */
(function () {
  "use strict";
  var A = window.S19A; if (!A) return;
  var $ = function (id) { return document.getElementById(id); };
  var O = { bands: A.bands, sync: A.sync, frame: A.frame, dock: A.dock };
  var MQ = window.matchMedia ? matchMedia("(hover: hover) and (pointer: fine)") : null;
  var BANDS = null;
  function S() { return window.SS || {}; }
  function G() { return S().G || {}; }
  function wide() { return !(window.S19Q && S19Q.on()) && !!(A.on() && innerWidth >= 1400 && MQ && MQ.matches); }

  // ---- 1. the bands (the same shape S19A.bands() returns, so every add-on that reads it follows)
  function bands() {
    var b = O.bands(), W = b.W, H = b.H, safe = b.safe;
    var L = Math.max(safe.l, 20), R = W - Math.max(safe.r, 20), Bt = H - Math.max(safe.b, 20), T = Math.round(safe.t) + 14;
    var t = Math.max(1.15, Math.min(1.9, H / 760)), gap = Math.round(12 * t);
    var fh = Bt - T, ideal = fh * 1.4;
    var col = Math.round((R - L - 2 * gap - ideal) / 2); col = Math.max(300, Math.round(W * 0.17), Math.min(col, Math.round(W * 0.25), 720));
    var fl = L + col + gap, fr = R - col - gap, fw = fr - fl, ft = T, fb = Bt;
    if (fw < fh * 1.1) { var nh = Math.round(fw / 1.1); ft = Math.round(T + (fh - nh) / 2); fb = ft + nh; }
    var rc = function (l, tt, r, bb) { return { l: Math.round(l), t: Math.round(tt), r: Math.round(r), b: Math.round(bb), w: Math.round(r - l), h: Math.round(bb - tt) }; };
    return { k: b.k, t: t, z: Math.round(t * 1.2 * 100) / 100, W: W, H: H, safe: safe, wide: true, strip: rc(L, safe.t, R, safe.t),
      left: rc(L, T, L + col, Bt), field: rc(fl, ft, fr, fb), right: rc(R - col, T, R, Bt) };
  }
  function setVars(b) {
    var de = document.documentElement.style, put = function (k, v) { de.setProperty("--s19a-" + k, Math.round(v) + "px"); };
    put("W", b.W); put("H", b.H); put("sl", b.strip.l); put("st", b.strip.t); put("sr", b.W - b.strip.r); put("sh", 0);
    put("ll", b.left.l); put("lw", b.left.w); put("ft", b.field.t); put("fb", b.H - b.field.b); put("fl", b.field.l); put("fr", b.W - b.field.r); put("fw", b.field.w); put("fh", b.field.h);
    put("rl", b.right.l); put("rw", b.right.w); put("rr", b.W - b.right.r);
    de.setProperty("--s19m-t", String(b.t)); de.setProperty("--s19m-z", String(b.z));
    de.setProperty("--s19m-cT", b.left.t + "px"); de.setProperty("--s19m-cB", b.left.b + "px");
  }
  // ---- the slots in the two columns, in screen pixels (a zoomed piece's css divides them by --s19m-z)
  function h(id) { var e = $(id); return e && e.getClientRects().length ? Math.ceil(e.getBoundingClientRect().height) : 0; }
  function slots(b) {
    var de = document.documentElement.style, put = function (k, v) { de.setProperty("--s19a-" + k, Math.round(v) + "px"); }, g = Math.round(8 * b.t);
    var y = b.left.t; put("toolsT", y); y += h("tools") + g;
    put("turnT", y); y += h("top") + g;
    var feed = Math.round(30 * b.z); put("feedT", y); put("feedH", feed); y += feed + g;
    var mt = h("mtrack"); put("mtT", b.left.b - mt); put("meT", y); put("meH", Math.max(44, b.left.b - mt - g - y));
    var r = b.right.t, foe = h("foe"); put("foeT", r); put("foeH", foe); r += foe + g;
    put("routeT", r); r += h("route") + g;
    var hand = Math.round(108 * b.k), handT = b.right.b - hand; put("handT", handT); put("handH", hand);
    var ph = Math.max(60, handT - g - r); put("promptT", r); put("promptH", ph);
    return ph;
  }

  // ---- what battle.js and the other add-ons ask, wide or not
  A.bands = function () { return wide() ? bands() : O.bands(); };
  A.sync = function () {
    var r = O.sync.apply(this, arguments), w = wide(), de = document.documentElement;
    de.classList.toggle("s19m", w);
    if (w) { BANDS = bands(); setVars(BANDS); } else BANDS = null;
    return r;
  };
  A.frame = function () {
    if (!wide()) return O.frame.apply(this, arguments);
    if (!BANDS) BANDS = bands(); var f = BANDS.field; return { T: f.t, B: f.b, L: f.l, R: f.r, tb: f.t };
  };
  A.dock = function () {
    var r = O.dock.apply(this, arguments); if (!wide()) return r;
    if (!BANDS) { BANDS = bands(); setVars(BANDS); }
    var ph = slots(BANDS), pr = $("prompt"); if (pr) { pr.style.height = ph + "px"; pr.style.maxHeight = ph + "px"; pr.dataset.cap = String(ph); }
    rest(); if (cur && !document.contains(cur)) hide(); return r;
  };

  // ---- 3. the panel: the question, the answers together, the quiet row, then the context. The context's words step down (never under
  // 13 px) until all of it fits; when it still does not, as much as fits shows in whole lines and the page's More opens the rest below it.
  var resting = false, OPEN = null, STEPS = [[1], [0.9], [0.82], [0, 14], [0, 14, 1], [0, 13, 1]];   // a share of the column's size, or a size in px; 1: the panel's spacing drawn closer
  function parts(pr) { return Array.prototype.filter.call(pr.querySelectorAll(".pwrap > .pbody > *"), function (e) { return e.getClientRects().length && +getComputedStyle(e).order >= 4; }); }
  function rest() {
    var pr = $("prompt"), de = document.documentElement; if (!pr) return;
    if (!de.classList.contains("s19m")) { if (pr.classList.contains("s19mRest")) { size(pr, null); pr.classList.remove("s19mRest", "s19mMore", "s19mAll", "s19mTight", "s19mDense"); trim(pr); } return; }
    if (resting) return; resting = true;
    var n = G().pend ? G().pend.n : null, top = pr.scrollTop; if (OPEN !== null && OPEN !== n) OPEN = null;
    var bs = pr.querySelectorAll(ANS), main = null, t = (BANDS || bands()).t;
    Array.prototype.forEach.call(bs, function (b) { if (!main && b.classList.contains("go") && !b.classList.contains("ghost")) main = b; });
    Array.prototype.forEach.call(bs, function (b) { b.classList.toggle("s19mMain", b === main); });
    pr.classList.remove("s19bOpen"); pr.classList.add("s19mRest"); pr.classList.remove("s19mMore", "s19mAll", "s19mTight", "s19mDense"); trim(pr);
    size(pr, (Math.round(16 * t * 10) / 10) + "px");
    var fits = false, over = function () { return pr.scrollHeight > pr.clientHeight + 2; };
    for (var i = 0; i < STEPS.length && !fits; i++) {
      var st = STEPS[i], c = st[0] ? Math.max(14, 15 * t * st[0]) : st[1]; pr.classList.toggle("s19mDense", !!st[2]); de.style.setProperty("--s19m-c", c.toFixed(1) + "px"); fits = !over(); }
    if (!fits) de.style.setProperty("--s19m-c", "14px");
    if (!fits) {
      pr.classList.add("s19mMore"); var m = pr.querySelector(".pmore"); if (m) m.setAttribute("aria-expanded", OPEN !== null ? "true" : "false");
      if (OPEN !== null) { pr.classList.add("s19mAll"); }
      else {
        pr.classList.add("s19mTight"); var foot = pr.getBoundingClientRect().bottom - 6, cut = false;
        parts(pr).sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; }).forEach(function (e) {
          var q = e.getBoundingClientRect(); if (!cut && q.bottom <= foot) return;
          var lh = parseFloat(getComputedStyle(e).lineHeight) || 20, room = Math.floor((foot - q.top - 14) / lh) * lh;
          if (cut || room < lh * 2) e.classList.add("s19mOut"); else { e.classList.add("s19mCut"); de.style.setProperty("--s19m-cut", Math.round(room + 12) + "px"); }
          cut = true; });
      }
    }
    if (pr.scrollTop !== top) pr.scrollTop = top;
    resting = false;
  }
  var ANS = ".pfoot .btns > button:not(#pHint):not(#pUndo):not(.pmore)";
  function trim(pr) { Array.prototype.forEach.call(pr.querySelectorAll(".s19mOut, .s19mCut"), function (e) { e.classList.remove("s19mOut", "s19mCut"); }); }
  // the page's answer fitter (battle.js s19gFit) writes an inline !important size of 11 to 13 px for a narrow column; in the wide panel
  // every answer takes one size, the column's own (a sheet's !important cannot beat an inline one, so it is written inline too)
  function size(pr, px) { Array.prototype.forEach.call(pr.querySelectorAll(ANS), function (b) {
    if (px) { if (b.style.getPropertyValue("font-size") !== px || b.style.getPropertyPriority("font-size") !== "important") b.style.setProperty("font-size", px, "important"); b.dataset.s19m = "1"; }
    else if (b.dataset.s19m) { b.style.removeProperty("font-size"); delete b.dataset.s19m; delete b.dataset.s19g; } }); }
  // More, in the wide panel, opens the rest in the same place and order (the narrow column's More lays the words over the hand)
  addEventListener("click", function (e) { var m = e.target && e.target.closest && e.target.closest("#prompt.s19mRest .pmore"); if (!m) return;
    e.stopPropagation(); e.preventDefault(); OPEN = OPEN === null && G().pend ? G().pend.n : null; $("prompt").scrollTop = 0; rest(); }, true);
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { if (document.documentElement.classList.contains("s19m")) requestAnimationFrame(rest); });
    var watch = function () { var pr = $("prompt"); if (pr) mo.observe(pr, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["style"] }); else setTimeout(watch, 500); };
    watch();
  }

  // ---- 4. the hand card's hover: the card reader's own words and picture, without a click
  var T0 = null, cur = null, cache = {};
  function handCard(el) {
    var v = G().view, hand = (v && v.you && v.you.hand) || [];
    var id = el.getAttribute("data-s19c"); if (id) return hand.filter(function (c) { return String(c.id) === id; })[0] || null;
    var ix = el.getAttribute("data-ix"); if (ix != null && hand[+ix]) return hand[+ix];
    return null;
  }
  function readerFor(c) {   // fills the reader as a click would, copies what it shows, and closes it again without a sound or a focus change
    var key = c.id + "|" + c.name + "|" + (c.dmg || 0) + "|" + (c.ex ? 1 : 0); if (cache[key]) return cache[key];
    var z = $("zoom"); if (!z || !S().zoom) return null;
    var was = z.style.display === "flex"; if (was) return null;
    var fx = window.SFX, fz = fx && fx.zoom, prev = document.activeElement;
    try { if (fz) fx.zoom = function () { }; S().zoom(c, { hand: true }); } catch (e) { } finally { if (fz) fx.zoom = fz; }
    var get = function (id) { var e = $(id); return e && e.style.display !== "none" ? e.innerHTML : ""; };
    var out = { img: ($("zImg") || {}).src || "", name: ($("zName") || {}).textContent || "", cap: get("zCap"), rules: get("zRules"), glos: get("zGlos") };
    z.style.display = "none"; try { G().zoomId = null; G().zoomPick = null; } catch (e) { }
    try { if (prev && prev.focus && document.contains(prev)) prev.focus({ preventScroll: true }); else if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) { }
    if (out.img) cache[key] = out; return out;
  }
  function peekBox() {
    var p = $("s19mPeek"); if (p) return p;
    p = document.createElement("div"); p.id = "s19mPeek"; p.setAttribute("aria-hidden", "true"); p.innerHTML = '<img alt=""><div class="tx"></div>'; document.body.appendChild(p); return p;
  }
  function show(el) {
    var c = handCard(el); if (!c) return hide();
    var r = readerFor(c); if (!r) return hide();
    var p = peekBox(); p.querySelector("img").src = r.img;
    p.querySelector(".tx").innerHTML = '<p class="nm">' + r.name.replace(/[<>&]/g, "") + "</p>" + (r.cap ? '<p class="cap">' + r.cap + "</p>" : "") + '<div class="rl">' + r.rules + "</div>" + (r.glos ? '<div class="gl">' + r.glos + "</div>" : "");
    var b = BANDS || bands(), f = b.field, u = b.t / 1.39, up = document.documentElement.classList.contains("s19cUp");
    // beside the hand, never over it: against the field's right edge, its foot on the field's foot, or above the raised hand's heading
    var bottom = f.b - 10;
    if (up) ["hand", "s19cHand", "s19iAct"].forEach(function (id) { var e = $(id), q = e && e.getClientRects().length ? e.getBoundingClientRect() : null; if (q && q.height && q.top > f.t + 200) bottom = Math.min(bottom, q.top - 10); });
    if (up) bottom = Math.min(bottom, el.getBoundingClientRect().top - 10);
    p.style.right = (b.W - f.r + 10) + "px"; p.style.left = "auto"; p.style.width = Math.min(f.w - 20, Math.round(660 * u)) + "px";
    p.style.top = "auto"; p.style.bottom = (b.H - bottom) + "px"; p.style.display = "flex"; cur = el;
    var room = bottom - b.left.t; p.style.maxHeight = room + "px";
    // the card whole, also in the lower box above a raised hand
    var im = p.querySelector("img"), asp = im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 0.7; im.style.width = Math.floor(Math.min(250 * u, (room - 22 * b.t) * asp)) + "px";
    // its words step down until they all fit (never under 14 px); past that the wheel scrolls them while the pointer rests on the card
    var tx = p.querySelector(".tx"); tx.scrollTop = 0;
    for (var px = 17 * u; ; px -= 1) { px = Math.max(14, px); p.style.setProperty("--s19m-p", px.toFixed(1) + "px"); if (tx.scrollHeight <= tx.clientHeight + 1 || px <= 14) break; }
    // above a raised hand the box is low: there it grows wider, toward the field's left edge, before it scrolls
    if (up) for (var wd = 660; wd < 900 && tx.scrollHeight > tx.clientHeight + 1;) { wd += 60; p.style.width = Math.min(f.w - 20, Math.round(wd * u)) + "px"; }
  }
  function hide() { clearTimeout(T0); T0 = null; cur = null; var p = $("s19mPeek"); if (p) p.style.display = "none"; }
  var SEL = "#s19cHand [data-s19c], #hand img[data-ix], #hand canvas[data-ix], #hand [data-ix]";
  var DOWN = false;
  document.addEventListener("pointerover", function (e) {
    if (e.pointerType !== "mouse" || !document.documentElement.classList.contains("s19m")) return;
    var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (!el || e.buttons || DOWN) return hide();
    if (el === cur) return; clearTimeout(T0);
    T0 = setTimeout(function () { if (DOWN || !G().pend || G().playing || !document.contains(el)) return; show(el); }, 250);
  }, true);
  document.addEventListener("pointerdown", function () { DOWN = true; hide(); }, true);
  ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function () { DOWN = false; }, true); });
  document.addEventListener("pointerout", function (e) { if (!e.relatedTarget) return hide(); var el = e.target && e.target.closest && e.target.closest(SEL); if (el && !el.contains(e.relatedTarget)) hide(); }, true);
  addEventListener("wheel", function (e) { if (!cur) return; if (!document.contains(cur)) return hide(); var tx = peekBox().querySelector(".tx"); if (tx.scrollHeight <= tx.clientHeight + 1) return;
    e.preventDefault(); e.stopPropagation(); tx.scrollTop += e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY; }, { capture: true, passive: false });
  addEventListener("blur", hide);

  window.S19M = { on: function () { return document.documentElement.classList.contains("s19m"); }, wide: wide, bands: function () { return bands(); }, rest: rest };
})();
