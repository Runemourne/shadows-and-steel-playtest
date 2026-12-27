/* Sprint 20, package M0-88e (ui-frontend, number 99_zzzz_s20v, part e): "Move your Force Marker?" is answered on the track itself.
   While the question stands, his marker and every Zone it may go to are lit like a card that can act, all of them alike; one tap on a lit Zone does
   what its button does, and a tap on another says why in the drag's own words. Which Zones, which answer and which words: 99_zzzz_s19l_left.js, which
   runs the drag (S19L.marker). Every rule here waits for a game of the redesign; with today's game it draws nothing and hears no press. */
(function () {
  "use strict";
  var M = window.S19L && S19L.marker; if (!M) return;
  function on() { try { return !!(window.S45 && S45.on()); } catch (e) { return false; } }
  /* the question, once it can be answered: nothing is being told, and no sheet, card or menu lies over the table */
  function asked() { var p = on() && M.pend(); return p && p.kind === "maneuver" ? p : null; }
  function free(e) { return !(e.target && e.target.closest && e.target.closest("button,a,input,select,#prompt,#s19cHand,#hand,#ssm,#zoom,#menu,#s45,#s20nFan,#s20tRead,#notice,#you,#foe,#mtrack,[role=dialog]")); }
  function here() { return SS.G.view.you.marker; }
  function plan() { return window.S19Q && S19Q.plan && S19Q.plan(); }
  function rects() { return M.zones().map(function (z) { return z.getBoundingClientRect(); }); }
  function phone() { return innerHeight < 520; }

  // ---------------------------------------------------------------- the lights
  var BOX = null, KEY = "";
  /* the ring passes behind the label of its own Zone ("Z2"): where the label stands, a piece of the ring and of its glow is cut out. 24 px: as far as the glow reaches */
  function behind(label, x, y, d) {
    if (!label) return ""; var l = label.getBoundingClientRect(), a = Math.round(l.left - x) - 1, b = Math.round(l.right - x) + 1, t = Math.round(l.top - y) - 1, u = Math.round(l.bottom - y) + 1, far = d + 24, pt = function (q) { return q[0] + "px " + q[1] + "px"; };
    if (!l.width || b < -24 || a > far) return "";
    return ";clip-path:polygon(" + (a + b > d ? [[-24, -24], [far, -24], [far, t], [a, t], [a, u], [far, u], [far, far], [-24, far]] : [[-24, -24], [far, -24], [far, far], [-24, far], [-24, u], [b, u], [b, t], [-24, t]]).map(pt).join(",") + ")";
  }
  function lights() {
    var p = asked(), h = "", key = "", P, k, r, m, d;
    if (p && !M.held() && (P = plan()) && P.scene) {
      var mv = M.moves(p), me = here(); r = rects();
      for (k = 0; k < r.length; k++) if (k + 1 !== me && mv[k + 1 - me] != null) h += '<i class="z" style="' + at(r[k].left, r[k].top, r[k].width, r[k].height) + '"></i>';
      /* the ring stands round the piece and in the middle of the track, no wider than the room between the row above and the row below: it lies on no card's name */
      m = P.scene.marks.you; d = phone() ? 44 : Math.round(r[0].height * 1.45); if (h && m) h += '<i class="m" style="' + at(m.x - d / 2, r[0].top + r[0].height / 2 - d / 2, d, d) + behind(M.zones()[me - 1].querySelector("span"), m.x - d / 2, r[0].top + r[0].height / 2 - d / 2, d) + '"></i>';
    }
    key = h; if (key === KEY) return; KEY = key;
    if (!h) { if (BOX) { BOX.remove(); BOX = null; } return; }
    if (!BOX) { BOX = document.createElement("div"); BOX.id = "s20vMove"; BOX.setAttribute("aria-hidden", "true"); document.body.appendChild(BOX); } BOX.innerHTML = h;
  }
  function at(l, t, w, h) { return "left:" + Math.round(l) + "px;top:" + Math.round(t) + "px;width:" + Math.round(w) + "px;height:" + Math.round(h) + "px"; }
  function soon() { setTimeout(lights, 0); }
  setInterval(function () { try { lights(); } catch (e) { if (window.console) console.error(e); } }, 120);
  if (window.SSHooks) { SSHooks.on("pending", soon); SSHooks.on("frame", soon); } addEventListener("resize", soon);

  // ---------------------------------------------------------------- one tap on a Zone
  /* a Zone is a thin bar: a finger may miss it by a little, as far as 44 px of height give it, but a card that stands beside it is not the Zone */
  function zone(x, y) {
    var r = rects(), k, pad, u = S19B.info().filter(function (t) { return t.r && x >= t.r.l && x <= t.r.r && y >= t.r.t && y <= t.r.b; })[0];
    for (k = 0; k < r.length; k++) { pad = Math.max(4, (44 - r[k].height) / 2); if (x >= r[k].left && x < r[k].right && y >= r[k].top - pad && y <= r[k].bottom + pad) return u && (y < r[k].top || y > r[k].bottom) ? null : k + 1; }
    return null;
  }
  var DN = null, TOOK = null;
  (window.S45V = window.S45V || {}).took = function (e) { return TOOK === e; };   // battle.js asks before it reads the card nearest to a tap: one tap does one thing
  addEventListener("pointerdown", function (e) {
    DN = null; var p = e.isPrimary && !(e.pointerType === "mouse" && e.button) && free(e) ? asked() : null, z = p ? zone(e.clientX, e.clientY) : null; if (z) DN = { id: e.pointerId, type: e.pointerType, x: e.clientX, y: e.clientY, z: z, n: p.n, t: e.timeStamp };
  }, true);
  addEventListener("pointercancel", function () { DN = null; }, true);
  addEventListener("pointerup", function (e) {
    var d = DN, p = asked(); DN = null; if (!d || !p || p.n !== d.n || e.pointerId !== d.id || Math.hypot(e.clientX - d.x, e.clientY - d.y) > M.slop(d.type)) return;   // a drag is answered where it always was
    TOOK = e; var i =M.moves(p)[d.z - here()], eat = function (x) { if (!x.isTrusted) return; x.stopImmediatePropagation(); x.preventDefault(); }; addEventListener("click", eat, true); setTimeout(function () { removeEventListener("click", eat, true); }, 80);   // the click of this very tap reaches nothing under it; the press of the answer's own button does
    if (d.z !== here() && i != null) M.press(i); else M.line(M.says(p, d.z)[1], 3200); lights();
  }, true);
  /* the mouse: a hand over a Zone that takes the marker */
  addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; var p = asked(), z = p && free(e) ? zone(e.clientX, e.clientY) : null; document.documentElement.classList.toggle("s20vOver", !!z && z !== here() && M.moves(p)[z - here()] != null); }, true);
})();
