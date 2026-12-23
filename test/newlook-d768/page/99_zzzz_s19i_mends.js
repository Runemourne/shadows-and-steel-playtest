/* Sprint 19, package S3q (ui-frontend, number 99_zzzz_s19i): the words' changes and the discard under the raised hand.
   docs/plans/sprint19/briefs/Brief_S19_S3q_Words_And_Discard_v0.1.md. Acts only while the sideways table is on (S19A.on(), the
   switch ?sideways=1); with the switch off it sets nothing and draws nothing. The look is page/99_zzzz_s19i_mends.css.
   1. (task 1 item 2, row 10) the screen reader's line "Your units: N can act now, ..." stands only at a question where a unit acts
      (deploy, maneuver, action, attack, support, reaction, counterattack, air assault); at a Ready question it reads "Your units: N can
      be readied.", at a repair question "Your units: N can be repaired.", and at any other question it is empty.
   2. (task 1 item 4, row 23) the table count's word: "TABLE" where it fits beside the number, measured once for each side and size
      from the drawn "TBL" (patches_99_zzzz_s19i_words.py draws it from S19I_TBL).
   3. (task 2 item 1) with the hand raised at a discard (or any question that picks cards), the action button ("KEEP THE REST AND
      DRAW", "DISCARD N AND DRAW") stands on the raised hand's own heading line, so it is pressed without lowering the hand: one press
      presses the question's own button once.
   4. (task 2 item 2) the raised hand's PICK boxes sit on each card's picture, below its cost and name line and above its numbers, read
      from where the card is on the screen (battle.js pickHand puts the box at the card's top edge at 600 px wide or more, isPh(); and
      page/99_zzzz_s19h_mends.css then fixes every box at 8 px + 20 per cent of the planned card height from the top of its container,
      whatever the card's own top and height: a smaller card (five or more in the hand) got the box over its numbers' edge).
   window.S19_ON counts each time this acts. S19I.info() tells a proof what is drawn and where. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  function on() { try { return !!(window.S19A && S19A.on()); } catch (e) { return false; } }
  function act() { window.S19_ON += 1; }
  function G() { return (window.SS && SS.G) || {}; }   // battle.js keeps its names to itself; SS.G is the game state it hands out
  function pend() { var g = G(); return g.pend && !g.playing && !g.busy && !g.replay && !g.over ? g.pend : null; }   // battle.js liveDecision()
  var ACTS = { deploy: 1, maneuver: 1, action: 1, attack: 1, support: 1, reaction: 1, counterattack: 1, air_assault: 1 };

  // ---- 1. the spoken line of the cues (page/99_zzzz_s19d_cues.js writes it; this sets it right at once, before it is read)
  function sayFor(text) {
    var p = G().pend; if (!text || !p) return text; var k = String(p.kind || "");
    if (ACTS[k]) return text;
    if (k === "ready" || k === "ready_select") {
      var n = 0; try { var st = window.S19D && S19D.states(); if (st) Object.keys(st).forEach(function (u) { if (st[u] === "act") n += 1; }); } catch (e) { }
      var rep = /repair|recover/i.test(String(p.prompt || p.text || ""));
      return "Your units: " + n + (rep ? " can be repaired." : " can be readied.");
    }
    return "";
  }
  function fixSay() {
    var s = document.getElementById("s19dCuesSay"); if (!s) return;
    if (!s._s19i && window.MutationObserver) { s._s19i = new MutationObserver(fixSay); s._s19i.observe(s, { childList: true, characterData: true, subtree: true }); }
    if (!on()) return; var t = s.textContent, want = sayFor(t);
    if (want !== t) { act(); s.textContent = want; }
  }

  // ---- 2. "TABLE" where it fits
  var CV = document.createElement("canvas").getContext("2d");
  function textW(el, s) { var cs = getComputedStyle(el); CV.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily; return CV.measureText(s).width + (parseFloat(cs.letterSpacing) || 0) * s.length; }
  function tbl() {
    var S19I_TBL = window.S19I_TBL; if (!S19I_TBL) return;
    Array.prototype.forEach.call(document.querySelectorAll(".s19bC .c.tbl small"), function (sm) {
      var c = sm.closest(".c"), box = c.closest(".s19bC"), own = box.classList.contains("own"), key = (own ? "own" : "foe") + innerWidth + "x" + innerHeight;
      if (!(key in S19I_TBL)) {
        if (sm.textContent !== "TBL" || !sm.getClientRects().length) return;
        var r = sm.getBoundingClientRect(), lim = box.getBoundingClientRect().right - (parseFloat(getComputedStyle(box).paddingRight) || 0);
        Array.prototype.forEach.call(box.children, function (x) { if (x === c || !x.getClientRects().length) return; var q = x.getBoundingClientRect(); if (q.left >= r.left && q.top < r.bottom && q.bottom > r.top) lim = Math.min(lim, q.left); });
        S19I_TBL[key] = r.right + (textW(sm, "TABLE") - textW(sm, "TBL")) + 2 <= lim; act();
      }
      var want = S19I_TBL[key] ? "TABLE" : "TBL"; if (sm.textContent !== want) { sm.textContent = want; act(); }
    });
  }

  // ---- 3. the action button on the raised hand's heading line
  var BUSY = null;
  function multi(p) { return p.kind === "discard" || !!document.getElementById("mGo"); }   // a PICK step: battle.js multiPrompt's own button #mGo
  function proxy() {
    var b = document.getElementById("s19iAct");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "s19iAct"; b.hidden = true; document.body.appendChild(b);
      b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); var p = pend(), a = document.querySelector("#prompt .s19cAct");
        if (!on() || !p || !a || BUSY === p.n) return; BUSY = p.n; act(); b.disabled = true; a.click(); }); }
    return b;
  }
  function place() {
    var b = proxy(), p = pend(), de = document.documentElement, a = document.querySelector("#prompt .s19cAct"), hd = document.querySelector("#s19cHand .hd");
    var show = on() && de.classList.contains("s19cUp") && p && multi(p) && a && hd && hd.getClientRects().length && BUSY !== p.n;
    if (!show) { if (!b.hidden) { b.hidden = true; de.classList.remove("s19iActUp"); } return; }
    var txt = a.textContent.trim(); if (b.textContent !== txt) { b.textContent = txt; act(); }
    b.disabled = false; b.setAttribute("aria-label", txt + ", for the cards picked in the raised hand");
    var hb = hd.getBoundingClientRect(), ar = hd.querySelector("i"), wd = hd.querySelector("b"), right = (ar && ar.getClientRects().length ? ar.getBoundingClientRect().left : hb.right) - 8;
    if (b.hidden) { b.hidden = false; de.classList.add("s19iActUp"); act(); }
    // its words whole: the words read at their own size, 12 px padding and a 2 px edge each side
    var w = Math.max(44, Math.ceil(textW(b, txt.toUpperCase()) + 30)), left = Math.max(wd ? wd.getBoundingClientRect().right + 8 : hb.left, right - w);
    var hr = document.getElementById("s19cHand").getBoundingClientRect(), top = Math.ceil(Math.min(hr.top + Math.max(0, hr.height - 44) / 2, innerHeight - 44));   // inside the heading line (44 px tall)
    var st = b.style, L = Math.round(left) + "px", T = Math.max(0, top) + "px", Wd = Math.round(right - left) + "px";
    if (st.left !== L || st.top !== T || st.width !== Wd) { st.left = L; st.top = T; st.width = Wd; act(); }
  }

  // ---- 4. the PICK boxes on the picture
  function picks() {
    if (!document.documentElement.classList.contains("s19cUp")) return;
    Array.prototype.forEach.call(document.querySelectorAll("#hand button.pick"), function (b) {
      var im = document.querySelector('#hand img[data-ix="' + b.dataset.ix + '"]'); if (!im || !im.getClientRects().length || !b.getClientRects().length) return;
      var ir = im.getBoundingClientRect(), br = b.getBoundingClientRect(), H = ir.height, bh = br.height || 44;
      var want = ir.top + Math.max(H * 0.16, Math.min(H * 0.19, H * 0.44 - bh - 2)), d = want - br.top;   // below the name line (16 per cent), above the numbers (44 per cent), read on the screen
      if (Math.abs(d) > 1) { b.style.setProperty("top", Math.round((parseFloat(getComputedStyle(b).top) || 0) + d) + "px", "important"); act(); }   // over page/99_zzzz_s19h_mends.css's fixed top
    });
  }

  function tick() {
    if (!on()) { var b = document.getElementById("s19iAct"); if (b && !b.hidden) { b.hidden = true; document.documentElement.classList.remove("s19iActUp"); } return; }
    try { fixSay(); } catch (e) { } try { tbl(); } catch (e) { } try { picks(); } catch (e) { } try { place(); } catch (e) { }
  }
  setInterval(tick, 100);
  if (window.SSHooks) { SSHooks.on("pending", function () { BUSY = null; setTimeout(tick, 0); }); SSHooks.on("frame", function () { setTimeout(tick, 0); }); }

  var R = function (e) { if (!e || !e.getClientRects().length) return null; var q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; };
  window.S19I = { info: function () {
    var b = document.getElementById("s19iAct"), s = document.getElementById("s19dCuesSay");
    return { on: on(), act: b && !b.hidden ? R(b) : null, actText: b && !b.hidden ? b.textContent : null, say: s ? s.textContent : null, tbl: window.S19I_TBL || null,
      picks: Array.prototype.map.call(document.querySelectorAll("#hand button.pick"), function (x) { var im = document.querySelector('#hand img[data-ix="' + x.dataset.ix + '"]'); return { ix: +x.dataset.ix, box: R(x), card: R(im) }; }) };
  } };
})();
