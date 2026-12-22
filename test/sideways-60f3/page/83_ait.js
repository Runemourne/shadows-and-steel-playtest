// Sprint 11, the AIT Tutorial on the page (ui-frontend, number 83; marks section 3, C1 to C6). Staged only with a trial's cards and
// decks; a release, which gathers add-ons up to 82, leaves this file out.
//   - The way in (C1): the Training screen offers AIT, "Advanced Individual Training", under Basic Training. Its screen shows the
//     opening pages the first time, then the eight drills in order (title, one idea, a done mark). Nothing is locked.
//   - A drill (C2) is started as Basic Training is, from the Training screen's own Start button; the start request becomes
//     {"ait": id, "ait_book": campaign/ait.json} (session/83_ait.py). The coach, its pages, "Not that one yet." and the moves played for
//     the player are Basic Training's own (battle.js). When the drill's standard is met once its script has run out (state().coach.ait, and the
//     question shown is the free one), or its
//     game ends, the coach panel shows the drill's end pages and three ways on: the next drill, this drill again, the AIT list
//     (patches_83_ait.py draws it in the panel). A drill whose standard was met is remembered as done in this browser.
//   - The way out (C3): the closing page's button opens OPERATION DESERT ROAD, MISSION 1 on its briefing with Easy chosen, by the
//     operation screens' own functions (page/30_ops.js, page/80_ops.js).
// Every word of the AIT comes from campaign/ait.json, the operation's from its own file; the few this file adds are in W below.
(function () {
  "use strict";
  var W = {
    name: "AIT", full: "Advanced Individual Training",
    open: "Open AIT", back: "‹ Training", next: "Next", list: "‹ AIT list", done: "Done",
    nextDrill: "Next drill", again: "Play it again", listBtn: "AIT list", finish: "Finish AIT", over: "The drill is over",
    count: "{n} of {N} drills done",   // J3: on the Training screen, in this browser
    send: "✉ Provide Feedback",        // K1: the page's own button (battle.js), on a drill's end screen on the website
    menuLine: "Basic Training and AIT."   // F4: TRAINING's line on the Main Menu once Basic Training is won
  };
  var KEY = "ss.s83ait.done", SEEN = "ss.s83ait.opened", MEM = { done: [], seen: false };
  var BOOK = null, PENDING = null, CUR = null, MET = false, ENDED = false, AFTER = null, ASK = 0, STARTING = false;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function G() { return window.SS && window.SS.G; }
  function drills() { return (BOOK && BOOK.drills) || []; }
  function byId(id) { return drills().filter(function (d) { return d.id === id; })[0] || null; }
  function after(id) { var ds = drills(), i = ds.indexOf(byId(id)); return i >= 0 && i + 1 < ds.length ? ds[i + 1] : null; }
  // the AIT plays the playtest cards: offered only when the page carries a trial build (stage.py --cards --decks) and ait.json loaded
  function trial() { var g = G(), b = ((g && g.builds) || [])[0]; return !!(b && b.trial); }
  function here() { return !!(BOOK && drills().length && trial() && window.S7OPS && window.S7OPS.show); }

  // ---- what this browser remembers (wrapped: a refused storage keeps it for this open page only) ----
  function doneList() { try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); if (Array.isArray(v)) return v; } catch (e) { } return MEM.done; }
  function markDone(id) { var l = doneList().slice(); if (l.indexOf(id) < 0) l.push(id); MEM.done = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { } }
  function isDone(id) { return doneList().indexOf(id) >= 0; }
  function seen() { try { if (localStorage.getItem(SEEN)) return true; } catch (e) { } return MEM.seen; }
  function setSeen() { MEM.seen = true; try { localStorage.setItem(SEEN, "1"); } catch (e) { } }

  // ---- the screens: drawn in the operation screens' overlay (#s7ops), with its look and its Escape ----
  // foot: buttons pinned under the scrolling text (the operation screens' own .s7foot), so they show without a scroll (H3)
  function show(h, label, focus, foot) { window.S7OPS.show('<div class="s7scroll"><div class="s7in s83">' + h + "</div></div>" + (foot ? '<div class="s7foot s83">' + foot + "</div>" : ""), label, focus); }
  function hide() { var el = $("s7ops"); if (el) { el.hidden = true; el.innerHTML = ""; } }
  function head(back) { return '<button class="ghost s7back" data-s83="' + back + '">' + esc(back === "list" ? W.list : W.back) + "</button>" +
    '<h2 class="s7t" id="s7h">' + esc(W.name) + '</h2><p class="s7tag">' + esc(W.full) + "</p>"; }
  function paras(a) { return (a || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); }
  function showOpening() { setSeen();
    show(head("train") + '<div class="s83open">' + paras(BOOK.opening) + "</div>", W.name + ", " + W.full, "[data-s83=list]", '<button class="big" data-s83="list">' + esc(W.next) + "</button>"); }
  function showList() { if (window.X99Training && window.X99Training.showAit()) return; var ds = drills();   // patches_99_x_training.py (T-1)
    var h = head("train") + '<ol class="s7ms s83ms" aria-labelledby="s7h">' + ds.map(function (d, i) { var dn = isDone(d.id);
      return '<li><button class="s7m' + (dn ? " done" : i === firstOpen() ? " ready" : "") + '" data-s83="drill" data-d="' + esc(d.id) + '"><span class="s7n" aria-hidden="true">' + (i + 1) + '</span><span class="s7mb"><b>' + esc(d.title) + "</b><span>" + esc(d.idea) + "</span>" +
        (dn ? '<span class="s7st s83done"><i aria-hidden="true">✓</i> ' + esc(W.done) + "</span>" : "") + '</span><i class="s7go" aria-hidden="true">→</i></button></li>'; }).join("") + "</ol>";
    show(h + closingBlock(), W.name + ", " + W.full, ".s7m.ready, .s7m"); }
  function firstOpen() { var ds = drills(); for (var i = 0; i < ds.length; i++) if (!isDone(ds[i].id)) return i; return -1; }
  function showClosing() { show(head("list") + closingBlock(true), W.name + ", " + W.full, "#zzwSkC, [data-s83=campaign]"); }
  // the closing page and its button: OPERATION DESERT ROAD, MISSION 1: THE BERM, in the operation file's own words
  function berm() { var O = window.S7OPS, ops = (O && O.ops && O.ops()) || [];
    var op = ops.filter(function (o) { return o.file === "desert_road.json"; })[0] || ops.filter(function (o) { return /DESERT ROAD/.test(o.name || ""); })[0];
    var m = op && (op.missions || [])[0]; if (!m) return null;
    var c = op.copy || {}, lab = (c.labels && c.labels.mission) || "MISSION";
    return { op: op, m: m, words: (c.list_heading || op.name) + ", " + lab + " " + m.number + ": " + m.title }; }
  function closingBlock(big) { var zzc = window.ZZWays && window.ZZWays.closing ? window.ZZWays.closing(big) : null;   /* patches_99_zz_ways.py (W-9) */
    if (zzc) return '<div class="s83close">' + paras(BOOK.closing) + zzc + "</div>";
    var b = berm();
    return '<div class="s83close">' + paras(BOOK.closing) + (b ? '<div class="s83foot"><button class="' + (big ? "big" : "ghost") + ' s83berm" data-s83="campaign">' + esc(b.words) + ' <i aria-hidden="true">→</i></button></div>' : "") + "</div>"; }
  function openBerm() { var b = berm(), O = window.S7OPS; if (!b || !O) return;
    O.use(b.op); O.showOperation();
    var go = document.querySelector('#s7ops [data-s7="order"][data-m="' + b.m.id + '"]'); if (!go) return; go.click();
    var easy = document.querySelector('#s7ops [data-s80lv="easy"]'); if (easy) easy.click(); }

  // ---- the Training screen: two courses, each its own block with its own buttons under its own words (marks section 9, J1 to J4;
  //      the lead's refinements of 30 Nov). Basic Training first: its words, its lessons, START BASIC TRAINING, then Read the Field
  //      Manual as the smaller button (both moved here from the screen's pinned row, battle.js trainBody). Then AIT: its line, how many
  //      drills are done in this browser, OPEN AIT. Then the way on to the campaign, in the closing page's own words and with its button.
  //      One gold button: Basic Training's until it is won in this browser (ss.trained), then the AIT's. The gold button's row is pinned
  //      to the foot of the screen while its block is on screen (so it shows without a scroll at 430 x 405), and a browser that has won
  //      Basic Training opens TRAINING at the AIT's block. ----
  function trainedHere() { try { return !!localStorage.getItem("ss.trained"); } catch (e) { return false; } }
  function doneCount() { var ds = drills(); return W.count.replace("{n}", ds.filter(function (d) { return isDone(d.id); }).length).replace("{N}", ds.length); }
  function nextWords() { var c = String((BOOK.closing || [])[0] || ""), i = c.indexOf("Next:"); return i >= 0 ? c.slice(i) : ""; }   // J4: the closing page's own sentence on
  function entry() { var sec = document.querySelector("#suBody section.step.train"); if (!sec) return;
    var old = $("s83In"); if (!here()) { if (old) old.remove(); var ob = $("s83Open"), nx0 = $("s84Next"); if (ob) ob.remove(); if (nx0) nx0.remove(); return; }
    var gold = !trainedHere(), fresh = !sec.querySelector(".s84go");
    var pg = $("pgo"), fm = $("tFM"), row = sec.querySelector(".s84go");
    if (!row && pg && fm) { var go = pg.closest(".go"); row = document.createElement("div"); row.className = "s84go"; row.appendChild(pg); var fp = document.createElement("p"); fp.appendChild(fm); row.appendChild(fp); sec.appendChild(row);
      if (go && !go.querySelector("button")) go.remove(); }
    if (pg) { var pc = gold ? "big" : "ghost s84main"; if (pg.className !== pc) pg.className = pc; }
    if (fm && fm.className !== "ghost s84small") fm.className = "ghost s84small";
    if (row) row.classList.toggle("s84gold", gold);
    if (!old) { sec.insertAdjacentHTML("afterend", '<section class="step s83in" id="s83In" aria-labelledby="s83InH"><h2 id="s83InH"><i aria-hidden="true">★</i>' + esc(W.name) + ' <small>' + esc(W.full) + "</small></h2>" +
      '<p class="lead2">' + esc((BOOK.opening || [])[0] || "") + '</p><p class="s84n" id="s84Count"></p><div class="s84go s84ait"><button id="s83Open" data-s83="open" aria-describedby="s83InH s84Count"></button></div></section>'); old = $("s83In"); }
    var cnt = $("s84Count"), ct = doneCount(); if (cnt && cnt.textContent !== ct) cnt.textContent = ct;
    var ab = $("s83Open"), ac = gold ? "ghost s84main" : "big"; if (ab && ab.className !== ac) ab.className = ac;
    if (ab && !ab.firstChild) ab.innerHTML = esc(W.open) + ' <i aria-hidden="true">→</i>';
    var arow = old.querySelector(".s84ait"); if (arow) arow.classList.toggle("s84gold", !gold);
    var b = berm(), nw = nextWords();
    if (b && !$("s84Next")) old.insertAdjacentHTML("afterend", '<section class="step s84next" id="s84Next" aria-label="' + esc(b.words) + '">' + (nw ? '<p class="lead2">' + esc(nw) + "</p>" : "") +
      '<div class="s84go"><button class="ghost s84main" data-s83="campaign">' + esc(b.words) + ' <i aria-hidden="true">→</i></button></div></section>');
    if (fresh && !gold) setTimeout(function () { var cv = $("cover"), a = $("s83In"); if (!cv || !a || !a.isConnected) return;   // J3: a browser past Basic Training opens at the AIT
      var r = a.getBoundingClientRect(), cr = cv.getBoundingClientRect(); if (r.bottom > cr.bottom - 4) cv.scrollTop += Math.min(r.top - cr.top - 8, r.bottom - cr.bottom + 16); }, 0);
    leftDrill(); }
  // H4: a drill left any way but its end screen's buttons (Abandon game in the ☰ menu) comes back to the AIT list
  function leftDrill() { var cv = $("cover"); if (!CUR || STARTING || AFTER || PENDING || !cv || cv.style.display === "none") return;
    CUR = null; MET = false; ENDED = false; setTimeout(function () { if ($("s83In")) showList(); }, 0); }

  // ---- the Main Menu (the page check's finding B2): until Basic Training has been won in this browser (ss.trained, battle.js), the
  //      gold button is TRAINING, as the welcome note says and as the page did before the operation's entry took the gold place
  //      (page/30_ops.js). Then, as now: the operation's entry is gold. Only the order and the two buttons' look change; no word. ----
  // F4 (v0.23.1): for a browser that has won Basic Training, TRAINING's line on the Main Menu names the AIT (battle.js says "Basic
  // Training, and more lessons as they come.")
  function menuLine() { var l = $("md_train"); if (!l || !here() || !trainedHere() || l.textContent === W.menuLine) return; l.textContent = W.menuLine; }
  // Sprint 13 (page/87_menu.js): the big button is the last way to play started; gold gives way, and TRAINING's line is 87's while
  // TRAINING is the big button
  function gold() { var nav = document.querySelector("#suBody nav.mm:not(.lib)"); if (!nav || !here()) return;
    if (window.S87Menu) { if (!nav.querySelector(':scope > .mprim[data-go="train"]')) menuLine(); return; }
    menuLine();
    var trained = false; try { trained = !!localStorage.getItem("ss.trained"); } catch (e) { trained = true; }   // storage refused: as now
    var op = $("s7Op"), tr = nav.querySelector(".mlist [data-go=train]"), list = nav.querySelector(".mlist"); if (trained || !op || !tr || !list || !op.classList.contains("mprim")) return;
    var opL = $("md_s7op"), trL = $("md_train");
    tr.className = "big mprim"; var ti = tr.querySelector("i"); if (ti) ti.textContent = "↗"; nav.insertBefore(tr, nav.firstChild); if (trL) { trL.className = "mline"; tr.after(trL); }
    op.className = "ghost mi"; var oi = op.querySelector("i"); if (oi) oi.textContent = "→"; list.insertBefore(op, list.firstChild); if (opL) { opL.className = "sr"; op.after(opL); }
    try { dispatchEvent(new Event("resize")); } catch (x) { } }

  // ---- a drill's start: the Training screen's own Start button, with the drill on the request ----
  function startDrill(id) { var S = window.SS && window.SS.set, host = $("suBody"); if (!S || !host || !byId(id)) return;
    hide(); S.mode = "train"; window.SSScreens.open("training");   // Sprint 18 M3: TRAINING by its name (page/40_screens.js), no hidden press
    var go = $("pgo"); if (!go || go.disabled) return;
    PENDING = id; window.SSStart.start(Object.assign(window.SSStart.fromSet(), { kind: "drill", drill: id, from: "ait" }), go); }   // Sprint 18 M2: the start-up service, no press of #pgo
  // Sprint 18 M2: the drill's part of the start-up record's request (page/40_start.js), in place of rewriting it in the start hook
  (window.SSStartParts = window.SSStartParts || []).push(function (rec, r) { if (rec.kind !== "drill" || !rec.drill) return; delete r.tutorial; r.ait = rec.drill; r.ait_book = BOOK; });
  function startHook(d) { var r = d.request || {}, rec = window.SSStart && window.SSStart.current(); MET = false; ENDED = false; ASK++;
    if (PENDING && rec && rec.kind === "drill" && r.ait === PENDING) { CUR = PENDING; STARTING = true; } else CUR = null;
    PENDING = null; }
  function inDrill() { var g = G(); return !!(CUR && g && g.info && g.info.mode === "AIT" && !g.replay); }

  // ---- the end: the drill's standard met after its last step (the session's own test), or its game over ----
  function check() { if (!inDrill() || ENDED || !window.SS.api) return; var n = ++ASK, g = G();
    window.SS.api("/play/state", { since: 1e15 }).then(function (d) { if (n !== ASK || !inDrill()) return;
      var gm = d && d.game, co = gm && gm.coach, a = co && co.ait, pc = gm && gm.pending && gm.pending.coach;
      if (a && a.standard_met && ((pc && pc.free) || gm.over)) { MET = true; markDone(CUR); }   // the free question after the script's last step
      if (MET || gm && gm.over || g.over) { ENDED = true; window.SS.render(); showEnd(); } }, function () { }); }
  // the end screen, whole on the screen at any size (part two: in the coach panel at 430 x 405 the open hand left room for the buttons
  // only, the end's title and pages under "More"); the coach panel under it says the same (patches_83_ait.py)
  function showEnd() { var g = G(), d = byId(CUR); if (!d || !window.S7OPS) return;
    var t = (g.info && g.info.tutorial) || {}, e = t.end || {}, x = MET ? (e.win || e.done || {}) : null, nx = after(CUR);
    var first = MET ? (nx ? ["next", W.nextDrill] : ["finish", W.finish]) : ["again", W.again], rest = (MET ? [["again", W.again]] : nx ? [["next", W.nextDrill]] : []).concat([["tolist", W.listBtn]]);
    if (window.ZZWays && window.ZZWays.drillEnd) { var zzw = window.ZZWays.drillEnd(first, rest, MET, !!nx); first = zzw[0]; rest = zzw[1]; }   /* patches_99_zz_ways.py (W-2) */
    show('<div class="s83end"><p class="s7tag s83k">' + esc(W.name + " · " + (((g.info || {}).ait || {}).title || d.title)) + '</p><h2 class="s7t" id="s7h">' + esc(x ? x.title : W.over) + "</h2>" +
      ((x && x.pages) || []).map(function (p) { return "<p>" + esc(typeof p === "object" ? p.t : p) + "</p>"; }).join("") +
      '<div class="s83foot s83ways"><button class="big" data-s83="' + first[0] + '">' + esc(first[1]) + "</button>" + rest.map(function (r) { return '<button class="ghost" data-s83="' + r[0] + '">' + esc(r[1]) + "</button>"; }).join("") +
      (site() ? '<button class="ghost" data-s83="send">' + esc(W.send) + "</button>" : "") + "</div></div>",
      (x ? x.title : W.over), "[data-s83=" + first[0] + "]"); }
  // K1: on the website (site.js) a finished drill offers the page's own "Provide Feedback": its panel lists the drill's notes (the game is
  // still on the table) and its Close returns to this end screen, which stays under it
  function site() { return !!(window.SS && window.SS.site && window.SS.showSend); }
  function ended() { return inDrill() && ENDED; }
  function endBox() { var g = G(), d = byId(CUR); if (!d) return "";
    var t = (g.info && g.info.tutorial) || {}, e = t.end || {}, x = MET ? (e.win || e.done || {}) : null, nx = after(CUR), last = !nx;
    var first = MET ? (last ? '<button class="cgo" data-s83="finish">' + esc(W.finish) + "</button>" : '<button class="cgo" data-s83="next">' + esc(W.nextDrill) + "</button>") : '<button class="cgo" data-s83="again">' + esc(W.again) + "</button>";
    var rest = (MET ? '<button class="ghost" data-s83="again">' + esc(W.again) + "</button>" : nx ? '<button class="ghost" data-s83="next">' + esc(W.nextDrill) + "</button>" : "") + '<button class="ghost" data-s83="tolist">' + esc(W.listBtn) + "</button>";   // K1's Provide Feedback is on the end screen over this panel (showEnd): a fourth button here ran off a phone's compact foot row
    return '<div class="coach end s83end"><p class="ck">' + esc(W.name + " · " + (((g.info || {}).ait || {}).title || d.title)) + '</p><p class="ct">' + esc(x ? x.title : W.over) + "</p>" +
      ((x && x.pages) || []).map(function (p) { return '<p class="cx">' + esc(typeof p === "object" ? p.t : p) + "</p>"; }).join("") + '<div class="btns">' + first + rest + "</div></div>"; }

  // ---- leaving the drill: the page's own Exit to the Main Menu, then the next screen ----
  function leave(then) { var S = window.SS && window.SS.set, pr = $("prompt"); if (!pr) return; if (S) S.screen = "menu"; AFTER = then; hide();
    var b = document.createElement("button"); b.id = "pNew"; b.hidden = true; pr.appendChild(b); b.click(); if (b.parentNode) b.remove(); }
  function menuHook() { var was = CUR && !STARTING; CUR = null; MET = false; ENDED = false;
    if (!AFTER) { if (was) setTimeout(function () { toTraining(); showList(); }, 0); return; }   // H4: a drill abandoned lands on the AIT list
    var f = AFTER; AFTER = null; setTimeout(f, 0); }

  // ---- H1 (part three): in a drill at phone size, the step's instruction whole on the screen without a press. The coach panel there is
  //      a window a few lines high (Basic Training's sizing, left as it is), so the instruction also shows in a box of its own over the
  //      status rows under the round line, while the step waits for its first press; it goes when the player selects a card, opens a
  //      reader, the preview or a menu, or the coach's pages are being read (they stay one press away: "Read the note again"). ----
  var DLG = ["zoom", "preview", "menu", "stepsP", "piles", "log", "settings", "fm", "lib", "wint", "debrief"];
  function shown(id) { var e = $(id); if (!e || e.hidden) return false; var cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && e.getBoundingClientRect().height > 0; }
  function strip() { var g = G(), el = $("s83do"), root = document.documentElement, drill = inDrill() && !ENDED;
    root.classList.toggle("s83drill", !!drill);
    var cv = $("cover"); if (cv && cv.style.display === "none") STARTING = false;
    var p = g && g.pend, co = p && p.coach, ph = root.classList.contains("ph"), on = !!(drill && ph && co && !co.free && co.do && !g.playing && !g.queue.length && !g.busy && !g.moment && !g.over &&
      (g.cpage[p.n] || 0) >= (co.pages || []).length && g.sel == null && !g.selT && !DLG.some(shown) && !(($("s7ops") || {}).hidden === false));
    if (!on) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement("div"); el.id = "s83do"; el.className = "s83do"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    var t = String(co.do); if (el.textContent !== t) el.textContent = t;
    var ph1 = $("phase"), top = ph1 ? Math.round(ph1.getBoundingClientRect().bottom) + 2 : 44, right = 8;
    var more = Array.prototype.filter.call(document.querySelectorAll("#top button"), function (b) { return /^MORE$/i.test(b.textContent.trim()) && b.offsetParent; })[0];
    if (more) { var mr = more.getBoundingClientRect(); right = Math.max(8, Math.round(innerWidth - mr.left) + 6); }
    el.style.top = top + "px"; el.style.right = right + "px"; el.hidden = false; }
  setInterval(strip, 150);

  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("button[data-s83]"); if (!b || !BOOK) return;
    e.stopPropagation(); var a = b.dataset.s83;
    if (a === "open") return (window.X99Training && window.X99Training.showAit()) ? undefined : seen() ? showList() : showOpening();   // patches_99_x_training.py (T-6)
    if (a === "train") { hide(); var s = $("s83In"), ob = s && s.querySelector("[data-s83=open]"); try { if (ob) ob.focus({ preventScroll: true }); } catch (x) { } return; }
    if (a === "list") return showList();
    if (a === "drill") return startDrill(b.dataset.d);
    if (a === "campaign") return openBerm();
    if (a === "send") { if (site()) window.SS.showSend(); return; }
    var id = CUR, nx = after(id);
    if (a === "zzwSkirmish" && window.ZZWays) return leave(window.ZZWays.toSkirmish);   /* patches_99_zz_ways.py (W-2) */
    if (a === "again") return leave(function () { startDrill(id); });
    if (a === "next" && nx) return leave(function () { startDrill(nx.id); });
    if (a === "finish") return leave(function () { toTraining(); showClosing(); });
    if (a === "tolist") return leave(function () { toTraining(); showList(); }); }, true);
  // under the AIT screens lies the Training screen, as when they were opened from it (its Back goes on up to the Main Menu)
  function toTraining() { var host = $("suBody"), S = window.SS && window.SS.set; if (!host) return; if (S) S.mode = "train";
    window.SSScreens.open("training"); }   // Sprint 18 M3: by its name (page/40_screens.js), no hidden press

  // F3 (v0.23.1): the end's own title once the drill's standard was met ("Drill complete"), for Provide Feedback's line
  function endTitle() { var g = G(), t = (g && g.info && g.info.tutorial) || {}, e = t.end || {}, x = MET ? (e.win || e.done || {}) : null; return (x && x.title) || ""; }
  window.S83Ait = { ended: ended, endBox: endBox, inDrill: inDrill, words: W, endTitle: endTitle, book: function () { return BOOK; }, done: doneList, current: function () { return CUR; }, met: function () { return MET; }, berm: berm };
  if (window.SSHooks) { SSHooks.on("start", startHook); SSHooks.on("pending", check); SSHooks.on("over", check); SSHooks.on("menu", menuHook); }
  fetch("campaign/ait.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { BOOK = j; entry(); gold(); }, function () { BOOK = null; });
  try { new MutationObserver(function () { entry(); gold(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
})();
