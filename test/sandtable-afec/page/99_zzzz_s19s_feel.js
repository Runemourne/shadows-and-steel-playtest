/* Sprint 19, package L2 (ui-frontend, number 99_zzzz_s19s): the new table after the lead's first play of it.
   docs/plans/sprint19/briefs/Brief_S19_L2_The_New_Table_After_His_First_Play_v0.1.md; his words: drafts entry BY.
   Acts only while the new look is on (S19Q.on(), or S19Q.chosen() for what stands outside a game); with the switch off nothing here runs.
   Placing and drawing only: every press, drag, question and rule stays the page's own code. In this file:
     1  the layers     the 3D effects drawn over the tiles; the aiming arrow and the hit itself on a layer over tiles, track and plates
     4  in the hand    a card, a tile or the Force Marker lifts, leans with its travel, settles, or goes back where it came from
     5  the track      a press on a Mission Track space opens its cards whole; from there every other space is one press away
     8  the Bases      the studio's own rendered pictures (game/assets/bases), whole, damaged, destroyed, with live smoke
     9  nothing left   the panel says so and PASS shows itself; auto-pass (a setting, off) passes only when Pass is the only answer
     12 who plays      both decks' names on the plates; the menu's THIS GAME tab says the match
   S19S.info() is for the proofs. */
