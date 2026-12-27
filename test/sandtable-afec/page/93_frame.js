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
    short_pick: "PICK", short_picked: "✓ PICKED", short_pick_aria: "{name}: tap to read it and pick it", short_picked_aria: "{name}, picked: tap to read it or unpick it",
    less: "Back ▲", list_more: "{n} more ▼" }, window.S93_WORDS || {});
  var FB = window.FB93 = { words: WD };
  var L = null, KEY = "", RAIL = null;
  /* Sprint 14 S2 (marks 5g, S-1 to S-6): the token table is a switch in Settings ("Token table", SS.PREF.tokens; its standard is the one
     value SETDEF.tokens in battle.js, patches_93_frame.py). Off, nothing of files 93, 94, 95 and 97 acts: the phone gets the live table.
     The choice is read when the page opens and again as each game starts (the "start" hook), never in the middle of a game (S-4). */
  var TOK = null;
  function pref() { var p = S().PREF; return p ? p.tokens === true : null; }
  function chosen() { if (TOK === null) { var v = pref(); if (v === null) return false; TOK = v; } return TOK; }
  function relatch() { var v = pref(); if (v === null || v === TOK) return; TOK = v; KEY = ""; L = null;
    if (!v) { ["fbGap", "fbEdgeFoe", "fbEdgeYou", "fbMore"].forEach(function (id) { var e = $(id); if (e) e.remove(); }); var c = $("u94c"); if (c) { c.innerHTML = ""; c.dataset.k = ""; } }   // turned off: the frame's own parts go (the tracks' rows put #mtrack back themselves, page/95_tracks.js)
    setTimeout(function () { try { if (S().fit) S().fit(); } catch (e) { } }, 0); }
  function on() { return innerWidth < 600 && innerHeight > innerWidth && chosen() && !(window.FB97 && FB97.plain && FB97.plain()); }   /* Sprint 14 W1 (patches_97_lessons.py) */
  function S() { return window.SS || {}; }
  function G() { return S().G || {}; }
  function textSize() { var p = S().PREF, ui = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ui")) || 1; return ((p && p.text) || 1) * ui; }
  function tut() { var g = G(); return !!(g.info && g.info.tutorial); }
  FB.on = on; FB.chosen = chosen; FB.relatch = relatch;
  // also with no game on the table (none yet, or the last one over): as Settings closes, and as the Main Menu is drawn (a game between two
  // people starts from its lobby, not from the Start button)
  function idle() { var g = G(); return !g.view || !!g.over; }
  if (window.SSHooks) { try { SSHooks.on("start", relatch); SSHooks.on("menu", function () { if (idle()) relatch(); }); } catch (e) { } }
  // battle.js's first fit() runs before this file is loaded, when the switch cannot be read yet: with it on, the page fits itself once more
  addEventListener("load", function () { if (on() && !document.documentElement.classList.contains("fb")) { try { if (S().fit) S().fit(); } catch (e) { } } });
  document.addEventListener("click", function (e) { var b = e.target && e.target.closest && e.target.closest("#setX"); if (b && idle()) setTimeout(relatch, 0); }, true);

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
    var ev1 = Math.round(18 * ts * 1.15 + 6);                              // K1: the newest event on one line, while a list of choices needs the room
    return { W: W, H: H, ts: ts, tut: t, ev1: ev1, railL: RAIL ? RAIL.l : 62, railR: RAIL ? RAIL.r : 48,   // the old Mission Track column and route strip, until the tracks and Bases build sets them (SS.setRails)
      cl: cl, edge: edge, step: step, ev: ev, q: q, foot: foot, hand: hand, tileH: tileH, tileW: tileW, short: short, botH: botH, dockH: botH - cl,
      T: T, B: B, stepT: H - botH + cl + 1, lastT: H - botH + cl + 1 + step + 1 + Math.round((ev - 44) / 2), key: W + "x" + H + "@" + ts.toFixed(3) + "|" + (t ? "t" : "g") + "|" + (RAIL ? RAIL.l + "," + RAIL.r : "") };
  }
  function setVars(l) {
    var de = document.documentElement.style, px = function (n) { return Math.round(n) + "px"; };
    de.setProperty("--fbCl", px(l.cl)); de.setProperty("--fbEdge", px(l.edge)); de.setProperty("--fbBotH", px(l.botH)); de.setProperty("--fbStepH", px(l.step));
    de.setProperty("--fbStepT", px(l.stepT)); de.setProperty("--fbEvH", px(l.ev)); de.setProperty("--fbEv1", px(l.ev1)); de.setProperty("--fbTileH", px(l.tileH)); de.setProperty("--fbTileW", px(l.tileW));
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
    if (fb) { var last = fd.lastElementChild; fd.setAttribute("aria-label", WD.event_aria.replace("{text}", last ? (last.dataset.full || last.textContent) : "")); } else { fd.removeAttribute("aria-label"); }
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
    if (g.fbQ === p.n || g.sel || g.wdOpen || g.u94List === true || g.fbTwo === p.n || g.fbList === true || g.fbList === p.n) return true;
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

  /* K1 (Sprint 14, the mend of the question panel; marks K-1 to K-12 of docs/plans/sprint14/marks_before_the_work.md, 5d and 5e).
     The lead played this table on his phone: at the Ready and Repair steps the list of choices hid behind More, and the words under More
     were sliced and lay under the buttons. battle.js's setPrompt() now calls FB93.panel() each time it draws a question
     (patches_93_frame.py), and the panel is laid out by the same rules for every kind of question (no rule written for one kind alone):
       - every choice battle.js puts in the panel's body (the Ready and Repair lists with Ready all or Repair all, the units list, the
         Withdraw list, a long choice's own button) moves into the panel's list (.fbcl), between the words and the row of buttons: two to
         a row where a button's words fit its two lines, else the whole row;
       - the words keep a window of two whole lines above the list; the rest waits behind More;
       - the room comes from the bottom band itself, never from the table: the hand's row (when the question offers no card in the
         hand) and the event line's second line (the newest event on one line, ended at a whole word with "…"; meanwhile the round line
         R3/4 stands in the step row and LAST CARD waits with the hand);
       - a list longer than its room scrolls by a drag inside the panel, a whole row at a time (a drag ends with a whole row at the top),
         and says how many choices lie below;
       - More shows the words in the whole panel (the list waits), each line whole or not at all; a second press puts the question back
         as it came. */
  function offersHand(p) { return !!(p && (p.meta || []).some(function (m) { return m && m.card; })); }
  function setL(list, hand) { var de = document.documentElement; de.classList.toggle("fbL", !!list); de.classList.toggle("fbLh", !!(list && hand)); feedFit(); }
  /* the newest event: whole lines, or a whole word and "…" (K-10); its whole words stay its name for a screen reader and the battle log */
  function feedFit() {
    var fd = $("feed"); if (!fd) return;
    Array.prototype.forEach.call(fd.children, function (d) { if (d.dataset.full != null && (d !== fd.lastElementChild || !on())) { d.textContent = d.dataset.full; delete d.dataset.full; d.dataset.fw = ""; } });
    var d = fd.lastElementChild; if (!d || !on() || !d.getClientRects().length) return;
    if (d.dataset.full != null && d.textContent !== d.dataset.full && !/…$/.test(d.textContent)) { d.dataset.full = d.textContent; d.dataset.fw = ""; }   // the page wrote the line anew
    var key = (document.documentElement.classList.contains("fbL") ? "1" : "2") + "|" + d.clientWidth + "|" + d.clientHeight; if (d.dataset.fw === key) return;
    var full = d.dataset.full != null ? d.dataset.full : d.textContent, fits = function () { return d.scrollHeight <= d.clientHeight + 1 && d.scrollWidth <= d.clientWidth + 1; };
    d.textContent = full; d.dataset.full = full; d.dataset.fw = key; if (fits()) return;
    var w = full.split(" "), lo = 1, hi = w.length - 1;
    while (lo < hi) { var mid = Math.ceil((lo + hi) / 2); d.textContent = w.slice(0, mid).join(" ").replace(/[,;:.·]+$/, "") + "…"; if (fits()) lo = mid; else hi = mid - 1; }
    d.textContent = w.slice(0, lo).join(" ").replace(/[,;:.·]+$/, "") + "…";
  }
  /* a line of words shows whole or not at all: a line the window's top or bottom edge cuts is clipped away whole (K-10) */
  function clipLines(b) {
    if (!b || !b.getClientRects().length) return; b.style.clipPath = ""; var r = b.getBoundingClientRect(), top = r.top + b.clientTop, bot = top + b.clientHeight, ct = 0, cb = 0, rg = document.createRange();
    var wr = b.parentNode && b.parentNode.classList && b.parentNode.classList.contains("pwrap") ? b.parentNode.getBoundingClientRect() : null; if (wr) { top = Math.max(top, wr.top); bot = Math.min(bot, wr.bottom); }   // the words' window is also the wrapper's (it never runs under the buttons)
    var cut = function (q) { if (q.height < 2 || q.width < 1) return; if (q.top < top - 2.5 && q.bottom > top + 2.5) ct = Math.max(ct, q.bottom - top); if (q.top < bot - 2.5 && q.bottom > bot + 2.5) cb = Math.max(cb, bot - q.top); };
    var tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), n; while ((n = tw.nextNode())) { if (!n.nodeValue.trim() || !n.parentElement || !n.parentElement.getClientRects().length || n.parentElement.closest("button")) continue; rg.selectNodeContents(n); Array.prototype.forEach.call(rg.getClientRects(), cut); }
    Array.prototype.forEach.call(b.querySelectorAll("button,input,label"), function (e) { if (e.getClientRects().length) cut(e.getBoundingClientRect()); });
    var bt = r.top, bb = r.bottom;   // the inset is measured from the body's own box: from its top to the first whole line, from its bottom up to the last
    var it = Math.max(0, top - bt) + (ct ? ct : 0), ib = Math.max(0, bb - bot) + (cb ? cb : 0);
    if (it > .5 || ib > .5) b.style.clipPath = "inset(" + Math.ceil(it) + "px 0 " + Math.ceil(ib) + "px 0)";
  }
  /* the words' window: two whole lines of the question above a list (or all of it, if shorter); the whole panel after More */
  function fitWords(el) {
    var body = el && el.querySelector(".pbody"), wrap = el && el.querySelector(".pwrap"); if (!body || !wrap) return;
    if (el.classList.contains("fbq") && !el.classList.contains("fbx")) {
      var ins = body.querySelector(".instr, .tgh") || body.firstElementChild, br = body.getBoundingClientRect();
      if (ins) { var lh = parseFloat(getComputedStyle(ins).lineHeight) || 22, ir = ins.getBoundingClientRect(), top = ir.top - br.top + body.scrollTop;
        wrap.style.flex = "0 0 " + Math.ceil(Math.max(top + Math.min(ir.height, 2 * lh), 2 * lh) + 1) + "px"; }
    } else wrap.style.flex = "";
    clipLines(body);
    // More shows wherever words wait below the window (the page's own cue reads the body's scroll only)
    if (!el.classList.contains("more") && (body.scrollHeight - body.clientHeight - body.scrollTop > 6 || /inset\([^)]*\s[1-9]/.test(body.style.clipPath || ""))) el.classList.add("more");
  }
  /* the list: two to a row where the words fit; a drag ends on a whole row; how many choices lie below */
  function items(cl) { var out = []; Array.prototype.forEach.call(cl.children, function (c) { if (c.matches(".rlist, .u94l")) Array.prototype.forEach.call(c.children, function (b) { if (b.getClientRects().length) out.push(b); }); else if (c.getClientRects().length) out.push(c); }); return out; }   // the list's rows: the lists' own buttons (their boxes are display: contents) and the loose choices
  function layList(el) {
    var cl = el && el.querySelector(".fbcl"); if (!cl) return; var bs = items(cl);
    bs.forEach(function (b) { b.classList.remove("fbw"); }); bs.forEach(function (b) { if (b.tagName !== "BUTTON" || b.scrollHeight > b.clientHeight + 1 || b.offsetHeight > 47) b.classList.add("fbw"); });
    cl.style.paddingBottom = ""; var tops = [], end = 0; bs.forEach(function (b) { if (tops.indexOf(b.offsetTop) < 0) tops.push(b.offsetTop); end = Math.max(end, b.offsetTop + b.offsetHeight); }); tops.sort(function (a, b) { return a - b; });
    var room = cl.clientHeight, t0 = tops[0] || 0, stop = tops.filter(function (t) { return t - t0 + room >= end; })[0];
    if (end - t0 > room + 1 && stop != null) cl.style.paddingBottom = Math.max(0, Math.ceil(stop - t0 + room - end)) + "px";   // the last stop is a row's top
    cl.dataset.tops = tops.map(function (t) { return t - t0; }).join(","); count(cl);
  }
  function count(cl) {
    var w = cl.parentNode && cl.parentNode.querySelector(".fbcn"); if (!w) return; var r = cl.getBoundingClientRect(), n = 0;
    items(cl).forEach(function (b) { if (b.tagName === "BUTTON" && b.getBoundingClientRect().bottom > r.bottom + 1) n++; });
    w.textContent = n ? WD.list_more.replace("{n}", n) : ""; w.hidden = !n;
  }
  function snapList(cl) {
    var tops = (cl.dataset.tops || "").split(",").map(Number).filter(function (x) { return !isNaN(x); }); if (!tops.length) return;
    var max = cl.scrollHeight - cl.clientHeight, st = cl.scrollTop, best = tops.filter(function (t) { return t <= max + 1; }).reduce(function (a, t) { return Math.abs(t - st) < Math.abs(a - st) ? t : a; }, 0);
    if (Math.abs(best - st) > .5) cl.scrollTo({ top: best, behavior: "auto" }); count(cl);
  }
  FB.panel = function (el) {
    el = el || $("prompt"); var g = G(), p = g.pend;
    if (!el || !on() || tut()) { if (on()) setL(false); return; }
    var body = el.querySelector(".pbody"), foot = el.querySelector(".pfoot"); el.classList.remove("fbx", "fbq"); if (!body) { setL(false); return; }
    var pm = el.querySelector(".pmore"); if (pm) { if (!pm.dataset.t) pm.dataset.t = pm.textContent; pm.textContent = pm.dataset.t; if (foot && !foot.querySelector(".cgo") && pm.parentNode !== foot) { foot.classList.add("pmr"); foot.appendChild(pm); } }
    var picks = Array.prototype.filter.call(body.children, function (c) { return c.matches("button[data-i], button#mAll, .wdh") || (c.matches(".rlist, .u94l") && !!c.querySelector("button")); });   // the lists move whole (their class names stay, for the older proofs)
    /* a question whose choices are units on the table (Arrange, a target to pick; no button and no card of the hand): the units wear their
       frame (page/94_units.css), and the words take the room the hand's row gives, the line that says a unit can be tapped right under
       the question (the Studio Lead's look at the Arrange question, 3 Dec 2026) */
    var onTable = !!(p && !g.playing && !g.busy && !picks.length && !offersHand(p) && (p.meta || []).some(function (m) { return m && m.src; }) && body.querySelector("p.h.tip"));
    el.classList.toggle("fbt", onTable);
    if (onTable) { var ft0 = g.fbQ !== p.n; g.fbQ = p.n; setL(true, true); requestAnimationFrame(function () { fitWords(el); });
      if (ft0 && S().render) setTimeout(function () { var h = $("hand"); if (G().fbQ === p.n && h && h.classList.contains("open")) S().render(); }, 0); return; }
    if (!p || g.playing || g.busy || !picks.length) { g.fbQ = null; setL(false); requestAnimationFrame(function () { fitWords(el); }); return; }
    var cw = document.createElement("div"), cl = document.createElement("div"), cn = document.createElement("span"); cw.className = "fbcw"; cl.className = "fbcl pbody";   /* it keeps the body's class name, so the older proofs that look for a question's buttons in ".pbody" still find them (the panel's own code reads the first .pbody, the words) */ cl.setAttribute("role", "group"); cn.className = "fbcn"; cn.hidden = true; cn.setAttribute("aria-hidden", "true");
    var gl = body.querySelector(".u94l[aria-label]"); if (gl) cl.setAttribute("aria-label", gl.getAttribute("aria-label"));
    picks.forEach(function (b) { cl.appendChild(b); });
    cw.appendChild(cl); cw.appendChild(cn); el.insertBefore(cw, foot || null); el.classList.add("fbq");
    var tm = 0; cl.addEventListener("scroll", function () { count(cl); clearTimeout(tm); tm = setTimeout(function () { snapList(cl); }, 160); }, { passive: true });
    var first = g.fbQ !== p.n; g.fbQ = p.n; setL(true, !offersHand(p));
    requestAnimationFrame(function () { layList(el); fitWords(el); });
    if (first && S().render) setTimeout(function () { var h = $("hand"); if (G().fbQ === p.n && h && h.classList.contains("open")) S().render(); }, 0);   // the hand goes to its handle (listNeeded), once per question
  };
  /* More (battle.js's More button calls this first on this layout): the words take the whole panel; a second press puts it back */
  FB.more = function () {
    var el = $("prompt"); if (!el || !on() || tut()) return false; var x = !el.classList.contains("fbx"), p = G().pend, q = el.classList.contains("fbq");
    el.classList.toggle("fbx", x); var pm = el.querySelector(".pmore"); if (pm) { if (!pm.dataset.t) pm.dataset.t = pm.textContent; pm.textContent = x ? WD.less : pm.dataset.t; pm.setAttribute("aria-expanded", x ? "true" : "false"); }
    setL(x || q, x || (q && !offersHand(p)));
    var body = el.querySelector(".pbody"); if (body) { body.style.maxHeight = ""; body.dataset.mh = ""; body.classList.remove("trim"); body.scrollTop = 0; }
    G().pbUser = x; requestAnimationFrame(function () { fitWords(el); var cl = el.querySelector(".fbcl"); if (cl && !x) { cl.scrollTop = 0; layList(el); } });
    return true;
  };
  document.addEventListener("scroll", function (e) { var b = e.target; if (b && b.classList && b.classList.contains("pbody") && !b.classList.contains("fbcl") && on()) requestAnimationFrame(function () { clipLines(b); }); }, true);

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
    if (p && !g.playing && !tut() && ft && rows > 1 && h && h.classList.contains("open") && g.fbTwo !== p.n && !(g.drawerUser && g.drawerUser.n === p.n) && S().render) { g.fbTwo = p.n; S().render(); }
    // K1: the event line's words and the question's window kept whole as the page changes around them
    feedFit(); var pr = $("prompt"); if (pr && !tut()) { fitWords(pr); var cl = pr.querySelector(".fbcl"); if (cl) count(cl); } }
  if (window.SSHooks) { try { SSHooks.on("pending", function () { tick(); setTimeout(tick, 160); setTimeout(tick, 440); }); SSHooks.on("frame", tick); } catch (e) { } }   // X-2: just after page/50_r2_play.js looks at the panel (120 and 400 ms)
  addEventListener("resize", function () { if (!on()) placeFeed(false); });
  setInterval(tick, 500);
})();
