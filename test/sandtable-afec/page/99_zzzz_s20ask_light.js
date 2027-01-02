/* Sprint 20, package M0-42b (ui-frontend, number 99_zzzz_s20ask): the four lights and their shapes, set once.
   Every choice asked on the table draws through window.S20LIGHT: show, clear, place, plate, info. A caller names a MEANING and says where it
   stands; the colour, the shape, the size and the motion are here and in 99_zzzz_s20ask_light.css (the one list of colours).
   Nothing happens until a call is made: no element, no timer, no frame. The layer takes no press and is hidden from a screen reader.
   One light means one thing: docs/plans/sprint20/build/M0-42b/README.md. */
(function () {
  "use strict";
  if (window.S20LIGHT) return;
  // name: [colour class, how it is drawn, its sign]. Which edge wins when several stand on one card is the order of this list.
  var IS = {
    "target": ["cR", "sign", "ring"], "lost": ["cX", "sign", "haz"], "discard": ["cX", "sign", "x"], "guard": ["cC", "sign", "shield"], "hidden": ["cA", "sign", "hood"], "price": ["cA", "sign", "coin"],
    "exhausts": ["cA", "sign", "lie"], "free": ["cE", "sign", "tick"], "stands-up": ["cE", "sign", "up"], "bottom": ["cA", "sign", "tray"], "order": ["cC", "sign", "sq"], "may-press": ["cC", "sign", "chev"], "comes-in": ["cA", "sign", "coin"],
    "result": ["cP", "sign", "stamp"], "can-act": ["cB", "corners"], "to-come": ["cC", "ghost"], "passes": ["cA", "bar"],
    "pile-arc": ["cC", "line"], "your-line": ["cC", "line"], "hits-back": ["cC", "line"], "paid-from": ["cA", "line"], "enemy-line": ["cX", "line"]
  }, RANK = Object.keys(IS);
  // the signs, each in a box of 12 (two are wider): [class, path, its stroke]. cl/cf: the light's own colour, drawn or filled. dl/df: dark. il: ink
  var G = {
    tick: [["cl", "M1.8 6.8 4.8 10 10.4 2.2"]], up: [["cl", "M.9 6.4H8V11H.9ZM10.6 9.2H14.2V2.4M11 5.2 14.2 1.4 17.4 5.2"]], chev: [["cl", "M1.8 6 6 2 10.2 6M1.8 10.6 6 6.6 10.2 10.6"]],
    shield: [["cf", "M6 .4 11 2.4V6C11 9 8.8 10.9 6 11.7 3.2 10.9 1 9 1 6V2.4Z"]], hood: [["cf", "M6 .3C3 1.4 2 4 2 7L.4 11.7H11.6L10 7C10 4 9 1.4 6 .3Z"], ["df", "M6 3.2C4.4 4.2 3.9 5.6 4.2 7.8 5.2 9.2 6.8 9.2 7.8 7.8 8.1 5.6 7.6 4.2 6 3.2Z"]],
    lie: [["cl", "M1.6 1.2H7V10.8H1.6Z", 1.4], ["cf", "M9.6 2.2 13 6 9.6 9.8Z"], ["cf", "M14.8 3H27V9H14.8Z"]], tray: [["cl", "M.9 6V11H11.1V6"], ["cf", "M4.7 .4H7.3V4.2H9.6L6 8.4 2.4 4.2H4.7Z"]],
    x: [["cf", "M3.6 .3H11.7V11.7H3.6L.3 6Z"], ["dl", "M5 3.4 9.8 8.6M9.8 3.4 5 8.6"]], haz: [["cf", "M6 .2 12 11.7H0Z"], ["df", "M5.1 3.8H6.9L6.5 8H5.5ZM5.2 8.9H6.8V10.4H5.2Z"]],
    ring: [["cl", "M6 2.7A3.3 3.3 0 1 1 5.99 2.7M6 .3V3.4M6 8.6V11.7M.3 6H3.4M8.6 6H11.7"]], pass: [["cf", "M.6 1.8 5 6 .6 10.2ZM5 1.8 9.4 6 5 10.2ZM9.6 1.8H11.4V10.2H9.6Z"]]
  };
  var GAP = 300, RAN = -1e9, BEAT = 1800, WANT = {}, HOW = {}, DRAWN = {}, REF = {}, SET = [], SEEN = null, layer = null, clip = 0, last = -1e9, queued = 0, timer = 0, beat0 = -1e9, ctx = null, PL = [];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }, r1 = function (n) { return Math.round(n * 10) / 10; }, now = function () { return performance.now(); };
  function phone() { return innerHeight < 500 || innerWidth < 500; }
  function unit() { return phone() ? 1 : Math.max(.68, Math.min(innerWidth / 1440, innerHeight / 900)); }
  // the text setting: on the real page --ts is a calc() of two others, which reads back as words and not as a number, so the layer's own type is measured
  function ts() { return Math.max(1, (layer && parseFloat(getComputedStyle(layer).fontSize) / 100) || 1); }
  function wide(s, z) { ctx = ctx || document.createElement("canvas").getContext("2d"); ctx.font = "700 " + z + "px Rajdhani, sans-serif"; return ctx.measureText(s).width; }
  function still() { return !!((window.SS && SS.PREF && SS.PREF.motion === false) || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)); }
  function calm(o) { return (window.SS && SS.G && SS.G.skip) || o; }

  // ---------------------------------------------------------------- what is refused
  function no(m) {
    if (!m || typeof m !== "object") return "a mark is an object that names a meaning";
    var d = Object.prototype.hasOwnProperty.call(IS, m.is) && IS[m.is], k, line, foe = m.side === "foe", w = m.word == null ? "" : String(m.word), n = m.n == null ? "" : String(m.n);
    if (!d) return "no light has this name";
    for (k in m) { if (/^(colou?r|col|tone|fill|stroke|shape|icon|sign|css|style|class|className)$/i.test(k)) return "a caller hands in no " + k; if (typeof m[k] === "string" && /#[0-9a-f]{3,8}\b|\b(rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\(|var\(/i.test(m[k])) return "a caller hands in no colour (" + k + ")"; }
    line = d[1] === "line"; if (line ? !(m.from && m.to) : !m.at) return line ? "a line needs from and to" : "it needs at, a box or a function that gives one";
    if (m.state && !/^(lit|rest|closed)$/.test(m.state)) return "its state is lit, rest or closed"; if (m.side && !/^(own|foe)$/.test(m.side)) return "its side is own or foe";
    if (!line && m.is !== "passes" && !/^(card|base|place|zone|pile|hand)$/.test(m.on)) return "it says on what it stands: on card, base, place, zone, pile or hand";
    if (!line && /^(card|base)$/.test(m.on) && !m.side) return "a light on a card or a Base says whose: side own or foe";
    if (!line && foe && (d[0] === "cC" || d[0] === "cE")) return "never on an enemy card: cyan and emerald are your own side's";
    if (m.is === "target") { if (!foe) return "the target ring stands on an enemy card only"; if (w || n) return "the ring draws its own word"; }
    if (m.is === "free" && !w.trim()) return "a tick always carries its word"; if (m.is === "price" && (!/\d/.test(n) || /^\s*\+/.test(n))) return "a price needs its number, and no plus"; if (m.is === "comes-in" && (!/^\s*\+\s*\d/.test(n) || !w.trim())) return "Supply that comes in needs its plus, its number and its word"; if (m.is === "order" && !/\d/.test(n)) return "an order plate needs its number"; if (m.is === "result" && !/[^\s\u200b]/.test(w + n)) return "a result needs its word or its number: an empty stamp says nothing";
    return "";
  }
  function refuse(owner, m, why) { (REF[owner] = REF[owner] || []).push({ owner: owner, is: m && m.is, id: m && m.id, why: why }); var s = "S20LIGHT refused \"" + (m && m.is) + "\" for " + owner + ": " + why; if (window.console) console.error(s); }

  // ---------------------------------------------------------------- the calls, and when they are drawn: at once, but never two changes inside 0.3 of a second
  function show(owner, marks) {
    owner = String(owner); delete REF[owner]; var out = [], ids = {}; (Array.isArray(marks) ? marks : marks ? [marks] : []).forEach(function (m) { var why = no(m); if (why) return refuse(owner, m, why); var k = m.is + ":" + (m.id == null ? "" : m.id), i = ids[k] = (ids[k] || 0) + 1; out.push({ key: owner + "|" + k + "|" + i, m: m, owner: owner }); });
    if (out.length) WANT[owner] = out; else delete WANT[owner]; delete HOW[owner]; ask(); return out.length;
  }
  function clear(owner, how) { owner = String(owner); delete REF[owner]; if (!WANT[owner] && !Object.keys(DRAWN).some(function (k) { return DRAWN[k].owner === owner; })) return; delete WANT[owner]; HOW[owner] = how; ask(); }
  function ask() { if (queued || timer) return; var wait = GAP - (now() - last); if (wait > 0) { timer = setTimeout(function () { timer = 0; commit(); }, Math.ceil(wait)); return; } queued = 1; Promise.resolve().then(function () { if (queued) commit(); }); }
  function commit() {
    queued = 0; last = now(); var want = {}, k, any = false; for (k in WANT) WANT[k].forEach(function (q) { want[q.key] = q; any = true; });
    for (k in DRAWN) { var d = DRAWN[k], q = want[k]; if (!q || sig(q.m) !== d.sig) { drop(d, !q && HOW[d.owner] === "fade"); delete DRAWN[k]; } }
    if (any && !layer) { layer = document.createElement("div"); layer.id = "s20light"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
    if (layer) layer.classList.toggle("still", still());
    for (k in want) { if (!DRAWN[k]) { var m = want[k].m, e = document.createElement("div"); e.className = "m " + IS[m.is][0]; e.dataset.is = m.is; e.dataset.state = m.state || "lit"; layer.appendChild(e); DRAWN[k] = { key: k, owner: want[k].owner, m: m, sig: sig(m), el: e, t: last }; swell(DRAWN[k]); } else DRAWN[k].m = want[k].m; }
    HOW = {}; layout(); tidy();
  }
  function sig(m) { return JSON.stringify([m.is, m.on, m.side, m.state || "lit", m.word, m.short, m.n, !!m.swell, m.ms, m.pile]); }
  function drop(d, fade) { var e = d.el; if (!fade || still()) { e.remove(); return; } if (d.low) e.style.zIndex = d.low; e.classList.add("bye"); setTimeout(function () { e.remove(); tidy(); }, 260); }
  function tidy() { if (layer && !layer.firstChild) { layer.remove(); layer = null; } }
  // one beat for every light that swells; two swells (or one, for a light that joins late), and steady inside five seconds
  function swell(d) { if (!d.m.swell || (d.m.state && d.m.state !== "lit")) return; var t = now(), late; if (t - beat0 > 5000) beat0 = t; late = (BEAT - (t - beat0) % BEAT) % BEAT; d.sw = document.createElement("i"); d.sw.className = "swell"; d.sw.style.animationDelay = Math.round(late) + "ms"; d.sw.style.animationIterationCount = String(Math.floor((4950 - late) / BEAT)); d.el.appendChild(d.sw); }

  // ---------------------------------------------------------------- where things stand
  function box(f) { var b; try { b = typeof f === "function" ? f() : f; } catch (e) { b = null; } if (!b) return null; if (b.x != null && b.l == null && b.width == null && b.w == null) return { l: b.x, t: b.y, r: b.x, b: b.y, pt: 1 }; var l = b.l != null ? b.l : b.left, t = b.t != null ? b.t : b.top, w = b.w != null ? b.w : b.width, h = b.h != null ? b.h : b.height, r = b.r != null && b.l != null ? b.r : l + w, z = b.b != null && b.l != null ? b.b : t + h; return isFinite(l + t + r + z) ? { l: l, t: t, r: r, b: z } : null; }
  function all(f) { var a = typeof f === "function" ? f() : f; return (Array.isArray(a) ? a : a ? [a] : []).map(box).filter(Boolean); }
  // one answer for each function handed in, for one drawing: many marks share the same two
  function boxes(f) { if (!f) return []; if (typeof f !== "function") return list4(f); for (var i = 0; i < SEEN.length; i++) if (SEEN[i][0] === f) return SEEN[i][1]; var v = list4(f()); SEEN.push([f, v]); return v; }
  function list4(a) { return (Array.isArray(a) ? a : a ? [a] : []).map(function (o) { var q = box(o); if (q && o.ex) q.ex = 1; return q; }).filter(Boolean); }
  function place() {
    if (!layer) return; var k, far = 0; for (k in DRAWN) { var d = DRAWN[k], b = box(d.m.at || d.m.to); if (b && d.box) far = Math.max(far, Math.abs(b.l - d.box.l), Math.abs(b.t - d.box.t)); }
    if (far > 24 && now() - last < GAP) return ask(); if (far > 24) last = now(); layer.classList.toggle("still", still()); layout();
  }
  function layout() {
    if (!layer) return; var k, by = {}, order = []; clip = 0; SET = []; SEEN = [];
    for (k in DRAWN) { var d = DRAWN[k], kind = IS[d.m.is][1]; d.sign = null; if (kind === "line") { line(d); continue; } var b = d.box = box(d.m.at); d.el.style.display = b ? "" : "none"; if (!b) continue; if (kind === "bar") { bar(d, b); continue; } if (kind === "ghost") { ghost(d, b); if (d.sign) SET.push(d.sign); continue; } if (kind === "corners") { put(d, corners(b)); continue; } var g = [b.l, b.t, b.r, b.b].map(Math.round).join(); if (!by[g]) { by[g] = []; order.push(g); } by[g].push(d); }
    order.map(function (g) { return by[g]; }).sort(function (a, z) { return a[0].box.t - z[0].box.t; }).forEach(group);   // from the top down: a sign never lies on another card's sign
  }
  // a mark's drawing. top: its sign, a drawing of its own, so that it can stand above the edge of every mark on the same box
  function put(d, h, top) { var K = top ? "over" : "svg", C = top ? "said" : "html"; if (d[C] === h) return; d[C] = h; if (d[K]) d[K].remove(); var t = document.createElement("div"); t.innerHTML = '<svg width="1" height="1">' + h + "</svg>"; d[K] = t.firstChild; d.el.insertBefore(d[K], top && d.svg ? d.svg.nextSibling : d.el.firstChild); }
  function two(p, w, k, dark) { return '<path class="dl" stroke-width="' + r1(w + 2 * (dark || k)) + '" d="' + p + '"/><path class="cl" stroke-width="' + r1(w) + '" d="' + p + '"/>'; }

  // ---------------------------------------------------------------- the lights of one card, Base, Zone, place or pile: one edge, and one row of signs
  function group(ds) {
    var b = ds[0].box, P = phone(), u = unit(), on = ds[0].m.on || "place", w = b.r - b.l, h = b.b - b.t, slot = on === "place"; ds.sort(function (a, z) { return RANK.indexOf(a.m.is) - RANK.indexOf(z.m.is); });
    // the heights: the box's edge and its swell below, all its signs one step above, in whatever order the caller lists the marks (M0-42b2: a lit frame ran through a second sign).
    // They are set on the drawings and not on the mark, which holds both
    var low = 2 * (on === "hand" || on === "zone" || on === "pile" ? 9000 : 8000 - Math.round(b.t)); ds.forEach(function (d) { d.low = low; });
    var lead = ds.filter(function (d) { return d.m.is !== "result"; })[0];
    // sizes: the least the lead asks for, times the text setting, as far as the printed words round it allow. A sign may stand anywhere on its card, or half off
    // its head or foot; it lies on no printed word (print) and on no other card (under). With no print handed in, a sign on a card, a Base or a Zone cannot tell, and keeps its size
    var T = Math.min(2, ts()), H0 = P ? 11.5 : Math.max(17, 18.5 * u), hand = on === "hand" || on === "pile", fs0 = P ? 10 : Math.max(13, 14 * u), gap = P ? 2 : 4 * u, room = Math.max(24, w + (slot ? -2 : 4)), knows = ds.some(function (d) { return d.m.print; }), H, z, S = [], tot = 0, step, at = null;
    var grow = slot ? (h > 28 ? Math.max(P ? 1.3 : 1.2, P ? T : 1.2 * T) : T) : hand ? Math.max(P ? 1.3 : 1.15, knows ? T : 1) : knows ? T : 1, list = ds.filter(function (d) { d.gave = false; var s = d.m.state || "lit"; return s !== "rest" && !d.m.mute && (s === "lit" || d.m.word || d.m.n != null); });
    var fits = function (st) { S = list.map(function (d, i) { return sign(d, z, H, st > 1 && i < list.length + 1 - st ? 1 : st); }); tot = S.reduce(function (a, s) { return a + s.w; }, gap * Math.max(0, S.length - 1)); return tot <= room; };
    var ins = on === "base" ? (P ? 6.4 : 9 * u) : P ? 3.4 : 4 * u, foot = !(hand || on === "zone"), pays = ds.some(function (d) { return d.m.is === "price"; }), ob = SET.slice();
    ds.forEach(function (d) { boxes(d.m.print).forEach(function (q) { if (!(q.ex && pays)) ob.push(q); }); boxes(d.m.under).forEach(function (q) { if (Math.abs(q.l - b.l) + Math.abs(q.t - b.t) + Math.abs(q.r - b.r) + Math.abs(q.b - b.b) > 4) ob.push(q); }); });
    ob = ob.filter(function (q, i, a) { return a.indexOf(q) === i && q.r > b.l - 4 && q.l < b.r + 4 && q.b > b.t - 60 && q.t < b.b + 60; });
    var home = function () { var x = b.l + (w - tot) / 2, y = slot ? b.t + (h - H) / 2 : foot ? b.b - ins : b.t - H + ins; return { x: Math.max(1, Math.min(innerWidth - 1 - tot, x)), y: Math.max(1, Math.min(innerHeight - 1 - H, y)) }; };
    var wording = function () { z = fs0 * H / H0; for (step = 0; step < list.length + 2; step++) if (fits(step)) return true; return false; };
    // too wide at 100% with bare signs: the last by rank gives way; the ring, a loss and a price never do
    for (H = H0; list.length && !wording();) { var out = list.filter(function (d) { return !/^(target|lost|price)$/.test(d.m.is); }).pop(); if (!out) break; out.gave = true; list.splice(list.indexOf(out), 1); }
    // the words shorten, then go, only when the row is too wide; the letters do not shrink to keep them. A row too wide with its bare signs, or with no clear place, is made smaller, to 100% at the least
    var tries = function () { return wording() && (at = clear4(b, tot, H, home(), ins, ob)); }, n4 = Math.ceil(H0 * (grow - 1) * 4 - .001);
    for (H = H0 * grow; list.length && !tries() && n4 > 0;) H = H0 + --n4 / 4;
    at = at || home(); var x = at.x, row = { l: at.x, t: at.y, r: at.x + tot, b: at.y + H }; if (list.length) SET.push(row);
    list.forEach(function (d, i) { d.sign = { l: r1(x), t: r1(at.y), r: r1(x + S[i].w), b: r1(at.y + H), fs: r1(z), num: S[i].num, word: S[i].word }; d.g = '<g transform="translate(' + r1(x) + " " + r1(at.y) + ')">' + S[i].g + "</g>"; x += S[i].w + gap; });
    // the edges last: the round ring on a large picture gives way to a sign that stands there
    ds.forEach(function (d) { d.bare = false; var q = list.length && ring(d); if (q && q.l < row.r && q.r > row.l && q.t < row.b && q.b > row.t) d.bare = true; put(d, d === lead ? edge(d, b, on, w, h, P, u) : ""); put(d, d.sign ? d.g : "", 1); d.svg.style.zIndex = low; d.over.style.zIndex = low + 1; d.g = ""; if (d.sw) { var o = P ? 7 : 11 * u, q2 = d.sw.style, bw = r1(P ? 3.4 : 5 * u); q2.zIndex = low; q2.left = r1(b.l - o) + "px"; q2.top = r1(b.t - o) + "px"; q2.width = r1(w + 2 * o - 2 * bw) + "px"; q2.height = r1(h + 2 * o - 2 * bw) + "px"; q2.borderWidth = bw + "px"; } });
  }
  // the clear place nearest to where a sign stands at 100%. If there is one at all, there is one that touches the edge of something: so only those are tried
  function clear4(b, w, H, p, ins, ob) {
    var lo = Math.max(1, b.l - 2), hi = Math.min(innerWidth - 1, b.r + 2) - w, up = Math.max(1, b.t - H + ins), dn = Math.min(innerHeight - 1 - H, b.b - ins), free = function (x, y) { return !ob.some(function (q) { return x < q.r - .05 && x + w > q.l + .05 && y < q.b - .05 && y + H > q.t + .05; }); }, best = null, far = 1e9;
    if (free(p.x, p.y)) return p; var xs = [p.x, lo, hi], ys = [p.y, up, dn]; ob.forEach(function (q) { xs.push(q.r, q.l - w); ys.push(q.b, q.t - H); });
    ys.forEach(function (y) { if (y < up - .01 || y > dn + .01) return; xs.forEach(function (x) { if (x < lo - .01 || x > hi + .01) return; var c = Math.abs(y - p.y) + Math.abs(x - p.x) / 2; if (c < far && free(x, y)) { far = c; best = { x: x, y: y }; } }); }); return best;
  }
  function rect(l, t, r, b, cut) { return cut ? "M" + r1(l) + " " + r1(t) + "H" + r1(r - cut) + "L" + r1(r) + " " + r1(t + cut) + "V" + r1(b) + "H" + r1(l + cut) + "L" + r1(l) + " " + r1(b - cut) + "Z" : "M" + r1(l) + " " + r1(t) + "H" + r1(r) + "V" + r1(b) + "H" + r1(l) + "Z"; }
  function edge(d, b, on, w, h, P, u) {
    var s = d.m.state || "lit", k = P ? 1 : 1.5 * u, slot = on === "place", cut = on === "card" ? (P ? 7 : 12 * u) : 0, o = slot ? -k * 1.6 : 2 * k, p = rect(b.l - o, b.t - o, b.r + o, b.b + o, cut), out = "", i;
    if (s === "rest") return '<g class="pl">' + '<path class="dl" stroke-width="' + r1(3 * k) + '" d="' + p + '"/><path class="pl" stroke-width="' + r1(1.6 * k) + '" d="' + p + '"/></g>';
    if (s === "closed") return (slot ? '<path class="shut" d="' + rect(b.l, b.t, b.r, b.b) + '"/>' : "") + '<g class="dim"><path class="dl" stroke-width="' + r1(3 * k) + '" d="' + p + '"/><path class="pl" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(4 * k) + " " + r1(2.5 * k) + '" d="' + p + (slot ? "M" + r1(b.l + 3) + " " + r1(b.b - 3) + "L" + r1(b.r - 3) + " " + r1(b.t + 3) : "") + '"/></g>';
    if (d.m.is === "target") return target(b, on, w, h, k, P, u, d.bare);
    if (slot) { out = '<path class="fill" d="' + rect(b.l, b.t, b.r, b.b) + '"/>'; if (d.m.is === "hidden") { var n = "", g = P ? 9 : 16 * u; for (i = -h; i < w; i += g) { var x0 = Math.max(0, i), x1 = Math.min(w, i + h); n += "M" + r1(b.l + x0) + " " + r1(b.t + x0 - i) + "L" + r1(b.l + x1) + " " + r1(b.t + x1 - i) + "M" + r1(b.l + x0) + " " + r1(b.b - x0 + i) + "L" + r1(b.l + x1) + " " + r1(b.b - x1 + i); } out += '<path class="net" stroke-width="' + r1(.9 * k) + '" d="' + n + '"/>'; } }
    return out + two(p, slot ? 2.6 * k : 2 * k, k);
  }
  // the released game's ring: a frame with a tick pointing in at the middle of each side, and the round ring itself on a picture that has room for it
  function target(b, on, w, h, k, P, u, bare) {
    var o = 2.2 * k, z = P ? 5.9 : 6.6 * k, v = P ? -.1 : o, cx = (b.l + b.r) / 2, cy = (b.t + b.b) / 2, p = rect(b.l - o, b.t - o, b.r + o, b.b + o, on === "card" ? (P ? 7 : 12 * u) : 0) + "M" + r1(cx) + " " + r1(b.t - z) + "V" + r1(b.t - v) + "M" + r1(b.l - z) + " " + r1(cy) + "H" + r1(b.l - v) + "M" + r1(b.r + z) + " " + r1(cy) + "H" + r1(b.r + v) + "M" + r1(cx) + " " + r1(b.b + z) + "V" + r1(b.b + v), out = two(p, 2.2 * k, k * .9);
    if (on === "card" && !P && !bare) { var top = b.t + 40 * u, foot = b.b - 48 * u, R = (foot - top) / 2; if (R >= 9 * u) { R = Math.min(R, 22 * u); var y = (top + foot) / 2, q = R * .72; out += two("M" + r1(cx) + " " + r1(y - q) + "A" + r1(q) + " " + r1(q) + " 0 1 1 " + r1(cx - .1) + " " + r1(y - q) + "M" + r1(cx) + " " + r1(y - R) + "V" + r1(y - q * .5) + "M" + r1(cx) + " " + r1(y + q * .5) + "V" + r1(y + R) + "M" + r1(cx - R * 1.25) + " " + r1(y) + "H" + r1(cx - q * .5) + "M" + r1(cx + q * .5) + " " + r1(y) + "H" + r1(cx + R * 1.25), 2.4 * u, 1.3 * u); } }
    return out;
  }
  function corners(b) { var P = phone(), u = unit(), k = P ? 1 : 1.5 * u, o = 2.4 * k, n = P ? 9 : 16 * u, l = b.l - o, t = b.t - o, r = b.r + o, z = b.b + o, f = function (x, y, a, c) { return "M" + r1(x + a * n) + " " + r1(y) + "H" + r1(x) + "V" + r1(y + c * n); }; return two(f(l, t, 1, 1) + f(r, t, -1, 1) + f(l, z, 1, -1) + f(r, z, -1, -1), 2 * k, k); }

  // ---------------------------------------------------------------- one sign: [shape | number | word] on a dark plate with its light's edge
  function glyph(k, x, y, s) { return '<g transform="translate(' + r1(x) + " " + r1(y) + ") scale(" + (Math.round(s / 12 * 1000) / 1000) + ')">' + G[k].map(function (p) { return '<path class="' + p[0] + '" stroke-width="' + (p[2] || (p[0] === "dl" ? 1.9 : 2)) + '" d="' + p[1] + '"/>'; }).join("") + "</g>"; }
  function txt(s, x, y, z, c) { return '<text class="' + (c || "ink") + '" x="' + r1(x) + '" y="' + r1(y) + '" style="font-size:' + r1(z) + 'px">' + esc(s) + "</text>"; }
  function sign(d, fs, H, step) {
    var m = d.m, g = IS[m.is][2], P = phone(), shut = m.state === "closed", keep = m.is === "free" || m.is === "target" || m.is === "result", W = m.is === "target" ? "TARGET" : m.word == null ? "" : String(m.word), N = m.n == null ? "" : String(m.n).trim().replace(/\u2212/, "-"), s = H - (P ? 2 : 3.5), base = H / 2 + fs * .34, x = 3, pad = P ? 3 : 5, o, c = N.match(/^([+-]?)\s*(\d+)(.*)$/), num = 0;
    if (m.is === "result" && N) W = N + (W ? " " + W : ""); if (step >= 1 && m.short) W = String(m.short); if (step >= 2 && !keep) W = "";
    if (shut) { var q0 = sign({ m: { is: m.is, word: m.word, short: m.short, n: m.n } }, fs, H, step); q0.g = '<g class="no">' + q0.g + "</g>"; return q0; }   // closed: the same sign in the plain grey, its edge broken
    if (g === "coin" || g === "sq") {   // round for a price, square for a place in an order; the number stands in it, dark on light
      num = Math.max(P ? 11 : 13, Math.min(H * (P ? .96 : .82), fs * 1.12)); var nw = wide(c[2], num), D = Math.max(H, nw + H * .42), q = "", pre = "";
      if (g === "sq" && W) { pre = W; W = ""; } if (pre) { q += txt(pre, x + 1, base, fs); x += wide(pre, fs) + 4; }
      if (g === "coin" && c[1]) { var a = H * .27, mx = x + a, my = H / 2; q += '<path class="cl" stroke-width="' + r1(H * .17) + '" d="M' + r1(mx - a) + " " + r1(my) + "H" + r1(mx + a) + (c[1] === "+" ? "M" + r1(mx) + " " + r1(my - a) + "V" + r1(my + a) : "") + '"/>'; x += 2 * a + H * .22; }
      if (x === 3) x = 0; q += g === "coin" ? '<circle class="df" cx="' + r1(x + D / 2) + '" cy="' + r1(H / 2) + '" r="' + r1(D / 2) + '"/><circle class="cf" cx="' + r1(x + D / 2) + '" cy="' + r1(H / 2) + '" r="' + r1(D / 2 - .7) + '"/>' : '<path class="cf" d="' + rect(x + .7, .7, x + D - .7, H - .7) + '"/>'; q += txt(c[2], x + (D - nw) / 2, H / 2 + num * .34, num, "df"); x += D;
      if (g === "sq" && c[3]) { q += txt(c[3], x + 2, base, fs); x += wide(c[3], fs) + 2 + pad; } else if (W) { q += txt(W, x + 3, base, fs); x += wide(W, fs) + 3 + pad; }
      o = q; return { w: x, g: '<path class="df cl" stroke-width="1" d="' + (x > D + 1 ? rect(D * .3 * (g === "coin" && !c[1] ? 1 : 0) + .5, .5, x - .5, H - .5) : "") + '"/>' + o, num: r1(num), word: pre || W || c[3] };
    }
    if (g === "stamp") { x = pad; o = txt(W, x, base, fs); x += wide(W, fs) + pad; return { w: x, g: '<path class="dl" stroke-width="3" d="' + rect(1.5, 1.5, x - 1.5, H - 1.5) + '"/><path class="pf pl" stroke-width="' + (P ? 1.2 : 1.8) + '" d="' + rect(1.5, 1.5, x - 1.5, H - 1.5) + '"/>' + o, num: 0, word: W }; }
    o = glyph(g, 2, (H - s) / 2, s); x = 2 + s * (g === "up" ? 1.5 : g === "lie" ? 2.25 : 1); if (W) { o += txt(W, x + 3, base, fs); x += 3 + wide(W, fs) + pad; } else x += 2;
    return { w: x, g: '<path class="df cl" stroke-width="1" d="' + rect(.5, .5, x - .5, H - .5) + '"/>' + o, num: 0, word: W };
  }

  // ---------------------------------------------------------------- a card that will come; the page passes
  function ghost(d, b) {
    var P = phone(), u = unit(), k = P ? 1 : 1.5 * u, cx = (b.l + b.r) / 2, cy = b.t + (b.b - b.t) * .34, a = Math.min(12 * k, (b.r - b.l) * .16), W = d.m.word ? String(d.m.word) : "", z = Math.min((P ? 11 : 15 * u) * Math.min(2, ts()), (P ? 11 : 15 * u) * (b.r - b.l - 6) / Math.max(1, wide(W, P ? 11 : 15 * u))), p = "M" + r1(b.l + 6) + " " + r1(b.t) + "H" + r1(b.r - 6) + "Q" + r1(b.r) + " " + r1(b.t) + " " + r1(b.r) + " " + r1(b.t + 6) + "V" + r1(b.b - 6) + "Q" + r1(b.r) + " " + r1(b.b) + " " + r1(b.r - 6) + " " + r1(b.b) + "H" + r1(b.l + 6) + "Q" + r1(b.l) + " " + r1(b.b) + " " + r1(b.l) + " " + r1(b.b - 6) + "V" + r1(b.t + 6) + "Q" + r1(b.l) + " " + r1(b.t) + " " + r1(b.l + 6) + " " + r1(b.t) + "Z", w = wide(W, z), y = cy + a + 6 * k;
    if (d.sw) { d.sw.remove(); d.sw = null; }
    put(d, '<path class="dl" stroke-width="' + r1(4 * k) + '" d="' + p + '"/><path class="cl" stroke-width="' + r1(2 * k) + '" stroke-dasharray="' + r1(7 * k) + " " + r1(5 * k) + '" d="' + p + '"/>' + two("M" + r1(cx - a) + " " + r1(cy) + "H" + r1(cx + a) + "M" + r1(cx) + " " + r1(cy - a) + "V" + r1(cy + a), 2.6 * k, k) + (W ? '<path class="df" d="' + rect(cx - w / 2 - 3, y, cx + w / 2 + 3, y + z * 1.25) + '"/>' + txt(W, cx - w / 2, y + z * .97, z) : "")); if (W) d.sign = { l: r1(cx - w / 2 - 3), t: r1(y), r: r1(cx + w / 2 + 3), b: r1(y + z * 1.25), fs: r1(z), num: 0, word: W };
  }
  function bar(d, b) {
    var P = phone(), u = unit(), W = d.m.word ? String(d.m.word) : "", h = b.b - b.t, th = Math.max(4, h * .2), z0 = P ? 11 : Math.max(13, 15 * u), s = Math.min(h - th - 4, z0 * Math.min(2, ts()) * 1.1), z = Math.min(z0 * Math.min(2, ts()), (h - th - 2) * .95, z0 * (b.r - b.l - s - 16) / Math.max(1, wide(W, z0))), ms = Math.max(200, +d.m.ms || 1500), n = Math.max(6, Math.round((b.r - b.l) / (P ? 9 : 14))), k = P ? 1 : 1.5 * u, i, seg = "", y0 = b.b - th, sw = (b.r - b.l - 4) / n, e = 3 * k;
    for (i = 0; i < n; i++) seg += rect(b.l + 2 + sw * i + .8, y0, b.l + 2 + sw * (i + 1) - .8, b.b - 2);
    put(d, '<path class="df cl" stroke-width="' + r1(1.2 * k) + '" d="' + rect(b.l, b.t, b.r, b.b) + '"/>' + glyph("pass", b.l + 5, b.t + (h - th - s) / 2 + .5, s) + (W ? txt(W, b.l + s + 10, b.t + (h - th) / 2 + z * .36, z) : "") + '<path class="cf run" style="animation-duration:' + ms + 'ms" d="' + seg + '"/>'
      + (d.m.edge === false ? "" : '<g><path class="dl sweep" pathLength="100" stroke-dasharray="22 200" style="animation-duration:' + ms + 'ms" stroke-width="' + r1(6 * k) + '" d="' + rect(e, e, innerWidth - e, innerHeight - e) + '"/><path class="cl sweep" pathLength="100" stroke-dasharray="22 200" style="animation-duration:' + ms + 'ms" stroke-width="' + r1(3 * k) + '" d="' + rect(e, e, innerWidth - e, innerHeight - e) + '"/></g>'));
    d.sign = { l: r1(b.l), t: r1(b.t), r: r1(b.r), b: r1(b.b), fs: r1(z), num: 0, word: W };
  }

  // ---------------------------------------------------------------- lines. Each leg bows to its own right, so a line there and a line back never lie on one another
  function line(d) {
    var m = d.m, a = box(m.from), z = box(m.to); d.box = z; d.el.style.display = a && z ? "" : "none"; if (!a || !z) return;
    var via = all(m.via), P = phone(), u = unit(), k = P ? 1 : 1.35 * u, B = [a].concat(via, [z]), pts = [], i, j, arc = m.is === "pile-arc", quiet = m.state === "rest" || m.state === "closed", foe = m.is === "enemy-line", mid = function (q) { return { x: (q.l + q.r) / 2, y: (q.t + q.b) / 2 }; }, inn = function (q, p, g) { return !q.pt && p.x > q.l - g && p.x < q.r + g && p.y > q.t - g && p.y < q.b + g; };
    var foot = P ? 10 : 17 * u, shift = foe ? -.14 : m.is === "paid-from" || arc ? 0 : .14, port = function (q, o, end) { if (q.pt) return { x: q.l, y: q.t }; var x = (q.l + q.r) / 2 + shift * (q.r - q.l); return o.t + o.b > q.t + q.b + 2 && o.t >= q.b - 2 ? { x: x, y: q.b + (end ? foot + 2 * k : 4 * k) } : { x: x, y: q.t - (end ? 6 : 4) * k }; };
    for (i = 0; i < B.length - 1; i++) {
      var f = B[i], g = B[i + 1], p = i && !f.pt ? { x: mid(f).x + shift * (f.r - f.l), y: mid(f).y } : port(f, g, 0), q = i < B.length - 2 && !g.pt ? { x: mid(g).x + shift * (g.r - g.l), y: mid(g).y } : port(g, f, 1), dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1, level = !f.pt && !g.pt && (m.is === "paid-from" || (f.t < g.b && g.t < f.b)), bow = Math.min((arc ? 120 : 34) * k, len * (arc ? .32 : .1)), cx = (p.x + q.x) / 2 - dy / len * bow, cy = (p.y + q.y) / 2 + dx / len * bow;
      if (level && m.is === "paid-from" && !i && (g.l > f.r || g.r < f.l)) { p = { x: g.l > f.r ? f.r + 4 * k : f.l - 4 * k, y: (f.t + f.b) / 2 }; q = { x: mid(g).x, y: g.t - 7.5 * k }; len = Math.hypot(q.x - p.x, q.y - p.y); }
      if (level) { cx = m.is === "paid-from" ? p.x + (q.x - p.x) * .84 : (p.x + q.x) / 2; cy = Math.min(p.y, q.y) - Math.min((arc ? 70 : 44) * k, 14 * k + len * .22); }
      for (j = i ? 1 : 0; j <= 48; j++) { var t = j / 48, s = 1 - t; pts.push({ x: s * s * p.x + 2 * s * t * cx + t * t * q.x, y: s * s * p.y + 2 * s * t * cy + t * t * q.y }); }
    }
    var e = pts[pts.length - 1], s0 = pts[0], back = pts[Math.max(0, pts.length - 5)], an = Math.atan2(e.y - back.y, e.x - back.x), hd = (foe ? 9 : 8.5) * k * (quiet ? .8 : 1), body = "", pen = 0, tail = foe || arc || m.is !== "your-line" ? hd * .55 : hd * .2;
    pts.forEach(function (p, n) { if (Math.hypot(p.x - e.x, p.y - e.y) < tail && n < pts.length - 1) return; if (n === pts.length - 1) p = { x: e.x - Math.cos(an) * tail, y: e.y - Math.sin(an) * tail }; if (via.some(function (v) { return inn(v, p, 4); })) { pen = 0; return; } body += (pen ? "L" : "M") + r1(p.x) + " " + r1(p.y); pen = 1; });
    var un = all(m.under), free = function (p) { return !un.some(function (q) { return inn(q, p, 7 * k); }); };
    var rot = function (h, x, y, c) { return '<g transform="translate(' + r1(x) + " " + r1(y) + ") rotate(" + r1(c * 180 / Math.PI) + ')">' + h + "</g>"; }, w = { "enemy-line": 5.4, "your-line": 3, "hits-back": 4, "pile-arc": 2.4, "paid-from": 2.6 }[m.is] * k * (quiet ? .55 : 1), dk = Math.max(1.3, 1.5 * k), out = "", dash = m.is === "hits-back" ? ' stroke-dasharray="0 ' + r1(9 * k) + '"' : "";
    out = '<path class="dl" stroke-width="' + r1(w + 2 * dk) + '"' + dash + ' d="' + body + '"/><path class="cl" stroke-width="' + r1(w) + '"' + dash + ' d="' + body + '"/>'; if (foe) out += '<path class="dl" stroke-width="' + r1(Math.max(1, w * .27)) + '" d="' + body + '"/>';
    // the ends. The enemy's: a diamond, and a heavy solid head. Yours: a square, and an open head. A pile's: three cards one behind another
    if (un.length) { var id = "s20c" + (++clip); out = '<clipPath id="' + id + '"><path clip-rule="evenodd" d="' + rect(-40, -40, innerWidth + 40, innerHeight + 40) + un.map(function (q) { return rect(q.l - 1, q.t - 1, q.r + 1, q.b + 1); }).join("") + '"/></clipPath><g clip-path="url(#' + id + ')">' + out + "</g>"; }
    out += rot(foe ? '<path class="dl cf" stroke-width="' + r1(dk) + '" d="M' + r1(hd * .5) + " 0L" + r1(-hd * 1.1) + " " + r1(hd) + "V" + r1(-hd) + 'Z"/>' : two("M" + r1(-hd) + " " + r1(-hd * .72) + "L0 0L" + r1(-hd) + " " + r1(hd * .72), Math.max(2.2, w * .9), dk), e.x, e.y, an);
    var c = 3.6 * k, sq = function (x, y) { return "M" + r1(x - c) + " " + r1(y - c) + "h" + r1(2 * c) + "v" + r1(2 * c) + "h" + r1(-2 * c) + "Z"; }; if (arc) { var pe = m.pile === "to" ? e : s0, bx = pe.x - (m.pile === "to" ? Math.cos(an) * hd * 1.6 : 0), by = pe.y - (m.pile === "to" ? Math.sin(an) * hd * 1.6 : 0), st = ""; for (i = 2; i >= 0; i--) st += '<path class="dl" stroke-width="' + r1(1.4 * k) + '" d="' + rect(bx - 5 * k + i * 2.6 * k, by - 6 * k - i * 2.6 * k, bx + 3 * k + i * 2.6 * k, by + 5 * k - i * 2.6 * k) + '"/><path class="cf" d="' + rect(bx - 5 * k + i * 2.6 * k + .6, by - 6 * k - i * 2.6 * k + .6, bx + 3 * k + i * 2.6 * k - .6, by + 5 * k - i * 2.6 * k - .6) + '"/>'; out += st; }
    else out += '<g transform="translate(' + r1(s0.x) + " " + r1(s0.y) + ")" + (foe ? " rotate(45)" : "") + '"><path class="dl cf" stroke-width="' + r1(dk) + '" d="' + sq(0, 0) + '"/></g>';
    put(d, out); d.path = pts.length;
    if (m.is === "paid-from") { if (!d.coin) { d.coin = document.createElement("div"); d.coin.className = "coin" + (now() - RAN < 2500 ? " set" : ""); if (d.coin.className === "coin") RAN = now();   /* a coin that has just run does not run again: it stands */ d.el.appendChild(d.coin); } var R = 6 * k, full = pts.map(function (p, n) { return (n ? "L" : "M") + r1(p.x) + " " + r1(p.y); }).join(""); if (d.cp !== full) { d.cp = full; d.coin.innerHTML = '<svg width="' + r1(2 * R) + '" height="' + r1(2 * R) + '"><circle class="df rim" cx="' + r1(R) + '" cy="' + r1(R) + '" r="' + r1(R + 1.2) + '"/><circle class="cf" cx="' + r1(R) + '" cy="' + r1(R) + '" r="' + r1(R - .6) + '"/></svg>'; var cs = d.coin.style, best = pts.length >> 1, n0; for (n0 = 0; n0 < pts.length; n0++) if (free(pts[n0]) && (!free(pts[best]) || Math.abs(n0 - pts.length / 2) < Math.abs(best - pts.length / 2))) best = n0; var way = [0]; pts.forEach(function (p, n) { if (n) way.push(way[n - 1] + Math.hypot(p.x - pts[n - 1].x, p.y - pts[n - 1].y)); }); var whole = Math.max(1, way[way.length - 1]), rest = Math.round(way[best] / whole * 1000) / 10; cs.setProperty("--rest", rest + "%"); cs.setProperty("--from", Math.min(rest, Math.ceil(100 * (P ? 14 : 13 * u + 8 * k) / whole)) + "%");   /* measured along the line: the points do not stand evenly on it, and the coin came to rest on a card's numbers */ cs.width = cs.height = r1(2 * R) + "px"; if (window.CSS && CSS.supports && CSS.supports("offset-path", 'path("M0 0L1 1")')) cs.offsetPath = 'path("' + full + '")'; else { var h2 = pts[best]; cs.left = r1(h2.x - R) + "px"; cs.top = r1(h2.y - R) + "px"; } } }
  }

  // ---------------------------------------------------------------- two opposite answers: plates of one size, side by side
  function plate(b) {
    if (!b || !b.classList) return; delete REF.plate; b.classList.add("s20plate"); if (PL.indexOf(b) < 0) PL.push(b); PL = PL.filter(function (q) { return q.isConnected; }); if (arguments.length > 1) refuse("plate", { is: "plate" }, "a plate takes no colour, no weight and no main one");
    var par = b.parentNode, kin = par ? Array.prototype.filter.call(par.children, function (q) { return q.classList.contains("s20plate"); }) : [b], w = 0, h = 0; kin.forEach(function (q) { q.style.minWidth = q.style.minHeight = q.style.maxWidth = ""; q.style.width = ""; }); kin.forEach(function (q) { var r = q.getBoundingClientRect(); w = Math.max(w, q.offsetWidth || r.width); h = Math.max(h, q.offsetHeight || r.height); }); w = Math.ceil(w);
    var ys = kin.map(function (q) { return q.getBoundingClientRect(); }), side = kin.length > 1 && Math.abs(ys[0].top - ys[1].top) < ys[0].height, most = side ? Math.floor((innerWidth - 16 - Math.max(0, ys[1].left - ys[0].right) * (kin.length - 1)) / kin.length) : innerWidth - 16;
    if (w > most) { w = most; h = 0; kin.forEach(function (q) { q.style.width = q.style.maxWidth = w + "px"; }); kin.forEach(function (q) { h = Math.max(h, q.offsetHeight); }); }   // too wide side by side: both narrower by the same, and their words take two lines
    kin.forEach(function (q) { q.style.minWidth = w + "px"; q.style.setProperty("min-height", Math.ceil(h) + "px", "important"); }); return b;
  }
  function ring(d) { var b = d.box, u = unit(); if (d.bare || d.m.is !== "target" || d.m.on !== "card" || phone() || !b) return null; var t = b.t + 40 * u, f = b.b - 48 * u, R = Math.min((f - t) / 2, 22 * u), x = (b.l + b.r) / 2; return R < 9 * u ? null : { l: x - R * 1.25 - 3, t: (t + f) / 2 - R - 3, r: x + R * 1.25 + 3, b: (t + f) / 2 + R + 3 }; }
  function info() {
    if (queued) commit(); return { on: !!layer, waiting: !!timer, still: still(), plates: PL.filter(function (q) { return q.isConnected; }).length, owners: Object.keys(WANT), refused: Object.keys(REF).reduce(function (a, k) { return a.concat(REF[k]); }, []), marks: Object.keys(DRAWN).map(function (k) { var d = DRAWN[k], m = d.m; return { owner: d.owner, is: m.is, id: m.id, on: m.on, side: m.side, state: m.state || "lit", word: m.word, n: m.n, box: d.box, sign: d.sign, gave: !!d.gave, ring: ring(d), since: d.t, swells: d.sw ? +d.sw.style.animationIterationCount : 0 }; }) };
  }
  window.S20LIGHT = { show: show, clear: clear, place: place, plate: plate, info: info, names: function () { return RANK.slice(); } };
})();
