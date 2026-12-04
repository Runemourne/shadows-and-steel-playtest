// Sprint 13, the broad pass, package U2 (ui-frontend, number 92; marks section 10, W1 to W6): the shelves and the table.
// Rows 17 to 27 and 31 to 33 of docs/plans/sprint13/every_screen.md, dressed in the kit of look B (page/88_kit.js and .css). The page
// draws each screen itself (battle.js; the orders during a mission, page/30_ops.js); this file waits for that drawing and puts the kit's
// header, way back, buttons, tabs and tiles on it. Every id, every handler and every rules word is the page's own and stays: elements
// are moved and given classes, never renamed, and no rules text is cut. The styles are page/92_shelves.css.
//   - The Card library: the four rows of filter chips behind FILTERS (the number set shown on it), a lit SHOW n CARDS to close them;
//     the cards a grid of framed tiles (the card's own face shows its name, so the name under it is read aloud only).
//   - The Field Manual: the kit's tabs; HOW TO PLAY a grid of lesson tiles, each opening that lesson's page (every word kept), with
//     ALL LESSONS and a lit NEXT LESSON; the glossary and the ways to win as framed entries.
//   - Saved replays: each one a card with the battle's ground as its picture, its result as a word and a symbol, and Watch lit on the
//     newest.
//   - The table's menu: the kit's entries in two columns, a lit RESUME first; in a replay the way out is lit instead, and a lit plate
//     with the same words (it presses #bQuit) stands by the flag.
//   - The flag (how each side can win): four framed objectives, each with its drawn mark; a side close to one is marked by a shape too.
//   - MORE (the status sheet) and the piles: the kit's header, side tabs and shelves of cards.
//   - The battle log: the kit's header, each round a divider, a strip of round buttons to jump.
//   - The after-action review: three tabs (TURNING POINTS with the chart, BOT RATINGS, THE NUMBERS); every word kept.
//   - Add a note and Game record and notes: the kit's form, Save note lit.
//   - The orders during a mission: the kit's header and the lit Close, the order's look as in the briefing's ORDER tab.
//   - The small questions (tap again to abandon, to delete, to quit): a warning plate with a draining bar (still, with reduced motion).
// window.S92.off = true leaves every screen as the page draws it (the proof counts the words before and after in one browser).
(function () {
  "use strict";
  var DEF = { menu: { resume: "RESUME" }, library: { filters: "FILTERS", show: "SHOW {n} CARDS", show_one: "SHOW 1 CARD" },
    manual: { all_lessons: "ALL LESSONS", next_lesson: "NEXT LESSON", lesson: "LESSON {n}" },
    aar: { tabs: { turning: "TURNING POINTS", ratings: "BOT RATINGS", numbers: "THE NUMBERS" } }, replays: { unfinished: "UNFINISHED", watched: "WATCHED" } };
  function word(path) { var get = function (o) { path.split(".").forEach(function (k) { o = o && typeof o === "object" ? o[k] : undefined; }); return o; };
    var v = get(window.S92_WORDS || {}); return typeof v === "string" ? v : get(DEF) || ""; }
  function debriefWord(k) { var w = window.S90_WORDS && window.S90_WORDS.debrief && window.S90_WORDS.debrief.result; return (w && w[k]) || { win: "VICTORY", lose: "DEFEAT", draw: "DRAW" }[k]; }
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var each = function (list, fn) { Array.prototype.forEach.call(list || [], fn); };
  var S92 = { off: false, libOpen: false, lesson: null };
  var ok = function () { return !S92.off && !!window.K88; };
  var pc = function (n, cls) { return window.K88 ? K88.pc(n, cls) : ""; };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var SVG = function (body) { return '<span class="k88-pc s92-ic" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + body + "</svg></span>"; };
  // the flag's four marks (our own drawings): a house for the Homefront, the route's chevrons, a broken base, a clock
  var MARK = [SVG('<path d="M3 11l9-7 9 7v10H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 21v-6h4v6" fill="none" stroke="currentColor" stroke-width="2"/>'),
    SVG('<path d="M4 6l8 5 8-5M4 12l8 5 8-5" fill="none" stroke="currentColor" stroke-width="2.4"/>'),
    SVG('<path d="M3 20h18M5 20V10l7-5 7 5v10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 9l3 4-2 3 3 4" fill="none" stroke="currentColor" stroke-width="2"/>'),
    SVG('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l4 3" fill="none" stroke="currentColor" stroke-width="2"/>')];
  var WARN = SVG('<path d="M12 3l10 18H2z" fill="currentColor"/><path d="M12 9v6M12 17v2" stroke="#0C1215" stroke-width="2.4"/>');

  // ---- a sheet's head: the page's own Close (the kit's Back plate) and the page's own title, in one sticky band ----
  function head(root, x, h, kind) { if (!root) return null; root.classList.add("s92", "s92-" + kind);
    var hd = root.querySelector(":scope > .s92-head"); if (!hd) { hd = el("header", "s92-head"); root.insertBefore(hd, root.firstChild); }
    if (x) { x.classList.add("k88-back"); x.removeAttribute("style"); if (x.parentNode !== hd) hd.appendChild(x); }
    if (h) { h.classList.add("s92-h"); h.removeAttribute("style"); if (h.parentNode !== hd) hd.appendChild(h); }
    return hd; }
  function undress(root) { if (root) { root.classList.remove("s92"); Array.prototype.slice.call(root.classList).forEach(function (c) { if (/^s92-/.test(c)) root.classList.remove(c); }); } }
  // a kit tab strip on a set of panels, without the arrows (the tabs always fit); returns the strip
  function tabs(host, label, list, start) { if (!window.K88) return null;
    var t = K88.tabs(host, { label: label, tabs: list.map(function (x) { return { id: x.id, label: x.label }; }), panel: function (id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].el; return null; }, start: start });
    t.el.classList.add("s92-tabs"); return t; }

  // ================= row 17: the Card library =================
  function libCount() { var n = 0; each(document.querySelectorAll("#lib [data-lib]"), function (g) { var on = g.querySelector('button[aria-pressed="true"]'); if (on && on.dataset.v !== "all") n++; }); return n; }
  function libLabels() { var f = $("s92Filt"), sh = $("s92Show"), cnt = $("libN"), n = libCount(), cards = cnt ? parseInt(cnt.textContent, 10) || 0 : 0;
    if (f) { f.innerHTML = esc(word("library.filters")) + (n ? ' <b class="s92-badge">' + n + "</b>" : ""); f.setAttribute("aria-expanded", String(S92.libOpen)); }
    if (sh) sh.textContent = cards === 1 ? word("library.show_one") : word("library.show").replace("{n}", cards); }
  function dressLib() { var root = $("lib"); if (!root) return; if (!ok()) return undress(root); var lh = root.querySelector(".lh"); if (!lh) return;
    if (!lh.classList.contains("s92-lh")) { lh.classList.add("s92-lh");
      head(root, $("libX"), lh.querySelector("h3"), "lib"); var hd = root.querySelector(".s92-head"); lh.parentNode.insertBefore(hd, lh); hd.appendChild(lh);
      var rows = lh.querySelectorAll(":scope > .row"), q = rows[0], drawer = el("div", "s92-drawer"); drawer.id = "s92Drawer";
      if (q) { var fb = el("button", "k88-btn s92-filt"); fb.type = "button"; fb.id = "s92Filt"; fb.setAttribute("aria-controls", "s92Drawer"); q.appendChild(fb); }
      for (var i = 1; i < rows.length; i++) drawer.appendChild(rows[i]);
      // on a short screen page/50_library_short.js has already moved the filter rows out under the header: they go in the drawer too
      var s8 = $("s8LibF"); if (s8) { each(Array.prototype.slice.call(s8.querySelectorAll(":scope > .row")), function (r) { drawer.appendChild(r); }); s8.remove(); }
      var sh = el("button", "k88-btn k88-primary s92-show"); sh.type = "button"; sh.id = "s92Show"; var foot = el("div", "s92-dfoot"); foot.appendChild(sh); drawer.appendChild(foot);
      lh.appendChild(drawer); drawer.hidden = !S92.libOpen;
      if (!root.dataset.s92) root.dataset.s92 = "1", root.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return;
        if (b.id === "s92Filt" || b.id === "s92Show") { S92.libOpen = b.id === "s92Filt" ? !S92.libOpen : false; var d = $("s92Drawer"); if (d) d.hidden = !S92.libOpen; libLabels();
          if (b.id === "s92Show") try { $("s92Filt").focus({ preventScroll: true }); } catch (x) { } } }); }
    libLabels(); }

  // ================= row 18: the Field Manual =================
  function showLesson(i) { var fm = $("fm"); if (!fm) return; var secs = fm.querySelectorAll(".s92-lesson"), list = fm.querySelector(".s92-lessons"), foot = fm.querySelector(".s92-fmfoot");
    S92.lesson = i; each(secs, function (s, k) { s.hidden = k !== i; }); if (list) list.hidden = i != null; if (foot) foot.hidden = i != null;
    var sc = fm; try { sc.scrollTop = 0; } catch (x) { }
    if (i != null) { var nx = secs[i] && secs[i].querySelector(".s92-next, .s92-all"); try { if (nx) nx.focus({ preventScroll: true }); } catch (x) { } } }
  function dressFM() { var root = $("fm"); if (!root) return; if (!ok()) return undress(root); var lh = root.querySelector(".lh"); if (!lh || lh.classList.contains("s92-lh")) return; lh.classList.add("s92-lh");
    var hint = lh.querySelector("p.hint"), seg = $("fmTabs");
    head(root, $("fmX"), lh.querySelector("h3"), "fm"); var hd = root.querySelector(".s92-head"); lh.insertBefore(hd, lh.firstChild);
    // the tabs: the page's own three buttons, worn as the kit's tab strip (they keep data-fm, and the page's handler shows each panel)
    if (seg) { seg.classList.remove("row", "seg2"); seg.classList.add("k88-tabs"); seg.setAttribute("role", "tablist"); seg.setAttribute("aria-label", (hd.querySelector("h3") || {}).textContent || "");
      var nav = el("nav", "k88-tabbar s92-tabs"), strip = el("div", "k88-strip"); strip.appendChild(seg); nav.appendChild(strip); lh.appendChild(nav);
      var sync = function () { each(seg.children, function (b) { var on = b.getAttribute("aria-pressed") === "true"; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; }); };
      each(seg.children, function (b) { b.classList.add("k88-tab"); b.setAttribute("role", "tab"); }); sync();
      seg.addEventListener("click", function () { setTimeout(sync, 0); });
      seg.addEventListener("keydown", function (e) { var bs = Array.prototype.slice.call(seg.children), i = bs.indexOf(document.activeElement); if (i < 0) return;
        var j = e.key === "ArrowRight" ? (i + 1) % bs.length : e.key === "ArrowLeft" ? (i + bs.length - 1) % bs.length : e.key === "Home" ? 0 : e.key === "End" ? bs.length - 1 : -1;
        if (j < 0) return; e.preventDefault(); bs[j].click(); bs[j].focus(); }); }
    // HOW TO PLAY: each lesson (an h4 and what follows it) on its own page, opened from a tile
    var how = root.querySelector('.fmb[data-fm="how"]'), h4s = how ? how.querySelectorAll(":scope > h4") : [];
    if (how && h4s.length) { var secs = [];
      each(h4s, function (h) { var s = el("section", "s92-lesson"); h.parentNode.insertBefore(s, h); var n = h; while (n) { var nx = n.nextSibling; s.appendChild(n); n = nx; if (n && n.nodeType === 1 && n.tagName === "H4") break; } s.hidden = true; secs.push(s); });
      var grid = el("div", "s92-lessons"); grid.setAttribute("role", "list");
      secs.forEach(function (s, i) { var h = s.querySelector("h4"), t = el("button", "k88-tile s92-ltile"); t.type = "button"; t.dataset.s92l = i; t.setAttribute("role", "listitem");
        t.innerHTML = '<span class="k88-brk" aria-hidden="true"></span><span class="s92-lnum">' + esc(word("manual.lesson").replace("{n}", i + 1)) + '</span><span class="k88-tn">' + esc(h ? h.textContent : "") + "</span>"; grid.appendChild(t);
        var bar = el("div", "s92-lbar"), all = el("button", "k88-back s92-all", "‹ " + esc(word("manual.all_lessons"))); all.type = "button"; bar.appendChild(all);
        if (i < secs.length - 1) { var nx = el("button", "k88-btn k88-primary s92-next", esc(word("manual.next_lesson")) + " ›"); nx.type = "button"; bar.appendChild(nx); }
        s.insertBefore(bar, s.firstChild); });
      how.insertBefore(grid, how.firstChild);
      if (hint) { var ft = el("div", "s92-fmfoot"); ft.appendChild(hint); how.appendChild(ft); }
      how.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.s92l != null) return showLesson(+b.dataset.s92l); if (b.classList.contains("s92-all")) { var was = S92.lesson; showLesson(null); var tl = how.querySelector('[data-s92l="' + was + '"]'); try { if (tl) tl.focus({ preventScroll: true }); } catch (x) { } return; }
        if (b.classList.contains("s92-next")) return showLesson((S92.lesson || 0) + 1); });
      showLesson(null); }
    else if (hint) { lh.appendChild(hint); } }

  // ================= row 19: saved replays =================
  function terrainPic(t) { t = String(t || "").toUpperCase(); var f = /DESERT/.test(t) ? "terrain/desert.jpg" : /MOUNTAIN/.test(t) ? "terrain/mountain.jpg" : /URBAN|CITY/.test(t) ? "terrain/urban.jpg" : "terrain.jpg";
    try { return new URL(f, document.baseURI).href; } catch (x) { return f; } }
  function replayKind(m) { if (!m.finished) return "unfinished"; if (m.spectate) return "watched"; var nm = m.names || ["You", "The bot"]; return m.winner === nm[0] ? "win" : m.winner === nm[1] ? "lose" : "draw"; }
  function dressReplays() { var l = $("rlist"); if (!l) return; var sec = l.closest("section.reps"); if (!sec) return; if (!ok()) { sec.classList.remove("s92-reps"); return; }
    sec.classList.add("s92-reps"); var hint = sec.querySelector(":scope > p.hint"); if (hint && (hint.compareDocumentPosition(l) & 4)) sec.appendChild(hint);   // the line under the list, not over it
    var G = window.SS && window.SS.G, items = (G && G.replays) || [], first = true;
    each(l.querySelectorAll(":scope > li"), function (li) { if (li.classList.contains("empty") || li.classList.contains("s92-rc")) return; var wb = li.querySelector("[data-watch]"); if (!wb) return;
      var it = items[+wb.dataset.watch] || {}, m = it.meta || {}, k = replayKind(m), main = li.querySelector(".rp-main"), act = li.querySelector(".rp-act");
      li.classList.add("s92-rc", "s92-" + k); li.style.setProperty("--s92-pic", 'url("' + terrainPic(m.terrain) + '")');
      var badge = el("p", "s92-rbadge", (k === "win" ? pc("win") : k === "lose" ? pc("lose") : "") + "<span>" + esc(k === "unfinished" ? word("replays.unfinished") : k === "watched" ? word("replays.watched") : debriefWord(k)) + "</span>");
      var pic = el("div", "s92-rpic"); pic.setAttribute("aria-hidden", "true"); li.insertBefore(pic, li.firstChild); if (main) main.insertBefore(badge, main.firstChild);
      if (act) each(act.querySelectorAll("button"), function (b) { b.classList.add("k88-btn"); b.classList.remove("ghost"); if (b.dataset.watch != null && first) b.classList.add("k88-primary"); });
      first = false; }); }

  // ================= row 20 and row 33: the table's menu, and a replay's way out =================
  function dressMenu() { var mn = $("menu"); if (!mn) return; var r = $("s92Resume");
    if (!ok()) { mn.classList.remove("s92m"); if (r) r.remove(); var rx = $("s92RepX"); if (rx) rx.remove();
      each(mn.querySelectorAll(".k88-entry, .k88-shd, .s92-quit"), function (b) { b.classList.remove("k88-entry", "k88-lit", "k88-shd", "s92-quit"); }); return; }
    mn.classList.add("s92m");
    if (!r) { r = el("button", "ghost s92-resume", "‹ " + esc(word("menu.resume"))); r.type = "button"; r.id = "s92Resume"; mn.appendChild(r); r.onclick = function () { mn.hidden = true; try { $("bMenu").focus({ preventScroll: true }); } catch (x) { } }; }
    each(mn.querySelectorAll(":scope > button"), function (b) { window.K88 && K88.entry(b, b === r); });
    each(mn.querySelectorAll(":scope > p.mh"), function (p) { p.classList.add("k88-shd"); });
    var q = $("bQuit"); if (q) q.classList.add("s92-quit");
    repX(); }
  function repX() { var tl = $("tools"), q = $("bQuit"); if (!tl || !q || !ok()) return; var x = $("s92RepX");
    if (!x) { x = el("button", "k88-btn k88-primary s92-repx"); x.type = "button"; x.id = "s92RepX"; x.onclick = function () { var b = $("bQuit"); if (b) b.click(); }; tl.insertBefore(x, tl.firstChild); }
    if (x.textContent !== q.textContent) x.textContent = q.textContent; }

  // ================= row 21: how each side can win (the flag) =================
  function dressWin() { var w = $("wint"); if (!w) return; if (!ok()) return undress(w); if (w.querySelector(".s92-wr")) return;
    w.classList.add("s92", "s92-wint"); var h = w.querySelector(":scope > h4"), sm = w.querySelector(":scope > small");
    if (h) { var hd = el("div", "s92-whead"); w.insertBefore(hd, h); hd.appendChild(h); var x = el("button", "k88-back s92-wx", "Close"); x.type = "button"; x.setAttribute("aria-label", "Close: " + h.textContent); hd.insertBefore(x, h); }
    if (sm) sm.classList.add("s92-wsub");
    each(w.querySelectorAll(":scope > .wr"), function (r, i) { r.classList.add("s92-wr"); r.insertAdjacentHTML("afterbegin", MARK[i % 4]); if (r.classList.contains("hot")) r.insertAdjacentHTML("beforeend", '<span class="s92-hot">' + WARN + "</span>"); }); }

  // ================= rows 22 and 23: MORE (the status sheet) and the piles =================
  function dressPiles() { var p = $("piles"); if (!p) return; if (!ok()) return undress(p); var pb = p.querySelector(".pb"); if (!pb || pb.classList.contains("s92-pb")) return; pb.classList.add("s92-pb");
    var sh = pb.querySelector(".shead"), h = pb.querySelector(":scope > h3"); head(p, $("pilesX"), h, pb.querySelector(".psw") ? "pile" : "stat"); var hd = p.querySelector(".s92-head"); pb.insertBefore(hd, pb.firstChild); if (sh && !sh.children.length) sh.remove();
    var psw = pb.querySelector(".psw"); if (psw) { psw.classList.add("k88-tabs"); var nav = el("nav", "k88-tabbar s92-tabs"), strip = el("div", "k88-strip"); psw.parentNode.insertBefore(nav, psw); strip.appendChild(psw); nav.appendChild(strip);
      each(psw.children, function (b) { b.classList.add("k88-tab"); }); }
    // each pile (its heading and what follows, to the next heading) on its own shelf
    each(pb.querySelectorAll(":scope > h4"), function (h4) { var s = el("section", "s92-shelf k88-panel"); pb.insertBefore(s, h4); var n = h4; while (n) { var nx = n.nextSibling; s.appendChild(n); n = nx; if (n && n.nodeType === 1 && n.tagName === "H4") break; } });
    each(pb.querySelectorAll(".stat.full"), function (s) { s.classList.add("k88-panel"); }); }

  // ================= rows 24 to 26: the battle log, the after-action review, Add a note, and Game record and notes (all in #log) =================
  function dressLog() { var lg = $("log"); if (!lg) return; if (!ok()) return undress(lg); if (lg.querySelector(":scope > .s92-head")) return; var x = $("logX"), h = lg.querySelector(":scope > h3"); if (!x || !h) return;
    var kind = $("aarC") ? "aar" : $("nText") ? "note" : lg.querySelector("textarea[readonly]") ? "rec" : /Battle log/i.test(h.textContent) ? "blog" : "plain";
    var wasBottom = lg.scrollTop > 0 && lg.scrollTop + lg.clientHeight >= lg.scrollHeight - 4;
    undress(lg); var hd = head(lg, x, h, kind); var body = el("div", "s92-body"); while (hd.nextSibling) body.appendChild(hd.nextSibling); lg.appendChild(body);
    if (kind === "blog") { var rs = body.querySelectorAll(":scope > div.r"), jump = el("nav", "s92-jump"); jump.setAttribute("aria-label", h.textContent);
      each(rs, function (r, i) { r.classList.add("s92-round"); r.id = "s92r" + i; var m = /Round (\d+)/.exec(r.textContent); if (!m) return; var b = el("button", "s92-rj", "R" + m[1]); b.type = "button"; b.setAttribute("aria-label", r.textContent.replace(/-/g, "").trim()); b.dataset.to = r.id; jump.appendChild(b); });
      if (jump.children.length > 1) { hd.appendChild(jump); jump.addEventListener("click", function (e) { var b = e.target.closest("button[data-to]"), t = b && $(b.dataset.to); if (!t) return; lg.scrollTop = Math.max(0, t.offsetTop - hd.offsetHeight - 6); }); }
      lg.scrollTop = lg.scrollHeight; }
    else if (kind === "aar") aarTabs(body, h);
    else if (kind === "note") { var form = body.querySelector(".form"), btns = body.querySelector(".btns"), hint = body.querySelector(":scope > p"), sv = $("nSave"), ta = $("nText");
      if (sv) sv.classList.add("k88-btn", "k88-primary"); if (form) form.removeAttribute("style"); if (ta) ta.removeAttribute("style");
      if (btns) { btns.removeAttribute("style"); if (hint) { hint.removeAttribute("style"); hint.classList.add("s92-hint"); btns.parentNode.insertBefore(hint, btns.nextSibling); } }
      var nh = body.querySelectorAll(":scope > h3"), pre = body.querySelector(":scope > pre"); if (nh.length && pre) { var box = el("section", "s92-notes k88-panel"); body.insertBefore(box, nh[0]); nh[0].removeAttribute("style"); box.appendChild(nh[0]); pre.removeAttribute("style"); box.appendChild(pre); } }
    else if (kind === "rec") { var t2 = body.querySelector("textarea"); if (t2) t2.classList.add("s92-rec"); }
    else if (wasBottom) lg.scrollTop = lg.scrollHeight; }
  function aarTabs(body, h) { var secs = [], cur = null;
    each(Array.prototype.slice.call(body.children), function (c) { if (c.tagName === "P" && c.firstElementChild && c.firstElementChild.tagName === "B" && c.firstChild === c.firstElementChild) { cur = el("section", "s92-aar"); secs.push(cur); body.insertBefore(cur, c); }
      if (cur && c !== cur) cur.appendChild(c); else if (!cur) c.classList.add("s92-aartop"); });
    each(body.querySelectorAll("table"), function (t) { if (!t.parentNode.classList.contains("s92-tw")) { var w = el("div", "s92-tw"); t.parentNode.insertBefore(w, t); w.appendChild(t); } });
    if (secs.length < 4) return;
    var p1 = el("div", "s92-tp"), p2 = el("div", "s92-tp"), p3 = el("div", "s92-tp"); body.insertBefore(p1, secs[0]); p1.appendChild(secs[0]); p1.appendChild(secs[1]); p2.appendChild(secs[2]); p3.appendChild(secs[3]); body.appendChild(p2); body.appendChild(p3);
    var host = el("div", "s92-tabhost"); body.insertBefore(host, p1);
    tabs(host, h.textContent, [{ id: "turning", label: word("aar.tabs.turning"), el: p1 }, { id: "ratings", label: word("aar.tabs.ratings"), el: p2 }, { id: "numbers", label: word("aar.tabs.numbers"), el: p3 }], "turning"); }

  // ================= row 32: the orders during a mission (page/30_ops.js draws them in #s7ops) =================
  function dressOrders() { var o = $("s7ops"); if (!o) return; var inGame = !o.hidden && o.querySelector('.s7foot [data-s7="close"]') && o.querySelector(".s7oh") && !o.querySelector(".s89");
    o.classList.toggle("s92-ord", !!(inGame && ok())); if (!inGame || !ok()) return; var c = o.querySelector('.s7foot [data-s7="close"]'); if (c) { c.classList.add("k88-btn", "k88-primary"); c.classList.remove("big"); } }

  // ================= watching each screen: the page redraws them; each is dressed after it is drawn =================
  var busy = false;
  function run() { if (busy) return; busy = true; try { dressLib(); dressFM(); dressReplays(); dressWin(); dressPiles(); dressLog(); dressOrders(); if ($("menu") && !$("menu").hidden) dressMenu(); else if (ok()) repX(); } catch (e) { if (window.console) console.warn("S92", e); } busy = false; }
  function watch() { if (!window.MutationObserver) return; var mo = new MutationObserver(function () { mo.disconnect(); run(); start(); });
    var start = function () { ["lib", "fm", "wint", "piles", "log", "cover", "s7ops", "menu", "tools"].forEach(function (id) { var e = $(id); if (e) mo.observe(e, { childList: true, subtree: true, attributes: id === "menu" || id === "s7ops", attributeFilter: id === "menu" || id === "s7ops" ? ["hidden"] : undefined }); }); };
    start(); run();
    // the replay's way out follows #bQuit's words (they change when a replay starts and ends)
    setInterval(function () { if (ok()) repX(); }, 1000); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  // the flag's own Close: the page closes the panel on any press inside it, so it needs no handler of its own
  S92.run = run; S92.dressMenu = dressMenu; S92.word = word; S92.showLesson = showLesson;
  window.S92 = S92;
})();
