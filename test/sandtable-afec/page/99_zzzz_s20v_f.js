/* Sprint 20, package M0-88f: where the small signs stand (an attack's result, READY and REPAIR, the trade of a GUARD, what an ambush takes).
   One rule for all of them: a sign stands on free ground beside, above or under its piece. It lies on no piece, no row's label, no Zone's label, no
   plate and no line. Where its neighbours leave no room it says less, then its rows get narrower; only where there is no free ground at all does it
   stand on the top edge of its own painting, clear of its name and its numbers. 14 px or more on a phone, larger with the text setting where that costs nothing.
   99_zzzz_s20t_touch.js (lay) hands over the signs and what each piece covers; 99_zzzz_s20v_c.js does the same for an ambush. */
(function () {
  "use strict";
  var F = window.S45VF = {};
  var WORDS = "#s19bField .row em,#s19bField .z span,#s19bField .ct,#s19qPhase,#mtrack,#s20vTrack,#s19qLog,#s19qMn,#foe,#you,#s19cHand,#prompt .btns button,#prompt .instr,#s19qSay span,#s20tSay,#s20vEnd,#ssm,#s81end";
  function rects(q) {
    return Array.prototype.map.call(document.querySelectorAll(q), function (e) { var r = e.getBoundingClientRect(), c = r.width && r.height && getComputedStyle(e); return c && c.visibility !== "hidden" && +c.opacity > .05 && (e.id !== "s20tSay" || e.textContent) ? { l: r.left, t: r.top, w: r.width, h: r.height } : null; }).filter(Boolean);
  }
  function lap(a, b) { return Math.max(0, Math.min(a.l + a.w, b.l + b.w) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.t + a.h, b.t + b.h) - Math.max(a.t, b.t)); }
  function free(a, list) { for (var i = 0; i < list.length; i++) if (lap(a, list[i]) > .5) return false; return true; }
  /* the two Force Markers: a sign keeps off them where it can */
  function marks(P) { var m = P && P.scene && P.scene.marks || {}, s = P && P.strip ? P.strip.y1 - P.strip.y0 : 30; return ["you", "foe"].map(function (k) { var q = m[k]; return q && q.x != null ? { l: q.x - s * .7, t: q.y - s * .7, w: s * 1.4, h: s * 1.4 } : null; }).filter(Boolean); }

  // ---------------------------------------------------------------- what a sign can say: whole; then without the words that are the same on every sign
  function less(rows) { return rows.map(function (q) { return [q[0].replace(/^TAKES (\d+(?:\+\d+)?) (LOST|DEGRADED|DESTROYED)$/, "$1 $2").replace(/^(YOURS|ENEMY) \d+(?:\+\d+)? LOST$/, "$1 LOST"), q[1]]; }); }
  function same(a, b) { return a.length === b.length && a.every(function (q, i) { return q[0] === b[i][0]; }); }
  /* the shapes of one sign, each with what it costs to read: its rows; all in one row; its rows broken to the width of a piece's painting or of the ground between two Zones' labels */
  function shapes(rows, K, art) {
    var out = [], put = function (r, one, c) { if (!out.some(function (q) { return q.one === one && same(q.rows, r); })) out.push({ rows: r, one: one, c: c }); };
    [rows, less(rows)].forEach(function (r, k) {
      var c = k * 26; put(r, false, c); if (r.length > 1) put(r, true, c + 4);
      [K.phone ? 72 : 150, art].forEach(function (w) { if (!w) return; var n = K.broken(r, w, K.font); if (n.length > r.length && n.length < 5) put(n, false, c + 8 * (n.length - r.length)); });
    });
    out.forEach(function (s) { var w = s.rows.map(function (q) { return K.wide(q[0], K.font) * (K.phone ? .97 : 1); }); s.w = Math.ceil(s.one ? w.reduce(function (a, b) { return a + b; }, 0) + 7 * (w.length - 1) : Math.max.apply(null, w)) + 2 * K.px; s.h = Math.ceil((s.one ? 1 : s.rows.length) * K.lh) + 2; });
    return out;
  }
  /* the places of one shape: under its piece, over it, at its left, at its right, and last the top edge of its own painting */
  function places(s, k, K, out) {
    var r = k.r, g = K.gap, W = innerWidth, H = innerHeight, x, d, step = K.phone ? 1.5 : 6, add = function (l, t, c, own) {
      var a = { l: Math.round(l), t: Math.round(t), w: s.w, h: s.h }; if (a.l < 3 || a.t < 2 || a.l + a.w > W - 3 || a.t + a.h > H - 2) return;
      if (own ? !free(a, k.no) || !free(a, K.hud) || !free(a, K.others(k)) : !free(a, K.hard)) return;
      out.push({ a: a, s: s, c: c + s.c + K.marks.reduce(function (n, m) { return n + 24 * lap(a, m) / (m.w * m.h); }, 0), own: !!own });
    };
    for (x = r.l - s.w * .4; x <= r.l + r.w - s.w * .6 + .1; x += step) { d = Math.abs(x + s.w / 2 - r.l - r.w / 2) * .12; add(x, r.t + r.h + K.under, 4 + d); add(x, r.t - s.h - g, 6 + d); }
    add(r.l + (r.w - s.w) / 2, r.t + r.h + K.under, 4); add(r.l + (r.w - s.w) / 2, r.t - s.h - g, 6);
    [(r.h - s.h) / 2, 0, r.h - s.h].forEach(function (y, i) { add(r.l - s.w - g, r.t + y, 7 + i); add(r.l + r.w + g, r.t + y, 7 + i); });
    if (k.art && s.w <= k.art.w) [k.art.w - s.w, (k.art.w - s.w) / 2, 0].forEach(function (y, i) { add(k.art.l + y, r.t + 1 + (k.top && !K.phone ? k.top.h : 0), 300 + i + s.h, true); });
  }
  /* the best set of places: each sign its own, none on another. A search that stops at the first few thousand tries; what it has by then stands */
  function solve(list, K) {
    var C = list.map(function (q) { var out = []; shapes(q.rows, K, q.k.art && q.k.art.w).forEach(function (s) { places(s, q.k, K, out); }); return out.sort(function (a, b) { return a.c - b.c; }); });
    var order = C.map(function (c, i) { return i; }).sort(function (a, b) { return C[a].length - C[b].length; }), low = order.map(function (i) { return C[i].length ? C[i][0].c : 0; }), rest = [], best = null, tries = 0, i, pick = [];
    for (i = order.length; i >= 0; i--) rest[i] = (rest[i + 1] || 0) + (low[i] || 0);
    (function go(n, cost) {
      if (best && cost + rest[n] >= best.cost || ++tries > 9000) return; if (n === order.length) { best = { cost: cost, pick: pick.slice() }; return; }
      var c = C[order[n]], j; if (!c.length) { pick[order[n]] = null; go(n + 1, cost + 5000); return; }
      for (j = 0; j < c.length; j++) { if (pick.some(function (q) { return q && lap(q.a, c[j].a) > 0; })) continue; pick[order[n]] = c[j]; go(n + 1, cost + c[j].c); pick[order[n]] = undefined; if (tries > 9000) return; }
      if (!best) { pick[order[n]] = null; go(n + 1, cost + 5000); pick[order[n]] = undefined; }
    })(0, 0);
    return best ? best.pick : list.map(function () { return null; });
  }
  /* a sign that finds no place at all: where it covers least of a name or a number (the proof counts it) */
  function forced(q, K, taken) {
    var best = null, r = q.k.r, no = K.no.concat(K.hud, taken); shapes(q.rows, K, q.k.art && q.k.art.w).forEach(function (s) { [[r.l + (r.w - s.w) / 2, r.t + 1], [r.l + (r.w - s.w) / 2, r.t + r.h + 2], [r.l + (r.w - s.w) / 2, r.t - s.h - 2], [r.l, r.t + 1]].forEach(function (p) {
      var a = { l: Math.round(Math.max(3, Math.min(innerWidth - s.w - 3, p[0]))), t: Math.round(Math.max(2, Math.min(innerHeight - s.h - 2, p[1]))), w: s.w, h: s.h }, n = no.reduce(function (m, z) { return m + lap(a, z); }, 0) + s.c; if (!best || n < best.n) best = { n: n, a: a, s: s, bad: true }; }); });
    return best;
  }
  /* signs: [box, rows] with uid; pieces: what each piece covers, by uid (kept() of the touch file). Back: the scale of the letters, and for each sign its rows and its place */
  F.lay = function (signs, pieces, o) {
    var P = window.S19Q && S19Q.plan(), ids = Object.keys(pieces), hud = rects(WORDS), tiles = ids.map(function (u) { return pieces[u].r; }), base = o.phone ? 14 : Math.max(15, (S19Q.sizes().u || 1) * 17), ts = Math.max(1, o.ts / base || 1), f, last = null;
    var list = signs.map(function (s) { return { s: s, rows: s[1], k: !s.tab && s.uid ? pieces[s.uid] : null }; }), real = list.filter(function (q) { return q.k; });
    var K = { phone: o.phone, wide: o.wide, broken: o.broken, px: o.phone ? 3 : 6, gap: o.phone ? 2 : 5, under: o.phone ? 2 : 5,   /* on a large screen the word TARGET stands here too: a sign under a middle piece still lies on it (M0-88f, not mended) */ hud: hud, hard: hud.concat(tiles), marks: marks(P), no: ids.reduce(function (n, u) { return n.concat(pieces[u].no); }, []), others: function (k) { return tiles.filter(function (r) { return r !== k.r; }); } };
    var run = function (z) {
      K.font = "700 " + base * z + "px Rajdhani, sans-serif"; K.lh = o.phone ? base * z : base * z * 1.2; var pick = solve(real, K), out = [], n = 0; real.forEach(function (q, i) { var p = pick[i] || forced(q, K, out.map(function (e) { return e.a; })); n += p.bad ? 1000 : p.own ? 100 : p.s.c >= 26 ? 1 : 0; out.push(p); });
      return { f: z, out: out, n: n };
    };
    if (real.length) { last = run(1); for (f = ts; f > 1.02; f -= .1) { var t = run(f); if (t.n <= last.n) { last = t; break; } } }
    var j = 0; return { f: last ? last.f : ts, out: list.map(function (q) { if (!q.k) return { s: q.s, rows: q.rows }; var p = last.out[j++]; return { s: q.s, rows: p.s.rows, one: p.s.one, a: p.a, own: p.own, bad: p.bad }; }) };
  };
  /* one sign as the page draws it */
  F.html = function (q, esc) {
    var a = q.a, r = q.s[0]; return "<span" + (q.s.uid ? ' data-uid="' + esc(q.s.uid) + '"' : "") + ' style="left:' + Math.round(a ? a.l : r.l + r.w / 2) + "px;top:" + Math.round(a ? a.t : r.t + r.h / 2) + (a ? "px;width:" + a.w + "px;height:" + a.h : "") + 'px"' + (a ? ' class="at' + (q.one ? " one" : "") + (q.own ? " own" : "") + (q.bad ? " bad" : "") + '"' : q.s.tab ? ' class="tab"' : "") + ">" + q.rows.map(function (z) { return "<b" + (z[1] ? ' class="x"' : "") + ">" + esc(z[0]) + "</b>"; }).join(" ") + "</span>";
  };

  // ---------------------------------------------------------------- the round's words on a phone (how the game ends, who leads): by themselves in rounds 1, 7 and 8
  /* once, with his first question of the round, when nothing else moves; in one place where nothing stands, the lowest, for his own rows are empty as a match begins. They go at his next press,
     or after six seconds, and they never move: where something comes to lie, they go. A tap on the round's plate shows them again at any time */
  var AT = null, TOLD = 0, SINCE = 0, T0 = 0;   // TOLD: the round they were last told in. SINCE: since when a question stands
  function taken(P) { var s = P.strip; return rects(WORDS.replace(",#s81end", "")).concat(P.units, P.bases, marks(P), [{ l: s.x0, t: s.y0, w: s.x1 - s.x0, h: s.y1 - s.y0 }]); }
  F.still = function () { return !!AT; };
  function loud() { var b = document.getElementById("s45Loud"), c = b && b.classList.contains("on") && b.getClientRects().length && getComputedStyle(b); return !!c && c.visibility !== "hidden" && +c.opacity > .05; }   // the big words on the table go first
  F.hush = function () { var e = document.getElementById("s81end"); if (!AT) return; AT = null; document.documentElement.style.removeProperty("--s20vS"); if (e && !e.classList.contains("full")) S81End.hide(); };
  F.endBox = function () {
    var e = document.getElementById("s81end"), g = window.SS && SS.G, v = g && g.view, st = document.documentElement.style, P = window.S19Q && S19Q.plan(), now = Date.now(), no, best = null;
    if (!v || !P || !window.S81End || g.over || innerHeight >= 520 || !(window.S45T && S45T.on()) || e && !e.hidden && e.classList.contains("full") || !g.pend || g.playing || (g.queue || []).length || /\b(s19cUp|s45open|s20nOpen)\b/.test(document.documentElement.className)) { SINCE = 0; return F.hush(); }   // never over his raised cards, a list or the fan: the words wait for the table
    SINCE = !SINCE || loud() ? now : SINCE; if (AT) { if (e.hidden || now - T0 > 6000 || !free(AT, taken(P))) F.hush(); return; }
    if (TOLD === v.round || v.round !== 1 && v.round < 7 || now - SINCE < 300) return;
    TOLD = v.round; no = taken(P); S81End.show(v, false); e = document.getElementById("s81end"); e.hidden = false;
    [460, 300, 230, 180, 138].forEach(function (w) {
      if (best) return; st.setProperty("--s20vW", w + "px"); var h = e.offsetHeight, x, y; for (y = innerHeight - 46 - h; y >= 40 && !best; y -= 2) for (x = 8; x + w < innerWidth - 8 && !best; x += 6) if (free({ l: x - 3, t: y - 1, w: w + 6, h: h + 2 }, no)) best = { l: x, t: y, w: w, h: h };
    });
    if (!best) return S81End.hide(); AT = best; T0 = now; st.setProperty("--s20vX", best.l + "px"); st.setProperty("--s20vY", best.t + "px"); st.setProperty("--s20vW", best.w + "px"); st.setProperty("--s20vS", "visible");
  };
  addEventListener("pointerdown", function () { F.hush(); }, true); if (window.SSHooks) SSHooks.on("start", function () { TOLD = 0; F.hush(); });
  /* the ways of a supported attack: none of them is the row's main button (the gold one), for the page gives no advice */
  F.plain = function () { Array.prototype.forEach.call(document.querySelectorAll("html.s20tSets #prompt .btns .s20vHalf.s19cAct, #prompt .btns .s20vHalf[data-s45t].s19cAct"), function (b) { b.classList.remove("s19cAct"); }); };
  /* a tap on the round's plate: how and when the game ends, whole; a tap on the words closes them (page/81_end.js holds the words and the closing) */
  document.addEventListener("click", function (e) { var p = document.getElementById("phase"); if (!p || !(window.S45T && S45T.on()) || !e.target.closest || !e.target.closest("#s19qPhase")) return; e.stopPropagation(); p.click(); }, true);
  setInterval(function () { try { F.plain(); F.endBox(); } catch (e) { if (window.console) console.error(e); } }, 90);
})();
