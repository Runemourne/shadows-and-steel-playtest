/* Sprint 20, package M0-94 (ui-frontend, number 99_zzzz_s20v_k): two things he does on every turn, in the redesign's game only (S45T.on()).
   1 the choices of a card he has lifted (an Action's price and words, WITHDRAW, the i) stand on open ground near it: S20VK.stand(), called by T.draw (99_zzzz_s20t_touch.js)
   2 on a phone the raised hand comes back by itself in Command, after a card of it has landed, while he has Lift left and a card to deploy
   No rule is known here: what may be deployed is what the question offers. */
(function () {
  "use strict";
  var K = window.S20VK = {}, SEEN = 900;   // SEEN: how long he sees the card where it landed before his hand covers it
  function on() { return !!(window.S45T && S45T.on()); }
  function G() { return window.S45_IN && S45_IN.G; }
  function phone() { return innerHeight < 520; }
  function lap(x, y, w, h, q) { var a = Math.min(x + w, q.l + q.w) - Math.max(x, q.l), b = Math.min(y + h, q.t + q.h) - Math.max(y, q.t); return a > .5 && b > .5 ? a * b : 0; }
  function R(e) { var q = e.getBoundingClientRect(); return { l: q.left, t: q.top, w: q.width, h: q.height }; }
  function list(q) { return Array.prototype.map.call(document.querySelectorAll(q), R); }

  // ---------------------------------------------------------------- 1 where the choices of a lifted card stand
  /* ground is looked for as the round's words look for it (S45VF.endBox): the nearest place free of every card, Base, word, Force Marker and of the Zone track; the open and the closed places of the
     rows are ground. On a full table something gives, in this order (the Studio Lead, 30 Dec 2026): a painting's upper part, a row's name (which goes while a plate lies on it), another unit's name,
     a face-down card's before one that can be read. NEVER: a number, a price, the track, a Force Marker, a Base, a lit target, a button, the line that asks. Each plate stands by itself, the words
     of an Action in ever narrower blocks; where even that finds nothing they go, and the price stays (the i reads the card) */
  var CALL = null, HARD = [], NEVER = 1e8, NAME = 1e6, DARK = 3e4, ROW = 2e4;
  K.stand = function (e, r, uid, aims) { CALL = { e: e, r: r, uid: uid, aims: aims, n: 0 }; lay(); };
  function lay() {
    var e = CALL.e, r = CALL.r, P = S19Q.plan() || { units: [], bases: [] }, gap = phone() ? 5 : 10, z = P.strip, soft = [], t0 = performance.now(), rows = list("#s19bField .row em").filter(function (q) { return q.w; });
    var near = function (a, b) { return Math.abs(a.l - b.l) + Math.abs(a.t - b.t); }, give = function (q, f, of) { if (q) soft.push({ r: q, f: f, of: of }); };
    var no = [{ l: r.l - gap, t: r.t - gap, w: r.w + 2 * gap, h: r.h + 2 * gap }].concat(CALL.aims, S45VF.marks(P), S45VF.words().filter(function (w) { return !rows.some(function (q) { return near(q, w) < 1; }); }), list("#s20tSigns span"));
    if (z) no.push({ l: z.x0, t: z.y0, w: z.x1 - z.x0, h: z.y1 - z.y0 }); rows.forEach(function (q) { give(q, ROW, "row"); });
    P.units.forEach(function (q) {
      var u = q.un.uid, k = u !== CALL.uid && S45T.kept(u); if (!k) return; give(k.art, 0, u);
      if (k.down && !CALL.aims.some(function (a) { return near(a, q) < 8; })) k.no.forEach(function (w) { give(w, DARK, u); });   // its heading and its question marks: nothing to read
      else { no = no.concat(k.no.filter(function (w) { return w !== k.name; })); give(k.name, NAME, u); }
    });
    P.bases.forEach(function (q) { var k = S45T.kept(q.b.uid); if (k) no = no.concat(k.no.length ? k.no : [k.r], k.art || []); });
    /* a phone's bottom row is his plate, his hand and the buttons: they are laid a moment after this, so its ground is never open */
    if (phone()) no.push({ l: 0, t: (S19Q.sizes() || {}).b - 48 || innerHeight - 68, w: innerWidth, h: 99 });
    HARD = no.concat(rows); e.classList.add("s20kApart"); e.style.cssText = ""; K.last = { ms: 0, plates: [] };
    Array.prototype.forEach.call(e.children, function (b) {
      b.classList.remove("bare"); var best = seek(b, r, no, soft); if (!best && b.querySelector("small")) { b.classList.add("bare"); best = seek(b, r, no, soft); } if (!best) best = seek(b, r, no, soft, true); if (!best) return;
      b.style.cssText = "max-width:" + best.kw + "px;left:" + best.x + "px;top:" + best.y + "px"; no.push({ l: best.x - 4, t: best.y - 4, w: best.w + 8, h: best.h + 8 });
      K.last.plates.push({ clear: best.n < NEVER, on: soft.filter(function (s) { return lap(best.x, best.y, best.w, best.h, s.r); }).map(function (s) { return s.of; }) });
    });
    S45T.clearNames(); K.last.ms = Math.round(performance.now() - t0);
  }
  /* the best place for one plate that is free of all it may NEVER lie on; null: there is none. any: the place that lies on the least of it, for a table that leaves nothing */
  function seek(b, r, no, soft, any) {
    var most = Math.round(Math.min(440, innerWidth * .72)), sx = phone() ? 5 : 9, sy = phone() ? 3 : 9, best = null, e = (S19Q.sizes() || {}).safe || {}, x0 = Math.max(5, (e.l || 0) + 3), x1 = innerWidth - Math.max(5, (e.r || 0) + 3);   // never under a phone's notch
    (b.classList.contains("i") ? [most] : [most, 340, 270, 215, 180, 150]).forEach(function (kw, i) {
      if (i && kw >= most) return; b.style.cssText = "left:0;top:0;max-width:" + kw + "px"; var z = R(b), w = Math.ceil(z.w), h = Math.ceil(z.h), x, y, n, j, a, q, N, S, level = function (c) { return c.t < y + h && c.t + c.h > y; };
      for (y = 3; y + h <= innerHeight - 3; y += sy) {
        N = no.filter(level); S = soft.filter(function (s) { return level(s.r); });
        for (x = x0; x + w <= x1; x += sx) {
          for (n = 0, j = 0; j < N.length; j++) { q = N[j]; if (q.l < x + w && q.l + q.w > x) { if (!any) break; n += NEVER + lap(x, y, w, h, q) * 1e3; } }
          if (j < N.length) { x += (Math.ceil((q.l + q.w - x) / sx) - 1) * sx; continue; }   // on to where that one ends
          n += Math.hypot(Math.max(0, r.l - x - w, x - r.l - r.w), Math.max(0, r.t - y - h, y - r.t - r.h)) + Math.abs(x + w / 2 - r.l - r.w / 2) * .1 + i * 8;   // how far from its card
          for (j = 0; j < S.length && !(best && n >= best.n); j++) if ((a = lap(x, y, w, h, S[j].r))) n += S[j].f + a;
          if (!best || n < best.n) best = { n: n, x: x, y: y, w: w, h: h, kw: kw };
        }
      }
    });
    return best;
  }
  /* what was laid after it (the buttons of a large screen, the line) and lies under a plate now: it looks once more */
  function again() {
    var c = CALL; if (!c) return; if (!on() || !c.e.isConnected || c.e.children.length < 2 || !c.e.classList.contains("s20kApart")) { CALL = null; return; } if (c.n > 4) return;
    var late = S45VF.words().filter(function (w) { return !HARD.some(function (h) { return Math.abs(h.l - w.l) + Math.abs(h.t - w.t) + Math.abs(h.w - w.w) + Math.abs(h.h - w.h) < 1; }); });
    if (Array.prototype.some.call(c.e.children, function (b) { var q = R(b); return late.some(function (w) { return lap(q.l, q.t, q.w, q.h, w); }); })) { c.n += 1; lay(); }
  }

  /* what the light's word TARGET keeps off while a Supporter is asked for: the markers, the lines and the buttons, every name and number, and the sign on the target. It stands half on the edge of
     its card (d), below it or above it; a face-down card behind it hides nothing that can be read */
  K.keep = function (uid) {
    var P = S19Q.plan() || { units: [] }, d = phone() ? 4 : 7, out = S45VF.marks(P).concat(S45VF.words());
    P.units.forEach(function (q) {
      var own = q.un.uid === uid, k = S45T.kept(q.un.uid), t, b; if (!k || k.down && !own) return; t = k.r.t + d; b = k.r.t + k.r.h - d;
      k.no.concat(own && k.art || []).forEach(function (w) { var y = Math.max(w.t, t); out.push({ l: w.l, t: y, w: w.w, h: Math.min(w.t + w.h, b) - y }); });
    });
    return out;
  };

  // ---------------------------------------------------------------- 2 the hand comes back
  /* GO: a card of the hand was sent at Command's own question, or was let go where it cannot go (see: he reads why first). LOW: the step in which he lowered the hand himself: there it stays down, until
     he raises it again */
  var GO = null, LOW = "", DOWN = false, WAS = false;
  function step() { var g = G(), v = g && g.view; return v ? v.round + "|" + v.phase : ""; }
  function command(p) { var g = G(); return !!p && p.kind === "deploy" && !!g.view && /^Command/.test(g.view.phase || ""); }
  function ofHand(m) { return !!m && !!m.card && !m.src; }
  function left(p) { return G().view.you.lift > 0 && (p.meta || []).some(function (m) { return ofHand(m) && /^(dep|hide|up)$/.test(m.t); }); }
  function shown(q) { return Array.prototype.some.call(document.querySelectorAll(q), function (e) { return e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; }); }
  function note(i) { var g = G(), p = g && g.pend; if (on() && command(p)) GO = ofHand((p.meta || [])[i]) ? { n: p.n, step: step(), t: 0 } : null; }   // an answer to a question in between (which Base pays) changes nothing
  K.refused = function () { if (on() && command(G().pend)) GO = { n: null, step: step(), t: 0, see: 1600 }; };
  function tick() {
    if (window.S57 && S57.on()) { GO = null; return; }   // M0-57: the hand lies open, so nothing has to come back
    var up =!!(window.S19C && S19C.up); if (up && !WAS) LOW = ""; WAS = up; if (!GO) return; var g = G(), p = g.pend, now = Date.now(), i; if (!on() || !phone() || g.over || GO.step !== step() || LOW === GO.step || S19C.up) { GO = null; return; }
    /* the card still goes, a line is told, another question stands, or he is at something: the hand waits */
    if (!p || p.n === GO.n || !S45_IN.live() || g.playing || (g.queue || []).length || !command(p) || DOWN) { GO.t = 0; return; }
    i = S45T.info(); if (i.held || i.land || i.read || shown("#s20wHeld,#s45Loud.on,#ssm,#s45")) { GO.t = 0; return; } if (!left(p)) { GO = null; return; }
    if (!GO.t) GO.t = now; if (now - GO.t < (GO.see || SEEN)) return; GO = null; K.came = (K.came || 0) + 1; S45_IN.raise(true);
  }
  if (window.S45 && S45.send) { var send = S45.send; S45.send = function (i) { try { note(i); } catch (e) { if (window.console) console.error(e); } return send.apply(this, arguments); }; }
  addEventListener("pointerdown", function () { DOWN = true; }, true); ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function () { DOWN = false; if (GO) GO.t = 0; }, true); });
  /* a press on the raised hand's heading or beside it, or a finger that sweeps it down (which gives the same click), is his own lowering */
  addEventListener("click", function (e) { if (on() && window.S19C && S19C.up && e.target.closest && e.target.closest("#s19cHand,#s19cScrim")) LOW = step(); }, true);
  if (window.SSHooks) SSHooks.on("start", function () { GO = null; LOW = ""; });
  setInterval(function () { try { again(); tick(); } catch (e) { GO = CALL = null; if (window.console) console.error(e); } }, 90);
  K.info = function () { return { go: GO, low: LOW, came: K.came || 0, last: K.last || null }; };
})();
