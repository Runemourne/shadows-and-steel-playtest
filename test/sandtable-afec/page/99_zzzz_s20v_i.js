/* Sprint 20, package M0-93 (ui-frontend): a Homefront at 0 before the Assessment, in the redesign's game only. The match goes on and victory is checked at Assessment
   (rulebook 4.5R, 1.2 and 11.2): while it holds, that stands on the plate of the side that is at 0, over its number, where the deck's name stood. It takes no press and
   no new ground. The deck's name stays in the plate, unseen, for whoever reads it there. Words: docs/plans/sprint20/words/redesign_m93_words.json. */
(function () {
  "use strict";
  var W = { line: "VICTORY CHECK AT ASSESSMENT", you: "Your Homefront is 0. Victory is checked at Assessment.", foe: "The enemy\u2019s Homefront is 0. Victory is checked at Assessment." }, SIDES = { you: "you", foe: "bot" };
  function holds(k) { var g = window.SS && SS.G, v = g && g.view; return !!(window.S45C && S45C.on() && v && !g.over && v[SIDES[k]].hf === 0 && !/^(Assessment|Sustainment)$/.test(v.phase || "")); }
  /* on a phone it lies where the name stood: its left edge and its foot are the name's, measured on the screen, so it stays off the counts under it */
  function lay(z, who) {
    if (getComputedStyle(z).position !== "absolute") return; if (!z.style.left) z.style.left = z.style.top = "0px"; var a = z.getBoundingClientRect(), b = who.getBoundingClientRect(), x = b.left - a.left, y = b.bottom - 2 - a.bottom; if (Math.abs(x) < .5 && Math.abs(y) < .5) return;
    z.style.left = (parseFloat(z.style.left) || 0) + x + "px"; z.style.top = (parseFloat(z.style.top) || 0) + y + "px";
  }
  function dress() {
    Object.keys(SIDES).forEach(function (k) {
      var p = document.getElementById(k), who = p && p.querySelector(".who"), z = p && p.querySelector(".s20vZero"), on = !!who && holds(k); if (!who) return;
      if (!on) { if (z) { z.remove(); who.classList.remove("s20vWas"); } return; } if (z) return lay(z, who);
      z = document.createElement("span"); z.className = "s20vZero"; z.textContent = W.line; z.setAttribute("aria-label", W[k]); z.title = W[k]; who.classList.add("s20vWas"); who.parentNode.insertBefore(z, who);
      var room = who.parentNode.clientWidth - 14, px = parseFloat(getComputedStyle(z).fontSize); while (z.scrollWidth > room && px > 14) z.style.fontSize = (px = Math.max(14, px - .5)) + "px";   // a large text setting: as large as the plate holds, never under 14
      lay(z, who);
    });
  }
  if (window.MutationObserver) ["you", "foe"].forEach(function (k) { var p = document.getElementById(k); if (p) new MutationObserver(dress).observe(p, { childList: true, subtree: true }); });
  setInterval(function () { try { dress(); } catch (e) { if (window.console) console.error(e); } }, 200);
  window.S20VI = { words: W, holds: holds };
})();
