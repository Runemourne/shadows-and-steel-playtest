/* Sprint 14, package 6 (T1, ui-frontend, number 95): the tracks and Bases on a phone held upright (layout B of
   docs/plans/Sprint_14_Table_Layouts_v0.1.md). Only on a phone held upright (html.fb, FB93.on()); the desktop and the phone held
   sideways are not touched: there #mtrack goes back where the page put it and these elements are hidden.

   Each side's edge band (the frame's #fbEdgeFoe and #fbEdgeYou; this file lays its own rows over them, #t95EdgeFoe and #t95EdgeYou):
     the side's Base plates (one per Base: its name, Survivability, Durability as a number and a bar, Concealment; a tap does what a tap
       on the 3D piece did: the Base's reader, or, while it may be chosen, the choice; it wears white corners then), the word TRACK,
       and the side's Mission Track laid flat: slots H, 1, 2, 3, each 44 by 44 (yours is the page's own #mtrack, moved here, so a card
       dragged onto it still lands; the enemy's is #t95TrkFoe, whose slots open the reader through #mtrack's own handler).
   The route (#route, the page's own markup) lies left to right in the gap between the Frontlines (SS.boardBands().gap): YOU, Zones 1
   to 5, ENEMY, and the contest box at its right end; every Zone 44 by 44; the markers point along it (page/95_tracks.css).
   The 3D Base pieces are hidden on this layout (the plates stand for them) and the side rails are set to 0 (SS.setRails(0, 0)).
   battle.js calls FB95.tracks() and FB95.hud() from hud() and FB95.zoneAt() from zoneAtY() (patches_95_tracks.py). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var WD = Object.assign({ track: "TRACK", track_aria_you: "Your Mission Track", track_aria_foe: "The enemy's Mission Track", slot_aria: "Slot {slot}: {cards}", slot_empty: "empty",
    base_aria: "{who} Base {name}, {kind}. Survivability {surv}, Durability {left} of {dur}, Concealment {conc}, Supply {sup} of {stock}{state}. Tap to read it.", base_target: ", may be chosen", base_degraded: ", degraded",
    who_you: "Your", who_foe: "The enemy's", zone_aria: "Zone {z}{who}", zone_you: ", your Force Marker", zone_foe: ", the enemy's Force Marker" }, window.S95_WORDS || {});
  var IC = {   // the card's own icons for Survivability, Durability and Concealment (the token spec of 19 Nov; docs/mockups/sprint14/l14.js)
    surv: '<svg class="t95ic" viewBox="-8 -8 16 16" aria-hidden="true"><path d="M0-7 6.5-4.5 6 2 0 7.5-6 2-6.5-4.5Z"/></svg>',
    dur: '<svg class="t95ic" viewBox="-8 -8 16 16" aria-hidden="true"><rect x="-7.3" y="-6" width="14.6" height="12"/><path d="M-5 0h3l1.5-3.5 2 7 1.5-3.5H5.5"/></svg>',
    conc: '<svg class="t95ic" viewBox="-8 -8 16 16" aria-hidden="true"><ellipse rx="7" ry="4.2"/><circle r="1.6"/></svg>' };
  var FB = window.FB95 = { words: WD }, HOME = null, WAS = null, RAILS = false, LASTX = null, PLATES = "";
  function on() { return !!(window.FB93 && FB93.on()); }
  function S() { return window.SS || {}; }
  function G() { return S().G || {}; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fill(t, o) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : ""; }); }
  FB.on = on;

  /* the two edge rows: built once */
  function build() {
    if ($("t95EdgeFoe")) return;
    [["t95EdgeFoe", "foe"], ["t95EdgeYou", "you"]].forEach(function (a) {
      var e = document.createElement("div"); e.id = a[0]; e.className = "t95edge " + a[1];
      e.innerHTML = '<div class="t95bases"></div><span class="t95lab" aria-hidden="true">' + esc(WD.track) + "</span>" + (a[1] === "foe" ? '<div id="t95TrkFoe" class="t95trk" role="group" aria-label="' + esc(WD.track_aria_foe) + '"></div>' : '<div class="t95home"></div>');
      document.body.insertBefore(e, $("bot"));
    });
    $("t95TrkFoe").addEventListener("click", function (e) { var mt = $("mtrack"); if (mt && mt.onclick) mt.onclick({ target: e.target }); });   // the reader, by the page's own handler
    var bs = function (e) { var p = e.target.closest && e.target.closest(".t95bp"); if (!p) return; if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; if (e.preventDefault) e.preventDefault(); tapBase(p.dataset.uid); };
    [$("t95EdgeFoe"), $("t95EdgeYou")].forEach(function (e) { e.querySelector(".t95bases").addEventListener("click", bs); e.querySelector(".t95bases").addEventListener("keydown", bs); });
  }
  /* #mtrack lives in your edge band on this layout, and goes back where the page put it elsewhere */
  function placeTrack(fb) {
    var mt = $("mtrack"); if (!mt) return;
    if (!HOME) HOME = { parent: mt.parentNode, next: mt.nextSibling };
    var slot = document.querySelector("#t95EdgeYou .t95home");
    if (fb && slot && mt.parentNode !== slot) { slot.appendChild(mt); mt.setAttribute("role", "group"); mt.setAttribute("aria-label", WD.track_aria_you); }
    if (!fb && HOME && mt.parentNode !== HOME.parent) { HOME.parent.insertBefore(mt, HOME.next && HOME.next.parentNode === HOME.parent ? HOME.next : null); mt.removeAttribute("role"); mt.removeAttribute("aria-label"); }
  }

  /* hud(): the enemy's track into its edge band; yours is what #mtrack holds (H, 1, 2, 3, left to right) */
  FB.tracks = function (v, trackCol) {
    build(); placeTrack(true);
    var foe = $("t95TrkFoe"), h = trackCol(v.bot, 0); if (foe.dataset.h !== h) { foe.innerHTML = h; foe.dataset.h = h; label(foe); }
    setTimeout(function () { label($("mtrack")); }, 0);
    return trackCol(v.you, 1);
  };
  function label(el) {   // each slot names itself for a screen reader: "Slot H: SHOCK ADVANCE"
    if (!el) return; Array.prototype.forEach.call(el.querySelectorAll(".ms"), function (ms) { var i = ms.querySelector("i"), names = Array.prototype.map.call(ms.querySelectorAll("span b"), function (b) { return b.textContent; });
      ms.setAttribute("aria-label", fill(WD.slot_aria, { slot: i ? i.textContent : "", cards: names.length ? names.join(", ") : WD.slot_empty })); });
  }

  /* hud(): the Base plates, and the Zones' names */
  FB.hud = function (v) {
    if (!on() || !v) return; build(); placeTrack(true);
    var key = JSON.stringify([v.you.bases, v.bot.bases]);
    if (key !== PLATES) { PLATES = key; plates($("t95EdgeYou"), v.you.bases || [], "you"); plates($("t95EdgeFoe"), v.bot.bases || [], "foe"); }
    var zs = Array.prototype.slice.call($("route").querySelectorAll("div"));
    zs.forEach(function (d, k) { var z = v.Z - k; d.setAttribute("aria-label", fill(WD.zone_aria, { z: z, who: (v.you.marker === z ? WD.zone_you : "") + (v.bot.marker === z ? WD.zone_foe : "") })); d.dataset.z = z; });
    route();
  };
  function plates(edge, bases, side) {
    var box = edge.querySelector(".t95bases"), acc = G().bases || {};
    box.innerHTML = bases.map(function (b) {
      var left = Math.max(0, (b.dur || 0) - (b.dmg || 0)), pct = Math.round(100 * left / Math.max(1, b.dur || 1));
      var aria = fill(WD.base_aria, { who: side === "foe" ? WD.who_foe : WD.who_you, name: b.name, kind: String(b.kind || "").toLowerCase(), surv: b.surv, left: left, dur: b.dur, conc: b.conc, sup: b.sup, stock: b.stock, state: b.dev ? WD.base_degraded : "" });
      return '<div class="t95bp ' + side + (b.dev ? " dev" : "") + (b.dmg ? " hurt" : "") + '" role="button" tabindex="0" data-uid="' + esc(b.uid) + '" data-aria="' + esc(aria) + '" aria-label="' + esc(aria) + '">' +
        '<b class="nm"><i class="sh" aria-hidden="true"></i><span>' + esc(b.name) + "</span></b>" +
        '<span class="nb" aria-hidden="true">' + IC.surv + "<em>" + esc(b.surv) + "</em>" + IC.dur + '<em class="du">' + left + "</em><small>/" + esc(b.dur) + "</small>" + IC.conc + "<em>" + esc(b.conc) + "</em></span>" +
        '<span class="db" aria-hidden="true"><u style="width:' + pct + '%"></u></span><span class="cn tl"></span><span class="cn tr"></span><span class="cn bl"></span><span class="cn br"></span></div>';
    }).join("");
    fitNames(box); void acc;
  }
  function fitNames(box) {   // a name too long for one line takes two, smaller; never cut
    Array.prototype.forEach.call(box.querySelectorAll(".t95bp"), function (p) { p.classList.remove("two", "tight"); var s = p.querySelector(".nm span"); if (s && s.scrollWidth > s.clientWidth + .5) p.classList.add("two");
      var nb = p.querySelector(".nb"); if (nb && nb.scrollWidth > nb.clientWidth + .5) p.classList.add("tight"); });   // a narrow plate: the Durability's total gives way (its bar and the reader still tell it), never a number
  }
  /* X-6, X-8 (Sprint 14 X1): the plate is a picture of the Base, as a token is a picture of a unit. A finger's tap goes through it to the
     table (#gl), and the page's own hit-test answers for the Base there: objAt() asks FB95.plateAt() first, and objRect() (so fitInfo(),
     the corners and every test that finds a Base by its rectangle) gives the plate's rectangle (patches_95_tracks.py). The keyboard still
     reaches the plate itself (role button, Enter or Space). */
  FB.plateRect = function (uid) {
    if (!on()) return null; var p = document.querySelector('.t95bp[data-uid="' + String(uid).replace(/["\\]/g, "") + '"]'); if (!p || !p.getClientRects().length) return null;
    var q = p.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom };
  };
  FB.plateAt = function (x, y) {
    if (!on()) return null; var O = S().objs ? S().objs() : null; if (!O) return null; var ps = document.querySelectorAll(".t95bp");
    for (var i = 0; i < ps.length; i++) { var q = ps[i].getBoundingClientRect(); if (x >= q.left && x <= q.right && y >= q.top && y <= q.bottom) { var o = O[ps[i].dataset.uid]; if (o) return o; } }
    return null;
  };
  function tapBase(uid) {
    var o = S().objs && S().objs()[uid]; if (!o) return;
    if (S().tapObj) S().tapObj(o);
  }

  /* zoneAtY(): on this layout the Zone under the last pointer's x */
  FB.zoneAt = function (zs, v) {
    if (LASTX == null || !v) return null;
    for (var k = 0; k < zs.length; k++) { var r = zs[k].getBoundingClientRect(); if (LASTX >= r.left - 2 && LASTX <= r.right + 2) return v.Z - k; }
    return null;
  };
  ["pointerdown", "pointermove", "pointerup", "click"].forEach(function (t) { addEventListener(t, function (e) { LASTX = e.clientX; }, true); });

  /* the route's place: in the gap between the Frontlines, whatever reports it (the units build, or the camera) */
  function route() {
    if (!on() || !S().boardBands) return; var b; try { b = S().boardBands(); } catch (e) { return; } if (!b || !b.gap || !b.frame) return;
    // 44 tall while a Zone can be pressed (a move along the route); otherwise no taller than the gap, so it never lies over a Frontline's cards
    var g = G(), live = !!(g.pend && !g.playing && g.pend.kind === "maneuver"), h = live ? 44 : Math.max(30, Math.min(44, Math.floor(b.gap.h)));
    var de = document.documentElement.style, t = Math.round((b.gap.t + b.gap.b) / 2 - h / 2);
    t = Math.max(b.board.t, Math.min(b.board.b - h, t));
    if (de.getPropertyValue("--t95RouteT") !== t + "px") de.setProperty("--t95RouteT", t + "px");
    if (de.getPropertyValue("--t95RouteH") !== h + "px") de.setProperty("--t95RouteH", h + "px");
    de.setProperty("--t95RouteL", Math.max(0, b.frame.l) + "px"); de.setProperty("--t95RouteR", Math.max(0, b.W - b.frame.r) + "px");
  }

  /* every frame: the 3D Base pieces hidden on this layout (the plates stand for them), and each plate's state from its piece */
  function hidePieces(fb) {
    var O = S().objs ? S().objs() : null; if (!O) return;
    Object.keys(O).forEach(function (uid) { var o = O[uid]; if (!o || o.type !== "base" || !o.grp) return; var want = !fb; if (o.grp.visible !== want) { o.grp.visible = want; if (o.mesh && o.mesh.layers) o.mesh.layers.set(want ? 0 : 5); } });
  }
  function states() {
    var O = S().objs ? S().objs() : {}, g = G(), live = !!(g.pend && !g.playing);
    Array.prototype.forEach.call(document.querySelectorAll(".t95bp"), function (p) {
      var uid = p.dataset.uid, o = O[uid], picked = !!(g.multi && g.multi.picked && g.multi.picked.some(function (x) { return x.id === uid; }));
      var chosen = live && (g.sel === uid || g.pvDst === uid || picked);
      var may = live && !chosen && !!o && ((o.ring && o.ring.material.opacity > .3) || (o.glow && o.glow.material.opacity > .12));
      if (p.classList.contains("may") !== may) { p.classList.toggle("may", may); p.setAttribute("aria-label", p.dataset.aria + (may ? WD.base_target : "")); }
      if (p.classList.contains("chosen") !== chosen) p.classList.toggle("chosen", chosen);
    });
  }
  function loop() { requestAnimationFrame(loop); var fb = on(); hidePieces(fb); if (fb) states(); }
  requestAnimationFrame(loop);

  /* the mode: on a phone held upright the rails go to 0 and #mtrack to your edge; turned, all goes back and the page redraws */
  function sync() {
    var fb = on();
    // T-5, T-6: on this layout no column stands at either side, so the rails stay at 0 (put back at once if anything resets them)
    if (fb) { build(); var bd = window.FB93 && FB93.bands ? FB93.bands() : null; if (S().setRails && (!RAILS || (bd && (bd.railL || bd.railR)))) { RAILS = true; S().setRails(0, 0); } }
    if (WAS !== null && WAS !== fb) { placeTrack(fb);
      if (!fb && window.FB93 && FB93.chosen && !FB93.chosen()) ["t95EdgeFoe", "t95EdgeYou"].forEach(function (id) { var e = $(id); if (e) e.remove(); });   // Sprint 14 S2: the switch turned off, the rows go (#mtrack is back home first); build() makes them again if it is turned on
      var mt = $("mtrack"); if (mt) mt.dataset.h = ""; var f = $("t95TrkFoe"); if (f) f.dataset.h = ""; PLATES = ""; if (G().view && S().render) S().render(); }
    else if (fb) placeTrack(true);
    WAS = fb; if (fb) { route(); var y = $("t95EdgeYou"), f2 = $("t95EdgeFoe"); if (y && f2 && y.querySelector(".t95bases").children.length) { fitNames(y); fitNames(f2); } }
  }
  addEventListener("resize", function () { setTimeout(sync, 0); });
  addEventListener("load", sync);
  if (window.SSHooks) { try { SSHooks.on("pending", sync); SSHooks.on("frame", sync); } catch (e) { } }
  setInterval(sync, 300);
})();