(function () {
  "use strict";
  var Q = window.S19Q, SC = window.S19QS; if (!Q || !SC) return;
  var $ = function (id) { return document.getElementById(id); }, DE = document.documentElement;
  function G() { return (window.SS && SS.G) || {}; }
  function I() { return window.S19Q_IN; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function calm() { return !!G().rm; }
  function on() { return Q.on(); }
  function U() { var L = Q.sizes(); return L ? L.u : 1; }
  function phone() { var L = Q.sizes(); return !!(L && L.phone); }
  function snd(n, v) { try { if (!G().skip && SS.SND) SS.SND.play(n, { vol: v }); } catch (e) { } }

  // ---------------------------------------------------------------- 1. the layers
  // The smoke, sparks and rounds of battle.js are raised where it makes them (patches_99_zzzz_s19s_feel.py); the map's own dust and smoke
  // stay under the tiles.
  // In the 3D scene: ground 0, the strip and the pieces 2 to 5, the units' tiles 6, what happens to them 9 (Q.shape sets the tiles').
  function raise(m) {
    if (!m || m.userData.s19s) return; var t = m.material; if (!t || Array.isArray(t)) return;
    var plane = m.isMesh && t.isMeshBasicMaterial && t.transparent && t.depthWrite === false && t.map !== I().TX.dark; if (!m.isSprite && !plane) return;
    m.userData.s19s = { ro: m.renderOrder, dt: t.depthTest }; m.renderOrder = 9; t.depthTest = false;
  }
  var added = null;
  function layers(o) {
    var s = I().scene;
    if (o && !added) { added = s.add; s.add = function (m) { added.apply(this, arguments); try { if (m !== I().frontLine && !m.isSprite) raise(m); } catch (e) { } return this; }; }
    else if (!o && added) { delete s.add; if (s.add !== added) s.add = added; added = null; s.children.forEach(function (m) { var q = m.userData.s19s; if (q) { m.renderOrder = q.ro; m.material.depthTest = q.dt; delete m.userData.s19s; } }); }
  }

  // the layer over everything on the table (under the preview, the reader and the menus): the arrow and the hits
  var cv = null, cx = null, K = 1, bits = [], arrow = null, dash = 0, raf = 0, prev = 0, dirty = false;
  function canvas() {
    if (!cv) { cv = document.createElement("canvas"); cv.id = "s19sFx"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv); cx = cv.getContext("2d"); }
    var w = innerWidth, h = innerHeight, k = Math.min(window.devicePixelRatio || 1, w * h > 1.4e6 ? 1 : 2, Math.sqrt(2.2e6 / (w * h))), W = Math.round(w * k), H = Math.round(h * k);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } K = k; return cx;
  }
  function run() { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(step); } }
  function step(now) {
    raf = 0; var dt = Math.min(.05, Math.max(0, now - prev) / 1000), g = canvas(); prev = now; if (!on()) { bits = []; arrow = null; }
    if (dirty) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); dirty = false; } g.setTransform(K, 0, 0, K, 0, 0);
    if (arrow) { dirty = true; dash = calm() ? 0 : dash + dt * 46 * U(); g.save(); if (window.S19U) S19U.behind(g, arrow); drawArrow(g, arrow); g.restore(); }
    for (var i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.t += dt; if (b.t < 0) continue; var q = b.t / b.d; if (q >= 1) { bits.splice(i, 1); continue; } dirty = true; b.f(g, q, dt, b); }
    g.globalAlpha = 1; cv.style.visibility = dirty ? "visible" : "hidden"; if (arrow || bits.length || dirty) raf = requestAnimationFrame(step);
  }
  function bit(d, f, o) { if (bits.length > 220) return; bits.push(Object.assign({ t: 0, d: d, f: f }, o || {})); run(); }
  // the arrow: over the track and over its target, with a head; it bows a little so it never hides a straight row of numbers
  function drawArrow(g, a) {
    var u = Math.max(.8, U()), dx = a.x1 - a.x0, dy = a.y1 - a.y0, len = Math.hypot(dx, dy); if (len < 24) return;
    var nx = -dy / len, ny = dx / len, bow = Math.min(60 * u, len * .12) * (dx < 0 ? -1 : 1) * (dy < 0 ? 1 : -1), mx = (a.x0 + a.x1) / 2 + nx * bow, my = (a.y0 + a.y1) / 2 + ny * bow, an = Math.atan2(a.y1 - my, a.x1 - mx), hd = 17 * u, ex = a.x1 - Math.cos(an) * hd * .8, ey = a.y1 - Math.sin(an) * hd * .8;
    var path = function () { g.beginPath(); g.moveTo(a.x0, a.y0); g.quadraticCurveTo(mx, my, ex, ey); }; g.lineCap = "round"; g.lineJoin = "round";
    g.globalAlpha = .8; g.strokeStyle = "#070b0d"; g.lineWidth = 8 * u; g.setLineDash([]); path(); g.stroke();
    g.globalAlpha = 1; g.strokeStyle = a.col; g.lineWidth = 4 * u; g.setLineDash([15 * u, 10 * u]); g.lineDashOffset = -dash; path(); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(a.x0, a.y0, 5 * u, 0, 6.3); g.fillStyle = a.col; g.fill();
    g.save(); g.translate(a.x1, a.y1); g.rotate(an); g.beginPath(); g.moveTo(0, 0); g.lineTo(-hd * 1.25, hd * .72); g.lineTo(-hd * .85, 0); g.lineTo(-hd * 1.25, -hd * .72); g.closePath();
    g.strokeStyle = "#070b0d"; g.lineWidth = 5 * u; g.stroke(); g.fillStyle = a.hot ? a.col : "#0c1215"; g.fill(); g.strokeStyle = a.col; g.lineWidth = 2.4 * u; g.stroke(); g.restore();
  }
  function mid(o) { var r = Q.rect(o); return r ? { x: (r.l + r.r) / 2, y: (r.t + r.b) / 2 } : null; }
  var PIC = {};   // where each Base's picture stands on the screen
  function plateMid(o) { return PIC[o.uid] || mid(o); }
  // battle.js asks every frame who aims at whom; while a unit is in the hand and over nothing, the arrow follows the hand
  function aim(a, b) {
    var dg = $("dragGhost"); if (dg) dg.classList.toggle("s19sLow", dg.getBoundingClientRect().top < 34);
    chosen(a && G().sel === a.uid && a.side === "own" ? a : window.S21C && S21C.raised() || null);   /* M0-102 */
    var p = a && mid(a), q = b && plateMid(b); if (p && !q && HOLD && HOLD.kind === "unit" && HOLD.uid === a.uid && HOLD.x != null) q = { x: HOLD.x, y: HOLD.y - (HOLD.touch ? 56 : 0), loose: true };
    if (!p || !q || Math.hypot(p.x - q.x, p.y - q.y) < 40) { if (arrow) { arrow = null; run(); } return; }
    arrow = { x0: p.x, y0: p.y, x1: q.x, y1: q.y, col: q.loose ? "#ffd27a" : b.side === "foe" ? "#ff9478" : "#8fd0f5", hot: !q.loose }; run();
  }
  // the cost to ready or repair a unit, on its tile where nothing else is read: under the name at the right; on a short tile the cost stands
  // at the left, on the word EXHAUSTED that a Ready answers; the damage plate at the right stays in sight
  function cost(o, n) { if (o.t && o.t.f45) return S20F.price(o, n); var z = Q.sizes(), r = o.r, h = r.b - r.t, y = Math.round(r.t + z.nm * 1.25 + 2), c = '<b class="s19gC" data-uid="' + o.uid + '" style="';
    return c + (h < 60 ? "left:" + Math.round(r.l + 2) : "right:" + Math.round(innerWidth - r.r + 3)) + "px;top:" + y + (h < 60 ? "px;font-size:11px;line-height:12px;padding:0 2px;letter-spacing:0;text-align:center;min-width:53px" : "px") + '">' + n + " SUPPLY</b>"; }
  function tight(o) { var r = o.r, x = (r.l + r.r) / 2, P = Q.plan(); return !!P && P.units.some(function (q) { var d = r.t - q.t - q.h; return d > -4 && d < 9 && q.l < x + 8 && q.l + q.w > x - 8; }); }   // another tile close above: no room for the arrow
  // the unit you chose: a double frame and its word, not a glow alone (a unit that can act: corners, edge and arrow; a target: its ring and TARGET)
  var SELK = "";
  function chosen(o) { if (window.S19U) S19U.picked(o); var r = o && Q.rect(o), k = r ? [r.l, r.t, r.r, r.b].join() : ""; if (k === SELK) return; SELK = k; var e = $("s19sSel"); if (!e) { e = document.createElement("div"); e.id = "s19sSel"; e.setAttribute("aria-hidden", "true"); e.innerHTML = "<b>SELECTED</b>"; document.body.appendChild(e); } e.hidden = !r; if (r) e.style.cssText = (function (u) { var o = Math.max(3, 5 * u), t = Math.max(4, 10 * u); return "left:" + (r.l - o) + "px;top:" + (r.t - t) + "px;width:" + (r.r - r.l + 2 * o) + "px;height:" + (r.b - r.t + t + o) + "px"; })(Q.sizes().u); }   // outside the tile, with room for its small lift, so the name stays whole
  // a hit: a white core, a ring, sparks along the line of fire, earth thrown up, smoke; its size is the weapon's
  var FROM = null, lastFlash = 0, hits = 0;
  function spr(col, a) { return function (g, x, y, r) { var q = g.createRadialGradient(x, y, 0, x, y, Math.max(.5, r)); q.addColorStop(0, "rgba(" + col + "," + a + ")"); q.addColorStop(.45, "rgba(" + col + "," + a * .5 + ")"); q.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }; }
  function hit(p, pw) {
    hits++; var s = SC.on2(p), o = near(s, 90 * U()), c = o && plateMid(o), u = U() * (phone() ? .62 : 1), R = (38 + 62 * Math.min(1.6, pw)) * u, x = s.x, y = s.y, i; if (c && pw >= 1) { x = c.x + (x - c.x) * .4; y = c.y + (y - c.y) * .4; }
    if (calm()) { bit(.7, function (g, q) { g.globalAlpha = 1 - q; g.strokeStyle = "#ffd9a0"; g.lineWidth = 4 * u; g.beginPath(); g.arc(x, y, R * .55, 0, 6.3); g.stroke(); g.globalAlpha = 1; }); return; }
    var an = FROM ? Math.atan2(y - FROM.y, x - FROM.x) : -1.57;
    bit(.13 + .05 * pw, function (g, q) { g.globalAlpha = 1; spr("255,250,235", 1 - q * .5)(g, x, y, R * (.7 + q * .5)); });
    bit(.34, function (g, q) { g.globalAlpha = 1 - q; spr("255,150,60", .95)(g, x, y, R * (.55 + q * .55)); g.globalAlpha = 1; });
    bit(.32 + .08 * pw, function (g, q) { var e = 1 - Math.pow(1 - q, 3); g.globalAlpha = (1 - q) * .9; g.strokeStyle = "#ffe6bd"; g.lineWidth = Math.max(1, 6 * u * (1 - q)); g.beginPath(); g.ellipse(x, y, R * (.3 + 1.05 * e), R * (.22 + .78 * e), 0, 0, 6.3); g.stroke(); g.globalAlpha = 1; });
    var spark = function () { var a = an + (Math.random() - .5) * 2.3, v = R * (2.2 + Math.random() * 3.4), px = x, py = y, vx = Math.cos(a) * v, vy = Math.sin(a) * v - R * .8;
      bit(.28 + Math.random() * .3, function (g, q, dt) { var ox = px, oy = py; px += vx * dt; py += vy * dt; vy += R * 9 * dt; vx *= 1 - 1.6 * dt; g.globalAlpha = 1 - q * q; g.strokeStyle = q < .4 ? "#fff1cf" : "#ffab4d"; g.lineWidth = Math.max(1, 3 * u * (1 - q * .6)); g.lineCap = "round"; g.beginPath(); g.moveTo(px + (ox - px) * 2.2, py + (oy - py) * 2.2); g.lineTo(px, py); g.stroke(); g.globalAlpha = 1; }); };
    var clod = function () { var a = an + (Math.random() - .5) * 2.8, v = R * (1.2 + Math.random() * 1.9), px = x, py = y, vx = Math.cos(a) * v, vy = -R * (1.4 + Math.random() * 1.6), z = (3 + Math.random() * 5) * u, ro = Math.random() * 6, w = (Math.random() - .5) * 16;
      bit(.55 + Math.random() * .25, function (g, q, dt) { px += vx * dt; py += vy * dt; vy += R * 7.5 * dt; ro += w * dt; g.save(); g.translate(px, py); g.rotate(ro); g.globalAlpha = q > .7 ? (1 - q) / .3 : 1; g.fillStyle = "#2a2620"; g.fillRect(-z / 2, -z / 2, z, z * .7); g.fillStyle = "#6b5c46"; g.fillRect(-z / 2, -z / 2, z, z * .22); g.restore(); g.globalAlpha = 1; }); };
    var puff = function (i) { var sx = x + (Math.random() - .5) * R * .7, sy = y + (Math.random() - .3) * R * .3, up = R * (.35 + Math.random() * .4); bit(.95 + Math.random() * .4, function (g, q) { g.globalAlpha = .55 * (1 - q) * Math.min(1, q * 8); spr("46,42,38", 1)(g, sx + q * 10 * u, sy - up * q, R * (.28 + .5 * q)); g.globalAlpha = 1; }, { t: -.05 * i }); };
    for (i = 0; i < Math.round(4 + 7 * pw); i++) spark();
    if (pw >= .9) { for (i = 0; i < Math.round(5 * pw); i++) clod(); for (i = 0; i < 4; i++) puff(i); }
    if (o) kick(o, pw, an);
  }
  function near(s, d) { var O = I().O(), best = null, bd = d, k; for (k in O) { var r = Q.rect(O[k]); if (!r) continue; var x = Math.max(r.l - s.x, 0, s.x - r.r), y = Math.max(r.t - s.y, 0, s.y - r.b), q = Math.hypot(x, y); if (q < bd) { bd = q; best = O[k]; } } return best; }
  function baseBtn(uid) { return document.querySelector('#s19qBases [data-s19base="' + String(uid).replace(/"/g, "") + '"]'); }
  // what is hit is pushed the way the round was flying and shakes; a Base's plate shakes with it
  var KICK = {}, KRAF = 0;
  function kick(o, pw, an) {
    if (calm() || SS.PREF.shake === false) return; KICK[o.uid] = { t: performance.now(), d: 240 + 90 * Math.min(1.5, pw), a: an, r: (4 + 7 * Math.min(1.5, pw)) * U() };
    var b = o.type === "base" && baseBtn(o.uid); if (b) { b.classList.remove("s19sHit"); void b.offsetWidth; b.classList.add("s19sHit"); } if (!KRAF) KRAF = requestAnimationFrame(kicks);
  }
  function kicks(now) {
    KRAF = 0; var O = I().O(), k, any = false;
    for (k in KICK) { var c = KICK[k], o = O[k], q = Math.max(0, (now - c.t) / c.d); if (!o || !o.mesh) { delete KICK[k]; continue; } if (q >= 1) { o.mesh.position.x = c.x0 || 0; o.mesh.position.z = c.z0 || 0; delete KICK[k]; continue; }
      if (c.x0 == null) { c.x0 = o.mesh.position.x; c.z0 = o.mesh.position.z; } any = true; var w = (1 - q) * Math.cos(q * 26) * c.r / SC.ppu(o.grp.position); o.mesh.position.x = c.x0 + Math.cos(c.a) * w; o.mesh.position.z = c.z0 + Math.sin(c.a) * w; }
    if (any) KRAF = requestAnimationFrame(kicks);
  }
  // the firing tile kicks back, away from its target
  function fire(a, b) { var p = mid(a), q = plateMid(b); FROM = p; if (!p || !q) return; kick(a, .55, Math.atan2(p.y - q.y, p.x - q.x)); }
  function flashOk() { var n = performance.now(); if (n - lastFlash < 420) return false; lastFlash = n; return true; }   // the whole screen brightens at most twice a second

  // ---------------------------------------------------------------- 4. in the hand
  var HOLD = null, TILT = { vx: 0, vy: 0, px: null, py: 0, raf: 0 };
  function ghost() { return $("dragGhost"); }
  function lift(d) {   // battle.js has put the picture in #dragGhost; a unit is its own tile, not the printed card
    var g = ghost(), im = g.querySelector("img"), r = null; if (d.kind === "marker" || !im) return; HOLD = { kind: d.kind, uid: d.uid, x: d.x, y: d.y, touch: d.type === "touch", from: null };
    if (d.kind === "unit") {
      var o = I().O()[d.uid], c = o && o.mesh.material.map && o.mesh.material.map.image, t = o && Q.rect(o);
      if (c && t) { var pad = o.mesh.userData.pad || 0, e = document.createElement("canvas"); e.width = c.width; e.height = c.height; e.getContext("2d").drawImage(c, 0, 0); e.style.cssText = "width:" + Math.round(t.r - t.l + 2 * pad) + "px;height:" + Math.round(t.b - t.t + 2 * pad) + "px"; e.className = "pc"; g.replaceChild(e, im); r = { x: (t.l + t.r) / 2, y: (t.t + t.b) / 2 }; o.mesh.material.opacity = .4; o.glow.visible = false; HOLD.dim = o; }
    } else {
      var fan = window.S57 && S57.on(), h = d.c && (fan ? S57.card(d.c.id, d.ix) : document.querySelector('#s19cHand [data-s19c="' + String(d.c.id).replace(/"/g, "") + '"]')), q = h && h.getClientRects().length ? h.getBoundingClientRect() : d.im && d.im.getBoundingClientRect ? d.im.getBoundingClientRect() : null;
      if (q && q.width) r = { x: q.left + q.width / 2, y: q.top + q.height / 2 }; im.className = "pc"; gone(fan ? null : d.c && d.c.id);   // M0-57: the open hand of a phone closes the gap itself
    }
    HOLD.from = r || { x: d.x, y: d.y }; g.classList.remove("s19sIn"); if (!calm()) { void g.offsetWidth; g.classList.add("s19sIn"); } snd("card_slide", .5); tilt0();
  }
  // the place it was taken from in the hand is empty while it is held
  function gone(id) { var e = $("s19sGone"); if (!e) { e = document.createElement("style"); e.id = "s19sGone"; document.head.appendChild(e); } e.textContent = id ? 'html.s19s2 #s19cHand [data-s19c="' + String(id).replace(/["\\]/g, "") + '"]{opacity:.22!important}' : ""; }
  function tilt0() { TILT.vx = TILT.vy = 0; TILT.px = null; if (!TILT.raf) TILT.raf = requestAnimationFrame(lean); }
  // it leans against its travel and straightens when the hand rests
  function lean() {
    TILT.raf = 0; var g = HOLD && HOLD.kind === "marker" ? $("s19sPc") : ghost(), pc = g && g.querySelector(".pc"); if (!HOLD || !pc) return; if (calm()) { pc.style.transform = ""; return; }
    if (TILT.px == null) { TILT.px = HOLD.x; TILT.py = HOLD.y; } var dx = HOLD.x - TILT.px, dy = HOLD.y - TILT.py; TILT.px = HOLD.x; TILT.py = HOLD.y; TILT.vx += (dx - TILT.vx) * .25; TILT.vy += (dy - TILT.vy) * .25;
    var c = function (v, m) { return Math.max(-m, Math.min(m, v)); }; pc.style.transform = "perspective(700px) rotateY(" + c(TILT.vx * 1.6, 20).toFixed(1) + "deg) rotateX(" + c(-TILT.vy * 1.6, 18).toFixed(1) + "deg) rotate(" + c(TILT.vx * .5, 9).toFixed(1) + "deg)"; TILT.raf = requestAnimationFrame(lean);
  }
  // let go: played, it is set down where it lands; not played, it goes back to its place (180 ms)
  function letGo() {
    if (!HOLD || HOLD.kind === "marker") return; var h = HOLD, g = ghost(); HOLD = null; gone(""); if (h.dim && h.dim.mesh) { h.dim.mesh.material.opacity = 1; h.dim.glow.visible = true; } g.classList.remove("s19sIn"); if (g.style.display === "none" || calm() || G().skip) return;
    var pc = g.querySelector(".pc"); if (!pc) return; var r = pc.getBoundingClientRect(), copy, w = pc.offsetWidth; if (pc.tagName === "CANVAS") { copy = document.createElement("canvas"); copy.width = pc.width; copy.height = pc.height; copy.getContext("2d").drawImage(pc, 0, 0); } else copy = pc.cloneNode(true);
    var n = G().pend && G().pend.n; copy.className = "s19sBack" + (h.kind === "card" && window.S57 && S57.on() ? " s20zNo" : ""); copy.style.cssText = "width:" + Math.round(w) + "px;left:" + Math.round(r.left + r.width / 2) + "px;top:" + Math.round(r.top + r.height / 2) + "px";
    document.body.appendChild(copy);   // at once, where he let go: a moment later there would be one picture without the card
    setTimeout(function () { var q = G(), up = $("preview"), took = q.busy || !q.pend || q.pend.n !== n || (up && getComputedStyle(up).display !== "none"); if (q.landing) return copy.remove(); void copy.offsetWidth;
      if (took) { copy.classList.add("down"); snd("card_place", .55); } else { copy.classList.add("home"); copy.style.left = Math.round(h.from.x) + "px"; copy.style.top = Math.round(h.from.y) + "px"; snd("card_slide", .35); } setTimeout(function () { copy.remove(); }, 260); }, 0);
  }
  addEventListener("pointermove", function (e) { if (HOLD && HOLD.kind !== "marker") { HOLD.x = e.clientX; HOLD.y = e.clientY; } }, true);
  addEventListener("pointerup", letGo, true); addEventListener("pointercancel", letGo, true); addEventListener("keydown", function (e) { if (e.key === "Escape") letGo(); }, true); addEventListener("blur", letGo);

  // the Force Marker: the piece itself in the hand (99_zzzz_s19l_left.js runs the drag and answers it; its small square is not drawn)
  var MK = null;
  addEventListener("pointermove", function (e) {
    if (!on()) return; var sq = $("s19lGhost"); if (!sq || sq.className !== "mk" || sq.style.display === "none") return; var x = e.clientX, y = e.clientY;
    if (!MK) {
      var pic = SC.picture("you"); if (!pic) return; var g = $("s19sPc"); if (!g) { g = document.createElement("div"); g.id = "s19sPc"; g.setAttribute("aria-hidden", "true"); document.body.appendChild(g); }
      g.innerHTML = '<i class="sh"></i>'; pic.canvas.className = "pc"; pic.canvas.style.width = pic.canvas.style.height = pic.px + "px"; g.appendChild(pic.canvas); g.style.setProperty("--d", pic.px + "px"); g.className = calm() ? "" : "in"; g.style.display = "block";
      MK = { from: G().view && G().view.you.marker }; HOLD = { kind: "marker", x: x, y: y, touch: e.pointerType === "touch" }; SC.lift("you"); snd("ui_turn", .4); tilt0();
    }
    HOLD.x = x; HOLD.y = y; var gh = $("s19sPc"); gh.style.left = x + "px"; gh.style.top = (y - (HOLD.touch ? 34 : 0)) + "px";
  }, true);
  function endMk(e) {
    if (!MK) return; var x = HOLD ? HOLD.x : 0, y = HOLD ? HOLD.y : 0, m = MK, g = $("s19sPc"), z = document.querySelectorAll("#s19bField .rt .z"), k = -1; MK = null; HOLD = null; if (g) g.style.display = "none";
    Array.prototype.forEach.call(z, function (b, i) { var r = b.getBoundingClientRect(); if (x >= r.left && x < r.right) k = i; }); var ok = e.type === "pointerup" && k >= 0, n = G().pend && G().pend.n;
    setTimeout(function () { var went = ok && (G().busy || !G().pend || G().pend.n !== n) && k + 1 !== m.from; if (went) hold(k + 1, m.from); SC.drop("you", x, y, calm(), function (p) { snd("card_place", .9); dust(p.x, p.y); }); }, 0);
  }
  addEventListener("pointerup", endMk, true); addEventListener("pointercancel", endMk, true); addEventListener("keydown", function (e) { if (e.key === "Escape" && MK) endMk(e); }, true);
  // the engine answers a moment after the piece is set down: until then it stands where it was put, not back where it was
  function hold(z, from) { var v = G().view; if (!v || !v.you || v.you.marker !== from) return; v.you.marker = z; try { I().sync(); } catch (e) { } }
  function dust(x, y) {
    var u = U() * (phone() ? .6 : 1); bit(.42, function (g, q) { var e = 1 - Math.pow(1 - q, 3); g.globalAlpha = (1 - q) * .8; g.strokeStyle = "#cfe9f7"; g.lineWidth = 3 * u * (1 - q) + .5; g.beginPath(); g.ellipse(x, y, (30 + 44 * e) * u, (13 + 19 * e) * u, 0, 0, 6.3); g.stroke(); g.globalAlpha = 1; });
    var puff = function (i) { var a = i / 6 * 6.28 + .3; bit(.5, function (g, q) { g.globalAlpha = .4 * (1 - q); spr("184,168,136", 1)(g, x + Math.cos(a) * (26 + 40 * q) * u, y + Math.sin(a) * (11 + 16 * q) * u, (8 + 14 * q) * u); g.globalAlpha = 1; }); }; for (var i = 0; i < 6; i++) puff(i);
  }

  // ---------------------------------------------------------------- 5. the Mission Track: a space's cards, whole
  var SLOT = null, BACKF = null, THRU = false;
  function sideTrack(own) { var v = G().view; return ((v && (own ? v.you : v.bot)) || {}).track || []; }
  function spaceOf(t) { return Math.max(0, Math.min(3, +t.space || 0)); }
  function inSpace(own, k) { return sideTrack(own).map(function (t, i) { return { t: t, i: i }; }).filter(function (q) { return spaceOf(q.t) === k; }); }
  function open(own, k) { SLOT = { own: own, k: k }; BACKF = document.activeElement; slot(); try { $("s19sSlot").querySelector(".x").focus({ preventScroll: true }); } catch (e) { } snd("ui_open", .4); }
  function shut() { var e = $("s19sSlot"); if (!SLOT) return; SLOT = null; if (e) e.hidden = true; try { if (BACKF && BACKF.focus) BACKF.focus({ preventScroll: true }); } catch (x) { } snd("ui_close", .35); }
  var FACES = {};
  function faceOf(t) { if (FACES[t.name]) return FACES[t.name]; var f = (G().faces || {})[t.name] || t; try { return (FACES[t.name] = SS.drawCard(f, 1.6).toDataURL("image/jpeg", .9)); } catch (e) { return ""; } }
  function linesOf(t) { var f = (G().faces || {})[t.name] || t, l = (f.lines || []).map(function (x) { return typeof x === "string" ? x : (x.head || x.name || "") + (x.body ? ": " + x.body : ""); }).filter(Boolean); return l.length ? l : f.text ? [String(f.text)] : []; }
  function when(k) { return k ? k + (k === 1 ? " space to H-Hour" : " spaces to H-Hour") : "H-Hour"; }
  function slot() {
    if (!SLOT) return; var e = $("s19sSlot");
    if (!e) {
      e = document.createElement("div"); e.id = "s19sSlot"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "Mission Track"); document.body.appendChild(e);
      e.addEventListener("click", function (ev) { ev.stopPropagation(); var b = ev.target.closest("button"); if (!b) { if (ev.target === e) shut(); return; } if (b.classList.contains("x")) return shut();
        if (b.dataset.k) { SLOT = { own: +b.dataset.own, k: +b.dataset.k }; slot(); var n = e.querySelector('[data-own="' + SLOT.own + '"][data-k="' + SLOT.k + '"]'); if (n) n.focus({ preventScroll: true }); snd("ui_turn", .4); return; }
        if (b.dataset.i) { var c = document.querySelector('#mtrack [data-own="' + SLOT.own + '"][data-tr="' + b.dataset.i + '"]'); shut(); if (c) { THRU = true; try { c.click(); } finally { THRU = false; } } } });
    }
    var row = function (own, nm) { var h = '<div class="rw ' + (own ? "own" : "foe") + '"><b>' + nm + "</b>"; for (var k = 0; k < 4; k++) { var n = inSpace(own, k).length, me = SLOT.own === own && SLOT.k === k; h += '<button type="button" data-own="' + own + '" data-k="' + k + '" class="' + (me ? "me " : "") + (n ? "has" : "") + '" aria-pressed="' + me + '" aria-label="' + (own ? "Yours, " : "Enemy, ") + when(k) + ", " + n + (n === 1 ? " card" : " cards") + '">' + (k || "H") + (n ? "<i>" + n + "</i>" : "") + "</button>"; } return h + "</div>"; };
    var cs = inSpace(SLOT.own, SLOT.k), h = '<div class="bx"><div class="hd"><h3>' + (SLOT.own ? "YOUR" : "ENEMY") + " MISSION TRACK <em>" + when(SLOT.k) + '</em></h3><button type="button" class="x" aria-label="Close">\u2715</button></div><div class="cs' + (cs.length === 1 ? " one" : "") + '">' +
      (cs.length ? cs.map(function (q) { return '<button type="button" class="cd" data-i="' + q.i + '" aria-label="' + esc(q.t.name) + '. Press to read."><img alt="" src="' + faceOf(q.t) + '"><span class="tx"><b>' + esc(q.t.name) + "</b>" + ((window.S45 && S45.on()) && q.t.condition ? "<span>" + S45.works(q.t) + "</span>" : "") + linesOf(q.t).map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("") + "</span></button>"; }).join("") : '<p class="no">No cards.</p>') + '</div><div class="ft">' + row(0, "ENEMY") + row(1, "YOURS") + "</div></div>";
    if (e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; } e.hidden = false;
  }
  document.addEventListener("click", function (e) {   // before the page's own press on one small card: the space under the finger opens
    if (THRU || !on()) return; var m = e.target.closest && e.target.closest("#mtrack"); if (!m) return; e.stopPropagation(); e.preventDefault(); if (SLOT) return shut();
    var best = null, bd = 1e9, x = e.clientX, y = e.clientY;
    Array.prototype.forEach.call(m.querySelectorAll(".s19bTr"), function (r) { var own = r.classList.contains("own") ? 1 : 0; Array.prototype.forEach.call(r.querySelectorAll(".ms"), function (s) { var q = s.getBoundingClientRect(), k = parseInt((s.querySelector("i") || s).textContent, 10) || 0, d = Math.hypot(x - (q.left + q.right) / 2, y - (q.top + q.bottom) / 2); if (d < bd) { bd = d; best = { own: own, k: k }; } }); });
    if (best) open(best.own, best.k);
  }, true);
  document.addEventListener("keydown", function (e) {
    if (!SLOT) return; if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); shut(); return; }
    if (e.key === "Tab") { var f = $("s19sSlot").querySelectorAll("button"), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } return; }
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; var i = (SLOT.own * 4 + SLOT.k + (e.key === "ArrowRight" ? 1 : 7)) % 8; SLOT = { own: i >> 2, k: i % 4 }; slot(); e.preventDefault(); e.stopPropagation();
  }, true);

  // ---------------------------------------------------------------- 8. the Bases' own pictures
  var MAP = null; fetch("assets/bases/bases.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (m) { if (m && m.byId && m.groups) { MAP = m; api.sprites = true; if (on()) try { I().sync(); } catch (e) { } } }, function () { });
  function basePic(b, side) {
    if (!MAP) return ""; var gr = MAP.byId[String(b.id || "")] || MAP.byId[String(b.cid || "")]; if (!gr || !MAP.groups[gr]) gr = /hub/i.test(b.kind || "") ? "sustainment" : /stag/i.test(b.kind || "") ? "staging" : "fob"; var st = b.dev ? "destroyed" : b.dmg ? "damaged" : "whole";
    return '<span class="pic ' + st + '" aria-hidden="true"><img alt="" draggable="false" src="assets/bases/' + gr + "_" + st + "_" + (side === "foe" ? "enemy" : "friendly") + '.webp">' + (st === "whole" ? "" : '<i class="sm a"></i><i class="sm b"></i>' + (st === "destroyed" ? '<i class="sm c"></i><i class="sm d"></i>' : "") + '<i class="fl"></i>') + "</span>";
  }

  // ---------------------------------------------------------------- the arrange step's words (Sprint 19 L3; Second_Read_Of_New_Words_v0.1.md)
  // The limit and the total are the question's own; the home Zone's part is the engine's rule "home_bonus", as the page's first-time tips read it.
  // The 4.5R question gives no numbers (they are the view's) and nothing gives its home bonus, so there the total is not split.
  function arrange() {
    var p = G().pend, v = G().view; if (!p || p.kind !== "arrange" || p.coach || !v) return "";
    var y = v.you, m = /^Arrange your rows\. Frontline holds (\d+)\. Frontline Strength now (\d+)\.$/.exec(p.prompt), four = !m && /^Arrange your Frontline and Rear Area\.$/.test(p.prompt); if (!m && !four) return "";
    var lim = m ? +m[1] : y.limit, all = m ? +m[2] : y.strength, home = four ? y.zone === 1 : y.marker === 1, R = (G().setupData && G().setupData.rules) || {}, lost = v.contact ? "" : " (lost if you advance)";
    var more = (four && y.strength_from) || [], cards = more.reduce(function (n, f) { return n - f[1]; }, all - (home && m ? R.home_bonus : 0)), from = more.map(function (f) { return f[1] + " from " + f[0]; });
    if (home && m && !R.home_bonus || !(cards >= 0)) return "";
    var h = "Frontline: " + ((window.S45 && S45.on()) ? S45.rowTaken(y, "front")[0] + " of " + lim + " slots" : y.front.length + " of " + lim + " cards") + ". Frontline Strength " + all;
    if (home && four) return h + (from.length ? ", " + from.join(", ") : "") + ". It includes your home Zone\u2019s bonus" + lost + ".";
    if (home) return h + ": " + cards + " from cards, " + R.home_bonus + " from your home Zone" + lost + ".";
    return h + (from.length ? ": " + [cards + " from cards"].concat(from).join(", ") : all ? ", from cards" : "") + ".";
  }
  function firstTip() {
    var t = G().tipNow, R = (G().setupData && G().setupData.rules) || {}; if (!t || t.key !== "arrange") return "";
    return "Frontline cards count for Frontline Strength, and so does your home Zone" + (R.home_bonus ? " (+" + R.home_bonus + ")" : "") + ". They shield the Rear Area and your Bases. If your Frontline is empty, the enemy can attack both.";
  }
  function put(e, t) { if (e && t && e.textContent !== t) e.textContent = t; }
  function clearer(p) {
    put(p.querySelector(".pbody .instr") || p.querySelector(".instr"), arrange());
    var t = firstTip(), e = t && p.querySelector(".ftip p"), b = e && e.querySelector("b"); if (b && b.nextSibling && b.nextSibling.nodeValue !== " " + t) b.nextSibling.nodeValue = " " + t;
  }

  // ---------------------------------------------------------------- 9. nothing left to do
  var WORDS = { none: "Nothing you can do now. Choose PASS.", noneD: "Nothing you can deploy now. Choose DONE DEPLOYING.", auto: "Nothing you can do now. Passing for you.", done: "Passed for you: there was nothing you could do.", label: "Pass for me when nothing can be done", sub: "In Operations, when PASS is your only choice, the table passes for you and says so." };
  function only() { var g = G(), p = g.pend; if (!p || g.playing || g.busy || g.over || p.coach || g.replay || (g.queue && g.queue.length)) return null; var o = p.options || []; if (o.length !== 1) return null; if (p.kind === "action" && /^Pass\b/.test(o[0])) return "pass"; if (p.kind === "deploy" && /^Done deploying/.test(o[0])) return "deploy"; return null; }
  var AUTO = null;
  // PASS itself is what a finger would meet: no menu, reader, list or raised hand stands over the table
  function clear() { var b = document.querySelector('#prompt button[data-i="0"]'), r = b && b.getBoundingClientRect(), e = r && r.width && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === b || b.contains(e)) && !SLOT && !document.hidden && !DE.classList.contains("s19cUp"); }
  function autoGo(n) { var a = AUTO; if (!a || a.n !== n || a.off || only() !== "pass" || !G().pend || G().pend.n !== n) return; var b = document.querySelector('#prompt button[data-i="0"]'); if (!b) return; if (!clear()) { AUTO = null; return; } if (!(window.S45T && S45T.on())) note(WORDS.done); api.passed++; b.click(); var y = $("cfYes"); if (y) y.click(); }
  function says() { var w = on() ? only() : null, n = G().pend && G().pend.n; return !w ? "" : AUTO && AUTO.n === n && !AUTO.off ? (window.S45T && S45T.on()) ? S45T.passWords("") : WORDS.auto : w === "pass" ? (window.S45T && S45T.on()) && S45T.passes() && !(AUTO && AUTO.n === n) && clear() ? S45T.passWords("") : WORDS.none : WORDS.noneD; }
  function rest() {
    if (window.S45W) { S45W.gold = rest; if (S45W.still()) { if (AUTO) { clearTimeout(AUTO.t); AUTO = null; } return; } }   /* M0-52a: the page's own pass counts from the question, never from the row laid before it */
    var w = on() ? only() : null, p = $("prompt"), g = G(), n = g.pend && g.pend.n; DE.classList.toggle("s19sDone", !!w);
    // PASS is gold only when it is the only answer the engine gives; beside any other (a card, a unit, a Base) it is quiet, in the same place
    var pd = g.pend, m = p && p.querySelector(".s19cAct"), i = m && m.dataset.i, quiet = on() && !!pd && pd.kind === "action" && i != null && /^Pass\b/.test((pd.options || [])[i] || "") && pd.options.length > 1; if (m) m.classList.toggle("s19sQuiet", quiet);
    if (w === "pass" && ((window.S45T && S45T.on()) ? S45T.passes() : SS.PREF.autopass === true) && (AUTO || clear())) { if (!AUTO || AUTO.n !== n) { if (AUTO) clearTimeout(AUTO.t); AUTO = { n: n, t: setTimeout(function () { autoGo(n); }, (window.S45W && S45W.on()) ? (S45W.lengths ? S45W.lengths.autoPass : 1.33) * 1000 / (G().speed || 1) : 1800) }; } }
    else if (AUTO && (!w || AUTO.n !== n)) { clearTimeout(AUTO.t); AUTO = null; }
    if (on() && p) clearer(p);
    if (w && p) { var ins = p.querySelector(".pbody .instr") || p.querySelector(".instr"), e = p.querySelector(".s19sNone"); if (ins && !e) { e = document.createElement("p"); e.className = "s19sNone"; e.setAttribute("role", "status"); ins.parentNode.insertBefore(e, ins); } var t = says(); if (e && e.textContent !== t) e.textContent = t; }
  }
  addEventListener("pointerdown", function () { if (AUTO && !AUTO.off) { AUTO.off = true; clearTimeout(AUTO.t); setTimeout(rest, 0); } }, true);   // a press anywhere keeps the turn: he may want Undo, or to look
  addEventListener("keydown", function () { if (AUTO && !AUTO.off) { AUTO.off = true; clearTimeout(AUTO.t); setTimeout(rest, 0); } }, true);
  var NT = 0; function note(t) { var e = $("s19sNote"); if (!e) { e = document.createElement("div"); e.id = "s19sNote"; e.setAttribute("role", "status"); e.setAttribute("aria-live", "polite"); document.body.appendChild(e); } e.textContent = t; e.hidden = false; clearTimeout(NT); NT = setTimeout(function () { e.hidden = true; }, 4200); }
  (function () { try { var s = JSON.parse(localStorage.getItem("ss.settings") || "{}"); if (s && s.autopass === true && window.SS && SS.PREF) SS.PREF.autopass = true; } catch (e) { } })();

  // ---------------------------------------------------------------- 12. who plays what
  function two() { return !!(window.S86Two && S86Two.on()); }
  function decks() { var i = G().info || {}, f = i.forces || [], n = function (k, d) { return String((f[k] && f[k].list && f[k].name) || d || ""); }; return { you: n(0, i.you), bot: n(1, i.bot) }; }
  function who(side) { var n = decks()[side === "own" ? "you" : "bot"]; return n ? '<span class="who">' + esc(n) + "</span>" : ""; }
  function cap(s) { return String(s || "").toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }); }
  function w99(k) { var o = window.S99_WORDS; k.split(".").forEach(function (x) { o = o && o[x]; }); return typeof o === "string" ? o : ""; }
  function match() {
    var mn = $("menu"), e = $("s19sGame"); if (!mn) return; if (!on()) { if (e) e.remove(); return; }
    var i = G().info || {}, r = i.rules_in_play || {}, lv = window.S80Level && S80Level.words && S80Level.words.name, bl = { 2: "easy", 1: "medium", 0: "hard" }[r.bot_level], nm = i.names || ["You", ""], rows = [];
    var dk = decks(); if (i.you) rows.push([w99("deck.heading") || "YOUR DECK", dk.you]); if (i.bot) rows.push([w99("settings.tabs.opp") || "OPPONENT", dk.bot + (two() && nm[1] ? " \u00b7 " + nm[1] : "")]); if (i.terrain) rows.push([w99("map.word") || (i.rules === "45r" ? "Terrain Card" : "Map"), cap(i.terrain)]); if (bl && lv && lv[bl] && !two()) rows.push([w99("settings.tabs.level") || "DIFFICULTY", lv[bl]]);
    if (i.first) rows.push([w99("rules.first") || "FIRST PLAYER", i.first === "You" || i.first === nm[0] ? w99("rules.first_you") || "You" : i.first === "The bot" ? w99("rules.first_bot") || "AI Opponent" : i.first]);
    var h = rows.map(function (q) { return "<dt>" + esc(q[0]) + "</dt><dd>" + esc(q[1]) + "</dd>"; }).join(""); if (!e) { e = document.createElement("dl"); e.id = "s19sGame"; } if (e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; }
    var tm = $("s99tm"); if (tm && tm.parentNode === mn) { if (tm.nextSibling !== e) mn.insertBefore(e, tm.nextSibling); } else if (!e.parentNode) mn.appendChild(e);
  }
  function menu() { var m = $("menu"), o = on() && !!m && !m.hidden; if (o) match(); DE.classList.toggle("s19sMenu", o); }

  // ---------------------------------------------------------------- 10 and 11. the picture is drawn when it has something to show
  // Behind a menu that covers it the table is not drawn at all; while nothing happens on it, 30 times a second and not 60 or 144. A drag, a
  // move, an attack or a press has every frame. battle.js asks before each drawing (patches_99_zzzz_s19s_feel.py).
  var LASTD = 0, ACTIVE = 0, COVER = false, drawn = 0, skipped = 0;
  ["pointerdown", "pointermove", "pointerup", "wheel", "keydown", "resize"].forEach(function (k) { addEventListener(k, function () { ACTIVE = performance.now(); }, { capture: true, passive: true }); });
  function covered() { var c = $("cover"), g = G(); if (g.dirCam || g.opening || !c) return false; var st = getComputedStyle(c); return st.display !== "none" && st.visibility !== "hidden" && +st.opacity > .99; }
  function still(busy) {
    if (!Q.chosen()) return false; var n = performance.now(), g = G(); if (COVER && n - LASTD < 1000) { skipped++; return true; }
    if (busy || g.playing || g.busy || g.dirCam || HOLD || MK || bits.length || n - ACTIVE < 600) ACTIVE = Math.max(ACTIVE, busy || g.playing ? n : ACTIVE); else if (n - LASTD < 30) { skipped++; return true; }
    LASTD = n; drawn++; return false;
  }
  // The ground does not move, so on a laptop or larger it is drawn once into a picture and that picture is laid under everything else; it is
  // drawn afresh when the camera, the window or the map changes, and the whole scene is drawn as before while the camera moves or shakes.
  var GR = { rt: null, key: "", last: "", quad: null, used: 0 };
  // the ground: every solid mesh drawn first (the land, what lies under it, the map's buildings); the Zones, the pieces and the units are see-through or drawn later
  function groundOf(sc) { var out = [], big = false; sc.traverseVisible(function (e) { var p = e.isMesh && e.geometry && e.geometry.attributes && e.geometry.attributes.position; if (p && e.renderOrder <= 0 && !e.material.transparent) { out.push(e); if (p.count > 2000) big = true; } }); return big ? out : []; }
  function draw(R, sc, cam) {
    var g = null, L = Q.on() ? Q.sizes() : null, T = window.THREE;
    try {
      if (L && !L.phone && R.capabilities.isWebGL2 && T.WebGLMultisampleRenderTarget && !GR.off) g = groundOf(sc);
      if (!g || !g.length) return R.render(sc, cam);
      cam.updateMatrixWorld(); var z = R.getDrawingBufferSize(new T.Vector2()), k = [z.x, z.y, I().TER.key()].concat(cam.matrixWorld.elements.map(function (n) { return n.toFixed(4); }), cam.projectionMatrix.elements.map(function (n) { return n.toFixed(4); }), g.map(function (m) { return m.uuid + m.matrixWorld.elements.join() + (m.material && m.material.color ? m.material.color.getHex() : "") + (m.material && m.material.map ? m.material.map.uuid + m.material.map.version : ""); })).join("|");
      if (k !== GR.key) {
        if (k !== GR.last) { GR.last = k; return R.render(sc, cam); }   // still moving: the whole scene, as before
        if (!GR.rt || GR.rt.width !== z.x || GR.rt.height !== z.y) { if (GR.rt) GR.rt.dispose(); GR.rt = new T.WebGLMultisampleRenderTarget(z.x, z.y, { format: T.RGBAFormat, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); }
        var hid = []; sc.traverseVisible(function (e) { if ((e.isMesh || e.isSprite || e.isLine) && g.indexOf(e) < 0) hid.push(e); }); hid.forEach(function (m) { m.visible = false; }); try { R.setRenderTarget(GR.rt); R.clear(); R.render(sc, cam); } finally { R.setRenderTarget(null); hid.forEach(function (m) { m.visible = true; }); } GR.key = k;
      }
      if (!GR.quad) { GR.quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }", fragmentShader: "uniform sampler2D t; varying vec2 v; void main() { gl_FragColor = vec4(texture2D(t, v).rgb, 1.0); }", depthTest: false, depthWrite: false, fog: false })); GR.quad.frustumCulled = false; GR.quad.renderOrder = -1000; }
      GR.quad.material.uniforms.t.value = GR.rt.texture; g.forEach(function (m) { m.visible = false; }); T.Scene.prototype.add.call(sc, GR.quad); try { R.render(sc, cam); } finally { T.Scene.prototype.remove.call(sc, GR.quad); g.forEach(function (m) { m.visible = true; }); } GR.used++;
    } catch (e) { GR.off = String(e); R.render(sc, cam); }
  }
  // a very large window at a high pixel ratio: the ground is drawn with no more than six million points (the units' words are drawn at the screen's own)
  function ratio(o) { var R = I().renderer, d = Math.min(window.devicePixelRatio || 1, 2), k = o ? Math.min(d, Math.max(1, Math.sqrt(6e6 / (innerWidth * innerHeight)))) : d; if (Math.abs(R.getPixelRatio() - k) > .01) R.setPixelRatio(k); }

  // ---------------------------------------------------------------- the watch
  var was = false, was2 = false;
  function tick() {
    var o = on(); if (o !== was) { was = o; if (I()) layers(o); DE.classList.toggle("s19s2", o); if (!o) { shut(); chosen(null); arrow = null; bits = []; run(); DE.classList.remove("s19sDone", "s19sMenu"); } }
    if (Q.chosen()) COVER = covered(); if (I() && (o || was2)) { ratio(o); was2 = o; } DE.classList.toggle("s19sCalm", o && calm()); if (o) { rest(); if (SLOT) slot(); } menu();
  }
  setInterval(function () { try { tick(); } catch (e) { api.err = String(e); } }, 250);
  if (window.MutationObserver) { var pr = $("prompt"), mn = $("menu"); if (pr) new MutationObserver(function () { try { if (on()) rest(); } catch (e) { } }).observe(pr, { childList: true, subtree: true }); if (mn) new MutationObserver(function () { try { menu(); } catch (e) { } }).observe(mn, { attributes: true, attributeFilter: ["hidden"] }); }
  // a press outside the open menu closes it, as RESUME does
  document.addEventListener("pointerdown", function (e) {
    if (!DE.classList.contains("s19sMenu") || !$("menu") || $("menu").contains(e.target)) return; if (e.target.closest && e.target.closest("#zoom,#settings,#lib,#fm,#log,#piles,#notice")) return; e.preventDefault(); e.stopPropagation(); $("menu").hidden = true;
    var st = function (v) { v.stopPropagation(); v.preventDefault(); }; addEventListener("click", st, true); setTimeout(function () { removeEventListener("click", st, true); }, 350);
  }, true);

  var api = window.S19S = { sprites: false, passed: 0, aim: aim, hit: hit, fire: fire, flashOk: flashOk, lift: lift, still: still, tight: tight, cost: cost, draw: draw, raise: raise, GR: GR, basePic: basePic, who: who, words: WORDS, open: open, only: only, says: says, tick: tick,
    place: function (P) { PIC = {}; (P ? P.bases : []).forEach(function (q) { var w = Math.min(q.w * .52, q.h * 1.14); PIC[q.b.uid] = { x: q.side === "own" ? q.l + w / 2 : q.l + q.w - w / 2, y: q.t + q.h * .52 }; }); },
    setRow: function (seg) { return seg(window.S45T ? S45T.passKey() : "autopass", WORDS.label, WORDS.sub, [[false, "Off"], [true, "On"]]); },
    info: function () { return { on: on(), arrow: arrow, bits: bits.length, hits: hits, slot: SLOT, only: only(), auto: AUTO && { n: AUTO.n, off: !!AUTO.off }, passed: api.passed, hold: HOLD && HOLD.kind, drawn: drawn, skipped: skipped, cover: COVER, ground: GR.used, groundOff: GR.off || 0, err: api.err }; } };
})();
