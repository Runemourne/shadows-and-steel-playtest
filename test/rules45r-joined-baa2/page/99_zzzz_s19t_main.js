/* Sprint 19, package MB1 (ui-frontend, number 99_zzzz_s19t): the new Main Menu, on the shared kit (99_zzzz_s19t_kit.js). It acts only while
   KM.on() (?newmenus=1 and a wide window); else today's menu is drawn untouched.
   docs/plans/sprint19/briefs/Brief_S19_MB1_The_Menus_Shared_Kit_And_Main_Menu_v0.1.md; the lead's words: drafts entries AS, AV, BU, BV, CF.

   How: the page draws its own menu, every older add-on dresses it, and this file then puts the new one in its place in #suBody, so the next
   screen clears it as it always did. Turned upright, the page draws its own again. The ids and data names the page's own presses use stay:
   nBell, suFM, suSend, suQuit, data-go train / library / settings / about, .mprim for the main button, wNote, wX and wGot for the welcome.
     Four panels: TRAINING, SKIRMISH, CAMPAIGN, LIBRARY. Each opens its screen; the one last played (87_menu.js's record) is lit and has the
       main button: SKIRMISH PLAY starts the same match at once (what was left on Random is drawn again; a watched match is played, not
       watched) and has SET UP beside it; CAMPAIGN NEXT MISSION opens the next mission's brief, the other operation's when this one is won; TRAINING
       opens Training, as today.
     The two-step PLAY choice is not on this path: Back from Skirmish and from Campaign leads here.
     QUIT (S19T.quit(), for any screen): a warning, then the match and the sound stop and "You can close this window now." On the lead's PC it
       also stops the Workbench, as QUIT does there today.
   The paintings: ART below, one place for each panel; none has arrived, so each is a plain dark stand-in. */
