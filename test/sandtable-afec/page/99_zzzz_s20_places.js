/* Sprint 20, package M0-04 (ui-frontend): the ten slots. A game of the redesign on the sideways table (S45.on() and S19Q.on()), and no other.

   His words (drafts entry DI): "Each player has 10 slots on their side of the Battlefield. 5 slots in their Frontline and 5 slots in their Rear Area."
   Each slot is a place on the table. The rules know a card's row and no more; which of the row's five places it stands in is kept here, for both
   sides, and holds: a card that comes, goes or falls moves no other. Every place has its box for the whole match (it depends on the screen alone).

     free     an open well in the sand with a dashed edge in the side's colour (a unit's sign is dashed on a map while its place is only planned)
     taken    the card stands in the well
     closed   hatched both ways, as severely restricted ground is on a map: this Zone lets fewer cards stand in front

   S19Q.plan() (99_zzzz_s19q_table.js) asks here for the rows. The rows are set like bricks: the Rear Area half a place aside, and each row's name in
   the half place that leaves. S20P.info() is for the proofs. */
(function () {
  "use strict";
  var ORDER = [3, 2, 4, 1, 5], SHUT = { own: [5, 1, 4, 2, 3], foe: [1, 5, 2, 4, 3] }, KIN = { you: "own", bot: "foe" }, EDGE = { own: "#9adcfb", foe: "#ff9a82" };
  var P = window.S20P = {}, MAP = { own: {}, foe: {} }, GEO = null, MESH = null, KEY = "", TEX = null;
  function I() { return window.S19Q_IN; }
  function U45() { return window.S45 && S45.on && S45.on(); }
  P.on = function () { return !!(U45() && window.S19Q && S19Q.on()); };

  // ---------------------------------------------------------------- where the twenty places are: the screen alone says it
  function geometry(L, o) {
    if (!L.phone && window.S20PC && S20PC.on()) return S20PC.rows(L);   // a PC: inside the table's rails (99_zzzz_s20x_pc.js, M0-91)
    var p = L.phone, U = L.u, gx = p ? 5 : 12 * U, gy = p ? 4 : 10 * U, gs = p ? 5 : 15 * U, name = p ? 67 : 84 * U, wide = Math.min(o.lanes.own[1] - o.lanes.own[0], o.lanes.foe[1] - o.lanes.foe[0]);
    var H = Math.floor(Math.min(p ? 74 : 140 * U, (o.y1 - o.y0 - o.strip - 2 * gs - 2 * gy) / 4)), W = Math.floor(Math.min(H * (p ? 2.3 : 1.62), (wide - name - 4 * gx) / 5)), all = 5 * W + 4 * gx, half = p ? wide - all : Math.min((W + gx) / 2, wide - all);
    var y = Math.round(o.y0 + (o.y1 - o.y0 - o.strip - 2 * gs - 2 * gy - 4 * H) / 2), g = { W: W, H: H, gx: gx, gy: gy, rows: [], boxes: { own: { front: [], rear: [] }, foe: { front: [], rear: [] } } };
    var row = function (side, where, top, way) {   // way: which side of the screen's middle the row leans to
      var ln = o.lanes[side], l = Math.round(Math.max(ln[0], Math.min(ln[1] - all, L.w / 2 - all / 2 + way * half / 2))), other = Math.round(Math.max(ln[0], Math.min(ln[1] - all, L.w / 2 - all / 2 - way * half / 2)));
      if (Math.abs(l - other) < half - 1) l = way > 0 ? Math.min(ln[1] - all, other + half) : Math.max(ln[0], other - half); l = Math.round(l);
      g.rows.push({ side: side, where: where, y: top, h: H, x0: ln[0], x1: ln[1], l: l, r: l + all }); for (var n = 0; n < 5; n++) g.boxes[side][where].push({ n: n + 1, l: Math.round(l + n * (W + gx)), t: top, w: W, h: H });
    };
    row("foe", "rear", y, -1); row("foe", "front", Math.round(y + H + gy), 1); g.y0 = y + 2 * H + gy + gs; g.y1 = g.y0 + o.strip; row("own", "front", Math.round(g.y1 + gs), -1); row("own", "rear", Math.round(g.y1 + gs + H + gy), 1); return g;
  }

  // ---------------------------------------------------------------- which card stands where
  /* MAP: for each side, a card's own name for the rules (an Away token has none: its card's number and which of them it is) and its place.
     SNAP: the map as it stood at each question, by the question's number: Undo goes back to an earlier question, and the map with it.
     WISH: the place he let a card go over or tapped, until the card stands there. TRADE: two cards of his that change places across the rows */
  var SNAP = {}, LAST = -1, WISH = null, TRADE = null;
  function copy(m) { return JSON.parse(JSON.stringify(m)); }
  function pend() { return (I() && I().G().pend) || null; }
  function limits(s, where) { var n = where === "front" ? s.limit : s.rear_limit; return n ? Math.min(5, n) : 5; }
  function cardsOf(v, k, where) {
    var seen = {}; return (v[k][where] || []).concat(where === "front" ? S45.tokens(v, KIN[k]) : []).map(function (c) { var key = c.uid; if (c.away) { key = "away|" + c.id; seen[key] = (seen[key] || 0) + 1; key += "|" + seen[key]; } return { c: c, key: key }; });
  }
  function settle(v) {
    var p = pend(); if (p && p.n < LAST && SNAP[p.n]) { MAP = copy(SNAP[p.n]); WISH = TRADE = null; } if (p) LAST = p.n;   // he took a step back
    ["you", "bot"].forEach(function (k) {
      var side = KIN[k], was = MAP[side], now = {}, late = [], used = { front: {}, rear: {} }, left;
      ["front", "rear"].forEach(function (where) { cardsOf(v, k, where).forEach(function (q) { var w = was[q.key]; if (w && w.where === where && !used[where][w.n]) { used[where][w.n] = 1; w.id = q.c.id || w.id; now[q.key] = w; } else late.push({ q: q, where: where, was: w }); }); });
      left = Object.keys(was).filter(function (key) { return !now[key]; }).map(function (key) { return Object.assign({ key: key }, was[key]); });   // the places somebody has just left
      late.forEach(function (x) {
        var U = used[x.where], shut = closed(side, limits(v[k], x.where), U), key = x.q.key, n = 0, free = function (i) { return i && !U[i]; }, take = function (test) { if (!n) left.forEach(function (e) { if (!n && e.where === x.where && free(e.n) && test(e)) n = e.n; }); };
        if (side === "own" && TRADE && TRADE[key] && TRADE[key].where === x.where) n = TRADE[key].n;
        else if (side === "own" && WISH && WISH.where === x.where && (WISH.uid ? WISH.uid === key : !x.was) && free(WISH.n)) { n = WISH.n; WISH = null; }
        if (!x.was) take(function (e) { return e.id && e.id === x.q.c.id; });   // an Operator that leaves gives its token its place; one that comes home to the Frontline takes its token's
        if (x.was) take(function (e) { return late.some(function (y) { return y.q.key === e.key && y.where === x.was.where; }); });   // two cards that change rows at once
        if (!x.was) take(function (e) { return !late.some(function (y) { return y.q.key === e.key; }) && !/^away/.test(e.key + key) && left.length === 1; });   // an upgrade stands where the card it takes over stood
        if (!n) n = ORDER.filter(function (i) { return !U[i] && !shut[i]; })[0] || ORDER.filter(function (i) { return !U[i]; })[0] || 5;
        U[n] = 1; now[key] = { where: x.where, n: n, id: x.q.c.id };
      });
      MAP[side] = now;
    });
    if (TRADE && Object.keys(TRADE).every(function (u) { return MAP.own[u] && MAP.own[u].where === TRADE[u].where; })) TRADE = null;
  }
  // at each question: the map is kept under its number, and a wish that led nowhere is forgotten
  function kept() { var p = pend(); if (!p || !P.on()) return; if (WISH && p.n > WISH.q && /^(action|deploy|arrange)$/.test(p.kind)) WISH = null; if (TRADE && Date.now() - TRADE_AT > 4000) TRADE = null; SNAP[p.n] = copy(MAP); delete SNAP[p.n - 80]; LAST = p.n; }
  var TRADE_AT = 0;
  if (window.SSHooks) { SSHooks.on("start", function () { MAP = { own: {}, foe: {} }; SNAP = {}; LAST = -1; WISH = TRADE = null; }); SSHooks.on("pending", function () { if (pend() && pend().n < LAST && SNAP[pend().n] && P.on()) I().sync(); kept(); }); }
  // the places this Zone shuts: as many as it takes away, from the row's ends inward, and only where nothing stands
  function closed(side, limit, used) { var out = {}, n = 5 - limit; SHUT[side].forEach(function (i) { if (n > 0 && !used[i]) { out[i] = 1; n--; } }); return out; }

  // ---------------------------------------------------------------- the rows, as S19Q.plan() draws them
  P.build = function (v, o) {
    var L = o.L, g = GEO = geometry(L, o), rows = [], units = []; settle(v);
    g.rows.forEach(function (r) {
      var k = r.side === "own" ? "you" : "bot", cards = cardsOf(v, k, r.where), used = {}, B = g.boxes[r.side][r.where];
      cards.forEach(function (q) { var m = MAP[r.side][q.key], b = B[m.n - 1]; used[m.n] = q.c; units.push({ un: q.c, side: r.side, w: b.w, h: b.h, l: b.l, t: b.t, n: m.n, where: r.where }); });
      var shut = closed(r.side, limits(v[k], r.where), used); r.cards = cards.map(function (q) { return q.c; }); r.more = false; r.limit = limits(v[k], r.where);
      r.places = B.map(function (b) { var c = used[b.n]; return Object.assign({ where: r.where, uid: c ? c.uid : null, away: c && c.away ? c.name : null, kind: c ? "taken" : shut[b.n] ? "closed" : "free" }, b); });
      rows.push(r); if (r.side === "foe" && r.where === "front") rows.push({ strip: 1, y: g.y0, h: g.y1 - g.y0 });
    });
    return { rows: rows, units: units, strip: { y0: g.y0, y1: g.y1 }, H: g.H, g: L.phone ? 8 : 16 * L.u, minW: g.W, places: true };
  };

  // ---------------------------------------------------------------- the ground of the twenty places: one flat picture under the cards, square to the camera
  function path(g, q, cut, d) { var x = q.l + d, y = q.t + d, r = q.l + q.w - d, b = q.t + q.h - d, c = cut + d * .4; g.beginPath(); g.moveTo(x, y); g.lineTo(r - c, y); g.lineTo(r, y + c); g.lineTo(r, b); g.lineTo(x + c, b); g.lineTo(x, b - c); g.closePath(); }
  function well(g, q, side, L) {
    /* at rest the places are quiet, so that the cards stand out and the sand table shows through (the project lead, 30 Dec 2026): a tint of 12 in 100,
       and the dashed edge and the hatch at 35 in 100. A place a card may go to is lit by the page's own light, while the card is held */
    var U = L.phone ? 1 : Math.max(1, L.u), cut = L.phone ? 6 : 10 * L.u, i, s;
    g.save(); path(g, q, cut, 0); g.clip(); g.fillStyle = "rgba(14,11,6," + TINT + ")"; g.fillRect(q.l, q.t, q.w, q.h); g.globalAlpha = QUIET;
    if (q.kind === "closed") {
      s = L.phone ? 9 : 15 * L.u; [["#140d05", 1], ["#f2dcae", 0]].forEach(function (c) {   // each line has a dark one under it: it reads on sand and on rock
        g.strokeStyle = c[0]; g.lineWidth = L.phone ? 1 : 1.5 * U; g.beginPath(); for (i = -q.h; i < q.w + q.h; i += s) { g.moveTo(q.l + i, q.t + c[1] * U); g.lineTo(q.l + i + q.h, q.t + q.h + c[1] * U); g.moveTo(q.l + i, q.t + c[1] * U); g.lineTo(q.l + i - q.h, q.t + q.h + c[1] * U); } g.stroke(); });
      g.restore(); g.save(); g.globalAlpha = QUIET; path(g, q, cut, .5); g.strokeStyle = "#140d05"; g.lineWidth = 1 * U; g.stroke(); g.restore(); return;
    }
    g.restore(); if (q.kind === "taken") return;
    g.save(); g.globalAlpha = QUIET; path(g, q, cut, .8 * U); g.setLineDash(L.phone ? [7, 4] : [12 * L.u, 7 * L.u]); g.strokeStyle = EDGE[side]; g.lineWidth = L.phone ? 1.6 : 2.2 * U; g.stroke(); g.restore();
  }
  var TINT = .12, QUIET = .35;
  P.ground = function (plan, L, SC) {
    if (!I() || !window.THREE) return; var T = window.THREE, S = I().scene, dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), rows = plan.rows.filter(function (r) { return r.places; });
    var x0 = Math.min.apply(0, rows.map(function (r) { return r.x0; })) - 6, x1 = Math.max.apply(0, rows.map(function (r) { return r.x1; })) + 6, y0 = rows[0].y - 6, y1 = rows[rows.length - 1].y + rows[0].h + 10, c = I().camera;
    var key = [L.w, L.h, dpr, c.position.toArray().map(function (n) { return n.toFixed(2); }).join(), rows.map(function (r) { return r.places.map(function (q) { return q.kind[0]; }).join(""); }).join("|")].join("/"); if (MESH && MESH.visible && MESH.parent === S && key === KEY) return; KEY = key;
    if (!TEX) { TEX = new T.CanvasTexture(document.createElement("canvas")); TEX.generateMipmaps = false; TEX.minFilter = TEX.magFilter = T.LinearFilter; }
    var cv = TEX.image, w = x1 - x0, h = y1 - y0; cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr); var g = cv.getContext("2d"); g.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0); g.translate(-x0, -y0);
    rows.forEach(function (r) { r.places.forEach(function (q) { well(g, q, r.side, L); }); }); TEX.needsUpdate = true;
    var geo = pane(T, SC, c, x0, y0, x1, y1); if (!MESH) { MESH = new T.Mesh(geo, new T.MeshBasicMaterial({ map: TEX, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide })); MESH.frustumCulled = false; MESH.renderOrder = 2.6; } else { MESH.geometry.dispose(); MESH.geometry = geo; }
    if (MESH.parent !== S) T.Object3D.prototype.add.call(S, MESH); MESH.visible = true;
  };
  // a flat pane at the table's own distance, so that a point of it is a point of the screen; a hit's shake moves it with the cards (as in 99_zzzz_s20x_look.js)
  function pane(T, SC, c, l, t, r, b) {
    var f = c.getWorldDirection(new T.Vector3()), d = SC.at(innerWidth / 2, innerHeight / 2).sub(c.position).dot(f), p = [], uv = [];
    [[l, t, 0, 1], [r, t, 1, 1], [l, b, 0, 0], [r, b, 1, 0]].forEach(function (q) { var v = new T.Vector3(q[0] / innerWidth * 2 - 1, 1 - q[1] / innerHeight * 2, .5).unproject(c).sub(c.position); v.multiplyScalar(d / v.dot(f)).add(c.position); p.push(v.x, v.y, v.z); uv.push(q[2], q[3]); });
    var g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex([0, 2, 1, 1, 2, 3]); return g;
  }
  P.leave = function () { if (MESH) MESH.visible = false; };

  // ---------------------------------------------------------------- each row's name, once, in the half place its bricks leave
  P.names = function (plan, L, box) {
    return plan.rows.filter(function (r) { return r.places; }).map(function (r) {
      var left = r.l - r.x0 >= r.x1 - r.r, a = left ? r.x0 : r.r, b = left ? r.l : r.x1, two = false;
      /* a phone's two temporary Bases stand abreast beside this row: the name takes two lines and the middle of what is left, clear of plate and card */
      if (L.phone) (plan.bases || []).forEach(function (q) { if (!q.half || q.side !== r.side || r.where !== "rear" || q.t >= r.y + r.h || q.t + q.h <= r.y) return; two = true; if (left) a = Math.max(a, q.l + q.w); else b = Math.min(b, q.l); });
      return '<div class="row s20pR ' + r.side + r.where + (left ? " atL" : " atR") + (two ? " two" : "") + '" style="' + box(a, r.y, b - a, r.h) + '"><em>' + (r.where === "front" ? "FRONTLINE" : two ? "REAR<br>AREA" : "REAR AREA") + "</em></div>";
    }).join("");
  };

  // ---------------------------------------------------------------- a phone's Bases: the rows no longer make room for a fourth
  /* three stand one above the other, as before; from the fourth on the last ones stand two abreast, so that the column keeps its own ground.
     list: the plan's Bases, spans: each side's column from top to foot, at: its left edge, w: its width */
  P.bases = function (list, spans, at, w) {
    ["own", "foe"].forEach(function (s) {
      var a = spans[s], l = list.filter(function (q) { return q.side === s; }), n = l.length, rows = Math.max(1, Math.min(3, n)), pairs = Math.max(0, n - 3), h = Math.min(70, (a[1] - a[0]) / Math.max(rows, Math.ceil(n / 2))), y = s === "own" ? a[1] - h * Math.max(rows, Math.ceil(n / 2)) : a[0], i = 0, r = 0;
      while (i < n) { var two = n > 3 && rows - r <= pairs || n > 6, k = two ? Math.min(2, n - i) : 1, W = w + (two ? s === "own" ? 10 : 4 : 0), half = Math.floor((W - 4) / 2); for (var j = 0; j < k; j++, i++) { var q = l[i]; q.half = two; q.l = Math.round(at[s] - (two && s === "foe" ? 4 : 0) + j * (half + 4)); q.t = Math.round(y + h * r); q.w = two ? half : Math.round(w); q.h = Math.round(Math.max(44, h - 5)); } r++; }
    });
  };
  /* a half plate's words: the same ones, on three short lines */
  P.tight = function (el, plan) {
    Array.prototype.forEach.call(el.querySelectorAll(".qB"), function (b, i) { var q = plan.bases[i], t = b.querySelector(".s45lift"); if (!q || !q.half) return; b.classList.add("half"); if (!t) return; var m = / \+1$/.exec(t.textContent); if (m) t.insertAdjacentText("beforebegin", "+1 "); t.textContent = t.textContent.replace(/ \+1$/, "").replace(" \u00b7 ", "\u00b7"); });
    el.classList.toggle("s20pH", !!el.querySelector(".qB.half"));
  };

  // ---------------------------------------------------------------- his finger over a row: which place it means, and what letting go there does
  var ROW = { front: "Frontline", rear: "Rear Area" };
  function rowOf(side, where) { var a = window.S19Q && S19Q.plan(); return a && a.rows.filter(function (r) { return r.places && r.side === side && r.where === where; })[0] || null; }
  function off(q, x) { return x < q.l ? q.l - x : x > q.l + q.w ? x - q.l - q.w : 0; }
  /* the place under x in one of his rows. Near a place is that place; beside the row, or in a gap, the nearest open one is meant. free: a card from
     the hand can't take a taken place, so there the nearest open one is meant too */
  P.pick = function (where, x, free) {
    var r = rowOf("own", where); if (!r) return null; var by = r.places.slice().sort(function (a, b) { return off(a, x) - off(b, x); }), q = by[0], open = by.filter(function (a) { return a.kind === "free"; })[0];
    return q.kind === "closed" && off(q, x) === 0 || q.kind === "free" || q.kind === "taken" && !free && off(q, x) === 0 ? q : open || q;
  };
  // the card taken up goes to a slot at this question (a card that goes on a unit or a Base has a target)
  P.asks = function (p, sel) { return P.on() && (p.kind === "arrange" || p.kind === "deploy" && (p.meta || []).some(function (m) { return m && (m.card === sel || m.src === sel) && /^[FR]$/.test(m.row || ""); })); };
  P.slot = function (where, n) { return ROW[where] + ", slot " + n; };
  P.where = function (uid) { var m = MAP.own[uid] || MAP.foe[uid]; return m ? P.slot(m.where, m.n) : ""; };
  P.shutWords = function (where, n) { var r = rowOf("own", where); return "Slot " + n + " is closed. This Zone\u2019s Frontline Limit is " + (r ? r.limit : "") + "."; };
  /* a card of his own that lies on the table, over one of his rows at the question that lets him move his cards. null: the page's older words answer.
     opts: the rules' answers that move it, by row; more(uid): the same for another card; named(uid): a card's name */
  P.over = function (uid, where, x, opts, more, named) {
    var at = MAP.own[uid], q = where && at ? P.pick(where, x) : null, k, back, name; if (!q) return null; k = opts[where]; name = P.slot(where, q.n);
    if (q.uid === uid) return { t: "It stands there already." }; if (q.kind === "closed") return { t: P.shutWords(where, q.n) };
    if (q.away) return { t: name + " is held for " + S45.shortName(q.away) + ", away on its mission." };
    if (at.where === where) return { place: q, within: true, t: name + (q.uid ? ", in place of " + named(q.uid) : "") + "." };
    if (q.kind === "free") return k == null || opts.swap ? null : { idx: [k], place: q, t: name + "." };
    if (k != null && opts.swap) return { idx: [k], with1: q.uid, place: q, t: name + ", in place of " + named(q.uid) + "." };
    back = more(q.uid)[at.where]; var both = {}; both[uid] = { where: where, n: q.n }; both[q.uid] = { where: at.where, n: at.n };
    if (back != null) return { idx: [back], then: uid, to: where, both: both, place: q, t: name + ", in place of " + named(q.uid) + "." };
    if (k != null) return { idx: [k], then: q.uid, to: at.where, first: true, both: both, place: q, t: name + ", in place of " + named(q.uid) + "." };
    return null;
  };
  /* a card of the hand over a row it may go to */
  P.from = function (where, x) { var q = P.pick(where, x, true); return !q || q.kind === "taken" ? null : q.kind === "closed" ? { shut: P.shutWords(where, q.n) } : { place: q }; };
  // what he let go is known before the rules answer: the card is drawn in this place when it comes
  P.wish = function (uid, q) { var p = pend(); WISH = q && p ? { uid: uid || null, where: q.where, n: q.n, q: p.n } : null; };
  P.trade = function (both) { TRADE = both; TRADE_AT = Date.now(); WISH = null; };
  // within a row he moves his cards himself: nothing is asked of the rules, and nothing is paid
  P.arrange = function (uid, n) {
    var m = MAP.own[uid], o = null, moved = [uid], u; if (!m || m.n === n) return; for (u in MAP.own) if (u !== uid && MAP.own[u].where === m.where && MAP.own[u].n === n) o = u; if (o) { MAP.own[o].n = m.n; moved.push(o); } m.n = n; kept(); I().sync();
    moved.forEach(function (k) { var e = I().O()[k]; if (e && e.grp && e.tx != null) { e.grp.position.x = e.tx; e.grp.position.z = e.tz; } });
  };
  /* the places a card may go to, for the lights: the open ones of a row it may enter, and of its own; in a full row, the cards it may change places with.
     ro: the rules' answers that move it, by row; more(uid): the same for another card. A card of the hand gives neither */
  P.open = function (where, uid, ro, more) {
    var r = rowOf("own", where), at = MAP.own[uid], l; if (!r) return []; l = r.places.filter(function (q) { return q.kind === "free"; }); if (!at) return l;
    if (at.where === where || l.length) return at.where === where || ro[where] != null ? l : [];
    return r.places.filter(function (q) { return q.uid && !q.away && (ro[where] != null && ro.swap || more(q.uid)[at.where] != null); });
  };
  // the place his finger is over, while the card is in the air
  P.aim = function (q) { var e = document.getElementById("s20pAim"); if (!q) { if (e) e.hidden = true; return; } if (!e) { e = document.createElement("div"); e.id = "s20pAim"; e.setAttribute("aria-hidden", "true"); document.body.appendChild(e); } e.hidden = false; e.style.cssText = "left:" + q.l + "px;top:" + q.t + "px;width:" + q.w + "px;height:" + q.h + "px"; };
  /* a card placed by taps goes to the place he tapped: where the last press on the table was, read as the answer is sent */
  var TAP = null;
  addEventListener("pointerdown", function (e) { TAP = e.target && (e.target.id === "gl" || e.target.closest && e.target.closest("#s19bField")) ? { x: e.clientX, y: e.clientY } : null; }, true);
  P.sent = function (i) {
    var p = pend(), m = p && p.meta && p.meta[i], s = m && /to the (Frontline|Rear Area)/.exec(p.kind === "arrange" ? p.options[i] : ""), w = m && (m.row === "F" || s && s[1] === "Frontline" ? "front" : m.row === "R" || s ? "rear" : null), q; if (!P.on() || WISH || TRADE || !TAP || !w || !m.card && !m.src) return; q = under(TAP); if (q && q.kind === "free" && q.where === w) P.wish(MAP.own[m.src] ? m.src : null, q);
  };
  ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function () { setTimeout(function () { P.aim(null); }, 0); }, true); });
  /* a card of his taken up by a tap, then a tap on an open place of its own row: it goes there. The page's own tap knows the other row only */
  function rowTaps() {
    var T = window.S45T, old; if (!T || !T.tap || T.s20p) return; T.s20p = true; old = T.tap;
    T.tap = function () {
      var h = P.on() && T.on() && T.info().held, p = pend(), m = h && h.uid && MAP.own[h.uid], q = h && p && /^(arrange|deploy)$/.test(p.kind) && !/over its limit/.test(p.prompt) && p.about !== "change_places" && under(TAP);
      if (q && q.kind === "closed") return T.why(P.shutWords(q.where, q.n));   // a closed place says why; it never sends the card to the place beside it
      if (!q || q.kind !== "free" || p.kind !== "arrange" || !m || m.where !== q.where) return old.apply(this, arguments);
      I().G().sel = null; P.arrange(h.uid, q.n); S45_IN.render(); T.draw();
    };
    var draw = T.draw; T.draw = function () { draw.apply(this, arguments); if (P.on()) roomy(); };
  }
  /* the read button of a card taken up by a tap stood in the free room of its row: that is an open place now, and the button took the taps meant for it.
     There it stands on the row's name instead, clear of every place */
  function roomy() {
    var e = document.getElementById("s20tPlates"), p = pend(), m = p && p.kind === "arrange" && MAP.own[I().G().sel], b, t; if (!m || !e || !e.firstChild) return; b = e.getBoundingClientRect();
    if (!["front", "rear"].some(function (w) { var r = rowOf("own", w); return r && r.places.some(function (q) { return q.kind === "free" && b.left < q.l + q.w + 12 && b.right > q.l - 12 && b.top < q.t + q.h && b.bottom > q.t; }); })) return;
    t = document.querySelector("#s19bField .row.s20pR.own" + m.where + " em"); if (!t) return; t = t.getBoundingClientRect(); e.style.cssText = "left:" + Math.round((t.left + t.right - b.width) / 2) + "px;top:" + Math.round((t.top + t.bottom - b.height) / 2) + "px";
  }
  // his place that holds a point of the screen
  function under(t) { var l = []; if (t) ["front", "rear"].forEach(function (w) { var r = rowOf("own", w); if (r) l = l.concat(r.places); }); return l.filter(function (q) { return t.x >= q.l && t.x <= q.l + q.w && t.y >= q.t && t.y <= q.t + q.h; })[0] || null; }
  if (window.SSHooks) { SSHooks.on("start", rowTaps); SSHooks.on("pending", rowTaps); }
  if (window.S45 && S45.send) { var send = S45.send; S45.send = function (i) { P.sent(i); return send.apply(this, arguments); }; }

  P.info = function () { return { map: MAP, geo: GEO, wish: WISH, trade: TRADE, kept: Object.keys(SNAP).length }; };
})();
