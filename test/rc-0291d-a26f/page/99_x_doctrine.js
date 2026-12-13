// Sprint 16, packages 19 and 21, the mission's DOCTRINE tab on a tablet or a computer (ui-frontend, number 99_x; marks
// docs/plans/sprint16/build_marks.md, D-1 to D-6 and T-1 to T-5). page/99_x_doctrine.css lays the tab out; this file gives it the
// things a style cannot: (1) the mission's own picture, the one the BRIEF tab shows (page/40_brief.js's S7Picture.figure, the same
// figure with the same text alternative, drawn by the same S7Picture.draw that page/89_brief.js calls on every change of tab; no new
// picture and no new file), at the head of the tab, where BRIEF has it (T-1); (2) START MISSION at the foot of the tab, where the BRIEF
// and ORDER tabs have it (D-4, T-3): the page's own data-s7="start" (page/30_ops.js starts the mission at the level chosen on BRIEF), in
// the ORDER tab's words (page/99_x_order.js, "Start Mission"); (3) a cut line at the foot of the words while there is more below (T-2).
// The picture and the button are shown only on the wide layout, so a phone's DOCTRINE tab is as it was. No word is added.
// With window.S99X_OFF or window.S99XD_OFF set (a proof's before-and-after) nothing here runs.
(function () {
  "use strict";
  var WIDE = "(min-width: 900px) and (min-height: 640px)";   // the BRIEF tab's own switch (page/89_brief.css), as ORDER's
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function off() { return !!(window.S99X_OFF || window.S99XD_OFF); }
  function word(el) {
    var w = window.S99xOrder && window.S99xOrder.words && window.S99xOrder.words.go;
    if (w) return w;
    var b = el.querySelector(".s89start"); return b ? b.textContent : "";
  }
  // the cut line: on while the words run on below the column's foot
  function cut(box) { if (!box) return; var more = box.scrollHeight - box.clientHeight - box.scrollTop > 2; box.classList.toggle("s99xdcut", more && box.clientHeight > 0); }

  function dress(m) {
    var el = document.querySelector("#s7ops .s89"); if (!el || !m) return;
    var sec = el.querySelector('.s89p[data-p="doctrine"]'), box = sec && sec.querySelector(".s7in"); if (!box || !sec.querySelector(".s7learn") || sec.classList.contains("s99xd")) return;
    sec.classList.add("s99xd");
    var pic = el.querySelector('.s89p[data-p="brief"] .s89pic .s7pic');   // the BRIEF tab's own picture: shown here only where BRIEF has one
    if (pic && window.S7Picture) sec.insertAdjacentHTML("afterbegin", '<div class="s99xdpic">' + window.S7Picture.figure(m) + "</div>");
    sec.insertAdjacentHTML("beforeend", '<div class="s7foot s99xdfoot"><button class="big s99xdgo" data-s7="start" data-m="' + esc(m.id) + '">' + esc(word(el)) + "</button></div>");
    box.addEventListener("scroll", function () { cut(box); }, { passive: true });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { cut(box); }); ro.observe(box); var l = box.querySelector(".s7learn"); if (l) ro.observe(l); }
    if (window.S7Picture) try { window.S7Picture.draw(); } catch (e) { }
  }
  function hook() {
    var B = window.S89Brief; if (!B || B.s99xd) return !!B;
    var show = B.show;
    B.show = function (m) { var r = show.apply(this, arguments); if (r && !off()) try { dress(m); } catch (e) { try { console.warn("99_x_doctrine: the briefing", e); } catch (x) { } } return r; };
    B.s99xd = true; return true;
  }
  if (!hook()) document.addEventListener("DOMContentLoaded", hook);

  window.S99xDoc = { wide: WIDE };
})();