(function () {
  "use strict";
  var K = window.KM; if (!K || !K.wanted) return;
  // name: [for a phone, for a wide screen], files beside this one, each about 1 wide by 2 high with its subject in the middle; "" is the stand-in
  var ART = { training: ["", ""], skirmish: ["", ""], campaign: ["", ""], library: ["", ""] };
  var W = {
    menu: "Main Menu", manual: "MANUAL", bell: "NOTICES", feedback: "FEEDBACK", about: "ABOUT", settings: "SETTINGS", quit: "QUIT",
    training: "TRAINING", skirmish: "SKIRMISH", campaign: "CAMPAIGN", library: "LIBRARY",
    t_line: "Basic Training & {n} AIT Drills", t_line0: "Basic Training", t_new: "Basic Training: a 15-minute guided battle.",
    c_line: "{won} of {all} Won · {ops} Operations", l_line: "Cards, Field Manual & Saved Replays",
    play: "PLAY", setup: "SET UP", next: "NEXT MISSION", open: "OPEN", quick: "QUICK PLAY", fresh: "NEW",
    got: "GOT IT", welcome: "WELCOME",
    q_text: "An unfinished match is lost if you quit. Matches are not saved yet.", q_stay: "STAY", q_done: "You can close this window now."
  };
  var $ = function (id) { return document.getElementById(id); }, esc = K.esc, NEWKEY = "ss.s19t.campaign", PIC = "", UNREAD = 0, LOCAL = false, SEND = false, GONE = false;
  function S() { return (window.SS && SS.set) || {}; }
  function data() { return window.SS && SS.G && SS.G.setupData; }
  function O() { return window.S7OPS; }
  function ops() { return (O() && O().ops && O().ops()) || []; }
  function layer() { return $("s19tMenu"); }

  // ---------------------------------------------------------------- what the menu says
  function progress(op) { try { return O().progressOf(op) || {}; } catch (e) { return {}; } }
  function next(op) { var p = progress(op); return ((op && op.missions) || []).filter(function (m) { return !O().wonKey(p[m.id]); })[0] || null; }
  // the operation whose next mission the main button opens: the one last played; once it is won, the first other with a mission left (entry BV, 1)
  function opNow(r) { var a = ops(), o = a.filter(function (x) { return r && r.op && x.file === r.op; })[0] || a.filter(function (x) { return r && r.key && (x.progress_key || "ss.s7ops.progress") === r.key; })[0] || a[0]; if (!o || next(o)) return o; return a.filter(next)[0] || o; }
  function opLine(op) { if (!op) return ""; var c = op.copy || {}, m = next(op), w = S87Menu.words; return (c.list_heading || op.name || "") + " · " + (m ? w.next.replace("{mission}", ((c.labels && c.labels.mission) || "MISSION") + " " + m.number + ": " + m.title) : w.allWon); }
  // the match PLAY starts: the last one played, its choices only where this build still offers them
  function choices() { var r = S87Menu.saved(), s = (r && r.way === "skirmish" && r.set) || {}, d = data() || {}, cs = (d.concepts || []).map(function (c) { return c.name; }), ts = (d.terrain || []).map(function (t) { return t.name; }), out = {};
    if (cs.indexOf(s.you) >= 0) out.you = s.you; if (cs.indexOf(s.bot) >= 0) out.bot = s.bot; if (s.terrain === "" || ts.indexOf(s.terrain) >= 0) out.terrain = s.terrain;
    ["first", "fd", "end", "trial", "level"].forEach(function (k) { if (typeof s[k] === "string") out[k] = s[k]; }); return out; }
  function skLine() { var c = choices(), n = S(), you = c.you || n.you || "", bot = c.bot || n.bot || "", t = c.terrain == null ? n.terrain : c.terrain; return you + " vs " + (window.Y99Random ? Y99Random.vs(bot, "bot") : bot) + " · " + (t || "RANDOM MAP"); }
  function model() {
    var r = S87Menu.record(), way = /^(training|campaign)$/.test(r.way) ? r.way : "skirmish", A = window.S83Ait, B = A && A.book && A.book(), n = (B && B.drills && B.drills.length) || 0, a = ops(), won = 0, all = 0, begun = false, trained = false;
    if (way === "campaign" && !a.length) way = "skirmish";
    try { trained = !!localStorage.getItem("ss.trained"); begun = !!localStorage.getItem(NEWKEY); } catch (e) { }
    a.forEach(function (op) { var p = progress(op); all += (op.missions || []).length; won += (op.missions || []).filter(function (m) { return O().wonKey(p[m.id]); }).length; if (Object.keys(p).length) begun = true; });
    var P = {
      training: { line: way === "training" ? (trained ? S87Menu.top({}).line : W.t_new) : n ? W.t_line.replace("{n}", n) : W.t_line0, data: { go: "train" }, main: { label: W.open, data: { go: "train" } } },
      skirmish: { line: skLine(), data: { s19t: "setup" }, main: { label: W.play, data: { s19t: "play" } }, tag: way === "skirmish" ? [W.quick, "gold"] : null },
      campaign: { line: way === "campaign" ? opLine(opNow(r)) : all ? W.c_line.replace("{won}", won).replace("{all}", all).replace("{ops}", a.length) : "", data: { s19t: "campaign" }, main: next(opNow(r)) ? { label: W.next, data: { s19t: "brief" } } : { label: W.open, data: { s19t: "campaign" } }, tag: all && !begun && r.way !== "campaign" ? [W.fresh, "blue"] : null },
      library: { line: W.l_line, data: { go: "library" } } };
    return { way: way, P: P, unread: UNREAD, send: SEND }; }

  // ---------------------------------------------------------------- drawing
  // our own line marks for the stand-ins: a sand table, two forces meeting, a route of objectives, a hand of cards
  var MARK = { training: '<path d="M8 66h84M14 66l8-22h56l8 22M30 44l12-14 10 9 9-15 11 20M22 66v18M78 66v18"/>', skirmish: '<path d="M10 26h30v20H10zM10 26l30 20M40 26L10 46M75 44l17 14-17 14-17-14zM44 58l-12 12M32 60v10h10"/>',
    campaign: '<path d="M16 78l20-24 22 8 24-38"/><circle cx="16" cy="78" r="6"/><circle cx="36" cy="54" r="6"/><circle cx="58" cy="62" r="6"/><path d="M82 24V8l14 6-14 6"/>', library: '<path d="M22 30l22-8 18 50-22 8zM44 22h24v54H58M68 26l16 6-14 44"/>' };
  function art(k) { var u = (ART[k] || [])[document.documentElement.classList.contains("km-ph") ? 0 : 1]; return '<span class="km-art" data-art="' + k + '"' + (u ? ' style="--km-art:url(&quot;' + esc(new URL("page/" + u, document.baseURI).href) + '&quot;)"' : "") + ">" + (u ? "" : '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.4">' + MARK[k] + "</svg>") + "</span>"; }
  // a line breaks between its short parts, not inside them ("0 of 6 Won", "2 Operations")
  function parts(t) { return esc(t).split(" · ").map(function (x) { return x.length < 17 ? x.replace(/ /g, "\u00a0") : x; }).join("\u00a0· "); }
  function dat(d) { return Object.keys(d).map(function (k) { return " data-" + k + '="' + esc(d[k]) + '"'; }).join(""); }
  function panel(k, m) { var p = m.P[k], lit = m.way === k, acts = lit && p.main ? '<span class="km-acts">' + (k === "skirmish" ? K.btn({ label: W.setup, data: { s19t: "setup", k: "setup" } }) : "") + K.btn({ label: p.main.label, kind: "gold", cls: "mprim", data: Object.assign({ k: "main" }, p.main.data), desc: "s19tL_" + k }) + "</span>" : "";
    return '<section class="km-panel' + (lit ? " km-lit" : "") + '" data-way="' + k + '">' + art(k) + '<button type="button" class="km-hit"' + dat(p.data) + ' data-k="' + k + '" aria-labelledby="s19tN_' + k + '" aria-describedby="s19tL_' + k + '"' + (lit && k === "skirmish" ? ' tabindex="-1"' : "") + '></button><div class="km-in">' + (p.tag ? K.tag(p.tag[0], p.tag[1]) : "") + '<h2 class="km-name" id="s19tN_' + k + '">' + esc(W[k]) + '</h2><p class="km-line" id="s19tL_' + k + '">' + parts(p.line) + "</p>" + acts + "</div></section>"; }
  function row(k, m) { var p = m.P[k]; return '<button type="button" class="km-btn km-quiet km-row"' + dat(p.data) + ' data-k="' + k + '"><span>' + esc(W[k]) + "</span><small>" + parts(p.line) + "</small></button>"; }
  function head(m) { var i = [K.iconBtn({ icon: "manual", label: W.manual, id: "suFM", data: { k: "manual" } }), K.iconBtn({ icon: "bell", label: W.bell, id: "nBell", count: m.unread || "", aria: m.unread ? "Notices, " + m.unread + " new" : "Notices", data: { k: "bell" } })];
    if (m.send) i.push(K.iconBtn({ icon: "feedback", label: W.feedback, id: "suSend", data: { k: "send" } }));
    i.push(K.iconBtn({ icon: "about", label: W.about, data: { go: "about", k: "about" } }), K.iconBtn({ icon: "settings", label: W.settings, data: { go: "settings", k: "settings" } }), K.iconBtn({ icon: "quit", label: W.quit, data: { s19t: "quit", k: "quit" } }));
    return '<header class="km-head"><h1 class="km-title">SHADOWS <b>&amp;</b> STEEL</h1><div class="km-icons">' + i.join("") + "</div></header>"; }
  var ORDER = ["training", "skirmish", "campaign", "library"];
  // four panels side by side; where the words no longer fit (large text on a phone), the lit panel at the right, whole and always in view, and the
  // others as rows in one list that scrolls
  function draw(m, split) { var h = head(m); return '<nav class="km-main' + (split ? " km-split" : "") + '" aria-label="' + W.menu + '">' + h + (split ? '<div class="km-rows" data-km-scroll>' + ORDER.filter(function (k) { return k !== m.way; }).map(function (k) { return row(k, m); }).join("") + "</div>" + panel(m.way, m) : ORDER.map(function (k) { return panel(k, m); }).join("")) + "</nav>"; }
  function cramped(L) { return K.over(L.querySelector(".km-main")) || Array.prototype.some.call(L.querySelectorAll(".km-in"), K.over); }
  function put(L, m) { var a = document.activeElement, k = a && L.contains(a) ? (a.classList.contains("mprim") ? "main" : a.dataset.k) : null, box = L.querySelector(".km-box");
    box.innerHTML = draw(m, false); if (cramped(L)) { box.innerHTML = draw(m, true); if (K.over(L.querySelector(".km-head"))) L.querySelector(".km-main").classList.add("km-noname"); }
    PIC = JSON.stringify(m); if (k) { var f = L.querySelector('[data-k="' + k + '"]') || L.querySelector(".mprim"); try { f.focus({ preventScroll: true }); } catch (e) { } } }
  function build(el) {
    if (!el || !K.on() || !window.S87Menu || layer()) return; var nav = el.querySelector("nav.mm:not(.lib)"); if (!nav) return;
    var bell = $("nBell"), cnt = bell && bell.querySelector(".cnt"), note = $("wNote"), wel = note ? { m: (note.querySelector(".wm") || {}).innerHTML || "", l: (note.querySelector(".wl") || {}).innerHTML || "" } : null;
    UNREAD = cnt ? +cnt.textContent || 0 : 0; SEND = !!$("suSend"); LOCAL = !!$("suQuit"); window.S19_ON = (window.S19_ON || 0) + 1;
    el.innerHTML = '<div class="km km-screen" id="s19tMenu"><canvas class="km-ground" aria-hidden="true"></canvas><div class="km-box"></div></div>'; document.documentElement.classList.add("s19t-up");
    var L = layer(); put(L, model()); ground(L); if (wel) welcome(el, wel); else giveBack(); }
  function ground(L) { var c = L.querySelector(".km-ground"); requestAnimationFrame(function () { if (!c.isConnected) return; delete c.dataset.done; try { SS.op.contourMap(c, "MOUNTAIN PASS"); } catch (e) { } }); }
  function refresh() { var L = layer(); if (!L) { document.documentElement.classList.remove("s19t-up"); return; } var b = $("nBell"); if (b && !b.querySelector(".cnt")) UNREAD = 0; var m = model(); if (JSON.stringify(m) !== PIC) put(L, m); }

  // the welcome of a first visit: the page's own words and ids (its own lines put it away and remember it), on the kit's card
  function welcome(el, w) { K.card({ id: "wNote", title: W.welcome, host: el, html: '<p class="wm">' + w.m + '</p><p class="wl">' + w.l + "</p>", buttons: [{ label: W.got, kind: "gold", id: "wGot" }], esc: function () { if (!$("notice") && $("wGot")) $("wGot").click(); } }); }

  // ---------------------------------------------------------------- the presses
  function campaign() { var a = ops(); if (!a.length) return; O().home(); if (a.length > 1 && window.S80Ops) S80Ops.list(); else O().showOperation(); }
  // the next mission's brief: its operation's own screen, opened, and its own button pressed, so every Back leads up as it does today
  function brief() { var op = opNow(S87Menu.record()), m = op && next(op); if (!m) return campaign(); O().home(); O().use(op); O().showOperation(); var b = document.querySelector('#s7ops [data-s7="order"][data-m="' + m.id + '"]'); if (b) b.click(); }
  function setup() { var s = S(); Object.assign(s, choices()); if (s.mode === "train" || s.mode === "replays") s.mode = "bot"; SSScreens.open("skirmish"); }
  function play(b) { if (b.disabled) return; b.disabled = true; var s = S(); Object.assign(s, choices()); s.mode = "bot"; SSScreens.open("skirmish");   // the page's own Start button stands on that screen, and its message if a start fails
    if (window.Y99Random) Y99Random.beforeStart(); SSStart.start(Object.assign(SSStart.fromSet(), { from: "menu" }), $("pgo")); s.screen = "menu"; }   // started from here, so leaving it leads back here (entry BV, 2)
  // a screen closed gives the focus back to the button that opened it (the page itself puts it on the main button, or on nothing)
  var DOOR = "";
  function giveBack() { setTimeout(function () { var L = layer(), a = document.activeElement, f = L && DOOR && !$("wNote") && L.querySelector('[data-k="' + DOOR + '"]'); if (f && (!a || a === document.body || !a.getClientRects().length || a.classList.contains("mprim") || a.dataset.k)) f.focus({ preventScroll: true }); }, 0); }
  document.addEventListener("click", function (e) {
    var d = e.target.closest && e.target.closest("#s19tMenu [data-k]"); if (d) DOOR = d.dataset.k === "skirmish" ? "setup" : d.dataset.k;   // the lit SKIRMISH panel is no stop for the keys: its SET UP is
    var t = e.target.closest && e.target.closest("#s19tMenu [data-s19t]"); if (t) { e.stopPropagation(); K.sfx(); return { play: play, setup: setup, campaign: campaign, brief: brief, quit: quit }[t.dataset.s19t](t); }
    // the operations and the manual lie over this menu, so closing them does not draw it again
    if (e.target.closest && e.target.closest('#s7ops [data-s7="menu"]')) giveBack();
    if (layer() && e.target.closest && e.target.closest("#fmX")) setTimeout(function () { var m = $("fm"); if (m && m.style.display === "none") giveBack(); }, 0);
  }, true);
  if (O() && O().backUp) { var up = O().backUp; O().backUp = function (sc) { return K.on() ? null : up(sc); }; }   // Back from Skirmish leads here, not to the two-step PLAY choice

  // ---------------------------------------------------------------- QUIT (entries BV 3 and CF, "Quit screen")
  function quit() { if (document.querySelector("#s19tQuit")) return;
    K.card({ id: "s19tQuit", title: W.quit, html: "<p>" + esc(W.q_text) + "</p>", esc: function (shut) { shut(); }, buttons: [{ label: W.quit, id: "s19tQuitGo", act: function (shut) { shut(); stop(); } }, { label: W.q_stay, kind: "gold", act: function (shut) { shut(); } }] }); }
  // the page keeps its music players to itself, so each player that starts is noted here: QUIT stops them all, and after it none starts again
  var PLAYERS = [], start = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { if (GONE) return Promise.resolve(); PLAYERS = PLAYERS.filter(function (a) { return !a.paused; }); if (PLAYERS.indexOf(this) < 0) PLAYERS.push(this); return start.call(this); };
  function silence() { var I = window.S45_IN; try { if (I && I.MUS) { I.MUS.on = false; } } catch (e) { }
    try { var el = SS.SND && SS.SND.musicEl && SS.SND.musicEl(); if (SS.SND && SS.SND.silence) SS.SND.silence(0.05); if (el) el.pause(); } catch (e) { }
    PLAYERS.concat([].slice.call(document.querySelectorAll("audio, video"))).forEach(function (a) { try { a.pause(); } catch (e) { } });
    var ac = null; try { ac = SS.op.ac(); } catch (e) { } if (ac) { try { ac.resume = function () { return Promise.resolve(); }; ac.suspend(); } catch (e) { } } }   // no later tap or cue can start it again
  function stop() { if (GONE) return; GONE = true; var G = SS.G, live = !!(G.info && !G.replay && $("cover") && $("cover").style.display === "none"), w = document.createElement("div");
    w.className = "km km-screen km-gone"; w.id = "s19tGone"; w.setAttribute("role", "alertdialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "s19tGoneT"); w.tabIndex = -1;
    w.innerHTML = '<div class="km-end"><h1 class="km-title">SHADOWS <b>&amp;</b> STEEL</h1><p id="s19tGoneT">' + esc(W.q_done) + "</p>" + (LOCAL ? "" : K.btn({ label: "MAIN MENU", id: "s19tAgain" })) + "</div>";
    if (live) try { SS.z99.quit(); } catch (e) { }   // the page's own end of a match
    silence(); setTimeout(silence, 1500); document.body.appendChild(w); Array.prototype.forEach.call(document.body.children, function (x) { if (x !== w) x.inert = true; });
    ["keydown", "pointerdown", "touchstart", "mousedown"].forEach(function (n) { addEventListener(n, function (e) { if (!e.target.closest || !e.target.closest("#s19tAgain")) e.stopImmediatePropagation(); }, true); });
    var b = $("s19tAgain"); if (b) b.addEventListener("click", function () { location.reload(); }); try { (b || w).focus({ preventScroll: true }); } catch (e) { }
    if (LOCAL) { var end = function () { try { window.close(); } catch (e) { } }; fetch("/api/quit", { method: "POST", headers: { "Content-Type": "application/json", "X-Workbench": "1" }, body: "{}" }).then(end, end); } }

  // ---------------------------------------------------------------- when
  if (window.SSHooks) { SSHooks.on("menu", function (d) { build((d && d.el) || $("suBody")); });
    SSHooks.on("start", function () { try { if ((S87Menu.saved() || {}).way === "campaign") localStorage.setItem(NEWKEY, "1"); } catch (e) { } }); }
  setInterval(refresh, 500);
  K.change(function (on) { var L = layer(); if (GONE) return; if (L && !on) { document.documentElement.classList.remove("s19t-up"); return SS.y99draw && SS.y99draw(); } if (L) { put(L, model()); return ground(L); }
    var el = $("suBody"), cv = $("cover"); if (on && el && cv && cv.style.display !== "none" && (cv.dataset.screen || "menu") === "menu") build(el); });
  window.S19T = { quit: quit, words: W, art: ART, model: model, refresh: refresh, up: function () { return !!layer(); }, split: function () { return !!document.querySelector("#s19tMenu .km-split"); } };
})();
