/* Sprint 14, Z1 (ui-frontend, number 97): the lessons (Basic Training and the AIT's drills) on the phone table. Marks section 6d, Z-1 to Z-4
   (docs/plans/sprint14/marks_before_the_work.md). Everything here acts only in a lesson (SS.G.info.tutorial) AND on the phone table
   (FB93.on(): under 600 wide and taller than wide); then the page's root carries the class "z97", and every rule in page/97_lessons.css is
   under html.fb.z97. A game outside a lesson, the desktop and a phone held sideways are not touched.

   What it does for a player:
   - The board in a lesson gets nearly a game's room (Z-3, and with it Z-1). The bottom band's question part was about 150 px for a lesson
     (page/93_frame.js), sized for the old coach panel; it is now the note's heading and three lines of the instruction (FB97.q, read by
     page/93_frame.js's layout()). The table no longer shrinks, so the ten units of "The table is full" stand on the flat board, whole.
   - The instruction shows once (Z-2): the AIT's strip over the coach panel (page/83_ait.js, made for the old, short panel) is not drawn
     here, because the panel itself now shows the heading and the whole instruction with no press. After a wrong move the nudge says
     "Not that one yet." and the instruction; the instruction's own line then steps aside so it is not read twice.
   - Z-4: a lesson's highlight on the coach panel stops short of the newest event's lines above it.
   No word is added or changed: every word shown is the lesson file's or the page's own. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function G() { return (window.SS && window.SS.G) || {}; }
  function lesson() { var g = G(); return !!(g.info && g.info.tutorial); }
  function on() { return !!(window.FB93 && window.FB93.on && window.FB93.on() && lesson()); }
  var FB = window.FB97 = { on: on };

  /* the question's part of the bottom band in a lesson, in CSS px: the heading (the note's title and its kicker beside "Read the note
     again", one 44 px row), the instruction on three lines of 18 px, and the panel's padding. A game's is two lines (page/93_frame.js). */
  FB.q = function (ts) {
    var k = Math.min(ts, 1.5), head = Math.max(44, Math.round((16 * 1.1 + 13 * 1.2) * k + 6));
    return Math.round(head + 3 * 18 * ts * 1.2 + 18);
  };

  function tick() {
    var root = document.documentElement, z = on();
    if (root.classList.contains("z97") !== z) root.classList.toggle("z97", z);
    if (window.FB93 && window.FB93.on && window.FB93.on()) lift(); else if (LIFTED.length) drop();   // the Studio Lead, 3 Dec 4:25 AM: units over the relief on the phone table in games too
    if (!z) return;
    // the nudge repeats the instruction: then the instruction's own line steps aside (only when the nudge holds it whole)
    var co = document.querySelector("#prompt .coach"), cd = co && co.querySelector(".cd"), cn = co && co.querySelector(".cn");
    var twice = !!(cd && cn && cd.textContent.trim() && cn.textContent.indexOf(cd.textContent.trim()) >= 0);
    if (co && co.classList.contains("z97two") !== twice) co.classList.toggle("z97two", twice);
    // More goes in the row of buttons, as in a game (page/93_frame.js does it for a game only), so it costs the note's window no row
    var pmw = document.querySelector("#prompt .pwrap > .pmore"), ft = document.querySelector("#prompt .pfoot");
    if (pmw && ft && !ft.querySelector(".cgo")) { ft.classList.add("pmr"); ft.appendChild(pmw); var pb = document.querySelector("#prompt .pbody"); if (pb) { pb.dataset.mh = ""; pb.style.maxHeight = ""; try { pb.dispatchEvent(new Event("scroll")); } catch (e) { } } }
    spots();
  }
  /* Z-1: in a lesson the table shows a little smaller than in a game (the coach panel takes its room), so more of the ground beside it
     comes into view, and its raised edges (the terrain's relief) stood over the outer units of a full row: "The table is full" showed its
     two rows of five cut at both sides. A unit's picture is drawn over the ground, whatever the ground's height there. The Studio Lead saw the
     same in a game (a Skirmish on the mountain ground, round 4), so this one part acts on the phone table in games too; off the phone
     table (the desktop, a phone held sideways) the pieces are given back as they were. */
  var LIFTED = [];
  function lift() {
    var S = window.SS; if (!S || !S.objs) return; var O = S.objs();
    Object.keys(O).forEach(function (k) { var o = O[k]; if (!o || o.type === "base" || !o.mesh || !o.mesh.material || o.z97) return;
      o.z97 = 1; o.mesh.material.depthTest = false; o.mesh.renderOrder = 2; o.mesh.material.needsUpdate = true; LIFTED.push(o); });
  }
  function drop() { LIFTED.forEach(function (o) { try { o.mesh.material.depthTest = true; o.mesh.renderOrder = 0; o.mesh.material.needsUpdate = true; o.z97 = 0; } catch (e) { } }); LIFTED = []; }
  /* Z-4: an outline on the bottom band (the coach panel, the hand) whose top edge would lie over the newest event's lines starts just
     under them; its sides and foot stay where the page put them */
  function spots() {
    var fd = $("feed"), sp = $("spots"); if (!fd || !sp || !sp.firstChild) return;
    var fq = fd.getBoundingClientRect(); if (!fq.height) return;
    Array.prototype.forEach.call(sp.querySelectorAll(".spot"), function (x) {
      var q = x.getBoundingClientRect(); if (q.top >= fq.bottom || q.bottom <= fq.bottom + 8 || q.top < fq.top - 2) return;
      var t = Math.ceil(fq.bottom) + 1; x.style.height = Math.max(10, q.bottom - t) + "px"; x.style.top = t + "px";
    });
  }
  function watchSpots() { var sp = $("spots"); if (!sp || sp.dataset.z97) return; sp.dataset.z97 = "1"; try { new MutationObserver(function () { if (on()) spots(); }).observe(sp, { childList: true }); } catch (e) { } }
  if (window.SSHooks) { try { SSHooks.on("pending", function () { tick(); watchSpots(); }); SSHooks.on("frame", tick); SSHooks.on("start", function () { setTimeout(tick, 0); }); SSHooks.on("menu", function () { setTimeout(tick, 0); }); } catch (e) { } }
  setInterval(function () { tick(); watchSpots(); }, 200);
})();
