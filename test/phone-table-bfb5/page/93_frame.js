/* Sprint 14, package 4 (F1, ui-frontend, number 93): the frame of the table on a phone held upright (layout B of
   docs/plans/Sprint_14_Table_Layouts_v0.1.md). Only when the screen is under 600 wide and taller than wide (html.fb); the desktop and the
   phone held sideways are not touched.

   The screen, top to bottom, every band a fixed height for a game (so the table never moves for the hand or the question):
     the enemy's counter line (#top, holding #foe)            --fbCl
     the enemy's edge band (#fbEdgeFoe, empty: the tracks and Bases build fills it)   --fbEdge
     the board (the camera looks straight down on it)        the rest
     your edge band (#fbEdgeYou, empty, the same)            --fbEdge
     the bottom band (#bot), one fixed height:               --fbBotH
       your counter line (#me)
       the step row (#tools laid over #fbGap): the menu, the round and the step and whose it is (#stepT), MORE (#fbMore), the flag
       the newest event (#feed: one line, two before it is cut; a tap opens the battle log)
       the question and its buttons (#prompt; a list of choices goes in its body)
       the hand (#hand): five tiles and a sideways scroll, or its 44 px handle when a list needs the room; LAST CARD at its right end
   battle.js calls FB93.dock() from capDock(), FB93.frame() from measureFrame(), FB93.want() from drawerAuto(), FB93.tiles() from hand()
   and FB93.sync() from fit() (patches_93_frame.py). The hooks for the next builds are SS.boardBands() and SS.setFrontGap() (battle.js). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var WD = Object.assign({ more: "MORE", more_aria: "All the numbers and piles, both sides", event_aria: "The newest event: {text}. Tap to read the battle log.", ground: "The ground: {terrain}",
    short_pick: "PICK", short_picked: "✓ PICKED", short_pick_aria: "{name}: tap to read it and pick it", short_picked_aria: "{name}, picked: tap to read it or unpick it" }, window.S93_WORDS || {});
  var FB = window.FB93 = { words: WD };
  var L = null, KEY = "", RAIL = null;
  function on() { return innerWidth < 600 && innerHeight > innerWidth && !(window.FB97 && FB97.plain && FB97.plain()); }   /* Sprint 14 W1 (patches_97_lessons.py) */
  function S() { return window.SS || {}; }
  function G() { return S().G || {}; }
  function textSize() { var p = S().PREF, ui = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ui")) || 1; return ((p && p.text) || 1) * ui; }
  function tut() { var g = G(); return !!(g.info && g.info.tutorial); }
  FB.on = on;

  /* The bands' heights, in CSS pixels, for this screen, text size and kind of game. Fixed for a game: nothing here reads the question. */
  function layout() {
    var W = innerWidth, H = innerHeight, ts = textSize(), k = Math.min(ts, 1.4), t = tut();
    var cl = Math.round(Math.max(26, 17 * k * 1.25 + 4));                  // a counter line: 17 px numbers
    var edge = 48;                                                         // an edge band: a Base plate or a track slot of 44, and 4
    var step = Math.round(Math.max(44, 2 * 15 * Math.min(ts, 1.4) * 1.15 + 8));   // the step row: the step's name and whose step on up to two lines; every press 44 tall
    var ev = Math.round(Math.max(44, 2 * 18 * ts * 1.15 + 2));             // the newest event: room for two lines (it wraps before it is cut); the round at its left, LAST CARD at its right
    var short = H < 700;                                                   // the layouts report's ladder: short tiles before any pan
    var tileH = short ? 44 : 64, tileW = Math.max(64, Math.min(78, Math.floor((W - 16 - 4 * 6) / 5))), hand = tileH + 2;
    var q = t ? (window.FB97 && FB97.q ? FB97.q(ts) : Math.round(150 * Math.min(ts, 1.5) + 8)) :Math.round(2 * 18 * ts * 1.2 + 19);   // the question: two lines, and (M-7, Sprint 14 T1) 3 px or more clear of its buttons; a lesson: its kicker, title and four lines. X-2 (Sprint 14 X1): 4 px more, so two lines and their 5 px foot fit the body whole (it was 1 to 3 px short, and the second line went under More). Z-3 (Sprint 14 Z1): a lesson's is page/97_lessons.js's FB97.q, the compact coach panel's, so the board keeps nearly a game's room
    var foot = Math.round(Math.max(46, 13 * Math.min(ts, 1.4) * 1.3 + 30));   // the row of buttons
    var dock = 1 + step + 1 + ev + 1 + q + foot + 1 + hand + 1;            // M-4: 1 px between rows; nothing else in the band holds nothing
    var cap = Math.round(H * (t ? .55 : .45)), botH = Math.min(cap, dock) + cl;   // larger text: the band grows to its limit, then its parts scroll inside
    var T = cl + edge, B = H - botH - edge;
    if (B - T < 120) { edge = Math.max(0, Math.floor((H - botH - cl - 120) / 2)); T = cl + edge; B = H - botH - edge; }   // never: the smallest screens give up the empty edges before the board
    return { W: W, H: H, ts: ts, tut: t, railL: RAIL ? RAIL.l : 62, railR: RAIL ? RAIL.r : 48,   // the old Mission Track column and route strip, until the tracks and Bases build sets them (SS.setRails)
      cl: cl, edge: edge, step: step, ev: ev, q: q, foot: foot, hand: hand, tileH: tileH, tileW: tileW, short: short, botH: botH, dockH: botH - cl,
      T: T, B: B, stepT: H - botH + cl + 1, lastT: H - botH + cl + 1 + step + 1 + Math.round((ev - 44) / 2), key: W + "x" + H + "@" + ts.toFixed(3) + "|" + (t ? "t" : "g") + "|" + (RAIL ? RAIL.l + "," + RAIL.r : "") };
  }
  function setVars(l) {
    var de = document.documentElement.style, px = function (n) { return Math.round(n) + "px"; };
    de.setProperty("--fbCl", px(l.cl)); de.setProperty("--fbEdge", px(l.edge)); de.setProperty("--fbBotH", px(l.botH)); de.setProperty("--fbStepH", px(l.step));
    de.setProperty("--fbStepT", px(l.stepT)); de.setProperty("--fbEvH", px(l.ev)); de.setProperty("--fbTileH", px(l.tileH)); de.setProperty("--fbTileW", px(l.tileW));
    de.setProperty("--fbBoardT", px(l.T)); de.setProperty("--fbBoardB", px(l.B)); de.setProperty("--fbBoardH", px(l.B - l.T)); de.setProperty("--fbMenuB", px(l.H - l.stepT + 4)); de.setProperty("--fbLastT", px(l.lastT));
    document.documentElement.classList.toggle("fbshort", l.short);
  }

  /* The DOM the frame needs: built once; on a phone held upright #feed lives in the bottom band, elsewhere where the page put it */
  function build() {
    var bot = $("bot"), tools = $("tools"); if (!bot || !tools) return;
    if (!$("fbGap")) { var g = document.createElement("div"); g.id = "fbGap"; g.setAttribute("aria-hidden", "true"); bot.insertBefore(g, bot.firstChild); }
    ["fbEdgeFoe", "fbEdgeYou"].forEach(function (id) { if (!$(id)) { var e = document.createElement("div"); e.id = id; e.className = "fbEdge"; e.setAttribute("aria-hidden", "true"); document.body.insertBefore(e, $("bot")); } });
    if (!$("fbMore")) { var m = document.createElement("button"); m.type = "button"; m.id = "fbMore"; m.className = "ghost sbtn"; m.textContent = WD.more; m.setAttribute("aria-label", WD.more_aria); m.setAttribute("aria-expanded", "false"); tools.appendChild(m); }
    var fd = $("feed"); if (fd && !fd.dataset.fb93) { fd.dataset.fb93 = "1"; fd.setAttribute("role", "button"); fd.tabIndex = 0;
      var openLog = function (e) { if (!on()) return; if (e && e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; if (e && e.preventDefault) e.preventDefault(); var b = $("bLog"); if (b) b.click(); };
      fd.addEventListener("click", openLog); fd.addEventListener("keydown", openLog); }
  }
  function placeFeed(fb) {
    var fd = $("feed"), bot = $("bot"); if (!fd || !bot) return;
    if (fb && fd.parentNode !== bot) bot.insertBefore(fd, $("prompt"));
    if (!fb && fd.parentNode === bot) document.body.insertBefore(fd, $("dragGhost") || $("route"));
    var ph = $("phase"), tl = $("tools"), tp = $("top");   // the round line keeps its own button (it opens how this game ends, page/81_end.js): on this layout it is the step row's first part
    if (ph && tl && tp) { if (fb && ph.parentNode !== tl) tl.insertBefore(ph, tl.firstChild); if (!fb && ph.parentNode === tl) tp.insertBefore(ph, tp.firstChild); }
    if (fb) { var last = fd.lastElementChild; fd.setAttribute("aria-label", WD.event_aria.replace("{text}", last ? last.textContent : "")); } else { fd.removeAttribute("aria-label"); }
  }
  /* fit() calls this as it lays the page out (each resize, rotation, text size, new game) */
  FB.sync = function () { var fb = on(); if (fb) build(); placeFeed(fb); if (fb) { L = layout(); setVars(L); } };
  /* capDock(): true when the bands were set anew (a new size, text size or kind of game), so fit() eases to the new fit; otherwise false */
  FB.dock = function () { FB.sync(); var anew = L.key !== KEY; KEY = L.key; return anew; };
  /* measureFrame(): the board's top and bottom in screen pixels; the camera fits the table between them */
  FB.frame = function () { if (!L || L.W !== innerWidth || L.H !== innerHeight) FB.sync(); return { T: L.T, B: L.B, L: L.railL, R: L.W - L.railR }; };
  FB.bands = function () { if (!L) FB.sync(); return L; };
  /* M-6: the hook for the side rails. The tracks and Bases build calls SS.setRails(left, right) with the widths in CSS px that its own
     columns take at the screen's left and right edges (0 and 0 when it takes them off the sides; SS.setRails() puts back 62 and 48).
     The board's frame and SS.boardBands().frame follow at once: the camera refits (eased) and stays put after that. */
  FB.setRails = function (l, r) { RAIL = (l == null && r == null) ? null : { l: Math.max(0, +l || 0), r: Math.max(0, +r || 0) }; KEY = ""; L = null; try { dispatchEvent(new Event("resize")); } catch (e) { } return FB.bands(); };
  function hookSS() { if (window.SS && !window.SS.setRails) window.SS.setRails = FB.setRails; }
  hookSS(); addEventListener("load", hookSS);

  /* drawerAuto(): is the hand open (tiles) or at its handle? On this layout the hand covers nothing, so it shows whenever the bottom band
     does not need its room for a list of choices. The player's own tap on the handle holds until the next question, as before. */
  /* X-1 (Sprint 14 X1): one owner. This function alone decides; it reads two separate reports and neither writer touches the other's:
     G.u94List (the units' list has buttons in the band; patches_94_units.py) and G.fbTwo (the question's buttons need a second row; this
     file's tick, set once per question). G.fbList is still read for anything that set it before. */
  function listNeeded(p) {
    var g = G(); if (!p) return false;
    if (g.sel || g.wdOpen || g.u94List === true || g.fbTwo === p.n || g.fbList === true || g.fbList === p.n) return true;
    if (/^(ready|ready_select)$/.test(p.kind)) return true;
    if ((p.options || []).length >= 6 && !/^(deploy|discard)$/.test(p.kind)) return true;   // more choices than one row holds: the list takes the hand's room
    var long = (p.options || []).filter(function (o) { return String(o).length > 26; }).length;
    return /^(target|reaction)$/.test(p.kind) && long >= 2;
  }
  FB.want = function (want0, live, p) {
    var g = G(); if (g.drawerUser && p && g.drawerUser.n === p.n) return g.drawerUser.open;
    if (tut()) return want0;             // a lesson opens and tucks the hand as it does today
    if (!live) return !(g.over && !g.playing);   // waiting: the hand stays in view (the layout's picture c); the end: the table has the room
    return !listNeeded(p);
  };

  /* hand(): each card is a tile: its own picture, with its cost (17 px) and name (13 px) written over its top so they read at any size */
  FB.tiles = function (strip) {
    if (!strip || !on()) return; var g = G(), F = g.faces || {}, hs = (g.view && g.view.you && g.view.you.hand) || [];
    Array.prototype.forEach.call(strip.querySelectorAll(".fbt,.fbpk"), function (e) { e.remove(); });
    /* Y-1 (Sprint 14 Y1): on short tiles PICK lives in the reader (a tap on the tile, then the reader's PICK: the layouts report's short-tile
       step). The page's PICK box was still made for each tile and only hidden, so a finger that looked for it found nothing on the screen
       (the tap audit's 18 failed presses a game at 390 by 655). Short tiles now carry no hidden box: each tile that can be picked says so on
       its own face (PICK, or ✓ PICKED), and the tile itself is the press. */
    var picked = {}, pickable = {};
    if (document.documentElement.classList.contains("fbshort")) Array.prototype.forEach.call(strip.querySelectorAll("button.pick"), function (b) { pickable[b.dataset.ix] = 1; if (b.classList.contains("on")) picked[b.dataset.ix] = 1; b.remove(); });
    Array.prototype.forEach.call(strip.querySelectorAll("img[data-card]"), function (im) {
      var c = hs.filter(function (x) { return x.id === im.dataset.card; })[0] || {}, f = F[c.name || im.alt] || {}, cost = f.costn != null ? f.costn : c.costn != null ? c.costn : (f.cost || c.cost || "");
      var t = document.createElement("span"); t.className = "fbt"; t.setAttribute("aria-hidden", "true"); t.dataset.ix = im.dataset.ix;
      t.innerHTML = (im.classList.contains("sel") || picked[im.dataset.ix] ? '<span class="tick">✓</span>' : "") + (cost !== "" && cost != null ? "<b>" + String(cost).replace(/[<&]/g, "") + "</b>" : "") + "<i>" + String(c.name || im.alt || "").replace(/[<&]/g, "") + "</i>";
      strip.appendChild(t);
      if (pickable[im.dataset.ix]) { var k = document.createElement("span"); k.className = "fbpk" + (picked[im.dataset.ix] ? " on" : ""); k.setAttribute("aria-hidden", "true"); k.dataset.ix = im.dataset.ix; k.textContent = picked[im.dataset.ix] ? WD.short_picked : WD.short_pick; strip.appendChild(k);
        im.setAttribute("aria-label", (picked[im.dataset.ix] ? WD.short_picked_aria : WD.short_pick_aria).replace("{name}", c.name || im.alt || "")); } });
    FB.placeTiles(strip);
  };
  FB.placeTiles = function (strip) {
    if (!strip) return; Array.prototype.forEach.call(strip.querySelectorAll(".fbt,.fbpk"), function (t) { var im = strip.querySelector('img[data-ix="' + t.dataset.ix + '"]'); if (!im) return;
      t.style.left = im.offsetLeft + "px"; t.style.width = im.offsetWidth + "px"; if (t.classList.contains("fbt")) t.style.top = im.offsetTop + "px"; else t.style.top = (im.offsetTop + im.offsetHeight - t.offsetHeight) + "px"; });
  };

  /* the edge bands, the step row and the event line are kept in step with the page at every redraw (cheap: classes and one label) */
  function tick() { if (!on()) return; var fd = $("feed"); if (fd && fd.parentNode !== $("bot")) FB.sync(); placeFeed(true);
    var st = document.querySelector("#hand .strip"); if (st) FB.placeTiles(st);
    // F-13: when the question's buttons need a second row, the list takes the hand's room (once per question; the player's own tap on the handle still wins)
    var g = G(), p = g.pend, ft = document.querySelector("#prompt .pfoot"), h = $("hand");
    // X-2 (Sprint 14 X1): More belongs in the buttons' row on this layout, where it takes no room until there is more to read (page/93_frame.css).
    // page/50_r2_play.js moves it under the question when, for a moment as the panel is drawn, the question has less than a line; on this
    // layout that cost the question its second line for the whole question. Put it back, and let the page say again whether More shows.
    var pmw = document.querySelector("#prompt .pwrap > .pmore");
    if (pmw && ft && !tut() && !ft.querySelector(".cgo")) { ft.classList.add("pmr"); ft.appendChild(pmw); var pb = document.querySelector("#prompt .pbody"); if (pb) { pb.dataset.mh = ""; pb.style.maxHeight = ""; try { pb.dispatchEvent(new Event("scroll")); } catch (e) { } } }
    // a button as narrow as its one short word (PASS, 41 px) is given its 44 px
    Array.prototype.forEach.call(document.querySelectorAll("#prompt .btns>button"), function (b) { if (!b.style.minWidth && b.getClientRects().length && b.getBoundingClientRect().width < 43.5) b.style.minWidth = "44px"; });
    // the buttons' rows, counted by their tops (More left out: it comes and goes with the text, and must not turn the hand over)
    var rows = 0; if (ft) { var tops = {}; Array.prototype.forEach.call(ft.querySelectorAll("button"), function (b) { if (b.classList.contains("pmore") || !b.getClientRects().length) return; tops[Math.round(b.getBoundingClientRect().top / 8)] = 1; }); rows = Object.keys(tops).length; }
    if (p && !g.playing && !tut() && ft && rows > 1 && h && h.classList.contains("open") && g.fbTwo !== p.n && !(g.drawerUser && g.drawerUser.n === p.n) && S().render) { g.fbTwo = p.n; S().render(); } }
  if (window.SSHooks) { try { SSHooks.on("pending", function () { tick(); setTimeout(tick, 160); setTimeout(tick, 440); }); SSHooks.on("frame", tick); } catch (e) { } }   // X-2: just after page/50_r2_play.js looks at the panel (120 and 400 ms)
  addEventListener("resize", function () { if (!on()) placeFeed(false); });
  setInterval(tick, 500);
})();
