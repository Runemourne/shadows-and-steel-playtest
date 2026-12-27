/* Sprint 19, package S3t (ui-frontend, number 99_zzzz_s19j): the project lead's first play of the sideways table, on a laptop.
   docs/plans/sprint19/briefs/Brief_S19_S3t_His_First_Play_v0.1.md (his notes: docs/plans/Decision_Register_Draft_Entries_v0.2.md,
   entry R). Acts only while the sideways table is on (S19A.on(), the switch ?sideways=1); with the switch off it sets nothing and draws
   nothing. The look is page/99_zzzz_s19j_mends.css; the hand's mends (1a to 1d) and the way back to the upright layout (2) live inside
   battle.js (patches_99_zzzz_s19j_hand.py). This file uses only the page's drawn parts, no function of battle.js.

   1e. The preview of a hand card under the mouse (#peek) is drawn above the side columns and the raised hand (the css), and kept whole
       inside the window: when its top would leave the window it is moved down.
   3.  The panel More opens (the recent moves, why cards cannot act, the first-time tip) lies inside the right column over the question's
       own place, never over the field (the css). A plain "SHUT" press at its top shuts it (it presses the page's own More), and it stays
       shut until More is pressed again (a new question also starts shut, as before).
   window.S19_ON counts each time this acts. S19JP.info() tells a proof what is drawn and where. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  var $ = function (id) { return document.getElementById(id); };
  function on() { try { return !!(window.S19A && S19A.on()); } catch (e) { return false; } }
  function act() { window.S19_ON += 1; }

  // ---- 1e. the hand card's preview whole inside the window
  function peekFit() {
    var el = $("peek"); if (!el || el.style.display === "none" || !el.classList.contains("hand") || !el.style.bottom) return;
    var q = el.getBoundingClientRect(); if (q.top < 4) { act(); el.style.bottom = Math.round(parseFloat(el.style.bottom) - (4 - q.top)) + "px"; }
  }

  // ---- 3. the SHUT press at the top of the opened panel
  function shut() {
    var p = $("prompt"), body = p && p.querySelector(".pwrap > .pbody"), b = $("s19jShut");
    if (!on() || !p || !body || !p.classList.contains("s19bOpen")) { if (b && b.parentNode) b.parentNode.removeChild(b); return; }
    if (b && b.parentNode === body && body.firstChild === b) return;
    act();
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "s19jShut"; b.textContent = "SHUT \u2715"; b.setAttribute("aria-label", "Shut the panel");
      b.addEventListener("click", function (e) { e.stopPropagation(); e.preventDefault(); var m = document.querySelector("#prompt .pmore"); if (m) { m.click(); try { m.focus({ preventScroll: true }); } catch (x) { } } }); }
    body.insertBefore(b, body.firstChild);
  }

  function tick() { if (!on()) { var b = $("s19jShut"); if (b && b.parentNode) b.parentNode.removeChild(b); return; } try { peekFit(); } catch (e) { } try { shut(); } catch (e) { } }
  setInterval(tick, 120);
  if (window.SSHooks) { SSHooks.on("pending", function () { setTimeout(tick, 0); }); SSHooks.on("frame", function () { setTimeout(tick, 0); }); }

  window.S19JP = { info: function () {
    var R = function (e) { if (!e || !e.getClientRects().length) return null; var q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
    return { on: on(), shut: R($("s19jShut")), body: R(document.querySelector("#prompt.s19bOpen .pbody")), more: R(document.querySelector("#prompt .pmore")) };
  } };
})();
