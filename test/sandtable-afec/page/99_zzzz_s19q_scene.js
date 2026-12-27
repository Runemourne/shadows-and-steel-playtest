/* Sprint 19, package L1 (ui-frontend, number 99_zzzz_s19q): the ground of the new table, in the page's own 3D scene.
   Brief: docs/plans/sprint19/briefs/Brief_S19_L1_The_New_Look_Stage_1_The_Table_v0.1.md. Used only by page/99_zzzz_s19q_table.js while the new
   look is on; nothing here runs with the switch off. The game's own ground picture (terrain/) is graded down to a dark map with height
   lines from its own height grid, edge to edge; on it lie the Zone strip, the two Force Markers as pieces (the rectangle for yours, the
   diamond for the enemy: the military shapes) and the Bases as small models of plain shapes. No pack file is used.
   table.js says where each stands on the screen; this file turns those places into places on the ground, so the 3D and the live text line up. */
(function () {
  "use strict";
  var T = window.THREE, YOU = 0x6fc3f2, FOE = 0xf0694f, Y = .42;
  var I = null, Q = null, on = false, ground = null, land = null, graded = {}, gradeKey = "", hidden = [], strip = null, view = null, proto = {}, marks = null, models = [], lights = null, stripKey = "", viewKey = "";

  // ---- a point of the screen on the table's plane, and how many screen pixels one unit is there
  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function at(px, py) { var W = innerWidth, H = innerHeight, c = I.camera, v = V(px / W * 2 - 1, 1 - py / H * 2, .5).unproject(c).sub(c.position).normalize(), t = (Y - c.position.y) / v.y; return V(c.position.x + v.x * t, Y, c.position.z + v.z * t); }
  function on2(p) { var v = p.clone().project(I.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }
  function ppu(p) { var c = I.camera, d = p.clone().sub(c.position).dot(c.getWorldDirection(V(0, 0, 0))); return innerHeight / 2 / Math.tan(c.fov * Math.PI / 360) / d; }

  // ---- the plain shapes
  function std(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .7, metalness: .25, fog: false, transparent: true }, o || {})); }
  function flat(c, a, o) { return new T.MeshBasicMaterial(Object.assign({ color: c, transparent: true, opacity: a, depthWrite: false, depthTest: false, fog: false, side: T.DoubleSide }, o || {})); }
  function add(g, geo, m, x, y, z) { var b = new T.Mesh(geo, m); b.position.set(x, y, z); b.renderOrder = 5; g.add(b); return b; }
  function box(g, w, h, d, x, y, z, m) { return add(g, new T.BoxGeometry(w, h, d), m, x, y + h / 2, z); }
  function cyl(g, r1, r2, h, x, y, z, m, n) { return add(g, new T.CylinderGeometry(r1, r2, h, n || 24), m, x, y + h / 2, z); }
  function lay(g, geo, m, x, y, z, ro) { var p = new T.Mesh(geo, m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.renderOrder = ro || 3; g.add(p); return p; }
  function canvasTex(w, h, fn) { var c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); var t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  var beam = null; function beamTex() { return beam || (beam = canvasTex(64, 128, function (g, w, h) { var q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#fff"); q.addColorStop(.18, "#a2a2a2"); q.addColorStop(.5, "#3c3c3c"); q.addColorStop(.8, "#0d0d0d"); q.addColorStop(1, "#000"); g.fillStyle = q; g.fillRect(0, 0, w, h); })); }

  // a Hub: a walled yard, two halls, a mast and a dish. A Staging Base: a landing pad, shelters, tanks and stores.
  function baseModel(kind, foe) {
    var k = kind + (foe ? "f" : "y"); if (proto[k]) return proto[k].clone();
    var c = foe ? FOE : YOU, g = new T.Group(), dark = std(0x465156), mid = std(0x74817f), lite = std(0xa3ada8), deep = std(0x2b3438), lamp = new T.MeshBasicMaterial({ color: c, fog: false, transparent: true }), warm = new T.MeshBasicMaterial({ color: 0xffe2a0, fog: false, transparent: true });
    lay(g, new T.PlaneGeometry(3.4, 3.1), flat(0xffffff, .8, { map: I.TX.dark }), .2, .01, .2, 3);
    if (/hub/i.test(kind)) {
      box(g, 1.76, .1, 1.56, 0, 0, 0, deep); box(g, 1.62, .16, 1.42, 0, .06, 0, dark);
      box(g, .95, .5, .62, -.25, .2, -.3, mid); box(g, .99, .05, .66, -.25, .7, -.3, lite); box(g, .3, .12, .2, -.45, .75, -.3, mid); box(g, .5, .3, .7, .46, .2, .2, mid); box(g, .54, .04, .74, .46, .5, .2, lite); box(g, .5, .2, .3, -.42, .2, .42, lite);
      box(g, .1, .05, .5, .46, .54, .2, lamp); [-.55, -.35, -.15, .05].forEach(function (x) { box(g, .1, .08, .02, x, .4, .015, warm); });
      cyl(g, .03, .05, .8, .54, .2, -.44, lite, 8); box(g, .05, .05, .05, .54, 1, -.44, lamp);
      var d = add(g, new T.SphereGeometry(.3, 24, 10, 0, 7, 0, 1.15), std(0xc6cfcd, { side: T.DoubleSide, roughness: .5 }), .3, 1.02, -.36); d.rotation.set(2.2, 0, .5);
      [-.6, -.3, 0, .3, .6].forEach(function (x) { box(g, .09, .04, .02, x, .09, .785, lamp); });
    } else {
      box(g, 1.68, .08, 1.48, 0, 0, 0, deep); box(g, 1.56, .1, 1.36, 0, .04, 0, dark); cyl(g, .42, .44, .04, -.32, .13, .16, mid, 32);
      lay(g, new T.RingGeometry(.31, .36, 32), lamp, -.32, .178, .16, 5); box(g, .05, .012, .26, -.4, .17, .16, lamp); box(g, .05, .012, .26, -.24, .17, .16, lamp); box(g, .14, .012, .05, -.32, .17, .16, lamp);
      [-.36, .02, .4].forEach(function (z) { var t = add(g, new T.CylinderGeometry(.19, .19, .52, 3), lite, .42, .22, z); t.rotation.z = Math.PI / 2; box(g, .02, .1, .12, .155, .13, z, warm); });
      box(g, .3, .2, .2, -.45, .12, -.45, mid); box(g, .2, .32, .2, -.12, .12, -.48, mid); cyl(g, .1, .1, .2, .14, .12, -.5, lite, 16); cyl(g, .018, .03, .74, .34, .12, -.56, lite, 6); box(g, .05, .05, .05, .34, .86, -.56, lamp);
    }
    // brackets of light at its four corners, flat on the ground: this is a place that can be chosen
    var m = flat(c, .95, { blending: T.AdditiveBlending }), s = 1.06, l = s * .42, t = s * .06;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (a) { lay(g, new T.PlaneGeometry(l, t), m, a[0] * (s - l / 2), .02, a[1] * s, 4); lay(g, new T.PlaneGeometry(t, l), m, a[0] * s, .02, a[1] * (s - l / 2), 4); });
    lay(g, new T.CircleGeometry(s * 1.25, 40), flat(c, .14), 0, .012, 0, 2);
    proto[k] = g; return g.clone();
  }
  // a Force Marker: a weighted piece on a base, its face raised to the player
  function marker(foe) {
    var c = foe ? FOE : YOU, top = new T.Group(), g = new T.Group(), edge = new T.MeshBasicMaterial({ color: c, fog: false, transparent: true }); top.add(g); top.userData.body = g;
    lay(top, new T.PlaneGeometry(2, 1.9), flat(0xffffff, .9, { map: I.TX.dark }), .14, .005, .14, 4); lay(top, new T.CircleGeometry(.8, 48), flat(c, .3, { blending: T.AdditiveBlending }), 0, .01, 0, 4);
    cyl(g, .5, .57, .13, 0, 0, 0, std(0x232d32, { metalness: .55, roughness: .4 }), 48); var r = add(g, new T.TorusGeometry(.5, .024, 8, 56), edge, 0, .13, 0); r.rotation.x = Math.PI / 2; cyl(g, .06, .08, .3, 0, .13, 0, std(0x3a474d, { metalness: .6 }), 12);
    var s = new T.Shape(); (foe ? [[0, .43], [.43, 0], [0, -.43], [-.43, 0]] : [[-.45, .29], [.45, .29], [.45, -.29], [-.45, -.29]]).forEach(function (p, i) { if (i) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); }); s.closePath();
    var face = new T.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 2 }), ex = add(g, face, std(foe ? 0xa83c28 : 0x2f789f, { metalness: .5, roughness: .32, emissive: foe ? 0x1d0703 : 0x03131b }), 0, .46, .02); ex.rotation.x = -.82; ex.scale.setScalar(foe ? 1.12 : 1.02); if (!foe) g.rotation.y = .3;
    var ln = new T.LineSegments(new T.EdgesGeometry(face, 30), new T.LineBasicMaterial({ color: foe ? 0xffb3a2 : 0xc4ecff, fog: false, transparent: true, opacity: .9 })); ln.position.copy(ex.position); ln.rotation.copy(ex.rotation); ln.scale.copy(ex.scale); ln.renderOrder = 5; g.add(ln);
    return top;
  }

  // ---- the ground picture: the game's own, darker and quieter, with its height lines
  function grade() {
    if (window.S45X && S45X.holds()) return;   /* M0-77 */
    if (!land || !land.material.map || !land.material.map.image) return; var im = land.material.map.image, key = (im.src || "") + "|" + land.geometry.attributes.position.version; if (key === gradeKey) return; gradeKey = key;
    if (!graded[key]) { try {
      var w = 2048, h = 880, c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"); g.drawImage(im, 0, 0, w, h); var D = g.getImageData(0, 0, w, h), d = D.data, P = land.geometry.attributes.position, gw = land.geometry.parameters.widthSegments + 1, gh = land.geometry.parameters.heightSegments + 1, hs = new Float32Array(w), was = new Int16Array(w);
      for (var y = 0; y < h; y++) { var fy = y / (h - 1) * (gh - 1), y0 = Math.min(gh - 2, fy | 0), ty = fy - y0, left = 0;
        for (var x = 0; x < w; x++) { var fx = x / (w - 1) * (gw - 1), x0 = Math.min(gw - 2, fx | 0), tx = fx - x0, a = y0 * gw + x0, z = (P.getZ(a) * (1 - tx) + P.getZ(a + 1) * tx) * (1 - ty) + (P.getZ(a + gw) * (1 - tx) + P.getZ(a + gw + 1) * tx) * ty;
          var b = Math.floor(z / .15), i = (y * w + x) * 4, r = d[i], gg = d[i + 1], bl = d[i + 2], lum = (r * 3 + gg * 6 + bl) / 10, k = .8 - .46 * Math.max(0, lum / 255 - .42) / .58, ln = (x && b !== left) || (y && b !== was[x]) ? 1 : 0;
          left = b; was[x] = b; d[i] = (lum + (r - lum) * .62) * k * .84 + ln * 26; d[i + 1] = (lum + (gg - lum) * .62) * k * .97 + ln * 36; d[i + 2] = (lum + (bl - lum) * .62) * k + ln * 38; } }
      g.putImageData(D, 0, 0); var t = new T.CanvasTexture(c); t.anisotropy = I.renderer.capabilities.getMaxAnisotropy(); graded[key] = new T.MeshBasicMaterial({ map: t, fog: false });
    } catch (e) { graded[key] = land.material; } }
    ground.material = graded[key]; ground.visible = true; land.visible = false;
  }

  function start(IN) {
    if (on) return; on = true; I = IN; if (!Q) { Q = new T.Group(); lights = new T.Group(); lights.add(new T.HemisphereLight(0xd3e6f0, 0x2a3634, .95)); var s = new T.DirectionalLight(0xffe7c4, .85); s.position.set(-9, 15, 7); lights.add(s); Q.add(lights);
      var clr = new T.Mesh(new T.PlaneGeometry(.001, .001), flat(0, 0)); clr.renderOrder = 4.5; clr.frustumCulled = false; clr.onBeforeRender = function (r) { r.state.buffers.depth.setMask(true); r.clearDepth(); }; Q.add(clr); }   // the pieces stand on the ground wherever it rises: its hills never hide them
    I.scene.add(Q); hidden = [I.frontLine];
    I.scene.children.forEach(function (m) { var p = m.geometry && m.geometry.parameters; if (!p) return; if (p.width === 56 && p.height === 24 && m !== ground) land = m; if (p.width === 80 && p.height === 12.6) hidden.push(m); });
    hidden.forEach(function (m) { m.visible = false; });
    if (land && !ground) { ground = new T.Mesh(land.geometry, land.material); ground.rotation.x = -Math.PI / 2; Q.add(ground); } gradeKey = ""; grade();
  }
  function stop() { if (!on) return; if (window.S45X) S45X.leave(); on = false; I.scene.remove(Q); hidden.forEach(function (m) { m.visible = true; }); if (land) land.visible = true; stripKey = viewKey = ""; }
  function wipe(g) { while (g.children.length) { var m = g.children.pop(); if (m.geometry) m.geometry.dispose(); } }

  // L: { strip: {x0, x1, y0, y1}, y0, y1 (the field), you, foe, Z, piece, bases: [{x, y, size, kind, foe, dev}] }. Answers where each Zone and piece stands on the screen.
  function draw(L) {
    grade(); var a = at(L.strip.x0, L.strip.y1), b = at(L.strip.x1, L.strip.y1), zt = at(L.strip.x0, L.strip.y0).z, zb = a.z, zm = (zt + zb) / 2, zw = (b.x - a.x) / L.Z, i, out = { zones: [], marks: {} };
    var key = JSON.stringify([L.back, L.strip, L.y0, L.y1, L.you, L.foe, L.Z, innerWidth, innerHeight, a.x, zt]);
    if (key !== stripKey) { stripKey = key; if (!strip) { strip = new T.Group(); Q.add(strip); } wipe(strip);
      // the whole view a little darker, more at its edges: the tiles and pieces are drawn over this, so they keep their light
      var P = [[0, 0], [innerWidth, 0], [innerWidth, innerHeight], [0, innerHeight]].map(function (p) { return at(p[0], p[1]); }), geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute([].concat.apply([], P.map(function (p) { return [p.x, p.y, p.z]; })), 3));
      var N = 24, vp = [], uv = [], ix = []; for (var r = 0; r <= N; r++) for (var c = 0; c <= N; c++) { var q = at(innerWidth * c / N, innerHeight * r / N); vp.push(q.x, q.y, q.z); uv.push(c / N, 1 - r / N); if (r < N && c < N) { var o = r * (N + 1) + c; ix.push(o, o + N + 1, o + 1, o + 1, o + N + 1, o + N + 2); } }
      geo.setAttribute("position", new T.Float32BufferAttribute(vp, 3)); geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
      view = view || flat(0xffffff, 1, { map: canvasTex(256, 128, function (g, w, h) { g.fillStyle = "rgba(5,10,12,.1)"; g.fillRect(0, 0, w, h); g.save(); g.scale(1, h / w); var v = g.createRadialGradient(w / 2, w * .48, w * .3, w / 2, w * .5, w * .68); v.addColorStop(0, "rgba(3,6,8,0)"); v.addColorStop(1, "rgba(3,6,8,.82)"); g.fillStyle = v; g.fillRect(0, 0, w, w); g.restore();
        var l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, "rgba(4,8,10,.66)"); l.addColorStop(.17, "rgba(4,8,10,0)"); l.addColorStop(.8, "rgba(4,8,10,0)"); l.addColorStop(1, "rgba(4,8,10,.8)"); g.fillStyle = l; g.fillRect(0, 0, w, h); }) });
      var vm = new T.Mesh(geo, view); vm.renderOrder = 1; strip.add(vm);
      var quad = function (x, z, w, d, m, ro) { return lay(strip, new T.PlaneGeometry(w, d), m, x, Y, z, ro); }, D = zb - zt, X = b.x - a.x, px = 1 / ppu(V(0, Y, zm));
      quad((a.x + b.x) / 2, zm + 3 * px, X + 5 * px, D + 6 * px, flat(0x000000, .35), 2); quad((a.x + b.x) / 2, zm, X, D, flat(0x080d10, .8), 2); quad((a.x + b.x) / 2, zt + D * .16, X, D * .3, flat(0x6f8a94, .1), 2);
      var line = flat(0xb4ccd4, .62), th = Math.max(1.1, L.line || 1.2) * px;
      for (i = 1; i <= L.Z; i++) { var x = a.x + zw * (i - .5);
        [[L.you, YOU, 1], [L.foe, FOE, -1]].forEach(function (m) { if (m[0] !== i) return; quad(x, zm, zw, D, flat(m[1], .5, { blending: T.AdditiveBlending }), 3); var end = at(L.strip.x0, L.back ? (m[2] > 0 ? L.back.own : L.back.foe) : m[2] > 0 ? innerHeight : 0).z, len = Math.max(.2, Math.abs(end - (m[2] > 0 ? zb : zt)) * (L.back ? 1 : .7)), e = quad(x, m[2] > 0 ? zb + len / 2 : zt - len / 2, zw, len, flat(m[1], .4, { blending: T.AdditiveBlending, map: beamTex() }), 2); if (m[2] < 0) e.rotation.z = Math.PI; }); }
      [zt, zb].forEach(function (z) { quad((a.x + b.x) / 2, z, X, th, line, 3); }); for (i = 0; i <= L.Z; i++) quad(a.x + zw * i, zm, th, D, line, 3);
    }
    for (i = 1; i <= L.Z; i++) { var cx = a.x + zw * (i - .5); out.zones.push({ x: on2(V(cx, Y, zm)).x, l: on2(V(cx - zw / 2, Y, zm)).x, r: on2(V(cx + zw / 2, Y, zm)).x }); }
    if (!marks) { marks = { you: marker(false), foe: marker(true) }; Q.add(marks.you); Q.add(marks.foe); }
    var same = L.you === L.foe; [["you", L.you, -1], ["foe", L.foe, 1]].forEach(function (m) { var g = marks[m[0]], p = V(a.x + zw * (m[1] - .5) + (same ? m[2] * .27 * zw : zw * .2), Y, zm); g.scale.setScalar(L.piece / ppu(p)); if (!g.userData.to) g.position.copy(p); g.userData.to = p; if (L.still && !g.userData.held) { g.position.copy(p); g.userData.body.position.y = 0; } out.marks[m[0]] = on2(p); });
    var vk = JSON.stringify(L.bases) + stripKey; if (vk !== viewKey) { viewKey = vk; models.forEach(function (m) { Q.remove(m); }); models = (window.S19S && S19S.sprites ? [] : L.bases).map(function (b) { var p = at(b.x, b.y), m = baseModel(b.kind, b.foe); m.scale.setScalar(b.size / ppu(p) / 2.12); m.position.copy(p); m.rotation.y = b.foe ? -.32 : .32;
      if (b.dev) m.traverse(function (e) { if (e.material && e.material.color && e.renderOrder === 5) { e.material = e.material.clone(); e.material.color.multiplyScalar(.28); } }); Q.add(m); return m; }); }
    slide(); if (window.S45X) S45X.drawn({ L: L, zones: out.zones, Q: Q, strip: strip, land: land, ground: ground, marks: marks, at: at, grade: function () { gradeKey = ""; grade(); } });   /* M0-77 */
    return out;
  }
  // a Force Marker slides to its new Zone (at once with reduced motion: L.still)
  var raf = 0; function slide() { if (raf) return; var go = function () { raf = 0; if (!on || !marks) return; var far = false; ["you", "foe"].forEach(function (k) { var g = marks[k], t = g.userData.to, b = g.userData.body; if (!t || g.userData.held) return; g.position.lerp(t, .2); if (g.position.distanceTo(t) > .01) far = true; else g.position.copy(t);
    var u = g.userData; if (u.fall != null) { var q = Math.min(1, (performance.now() - u.fall) / 260), d = q < .55 ? 1 - Math.pow(q / .55, 2) : -.07 * Math.sin((q - .55) / .45 * Math.PI); b.position.y = Math.max(-.02, d * .9); b.scale.set(1 + (q >= .55 ? .05 * Math.sin((q - .55) / .45 * Math.PI) : 0), 1 + (q >= .55 ? -.1 * Math.sin((q - .55) / .45 * Math.PI) : 0), 1); if (q >= .55 && !u.hit) { u.hit = 1; if (u.land) u.land(on2(g.position)); } if (q < 1) far = true; else { u.fall = null; b.position.y = 0; b.scale.set(1, 1, 1); } } }); if (far) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); }

  // the piece itself, drawn once on a clear ground, for the hand that lifts it (Sprint 19 L2). Answers a canvas and the piece's own size on the screen.
  function picture(k) {
    var g = marks && marks[k]; if (!g) return null; var R = I.renderer, k2 = ppu(g.position), px = Math.round(g.scale.x * k2 * 1.7), d = Math.min(2, window.devicePixelRatio || 1), n = Math.max(64, Math.round(px * d * 1.3)), rt = new T.WebGLRenderTarget(n, n), sc = new T.Scene(), c = I.camera, cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 200), w = g.scale.x * .85, was = new T.Color(), wa = R.getClearAlpha(), par = lights.parent;
    cam.left = -w; cam.right = w; cam.top = w; cam.bottom = -w; var dir = c.getWorldDirection(V(0, 0, 0)), b = g.userData.body, mid = g.position.clone(); mid.y += g.scale.x * .36; cam.position.copy(mid).addScaledVector(dir, -20); cam.quaternion.copy(c.quaternion); cam.updateProjectionMatrix();
    R.getClearColor(was); var h = new T.Group(); h.position.copy(g.position); h.scale.copy(g.scale); h.rotation.copy(g.rotation); g.remove(b); h.add(b); sc.add(h); sc.add(lights);
    try { R.setClearColor(0x000000, 0); R.setRenderTarget(rt); R.clear(); R.render(sc, cam); var a = new Uint8Array(n * n * 4); R.readRenderTargetPixels(rt, 0, 0, n, n, a); } finally { R.setRenderTarget(null); R.setClearColor(was, wa); g.add(b); par.add(lights); rt.dispose(); }
    var cv = document.createElement("canvas"); cv.width = cv.height = n; var x = cv.getContext("2d"), D = x.createImageData(n, n), y; for (y = 0; y < n; y++) D.data.set(a.subarray((n - 1 - y) * n * 4, (n - y) * n * 4), y * n * 4); x.putImageData(D, 0, 0); return { canvas: cv, px: px };
  }
  // your piece is in the hand: its place on the track shows its ring only; let go: it comes down where the hand was and settles
  function lift(k) { var g = marks && marks[k]; if (!g) return; g.userData.held = true; g.userData.body.visible = false; }
  function drop(k, x, y, still, land) { var g = marks && marks[k]; if (!g) return; var u = g.userData; u.held = false; u.body.visible = true; if (still || !u.to) { if (u.to) g.position.copy(u.to); return; } var p = at(x, y); p.z = u.to.z; g.position.copy(p); u.fall = performance.now(); u.hit = 0; u.land = land || null; slide(); }
  window.S19QS = { picture: picture, lift: lift, drop: drop, start: start, stop: stop, draw: draw, at: function (x, y) { return at(x, y); }, ppu: ppu, on2: on2, grade: grade };
})();
