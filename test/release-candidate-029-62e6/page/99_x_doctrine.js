// Sprint 16, package 19, the mission's DOCTRINE tab on a tablet or a computer (ui-frontend, number 99_x; marks
// docs/plans/sprint16/build_marks.md, D-1 to D-6). page/99_x_doctrine.css lays the tab out; this file gives it the two things a style
// cannot: (1) a box for each of its two parts, so the quotation and its source can stand side by side (the heading and the quotation in
// one, the source in the other; plain boxes, which on a phone change nothing), and (2) START MISSION at the foot of the tab, where the
// BRIEF and ORDER tabs have it (D-4). The button is the page's own data-s7="start" (page/30_ops.js starts the mission at the level chosen
// on BRIEF), in the ORDER tab's words (page/99_x_order.js, "Start Mission"); it is shown only on the wide layout, so a phone's DOCTRINE tab
// is as it was. No word is added. With window.S99X_OFF or window.S99XD_OFF set (a proof's before-and-after) nothing here runs.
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
  function wrap(parent, nodes, cls) { if (!nodes.length) return; var d = document.createElement("div"); d.className = cls; parent.insertBefore(d, nodes[0]); nodes.forEach(function (n) { d.appendChild(n); }); }

  function dress(m) {
    var el = document.querySelector("#s7ops .s89"); if (!el || !m) return;
    var sec = el.querySelector('.s89p[data-p="doctrine"]'), learn = sec && sec.querySelector(".s7learn"); if (!learn || sec.classList.contains("s99xd")) return;
    sec.classList.add("s99xd");
    var kids = Array.prototype.slice.call(learn.children);
    wrap(learn, kids.filter(function (k) { return k.tagName !== "CITE"; }), "s99xdq");
    wrap(learn, kids.filter(function (k) { return k.tagName === "CITE"; }), "s99xds");
    sec.insertAdjacentHTML("beforeend", '<div class="s7foot s99xdfoot"><button class="big s99xdgo" data-s7="start" data-m="' + esc(m.id) + '">' + esc(word(el)) + "</button></div>");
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
