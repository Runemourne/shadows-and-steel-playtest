/* Sprint 19, build package S1 (ui-frontend, number 99_zzzz_s19a): the switch and the sideways frame of the game's table.
   docs/plans/sprint19/build/Build_Plan_v0.1.md, parts 1 and 3 (row S1); marks S1-1 and S1-2 in docs/plans/sprint19/build/marks_before_the_work.md.

   The switch: the address word ?sideways=1 turns it on and ?sideways=0 off; the choice is kept on this device (localStorage "ss.sideways").
   Off unless set: with it off nothing here acts, so the page is the live game (mark S1-1). It is read when the page opens and again as each
   game starts (the "start" hook), never in the middle of a game.

   The sideways table shows when the switch is on AND the screen is held sideways (the window wider than 1.05 times its height; while a
   person types, screen.orientation.type instead), AND the screen is 600 or more wide, AND the game is not one the plan leaves
   on today's layout (Basic Training, the AIT, a game between two people, a replay: part 5). Upright, today's table (or the token table,
   which acts upright only): the two never act together.

   The bands (the redraw, docs/plans/sprint19/picture2/; at 805 by 368 with 59 px safe at each side and 20 at the foot):
     the strip         the current instruction only (the question's own words), across the top, 28 px
     the left column   124 px: the menu and the flag, the round and step, the newest event, your counts, the Mission Track
     the field         the rest, 427 by 318 at 805 by 368: the 3D table, the camera straight down and fitted to it (battle.js fit())
     the right column  124 px: the enemy's counts, the route, the question and its buttons, your hand
   Every band is inside the safe areas (env(safe-area-inset-*), read through --s19a-sl/-sr/-st/-sb so a proof can give them his phone's
   values) and at least 20 px from the screen's sides and foot. The height is the small viewport height (100svh), never dvh. The bands are
   fixed for a size: the field never moves when the hand or the question opens (capDock() and measureFrame() ask S19A.dock() and
   S19A.frame(): patches_99_zzzz_s19a_frame.py). A laptop gets the same bands scaled up by its height (at most 1.7 times).
   The units, Bases, tracks and side columns are still today's pieces: package S2 redraws them.

   window.S19_ON counts every time anything in the s19a files acts; with the switch off it stays 0 (mark S1-1 (c)). */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "ss.sideways", LAT = null, LAST = false, VP0 = null, DKEY = "", BANDS = null;
  function S() { return window.SS || {}; }
  function G() { return S().G || {}; }
  function act() { window.S19_ON += 1; }

  // ---- the switch: the address word, kept on the device; read at open and at each game's start
  function word() { var m = /[?&]sideways=([01])(?:&|$)/.exec(location.search || ""); return m ? m[1] : null; }
  function readSwitch() { var w = word(); try { if (w !== null) localStorage.setItem(KEY, w); else w = localStorage.getItem(KEY); } catch (e) { } return w === "1"; }
  LAT = readSwitch();
  function chosen() { return LAT === true; }

  // ---- when the frame acts
  function landscape() {
    var t = null; try { t = screen.orientation && screen.orientation.type; } catch (e) { }
    var e = document.activeElement, typing = !!(e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName));
    if (t && typing) return /^landscape/.test(t);   // a keyboard on the screen shortens the window: then only the phone's own word counts
    return innerWidth > innerHeight * 1.05;   // Sprint 19 P1: the window's own shape; on his phone the size changes before screen.orientation says so, and the table was left half turned
  }
  function standsAside() {
    var g = G(), i = g.info || {};
    if (i.tutorial || i.ait || i.two_people || g.replay) return true;
    try { if (window.S86Two && S86Two.on && S86Two.on()) return true; } catch (e) { }
    return false;
  }
  function on() { return (window.S45W && S45W.on()) ? S45W.once(truly) : truly(); }
  function truly() { return chosen() && innerWidth >= 600 && landscape() && !standsAside(); }

  // ---- measures
  // M0-76: the page was opened from an icon, as an app (the script in the head asks it once, before the first drawing: patches_99_zzzz_s20h_home.py)
  function app() { return document.documentElement.classList.contains("s20hApp"); }
  // M0-76: true when the phone's edges are no longer those the table was laid out by. They come late, and with no new size (99_zzzz_s20h_home.js asks)
  function stale() { if (!LAST || !BANDS) return false; var m = measures(), s = BANDS.safe; return m.l !== s.l || m.r !== s.r || m.t !== s.t || m.b !== s.b; }
  var probe = null;
  function measures() {
    if (!probe) { probe = document.createElement("div"); probe.id = "s19aProbe"; probe.setAttribute("aria-hidden", "true"); document.body.appendChild(probe); }
    var cs = getComputedStyle(probe), px = function (k) { return parseFloat(cs.getPropertyValue(k)) || 0; };
    return { l: px("padding-left"), r: px("padding-right"), t: px("padding-top"), b: px("padding-bottom"), svh: probe.getBoundingClientRect().height || innerHeight };
  }
  function bands() {
    // opened from an icon (M0-76) the page's own height is the whole screen, and the small one reads 59 short on an iPhone until it is turned; in a tab, as before
    var m = measures(), W = innerWidth, H = app() ? innerHeight : Math.min(innerHeight, Math.round(m.svh));
    var k = Math.max(1, Math.min(1.7, H / 368, W / 805));
    var L = Math.max(m.l, 20), R = W - Math.max(m.r, 20), B = H - Math.max(m.b, 20);
    var stripT = Math.round(m.t), stripH = Math.round(28 * k), T = stripT + stripH + 2;
    var col = Math.round(124 * k), gap = Math.round(6 * k);
    var rc = function (l, t, r, b) { return { l: Math.round(l), t: Math.round(t), r: Math.round(r), b: Math.round(b), w: Math.round(r - l), h: Math.round(b - t) }; };
    return { k: k, W: W, H: H, safe: { l: m.l, r: m.r, t: m.t, b: m.b }, strip: rc(L, stripT, R, stripT + stripH),
      left: rc(L, T, L + col, B), field: rc(L + col + gap, T, R - col - gap, B), right: rc(R - col, T, R, B) };
  }

  // ---- the viewport tag: viewport-fit=cover only while the frame acts, the zoom lock kept whole (the lead's ruling, 18 Nov 2026)
  function viewport(want) {
    var m = document.querySelector('meta[name="viewport"]'); if (!m) return;
    if (VP0 === null) VP0 = m.getAttribute("content") || "";
    var c = VP0 + (want && !/viewport-fit/.test(VP0) ? ", viewport-fit=cover" : "");
    if (m.getAttribute("content") !== c) m.setAttribute("content", c);
  }

  // ---- the page's own parts the frame adds (made the first time it acts, never with the switch off)
  function parts() {
    if ($("s19aBack")) return;
    var bk = document.createElement("div"); bk.id = "s19aBack"; bk.setAttribute("aria-hidden", "true");
    bk.innerHTML = '<i class="s19aB t"></i><i class="s19aB l"></i><i class="s19aB r"></i><i class="s19aB b"></i><i class="s19aCol l"></i><i class="s19aCol r"></i><i class="s19aField"></i>';
    document.body.appendChild(bk);
    var st = document.createElement("div"); st.id = "s19aStrip"; st.setAttribute("role", "status"); st.setAttribute("aria-live", "polite");
    document.body.appendChild(st);
    var pr = $("prompt");   // the strip follows the panel's words as the page redraws them
    if (pr && window.MutationObserver) new MutationObserver(function () { if (LAST) strip(); }).observe(pr, { childList: true, subtree: true, characterData: true });
  }
  function setVars(b) {
    var de = document.documentElement.style, put = function (k, v) { de.setProperty("--s19a-" + k, Math.round(v) + "px"); };
    put("W", b.W); put("H", b.H);
    put("sl", b.strip.l); put("st", b.strip.t); put("sr", b.W - b.strip.r); put("sh", b.strip.h);
    put("ll", b.left.l); put("lw", b.left.w); put("ft", b.field.t); put("fb", b.H - b.field.b); put("fl", b.field.l); put("fr", b.W - b.field.r); put("fw", b.field.w); put("fh", b.field.h);
    put("rl", b.right.l); put("rw", b.right.w); put("rr", b.W - b.right.r);
    de.setProperty("--s19a-k", b.k.toFixed(3));
  }
  // the slots inside the two columns: measured from the pieces as they now stand (the column's width is set first by the class)
  // (heights are read as the content's own height, scrollHeight, so a slot's earlier cap never feeds back into its next measure)
  function h(id) { var e = $(id); return e && e.getClientRects().length ? Math.ceil(Math.max(e.scrollHeight, e.getBoundingClientRect().height)) : 0; }
  function slots(b) {
    var de = document.documentElement.style, put = function (k, v) { de.setProperty("--s19a-" + k, Math.round(v) + "px"); }, g = Math.round(4 * b.k);
    var y = b.left.t; put("toolsT", y); y += h("tools") + g;
    put("turnT", y); y += h("top") + g;
    var feed = Math.round(26 * b.k); put("feedT", y); put("feedH", feed); y += feed + g;
    var mt = h("mtrack"); put("mtT", b.left.b - mt); put("meT", y); put("meH", Math.max(44, b.left.b - mt - g - y));
    var r = b.right.t, foe = Math.min(h("foe"), Math.round(64 * b.k)); put("foeT", r); put("foeH", foe); r += foe + g;
    put("routeT", r); r += h("route") + g;
    var hand = Math.round(56 * b.k), handT = b.right.b - hand; put("handT", handT); put("handH", hand);
    var pt = r, ph = Math.max(60, handT - g - pt); put("promptT", pt); put("promptH", ph);
    return ph;
  }

  // ---- what battle.js asks (patches_99_zzzz_s19a_frame.py)
  // sync(): from fit(), every fit: the class, the viewport tag, the bands
  function sync() {
    var o = on(), de = document.documentElement;
    if (o !== LAST) { LAST = o; DKEY = ""; }
    if (!o) { if (de.classList.contains("s19s")) { de.classList.remove("s19s"); viewport(false); } return; }
    act(); parts(); de.classList.add("s19s"); viewport(true);
    BANDS = bands(); setVars(BANDS); strip();
  }
  // frame(): the safe frame the camera is fitted into: the field band, fixed for the size
  function frame() { act(); if (!BANDS) BANDS = bands(); var f = BANDS.field; return { T: f.t, B: f.b, L: f.l, R: f.r, tb: f.t }; }
  // dock(): the question's fixed height for this size and text size; true when it was set anew (as capDock() answers)
  function dock() {
    act(); if (!BANDS) BANDS = bands();
    var p = S().PREF || {}, e = BANDS.safe, key = BANDS.W + "x" + BANDS.H + "/" + [e.l, e.r, e.t, e.b] + "@" + (p.text || 1) + "|" + (G().pgen || 0), pr = $("prompt");
    var ph = slots(BANDS);
    if (pr) { pr.style.height = ph + "px"; pr.style.maxHeight = ph + "px"; pr.dataset.cap = String(ph); pr.dataset.grown = ""; }
    if (key === DKEY) return false;
    DKEY = G().view ? key : ""; return true;
  }

  // ---- the strip: only the current instruction, the question's own words (from the page's state), or nothing
  //   (the page's own wording of the question, as its panel shows it at the top, #prompt .instr; else the question's prompt)
  function strip() {
    var el = $("s19aStrip"); if (!el) return;
    var g = G(), p = g.pend && !g.over && !g.playing ? g.pend : null, ins = document.querySelector("#prompt .instr");
    var t = p ? (ins && ins.textContent.trim() ? ins.textContent.replace(/\s+/g, " ").trim() : String(p.prompt || "")) : "";
    if (el.textContent !== t) el.textContent = t;
    el.title = t;
  }
  function relatch() { var v = readSwitch(); if (v !== LAT) { LAT = v; DKEY = ""; } }
  function flip() { var o = on(); if (o !== LAST) setTimeout(function () { try { if (S().fit) S().fit(); } catch (e) { } }, 0); else if (o) { act(); strip(); } }
  if (window.SSHooks) {
    SSHooks.on("start", function () { relatch(); });
    SSHooks.on("pending", flip);
    SSHooks.on("frame", flip);
    SSHooks.on("over", flip);
  }
  var lastOri = null;
  function oriCheck() { var o = landscape(); if (o === lastOri) return; lastOri = o; flip(); }
  try { if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener("change", oriCheck); } catch (e) { }

  window.S19A = { on: on, chosen: chosen, sync: sync, frame: frame, dock: dock, bands: function () { return bands(); }, strip: strip, landscape: landscape, standsAside: standsAside, stale: stale };
})();
