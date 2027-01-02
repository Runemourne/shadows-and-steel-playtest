/* Sprint 19, package L1 (ui-frontend, number 99_zzzz_s19q): the new look, stage 1: the table.
   docs/plans/sprint19/briefs/Brief_S19_L1_The_New_Look_Stage_1_The_Table_v0.1.md; the lead's words: drafts entries AN, AV, AW and AX.

   The switch: ?newlook=1 beside ?sideways=1 (?newlook=0 turns it off; kept on the device as "ss.newlook"). Off unless set. Read when the
   page opens and at each game's start, never in the middle of a game. It acts only while the sideways table acts (S19A.on()): a phone
   turned upright shows today's upright table, and turned back shows this one.

   What it changes, all of it placing and drawing; every press, drag, question and rule stays the page's own code:
     the ground    edge to edge, dark, with height lines; the Zone strip, the Force Markers and the Bases on it (99_zzzz_s19q_scene.js)
     the units     wide tiles that face the player: the name, the card's art, and Attack, Survivability, Durability, Concealment in a strip
     the Bases     a list for each side that grows from its own corner: 44 px or more each, so a third and a fourth need no new layout; each is
                   one button (the model and its plate) that a card can be dragged onto, and it shows its details on touch and on hover
     the panels    small plates over the ground: the phase, the Mission Track, both sides' counts, the hand, Undo and the action button
   Sizes are the lead's of 22 Dec 2026 (entry AV): on a phone labels 10 px, names 11, deciding numbers 12.5 and up; what answers a touch is
   44 by 44 or more even where it is drawn smaller. A phone is any window under 500 high.
   S19Q.info() is for the proofs. window.S19_ON counts each time this acts, as in every sideways file. */
