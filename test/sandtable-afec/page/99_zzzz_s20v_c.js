/* Sprint 20, package M0-88c (ui-frontend, number 99_zzzz_s20v): what the page tells, in the redesign's game only (S45C.on()).
   1 the round's end in one line that stands until his first press of the new round; 2 the big word of a step; 3 the tie's true rule;
   4 the word of a strike; 5 the enemy's Responses and Effects in the small panel, as its Actions are; 6 what an ambush takes, on the pieces.
   Everything told comes from the facts the rules send with each line, never from the English of the sentence. The doors that ask this file are
   in patches_99_zzzz_s20v_c.py; the words' blocks are docs/plans/sprint20/words/redesign_m88c_words.json. */
(function () {
  "use strict";
  var C = window.S45C = {}, $ = function (id) { return document.getElementById(id); };
  function G() { return window.SS && SS.G; }
  C.on = function () { return !!(window.S45 && S45.on() && window.S45W && S45W.on()); };
  function esc(s) { return S45.esc(s); }
  function factOf(f) { return ((f || {}).fx || {}).fact || {}; }
  function stepOf(f) { var m = /^step/.test(((f || {}).fx || {}).kind || "") && /^Round \d+\. (\w+), step/.exec(f.text || ""); return m ? m[1] : null; }
  function fill(t, x) { return t.replace(/\{(\w+)\}/g, function (m, k) { return x[k]; }); }
  function asking() { var g = G(); return !!(g && g.pend && !g.busy && !g.playing && !g.over); }

  // ---------------------------------------------------------------- 1. the round's end
  var SAY = C.words = {
    round: "Round {r}:", lost: "Contest lost, \u2212{n} Homefront.", won: "Contest won: the enemy loses {n} Homefront.", tied: "Contest tied: nobody retreats.",
    back: "You retreat to Z{z}.", foeBack: "The enemy retreats to Z{z}.", after: "You pursue to Z{z}.", foeAfter: "The enemy pursues to Z{z}.",
    centre: "The enemy controls the Objective: you lose {n} Homefront.", foeCentre: "You control the Objective: the enemy loses {n} Homefront.",
    zero: "Your Homefront is 0. Victory is checked at Assessment.", foeZero: "The enemy\u2019s Homefront is 0. Victory is checked at Assessment."
  };
  var END = null, BOX = null, SHOWN = null;   // END: the round's end being gathered; SHOWN: { round, html, tone } on the screen
  /* one line of Assessment, by its fact */
  function gather(f) {
    var k = factOf(f), v = f.view || {}, me = k.seat === 0, S = SAY, t = END.told;
    if (k.kind === "contest_held") t.contest = S.tied;
    if (k.kind === "homefront_lost" && k.n) {
      if (k.reason === "contest_lost") t.contest = fill(me ? S.lost : S.won, k); else if (k.reason === "centre") t.centre = fill(me ? S.centre : S.foeCentre, k); else return;
      if (me) END.lost = true; else END.won = true;
    }
    if (k.kind === "moved" && k.zones) t[k.how === "pursuit" ? "after" : "back"] = fill(k.how === "pursuit" ? me ? S.after : S.foeAfter : me ? S.back : S.foeBack, { z: me ? v.you.marker : v.bot.marker });   // a retreat of two Zones is told by where it ends
  }
  function ended() {
    var t = END.told, parts = [t.contest, t.back, t.after, t.centre].filter(Boolean), e = END; END = null; if (!parts.length) return;   // nothing changed hands: nothing is said
    show({ round: e.round, tone: e.lost ? "lost" : e.won ? "won" : "", html: "<b>" + esc(fill(SAY.round, { r: e.round })) + "</b> " + parts.map(function (p) { return "<span>" + esc(p) + "</span>"; }).join(" ") });
  }
  function show(x) {
    if (!BOX) { BOX = document.createElement("div"); BOX.id = "s20vEnd"; BOX.setAttribute("role", "status"); document.body.appendChild(BOX); }
    SHOWN = x; BOX.className = x.tone; BOX.innerHTML = x.html; BOX.hidden = false; PLACED = ""; place();
  }
  function hide() { SHOWN = null; if (BOX) BOX.hidden = true; }
  C.end = function () { return SHOWN && BOX && !BOX.hidden ? { round: SHOWN.round, text: BOX.textContent, rect: BOX.getBoundingClientRect(), covers: COVERS } : null; };

  /* its place: where the enemy's Actions are told, at the left edge, or as near to it as it covers no piece, no Base, no button, no marker and
     no word of his question. It moves only when something came to lie under it */
  var PLACED = "", COVERS = 0;
  function rects(q) { return Array.prototype.map.call(document.querySelectorAll(q), function (e) { var r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== "hidden" && (e.textContent.trim() || e.id) ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; }).filter(Boolean); }
  function inTheWay() {
    var R = [], z = window.S19Q && S19Q.plan() && S19Q.plan().strip; try { S19B.info().forEach(function (t) { if (t.r) R.push({ l: t.r.l, t: t.r.t, r: t.r.r, b: t.r.b }); }); } catch (e) { }
    R = R.concat(rects("#s19qBases [data-s19base],#prompt button,#prompt .instr,#s19qSay span,#s20tSay,#s19qPhase,#mtrack,#s19qLog,#s19qMn,#bMenu,#foe,#you,#s19cHand,#ssm:not([hidden]),#s81end:not([hidden]),#s45Paid,#s20wHeld:not([hidden])")); if (z) R.push({ l: z.x0, t: z.y0, r: z.x1, b: z.y1 }); return R;
  }
  function rowWords() { return Array.prototype.map.call(document.querySelectorAll("#s19bField *"), function (e) { return !e.children.length && /^(REAR AREA|FRONTLINE|YOUR )/.test(e.textContent.trim()) ? e.getBoundingClientRect() : null; }).filter(Boolean).map(function (r) { return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }); }
  function box() { var r = BOX.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }
  function shared(a, r) { return Math.max(0, Math.min(a.r, r.r) - Math.max(a.l, r.l)) * Math.max(0, Math.min(a.b, r.b) - Math.max(a.t, r.t)); }
  function place() {
    if (!SHOWN || !BOX || BOX.hidden) return; var hard = inTheWay(), now = box(), W = innerWidth, H = innerHeight, ph = H < 520;
    if (PLACED && now.r <= W && !hard.some(function (r) { return shared(now, r) > 1; })) return; var soft = rowWords(), best = null, step = ph ? 6 : 14, wide = [], one; for (one = ph ? 150 : 260; one <= (ph ? 470 : 900); one += ph ? 20 : 40) wide.push(one); wide.push(W - 12);
    wide.forEach(function (w) {
      BOX.style.maxWidth = Math.round(Math.min(w, W - 12)) + "px"; BOX.style.left = "0px"; BOX.style.top = "0px"; var q = BOX.getBoundingClientRect(), a;
      for (var y = 4; y + q.height <= H - 4; y += step) for (var x = 4; x + q.width <= W - 4; x += step) {
        a = { l: x, t: y, r: x + q.width, b: y + q.height }; var n = hard.reduce(function (m, r) { return m + shared(a, r); }, 0) * 50 + soft.reduce(function (m, r) { return m + shared(a, r); }, 0) * .5 + x * (ph ? .6 : .4) + Math.abs(y + q.height / 2 - H * .32) * .4 + q.height * .3; if (best && n >= best.n) continue;
        best = { n: n, x: x, y: y, w: w };
      }
    });
    if (!best) return; BOX.style.maxWidth = Math.round(Math.min(best.w, W - 12)) + "px"; BOX.style.left = best.x + "px"; BOX.style.top = best.y + "px"; PLACED = best.x + "," + best.y; now = box(); COVERS = Math.round(hard.reduce(function (m, r) { return m + shared(now, r); }, 0));
  }
  C.rects = function () { if (!SHOWN || !BOX || BOX.hidden) return []; var r = BOX.getBoundingClientRect(); return [{ l: r.left, t: r.top, r: r.right, b: r.bottom, acts: true }]; };   // the small panel and the box of the round ask, and keep off it
  /* it goes at his first press while a question of a later round stands. A press that only ends the telling is not that press */
  function pressed(e) { if (!SHOWN || !C.on() || e.isTrusted === false && !e.detail) return; var g = G(); if (asking() && g.view && (SHOWN.once || g.view.round > SHOWN.round)) hide(); }
  document.addEventListener("pointerdown", pressed, true); document.addEventListener("keydown", pressed, true);
  setInterval(function () { try { if (SHOWN && !C.on()) return hide(); place(); } catch (e) { if (window.console) console.error(e); } }, 200);
  addEventListener("resize", function () { PLACED = ""; setTimeout(place, 60); });

  // ---------------------------------------------------------------- 2. the big word of a step: only where the step lasts, and never into the next step
  var STEPS = { Command: 1, Operations: 1, Sustainment: 1, Assessment: 1 };
  function lasts(phase) { var q = G().queue || [], n = 0, i, p; for (i = 0; i < q.length; i++) { p = stepOf(q[i]); if (p && p !== phase) break; n += S45W.length(q[i]); } return n >= .9; }
  (function word() {
    var op = window.SS && SS.op; if (!op || !op.banner) return void setTimeout(word, 200); var was = op.banner;
    op.banner = function (big, small) { if (C.on() && STEPS[big] && !lasts(big)) return; return was(big, small); };
  })();
  function wordOver(f) { var b = $("banner"), p = stepOf(f), w = b && b.firstChild && b.firstChild.textContent; if (p && b && STEPS[w] && w !== p) b.classList.remove("on"); }

  // ---------------------------------------------------------------- the lines, as they are told
  var ZERO = {};
  if (window.SSHooks) {
    SSHooks.on("frame", function (d) {
      if (!C.on()) return; var f = d.frame || {}, k = factOf(f), p = stepOf(f); if (((f.fx || {}).kind) === "undo") { END = null; return hide(); }
      wordOver(f); if (p === "Assessment" && !END) END = { round: f.view.round, told: {} };
      if (END && !p) gather(f); if (END && (p === "Sustainment" || k.kind === "round_begins")) ended();
      if (k.kind === "homefront_lost" && k.now === 0 && !END && !ZERO[k.seat]) { ZERO[k.seat] = 1; show({ round: f.view.round, once: true, tone: k.seat === 0 ? "lost" : "won", html: "<span>" + esc(k.seat === 0 ? SAY.zero : SAY.foeZero) + "</span>" }); }
    });
    SSHooks.on("start", function () { END = null; ZERO = {}; hide(); }); SSHooks.on("over", function () { END = null; hide(); }); SSHooks.on("pending", function () { setTimeout(place, 30); });
  }

  // ---------------------------------------------------------------- 3. the tie (rulebook 4.5R, 1.3): the more forward Force Marker, and only then a draw
  var TIE = C.tie = { ends: "Ends after round {last}: more Homefront wins; if tied, the more forward Force Marker.", last: "Last round: after it, more Homefront wins; if tied, the more forward Force Marker.", ways_end: "That side loses. Both at once: more Homefront wins; if tied, the more forward Force Marker." };
  if (window.S81End && S81End.text) Object.keys(TIE).forEach(function (k) { var old = S81End.text[k]; Object.defineProperty(S81End.text, k, { configurable: true, enumerable: true, get: function () { return C.on() ? TIE[k] : old; }, set: function (v) { old = v; } }); });   // today's game reads its own words

  // ---------------------------------------------------------------- 4. the word of a strike: a battery's calls, for cannon, rocket and surface-to-surface missile units alone
  var BATTERY = C.battery = {
    "US-G1T9-004": "155mm Paladin Fires Battalion", "US-G2T8-007": "HIMARS Fires Brigade", "US-G3T6-025": "PrSM Long-Range Fires Brigade", "DON-G1T9-005": "2S19 Msta-S Artillery Battalion",
    "AUS-G1T9-005": "AS9 Huntsman Artillery Battalion", "AUS-G2T7-023": "StrikeMaster NSM Coastal-Land Brigade", "ARI-G1T9-006": "Concealed Rocket-Artillery Battalion" };
  C.strike = function (u, at, stopped) { return !BATTERY[(u || {}).id] ? "" : at === "shot" ? "SHOT" : stopped ? "" : "SPLASH"; };   // "": no word; the number at the card tells the hit, and a canceled attack has its own plate

  // ---------------------------------------------------------------- 5. the enemy's cards in the small panel
  /* played, answered with, put on the Mission Track, revealed, tucked beneath another or thrown in as a GUARD: the card's picture, its name and its one line */
  var LABEL = C.labels = { played: "Effect played", track_put: "On the Mission Track", reaction_played: "Response", reacted: "Response", revealed: "Revealed", upgraded: "Upgraded", cover: "GUARD" };
  var LINE = { reaction_played: /Response/, reacted: /Response/, cover: /GUARD/ };
  C.card = function (f) {
    var k = factOf(f), c = k.seat === 1 && LABEL[k.kind] && k.how !== "named" && !k.bonus && S45.data && S45.data.printed[k.card]; if (!C.on() || !c) return null;
    var all = c.abilities || [], own = all.filter(function (a) { return !a.attached; }), one = (LINE[k.kind] ? all.filter(function (a) { return LINE[k.kind].test(a.timing || "") || LINE[k.kind].test(a.text.split(" \u2014 ")[0]); }) : own)[0] || (LINE[k.kind] ? null : all[0]);
    return { kind: /reac|cover/.test(k.kind) ? "reaction" : "effect", name: c.name, owner: "The enemy", verb: "plays", ability: "", label45: LABEL[k.kind], line45: one ? one.text : f.text, id45: k.card, unit45: k.unit };
  };

  // ---------------------------------------------------------------- 6. what an ambush takes, on each card it hits, while the question of the Force Marker stands
  var LAYER = null, KEY = "";
  function ambushed() { var g = G(), p = g && g.pend, x = C.on() && asking() && p.kind === "maneuver" && (p.x || []).map(function (q) { return q && q.ambushed; }).filter(Boolean)[0]; return x || null; }
  C.takes = function (u) { return [["TAKES " + (u[1] - u[2]), ""]].concat(u[2] > 0 ? [] : [["LOST", "x"]]); };
  function signs() {
    var a = ambushed(), h = ""; if (!a) { if (KEY) { KEY = ""; LAYER.innerHTML = ""; } return; } if (!LAYER) { LAYER = document.createElement("div"); LAYER.id = "s20vSigns"; LAYER.setAttribute("aria-hidden", "true"); document.body.appendChild(LAYER); }
    var list = a.units.map(function (u) { var s = [window.S45N && S45N.box(u[3]), C.takes(u)]; s.uid = u[3]; return s; }).filter(function (s) { return s[0]; }), now = JSON.stringify(list) + innerWidth; if (now === KEY || !list.length) return;   // its place: by the one rule for all signs (99_zzzz_s20v_f.js)
    var q = S45T.lay(list); LAYER.style.setProperty("--sf", q.f.toFixed(2)); h = q.out.map(function (e) { return S45VF.html(e, S45.esc); }).join(""); KEY = now; LAYER.innerHTML = h;
  }
  setInterval(function () { try { signs(); } catch (e) { if (window.console) console.error(e); } }, 80); if (window.SSHooks) SSHooks.on("pending", function () { setTimeout(signs, 0); });
})();
