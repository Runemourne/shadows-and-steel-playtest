/* Sprint 20, package M0-79 (ui-frontend, number 99_zzzz_s20y): what a piece on the redesign's table does beside being drawn (99_zzzz_s20f_faces.js draws it).
   Nothing here acts unless a game of the redesign is on the table (S45.on()). The doors that ask this file are in patches_99_zzzz_s20y_pieces.py.
   HOW A PIECE MOVES when its state changes: made Ready it rises, its color comes back, it settles with a small snap and one amber pulse goes out; Exhausted it sinks and
   its color drains; turned up from Hidden it turns over where it lies, the old side first. The new picture is on the piece from the first moment and the old one lies over
   it, so nothing is ever blank. The telling waits for none of it. With reduced motion, or while a telling is skipped, the piece simply shows its new picture. */
(function () {
  "use strict";
  var LIST = [], LONG = { turn: .42, rise: .46, sink: .36 }, PULSE = .34, RING = {}, SIGN = {};   // LIST: the pieces in movement
  function on() { return !!(window.S45 && S45.on && S45.on()); }
  function G() { return window.SS && SS.G; }
  function ease(k) { return k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); }
  function kind(was, now) { return !was || !now ? "" : was.hidden && !now.hidden ? "turn" : !!was.hidden !== !!now.hidden ? "" : was.ex && !now.ex ? "rise" : !was.ex && now.ex ? "sink" : ""; }
  // the amber line that goes out from a card made Ready: the piece's own outline, drawn once for each size
  function ring(o, T) {
    var i = o.tokInfo, k = Math.round(i.w) + "x" + Math.round(i.h), ph = S19Q.sizes().phone, c, g, cut = ph ? 6 : 10 * S19Q.sizes().u, p = 8, w = i.w, h = i.h;
    if (!RING[k]) { c = document.createElement("canvas"); c.width = Math.ceil((w + 2 * p) * 2); c.height = Math.ceil((h + 2 * p) * 2); g = c.getContext("2d"); g.scale(2, 2); g.translate(p, p); g.beginPath(); g.moveTo(0, 0); g.lineTo(w - cut, 0); g.lineTo(w, cut); g.lineTo(w, h); g.lineTo(cut, h); g.lineTo(0, h - cut); g.closePath(); g.strokeStyle = "#ffc04a"; g.lineWidth = ph ? 2.4 : 3.4; g.shadowColor = "#ffb03c"; g.shadowBlur = 8; g.stroke(); RING[k] = new T.CanvasTexture(c); }
    var m = new T.Mesh(o.mesh.geometry, new T.MeshBasicMaterial({ map: RING[k], transparent: true, depthTest: false, depthWrite: false, fog: false, opacity: 0 })); m.rotation.x = o.mesh.rotation.x; m.userData.b = [o.tw * (w + 2 * p) / w / 1.3, o.th * (h + 2 * p) / h / (1.3 * 480 / 280)]; o.grp.add(m); return m;
  }
  function size(o, x, y) { var i = o.tokInfo, p = o.mesh.userData.pad || 0; o.mesh.scale.set(o.tw * (i.w + 2 * p) / i.w / 1.3 * x, o.th * (i.h + 2 * p) / i.h / (1.3 * 480 / 280) * y, 1); }
  function end(o) { var m = o.y79; if (!m) return; o.y79 = null; LIST.splice(LIST.indexOf(o), 1); o.mesh.remove(m.top); m.top.material.dispose(); if (m.old) m.old.dispose(); if (m.ring) { o.grp.remove(m.ring); m.ring.material.dispose(); } if (o.tokInfo && o.tw) size(o, 1, 1); }
  /* a press ends every movement first, so that it finds the piece whole and where it lies */
  function still() { LIST.slice().forEach(function (o) { end(o); o.grp.updateMatrixWorld(true); }); }
  /* a piece that left the table in the middle of its movement is let go here, so that the table does not draw on for it */
  function moving() { LIST.slice().forEach(function (o) { if (!o.alive) end(o); }); return LIST.length > 0; }
  ["pointerdown", "keydown"].forEach(function (k) { addEventListener(k, still, true); });
  window.S20Y = {
    /* battle.js, frame(): a card that can act has its thin edge and its pointer, so the wide light under it stays out. Every other light is as it was */
    quiet: function (o) { return on() && !!o.qr; },
    /* a piece's small sign as a picture for a line of words, "lamp" for Exhausted and "eye" for Hidden: the opened card shows it before the word that says the same (99_zzzz_s19r_game.js, signed) */
    sign: function (k) {
      if (SIGN[k] == null) { SIGN[k] = ""; try { var c = document.createElement("canvas"), g, m, n = S20F.signs; c.width = k === "eye" ? 66 : 54; c.height = 54; g = c.getContext("2d"); g.scale(3, 3); if (k === "eye") n.eye(g, 0, 0, 18); else { n.lamp(g, 9, 9, 9); m = g.createRadialGradient(9, 9, 6.6, 9, 9, 9); m.addColorStop(0, "#000"); m.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "destination-in"; g.fillStyle = m; g.fillRect(0, 0, 18, 18); } SIGN[k] = '<img class="s20yS" alt="" src="' + c.toDataURL() + '">'; } catch (e) { if (window.console) console.error(e); } }
      return SIGN[k];
    },
    /* battle.js, sync(): the older turn, which showed the new side from its start, is not used here */
    turns: on, moving: moving, still: still,
    /* 99_zzzz_s19q_table.js, shape(): the piece has its new picture; old: the picture it had. true: the old one is kept here, and put away when the movement is over */
    swap: function (o, e, old) {
      var g = G(), T = window.THREE, k = on() && g && !g.rm && !g.skip && !document.hidden && old && o.tkKey ? kind(o.u, e.u) : ""; end(o); if (!k) return false;
      var top = new T.Mesh(o.mesh.geometry, new T.MeshBasicMaterial({ map: old, transparent: true, depthTest: false, depthWrite: false, fog: false, opacity: o.mesh.material.opacity })); o.mesh.add(top); LIST.push(o);
      Object.defineProperty(top, "renderOrder", { get: function () { return o.mesh.renderOrder + .01; } });   // always just over its piece, whose own order the page sets again after this
 o.y79 = { kind: k, t: 0, old: old, top: top }; return true;
    },
    /* battle.js, frame(), before each drawing. s: the seconds since the last */
    step: function (o, s) {
      var m = o.y79, k, a, up = 0; if (!m) return; if (!o.alive || !o.tokInfo || !o.tw) return end(o); m.t += Math.min(s, .05); k = Math.min(1, m.t / LONG[m.kind]); m.top.material.opacity = o.mesh.material.opacity;
      if (m.kind === "turn") { a = ease(k); m.top.visible = a < .5; size(o, Math.max(.03, Math.abs(Math.cos(a * Math.PI))), 1 + .05 * Math.sin(k * Math.PI)); }
      else if (m.kind === "sink") { m.top.material.opacity *= 1 - ease(k); up = -.045 * Math.sin(k * Math.PI); size(o, 1 + up, 1 + up); }
      else { m.top.material.opacity *= 1 - ease(Math.min(1, k / .6)); up = k < .5 ? .08 * ease(k / .5) : k < .78 ? .08 - .1 * (k - .5) / .28 : -.02 * (1 - k) / .22; size(o, 1 + up, 1 + up);
        if (k >= .78) { if (!m.ring) { m.ring = ring(o, window.THREE); m.from = m.t; } a = Math.min(1, (m.t - m.from) / PULSE); m.ring.renderOrder = o.mesh.renderOrder - .01; m.ring.material.opacity = .95 * (1 - a); m.ring.scale.set(m.ring.userData.b[0] * (1 + .16 * a), m.ring.userData.b[1] * (1 + .3 * a), 1); if (a < 1) return; } }
      if (k >= 1) end(o);
    }
  };
})();
