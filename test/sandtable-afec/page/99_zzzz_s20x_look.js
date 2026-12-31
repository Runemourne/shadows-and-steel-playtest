/* Sprint 20, package M0-77 (ui-frontend, number 99_zzzz_s20x): Look 1, the new table (drafts entry FM).
   In a game of the redesign on the sideways table the cards lie on a warm, lamp-lit sand table: one flat picture (look45/sand_table.webp, a
   render of the studio's own), drawn first inside the page's own canvas. The live 3D ground is out of the drawing and does no work. The Zone
   track is let into the sand. Words on bare ground stand on slate plates and Bases cast the cards' shadow (99_zzzz_s20x_look.css, under
   html.s45x).

   ONE SWITCH, read here and nowhere else: on in a game of the redesign (S45.on()) on the sideways table (S19Q.on()), once the plate has
   loaded, unless the address says look=0. Nothing is saved on the device. If the plate cannot be loaded, today's ground shows.

   The doors (patches_99_zzzz_s20x_look.py) are three lines in the staged 99_zzzz_s19q_scene.js: holds() before the ground is graded, drawn()
   at the end of each drawing, leave() when the sideways table is left. Nothing here moves, answers a press or adds a word. */
(function () {
  "use strict";
  var FILES = { phone: "page/look45/sand_table.webp", wide: "page/look45/sand_table_wide.webp" }, HAVE = {}, GONE = {}, busy = "", which = "", PW = 2520, PH = 1080, MID = [1259.5, 535.5], PHONE = [1867, 853], OVER = 1.04, DIM = .83;
  var OFF = /[?&]look=0(?:&|$)/.test(location.search || ""), DE = document.documentElement, T = window.THREE;
  var tex = null, paints = null, wait = 0, state = "", was = false, C = null, out = null, plate = null, bed = null, bedTex = null, cut = null, scale = null, pk = "", bk = "", ticks = 0;
  function I() { return window.S19Q_IN; }
  function table() { return !OFF && !!T && !!I() && !!window.S45 && !!S45.wanted && !!window.S19Q && S19Q.on(); }
  function on() { return state === "ready" && table() && S45.on(); }

  // ---- the plate is fetched as soon as the redesign's address has the sideways table up: at the menu, before START THE GAME
  function load() {
    if (!table()) return; var k = innerHeight < 500 || GONE.wide ? "phone" : "wide"; if (k === which || GONE[k] || busy) return;   // a phone's picture, or a PC's with the rails further out (M0-90); a window that changes from one to the other gets the other
    if (HAVE[k]) return take(k); busy = k; state = state || "loading"; var im = new Image();
    im.onload = function () {
      busy = ""; var tex = HAVE[k] = new T.Texture(im); tex.minFilter = I().renderer.capabilities.isWebGL2 ? T.LinearMipmapLinearFilter : T.LinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = I().renderer.capabilities.isWebGL2; tex.needsUpdate = true;
      take(k);
    };
    im.onerror = function () { busy = ""; GONE[k] = 1; if (k === "wide") return load(); if (!which) state = "none"; if (window.console) console.warn("The sand table's picture did not load. Today's ground is shown."); };
    im.src = FILES[k];
  }
  function take(k) { which = k; tex = HAVE[k]; if (paints) { paints[0].map = tex; paints[0].needsUpdate = true; } pk = ""; try { I().renderer.initTexture(tex); warm(); } catch (e) { api.err = String(e); } state = "ready"; if (on()) I().sync(); }

  function paint() {   // the two paints, made once
    if (!paints) { bedTex = new T.CanvasTexture(document.createElement("canvas")); bedTex.generateMipmaps = false; bedTex.minFilter = bedTex.magFilter = T.LinearFilter;
      paints = [new T.MeshBasicMaterial({ map: tex, vertexColors: true, fog: false, toneMapped: false, depthTest: false, depthWrite: false, side: T.DoubleSide }),
        new T.MeshBasicMaterial({ map: bedTex, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide })]; }
    return paints;
  }
  function warm() {   // the graphics chip is made ready at the menu, out of sight (a picture 4 dots wide): the first picture of the table then costs no more than any other
    var rt = new T.WebGLRenderTarget(4, 4); rt.texture.encoding = I().renderer.outputEncoding; try { alone(flat([0, 0, PW, PH]), paint(), rt); } finally { rt.dispose(); }
  }
  // the page shows its canvas for a frame or two before the sideways table is laid out: the plate is put on it as the game opens, so that the old ground is never seen there
  function ahead(e) { try { if (e.target.closest && e.target.closest('[data-s="start"]') && !was && state === "ready" && table()) { guard(); bare(); wait = performance.now() + 4000; } } catch (x) { api.err = String(x); } }
  function bare() { alone(flat(cutFor(innerWidth, innerHeight)), [paint()[0]], null); }
  // from the press until the table is laid out (4 seconds at the most) a drawing the page asks for shows the plate too, never the old ground; at any other time its drawing is its own
  function guard() {
    var R = I().renderer, real = R.render, busy = false; if (R.s45x) return; R.s45x = true;
    R.render = function (s) { if (wait && (was || !table() || performance.now() > wait)) wait = 0; if (!wait || busy || s !== I().scene || R.getRenderTarget()) return real.apply(this, arguments); busy = true; try { bare(); } finally { busy = false; } };
  }
  function flat(c) {   // the whole screen, with the enemy's ground dimmer above the middle, as lay() has it
    var y = [1, .1, -.02, -1], v = [DIM, DIM, 1, 1], p = [], uv = [], col = [], ix = [], i, g = new T.BufferGeometry();
    y.forEach(function (q, n) { [-1, 1].forEach(function (x) { p.push(x, q, 0); uv.push((x < 0 ? c[0] : c[2]) / PW, 1 - (c[1] + (c[3] - c[1]) * (1 - q) / 2) / PH); col.push(v[n], v[n], v[n]); }); });
    for (i = 0; i < 6; i += 2) ix.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); return g;
  }
  function alone(g, paints, rt) {   // one drawing of this pane with everything but the lights left out
    var R = I().renderer, S = I().scene, now = R.getRenderTarget(), rest = S.children.filter(function (m) { return m.visible && !m.isLight; }), add = paints.map(function (p) { var m = new T.Mesh(g, p); m.frustumCulled = false; T.Object3D.prototype.add.call(S, m); return m; });
    rest.forEach(function (m) { m.visible = false; });
    try { R.setRenderTarget(rt); R.render(S, new T.OrthographicCamera(-1, 1, 1, -1, -1, 1)); } finally { R.setRenderTarget(now); rest.forEach(function (m) { m.visible = true; }); add.forEach(function (m) { T.Object3D.prototype.remove.call(S, m); }); g.dispose(); }
  }

  // ---- which part of the picture this screen shows: the phone's cut shows the steel edge on all sides; a larger screen shows as much as fits
  function cutFor(w, h) {
    var ar = w / h, cw, ch; if (h < 500) { cw = ar > PHONE[0] / PHONE[1] ? PHONE[1] * ar : PHONE[0]; ch = cw / ar; } else { ch = PH; cw = ch * ar; }
    var k = Math.min(1, PW / cw, PH / ch); cw *= k; ch *= k; var l = Math.max(0, Math.min(PW - cw, MID[0] - cw / 2)), t = Math.max(0, Math.min(PH - ch, MID[1] - ch / 2)); return [l, t, l + cw, t + ch];
  }
  /* the rails' inner edge on this screen, for the PC's layout (99_zzzz_s20x_pc.js): the picture's own px, measured by M0-90 (its rails.json, inner and
     inner_line). L and R: where the ground begins at the left and at the right at a height y; the lip's four corners are cut */
  function rails(w, h) {
    var c = cutFor(w, h), k = w / (c[2] - c[0]), at = function (y) { var q = c[1] + y / k, e = 317.0 - (q - 124.7) * 0.18962, top = 379.0 - (q - 83.3) * 1.4976, foot = 177.5 + (q - 860.4) * 0.9496; return Math.max(e, top, foot); };
    return { top: (92 - c[1]) * k, bottom: (914 - c[1]) * k, L: function (y) { return (at(y) - c[0]) * k; }, R: function (y) { return (PW - at(y) - c[0]) * k; } };
  }
  // a flat pane square to the camera, at the table's own distance, so that a point of it is a point of the screen; a hit's shake moves it with the cards
  function pane(l, t, r, b, rows) {
    var c = I().camera, f = c.getWorldDirection(new T.Vector3()), d = C.at(innerWidth / 2, innerHeight / 2).sub(c.position).dot(f), p = [], uv = [], ix = [], i, j;
    for (i = 0; i <= rows; i++) for (j = 0; j < 2; j++) {
      var x = j ? r : l, y = t + (b - t) * i / rows, v = new T.Vector3(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(c).sub(c.position); v.multiplyScalar(d / v.dot(f)).add(c.position); p.push(v.x, v.y, v.z); uv.push(j, 1 - i / rows);
      if (i < rows && !j) { var o = i * 2; ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
    }
    var g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
  }
  function mesh(m, geo, mat, ro) { if (!m) { m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = ro; } else { m.geometry.dispose(); m.geometry = geo; } if (m.parent !== C.Q) C.Q.add(m); m.visible = true; return m; }

  function lay(L) {
    var w = innerWidth, h = innerHeight, k = [w, h, L.strip.y0, L.strip.y1, I().camera.position.toArray().join()].join(); if (k === pk && plate && plate.visible) return; pk = k;
    cut = cutFor(w, h); scale = [w / (cut[2] - cut[0]), h / (cut[3] - cut[1])];
    var ox = w * (OVER - 1) / 2, oy = h * (OVER - 1) / 2, R = 48, g = pane(-ox, -oy, w + ox, h + oy, R), uv = g.attributes.uv, col = [], i;
    for (i = 0; i < uv.count; i++) {   // the picture's place for each point; past its end its last dots go on (only a shaken camera shows them)
      var x = uv.getX(i) ? w + ox : -ox, y = -oy + (h + 2 * oy) * (1 - uv.getY(i)), q = Math.max(0, Math.min(1, (y - L.strip.y0) / Math.max(1, L.strip.y1 - L.strip.y0))), v = DIM + (1 - DIM) * q;
      uv.setXY(i, (cut[0] + x / scale[0]) / PW, 1 - (cut[1] + y / scale[1]) / PH); col.push(v, v, v);   // the enemy's ground a little dimmer, all the time; the step lies under the track
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    plate = mesh(plate, g, paint()[0], 0);
  }

  // ---- the Zone track, let into the sand: the light comes from the far side, so the far wall is in shadow and the near lip is lit
  function track(L, zones) {
    var S = L.strip, u = S.y1 - S.y0, U = innerHeight < 500 ? 1 : Math.max(1, u / 40), m = Math.ceil(7 * U), W = S.x1 - S.x0 + 2 * m, H = u + 2 * m, dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), k = [pk, S.x0, S.x1, L.you, L.foe, L.Z, dpr].join(); if (k === bk && bed && bed.visible) return; bk = k;
    paint(); var c = bedTex.image, g; c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr); g = c.getContext("2d"); g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0); g.translate(m - S.x0, m - S.y0);
    var x0 = S.x0, y0 = S.y0, w = S.x1 - S.x0, i, z, gr, fill = function (s, x, y, a, b) { g.fillStyle = s; g.fillRect(x, y, a, b); }, down = function (y, h2, a) { gr = g.createLinearGradient(0, y, 0, y + h2); a.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); return gr; };
    // the lip: sand pressed up along the near edge catches the lamps, and falls away; the far edge keeps a thin worn line
    fill(down(S.y1, 6 * U, [[0, "rgba(255,232,178,.95)"], [.3, "rgba(255,228,170,.7)"], [1, "rgba(255,226,166,0)"]]), x0 - 1.5 * U, S.y1, w + 3 * U, 6 * U);
    fill("rgba(255,232,180,.3)", x0 - 1.5 * U, y0 - 1.5 * U, w + 3 * U, 1.5 * U); fill("rgba(255,232,180,.4)", x0 - 1.5 * U, y0, 1.5 * U, u); fill("rgba(255,232,180,.4)", S.x1, y0, 1.5 * U, u);
    // the floor, and each side's ground on it: its own marker's Zone strongest
    g.save(); g.beginPath(); g.rect(x0, y0, w, u); g.clip(); fill("rgba(30,23,13,.4)", x0, y0, w, u);
    for (i = 1; i <= L.Z; i++) { z = zones[i - 1]; var you = i <= L.you, foe = i >= L.foe, Y = "rgba(74,150,196," + (i === L.you ? .62 : .26) + ")", F = "rgba(214,86,50," + (i === L.foe ? .62 : .3) + ")", zw = z.r - z.l;
      if (you && foe) { g.fillStyle = Y; g.beginPath(); g.moveTo(z.l, y0); g.lineTo(z.l + zw * .5 + u * .2, y0); g.lineTo(z.l + zw * .5 - u * .2, S.y1); g.lineTo(z.l, S.y1); g.fill(); g.fillStyle = F; g.beginPath(); g.moveTo(z.r, y0); g.lineTo(z.l + zw * .5 + u * .2, y0); g.lineTo(z.l + zw * .5 - u * .2, S.y1); g.lineTo(z.r, S.y1); g.fill(); }
      else if (you || foe) fill(you ? Y : F, z.l, y0, zw, u); }
    var th = Math.max(1.2, L.line || 1.2); for (i = 1; i < L.Z; i++) { fill("rgba(12,8,3,.55)", zones[i].l - th / 2 + th, y0, th, u); fill("rgba(250,236,200,.82)", zones[i].l - th / 2, y0, th, u); }
    // the walls: a dark far one, a short dark one at each end, and the near one taking a little light
    fill(down(y0, u * .42, [[0, "rgba(6,4,1,.95)"], [.22, "rgba(6,4,1,.82)"], [.5, "rgba(6,4,1,.34)"], [1, "rgba(6,4,1,0)"]]), x0, y0, w, u * .42);
    [[x0, 1], [S.x1, -1]].forEach(function (e) { gr = g.createLinearGradient(e[0], 0, e[0] + e[1] * 7 * U, 0); gr.addColorStop(0, "rgba(6,4,1,.7)"); gr.addColorStop(1, "rgba(6,4,1,0)"); g.fillStyle = gr; g.fillRect(Math.min(e[0], e[0] + e[1] * 7 * U), y0, 7 * U, u); });
    fill(down(S.y1 - 3 * U, 3 * U, [[0, "rgba(255,226,170,0)"], [1, "rgba(255,226,170,.34)"]]), x0, S.y1 - 3 * U, w, 3 * U); g.restore();
    bedTex.needsUpdate = true; bed = mesh(bed, pane(x0 - m, y0 - m, S.x1 + m, S.y1 + m, 1), paint()[1], 2);
  }

  // ---- the live ground out of the drawing. terrain.js adds its things one after another: the land, the skirt, the shade, 14 drifts of dust, a group of buildings; fires come later
  function things() {
    var K = I().scene.children, n = K.indexOf(C.land), a = n < 0 ? [] : K.slice(n, n + 18), g = a[17]; if (g && !g.isGroup) a.pop();
    K.forEach(function (m) { if (m.isSprite && m.position.y === .5 && m.material.color.getHex() === 0xff7a2a && a.indexOf(m) < 0) a.push(m); }); if (C.ground) a.push(C.ground); if (C.strip) a.push(C.strip); return a;
  }
  function hide() { out = out || []; things().forEach(function (m) { if (!m.visible) return; if (out.indexOf(m) < 0) out.push(m); m.visible = false; }); }
  function early() {   // one drawing of the plate and the track with everything else left out
    var rest = I().scene.children.concat(C.Q.children).filter(function (m) { return m.visible && !m.isLight && m !== C.Q && m !== plate && m !== bed; });
    rest.forEach(function (m) { m.visible = false; }); try { I().renderer.render(I().scene, I().camera); } finally { rest.forEach(function (m) { m.visible = true; }); }
  }
  // the disc of light round a Force Marker adds light: on sand it would be a pale stain over the track, so it is kept low
  function discs(low) { ["you", "foe"].forEach(function (k) { (C.marks && C.marks[k] ? C.marks[k].children : []).forEach(function (d) { if (d.isMesh && d.geometry.type === "CircleGeometry" && d.material.blending === T.AdditiveBlending) d.material.opacity = low ? .12 : .3; }); }); }
  // the unit in the hand has its own gold frame; the white light under it would lie on the sand as a stain and drown its neighbours' lights
  var held = null;
  function halo(on) { var g = window.SS && SS.G, u = on && g && g.sel, o = u && I().O()[u], h = o && o.glow || null; if (h === held) { if (h) h.visible = false; return; } if (held) held.visible = true; held = h && h.visible ? h : null; if (held) held.visible = false; }
  function restore() {   // everything as the ground's own file left it
    if (!was) return; was = false; DE.classList.remove("s45x"); [plate, bed].forEach(function (m) { if (m) { m.visible = false; if (m.parent) m.parent.remove(m); } }); (out || []).forEach(function (m) { m.visible = true; }); out = null; pk = bk = ""; discs(false); halo(false);
  }
  function tick() { var R = I() && I().TER; if (!R || R.s45x) return; var real = R.tick; R.s45x = true; R.tick = function () { if (was) { ticks++; halo(true); return; } return real.apply(this, arguments); }; }

  var api = window.S45X = {
    on: on, rails: rails,
    holds: function () { return on(); },
    drawn: function (c) {   // c: the ground's own things, L: this drawing's places, zones: where each Zone stands on the screen
      C = c; if (!on()) { if (was) { restore(); c.grade(); } return; }
      var first = !was; if (first) { was = true; DE.classList.add("s45x"); tick(); } hide(); discs(true); lay(c.L); track(c.L, c.zones);
      // the page draws its canvas only now and then behind a screen that covers it: the first picture of the table is drawn at once, so that the old ground is never seen under it
      // (the plate and the track alone, which costs next to nothing; the cards are drawn with them two frames later)
      if (first) Promise.resolve().then(function () { if (was) { early(); requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(function () { if (was) I().renderer.render(I().scene, I().camera); }, 0); }); }); } });
    },
    leave: restore,
    info: function () { return { on: was, plate: FILES[which || "phone"], state: state, cut: cut, scale: scale, landOut: was && things().every(function (m) { return !m.visible; }), groundTicksStopped: ticks }; }
  };
  if (OFF || !window.S45 || !S45.wanted) return;
  document.addEventListener("click", ahead, true);   // it only listens: the press goes on as before
  load(); setInterval(function () { try { load(); if (was && !on()) { var c = C; restore(); if (S19Q.on()) { c.grade(); I().sync(); } } } catch (e) { api.err = String(e); } }, 250);
})();
