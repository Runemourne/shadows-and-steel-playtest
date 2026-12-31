/* Sprint 20, package M0-96 (ui-frontend, number 99_zzzz_s20v): what the table shows, in the redesign's game only (S45VJ.on()).
   1 a GUARD, the enemy's or his own, is told on the table: a drawn shield, the word and a white edge on the card that steps in, from the line
     that tells it until the blow lands. The line itself stands at the top on a phone (99_zzzz_s20w_pace.js writes it, 99_zzzz_s20w_lengths.js
     gives it its time) and at the card on a large screen;
   1b on a large screen, a loss that no attack on the table explains (the hit that follows a breakthrough, the Homefront a reshuffle costs) says
     why beside the card, or the count, that pays it (package M0-97; a phone tells it at its top line);
   2 a Base's plate: a gold edge for the card tucked beneath it, and the gray and the sign of an Exhausted one.
   The looks, and the one rule for every sheet over the table, are in 99_zzzz_s20v_j.css. */
(function () {
  "use strict";
  if (window.S45VJ) return;
  var J = window.S45VJ = {}, STEP = null, now = null, at = "", timer = 0;
  J.on = function () { return !!(window.S45 && S45.on && S45.on()); };

  // ---------------------------------------------------------------- 1. the card that steps in
  /* what may be told between a GUARD and its blow; any other line ends the shield */
  J.still = { cover: 1, paid: 1, revealed: 1, reaction_played: 1, reaction_fired: 1, reacted: 1, ability: 1, discarded: 1 };
  function clear() { now = null; at = ""; clearTimeout(timer); if (STEP) STEP.hidden = true; }
  /* it goes with the card, at the left of its picture: never over the three numbers, the damage beside them or the name */
  function place() {
    if (!now) return; var b = J.on() && window.S45N ? S45N.box(now.uid) : null; if (!b || b.base) return clear();
    var key = [b.l, b.t, b.w, b.h, innerWidth, innerHeight].map(Math.round).join();
    if (key !== at) {
      at = key; var ph = innerHeight < 520, u = ph ? 1 : S19Q.sizes().u, st = STEP.style, line = STEP.querySelector(".ln"), mid = b.l + b.w / 2, half; STEP.hidden = false; line.hidden = ph;
      st.left = b.l.toFixed(1) + "px"; st.top = b.t.toFixed(1) + "px"; st.width = b.w.toFixed(1) + "px"; st.height = b.h.toFixed(1) + "px";
      st.setProperty("--col", (ph ? b.w < 74 ? 19 : 27 : 62 * u) + "px"); st.setProperty("--foot", ph ? "17px" : "34%"); st.setProperty("--gz", (ph ? 14 : Math.max(15, 22 * u)) + "px"); st.setProperty("--lz", Math.max(16, 23 * u) + "px");
      half = line.offsetWidth / 2 + 8; line.style.setProperty("--dx", (Math.min(innerWidth - half, Math.max(half, mid)) - mid).toFixed(1) + "px");
    }
    requestAnimationFrame(place);
  }
  J.step = function (uid, seat, text) {
    clear(); text = String(text).replace(/^[^A-Za-z]+/, ""); if (!STEP) { STEP = document.createElement("div"); STEP.setAttribute("aria-hidden", "true"); document.body.appendChild(STEP); }
    STEP.className = "s20vStep " + (seat === 0 ? "own" : "foe"); STEP.dataset.uid = uid; STEP.hidden = true; STEP.innerHTML = '<span class="ln"></span><p><b>' + (window.S45VF ? S45VF.shield : "") + "GUARD</b></p>"; STEP.querySelector(".ln").textContent = text.charAt(0).toUpperCase() + text.slice(1);
    now = { uid: uid, since: performance.now() }; place();
  };
  // ---------------------------------------------------------------- 1b. a loss that no attack explains, on a large screen
  var TELL = null, off = 0;
  function quiet() { clearTimeout(off); if (TELL) TELL.hidden = true; }
  J.tell = function (f, k) {
    var L = window.S19Q && S19Q.sizes(); if (!L || L.phone) return; var own = k.seat === 0, b = k.unit != null && window.S45N ? S45N.box(k.unit) : null, e = b ? null : document.querySelector(own ? "#you .s19bC" : "#foe"), r, w, h, x, y; if (!b && !(e && e.getClientRects().length)) return;
    if (!TELL) { TELL = document.createElement("div"); TELL.className = "s20vTell"; TELL.setAttribute("aria-hidden", "true"); document.body.appendChild(TELL); }
    TELL.textContent = f.text || ""; TELL.style.fontSize = Math.max(16, 23 * (L.u || 1)) + "px"; TELL.hidden = false; w = TELL.offsetWidth; h = TELL.offsetHeight;
    /* a card of the Rear Area: on the side away from the Frontline. A count: over his own plate, beside the enemy's */
    if (b) { x = b.l + b.w / 2 - w / 2; y = own ? b.t + b.h + 7 : b.t - h - 7; } else { r = e.getBoundingClientRect(); x = own ? r.left : r.left - w - 8; y = own ? r.top - h - 7 : r.top + 4; }
    TELL.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)).toFixed(1) + "px"; TELL.style.top = Math.max(4, Math.min(innerHeight - h - 4, y)).toFixed(1) + "px"; clearTimeout(off); off = setTimeout(quiet, 2400);
  };
  if (window.SSHooks) {
    SSHooks.on("start", quiet); SSHooks.on("over", quiet);
    SSHooks.on("frame", function (d) {
      var f = (d || {}).frame || {}, k = (f.fx || {}).fact || {}; if (!J.on()) return; if (d.skipping) quiet(); else if (window.S45W && S45W.tells && S45W.tells(f)) J.tell(f, k);
      if (k.kind === "cover" && k.unit != null && !d.skipping) J.step(k.unit, k.seat, f.text || ""); else if (now && (d.skipping || !J.still[k.kind])) clear();
    });
    SSHooks.on("pending", function () { if (now) timer = setTimeout(clear, Math.max(0, now.since + 1500 - performance.now())); });
    SSHooks.on("start", clear); SSHooks.on("over", clear);
  }

  // ---------------------------------------------------------------- 2. a Base's plate (99_zzzz_s19q_table.js, bases)
  J.baseClass = function (b) { return J.on() ? (b.attached ? " tuck" : "") + (b.ex ? " spent" : "") : ""; };
  J.baseSays = function (b) { return J.on() ? (b.ex ? ", Exhausted" : "") + (b.attached ? ", a card attached" : "") : ""; };
  /* its picture; an Exhausted one's wears the sign of an Exhausted card (99_zzzz_s20f_faces.js, exhaustedSign): a card, and the same card turned on its side */
  var TIRED = '<svg class="tired" viewBox="0 0 19.5 13" aria-hidden="true"><path style="fill:#060a0c;stroke:none" d="M0 0h19.5v13H0z"/><path style="fill:none;stroke:#ffd98a;stroke-width:1.1" d="M1.8 1.8H9V12H1.8z"/><path style="fill:#060a0c;stroke:none" d="M6.4 3.2h12v8.4h-12z"/><path style="fill:#ffd98a;stroke:none" d="M7.5 4.3h10.9v7.3H7.5z"/></svg>';   // its colors stand in the marks themselves: the plate's own rule draws a line round every sign
  J.basePic = function (b, side) { var h = window.S19S ? S19S.basePic(b, side) : ""; return J.on() && b.ex ? h.replace(/<\/\w+>\s*$/, function (end) { return TIRED + end; }) : h; };
})();