(function () {
  "use strict";
  var A = window.S19A, SC = window.S19QS; if (!A || !SC) return;
  var $ = function (id) { return document.getElementById(id); }, DE = document.documentElement, KEY = "ss.newlook", LAT = null, was = false, PLAN = null, L = null, EXTRA = null;
  var OLD = { bands: A.bands, sync: A.sync, frame: A.frame, dock: A.dock };
  function I() { return window.S19Q_IN; }
  function G() { return (window.SS && SS.G) || {}; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function act() { window.S19_ON = (window.S19_ON || 0) + 1; }
  function read() { var m = /[?&]newlook=([01])(?:&|$)/.exec(location.search || ""), w = m ? m[1] : null; try { if (w !== null) localStorage.setItem(KEY, w); else w = localStorage.getItem(KEY); } catch (e) { } return w === "1"; }
  LAT = read();
  function on() { return LAT === true && !!I() && A.on(); }

  // ---------------------------------------------------------------- sizes and places (screen pixels)
  /* a 4.5R game: no word of a phone's table under 14 px (99_zzzz_s20v_b.js) */
  function big() { return !!(window.S20VB && window.S45 && S45.on && S45.on()); }
  function word(n) { return (big() ? Math.max(14, n) : n) + "px"; }
  function sizes() {
    var s = OLD.bands().safe, w = innerWidth, h = innerHeight, phone = h < 500, u = phone ? 1 : Math.max(.68, Math.min(w / 1440, h / 900)), mx = Math.max;
    var f = phone ? { lab: 10, nm: h > 400 ? 11.5 : 11, val: 12.5, num: 13.5, ctl: 13, plate: 29, btn: 34, minW: 77, gap: 8, piece: 38 }
      : { lab: mx(11, 14 * u), nm: mx(12, 16 * u), val: mx(13, 19 * u), num: mx(14, 21 * u), ctl: mx(14, 20 * u), plate: 44 * u, btn: mx(44, 46 * u), minW: 142 * u, gap: 12 * u, piece: 66 * u };
    // on a very wide screen the plates keep to a frame no wider than 2.1 times its height, so an eye need not cross the desk
    var fw = phone ? w : Math.min(w, h * 2.1), m = (w - fw) / 2 + 22 * u;
    f.w = w; f.h = h; f.u = u; f.phone = phone; f.safe = s;
    f.l = phone ? mx(s.l, 20) : mx(s.l, m); f.r = w - (phone ? mx(s.r, 20) : mx(s.r, m)); f.t = phone ? s.t : mx(s.t, 20 * u); f.b = h - (phone ? mx(s.b, 20) : mx(s.b, 20 * u)); return phone && big() ? S20VB.sizes(f) : f;
  }
  // the hand on a wide screen: a fan at the middle of the foot; on a phone one plate in the bottom row
  function plan(v) {
    L = sizes(); var p = L.phone, U = L.u, x0 = L.l, x1 = L.r, y0 = p ? L.t + 61 : 26 * U, y1 = p ? L.b - 50 : L.h - 200 * U, baseW = p ? (big() ? 128 : 122) : 228 * U, keep = p ? 0 : 250 * U, G0 = L.gap;
    var me = v.you.bases || [], foe = v.bot.bases || []; if (EXTRA) { me = me.concat(EXTRA.you || []); foe = foe.concat(EXTRA.bot || []); }
    var lanes = { foe: [x0 + keep, x1 - baseW - 8 * U], own: [x0 + baseW + 8 * U, x1 - (p ? 0 : 240 * U)] }, strip = p ? 26 : 62 * U, band = p ? 15 : 34 * U, small = p ? 44 : 60 * U, minB = p ? 44 : 78 * U, out = null, need = {};
    var build = function (minW) {
      var rows = [], add = function (side, where, cards) { var ln = lanes[side], per = Math.max(1, Math.floor((ln[1] - ln[0] + G0) / (minW + G0))), n = Math.ceil(cards.length / per), k = Math.ceil(cards.length / Math.max(1, n)); if (!n) rows.push({ side: side, where: where, cards: [] }); for (var i = 0; i < n; i++) rows.push({ side: side, where: where, cards: cards.slice(k * i, k * (i + 1)), more: i > 0 }); };
      add("foe", "rear", v.bot.rear || []); var A45 = (window.S45 && S45.on()); add("foe", "front", (v.bot.front || []).concat(A45 ? S45.tokens(v, "foe") : [])); rows.push({ strip: 1 }); add("own", "front", (v.you.front || []).concat(A45 ? S45.tokens(v, "own") : [])); add("own", "rear", v.you.rear || []);
      var nc = rows.filter(function (r) { return r.cards && r.cards.length; }).length, nb = rows.filter(function (r) { return r.cards && !r.cards.length; }).length, st1 = strip, bd1 = band, room = y1 - y0 - strip - nb * band, g = p ? 8 : 16 * U, gm = 3;
      if (p && (room - (rows.length - 1) * 3) / Math.max(1, nc) < 44) { st1 = 23; bd1 = 12; gm = 2; room = y1 - y0 - st1 - nb * bd1; }   // the fullest rows on the shortest phone: a tile is never lower than a finger needs
      if (room - (rows.length - 1) * g < small * nc) g = Math.max(gm, (room - small * nc) / (rows.length - 1));
      var free = room - (rows.length - 1) * g, H = Math.min(p ? (L.h > 400 ? 74 : 64) : 126 * U, free / Math.max(1, nc)), bh = bd1 + (nb ? Math.min(p ? 20 : 34 * U, (free - H * nc) * .6 / nb) : 0), y = y0 + (free - H * nc - (bh - bd1) * nb) / 2, S = {}, units = [];
      rows.forEach(function (r) { r.y = y; r.h = r.strip ? st1 : r.cards.length ? H : bh; y += r.h + g; if (r.strip) { S.y0 = r.y; S.y1 = r.y + r.h; return; }
        var ln = lanes[r.side], n = r.cards.length, w = Math.min(p ? H * 2 : H * 1.62, (ln[1] - ln[0] - (A45 ? S45.rowRoom(L) : 0) - G0 * (n - 1)) / Math.max(1, n)), tot = w * n + G0 * (n - 1), mid = Math.min(Math.max(L.w / 2, ln[0] + (A45 ? S45.rowRoom(L) : 0) + tot / 2), ln[1] - tot / 2); r.x0 = ln[0]; r.x1 = ln[1]; r.l = mid - tot / 2; r.r = mid + tot / 2;
        r.cards.forEach(function (c, i) { units.push({ un: c, side: r.side, w: Math.round(w), h: Math.round(H), l: mid - tot / 2 + i * (w + G0), t: r.y }); }); });
      return { rows: rows, units: units, strip: S, H: H, g: g, minW: minW };
    };
    var SL = window.S20P && S20P.on() ? S20P : null;   /* a game of the redesign: ten slots a side, each in one place for the whole match (99_zzzz_s20_places.js, M0-04) */
    var solve = function () { if (SL) { out = SL.build(v, { L: L, lanes: { own: [x0 + baseW + 8 * U, x1 - (p ? 0 : 240 * U)], foe: [x0 + keep, x1 - baseW - 8 * U] }, y0: y0, y1: y1, strip: strip }); return; } var tries = p ? [L.minW, 70, 64, 58, 52] : [L.minW, 118 * U, 100 * U, 86 * U]; for (var i = 0; i < tries.length; i++) { out = build(tries[i]); if (out.H >= small - .5) break; } };
    // your Bases grow up from the lower left, the enemy's down from the upper right; past what its own half holds, a list takes the whole
    // side and the other side's rows move in to make room
    var colT = p ? y0 - 2 : y0 + (window.S19S ? 126 : 98) * U, colB = p ? y1 : L.h - 190 * U, topOwn = 0, botFoe = 0; solve();
    var ownSpan = function () { return [p ? out.strip.y0 - 2 : out.strip.y1 + 16 * U, colB]; }, foeSpan = function () { return [colT, p ? out.strip.y1 + 2 : out.strip.y1 - 4 * U]; };
    var a = ownSpan(), b = foeSpan(), g1 = p ? 5 : 9 * U;
    if (me.length * minB > a[1] - a[0]) { lanes.foe[0] = Math.max(lanes.foe[0], x0 + baseW + 8 * U); topOwn = 1; }
    if (foe.length * minB > b[1] - b[0]) { lanes.own[1] = Math.min(lanes.own[1], x1 - baseW - 8 * U); botFoe = 1; }
    if (topOwn || botFoe) solve(); a = ownSpan(); b = foeSpan(); if (topOwn) a[0] = Math.max(p ? y0 - 2 : y0 + 250 * U, a[1] - me.length * (p ? 58 : 118 * U)); if (botFoe) b[1] = Math.min(p ? y1 : y1 - 200 * U, b[0] + foe.length * (p ? 58 : 118 * U));
    var bases = []; [["own", me, a, x0], ["foe", foe, b, x1 - baseW]].forEach(function (q) { var n = q[1].length, span = q[2][1] - q[2][0], h = Math.min(p ? 70 : 156 * U, span / Math.max(1, n)), y = q[0] === "own" ? q[2][1] - h * n : q[2][0]; q[1].forEach(function (x, i) { bases.push({ b: x, side: q[0], l: Math.round(q[3]), t: Math.round(y + h * i), w: Math.round(baseW), h: Math.round(Math.max(p ? 44 : 44, h - g1)) }); }); });
    var pc = SL && !p && window.S20PC && S20PC.on(); if (pc) out.aims = S20PC.bases(bases, L);   /* a PC: each plate under its art, inside the rails (99_zzzz_s20x_pc.js, M0-91) */
    if (SL && p) SL.bases(bases, { own: [out.strip.y0 - 2, colB], foe: [colT, out.strip.y1 + 2] }, { own: x0, foe: x1 - baseW }, baseW);
    var sx = p ? 96 : 0; out.strip.x0 = p ? x0 + baseW + 8 : Math.max(lanes.own[0], L.w - x1 + baseW + 8 * U); out.strip.x1 = p ? x1 - baseW - 8 : L.w - out.strip.x0; if (pc) S20PC.track(out.strip);
    out.bases = bases; out.y0 = y0; out.y1 = y1; out.lanes = lanes; return out;
  }
  // what the other sideways files read as "the columns": the field between the plates, the hand's own place on the right
  function bands() {
    var b = OLD.bands(), l = sizes(), U = l.u, rc = function (x, t, r, z) { return { l: Math.round(x), t: Math.round(t), r: Math.round(r), b: Math.round(z), w: Math.round(r - x), h: Math.round(z - t) }; };
    var hand = l.phone ? rc(l.l + 252, l.b - 44, l.r - 178, l.b) : rc(l.w / 2 - 470 * U, l.h - 172 * U, l.w / 2 + 470 * U, l.h - 2);
    return { k: hand.h / 108, W: l.w, H: l.h, safe: b.safe, strip: rc(l.l, l.t, l.r, l.t), left: rc(l.l, l.t, l.l + 124, l.b), field: rc(l.l, l.t + (l.phone ? 52 : 26 * U), l.r, l.phone ? l.b - 50 : l.h - 178 * U), right: hand, s19q: true };
  }

  // ---------------------------------------------------------------- what the page asks (patches_99_zzzz_s19q_table.py)
  function vars() {
    var st = DE.style, f = sizes(), px = function (k, n) { st.setProperty("--q-" + k, (Math.round(n * 100) / 100) + "px"); };
    ["lab", "nm", "val", "num", "ctl", "plate", "btn", "l", "t"].forEach(function (k) { px(k, f[k]); }); px("r", f.w - f.r); px("b", f.h - f.b); px("rules", f.phone ? 14 : Math.max(15, 18 * f.u)); st.setProperty("--q-u", String(f.u)); st.setProperty("--q-u1", String(Math.max(1, f.u))); px("px", f.phone ? 0 : Math.max(0, Math.min(340 * f.u, f.w - f.r - Math.max(f.safe.r, 22 * f.u)))); st.setProperty("--q-ts", String((parseFloat(getComputedStyle(DE).getPropertyValue("--ts")) || 1) * Math.max(1, f.u))); DE.classList.toggle("s19qP", f.phone); DE.classList.toggle("s19qD", !f.phone); var ok = window.S19I_TBL; if (ok) ok["own" + f.w + "x" + f.h] = ok["foe" + f.w + "x" + f.h] = true;
  }
  var B = null;
  A.bands = function () { return on() ? (B = B && B.W === innerWidth && B.H === innerHeight ? B : bands()) : OLD.bands(); };
  A.sync = function () {
    var o = on(), r = OLD.sync.apply(this, arguments); B = null;
    if (o !== was) { was = o; DE.classList.toggle("s19q", o); if (o) { window.__S19EL = innerHeight < 500 ? 58 : 54; SC.start(I()); } else { delete window.__S19EL; SC.stop(); leave(); } }
    if (o) { act(); window.__S19EL = innerHeight < 500 ? 58 : 54; vars(); SC.start(I()); } return r;
  };
  A.frame = function () { if (!on()) return OLD.frame.apply(this, arguments); var f = A.bands().field; return { T: f.t, B: f.b, L: f.l, R: f.r, tb: f.t }; };
  A.dock = function () { var r = OLD.dock.apply(this, arguments); if (on()) { var p = $("prompt"); if (p) { p.style.height = p.style.maxHeight = ""; } try { place(); } catch (e) { } later(); } return r; };

  function layout(v) {
    act(); I().set(); var c = I().camera, list = [];
    I().atRest(function () { PLAN = ((window.S45 && S45.on()) && window.S45F) ? S45F.closeUp(plan(S45F.held(v))) : plan(v); var P = PLAN;
      P.units.forEach(function (q) { if (q.un.away) return; var p = SC.at(q.l + q.w / 2, q.t + q.h / 2), k = SC.ppu(p), un = q.un; list.push({ uid: un.uid, u: un, x: p.x, z: p.z, s: 1, side: q.side, type: un.hidden && !un.cls ? "contact" : "card", tok: { q: 1, w: q.w, h: q.h, tw: q.w / k, th: q.h / k, form: "s19b", r: { l: q.l, t: q.t, r: q.l + q.w, b: q.t + q.h } } }); });
      P.bases.forEach(function (q) { var m = model(q), p = SC.at(m.x, m.y); if (q.b.stand) return; list.push({ uid: q.b.uid, u: q.b, x: p.x, z: p.z, s: 1, side: q.side, type: "base", tok: { q: 1, r: { l: q.l, t: q.t, r: q.l + q.w, b: q.t + q.h } } }); });
      P.scene = SC.draw({ strip: P.strip, back: back(P), you: v.you.marker, foe: v.bot.marker, Z: v.Z || 5, piece: ((window.S45 && S45.on()) ? .85 : 1) * Math.min(L.piece, strip0(P) + 2.2 * P.g), line: L.phone ? 1.2 : 1.8 * L.u, still: !!(G().skip || !G().started || (window.SS && SS.PREF && SS.PREF.motion === false) || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)), bases: P.bases.map(function (q) { return Object.assign(model(q), { kind: q.b.kind, foe: q.side === "foe", dev: !!q.b.dev }); }) });
      if (P.places) S20P.ground(P, L, SC);
      ["front", "rear"].forEach(function (k) { var r = rowRect(k); I().ROWZ[k] = SC.at(L.w / 2, (r.t + r.b) / 2).z; });
      I().frontGap({ l: Math.round(P.strip.x0), t: Math.round(P.strip.y0), r: Math.round(P.strip.x1), b: Math.round(P.strip.y1) }); });
    var S = window.S19B; S.plan = { u: PLAN.units[0] ? PLAN.units[0].w : 0, h: PLAN.H, n: PLAN.units.length, room: { l: L.l, t: PLAN.y0, r: L.r, b: PLAN.y1 }, bands: [], over: false }; S.basePos = {}; PLAN.bases.forEach(function (q) { S.basePos[q.b.uid] = { x: q.l + q.w / 2, y: q.t + q.h / 2, tile: true }; });
    field(v); later(); return list;
  }
  // the back of each side's Frontline, on the screen: where the Force Marker's light ends (Sprint 19 L2)
  function back(P) { var f = function (s) { return P.rows.filter(function (r) { return r.side === s && r.where === "front"; }); }, o = f("own"), e = f("foe"), z = o[o.length - 1]; return { own: Math.round(z.y + z.h), foe: Math.round(e[0].y) }; }
  function strip0(P) { return P.strip.y1 - P.strip.y0; }
  function model(q) { if (q.up) return { x: q.ax, y: q.ay, size: Math.min(112 * L.u, q.aw * .8) }; var s = L.phone ? Math.min(46, q.h * .94) : Math.min(112 * L.u, q.h * .8), out = L.phone ? s * .56 : q.w * .24; return { x: q.side === "own" ? q.l + out : q.l + q.w - out, y: q.t + q.h * (L.phone ? .54 : .52), size: s }; }
  function rowRect(k) { if (!PLAN) return null; var rs = PLAN.rows.filter(function (r) { return r.side === "own" && r.where === k; }), a = rs[0], z = rs[rs.length - 1], g = L.phone ? 3 : 7 * L.u; if (a.places) return { l: a.x0, r: a.x1, t: a.y - g, b: a.y + a.h + g }; return { l: a.x0, r: a.x1, t: k === "front" && !a.cards.length ? PLAN.strip.y0 + 4 : a.y - g, b: z.y + z.h + g }; }
  function rect(o) { return o && o.qr ? o.qr : null; }
  function baseAt(x, y) { if (!PLAN) return null; var O = I().O(); for (var i = 0; i < PLAN.bases.length; i++) { var q = PLAN.bases[i]; if (x >= q.l && x <= q.l + q.w && y >= q.t && y <= q.t + q.h) return O[q.b.uid] || null; } return null; }

  // ---------------------------------------------------------------- a unit's tile
  function shape(o, e) {
    var t = e.tok; if (!t || !t.q) { if (o.qr) { o.qr = null; o.mesh.renderOrder = o.glow.renderOrder = o.ring.renderOrder = 0; o.mesh.visible = o.glow.visible = true; o.mesh.rotation.x = o.glow.rotation.x = -Math.PI / 2 + .03; o.tkKey = o.key = ""; o.mesh.scale.set(1, 1, 1); o.glow.scale.set(1, 1, 1); } return false; }
    o.qr = t.r; o.glow.renderOrder = 4.35; o.mesh.renderOrder = 4.4; o.ring.renderOrder = 4.42;   /* the tiles stand on the ground over the strip and its light; the Force Markers (5) and what happens (9) over them */ o.ring.visible = o.shadow.visible = false; o.mesh.visible = o.glow.visible = e.type !== "base"; if (e.type === "base") { o.tw = o.th = 0; o.qr = t.r; return true; }
    var el = -window.__S19EL * Math.PI / 180, dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), fk = I().faceKey(e), u = e.u, PAD = L.phone ? 7 : 11 * L.u, key = ["q", ((window.S45 && S45.on()) && window.S20F) && e.type !== "contact" ? (S20F.images[u.key] ? "p" : "s") + (u.attached ? "+" : "") : "", fk, t.w, t.h, dpr, u.pin ? 1 : 0, u.gen || "", L.nm, e.type === "contact" && window.S45 && S45.on() ? (u.dmg || 0) + (u.ex ? "x" : "") : ""].join("|"), full = t.w + 2 * PAD, tall = t.h + 2 * PAD;
    o.tw = t.tw; o.th = t.th; o.mesh.rotation.x = o.glow.rotation.x = el; o.mesh.scale.set(t.tw * full / t.w / 1.3, t.th * tall / t.h / (1.3 * 480 / 280), 1); o.glow.scale.set(t.tw / 1.3, t.th / (1.3 * 480 / 280), 1);
    if (o.tkKey === key) { o.key = fk; return true; }
    var c = document.createElement("canvas"); c.width = Math.ceil(full * dpr); c.height = Math.ceil(tall * dpr); var g = c.getContext("2d"); g.scale(c.width / full, c.height / tall); g.translate(PAD, PAD); var info = tile(g, u, e, t.w, t.h);
    var T3 = window.THREE, tx = new T3.CanvasTexture(c), old = o.mesh.material.map; tx.generateMipmaps = false; tx.minFilter = tx.magFilter = T3.LinearFilter; o.mesh.material.map = tx; o.mesh.material.needsUpdate = true; if (old && old !== I().noiseTex && !(window.S20Y && S20Y.swap(o, e, old))) old.dispose(); o.tkKey = key; o.key = fk; o.tokInfo = info; o.mesh.userData.pad = PAD; return true;
  }
  var RJ = "700 %px Rajdhani, sans-serif";
  function fit(g, s, w, hi, lo) { var z = hi; g.font = RJ.replace("%", z); while (z > lo && g.measureText(s).width > w) { z -= .5; g.font = RJ.replace("%", z); } return z; }
  var MARK = { atk: "M4 20 19 5M11 4h9v9", surv: "M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6z", dur: "M2 5h20v14H2zM5 12h4l2-4 3 8 2-4h3", conc: "M3 12c4-6 14-6 18 0-4 6-14 6-18 0zM4 20 20 4" };
  function mark(g, k, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = 2.6; g.lineJoin = g.lineCap = "round"; g.stroke(new Path2D(MARK[k])); g.restore(); }
  function tile(g, u, e, w, h) {
    if ((window.S45 && S45.on()) && window.S20F) { var f45 = S20F.draw(g, u, e, w, h, L); if (f45) return f45; }
    var foe = e.side === "foe", U = L.u, un = e.type === "contact", ed = foe ? "#f0694f" : "#6fc3f2", f = (G().faces || {})[u.name] || {}, dur = +u.dur || 0, dmg = un ? 0 : +u.dmg || 0, left = Math.max(0, dur - dmg), ex = !!u.ex && !un, th = L.phone ? 3 : 4 * U, i;
    var cut = L.phone ? 6 : 10 * U, path = function (d) { g.beginPath(); g.moveTo(d, d); g.lineTo(w - cut - d * .4, d); g.lineTo(w - d, cut + d * .4); g.lineTo(w - d, h - d); g.lineTo(cut + d * .4, h - d); g.lineTo(d, h - cut - d * .4); g.closePath(); };
    // the piece: its shadow on the ground, its thickness, its face
    g.save(); g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 9 * U * (window.devicePixelRatio || 1); g.shadowOffsetY = 5 * U * (window.devicePixelRatio || 1); path(0); g.fillStyle = "#05080a"; g.fill(); g.restore();
    if (!ex) { g.save(); g.translate(0, th); path(0); g.fillStyle = foe ? "#7a2f22" : "#2c5f7c"; g.fill(); g.translate(0, -1); path(0); g.fillStyle = "#05080a"; g.fill(); g.restore(); }
    g.save(); path(0); g.clip(); var sh = Math.round(L.val * 1.32), pic = h - sh, img = I().IMG[f.id || u.id], tp = I().TPL[u.cls || f.cls] || I().TPL.JOINT;
    g.fillStyle = un ? "#231311" : tp[0]; g.fillRect(0, 0, w, h);
    if (un) { g.strokeStyle = "#4c241c"; g.lineWidth = 4 * U; for (i = -h; i < w; i += 11 * U) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } if (pic > 38) { g.fillStyle = "#ffb8a8"; g.font = RJ.replace("%", pic * .62); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", w / 2, pic * .6); } }
    else if (img) { var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max(w / iw, (pic + 2) / ih), dw = iw * k, dh = ih * k; if (ex) g.filter = "grayscale(1) brightness(.52)"; if (u.hidden) g.globalAlpha = .5; try { g.drawImage(img, (w - dw) / 2, Math.min(0, (pic - dh) * .34), dw, dh); } catch (er) { } g.filter = "none"; g.globalAlpha = 1; }
    var gr = g.createLinearGradient(0, 0, 0, pic); gr.addColorStop(0, "rgba(6,10,12,.9)"); gr.addColorStop(.36, "rgba(6,10,12,.4)"); gr.addColorStop(.52, "rgba(6,10,12,0)"); gr.addColorStop(.8, "rgba(6,10,12,0)"); gr.addColorStop(1, "rgba(6,10,12,.55)"); g.fillStyle = gr; g.fillRect(0, 0, w, pic);
    var sheen = g.createLinearGradient(0, 0, w, h); sheen.addColorStop(0, "rgba(255,255,255,.13)"); sheen.addColorStop(.4, "rgba(255,255,255,0)"); g.fillStyle = sheen; g.fillRect(0, 0, w, pic);
    // the numbers: always Attack, Survivability, Durability, Concealment; no attack is a dash
    var K45 = (window.S45 && S45.on()), cw = w / (K45 ? 3 : 4), vals = [], F = { atk: ["rgba(150,82,22,.72)", "#ffb868"], surv: ["#0a1215", "#9fd4f0"], dur: ["#0a1215", "#d9e0dc"], conc: ["rgba(22,96,68,.62)", "#92e2ba"] }, minPx = 99, hp = L.phone || w < 120 * U, nar = L.phone && w < 74;   // nar: a very full row's narrow tile: the four numbers keep their places and colours without the small signs, and the side is told by the edge
    g.fillStyle = "#070c0e"; g.fillRect(0, pic, w, sh);
    (K45 ? ["atk", "dur", "conc"] : ["atk", "surv", "dur", "conc"]).forEach(function (k, n) { var has = k !== "atk" || I().hasAtk(u), v = un ? "?" : k === "atk" ? (has ? String(+u.atkn || 0) : "\u2013") : k === "dur" ? (hp ? String(left) : left + "/" + dur) : String(u[k] == null ? "\u2013" : u[k]);
      g.fillStyle = F[k][0]; g.fillRect(cw * n, pic, cw, sh); if (n) { g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(cw * n, pic, 1, sh); }
      var ic = nar ? 0 : L.val * .76, z = fit(g, v, cw - ic - (nar ? 1 : 4 * U), L.val, 11), tw = g.measureText(v).width, x = nar ? cw * n + (cw - tw) / 2 - 2 * U : cw * n + (cw - ic - 2 * U - tw) / 2; minPx = Math.min(minPx, z); if (!nar) mark(g, k, x, pic + sh / 2 - ic / 2, ic, un || !has ? "#7d8a8d" : F[k][1]); g.fillStyle = k === "dur" && dmg ? "#ff9a86" : has ? "#fff" : "#9aa6a8"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(v, x + ic + 2 * U, pic + sh / 2 + .5); vals.push(k + ":" + v); });
    g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(0, pic, w, 1);
    // the name, on one line or two, with the side's own shape before it: a square for yours, a diamond for the enemy
    var nm = un ? "UNKNOWN" : String((K45 && S45.shortName(u.name, u)) || u.name || "").toUpperCase(), sq = nar ? 0 : L.nm * .56, nx = nar ? 3 : 4 * U + sq + 3 * U, av = w - nx - cut * .7, z1 = fit(g, nm, av, L.nm, L.phone ? 10 : 11), lines = [nm], cy = 2 * U + L.nm * .55;
    if (g.measureText(nm).width > av && nm.indexOf(" ") > 0) { var ws = nm.split(" "), c2 = Math.ceil(ws.length / 2); lines = [ws.slice(0, c2).join(" "), ws.slice(c2).join(" ")]; z1 = Math.min(fit(g, lines[0], av, L.nm, 10), fit(g, lines[1], av, L.nm, 10)); g.font = RJ.replace("%", z1); }
    var most = nar ? w - nx - 5 : av + cut * .7, whole = lines.every(function (t) { return g.measureText(t).width * (nar ? .84 : 1) <= most; });   // a long name on a narrow tile is drawn a little closer, never cut
    g.save(); g.shadowColor = "#000"; g.shadowBlur = 4 * (window.devicePixelRatio || 1); g.fillStyle = ex ? "#c3cccc" : "#fff"; g.textAlign = "left"; g.textBaseline = "middle"; lines.forEach(function (t, n) { g.fillText(t, nx, cy + n * z1 * .98 + .5, most); }); g.fillStyle = ed; g.translate(4 * U + sq / 2, cy); if (foe) { g.rotate(Math.PI / 4); g.scale(.86, .86); } g.fillRect(-sq / 2, -sq / 2, sq, sq); g.restore();
    // damage, then the states, as words on their own plates
    var chip = null, band = null, top = cy + (lines.length - .5) * z1 + 3 * U, ch = L.val * 1.12; if (dmg && !nar) { g.font = RJ.replace("%", L.val); var s = "\u2212" + dmg, bw = Math.max(L.val * 1.55, g.measureText(s).width + 6 * U), by = pic - ch - 2; chip = { x: w - bw - 3 * U, y: by, w: bw, h: ch, t: s }; g.fillStyle = "#a5261a"; g.fillRect(chip.x, by, bw, ch); g.strokeStyle = "#ff9a86"; g.lineWidth = 1; g.strokeRect(chip.x + .5, by + .5, bw - 1, ch - 1); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, chip.x + bw / 2, by + ch / 2 + .5); }
    var st = []; if (!un) { if (ex) st.push("EXHAUSTED"); if (u.pin) st.push("PINNED"); if (u.hidden) st.push("FACE DOWN"); if ((window.S45 && S45.on())) S45.states(u, st); }
    if (st.length) {   // on one plate when they fit at 10 px or more, else one plate for each, stacked
      var room = w - 4 * U - (chip && chip.y + ch > pic - L.lab * 1.4 ? chip.w + 4 * U : 0); g.font = RJ.replace("%", L.lab); var one = st.join(" \u00b7 "), ls = g.measureText(one).width <= room - 6 * U ? [one] : st.slice().reverse(), z3 = L.lab, bh = z3 * 1.24;
      ls.forEach(function (t2, n) { var tw2 = g.measureText(t2).width + 8 * U, y3 = pic - bh * (n + 1) - 1 - n, x3 = 2 * U; g.fillStyle = "#d8b66a"; g.fillRect(x3, y3, tw2, bh); g.fillStyle = "#1a1408"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(t2, x3 + 4 * U, y3 + bh / 2 + .5); band = { x: x3, y: y3, w: tw2, h: bh * ls.length, px: z3, room: room }; }); }
    g.restore();
    // the lit edge
    var eg = g.createLinearGradient(0, 0, 0, h); eg.addColorStop(0, ex ? "#8d9a9e" : foe ? "#ff9a82" : "#a6defa"); eg.addColorStop(1, ex ? "#4c575b" : foe ? "#9c4030" : "#3b7da2"); path(.6 * U); g.strokeStyle = eg; g.lineWidth = L.phone ? 1.2 : 1.7 * U; g.stroke();
    return { chip: chip, bandText: band, nameH: L.nm * 1.2, picH: Math.max(8, pic - L.nm * 1.2 - 1), numY: pic, w: w, h: h, name: nm, nameFits: whole, namePx: z1, fields: ["atk", "surv", "dur", "conc"], values: vals, numPx: minPx, states: st, dmg: dmg, left: left, dur: dur, atk: I().hasAtk(u), form: "s19b", q: 1 };
  }

  // ---------------------------------------------------------------- the words on the ground: rows, Zones, Bases
  var SVG = { dur: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + MARK.dur + '"/></svg>', surv: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + MARK.surv + '"/></svg>', sup: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM4 5l16 14M20 5 4 19"/></svg>' };
  function box(l, t, w, h) { return "left:" + Math.round(l) + "px;top:" + Math.round(t) + "px;width:" + Math.round(w) + "px;height:" + Math.round(h) + "px"; }
  function field(v) {
    if (!v) return; if (!PLAN) return; var el = $("s19bField"); if (!el) { el = document.createElement("div"); el.id = "s19bField"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); }
    var P = PLAN, S = P.strip, Z = v.Z || 5, fr = A.bands().field, box = function (l, t, w, h) { return "left:" + Math.round(l - fr.l) + "px;top:" + Math.round(t - fr.t) + "px;width:" + Math.round(w) + "px;height:" + Math.round(h) + "px"; }, h = '<div class="rt" style="' + box(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0) + '">', z;
    for (z = 1; z <= Z; z++) { var a = P.scene.zones[z - 1], y = v.you.marker === z, f = v.bot.marker === z; h += '<div class="z' + (y ? " yo" : "") + (f ? " fo" : "") + '" style="left:' + Math.round(a.l - S.x0) + "px;width:" + Math.round(a.r - a.l) + 'px"><span>Z' + z + "</span>" + (f ? '<i class="mf" title="Enemy Force Marker"></i>' : "") + (y ? '<i class="mo" title="Your Force Marker"></i>' : "") + "</div>"; }
    h += "</div>"; if (v.contact) h += '<b class="ct" style="left:' + Math.round((L.phone ? S.x1 - 62 : S.x1 - 110 * L.u) - fr.l) + "px;top:" + Math.round((L.phone ? L.t + 46 : S.y1 + 2) - fr.t) + 'px">CONTEST \u00b7 YOURS ' + esc(v.you.strength) + " \u00b7 ENEMY " + esc(v.bot.strength) + ((window.S45 && S45.on()) ? S45.strengthFrom(v) : "") + "</b>";
    if (P.places) h += S20P.names(P, L, box);
    P.rows.forEach(function (r) { if (r.strip || r.places) return; var nm = r.where === "front" ? "FRONTLINE" : "REAR AREA", who = r.side === "own" ? "YOUR " : "ENEMY ", lim = (window.S45 && S45.on()) ? S45.rowCount(v, r) : r.where === "front" && v.limit ? (r.cards.length || 0) + " OF " + v.limit : "";
      if (!r.cards.length) h += '<div class="row own band ' + r.side + r.where + '" style="' + box(r.x0, r.y, r.x1 - r.x0, r.h) + '"><em>' + who + nm + (lim ? " \u00b7 " + lim : "") + "</em></div>";
      else h += '<div class="row ' + r.side + r.where + '" style="' + box(r.x0, r.y, r.x1 - r.x0, r.h) + '">' + (r.l - r.x0 > (L.phone ? 62 : 84 * L.u) && !r.more ? "<em>" + nm + (lim ? "<br>" + lim : "") + "</em>" : "") + "</div>"; });
    var bx = "left:" + fr.l + "px;top:" + fr.t + "px;width:" + fr.w + "px;height:" + fr.h + "px"; if (el.dataset.qb !== bx) { el.dataset.qb = bx; ["left", "top", "width", "height"].forEach(function (k, i) { el.style.setProperty(k, [fr.l, fr.t, fr.w, fr.h][i] + "px", "important"); }); }
    if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } if ((window.S45 && S45.on())) S45.drawTokens(P); if ((window.S45 && S45.on()) && window.S20F) S20F.rows(P, L); bases(P);
  }
  function bases(P) {
    var el = $("s19qBases"); if (!el) { el = document.createElement("div"); el.id = "s19qBases"; document.body.appendChild(el); }
    var h = P.bases.map(function (q) { var b = q.b, left = Math.max(0, (+b.dur || 0) - (+b.dmg || 0)), seg = "", i, low = !q.up && q.h < (L.phone ? 74 : 84 * L.u), nm = (window.S45 && S45.on()) ? S45.basePlate(b) : esc(b.name); for (i = 0; i < (+b.dur || 0); i++) seg += '<i class="' + (i < left ? "on" : "lost") + '"></i>';
      return '<button type="button" class="qB ' + q.side + (b.dev ? " dev" : "") + (low ? " low" : "") + (q.up ? " up" : "") + (window.S45VJ ? S45VJ.baseClass(b) : "") + '" ' + (b.stand ? "data-stand" : "data-s19base") + '="' + esc(b.uid) + '" style="' + box(q.l, q.t, q.w, q.h) + ";--bw:" + Math.round(q.h * 1.14) + "px" + (q.css || "") + '" aria-label="' + esc(b.name + ", " + (b.kind || "Base") + ". Durability " + left + " of " + (b.dur || 0) + (b.dev ? ", devastated" : "") + (window.S45VJ ? S45VJ.baseSays(b) : "") + ". Supply " + (b.sup || 0) + ". Press to read.") + '">' + (window.S45VJ ? S45VJ.basePic(b, q.side) : window.S19S ? S19S.basePic(b, q.side) : "") + '<span class="p"><b class="n">' + nm + "</b>" + (low && L.phone ? "" : '<em class="k">' + esc((window.S45 && S45.on()) ? S45.baseKind(b) : b.dev ? "DEVASTATED" : b.kind || "Base") + "</em>") + '<span class="seg">' + seg + '</span><span class="v"><span' + (b.dmg ? ' class="hurt"' : "") + ">" + SVG.dur + left + "/" + (b.dur || 0) + "</span><span>" + SVG.sup + (b.sup || 0) + "</span>" + (L.phone || (window.S45 && S45.on()) ? "" : "<span>" + SVG.surv + (b.surv == null ? "\u2013" : b.surv) + "</span>") + "</span></span></button>"; }).join(""); if (window.S19S) S19S.place(P.aims || P);
    if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; if (P.places) S20P.tight(el, P); tipFor(null); }
    if (!el._q) { el._q = 1; el.addEventListener("mouseover", function (e) { var b = e.target.closest(".qB"); if (b) tipFor(b); }); el.addEventListener("mouseleave", function () { tipFor(null); }); el.addEventListener("focusin", function (e) { tipFor(e.target.closest(".qB")); }); el.addEventListener("focusout", function () { tipFor(null); }); }
  }
  // a Base's details beside it, while the mouse rests on it (a press opens the page's own reader, by touch and by mouse)
  function tipFor(b) {
    var el = $("s19qTip"), id = b && (b.dataset.s19base || b.dataset.stand), q = id && PLAN && PLAN.bases.filter(function (x) { return x.b.uid === id; })[0]; if (!q || !matchMedia("(hover:hover)").matches || document.body.classList.contains("dragging")) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement("div"); el.id = "s19qTip"; el.setAttribute("role", "tooltip"); document.body.appendChild(el); }
    var x = q.b, left = Math.max(0, x.dur - (x.dmg || 0)); el.innerHTML = (window.S45 && S45.on()) ? S45.baseTip(x, q.side) : "<b>" + esc(x.name) + "</b><em>" + esc((q.side === "own" ? "Your " : "Enemy ") + (x.kind || "Base")) + "</em><dl><dt>Durability</dt><dd>" + left + " of " + x.dur + "</dd><dt>Survivability</dt><dd>" + esc(x.surv) + "</dd><dt>Concealment</dt><dd>" + esc(x.conc) + "</dd><dt>Supply here</dt><dd>" + esc(x.sup || 0) + (x.stock ? " of " + x.stock : "") + "</dd>" + (x.restock ? "<dt>Gains each round</dt><dd>+" + esc(x.restock) + "</dd>" : "") + "</dl>" + (x.dev ? "<p>Devastated.</p>" : "") + "<p>Press to read the whole card.</p>";
    el.hidden = false; var r = el.getBoundingClientRect(), g = 10; var own = q.side === "own", desk = own ? q.l - r.width - g : q.l + q.w + g; el.style.left = Math.round(q.up && desk >= 8 && desk + r.width <= innerWidth - 8 ? desk : own ? q.l + q.w + g : q.l - r.width - g) + "px";   /* on a PC over the desk, where it covers no card */ el.style.top = Math.round(Math.max(8, Math.min(innerHeight - r.height - 8, q.t + q.h / 2 - r.height / 2))) + "px";
  }

  // ---------------------------------------------------------------- the plates
  function hud(v) {
    act(); var b = window.S19B;
    var c = I().counts, who = function (s) { return window.S19S ? S19S.who(s) : ""; }; $("foe").innerHTML = '<div class="s19bC foe" aria-label="The enemy\'s counts">' + who("foe") + c(v.bot, 0) + "</div>";
    $("you").innerHTML = '<button type="button" class="sbtn s19bC own" aria-expanded="false" aria-label="Your counts: Homefront ' + v.you.hf + ", Supply " + v.you.sup + ", ISR " + v.you.isr + '. Tap for all the numbers and piles, both sides">' + who("own") + c(v.you, 1) + '<span class="mo" aria-hidden="true">MORE \u203a</span></button>'; field(v); later();
  }
  // the hand raised on a phone: one row of the page's own faces, as large as fit, over the ground between the two rows of plates
  function hand(put, n) {
    if (!L) L = sizes(); var p = L.phone, w0 = L.r - L.l, w = Math.min(p ? 146 : 210 * L.u, Math.floor((w0 - 12) / n) - 6), top = L.t + (p ? 3 : L.h * .3), foot = p ? L.b - 49 : L.b, ch = w * 480 / 280; if (ch > foot - top - 54) { ch = foot - top - 54; w = ch * 280 / 480; }
    w = Math.max(p ? 92 : 120, w); ch = w * 480 / 280; var W = Math.min(w0, n * (w + 6) + 12); put("upL", (L.w - W) / 2); put("upW", W); put("upT", foot - ch - 54); put("upH", ch + 54); put("cw", w); put("ch", ch);
  }
  // styles set on the page's own pieces, inline and important, and taken off when the new look stops acting
  var MARKED = [];
  function put(e, css, seen) { if (!e) return; seen.push(e); var w = e._s19q || {}, k; for (k in w) if (!(k in css)) e.style.removeProperty(k); for (k in css) if (e.style.getPropertyValue(k) !== css[k] || e.style.getPropertyPriority(k) !== "important") e.style.setProperty(k, css[k], "important"); e._s19q = css; }
  function clean(keep) { MARKED.forEach(function (e) { if (keep.indexOf(e) >= 0) return; for (var k in e._s19q || {}) e.style.removeProperty(k); e._s19q = null; e.classList.remove("qSheet"); }); MARKED = keep; }
  function shown(e) { return !!e && getComputedStyle(e).display !== "none"; }
  function at(l, t, w, h) { return { position: "fixed", left: Math.round(l) + "px", top: Math.round(t) + "px", width: Math.round(w) + "px", height: h == null ? "auto" : Math.round(h) + "px", right: "auto", bottom: "auto", margin: "0", "max-width": "none", "max-height": "none", "min-width": "0", "min-height": "0", transform: "none", "box-sizing": "border-box" }; }
  var SHORT = { action: "CHOOSE AN ACTION", deploy: "DEPLOY YOUR CARDS", reaction: "DO YOU REACT?", ready_select: "READY YOUR CARDS", repair: "REPAIR YOUR CARDS", ready: "REPAIR YOUR CARDS", arrange: "ARRANGE YOUR ROWS", maneuver: "MOVE YOUR MARKER", discard: "CHOOSE CARDS TO DISCARD", target: "CHOOSE A TARGET", reposition: "ARRANGE YOUR ROWS" };
  function el(id, tag, html, host) { var e = $(id); if (!e) { e = document.createElement(tag || "div"); e.id = id; if (html) e.innerHTML = html; (host || document.body).appendChild(e); } return e; }
  function text(e, t) { if (e.textContent !== t) e.textContent = t; }

  // the plates of this file's own: the phase (press: the question whole), the menu's sign, the battle log's button, the question's line
  function plates() {
    var ph = $("s19qPhase"); if (!ph) { ph = el("s19qPhase", "button", "<b></b><span></span>"); ph.type = "button"; ph.setAttribute("aria-haspopup", "dialog"); ph.addEventListener("click", function (e) { e.stopPropagation(); if (L && L.phone) ask(DE.classList.contains("s19qSheet") ? "shut" : "ask"); else if ($("stepT")) $("stepT").click(); });
      el("s19qMn", "span", '<svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'); var lg = el("s19qLog", "button", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/></svg>'); lg.type = "button"; lg.setAttribute("aria-label", "Battle log"); lg.title = "Battle log"; lg.addEventListener("click", function (e) { e.stopPropagation(); I().log(); }); var sy = el("s19qSay", "div"); sy.setAttribute("aria-hidden", "true"); }
    var g = G(), v = g.view; if (!v) return; var pd = g.pend, live = !!(pd && !g.playing), foe = !!(live && pd.kind === "reaction" && !(pd.whom && pd.whom.mine)), sw = document.querySelector("#stepT .sw"), sn = document.querySelector("#stepT .sn"), who = sw ? sw.textContent.trim() : "", h = "<i>R" + esc(v.round) + "/" + esc(v.last) + "</i> " + esc(v.phase || "");
    if (ph.dataset.h !== h) { ph.firstChild.innerHTML = h; ph.dataset.h = h; }
    if (!live && who && !/^(you|both)/i.test(who)) foe = !window.S19U || /^ENEMY/.test(S19U.side(who, "")); ph.classList.toggle("foe", foe); DE.classList.toggle("s19qFoe", foe);
    text(ph.lastChild, ended() ? "THE GAME IS OVER" : live ? (foe ? "ENEMY\u2019S TURN \u00b7 " : "YOUR TURN \u00b7 ") + (pd.kind === "discard" ? "DISCARD" : g.sel ? S45VF_ACTION(pd, g.sel) || (window.S20P && S20P.asks(pd, g.sel) ? "CHOOSE ITS SLOT" : "CHOOSE ITS TARGET") : ((window.S45 && S45.on()) && S45.kindWord(pd)) || SHORT[pd.kind] || "CHOOSE") : window.S19U ? S19U.side(who, sn && sn.textContent) : (/^you/i.test(who) ? "YOUR TURN" : who ? "ENEMY\u2019S TURN" : "") + (sn && sn.textContent ? " \u00b7 " + sn.textContent.trim().toUpperCase() : "")); if (L && L.phone && big()) text(ph.lastChild, ph.lastChild.textContent.split(" \u00b7 ")[0]);   /* what is asked stands in the question's own line under it */ if (window.S19U) S19U.fit(ph);
    ph.setAttribute("aria-label", ph.textContent + ". Press for " + (L.phone ? "the whole question" : "the steps of the round"));
    var none = window.S19S && S19S.says ? S19S.says() : "", ins = document.querySelector("#prompt .instr, #prompt .tgh"), note = $("pNote"), fd = $("feed"), c = window.S45W && S45W.sayLine ? S45W.sayLine(live) : null, t = c != null ? c : live && none ? none : live && ins ? ins.classList.contains("tgh") && window.S45T && S45T.on() ? "" : ins.textContent : g.playing && fd && fd.lastElementChild ? fd.lastElementChild.textContent.replace(/^[\u25a0\u25c6\s]+/, "") : note ? note.textContent : ""; text($("s19qSay"), L.phone ? t.replace(/\s+/g, " ").trim() : "");
  }
  // what stands open over the table on a phone: null (as the question wants), "ask" or "shut"
  var OPEN = null, OPENN = null;
  function listed() { var p = $("prompt"); return !!(p && p.querySelector(".pbody .rlist button")); }
  function ask(k) { OPEN = k; OPENN = G().pend ? G().pend.n : null; act(); place(); }
  function links(open) {
    var b = $("s19qLinks"); if (!open) { if (b) b.hidden = true; return; } if (!b) { b = el("s19qLinks", "div", '<button type="button" data-q="stepT">STEPS</button><button type="button" data-q="log">LOG</button><button type="button" data-q="bWin">HOW TO WIN</button><button type="button" data-q="pHint">HINT</button><button type="button" data-q="shut" aria-label="Close">\u2715</button>'); b.className = "qLinks";
      b.addEventListener("click", function (e) { var q = e.target.closest("button"); if (!q) return; e.stopPropagation(); var k = q.dataset.q; ask("shut"); if (k === "log") I().log(); else if (k !== "shut" && $(k)) $(k).click(); }); }
    b.hidden = false; b.querySelector('[data-q="pHint"]').hidden = !$("pHint"); return b;
  }
  // on a wide screen a press on a card of the fan reads that card; on a phone it raises the hand (the page's own press)
  document.addEventListener("click", function (e) { if (!on() || !L || L.phone || DE.classList.contains("s19cUp")) return; var r = e.target.closest && e.target.closest("#s19cHand [data-s19c]"); if (!r) return; e.stopPropagation(); e.preventDefault(); var all = (G().view.you.hand || []).filter(function (c) { return !c.held; }), i = Array.prototype.indexOf.call(r.parentNode.children, r), c = all[i] && all[i].id === r.dataset.s19c ? all[i] : all.filter(function (x) { return x.id === r.dataset.s19c; })[0]; if (c) (window.S45T && S45T.on()) ? S45T.tapHand(c, i) : SS.readCard(c, i); }, true);   /* M0-51: a click on a card of the hand on a PC takes it up, as a tap does */

  // where the question's pieces stand. A phone: the action button at the lower right, Undo beside it, the other answers in the hand's place
  // when no card can be played (else on a small sheet above the bottom row), the whole question on the phase plate's press.
  // Wider: the column at the right (the css); only its top is set here.
  var busy = false, raf = 0;
  // the word TARGET stands under its card; in a phone's close rows it would lie on the next row's names, so there it stands on the picture, over the state's plate
  function targets() { if (((window.S45 && S45.on()) && window.S45F)) return S45F.targets(PLAN, L); if (!L || !L.phone || !PLAN) return; Array.prototype.forEach.call(document.querySelectorAll("#tplates span"), function (s) { var x = parseFloat(s.style.left), y = parseFloat(s.style.top), q = PLAN.units.filter(function (q) { return Math.abs(q.l + q.w / 2 - x) < 3 && Math.abs(q.t + q.h + 2 - y) < 5; })[0]; s.style.transform = q && q.h < 60 ? "translate(-50%," + Math.round(-L.val * 1.32 - 16) + "px)" : ""; s.style.padding = q && q.w < 60 ? "1px 2px" : ""; }); }
  function ended() { var g = G(); return !!g.over && !g.playing && !(g.queue && g.queue.length); }   // the game is over and its last moves have been played out
  function later() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; try { place(); } catch (e) { if (window.console) console.error(e); } }); }
  function place() {
    if (window.S45W && S45W.still() && L && G().view) { plates(); return; }   /* M0-52a */
    if (busy || !on() || !G().view) { if (!on() && MARKED.length) clean([]); return; } busy = true; try {
      if (!L) L = sizes(); var p = $("prompt"), body = p.querySelector(".pbody"), wrap = p.querySelector(".pwrap"), foot = p.querySelector(".pfoot"), row = foot && foot.querySelector(".btns"), hd = $("s19cHand"), seen = [], n = G().pend ? G().pend.n : null, U = L.u, equal = !!(window.S19U && S19U.choices(p)) || !!(window.S45T && S45T.even()); targets(); if (window.S19U) { S19U.line(); S19U.how(p); }
      if (OPEN !== null && OPENN !== n) OPEN = null; plates(); if (window.S20VB) S20VB.fit(PLAN, L); var g = 8, rq = !!(G().pend && /^ready/.test(G().pend.kind || "")), isOpen = L.phone && (OPEN === "ask" || (OPEN === null && !rq && listed()) || ended() && !(window.S45 && S45.on())), brief = L.phone && !isOpen && listed(), all = Array.prototype.filter.call(p.querySelectorAll(isOpen || !L.phone ? ".pfoot button" : ".pfoot button, .pbody button[data-i]"), shown).filter(function (b) { return !brief || !b.closest(".rlist"); }), undo = $("pUndo"), hint = $("pHint"), main = equal ? null : all.filter(function (b) { return b.classList.contains("s19cAct"); })[0], ans = all.filter(function (b) { return b !== main && b.id !== "pUndo" && b.id !== "pHint"; });
      if (!L.phone) {
        links(false); var fb = PLAN ? PLAN.bases.filter(function (q) { return q.side === "foe"; }).reduce(function (m, q) { return Math.max(m, q.t + q.h); }, 0) : 0, pt = Math.max(PLAN ? PLAN.strip.y1 + 12 * U : L.h * .45, fb + 10 * U); DE.style.setProperty("--q-pT", Math.round(pt) + "px");
        if (hd) { var rs = hd.querySelectorAll(".ls [data-s19c]"), k = rs.length, cw = Math.round(150 * U), st = Math.min(cw * .86, (900 * U - cw) / Math.max(1, k - 1)); DE.style.setProperty("--q-cw", cw + "px"); DE.style.setProperty("--q-ch", Math.round(cw * 480 / 280) + "px");
          Array.prototype.forEach.call(rs, function (r, i) { var o = i - (k - 1) / 2; put(r, { "--qx": String(Math.round(o * st)), "--qy": String(Math.round((o * o * (k > 7 ? 2.4 : 4.4)) * U)), "--qr": String(Math.round(o * Math.min(4, 22 / Math.max(1, k)) * 10) / 10) }, seen); }); }
        clean(seen); return;
      }
      var by = L.b - 44, l = L.l, r = L.r, me = document.querySelector("#you .s19bC"), x = r, list = listed(), over = ended();
      put(p, { position: "fixed", left: "0px", top: "0px", width: "0px", height: "0px", "max-height": "none", "min-height": "0", display: "block", padding: "0", margin: "0", transform: "none", "z-index": "7" }, seen); put(wrap, { position: "static", display: "block", height: "auto", "min-height": "0", "max-height": "none", margin: "0", padding: "0", overflow: "visible", transform: "none" }, seen);
      if (foot) put(foot, { position: "static", display: "block", margin: "0", padding: "0", height: "auto", "max-height": "none", overflow: "visible", visibility: "visible", transform: "none" }, seen); if (row) put(row, { position: "static", display: "block", margin: "0", padding: "0", transform: "none" }, seen);
      if (hint) put(hint, { display: "none" }, seen);
      /* M0-57, the redesign's phone: LIST and UNDO are squares, the hand lies open between the counts and them (99_zzzz_s20z_hand.js), and any other answer takes the hand's place while it stands there */
      var fan = !!(window.S57 && S57.on()), sq = fan ? all.filter(function (b) { return b.classList.contains("s20zSq") && b !== undo; })[0] : null, uwd = fan ? 44 : 58; if (sq) { if (main === sq) main = null; ans = ans.filter(function (b) { return b !== sq; }); }
      if (main) { var ml = (window.S45V && S45V.word ? S45V.word(main) : main.textContent.trim()).length, mw = ml > 22 ? 184 : ml > 15 ? 164 : ml > 12 ? 136 : 108; x -= mw; put(main, at(x, by, mw, 44), seen); x -= g; }
      if (fan) [equal ? null : undo, sq].forEach(function (b) { if (!b || !shown(b)) return; x -= 44; put(b, at(x, by, 44, 44), seen); x -= b === undo && sq ? 6 : g; }); else
      if (undo && shown(undo) && !equal) { if ((window.S45W && S45W.on())) x = Math.min(x, r - 164 - g); x -= 58; put(undo, at(x, by, 58, 44), seen); x -= g; }
      var ml2 = me ? me.getBoundingClientRect().right + g : l + 200, uw = 0; if (undo && shown(undo) && equal) { put(undo, at(ml2, by, uwd, 44), seen); uw = uwd + g; ml2 += uw; }   /* equal answers: Undo stands before them, never in the ending answer's place */
      var room = x - ml2, canPlay = false; if (!fan) try { canPlay = window.S19C.info().playable.length > 0 && !(window.S45T && S45T.ways && S45T.ways()); } catch (e) { }
      var inline = ans.length && !canPlay && ans.length * 84 + (ans.length - 1) * g <= room, sheetT = L.t + 48, sheetB = by - 6;
      var need = 108, side = !inline && canPlay && ans.length ? Math.min(ans.length, Math.floor((room - need) / (76 + g))) : 0, low = side === ans.length ? ans : [];   // the answers that fit there, all or none
      if (low.length) { var lw = Math.min(low.some(function (b) { return b.textContent.trim().length > 15; }) ? 122 : 112, (room - need) / low.length - g); low.forEach(function (b, i) { put(b, Object.assign(at(x - (low.length - i) * (lw + g) + g, by, lw, 44), { visibility: "visible", "font-size": word(lw < 92 ? 12 : 13) }), seen); }); room -= low.length * (lw + g); }
      // Ready and Repair: each unit carries its cost and is pressed where it stands; READY ALL and the whole list stand in the bottom row, so no card is under the list until it is asked for
      var lb = $("s19sList"); if (brief || (list && !over)) { if (!lb) { lb = document.createElement("button"); lb.type = "button"; lb.id = "s19sList"; lb.setAttribute("aria-haspopup", "true"); lb.addEventListener("click", function (e) { e.stopPropagation(); ask(DE.classList.contains("s19qSheet") ? "shut" : "ask"); }); document.body.appendChild(lb); }
        var rl = p.querySelector(".pbody .rlist"), one = $("mAll") || (rl.querySelectorAll("button").length === 1 ? rl.querySelector("button") : null), lt = isOpen ? "CLOSE" : "LIST"; lb.hidden = false; if (lb.textContent !== lt) { lb.textContent = lt; lb.setAttribute("aria-expanded", String(isOpen)); lb.setAttribute("aria-label", isOpen ? "Close the list" : "The whole list, with each cost"); }
        var HW = 84, fits = !(one && brief) || room - 56 - g - HW - g >= 84; lb.hidden = !fits;   // beside Undo there is no room for it: the phase plate opens the list too
        if (fits) { x -= 56; lb.style.cssText = "left:" + Math.round(x) + "px;top:" + Math.round(by) + "px;width:56px;height:44px"; x -= g; room -= 56 + g; } if (brief) put(rl, { overflow: "visible", "max-height": "none" }, seen);
        if (one && brief) { var ow = Math.min(190, room - HW - g); x -= ow; put(one, Object.assign(at(x, by, ow, 44), { visibility: "visible", "white-space": "normal", "line-height": "1.05", "text-align": "center", margin: "0", padding: "2px 6px", "font-size": word(ow < 100 ? 12 : ow < 150 ? 13 : 15) }), seen); x -= g; room -= ow + g; } } else if (lb) lb.hidden = true;
      // a card in hand is chosen (or none can be played) and its answers are too long for the hand's place: they take the whole bottom row, so no unit lies under them
      var pick = !inline && !low.length && ans.length > 0 && (G().sel != null || G().selT != null || document.body.classList.contains("dragging") || !canPlay || ans.some(function (b) { return /^cancel/i.test(b.textContent.trim()); })) && (x - l - uw) / ans.length - g >= 104; if (pick && uw) put(undo, at(l, by, 58, 44), seen); DE.classList.toggle("s19qPick", pick); if (pick) room = 0;
      DE.classList.toggle("s19qNoDock", !!inline); DE.classList.toggle("s19qSlim", !inline && room < 240); if (fan) S57.room(ml2, x, by, ans.length > 0 || over, all.length > 0); else if (hd && !DE.classList.contains("s19cUp")) put(hd, { left: Math.round(ml2) + "px", width: Math.round(Math.max(84, room)) + "px" }, seen);
      var F45 = ((window.S45 && S45.on()) && window.S45F) && S45F.foot(main ? ans.concat(main) : ans, ml2, r, by); if (F45) F45.forEach(function (q) { put(q[0], Object.assign(at(0, by, 0, 44), q[1]), seen); });
      else if (inline) { var aw = (room - (ans.length - 1) * g) / ans.length, own = window.S45T && S45T.widths ? S45T.widths(ans, room, g) : null, ax = ml2; ans.forEach(function (b, i) { put(b, Object.assign(own ? at(ax, by - S45T.tall(b), own[i], 44 + 2 * S45T.tall(b)) : at(ml2 + i * (aw + g), by, aw, 44), { visibility: "visible" }), seen); if (own) ax += own[i] + g; }); }   /* M0-88d */
      else if (pick) { var pl = l + uw, pw = (x - pl - (ans.length - 1) * g) / ans.length; ans.forEach(function (b, i) { var n = b.textContent.trim().length; put(b, Object.assign(at(pl + i * (pw + g), by, pw, 44), { visibility: "visible", "white-space": "normal", "line-height": "1.05", "font-size": word(n * 6.2 > (pw - 16) * 2 ? 10 : 12) }), seen); }); }
      else if (ans.length && !low.length) {   // as many columns as it takes for all of them to stand whole above the bottom row: nothing here scrolls, for WebKit cuts a fixed piece to a scrolling box round it
        var wmax = Math.max.apply(0, ans.map(function (b) { return b.textContent.trim().length; })), maxR = Math.max(1, Math.floor((sheetB - sheetT) / 50)), cols = Math.max(Math.min(3, ans.length), Math.ceil(ans.length / maxR)), cw = Math.min(Math.max(116, Math.min(230, wmax * 6.4 + 26)), (r - l) / cols - 6), rows = Math.ceil(ans.length / cols);
        ans.forEach(function (b, i) { var ro = Math.floor(i / cols), co = i % cols, inRow = Math.min(cols, ans.length - ro * cols); put(b, Object.assign(at(r - inRow * (cw + 6) + co * (cw + 6) + 6, sheetB - (rows - ro) * 50 + 6, cw, 44), { visibility: "visible" }), seen); }); }
      var why = $("s19lWhy"); if (why && why.textContent.trim()) put(why, Object.assign(at(r - 300, L.t + 45, 300, 15), { visibility: "visible", display: "block", "text-align": "right", overflow: "visible", "white-space": "nowrap", "font-size": "12px", "line-height": "15px", padding: "0", background: "none", border: "0", "z-index": "3" }), seen);
      // the question's own words and lists
      var open = isOpen; body.classList.toggle("qSheet", open);
      if (open) { var small = list && !over && PLAN, bw = small ? 310 : Math.min(360, (r - l) * .5), right = list || over, bx = right ? r - bw : l, lk = links(!small), ownT = small ? rowRect("front").t : 0, bh = small ? Math.max(150, Math.min(sheetB, ownT + 4) - sheetT) : sheetB - sheetT - 44; put(body, Object.assign(at(bx, sheetT, bw, bh), Object.assign({ display: "block", visibility: "visible" }, small ? { height: "auto", "max-height": Math.round(bh) + "px" } : {})), seen); if (lk) lk.style.cssText = "position:fixed;margin:0;z-index:7;left:" + Math.round(bx) + "px;top:" + Math.round(sheetB - 45) + "px;width:" + Math.round(bw) + "px"; }
      else { links(false); put(body, { position: "fixed", left: "-1200px", top: "0px", width: "360px", height: "200px", overflow: "visible", visibility: "hidden" }, seen); }
      DE.classList.toggle("s19qSheet", open);
      var sy = $("s19qSay"); if (sy && PLAN && ((window.S45 && S45.on()) && window.S20F)) S20F.sayAt(sy, PLAN, L, l + 2, r); else if (sy) sy.style.cssText = "left:" + Math.round(l + 2) + "px;top:" + Math.round(L.t + 45) + "px;max-width:" + Math.round((G().view.contact && PLAN ? PLAN.strip.x1 - 134 : r - 4) - l) + "px";
      clean(seen); if (big()) S20VB.floor(all);
    } finally { busy = false; }
  }
  if (window.MutationObserver) { var mo = new MutationObserver(function () { if (on()) { act(); if (L && G().view) { try { place(); } catch (e) { } } later(); } }), pr0 = $("prompt"); if (pr0) mo.observe(pr0, { childList: true, subtree: true }); }
  setInterval(function () { try { if (was && on()) later(); } catch (e) { } }, 350);
  function leave() { clean([]); if ($("s19sList")) $("s19sList").hidden = true; OPEN = null; ["s19qBases", "s19qTip"].forEach(function (i) { var e = $(i); if (e) { e.innerHTML = ""; delete e.dataset.h; } }); var f = $("s19bField"); if (f) { f.innerHTML = ""; delete f.dataset.h; delete f.dataset.qb; f.removeAttribute("style"); } PLAN = null; if (window.S20P) S20P.leave(); }

  function relatch() { var v = read(); if (v !== LAT) { LAT = v; setTimeout(function () { try { if (SS.applyPrefs) SS.applyPrefs(); } catch (e) { } }, 0); } }
  if (window.SSHooks) SSHooks.on("start", relatch);
  /* a lifted card with no target to choose: the plate says what follows (M0-88f; the redesign alone) */
  function S45VF_ACTION(p, key) { var l = window.S45T && S45T.on() && p.meta ? p.meta.filter(function (m) { return m && (m.src === key || m.card === key); }) : []; return l.length && !l.some(function (m) { return m.dst; }) && l.some(function (m) { return m.t === "ab"; }) ? "CHOOSE ITS ACTION" : l.length && l.every(function (m) { return m.t === "effect"; }) ? "PLAY THIS CARD" : ""; }
  window.S19Q = { place: place, on: on, layout: layout, shape: shape, rect: rect, baseAt: baseAt, rowRect: rowRect, hud: hud, field: field, hand: hand, plan: function () { return PLAN; }, sizes: function () { return L; }, chosen: function () { return LAT === true; }, stand: function (x) { EXTRA = x; if (I()) I().sync(); }, info: function () { return { on: on(), plan: PLAN, sizes: L }; } };
})();
