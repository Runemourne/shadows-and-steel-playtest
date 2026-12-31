/* Sprint 20, package M0-91 (ui-frontend): the PC's table, everything inside the riveted rails. A game of the redesign on the sideways table, on a
   window 500 high or more; a phone keeps its own layout (99_zzzz_s20_places.js, 99_zzzz_s19q_table.js) and never comes here.

   The project lead, 30 Dec 2026: each Base's plate stands under its art, the four rows a little lower, and all twenty places and every Base inside
   the metal rails. The rails' inner edge comes from the picture (S45X.rails, 99_zzzz_s20x_look.js).

     rows()    called by S20P's geometry(): the twenty places and the track, set by the screen alone
     bases()   called by S19Q's plan(): a column of Bases a side, on a line that follows the rail. Three fit at full size, and one or two take the
               first places of the three, so nothing moves when a third comes; from the fourth on all of that side are smaller
   No limit on Temporary Bases is printed in the rules; every deck this page deals holds two at most, so four Bases a side is the most. */
(function () {
  "use strict";
  var C = window.S20PC = {}, PHONE = 500, IN = 12, TOP = { fob: .214, relay: .223, staging: .241, littoral: .283 }, REST = .31, FOOT = .965, WIDE = .864;   // a picture's visible part, as shares of its 384 by 336 box (art_edges.py)
  var G0 = null, pen = null;
  C.on = function () { return innerHeight >= PHONE && !!(window.S20P && S20P.on() && window.S45X && S45X.rails); };
  function left(L) { return { r: L.l + 232 * L.u, b: L.t + 236 * L.u }; }   // the plates at the upper left (the phase, the three buttons, the Mission Track)
  function spans(L, R) {   // each column from its head to its foot: under the plates at the top; over the lower rail, or over the question's lines
    return { own: [left(L).b + 7, Math.min(R.bottom - IN, L.h - 117 * L.u - 10)], foe: [Math.max(R.top + IN, L.t + 97.2 * L.u + 10), L.h - 20 * L.u - (L.w > L.h * 2.1 ? 270 : 300) * L.u - 8] };
  }
  function edge(L, R, side, y) { return side === "own" ? Math.max(IN, R.L(y) + IN) : Math.min(L.w - IN, R.R(y) - IN); }   // where a Base may begin at this height

  C.rows = function (L) {
    var U = L.u, R = S45X.rails(L.w, L.h), S = spans(L, R), col = 150 * U, gx = 12 * U, gy = 9 * U, up = 13 * U, dn = 18.5 * U, bar = 57 * U, y0 = R.top + 13.7 * U, y1 = L.h - 199 * U;
    var H = Math.floor(Math.min(140 * U, (y1 - y0 - bar - up - dn - 2 * gy) / 4)), a = Math.max(left(L).r + IN, edge(L, R, "own", S.own[0]) + col + IN), b = edge(L, R, "foe", S.foe[0]) - col - IN;
    var W = Math.floor(Math.min(H * 1.62, (b - a - 4.5 * gx) / 5.5)), all = 5 * W + 4 * gx, half = (W + gx) / 2, ask = L.r - 236 * U - IN, l = Math.round(Math.max(a, Math.min(b - all - half, L.w / 2 - (all + half) / 2))), y = Math.round(y0), way = 1;
    /* on a laptop the question's column stands under the last half place: his Rear Area then leans the other way, still half a place aside, and the four rows stand about the middle of the screen */
    if (l + all + half > ask) { way = -1; l = Math.round(Math.max(a, Math.min(b - all - half, (L.w - all) / 2))); }
    var g = { W: W, H: H, gx: gx, gy: gy, rows: [], boxes: { own: { front: [], rear: [] }, foe: { front: [], rear: [] } }, x0: Math.round(way < 0 ? l - half : l), x1: Math.round(l + all + half) };
    var row = function (side, where, top, off) { var x = l + off * half; g.rows.push({ side: side, where: where, y: top, h: H, x0: Math.round(off < 0 ? x : l), x1: Math.round(off < 0 ? l + all : l + all + half), l: x, r: x + all }); for (var n = 0; n < 5; n++) g.boxes[side][where].push({ n: n + 1, l: Math.round(x + n * (W + gx)), t: top, w: W, h: H }); };
    row("foe", "rear", y, 0); row("foe", "front", Math.round(y + H + gy), 1); g.y0 = Math.round(y + 2 * H + gy + up); g.y1 = Math.round(g.y0 + bar); row("own", "front", Math.round(g.y1 + dn), 0); row("own", "rear", Math.round(g.y1 + dn + H + gy), way); G0 = g; return g;
  };

  C.track = function (S) { S.x0 = G0.x0; S.x1 = G0.x1; };   // the Zone track is as wide as the four rows together, so the Bases stand clear of its ends
  function wide(s, font) { pen = pen || document.createElement("canvas").getContext("2d"); pen.font = font; return pen.measureText(String(s).toUpperCase()).width; }
  function pic(b, side) { var m = /bases\/([a-z]+)_/.exec(window.S19S ? S19S.basePic(b, side) : ""); return TOP[m && m[1]] || REST; }
  /* a plate: the name with its Lift on one line where the column is wide enough, else the Lift goes under it. Its words are the page's own */
  function plate(q, L, most) {
    var m = /^([\s\S]*?)\s*<small[^>]*>([\s\S]*?)<\/small>/.exec(window.S45 && S45.basePlate ? S45.basePlate(q.b) : ""), nm = (m ? m[1] : String(q.b.name || "")).replace(/&amp;/g, "&"), nl = nm.length, a = wide(nm, "700 " + L.nm + "px Rajdhani") + nl * L.nm * .02, z = m ? wide(m[2], "700 12px Rajdhani") + 14 : 0, pad = 13 * L.u + 4, one = a + z + 6 + pad <= most, w = one ? a + z + 6 + pad : Math.max(Math.min(most, a + pad), z + pad);
    return { w: Math.ceil(Math.min(most, Math.max(118 * L.u, w))), h: Math.ceil(L.nm * (one ? 1.04 : 2.12) + L.lab + L.val * 1.1 + 14 * L.u), one: one };
  }
  C.bases = function (list, L) {
    var g = G0 || C.rows(L), R = S45X.rails(L.w, L.h), S = spans(L, R), U = L.u, sum = {}, sizes = {};
    ["own", "foe"].forEach(function (s) {
      var a = list.filter(function (q) { return q.side === s; }), room = s === "own" ? g.x0 - IN - edge(L, R, s, S.own[0]) : edge(L, R, s, S.foe[0]) - g.x1 - IN, tall = 0, plates = 0, n = Math.max(3, a.length), i, over = (n > 3 ? 20 : 16) * U, gap = (n > 3 ? 4 : 7) * U; a.over = over; a.gap = gap;
      a.forEach(function (q) { q.p = plate(q, L, room); q.vt = pic(q.b, s); tall += FOOT - q.vt; plates += q.p.h; }); for (i = a.length; i < 3; i++) { tall += FOOT - REST; plates += L.nm * 1.04 + L.lab + L.val * 1.1 + 14 * U; }
      sum[s] = a; sizes[s] = Math.min(room, 176 * U, (S[s][1] - S[s][0] - plates + n * over - (n - 1) * gap) / (tall * .875 / WIDE)); sum[s].most = a.length > 3;
    });
    if (!sum.own.most && !sum.foe.most) sizes.own = sizes.foe = Math.min(sizes.own, sizes.foe);   // three or fewer on each side: one size for both
    ["own", "foe"].forEach(function (s) {
      var y = S[s][0], w = Math.max(44, Math.floor(sizes[s])), reach = Math.max.apply(null, [w].concat(sum[s].map(function (q) { return q.p.w; }))) / 2, iw = w / WIDE, ih = iw * .875, over = sum[s].over;
      sum[s].forEach(function (q) {
        var art = Math.round((FOOT - q.vt) * ih), box = Math.max(w, q.p.w), f = y + art - over + q.p.h, e = s === "own" ? Math.max(edge(L, R, s, y), edge(L, R, s, f)) : Math.min(edge(L, R, s, y), edge(L, R, s, f)), cx = s === "own" ? Math.min(e + reach, g.x0 - IN - box / 2) : Math.max(e - reach, g.x1 + IN + box / 2);
        q.up = true; q.l = Math.round(cx - box / 2); q.t = Math.round(y); q.w = box; q.h = Math.round(art - over + q.p.h); q.ax = q.l + box / 2; q.ay = q.t + art * .5; q.aw = w; q.art = { l: q.ax - w / 2, t: q.t, w: w, h: art };
        q.css = ";--pl:" + Math.round((box - iw) / 2) + "px;--pt:" + Math.round(-q.vt * ih) + "px;--pw:" + Math.round(iw) + "px;--py:" + Math.round(art - over) + "px;--pz:" + q.p.w + "px;--px:" + Math.round((box - q.p.w) / 2) + "px;--ph:" + q.p.h + "px" + (q.p.one ? ";--pn:nowrap" : ""); y += q.h + sum[s].gap;
      });
    });
    return { bases: list.map(function (q) { return { b: q.b, side: q.side, l: q.ax, t: q.ay, w: 0, h: 0 }; }) };   // where a shot at a Base lands: the middle of its art (S19S.place)
  };
})();
