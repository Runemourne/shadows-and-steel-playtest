// Sprint 16, package 7a, Notices (ui-frontend, number 99_x; marks docs/plans/sprint16/build_marks.md, C-1 to C-9, N-1 to N-5).
// Sketch 4 (docs/plans/sprint16/sketches/sketch_4_notices_430x743.png), built on the page's own Notices (battle.js showNotices, dressed as
// tabs by page/91_wayin.js, the ROADMAP tab by page/99_roadmap.js). Only the WHAT'S NEW tab is redrawn:
//   the three newest notices as cards: the title, the NEW mark where the page marks a notice unseen, the date as "5 Dec 2026", and the
//     notice's state on the right ("Hide ▴" open, "Read ▾" shut); the newest arrives open, showing its first paragraph and "Read more ▾",
//     which shows the rest;
//   EARLIER, then each older notice as one row with its title and "Read ▾"; a row opens whole, its date first.
// Every notice's words are the page's own (notices.js, as patches_99_x_notices.py left it when the page was staged): the paragraphs the
// page drew are moved, never retyped, so the ten rules stay as printed. Each notice keeps the class .nent; its title the class .nt and
// the NEW mark .nnew. Each head is one button that says whether it is open (aria-expanded). With window.S99X_OFF set nothing here runs.
(function () {
  "use strict";
  // ---- this screen's words, in one place (docs/plans/sprint16/words/menus_words.json, "notices", taken word for word) ----
  var WORDS = {
    newTag: "New",
    hide: "Hide ▴",
    read: "Read ▾",
    more: "Read more ▾",
    earlier: "Earlier",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  };
  var CARDS = 3;   // N-1: the three newest as cards
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var arr = function (x) { return Array.prototype.slice.call(x || []); };
  function off() { return !!window.S99X_OFF; }
  // N-2: "2026-12-05" is drawn "5 Dec 2026"; anything else is drawn as it stands
  function day(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d || "")); return m ? (+m[3]) + " " + WORDS.months[+m[2] - 1] + " " + m[1] : String(d || ""); }

  function newsPanel(el) {
    return arr(el.querySelectorAll(".nbody > details")).filter(function (d) { var s = d.querySelector(":scope > summary"); return !d.classList.contains("rm99") && s && /WHAT.?S NEW/i.test(s.textContent); })[0] || null;
  }
  // the paragraphs the page drew for one notice (battle.js; page/91_wayin.js may have moved them into its own fold)
  function paras(n) { return arr(n.querySelectorAll("p")).filter(function (p) { return !p.classList.contains("nt") && !p.closest("p.nt"); }); }

  function set(card, open, whole) {
    var h = card.querySelector(".x99h"), b = card.querySelector(".x99b"), m = card.querySelector(".x99m"), rest = card.querySelector(".x99rest"), more = card.querySelector(".x99more");
    b.hidden = !open; h.setAttribute("aria-expanded", String(open)); m.textContent = open ? WORDS.hide : WORDS.read; card.classList.toggle("x99open", open);
    if (rest) { rest.hidden = !whole; if (more) { more.hidden = !!whole; more.setAttribute("aria-expanded", String(!!whole)); } }
  }

  function dress(el) {
    var d = newsPanel(el); if (!d || d.dataset.x99n) return; d.dataset.x99n = "1";
    var N = window.SS_NOTICES || {}, news = (N.whatsNew || []), ents = arr(d.querySelectorAll(".nent"));
    if (!news.length || ents.length !== news.length) return;   // not the page's list as this add-on knows it: left as it is
    var list = document.createElement("div"); list.className = "x99nl";
    ents.forEach(function (n, i) {
      var x = news[i], unseen = !!n.querySelector(".nnew"), ps = paras(n), card = i < CARDS, id = "x99b" + i;
      var c = document.createElement("div"); c.className = "nent x99n " + (card ? "x99card" : "x99row") + (unseen ? " x99new" : ""); c.dataset.x99id = x.id;
      c.innerHTML = '<button type="button" class="x99h" aria-controls="' + id + '" aria-expanded="false">' +
        '<span class="x99top"><span class="nt x99t">' + esc(x.title) + "</span>" + (unseen ? '<span class="nnew x99tag">' + esc(WORDS.newTag) + "</span>" : "") + "</span>" +
        '<span class="x99sub">' + (card ? '<span class="x99d">' + esc(day(x.date)) + "</span>" : "") + '<span class="x99m" aria-hidden="true"></span></span></button>' +
        '<div class="x99b" id="' + id + '" hidden>' + (card ? "" : '<div class="x99d x99dr">' + esc(day(x.date)) + "</div>") + "</div>";
      var b = c.querySelector(".x99b");
      if (i === 0 && ps.length > 1) {   // N-3: the newest shows its first paragraph and "Read more ▾"
        b.appendChild(ps[0]);
        var rest = document.createElement("div"); rest.className = "x99rest"; rest.id = "x99rest"; rest.hidden = true; ps.slice(1).forEach(function (p) { rest.appendChild(p); }); b.appendChild(rest);
        b.insertAdjacentHTML("beforeend", '<button type="button" class="x99more" aria-controls="x99rest" aria-expanded="false">' + esc(WORDS.more) + "</button>");
      } else ps.forEach(function (p) { b.appendChild(p); });
      // a button a notice carried (none today) is kept, under its words
      arr(n.querySelectorAll("button")).forEach(function (bt) { if (!bt.classList.contains("w91nt")) b.appendChild(bt.closest("p") && !bt.closest("p.nt") ? bt.closest("p") : bt); });
      list.appendChild(c);
      if (i === CARDS - 1 && ents.length > CARDS) list.insertAdjacentHTML("beforeend", '<p class="x99lab">' + esc(WORDS.earlier) + "</p>");
      set(c, i === 0, false);
    });
    ents.forEach(function (n) { n.remove(); });
    d.appendChild(list);
    list.addEventListener("click", function (e) {
      var mo = e.target.closest(".x99more"); if (mo) { e.stopPropagation(); set(mo.closest(".x99n"), true, true); var h0 = mo.closest(".x99n").querySelector(".x99h"); try { h0.focus({ preventScroll: true }); } catch (x) { } return; }
      var h = e.target.closest(".x99h"); if (!h) return; e.stopPropagation();
      var c = h.closest(".x99n"); set(c, h.getAttribute("aria-expanded") !== "true", true);   // N-3: any notice opens whole on "Read ▾"
    });
  }

  function look() { if (off()) return; var el = document.getElementById("notices"); if (el && el.classList.contains("w91")) try { dress(el); } catch (e) { try { console.warn("99_x_notices", e); } catch (x) { } } }
  var queued = false;
  function start() { new MutationObserver(function () { if (queued) return; queued = true; Promise.resolve().then(function () { queued = false; look(); }); }).observe(document.body, { childList: true, subtree: true }); look(); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);

  window.X99Notices = { words: WORDS, day: day };
})();
