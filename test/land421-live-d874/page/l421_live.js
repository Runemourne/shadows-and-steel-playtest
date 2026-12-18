// Land 4.2.1 on the live page (Sprint 17, package 9a). Staged only with stage.py --land421 (files named l421_*), so the
// released page never loads this file. It calls no private name of battle.js; it uses the frame's hooks and the DOM.
//  1. A Skirmish against the AI Opponent is marked for the 4.2.1 game (session/l421_live.py reads request.land421).
//  2. The Main Menu says this is the Land 4.2.1 development build.
//  3. TRAINING and the CAMPAIGN tile are shown as in the live game and marked "Not in this development build"; a tap on either
//     says so in place and goes nowhere (they would play the released game).
//  4. PLAYER VS PLAYER and "Watch a match" are hidden (l421_live.css): they play the released game.
(function () {
  "use strict";
  if (!window.SSHooks || !SSHooks.on) return;
  window.SS_LAND421 = true;
  var OFF = "Not in this development build";

  SSHooks.on("start", function (d) {
    var r = d && d.request;
    if (r && !r.tutorial && !r.spectate) r.land421 = 1;
  });

  function campaignTile() {
    var t = document.querySelectorAll("button.s7m");
    for (var i = 0; i < t.length; i++) if (/^\s*campaign/i.test(t[i].textContent)) return t[i];
    return null;
  }
  function mark(el) {
    if (!el || el.classList.contains("l421-off")) return;
    el.classList.add("l421-off");
    el.setAttribute("aria-disabled", "true");
    var s = document.createElement("span");
    s.className = "l421-offnote";
    s.textContent = OFF;
    el.appendChild(s);
  }
  function decorate() {
    mark(document.querySelector('[data-go="train"]'));
    mark(campaignTile());
    var su = document.getElementById("suBody");
    if (su && !document.querySelector(".l421-tag")) {
      var p = document.createElement("p");
      p.className = "l421-tag";
      p.textContent = "Land 4.2.1 · development build";
      document.body.appendChild(p);
    }
    var tag = document.querySelector(".l421-tag");
    var vis = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); };
    var back = document.querySelectorAll(".s7back, #suBack, [data-you], button.s7m"), sub = false;
    for (var i = 0; i < back.length; i++) if (vis(back[i])) sub = true;
    if (tag) tag.hidden = !(vis(su) && vis(document.querySelector('[data-go="play"]')) && !sub);
  }
  SSHooks.on("menu", decorate);
  try { new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true }); } catch (e) { }

  // a tap on a marked item says why in place and goes nowhere
  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest && e.target.closest(".l421-off");
    if (!el) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    el.classList.add("l421-said");
    setTimeout(function () { el.classList.remove("l421-said"); }, 1800);
  }, true);
})();
