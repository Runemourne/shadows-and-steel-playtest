/* Sprint 19, package S3p (ui-frontend, number 99_zzzz_s19h): the last small mends before the project lead's phone.
   docs/plans/sprint19/briefs/Brief_S19_S3p_Last_Mends_Before_His_Phone_v0.1.md. Acts only while the sideways table is on (S19A.on(),
   the switch ?sideways=1); with the switch off it sets nothing and draws nothing. The look is page/99_zzzz_s19h_mends.css.
   It tells the css where the field lies (--s19h-fL, --s19h-fT, --s19h-fW, --s19h-fH), so that:
   1. the opened long question (#s19gQ.open) lies over the field only, never over the flag, the menu or either side's counts;
   2. More's press shows what the panel holds (the first-time tip, why cards cannot act, the lines since your last move) over the
      field, where it can be read whole; a second press on More shuts it.
   window.S19_ON counts each time this acts. S19H.info() tells a proof what is drawn and where. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  function on() { try { return !!(window.S19A && S19A.on()); } catch (e) { return false; } }
  var KEY = "";
  // the raised hand's PICK boxes go with their cards: battle.js pickHand places each box when the hand is drawn, before the raised
  // hand has laid its cards out, so a box can be left where its card was (S3p's look at 805 by 368: a box 200 px left of its card)
  function picks() {
    if (!document.documentElement.classList.contains("s19cUp")) return;
    Array.prototype.forEach.call(document.querySelectorAll("#hand button.pick"), function (b) {
      var im = document.querySelector('#hand img[data-ix="' + b.dataset.ix + '"]'); if (!im || im.offsetParent !== b.offsetParent) return;
      var x = Math.round(im.offsetLeft + im.offsetWidth - 40); if (Math.abs(parseFloat(b.style.left || "0") - x) > 1) { b.style.left = x + "px"; window.S19_ON += 1; }
    });
  }
  function tick() {
    var de = document.documentElement;
    if (on()) { try { picks(); } catch (e) { } }
    if (!on()) { if (KEY) { ["fL", "fT", "fW", "fH"].forEach(function (k) { de.style.removeProperty("--s19h-" + k); }); KEY = ""; } return; }
    var f = document.getElementById("s19bField"); if (!f || !f.getClientRects().length) return;
    var r = f.getBoundingClientRect(), key = [r.left, r.top, r.width, r.height].map(Math.round).join(",");
    if (key === KEY) return; KEY = key; window.S19_ON += 1;
    de.style.setProperty("--s19h-fL", Math.round(r.left) + "px"); de.style.setProperty("--s19h-fT", Math.round(r.top) + "px");
    de.style.setProperty("--s19h-fW", Math.round(r.width) + "px"); de.style.setProperty("--s19h-fH", Math.round(r.height) + "px");
  }
  setInterval(tick, 150);
  if (window.SSHooks) { SSHooks.on("pending", function () { setTimeout(tick, 0); }); SSHooks.on("frame", function () { setTimeout(tick, 0); }); }
  window.S19H = { info: function () {
    var R = function (e) { if (!e || !e.getClientRects().length) return null; var q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
    return { on: on(), field: KEY, q: R(document.getElementById("s19gQ")), body: R(document.querySelector("#prompt.s19bOpen .pbody")) };
  } };
})();
