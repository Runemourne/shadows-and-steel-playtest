/* Sprint 20, package M0-88f: where the small signs stand (an attack's result, READY and REPAIR, the trade of a GUARD, what an ambush takes).
   One rule for all of them (M0-92): a sign stands on its own piece, over its painting, clear of its numbers, its damage and its name. Where the painting is narrow it
   says less. 14 px or more on a phone, larger with the text setting where that costs nothing. Who can GUARD wears a drawn shield on a phone, the words on a large screen.
   99_zzzz_s20t_touch.js (lay) hands over the signs and what each piece covers; 99_zzzz_s20v_c.js does the same for an ambush. */
(function () {
  "use strict";
  var F = window.S45VF = {};
  var WORDS = "#s19bField .row em,#s19bField .z span,#s19bField .ct,#s19qPhase,#mtrack,#s20vTrack,#s19qLog,#s19qMn,#foe,#you .s19bC,#s19cHand,#prompt .btns button,#prompt .instr,#s19qSay span,#s20tSay,#s20vEnd,#ssm,#s81end";
  function rects(q) {
    return Array.prototype.map.call(document.querySelectorAll(q), function (e) { var r = e.getBoundingClientRect(), c = r.width && r.height && getComputedStyle(e); return c && c.visibility !== "hidden" && +c.opacity > .05 && (e.id !== "s20tSay" || e.textContent) ? { l: r.left, t: r.top, w: r.width, h: r.height } : null; }).filter(Boolean);
  }
  function lap(a, b) { return Math.max(0, Math.min(a.l + a.w, b.l + b.w) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.t + a.h, b.t + b.h) - Math.max(a.t, b.t)); }
  function free(a, list) { for (var i = 0; i < list.length; i++) if (lap(a, list[i]) > .5) return false; return true; }
  /* the two Force Markers: a sign keeps off them where it can */
  function marks(P) { var m = P && P.scene && P.scene.marks || {}, s = P && P.strip ? P.strip.y1 - P.strip.y0 : 30; return ["you", "foe"].map(function (k) { var q = m[k]; return q && q.x != null ? { l: q.x - s * .7, t: q.y - s * .7, w: s * 1.4, h: s * 1.4 } : null; }).filter(Boolean); }

  // ---------------------------------------------------------------- what a sign can say: whole; then ever fewer words, the ones that are the same on every sign first
  var SHORT = [[/: DESTROYED$/, " LOST"], [/^(YOURS|ENEMY) \d+(?:\+\d+)? LOST$/, "$1 LOST"], [/^TAKES (\d+(?:\+\d+)?) (LOST|DEGRADED)$/, "$1 $2"], [/^CAN GUARD$/, "GUARD"], [/^YOURS: ASH HEAP$/, "YOURS: ASH"], [/^ASH HEAP$/, "ASH"], [/^DESTROYED$/, "LOST"]];
  /* whose row it is, on a phone (M0-94): the shape its cards wear, in its colour (sideSign, 99_zzzz_s20f_faces.js), drawn before the words of a row whose class says so */
  var SIDES = { sF: '<svg class="s20vSd sF" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .3 11.700 6 6 11.700 .3 6z"/></svg>', sO: '<svg class="s20vSd sO" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.500 1.500h9v9h-9z"/></svg>' };
  F.side = function (c) { var m = /\bs[FO]\b/.exec(c || ""); return m ? SIDES[m[0]] : ""; };
  function ways(rows) { var out = [[rows, 0]], now = rows; SHORT.forEach(function (q, i) { var n = now.map(function (r) { return [r[0].replace(q[0], q[1]), r[1]]; }); if (JSON.stringify(n) !== JSON.stringify(now)) out.push([now = n, 8 * (i + 1)]); }); return out; }
  /* a piece's own small signs (soft) stay clear, or are covered whole: half covered, "+1" was read as "1". On a phone the shape that says whose piece it is goes first, for the rows wear it too.
     One sign over the painting of its own piece: its rows one under the other, each as wide as the numbers beside it allow (a piece's damage stands in
     the way of one row only). Words may be drawn up to a tenth narrower, as the names on the pieces are, never lower. null: no room */
  function fit(rows, k, K) {
    var A = k.art, best = null, mark = rows.some(function (r) { return r[1] === "g" && K.phone; }), say = mark ? rows.filter(function (r) { return r[1] !== "g" || r[0] !== "CAN GUARD"; }) : rows, room = K.phone ? .5 : 3;
    ways(say).forEach(function (v) {
      [v[0], K.broken(v[0], A.w - 2 * room, K.font)].forEach(function (R, b) {
        if (b && R.length === v[0].length) return; var H = R.length * K.lh, wide = R.map(function (r) { return K.wide(r[0], K.font) * K.ls + 2 * room + (F.side(r[1]) ? K.side : 0); }), y;
        for (y = A.t + A.h - H; y >= A.t - .5; y -= Math.max(1, (A.h - H) / 6)) (mark ? [R.length - 1, 0] : [-1]).forEach(function (m, late) {
          var end = R.map(function (r, i) { var t = y + i * K.lh; return k.no.reduce(function (e, n) { return n.t < t + K.lh - .7 && n.t + n.h > t + .7 && n.l > A.l + 8 ? Math.min(e, n.l) : e; }, A.l + A.w); });
          var need = wide.map(function (w, i) { return w + (i === m ? K.shield : 0); }), all = Math.max.apply(null, need), least = Math.min.apply(null, end) - A.l, W = need.map(function (w, i) { return Math.min(end[i] - A.l, Math.max(w, Math.min(all, least))); }), squeeze = need.map(function (w, i) { return Math.min(1, W[i] / w); });
          if (squeeze.some(function (q) { return q < .89; })) return; var span = Math.max.apply(null, W), last = Math.min.apply(null, end.map(function (e, i) { return e - W[i]; })), c0 = v[1] + b * 7 * (R.length - v[0].length) + late * 4 + squeeze.reduce(function (n, q) { return n + (1 - q) * 120; }, 0) + (A.t + A.h - H - y) * .05;
          [last, (A.l + last) / 2, A.l].forEach(function (x, j) { var c = c0 + j * .4 + (k.soft || []).reduce(function (n, s) { var z = R.reduce(function (z, r, i) { return z + lap({ l: x, t: y + i * K.lh, w: W[i], h: K.lh }, s); }, 0) / (s.w * s.h); return n + z * (K.phone && s.is === "side" ? 3 : 6) + (z > .03 && z < .85 ? 4 : 0); }, 0); if (!best || c < best.c - .01) best = { c: c, a: { l: x, t: y, w: span, h: H }, R: R.map(function (r, i) { return { t: r[0], c: r[1], w: W[i], k: squeeze[i], sh: i === m }; }) }; });
        });
      });
    });
    return best;
  }
  /* signs: [box, rows] with uid; pieces: by uid its painting (art), what no sign may cover (no) and what it leaves clear where it can (soft): kept() of the
     touch file. Back: the scale of the letters, and for each sign its rows and its place, always on its own piece. The letters grow with the text setting while nothing is lost by it */
  F.lay = function (signs, pieces, o) {
    var base = o.phone ? 14 : Math.max(15, (S19Q.sizes().u || 1) * 17), list = signs.map(function (s) { return { s: s, k: !s.tab && s.uid ? pieces[s.uid] : null }; }), last = null, f;
    var run = function (z) { var K = { phone: o.phone, wide: o.wide, broken: o.broken, font: "700 " + base * z + "px Rajdhani, sans-serif", lh: base * z * (o.phone ? 1.03 : 1.15), ls: o.phone ? .96 : 1, shield: base * z * .92, side: base * z * .84 }, n = 0, out = list.map(function (q) { var p = q.k && q.k.art ? fit(q.s[1], q.k, K) : null; n += p ? p.c : 1000; return p; }); return { f: z, out: out, n: n }; };
    if (list.some(function (q) { return q.k; })) { last = run(1); for (f = Math.max(1, o.ts / base || 1); f > 1.02; f -= .05) { var t = run(f); if (t.n <= last.n + .5 * list.length) { last = t; break; } } }
    return { f: last ? last.f : Math.max(1, o.ts / base || 1), out: list.map(function (q, i) { var p = last && last.out[i]; return p ? { s: q.s, rows: q.s[1], R: p.R, lh: p.a.h / p.R.length, a: p.a, own: true } : { s: q.s, rows: q.s[1], bad: !!q.k }; }) };
  };
  var SHIELD = F.shield = '<svg class="s20vSh" viewBox="0 0 12 14" aria-hidden="true"><path d="M6 .8 11.2 2.6v4.2c0 3.2-2.1 5.4-5.2 6.4C2.9 12.2.8 10 .8 6.8V2.6z"/></svg>';
  /* one sign as the page draws it */
  F.html = function (q, esc) {
    var a = q.a, r = q.s[0], at = (q.s.uid ? ' data-uid="' + esc(q.s.uid) + '"' : ""), rows = q.R || q.rows.map(function (z) { return { t: z[0], c: z[1] }; }), cls = function (z) { return z.c ? ' class="' + z.c + '"' : ""; };
    if (!a) return "<span" + at + (q.s.tab ? ' class="tab"' : q.bad ? ' class="bad"' : "") + ' style="left:' + Math.round(r.l + r.w / 2) + "px;top:" + Math.round(r.t + r.h / 2) + 'px">' + rows.map(function (z) { return "<b" + cls(z) + ">" + F.side(z.c) + esc(z.t) + "</b>"; }).join(" ") + "</span>";
    return "<span" + at + ' class="at own" style="left:' + a.l.toFixed(1) + "px;top:" + a.t.toFixed(1) + "px;width:" + a.w.toFixed(1) + "px;height:" + a.h.toFixed(1) + 'px">' + rows.map(function (z) { return "<b" + cls(z) + ' style="width:' + z.w.toFixed(1) + "px;height:" + q.lh.toFixed(2) + 'px"><u' + (z.k < .999 ? ' style="transform:scaleX(' + z.k.toFixed(3) + ')"' : "") + ">" + F.side(z.c) + esc(z.t) + (z.sh ? SHIELD : "") + "</u></b>"; }).join("") + "</span>";
  };

  // ---------------------------------------------------------------- the round's words on a phone (how the game ends, who leads): by themselves in rounds 1, 7 and 8
  /* once, with his first question of the round, when nothing else moves; in one place where nothing stands, the lowest, for his own rows are empty as a match begins. They go at his next press,
     or after six seconds, and they never move: where something comes to lie, they go. A tap on the round's plate shows them again at any time */
  var AT = null, TOLD = 0, SINCE = 0, T0 = 0;   // TOLD: the round they were last told in. SINCE: since when a question stands
  function taken(P) { var s = P.strip; return rects(WORDS.replace(",#s81end", "")).concat(P.units, P.bases, marks(P), [{ l: s.x0, t: s.y0, w: s.x1 - s.x0, h: s.y1 - s.y0 }]); }
  F.still = function () { return !!AT; }; F.marks = marks; F.words = function (q) { return rects(q || WORDS); };   // the same measures, for the plates of a lifted card (99_zzzz_s20v_k.js)
  function loud() { var b = document.getElementById("s45Loud"), c = b && b.classList.contains("on") && b.getClientRects().length && getComputedStyle(b); return !!c && c.visibility !== "hidden" && +c.opacity > .05; }   // the big words on the table go first
  F.hush = function () { var e = document.getElementById("s81end"); if (!AT) return; AT = null; document.documentElement.style.removeProperty("--s20vS"); if (e && !e.classList.contains("full")) S81End.hide(); };
  F.endBox = function () {
    var e = document.getElementById("s81end"), g = window.SS && SS.G, v = g && g.view, st = document.documentElement.style, P = window.S19Q && S19Q.plan(), now = Date.now(), no, best = null;
    if (!v || !P || !window.S81End || g.over || innerHeight >= 520 || !(window.S45T && S45T.on()) || e && !e.hidden && e.classList.contains("full") || !g.pend || g.playing || (g.queue || []).length || /\b(s19cUp|s45open|s20nOpen)\b/.test(document.documentElement.className)) { SINCE = 0; return F.hush(); }   // never over his raised cards, a list or the fan: the words wait for the table
    SINCE = !SINCE || loud() ? now : SINCE; if (AT) { if (e.hidden || now - T0 > 6000 || !free(AT, taken(P))) F.hush(); return; }
    if (TOLD === v.round || v.round !== 1 && v.round < 7 || now - SINCE < 300) return;
    TOLD = v.round; no = taken(P); S81End.show(v, false); e = document.getElementById("s81end"); e.hidden = false;
    var K = (S19Q.sizes() || {}).safe || {}, xa = 8 + (K.l || 0), xz = innerWidth - 8 - (K.r || 0);   // opened from its icon the page reaches under the phone's edges: no word does
    [460, 300, 230, 180, 138].forEach(function (w) {
      if (best) return; st.setProperty("--s20vW", w + "px"); var h = e.offsetHeight, x, y; for (y = innerHeight - 46 - (K.b || 0) - h; y >= 40 && !best; y -= 2) for (x = xa; x + w < xz && !best; x += 6) if (free({ l: x - 3, t: y - 1, w: w + 6, h: h + 2 }, no)) best = { l: x, t: y, w: w, h: h };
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
