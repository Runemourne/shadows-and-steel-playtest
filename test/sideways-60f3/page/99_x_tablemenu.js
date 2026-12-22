// Sprint 16, package 7b, the table's menu (ui-frontend, number 99_x; marks docs/plans/sprint16/build_marks.md, C-1 to C-9, M-1 to M-5).
// Sketch 5 (docs/plans/sprint16/sketches/make_sketches.py, lines 180 to 187): RESUME lit at the top, then three tabs, THIS GAME, HELP and
// TABLE, and the chosen tab's entries as rows the full width of the menu. The menu is still the page's own #menu: every entry is the
// page's own button with its own id and handler (battle.js, page/30_ops.js), moved into its tab's order and shown only while its tab is
// chosen. page/92_shelves.js still dresses the menu (the kit's entries and RESUME, #s92Resume); this file adds the tabs and the order.
//   THIS GAME  the mission's order by the mission's name (#s7Orders, a mission only), Add note, Battle log, After-action review,
//              Save replay, Game record and notes
//   HELP       How to win, Field Manual, Card Library, and Provide Feedback on the playtest website (#bSend; see the hand-back)
//   TABLE      Speed, Skip to my turn, Settings, Abandon game (it still asks first: "Tap again to abandon"), Quit Shadows & Steel
//              (on the lead's own computer only)
// The menu opens on THIS GAME as each game starts, and on the tab last opened after that (M-5). In a replay the page's way out (#bQuit
// with the replay's words) stays lit above the tabs, as page/92_shelves.css has it. With window.S99X_OFF set (a proof's before and
// after) nothing here acts and the menu is as page/92_shelves.js draws it.
(function () {
  "use strict";
  // ---- this screen's words, in one place (docs/plans/sprint16/words/menus_words.json, "table_menu", word for word) ----
  var WORDS = {
    tabs: { game: "This game", help: "Help", table: "Table" },
    label: "Menu",
    how_to_win: "⚑ How to win",
    card_library: "Card Library"
  };
  // ---- which tab holds which entry, in the order shown (an entry no list names goes on THIS GAME, so it is never hidden away) ----
  var TABS = [
    { id: "game", ids: ["s7Orders", "bNote", "bLog", "bAAR", "bSaveRep", "bRec"] },
    { id: "help", ids: ["bWinM", "bFM", "bLib", "bSend"] },
    { id: "table", ids: ["bSpeed", "bSkip", "bSettings", "bQuit", "bQuitApp"] }
  ];
  var $ = function (id) { return document.getElementById(id); };
  var TAB = "game", bar = null, busy = false, FIRST = null;
  function off() { return !!window.S99X_OFF || !window.K88; }
  function tabOf(b) { for (var i = 0; i < TABS.length; i++) if (TABS[i].ids.indexOf(b.id) >= 0) return TABS[i].id; return "game"; }

  // ---- the page's own entries, in their tab's order, after the tabs ----
  function order(mn) {
    // in the page as a reader and the keyboard meet it: RESUME, the tabs, then the entries in their tabs' order (page/30_ops.js puts the
    // mission's order before the menu's first entry: patches_99_x_tablemenu.py makes that the first entry, never a tab)
    var want = [$("s92Resume"), $("s99tm")], now;
    TABS.forEach(function (t) { t.ids.forEach(function (id) { want.push($(id)); }); });
    Array.prototype.forEach.call(mn.querySelectorAll(":scope > button"), function (b) { if (want.indexOf(b) < 0) want.push(b); });
    want = want.filter(function (b) { return b && b.parentNode === mn; });
    now = Array.prototype.filter.call(mn.children, function (c) { return want.indexOf(c) >= 0; });
    if (now.some(function (c, i) { return c !== want[i]; })) {   // moved only when out of order (no loop with the watchers)
      if (!FIRST) FIRST = Array.prototype.slice.call(mn.children);
      want.forEach(function (b) { mn.appendChild(b); }); }
    Array.prototype.forEach.call(mn.querySelectorAll(":scope > button"), function (b) { if (b.id !== "s92Resume") b.dataset.s99tab = tabOf(b); });
    label("bWinM", WORDS.how_to_win); label("bLib", WORDS.card_library); }
  // the two entries whose words change (menus_words.json): the page's own words are kept, and put back when this add-on stands down
  var ORIG = {};
  function label(id, t) { var b = $(id); if (!b) return; if (!(id in ORIG)) ORIG[id] = b.textContent; if (b.textContent !== t) b.textContent = t; }
  function unlabel() { Object.keys(ORIG).forEach(function (id) { var b = $(id); if (b) b.textContent = ORIG[id]; }); }

  // ---- the three tabs (the kit's tab strip, without its arrows: the three always fit) ----
  function tabs(mn) {
    var host = $("s99tm");
    if (!host) { host = document.createElement("div"); host.id = "s99tm"; host.className = "s99tm-tabs"; mn.appendChild(host);
      bar = K88.tabs(host, { label: WORDS.label, tabs: TABS.map(function (t) { return { id: t.id, label: WORDS.tabs[t.id] }; }), panel: function () { return null; }, start: TAB,
        onChange: function (k) { TAB = k; mn.dataset.s99tab = k; } });
      Array.prototype.forEach.call(host.querySelectorAll("button.k88-tab"), function (b) { b.id = "s99tmT_" + b.dataset.tab; b.removeAttribute("aria-controls"); }); }
    if (bar) { bar.select(TAB, false); } mn.dataset.s99tab = TAB; }

  function dress() { var mn = $("menu"); if (!mn || busy) return; busy = true;
    try {
      if (off()) { mn.classList.remove("s99tm"); var h = $("s99tm"); if (h) h.remove(); bar = null; delete mn.dataset.s99tab; unlabel(); Array.prototype.forEach.call(mn.querySelectorAll(":scope > button[data-s99tab]"), function (b) { delete b.dataset.s99tab; });
        if (FIRST) { FIRST.forEach(function (c) { if (c.parentNode === mn) mn.appendChild(c); }); FIRST = null; } }   // the page's own order back
      else { mn.classList.add("s99tm"); tabs(mn); order(mn); }
      var m = $("bMenu"); if (m) m.setAttribute("aria-expanded", String(!mn.hidden));
    } catch (e) { try { console.warn("99_x_tablemenu", e); } catch (x) { } }
    busy = false; }

  // ---- what the patch calls as ☰ is pressed (patches_99_x_tablemenu.py), and the hooks: THIS GAME as each game starts ----
  var api = window.S99xMenu = {
    opening: function () { dress(); },
    tab: function () { return TAB; },
    choose: function (k) { TAB = k; dress(); },
    words: WORDS, tabs: TABS };
  function fresh() { TAB = "game"; if (bar) bar.select(TAB, false); var mn = $("menu"); if (mn && mn.classList.contains("s99tm")) mn.dataset.s99tab = TAB; }
  if (window.SSHooks) { try { SSHooks.on("start", fresh); SSHooks.on("menu", fresh); } catch (e) { } }

  // ---- the page adds entries after load (the mission's order, Quit, Provide Feedback): each is put in its tab when the menu opens ----
  function watch() { var mn = $("menu"); if (!mn || !window.MutationObserver) return dress();
    var mo = new MutationObserver(function () { if (busy) return; if (!mn.hidden) dress(); else { var m = $("bMenu"); if (m) m.setAttribute("aria-expanded", "false"); } });
    mo.observe(mn, { attributes: true, attributeFilter: ["hidden"], childList: true });
    dress(); }
  // Escape closes the menu, as RESUME does
  document.addEventListener("keydown", function (e) { var mn = $("menu"); if (e.key !== "Escape" || !mn || mn.hidden || off()) return; mn.hidden = true; try { $("bMenu").focus({ preventScroll: true }); } catch (x) { } });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  void api;
})();
