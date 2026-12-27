/* Sprint 20, package M0-52a (ui-frontend, number 99_zzzz_s20w): what goes with the pace. The pause in the table's menu, the question "is the
   sideways table on?" asked once a picture, the row that closes when the question stands, and the numbers that stay on the screen.
   Loaded after 99_zzzz_s20w_pace.js; nothing here acts unless S45W.on(). */
(function () {
  "use strict";
  var W = window.S45W = window.S45W || {}; if (!W.on) W.on = function () { return false; }; var $ = function (id) { return document.getElementById(id); };
  function G() { return window.SS && SS.G; }
  var WORDS = { pause: "PAUSE THE GAME", go: "GO ON", step: "Next event", held: "PAUSED. The game waits for you." };   // docs/plans/sprint20/words/redesign_page_words.json, the group "pace"

  // ---------------------------------------------------------------- the pause: in the menu, and a plate of its own while the game is paused
  function telling() { var g = G(); return !!(W.on() && g && (g.playing || g.busy) && !g.over); }
  function press(b) { if (b === "step") return W.step(); W.pause(!G().paused); $("menu").hidden = true; show(); }
  function entry(id, k, before) { var b = $(id); if (!b) { b = document.createElement("button"); b.type = "button"; b.id = id; b.className = "ghost"; b.addEventListener("click", function (e) { e.stopPropagation(); press(k); }); before.parentNode.insertBefore(b, before); } return b; }
  function text(e, t) { if (e.textContent !== t) e.textContent = t; }
  function show() {
    var note = $("bNote"), g = G(), on = W.on(), held = on && !!g.paused && telling(); if (!note) return; if (!on && !$("s20wPause")) return;
    var p = entry("s20wPause", "pause", note), s = entry("s20wStep", "step", note); if (p.hidden !== !on) p.hidden = !on; if (s.hidden !== !held) s.hidden = !held;
    text(p, held ? WORDS.go : WORDS.pause); text(s, WORDS.step); var rest = !telling(); if (p.disabled !== rest) p.disabled = rest;   // at a question nothing is being told: the entry stands at rest
    var e = $("s20wHeld"); if (!held) { if (e && !e.hidden) e.hidden = true; return; }
    if (!e) { e = document.createElement("div"); e.id = "s20wHeld"; e.innerHTML = '<p role="status"></p><button type="button" data-k="step"></button><button type="button" class="go" data-k="pause"></button>'; document.body.appendChild(e);
      e.querySelector("p").textContent = WORDS.held; e.querySelector('[data-k="step"]').textContent = WORDS.step; e.querySelector(".go").textContent = WORDS.go;
      ["pointerdown", "pointerup"].forEach(function (n) { e.addEventListener(n, function (x) { x.stopPropagation(); }); }); e.addEventListener("click", function (x) { var b = x.target.closest("button"); if (b) { x.stopPropagation(); press(b.dataset.k); } }); }
    if (e.hidden) e.hidden = false; var L = window.S19Q && S19Q.on() && S19Q.sizes(), P = window.S19Q && S19Q.plan(), y = Math.round(P && P.strip ? (P.strip.y0 != null ? (P.strip.y0 + P.strip.y1) / 2 : P.strip.y1) : innerHeight / 2), n = $("s45Loud"), q = n && !n.hidden && n.getClientRects().length && getComputedStyle(n).visibility !== "hidden" ? n.getBoundingClientRect() : null;
    if (q && q.height) y = Math.max(y, Math.round(q.bottom + 6 + e.offsetHeight / 2));   // never over the enemy's card notice, which he may have paused to read
    if (L && e.dataset.y !== String(y)) { e.dataset.y = String(y); e.style.top = y + "px"; }
  }
  setInterval(function () { try { show(); } catch (e) { if (window.console) console.error(e); } }, 150);
  if (window.SSHooks) { SSHooks.on("pending", function () { setTimeout(show, 0); }); SSHooks.on("menu", show); }
  W.showPause = show; if (window.S99xMenu && S99xMenu.tabs) S99xMenu.tabs.forEach(function (t) { if (t.id === "game" && t.ids.indexOf("s20wPause") < 0) t.ids.unshift("s20wPause", "s20wStep"); });   // the first entries of THIS GAME

  // ---------------------------------------------------------------- "is the sideways table on?", once a picture
  /* the answer costs the browser a layout each time. It is kept until the next picture, and dropped at once when it may have changed: a game that
     starts, a replay or a lesson, the phone turned, a window resized, a field that is typed in */
  var kept = null, asked = 0, worked = 0; function drop() { kept = null; }
  W.once = function (truly) { asked++; var g = G(), t = performance.now(); if (kept && kept.info === g.info && kept.replay === g.replay && t - kept.t < 250) return kept.v; var v = truly(); worked++; kept = { v: v, t: t, info: g.info, replay: g.replay }; return v; };
  (function picture() { drop(); W.pictures = (W.pictures || 0) + 1; requestAnimationFrame(picture); })();
  ["resize", "orientationchange", "focusin", "focusout", "visibilitychange"].forEach(function (n) { addEventListener(n, drop, true); }); if (window.SSHooks) ["start", "menu", "over"].forEach(function (n) { SSHooks.on(n, drop); });
  W.asks = function () { return { asked: asked, worked: worked, pictures: W.pictures }; };

  // ---------------------------------------------------------------- the row closes when the question stands, never after it under his finger
  if (window.S45F && S45F.held) { var held = S45F.held; S45F.held = function (v) { return W.on() && !G().playing ? v : held(v); }; }

  // ---------------------------------------------------------------- the big words of a round or a step never lie over his question: they go when it comes, and none starts while it stands
  function asking() { var g = G(); return !!(W.on() && g && g.pend && !g.busy && !g.playing && !g.over); }
  function quietWords() { var b = $("banner"); if (b && b.classList.contains("on") && (asking() || W.unsaid && W.on() && /^(Round|In Contact)\b/.test((b.firstChild || {}).textContent || ""))) b.classList.remove("on"); }
  if (window.SSHooks) SSHooks.on("pending", quietWords); if (window.MutationObserver && $("banner")) new MutationObserver(quietWords).observe($("banner"), { attributes: true, attributeFilter: ["class"] });

  // ---------------------------------------------------------------- the enemy's card notice never lies on the line that holds his question (M0-78c): on a phone it stands under two rows of that line, and lower still under a longer one
  function under() {
    var n = $("s45Loud"), z = window.S19Q && S19Q.sizes(), s, r, low = 0; if (!n || !n.classList.contains("on")) return; if (!W.on() || !z || !z.phone || n.querySelector(".s45toss")) { if (n.style.top) n.style.top = ""; return; }
    s = document.querySelector("#s19qSay span"); if (s && s.textContent && getComputedStyle(s).visibility !== "hidden") { r = s.getBoundingClientRect(); low = r.width ? r.bottom : 0; } s = $("s20tSay"); if (s && s.textContent && getComputedStyle(s).visibility !== "hidden") low = Math.max(low, s.getBoundingClientRect().top < innerHeight / 3 ? s.getBoundingClientRect().bottom : 0);
    var t = Math.round(Math.max(z.t + 84, low + 5)) + "px"; if (n.style.top !== t) n.style.top = t;
  }
  /* "Ends after round 8" on a phone: it goes when a question stands (the released page does so under 900 across; a wide phone is a phone too), and until then it lies on no card */
  function endsBox() {
    var e = $("s81end"), z = window.S19Q && S19Q.sizes(), g = window.SS && SS.G, p, r, low = 0; if (!e || e.hidden || !W.on() || !z || !z.phone || /full/.test(e.className) || window.S45VF && S45VF.still()) { if (e && e.style.transform) e.style.transform = ""; return; }   // in its still place it covers nothing, a question or no question: there it stays its six seconds
    if (g && g.pend && !g.playing && !(g.queue || []).length) { e.hidden = true; return; }
    p = S19Q.plan(); if (!p || !p.units) return; e.style.transform = ""; r = e.getBoundingClientRect();
    var say = document.querySelector("#s19qSay span"), rows = say ? Array.prototype.map.call(say.getClientRects(), function (q) { return { l: q.left, t: q.top, w: q.width, h: q.height }; }) : [];   // M0-88c: nor on the second row of the line above it
    for (var turn = 0; turn < 3; turn++) p.units.concat(rows, window.S45C ? S45C.rects().map(function (q) { return { l: q.l, t: q.t, w: q.r - q.l, h: q.b - q.t }; }) : []).forEach(function (u) { if (u.l < r.right && u.l + u.w > r.left && u.t < r.bottom + low && u.t + u.h > r.top + low) low = u.t + u.h + 4 - r.top; });
    if (low > 0) e.style.transform = "translateY(" + Math.round(low) + "px)";
  }
  function soonUnder() { try { under(); endsBox(); } catch (e) { if (window.console) console.error(e); } }
  if (window.SSHooks) SSHooks.on("pending", function () { setTimeout(soonUnder, 0); }); setInterval(soonUnder, 60);
  if (window.MutationObserver) (function watchNotice() { var n = $("s45Loud"); if (!n) return void setTimeout(watchNotice, 300); new MutationObserver(soonUnder).observe(n, { attributes: true, attributeFilter: ["class"] }); })();

  // ---------------------------------------------------------------- the raised hand: its panel and the words on its cards are measured again when the hand holds its final number of cards
  /* the panel's width is set by a timer, up to a quarter of a second after the cards; the words DEPLOY and HIDE were placed before it, half a card to the side */
  function tags() { var st = document.querySelector("#hand .strip"); if (!W.on() || !st || !window.S45_IN || !S45_IN.pace.tabs) return; S45_IN.pace.tabs(st); st.dispatchEvent(new Event("scroll")); }
  if (window.ResizeObserver && window.MutationObserver && $("hand")) { var size = new ResizeObserver(function () { try { tags(); } catch (e) { if (window.console) console.error(e); } }), watched = function () { size.disconnect(); size.observe($("hand")); var im = $("hand").querySelectorAll(".strip img[data-card]"); if (im.length) { size.observe(im[0]); size.observe(im[im.length - 1]); } }; watched(); new MutationObserver(watched).observe($("hand"), { childList: true }); }
  if (window.SSHooks) SSHooks.on("pending", function () { setTimeout(function () { try { if (asking() && window.S45_IN && S45_IN.pace.layout) S45_IN.pace.layout(); } catch (e) { if (window.console) console.error(e); } }, 0); });

  // ---------------------------------------------------------------- the Force Marker's question on a phone: HALT, which ends the step and changes nothing, stands where DONE and PASS stand
  function halts(p) { var z = window.S19Q && S19Q.sizes(); return !!(W.on() && p && p.kind === "maneuver" && z && z.phone); }
  W.halts = halts; W.corner = function (bs, a) { if (!halts(G().pend)) return a; return bs.filter(function (b) { return b.dataset.i === "0"; })[0] || a; };   // the rules always offer Halt first

  // ---------------------------------------------------------------- the older box beside the table never cuts a card's words: it stands narrow, and grows toward the table's middle only as far as its words need
  var boxKey = "";   // once for each box: another file watches the box's own style and places it again on every change, so nothing is written on the box itself
  function boxFits() {
    var P = document.getElementById("ssm"), tx = P && P.querySelector(".tx"); if (!W.on() || !tx || P.hidden || P.dataset.s20f) return;
    var root = document.documentElement, most = innerWidth - 40, w = 226, whole = false, key = innerWidth + "x" + innerHeight + "|" + getComputedStyle(tx.querySelector(".nm") || tx).fontSize + "|" + tx.textContent; if (key === boxKey) return; boxKey = key; root.dataset.s20wbox = "whole";
    for (; ; w = Math.min(w + 50, most)) { root.style.setProperty("--s20wBox", w + "px"); whole = tx.scrollHeight <= tx.clientHeight + 1; if (whole || w >= most) break; }
    if (!whole) delete root.dataset.s20wbox;
  }
  (function watchBox() { var P = document.getElementById("ssm"); if (!P) return void setTimeout(watchBox, 300); new MutationObserver(boxFits).observe(P, { attributes: true, attributeFilter: ["hidden", "class"] }); })();

  // ---------------------------------------------------------------- a number that floats up from a card or a Base stays whole on the screen, and off the Base's own numbers
  W.whole = function (d, o) {
    /* the number grows from .4 to 1.25 of its size about its middle: it is placed by its largest */
    var r0 = d.getBoundingClientRect(), big = Math.max(r0.width, d.offsetWidth * 1.25), r = { left: r0.left + r0.width / 2 - big / 2, right: r0.left + r0.width / 2 + big / 2, width: big }, b = null, x = 0; if (o && o.type === "base") { var q = document.querySelector('#s19qBases .qB[data-s19base="' + o.uid + '"]'); b = q && q.getBoundingClientRect(); }
    if (b && b.width && /\bsup\b/.test(d.className)) { var near = b.left + b.width / 2 < innerWidth / 2, all = Array.prototype.map.call(document.querySelectorAll("#s19qBases .qB"), function (q) { return q.getBoundingClientRect(); }).filter(function (q) { return q.width && (q.left + q.width / 2 < innerWidth / 2) === near; }); x = (near ? Math.max.apply(null, all.map(function (q) { return q.right; })) + 16 : Math.min.apply(null, all.map(function (q) { return q.left; })) - 16 - r.width) - r.left; }
    if (r.left + x < 8) x = 8 - r.left; if (r.right + x > innerWidth - 8) x = innerWidth - 8 - r.right; if (x) d.style.left = (parseFloat(d.style.left) + x) + "px";
  };
  /* the Lift is spent: at Deploy the button that ends the step is gold */
  W.spent = function (p) { var v = G().view; return !!(p && p.kind === "deploy" && v && v.you && v.you.lift === 0 && /Lift/.test(p.prompt)); };
})();
