// Land 4.2.1 on the live page (Sprint 17, package 10b): the Mission Track's call-out at H. Staged only with stage.py --land421
// (files named l421_*), so the released page never loads this file. It calls no private name of battle.js: it reads the page's
// own exported state (window.SS.G), the frame and pending hooks (SSHooks) and the Mission Track the page draws (#mtrack).
// When a card on either Mission Track comes to H (placed there, or counted down to it), a short line beside the track names it
// and its kind, "H · Counterattack (Order)", for about three seconds. A card its owner's opponent may not see is called
// "Hidden card" (the session never sends its title). Each call-out is kept in window.SSL421B.calls for the proofs.
(function () {
  "use strict";
  if (!window.SS) return;
  var B = window.SSL421B = { calls: [], atH: {} }, timer = null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function box() {
    var el = document.getElementById("l421bCall");
    if (!el) { el = document.createElement("div"); el.id = "l421bCall"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
    return el;
  }
  function show(text, own) {
    var el = box(), mt = document.getElementById("mtrack"); el.innerHTML = "<b>H</b>" + esc(text); el.style.display = "block";
    var cells = mt ? mt.querySelectorAll(".ms.hh") : [], cell = cells.length ? cells[own ? cells.length - 1 : 0] : mt;
    var r = (cell || mt).getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    var x = r.right + 8; if (x + w > innerWidth - 8) x = Math.max(8, r.left - w - 8);
    var y = Math.min(Math.max(8, r.top + r.height / 2 - h / 2), innerHeight - h - 8);
    el.style.left = Math.round(x) + "px"; el.style.top = Math.round(y) + "px";
    clearTimeout(timer); timer = setTimeout(function () { el.style.display = "none"; }, 3000);
  }
  function look(v, quiet) {
    var G = window.SS.G; v = v || (G && G.view); if (!G || !G.info || G.info.build !== "land421" || !v || !v.you || !v.bot) return;
    var now = {};
    [["you", 1], ["bot", 0]].forEach(function (a) {
      (v[a[0]].track || []).forEach(function (t, i) {
        if (t.space > 0) return;
        var key = a[0] + "|" + i + "|" + (t.id || "") + "|" + t.name; now[key] = 1;
        if (B.atH[key]) return;
        var text = t.name + (t.effect ? " (" + t.effect + ")" : "");
        B.calls.push({ side: a[0], code: t.id || "", name: t.name, effect: t.effect || "", round: v.round, text: text });
        if (!quiet) show(text, a[1]);
      });
    });
    B.atH = now;
  }
  // each frame (one game event, with the board as it stood then) and each question: a card that came to H is called out (while
  // the person skips the bot's turn it is kept, not shown)
  if (window.SSHooks && SSHooks.on) {
    SSHooks.on("frame", function (d) { if (d && d.frame && d.frame.view) look(d.frame.view, !!d.skipping); });
    SSHooks.on("pending", function (d) { if (d && d.view) look(d.view, false); });
  }
})();
