// Sprint 13, the menus, package K (ui-frontend, number 88; marks section 6, K1 and K2): the kit of look B as the game's own script, and the
// Main Menu dressed in it. The styles are page/88_kit.css. Every drawing below is our own, in currentColor; what each is modelled on is
// named beside it (the proposal's pieces, docs/plans/Sprint_13_Menu_Proposal_v0.1.md, "Pieces drawn"). No pack file.
//
// For another lane, window.K88:
//   K88.piece(name)                 an SVG string: rule, metre, hex, bell, display, sound, gameplay, access, controls, hand, tap, drag, two,
//                                   mouse, mouseL, mouseR, keyboard, cards, book, reel, chev1, chev2, chev3, win, lose
//   K88.pc(name, cls)               the same in a <span class="k88-pc ..."> (decorative: aria-hidden)
//   K88.titlebox(h1)                frames a title: the emblem behind it, the notched rule under it (returns the box)
//   K88.entry(button, lit)          makes a button a menu entry (.k88-entry), the lit one when lit is true
//   K88.tabs(host, o)               the angled tab strip with its panels: o = {label, tabs: [{id, label, icon}], panel(id) -> element,
//                                   start, onChange(id)}; touch, mouse and keys (Left, Right, Home, End); returns {select(id), current()}
//   K88.stepper(o)                  a stepper: o = {label, values: [[value, text]], get() -> value, set(value)}; returns {el, refresh()}
//   K88.tile(o)                     a tile's HTML: o = {id, name, line, icon, pic}
//   K88.bar(pct, label)             a bar with its percent; returns the element (role progressbar); el.k88set(pct) moves it
//   K88.dialog(o)                   a framed dialog: o = {title, text or html, buttons: [{label, value, primary}]}; resolves to the value
//                                   pressed, or null on Escape; focus goes in and comes back to what opened it
(function () {
  "use strict";
  var S = function (vb, body, keep) { return '<svg viewBox="' + vb + '"' + (keep ? "" : ' preserveAspectRatio="none"') + ' aria-hidden="true" focusable="false">' + body + "</svg>"; };
  var MOUSE = '<rect x="11" y="4" width="22" height="36" rx="11" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M22 4v14M11 18h22" stroke="currentColor" stroke-width="2.5"/>';
  var HEXPLATE = '<polygon points="50,4 92,28 92,72 50,96 8,72 8,28" fill="rgba(12,20,22,.85)" stroke="currentColor" stroke-width="4"/>';
  var P = {
    // a rule with a notch at its centre and caps at its ends: the Sci-Fi Soldier HUD's FrameDetail_Horizontal_Top and FrameDetail_Bracket_A; his ref 13
    rule: S("0 0 600 22", '<path d="M0 6h6v10H0zM594 6h6v10h-6z" fill="currentColor"/><path d="M10 11H250l14 8h72l14-8h240" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M270 9h60l-8 6h-44z" fill="currentColor"/><path d="M40 7h90M470 7h90" stroke="currentColor" stroke-width="4"/>'),
    // tick marks: the Military Combat HUD's Greeble_Metre_01
    metre: S("0 0 300 12", '<path d="M0 1.5H300" stroke="currentColor" stroke-width="2"/>' + (function () { var s = ""; for (var x = 1; x < 300; x += 25) s += '<path d="M' + x + ' 1v' + (x % 100 < 2 ? 10 : 6) + '" stroke="currentColor" stroke-width="2"/>'; return s; })()),
    // a hexagon ring with a gap and our chevrons: the Sci-Fi Soldier HUD's LoadingRing
    hex: S("0 0 100 100", '<polygon points="50,5 89,27.5 89,72.5 50,95 11,72.5 11,27.5" fill="none" stroke="currentColor" stroke-width="7" stroke-dasharray="200 40" stroke-dashoffset="-20"/>' +
      '<path d="M32 44l18-12 18 12v9L50 41 32 53zM32 60l18-12 18 12v9L50 57 32 69z" fill="currentColor"/>', true),
    bell: S("0 0 24 24", '<path fill="currentColor" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3a1.5 1.5 0 0 0-3 0v1.16A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"/>', true),
    // the tabs' icons
    display: S("0 0 24 24", '<rect x="2" y="4" width="20" height="13" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 21h8M12 17v4" stroke="currentColor" stroke-width="2"/>', true),
    sound: S("0 0 24 24", '<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14" fill="none" stroke="currentColor" stroke-width="2"/>', true),
    gameplay: S("0 0 24 24", '<path d="M4 20V4M4 4h13l-3 4 3 4H4" fill="none" stroke="currentColor" stroke-width="2"/>', true),
    access: S("0 0 24 24", '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7" r="1.8" fill="currentColor"/><path d="M7 10h10M12 10v4l-3 5M12 14l3 5" fill="none" stroke="currentColor" stroke-width="2"/>', true),
    controls: S("0 0 24 24", '<rect x="2" y="6" width="20" height="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 9h2M9 9h2M13 9h2M17 9h2M5 12h2M17 12h2M8 15h8" stroke="currentColor" stroke-width="2"/>', true),
    // the Controls legend's glyphs (his picture, ref 02): a finger's tap, a drag, two fingers; the mouse with the left or right button lit
    hand: S("0 0 24 24", '<path d="M9 21V8a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9c0 4-2 6-5 6h-1c-2 0-3-1-4-2l-3-4a1.5 1.5 0 0 1 2.4-1.8L9 17" fill="none" stroke="currentColor" stroke-width="1.8"/>', true),
    tap: S("0 0 44 44", '<circle cx="22" cy="20" r="7" fill="currentColor"/><circle cx="22" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M22 34v8" stroke="currentColor" stroke-width="3"/>', true),
    drag: S("0 0 44 44", '<circle cx="12" cy="30" r="7" fill="currentColor"/><path d="M18 24L36 8M28 8h8v8" fill="none" stroke="currentColor" stroke-width="3"/>', true),
    two: S("0 0 44 44", '<circle cx="14" cy="20" r="7" fill="currentColor"/><circle cx="30" cy="20" r="7" fill="currentColor"/><path d="M8 36h28" stroke="currentColor" stroke-width="3"/>', true),
    mouse: S("0 0 44 44", MOUSE, true),
    mouseL: S("0 0 44 44", MOUSE + '<path d="M22 5.5a10 10 0 0 0-9.5 10V17H22z" fill="#D8B66A"/>', true),
    mouseR: S("0 0 44 44", MOUSE + '<path d="M22 5.5a10 10 0 0 1 9.5 10V17H22z" fill="#D8B66A"/>', true),
    keyboard: S("0 0 24 24", '<rect x="2" y="6" width="20" height="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 9h2M9 9h2M13 9h2M17 9h2M5 12h2M17 12h2M8 15h8" stroke="currentColor" stroke-width="2"/>', true),
    // tile icons (the Library's front, drafts entry E)
    cards: S("0 0 72 72", '<rect x="10" y="14" width="30" height="44" transform="rotate(-12 25 36)" fill="none" stroke="currentColor" stroke-width="3"/><rect x="22" y="12" width="30" height="44" fill="rgba(12,20,22,.9)" stroke="currentColor" stroke-width="3"/><rect x="34" y="14" width="30" height="44" transform="rotate(12 49 36)" fill="rgba(12,20,22,.9)" stroke="currentColor" stroke-width="3"/>', true),
    book: S("0 0 72 72", '<path d="M8 14h22c4 0 6 3 6 6v40c0-3-2-5-6-5H8zM64 14H42c-4 0-6 3-6 6v40c0-3 2-5 6-5h22z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 24h14M14 31h14M14 38h10M44 24h14M44 31h14M44 38h10" stroke="currentColor" stroke-width="3"/>', true),
    reel: S("0 0 72 72", '<path d="M36 8a28 28 0 1 1-26 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M4 22l7 6 6-8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M29 24l20 12-20 12z" fill="currentColor"/>', true),
    // difficulty emblems (our own): a hexagon plate with one, two or three chevrons
    chev1: S("0 0 100 100", HEXPLATE + '<path d="M28 54l22-15 22 15v11L50 50 28 65z" fill="currentColor"/>', true),
    chev2: S("0 0 100 100", HEXPLATE + '<path d="M28 44l22-15 22 15v11L50 40 28 55zM28 62l22-15 22 15v11L50 58 28 73z" fill="currentColor"/>', true),
    chev3: S("0 0 100 100", HEXPLATE + '<path d="M28 34l22-15 22 15v11L50 30 28 45zM28 52l22-15 22 15v11L50 48 28 63zM28 70l22-15 22 15v11L50 66 28 81z" fill="currentColor"/>', true),
    // result symbols: a ringed check for a win, a ringed broken cross for a loss (the shape tells the result as well as the colour)
    win: S("0 0 64 64", '<polygon points="32,3 58,17 58,47 32,61 6,47 6,17" fill="none" stroke="currentColor" stroke-width="4"/><path d="M18 33l9 9 19-20" fill="none" stroke="currentColor" stroke-width="6"/>', true),
    lose: S("0 0 64 64", '<polygon points="32,3 58,17 58,47 32,61 6,47 6,17" fill="none" stroke="currentColor" stroke-width="4"/><path d="M20 20l9 9M35 35l9 9M44 20L20 44" fill="none" stroke="currentColor" stroke-width="6"/>', true)
  };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function piece(n) { return P[n] || ""; }
  function pc(n, cls) { return '<span class="k88-pc' + (cls ? " " + cls : "") + '" aria-hidden="true">' + piece(n) + "</span>"; }
  function frag(html) { var t = document.createElement("template"); t.innerHTML = html; return t.content.firstElementChild; }

  function titlebox(h1) { if (!h1 || h1.closest(".k88-titlebox")) return h1 && h1.closest(".k88-titlebox");
    var box = document.createElement("div"); box.className = "k88-titlebox"; h1.parentNode.insertBefore(box, h1);
    box.appendChild(frag(pc("hex", "k88-emblem"))); box.appendChild(h1); box.appendChild(frag(pc("rule", "k88-rule"))); h1.classList.add("k88-title"); return box; }
  function entry(b, lit) { if (!b) return; b.classList.add("k88-entry"); b.classList.toggle("k88-lit", !!lit); }

  // ---- the tab strip: one tab chosen at a time; its panel shown, the others hidden ----
  var uid = 0;
  function tabs(host, o) { var id = "k88t" + (++uid), cur = null;
    var bar = frag('<nav class="k88-tabbar" aria-label="' + esc(o.label || "") + '"><button type="button" class="k88-tabarr" data-k88="prev" aria-label="Previous tab">‹</button>' +
      '<div class="k88-strip"><div class="k88-tabs" role="tablist" aria-label="' + esc(o.label || "") + '">' + o.tabs.map(function (t) {
        return '<button type="button" class="k88-tab" role="tab" id="' + id + "_" + t.id + '" data-tab="' + esc(t.id) + '" aria-selected="false" tabindex="-1" aria-controls="' + id + "_p_" + t.id + '">' + (t.icon ? pc(t.icon) : "") + "<span>" + esc(t.label) + "</span></button>"; }).join("") +
      '</div></div><button type="button" class="k88-tabarr" data-k88="next" aria-label="Next tab">›</button></nav>');
    host.appendChild(bar);
    var list = bar.querySelector(".k88-tabs"), btns = Array.prototype.slice.call(list.querySelectorAll(".k88-tab"));
    o.tabs.forEach(function (t) { var p = o.panel(t.id); if (!p) return; p.id = id + "_p_" + t.id; p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", id + "_" + t.id); p.hidden = true; });
    function select(k, focus) { var i = o.tabs.map(function (t) { return t.id; }).indexOf(k); if (i < 0) i = 0; k = o.tabs[i].id; var was = cur; cur = k;
      btns.forEach(function (b, j) { var on = j === i; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
      o.tabs.forEach(function (t) { var p = o.panel(t.id); if (p) p.hidden = t.id !== k; });
      var b = btns[i]; if (focus) try { b.focus({ preventScroll: true }); } catch (e) { }
      // the chosen tab in view inside the strip (the strip scrolls; the page never does sideways)
      var lr = list.getBoundingClientRect(), br = b.getBoundingClientRect(), l = br.left - lr.left + list.scrollLeft, r = l + br.width; if (l < list.scrollLeft + 8) list.scrollLeft = Math.max(0, l - 8); else if (r > list.scrollLeft + list.clientWidth - 8) list.scrollLeft = r - list.clientWidth + 8;
      if (was !== k && o.onChange) o.onChange(k); }
    function step(d, focus) { var ids = o.tabs.map(function (t) { return t.id; }), i = ids.indexOf(cur); select(ids[(i + d + ids.length) % ids.length], focus); }
    bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.tab) return select(b.dataset.tab, false); if (b.dataset.k88 === "prev") step(-1, false); if (b.dataset.k88 === "next") step(1, false); });
    list.addEventListener("keydown", function (e) { var k = e.key, ids = o.tabs.map(function (t) { return t.id; });
      if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); step(k === "ArrowRight" ? 1 : -1, true); }
      else if (k === "Home" || k === "End") { e.preventDefault(); select(k === "Home" ? ids[0] : ids[ids.length - 1], true); } });
    select(o.start || o.tabs[0].id, false);
    return { el: bar, select: select, current: function () { return cur; } }; }

  // ---- a stepper: ‹ value ›, wrapping at the ends; the value is read back after each press ----
  function stepper(o) { var el = frag('<span class="k88-step" role="group" aria-label="' + esc(o.label || "") + '"><button type="button" class="k88-ar" data-k88="down" aria-label="' + esc((o.label || "") + ": previous choice") + '">‹</button>' +
      '<output class="k88-v" aria-live="polite"></output><button type="button" class="k88-ar" data-k88="up" aria-label="' + esc((o.label || "") + ": next choice") + '">›</button></span>');
    var v = el.querySelector(".k88-v");
    function idx() { var g = o.get(); for (var i = 0; i < o.values.length; i++) if (JSON.stringify(o.values[i][0]) === JSON.stringify(g)) return i; return 0; }
    function refresh() { v.textContent = (o.values[idx()] || [0, ""])[1]; }
    el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var d = b.dataset.k88 === "up" ? 1 : -1, n = o.values.length;
      o.set(o.values[(idx() + d + n) % n][0]); refresh(); });
    refresh(); return { el: el, refresh: refresh }; }

  function tile(o) { return '<button type="button" class="k88-tile" data-tile="' + esc(o.id || "") + '"' + (o.pic ? ' style="--k88-pic:url(&quot;' + esc(o.pic) + '&quot;)"' : "") + ">" +
      '<span class="k88-brk" aria-hidden="true"></span>' + (o.icon ? pc(o.icon, "k88-tic") : "") + '<span class="k88-tn">' + esc(o.name) + "</span>" + (o.line ? '<span class="k88-tl">' + esc(o.line) + "</span>" : "") + "</button>"; }

  function bar(pct, label) { var el = frag('<div class="k88-barbox"><div class="k88-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(label || "") + '"><i></i></div><b></b></div>');
    el.k88set = function (p) { p = Math.max(0, Math.min(100, Math.round(p || 0))); el.querySelector("i").style.width = p + "%"; el.querySelector(".k88-bar").setAttribute("aria-valuenow", String(p)); el.querySelector("b").textContent = p + "%"; };
    el.k88set(pct); return el; }

  function dialog(o) { return new Promise(function (res) { var back = document.activeElement;
    var d = frag('<div class="k88-dlgback"><div class="k88-dialog k88-frame" role="dialog" aria-modal="true"><div class="k88-dbody">' + (o.title ? "<h2>" + esc(o.title) + "</h2>" : "") +
      '<div class="k88-dtext">' + (o.html != null ? o.html : "<p>" + esc(o.text || "") + "</p>") + '</div><div class="k88-dbtns">' + (o.buttons || [{ label: "OK", value: true, primary: true }]).map(function (b, i) {
        return '<button type="button" class="k88-btn' + (b.primary ? " k88-primary" : "") + '" data-i="' + i + '">' + esc(b.label) + "</button>"; }).join("") + "</div></div></div></div>");
    var dl = d.querySelector(".k88-dialog"); if (o.title) { var h = dl.querySelector("h2"); h.id = "k88d" + (++uid); dl.setAttribute("aria-labelledby", h.id); }
    var close = function (v) { d.remove(); document.removeEventListener("keydown", key, true); try { if (back && back.focus && document.contains(back)) back.focus({ preventScroll: true }); } catch (e) { } res(v); };
    var key = function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return close(null); }
      if (e.key === "Tab") { var f = Array.prototype.slice.call(dl.querySelectorAll("button")); if (!f.length) return; var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } };
    d.addEventListener("click", function (e) { var b = e.target.closest("button[data-i]"); if (b) close((o.buttons || [{ value: true }])[+b.dataset.i].value); });
    document.addEventListener("keydown", key, true); document.body.appendChild(d);
    var first = dl.querySelector(".k88-primary") || dl.querySelector("button"); try { first.focus({ preventScroll: true }); } catch (e) { } }); }

  // ================= K2: the Main Menu in look B =================
  // The menu is the page's own (battle.js menuBody, with patches_87_menu.py's big button); this only puts the kit's classes on it and adds
  // the drawn title pieces. Nothing is moved, renamed or reworded, so the Main Menu's logic (page/87_menu.js) is unchanged.
  function dressMenu() { var body = document.getElementById("suBody"), nav = body && body.querySelector("nav.mm:not(.lib)"); if (!nav) return;
    if (!nav.classList.contains("k88-menu")) { nav.classList.add("k88-menu", "k88-frame"); }
    var big = nav.querySelector(":scope > .mprim"); Array.prototype.forEach.call(nav.querySelectorAll(":scope > .mprim, .mlist > button"), function (b) { entry(b, b === big); });
    Array.prototype.forEach.call(nav.querySelectorAll(".msec button"), function (b) { b.classList.add("k88-link"); });
    var sp = body.querySelector(".splash"), h1 = sp && sp.querySelector(":scope > h1, .k88-titlebox > h1"); if (h1) titlebox(h1);
    if (sp && !sp.querySelector(".k88-grid")) { var g = document.createElement("i"); g.className = "k88-grid"; g.setAttribute("aria-hidden", "true"); var scr = sp.querySelector(".scr"); if (scr) scr.after(g); else sp.appendChild(g); } }
  if (window.SSHooks) SSHooks.on("menu", dressMenu);
  // the menu is also redrawn by the operation screens and the AIT (they add to it after the hook): dress it whenever #suBody changes
  function watch() { var cv = document.getElementById("cover"); if (!cv || !window.MutationObserver) return;
    new MutationObserver(function () { var nav = document.querySelector("#suBody nav.mm:not(.lib)"); if (!nav) return;
      if (!nav.classList.contains("k88-menu") || nav.querySelector(":scope > .mprim:not(.k88-lit), .mlist > button:not(.k88-entry), .msec button:not(.k88-link)") || !document.querySelector("#suBody .k88-titlebox")) dressMenu(); })
      .observe(cv, { childList: true, subtree: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();

  window.K88 = { piece: piece, pc: pc, titlebox: titlebox, entry: entry, tabs: tabs, stepper: stepper, tile: tile, bar: bar, dialog: dialog, esc: esc, dressMenu: dressMenu };
})();
