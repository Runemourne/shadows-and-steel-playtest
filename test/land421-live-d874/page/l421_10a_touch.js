// Land 4.2.1 on the live page (Sprint 17, package 10a). Staged only with stage.py --land421 (files named l421_*), so the
// released page never loads this file. It calls no private name of battle.js: it uses the frame's "pending" hook, the page's
// own exported state (window.SS.G) and the DOM.
//  1. The opening (round 1's discard step): the hand starts tucked, as the drawer is when the player has tucked it, so the
//     table shows both sides' Bases when the game first appears. One tap on the hand's handle opens it with its PICK boxes.
//     Every later step opens and closes the drawer the page's own way.
//  2. The AI Opponent's Lift in its status row, beside Supply, in the same form as the player's own (the released row shows
//     its Hand there; 4.2.1 gives each side Lift, and the brief's HUD check reads both). On a phone it shows under MORE, as
//     the player's Lift does.
(function () {
  "use strict";
  if (!window.SSHooks || !SSHooks.on || !window.SS) return;

  SSHooks.on("pending", function (d) {
    var p = d && d.pending, v = d && d.view;
    if (!p || p.kind !== "l421_discard" || !v || v.round !== 1) return;
    var G = window.SS.G; if (!G) return;
    if (!G.drawerUser || G.drawerUser.n !== p.n) G.drawerUser = { n: p.n, open: false };
  });

  function foeLift() {
    var G = window.SS && window.SS.G, el = document.getElementById("foe");
    if (!G || !G.info || G.info.build !== "land421" || !G.view || !G.view.bot || !el) return;
    var lift = G.view.bot.lift, sp = el.querySelector(".l421-lift");
    if (lift == null) { if (sp) sp.remove(); return; }
    if (sp && sp.dataset.v === String(lift)) return;
    if (!sp) {
      sp = document.createElement("span"); sp.className = "x l421-lift";
      var sup = el.querySelector(".c-sup"); if (sup && sup.nextSibling) el.insertBefore(sp, sup.nextSibling); else el.appendChild(sp);
    }
    sp.dataset.v = String(lift);
    sp.innerHTML = "Lift<b>" + (+lift) + "</b>";
  }
  try { new MutationObserver(foeLift).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
})();
