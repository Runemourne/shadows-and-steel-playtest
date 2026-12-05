// Sprint 13, the menus, package L (ui-frontend, number 90; marks section 9, L1): the LIBRARY's front as three framed picture tiles.
// The page draws the Library's front itself (battle.js libraryBody: a list of three entries, #suLib, #suFM and #suReps, each with its
// name and one line). This file waits for that list and turns the same three buttons into the kit's tiles (page/88_kit.js, K88.tile's
// markup and classes): each keeps its id, so the page's own click handler opens what it opened before (the Card library, the Field
// Manual, the saved replays). The names and lines are read from the page's own buttons, never written here.
//   - The chosen tile (the first, or the one last focused or pointed at) is lit and framed; its line shows in the tile on a wide screen,
//     and under the tiles on a phone, where the tiles are too small for it.
//   - Left and Right (and Home and End) move between the tiles; Enter or Space opens one, as on any button.
//   - Pictures: the game's own art (the key art, HIGH DESERT, MOUNTAIN PASS), as the mock library_b; no pack file.
// Without page/88_kit.js the page's own list is left exactly as it is.
(function () {
  "use strict";
  var TILES = [   // the page's ids, in the page's order, each with its drawn icon and its picture (the game's own files)
    { id: "suLib", icon: "cards", pic: "menu/keyart_wide_2560.webp", pos: "70% 40%" },
    { id: "suFM", icon: "book", pic: "terrain/desert.jpg", pos: "center" },
    { id: "suReps", icon: "reel", pic: "terrain/mountain.jpg", pos: "center" }
  ];
  var chosen = "suLib";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  // the name and the line of one of the page's entries: <span>NAME<small>line</small></span>
  function read(b) { var sp = b.querySelector("span"), sm = sp && sp.querySelector("small"), line = sm ? sm.textContent : "";
    var name = sp ? Array.prototype.filter.call(sp.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join("").trim() : b.textContent.trim();
    return { name: name, line: line }; }

  function choose(id) { chosen = id; var nav = document.querySelector("#suBody nav.l90lib"); if (!nav) return;
    Array.prototype.forEach.call(nav.querySelectorAll(".k88-tile"), function (t) { t.classList.toggle("k88-sel", t.id === id); });
    var b = $(id), p = nav.querySelector(".l90pick"); if (b && p) p.innerHTML = "<b>" + esc(b.dataset.l90name) + "</b> " + esc(b.dataset.l90line); }

  function build() { var nav = document.querySelector("#suBody nav.mm.lib"); if (!nav || nav.classList.contains("l90lib") || !window.K88) return;
    var list = nav.querySelector(".mlist"); if (!list) return;
    var got = TILES.map(function (t) { return { t: t, b: $(t.id) }; }).filter(function (x) { return x.b && nav.contains(x.b); });
    if (got.length !== TILES.length) return;   // not the page's three entries: leave the list as it is
    nav.classList.add("l90lib");
    var row = document.createElement("div"); row.className = "l90tiles"; row.setAttribute("role", "group"); row.setAttribute("aria-label", (nav.querySelector("h2") || {}).textContent || "");
    got.forEach(function (x) { var b = x.b, w = read(b), lid = "l90d_" + x.t.id;
      b.dataset.l90name = w.name; b.dataset.l90line = w.line;
      b.className = "k88-tile l90tile"; b.type = "button"; b.style.setProperty("--k88-pic", 'url("' + new URL(x.t.pic, document.baseURI).href + '")');   // whole: a url() in a custom property is read against the stylesheet that uses it (page/) b.style.setProperty("--l90-pos", x.t.pos);
      b.setAttribute("aria-describedby", lid);
      b.innerHTML = '<span class="k88-brk" aria-hidden="true"></span>' + K88.pc(x.t.icon, "k88-tic") + '<span class="k88-tn">' + esc(w.name) + '</span><span class="k88-tl" id="' + lid + '">' + esc(w.line) + "</span>";
      row.appendChild(b); });
    list.replaceWith(row);
    var pick = document.createElement("p"); pick.className = "l90pick"; pick.setAttribute("aria-hidden", "true"); row.after(pick);
    var h2 = nav.querySelector("h2.mh2"); if (h2) h2.classList.add("l90h");
    // chosen by the keyboard's focus or a mouse over it, never on a touch: nothing changes under a finger mid-tap (the kit's rule, 88_settings.js)
    row.addEventListener("focusin", function (e) { var t = e.target.closest(".k88-tile"), kb = false; try { kb = e.target.matches(":focus-visible"); } catch (x) { } if (t && kb) choose(t.id); });
    row.addEventListener("pointerover", function (e) { if (e.pointerType !== "mouse") return; var t = e.target.closest(".k88-tile"); if (t) choose(t.id); });
    row.addEventListener("keydown", function (e) { var ids = TILES.map(function (t) { return t.id; }), i = ids.indexOf(document.activeElement && document.activeElement.id), k = e.key;
      if (i < 0) return; var j = k === "ArrowRight" || k === "ArrowDown" ? (i + 1) % ids.length : k === "ArrowLeft" || k === "ArrowUp" ? (i + ids.length - 1) % ids.length : k === "Home" ? 0 : k === "End" ? ids.length - 1 : -1;
      if (j < 0) return; e.preventDefault(); try { $(ids[j]).focus({ preventScroll: true }); } catch (x) { } });
    if (TILES.map(function (t) { return t.id; }).indexOf(chosen) < 0) chosen = "suLib";
    choose(chosen); }

  function watch() { var cv = $("cover"); if (!cv || !window.MutationObserver) return;
    new MutationObserver(function () { if (document.querySelector("#suBody nav.mm.lib:not(.l90lib)")) build(); }).observe(cv, { childList: true, subtree: true }); build(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  window.S90Library = { tiles: TILES, build: build, chosen: function () { return chosen; }, choose: choose };
})();
