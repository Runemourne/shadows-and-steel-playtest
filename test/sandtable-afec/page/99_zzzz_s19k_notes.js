/* Sprint 19, package S3u (ui-frontend, number 99_zzzz_s19k): the project lead's second notes on the sideways table.
   docs/plans/sprint19/briefs/Brief_S19_S3u_His_Second_Notes_v0.1.md (his words: docs/plans/Decision_Register_Draft_Entries_v0.2.md,
   entry S). Acts only while the sideways table is on (S19A.on(), the switch ?sideways=1); with the switch off it sets nothing and draws
   nothing. The look is page/99_zzzz_s19k_notes.css. It calls two names the page gives (window.SS.op.banner, the page's own banner, and
   window.S19B.info, the tokens' places), each found by a browser run first (docs/plans/sprint19/build/s3u_runs/s3u_probe.js).

   1. A card moment (page/20_moments.js, #ssm) opens whole inside the field. Its own placing measures room from the upright page's
      anchors (the top bar's foot, the panel's highest button, the hand's handle bar); on the sideways table those stand in the side
      columns, so the room it found was a few pixels, or less than nothing, and the panel opened as a thin bar. Here it is placed again,
      each time it opens or is placed, in the field's own box, with the moments lane's own rules for the picture and the scroll.
   2. The banner (#banner) is the top layer (the css). At the start of each phase (Command, Operations, Sustainment, Assessment: the
      words the step heading prints) the page's own banner shows the phase's name, after any banner still showing, as the round's does.
      It takes no press (the banner never does) and follows the page's Reduced motion as the round's banner does (it is the same call).
      The opponent's name shown at the start (page/99_y_random.js) is taken down after two seconds under Reduced motion, as the
      round's banner is; it had stayed over the field (S3t's worst fault).
   3. At a Ready or Repair question the list of answers (Ready all, Ready X · N Supply) shows in the right column, not behind More; a
      long list scrolls inside the column (the css, by the class s19kList on #prompt).
   4. While a unit is chosen and its targets carry the word TARGET, each target also carries the released game's reticle (battle.js
      retT: an orange ring, four ticks, a glow), drawn over the token's picture only, so it covers no number and not the name.
   7a. More opens the panel at its first line.
   window.S19_ON counts each time this acts. S19K.info() tells a proof what is drawn and where. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  var $ = function (id) { return document.getElementById(id); };
  function on() { try { return !!(window.S19A && S19A.on()); } catch (e) { return false; } }
  function act() { window.S19_ON += 1; }
  var K = window.S19K = { placed: 0, phases: [], rets: 0, lists: 0, lastPlace: null, reveals: 0, tops: 0 };

  // ---- 1. the card moment, whole inside the field
  var placing = false, mo = null;
  function placeMoment() {
    var P = $("ssm"), F = $("s19bField"); if (!on() || !P || P.hidden || !F) return;
    var f = F.getBoundingClientRect(); if (!f.width || !f.height) return;
    placing = true; act(); K.placed++;
    var b0 = P.getBoundingClientRect();
    K.lastPlace = { before: { top: P.style.top, maxHeight: P.style.maxHeight, h: Math.round(b0.height), cls: P.className } };
    var pad = 8, x0 = f.left + pad, x1 = f.right - pad, y0 = f.top + pad, y1 = f.bottom - pad, wd = Math.min(x1 - x0, 640), room = y1 - y0, sh = room < 220, img = $("ssmImg"), ln = $("ssmTx");
    P.style.left = Math.round(x0 + (x1 - x0 - wd) / 2) + "px"; P.style.width = Math.round(wd) + "px"; P.style.top = Math.round(y0) + "px"; P.style.height = "auto"; P.style.maxHeight = Math.round(room) + "px";
    P.classList.toggle("short", sh); P.classList.remove("noimg");
    if (img) img.style.height = Math.round(Math.max(60, Math.min(room - 16, (wd * (sh ? .28 : .42)) * 480 / 280, 420))) + "px";
    var over = false; if (ln) { ln.scrollTop = 0; over = ln.scrollHeight > ln.clientHeight + 1; if (over) { P.classList.add("noimg"); over = ln.scrollHeight > ln.clientHeight + 1; } }
    P.classList.toggle("scroll", over); if (window.SSMoments) SSMoments.scrollNeeded = over;
    var ph = P.getBoundingClientRect().height; if (ph < room) P.style.top = Math.round(y0 + (room - ph) / 2) + "px";
    var q = P.getBoundingClientRect(); K.lastPlace.after = { l: Math.round(q.left), t: Math.round(q.top), r: Math.round(q.right), b: Math.round(q.bottom) };
    if (mo) mo.takeRecords(); placing = false;
  }
  function watchMoment() {
    var P = $("ssm"); if (!P || mo || !window.MutationObserver) return;
    mo = new MutationObserver(function () { if (!placing && on() && !P.hidden) placeMoment(); });
    mo.observe(P, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
  }
  addEventListener("resize", function () { setTimeout(placeMoment, 0); });

  // ---- 2. the banner at each phase's start
  var PHASES = { Command: 1, Operations: 1, Sustainment: 1, Assessment: 1 }, lastKey = "", phT = null;
  function phaseNow() { var G = window.SS && SS.G; if (!G || !G.view || !G.info || G.over) return null; var sn = G.stepNow;
    /* the step the heading prints, only once it belongs to this round (the view turns to the next round while its phase still reads the
       last one's Assessment) */
    var ph = sn && sn.round === G.view.round ? sn.phase : null; return PHASES[ph] ? { round: G.view.round, last: G.view.last, phase: ph, key: G.view.round + "|" + ph } : null; }
  function bannerLeft() { var L = window.SS_BANNERS || [], b = $("banner"), x = L[L.length - 1]; if (!b || !b.classList.contains("on")) return 0;
    if (b.dataset.y99 === "reveal") return 300;   // the opponent's name (page/99_y_random.js) is not in the page's list of banners: wait it out
    if (!x) return 0;
    var G = SS.G, dur = (G && G.rm) || document.documentElement.classList.contains("rm") ? 2000 : 1500; return Math.max(0, dur + 120 - (Date.now() - x.t)); }
  function showPhase() { phT = null; if (!on()) return; var p = phaseNow(), G = SS.G; if (!p || p.key !== lastKey || G.skip || G.dirQuiet || G.replay) return;
    var left = bannerLeft(); if (left > 0) { phT = setTimeout(showPhase, left); return; }
    if (!(SS.op && typeof SS.op.banner === "function")) return; act(); K.phases.push({ phase: p.phase, round: p.round, t: Date.now() }); K.phases = K.phases.slice(-20);
    SS.op.banner(p.phase, "Round " + p.round + " of " + p.last); }
  function phaseTick() { if (!on()) { lastKey = ""; return; } var p = phaseNow(); if (!p) return; if (p.key === lastKey) return; lastKey = p.key; if (phT) clearTimeout(phT); phT = setTimeout(showPhase, 60); }
  // the opponent's name shown as the match begins: down after two seconds under Reduced motion, as the round's banner is
  var revT = null;
  function revealTick() { var b = $("banner"); if (!on() || !b) return; var rm = document.documentElement.classList.contains("rm");
    if (rm && b.dataset.y99 === "reveal" && b.classList.contains("on")) { if (!revT) { var tx = b.textContent; revT = setTimeout(function () { revT = null;
      if (b.dataset.y99 === "reveal" && b.classList.contains("on") && b.textContent === tx) { act(); K.reveals++; b.classList.remove("on"); delete b.dataset.y99; b.classList.remove("y99long"); } }, 2000); } } }

  // ---- 3. the Ready and Repair answers in the column
  function listTick() { var p = $("prompt"); if (!p) return; var G = window.SS && SS.G, k = G && G.pend && G.pend.kind;
    var want = on() && (k === "ready" || k === "ready_select") && !!p.querySelector(".pwrap > .pbody .rlist");
    if (want !== p.classList.contains("s19kList")) { if (want) { act(); K.lists++; } p.classList.toggle("s19kList", want); }
    if (!want) { p.classList.remove("s19kLow"); K.lowN = null; return; }
    /* once per question (and after a resize): does the list's first answer stand whole inside the panel? If not, it goes under the
       action button, over the hand, down to the column's foot */
    var key = G.pend.n + "|" + innerWidth + "x" + innerHeight; if (K.lowN === key) return; K.lowN = key;
    p.classList.remove("s19kLow"); var b = p.querySelector(".rlist button"), pr = p.getBoundingClientRect(), q = b && b.getBoundingClientRect();
    var a = p.querySelector(".s19cAct"), ar = a && a.getClientRects().length ? a.getBoundingClientRect() : null, hd = $("s19cHand"), hr = hd && hd.getClientRects().length ? hd.getBoundingClientRect() : null;
    if (!q || (q.top >= pr.top - 1 && q.bottom <= pr.bottom + 1) || !ar) return;
    var top = Math.round(Math.max(ar.bottom, pr.bottom) + 4), foot = Math.round(hr ? Math.max(hr.bottom, top + 88) : innerHeight - 4);
    act(); p.style.setProperty("--s19k-lT", top + "px"); p.style.setProperty("--s19k-lH", Math.max(88, foot - top) + "px"); p.classList.add("s19kLow"); }

  // ---- 4. the reticle over each target
  var NS = "http://www.w3.org/2000/svg", retKey = "";
  function retLayer() { var el = $("s19kRet"); if (!el) { el = document.createElement("div"); el.id = "s19kRet"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); } return el; }
  function retTick() {
    var el = $("s19kRet"); if (!on()) { if (el) el.innerHTML = ""; retKey = ""; return; }
    var plates = Array.prototype.filter.call(document.querySelectorAll("#tplates span"), function (s) { return s.getClientRects().length; });
    if (!plates.length) { if (el && el.firstChild) el.innerHTML = ""; retKey = ""; return; }
    var toks = (window.S19B && S19B.info) ? S19B.info() : [], list = [];
    plates.forEach(function (s) { var q = s.getBoundingClientRect(), px = parseFloat(s.style.left), py = parseFloat(s.style.top);
      var t = toks.filter(function (o) { return o.r && ((o.t && o.t.h) || o.type === "base") && Math.abs((o.r.l + o.r.r) / 2 - px) < 3 && Math.abs(o.r.b + 2 - py) < 4; })[0]; if (t) list.push(t); });
    var key = list.map(function (t) { return t.uid + ":" + [t.r.l, t.r.t, t.r.r, t.r.b].map(Math.round).join(","); }).join("|");
    if (key === retKey) return; retKey = key; el = retLayer(); el.innerHTML = ""; if (!list.length) return; act(); K.rets++;
    list.forEach(function (o) {
      if (!o.t || !o.t.h) return baseRet(el, o);
      var r = o.r, t = o.t, k = (r.b - r.t) / t.h, top = r.t + (t.nameH + 1) * k, ph = t.picH * k, cx = t.f45 ? r.l + t.f45.pw / 2 * k : (r.l + r.r) / 2, cy = top + ph / 2, sw = 3;
      var hw = t.f45 ? t.f45.pw / 2 * k : (r.r - r.l) / 2, R = Math.max(5, Math.min(ph / 2 - sw / 2 - .5, hw - 8)), hx = Math.min(R * 1.45, hw - 3);
      var box = document.createElement("div"); box.className = "s19kR"; box.dataset.uid = o.uid;
      var L = Math.floor(r.l), T = Math.floor(top), W = Math.ceil(r.r) - L, H = Math.max(1, Math.round(ph));
      box.style.left = L + "px"; box.style.top = T + "px"; box.style.width = W + "px"; box.style.height = H + "px";
      box.dataset.ring = JSON.stringify({ t: +(cy - R - sw / 2).toFixed(1), b: +(cy + R + sw / 2).toFixed(1), l: +(cx - hx).toFixed(1), r: +(cx + hx).toFixed(1) });
      var svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      var x = cx - L, y = cy - T, d = "M" + (x - hx) + " " + y + "H" + (x - R * .55) + "M" + (x + R * .55) + " " + y + "H" + (x + hx) + "M" + x + " " + (y - R * .95) + "V" + (y - R * .5) + "M" + x + " " + (y + R * .5) + "V" + (y + R * .95);
      [["k", sw + 2], ["c", sw]].forEach(function (a) { var g = document.createElementNS(NS, "g"); g.setAttribute("class", a[0]);
        var c = document.createElementNS(NS, "circle"); c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", R); c.setAttribute("stroke-width", a[1]); g.appendChild(c);
        var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("stroke-width", a[1]); g.appendChild(p); svg.appendChild(g); });
      box.appendChild(svg); el.appendChild(box); });
  }

  /* a Base as the target: its tile carries its name and numbers edge to edge, so the reticle stands around the tile, outside it: the
     ring as a frame 3 px out, the four ticks pointing in at the middle of each side, stopping short of the tile */
  function baseRet(el, o) {
    var r = o.r, g = 9, sw = 3, L = Math.floor(r.l - g), T = Math.floor(r.t - g), W = Math.ceil(r.r + g) - L, H = Math.ceil(r.b + g) - T, x0 = r.l - L, y0 = r.t - T, x1 = r.r - L, y1 = r.b - T, o3 = 3 + sw / 2;
    var box = document.createElement("div"); box.className = "s19kR base"; box.dataset.uid = o.uid;
    box.style.left = L + "px"; box.style.top = T + "px"; box.style.width = W + "px"; box.style.height = H + "px";
    box.dataset.ring = JSON.stringify({ t: +(r.t - o3 - sw / 2).toFixed(1), b: +(r.b + o3 + sw / 2).toFixed(1), l: +(r.l - o3 - sw / 2).toFixed(1), r: +(r.r + o3 + sw / 2).toFixed(1), base: 1 });
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = "M" + cx + " 0V" + (y0 - o3) + "M" + cx + " " + H + "V" + (y1 + o3) + "M0 " + cy + "H" + (x0 - o3) + "M" + W + " " + cy + "H" + (x1 + o3);
    [["k", sw + 2], ["c", sw]].forEach(function (a) { var gg = document.createElementNS(NS, "g"); gg.setAttribute("class", a[0]);
      var q = document.createElementNS(NS, "rect"); q.setAttribute("x", x0 - o3); q.setAttribute("y", y0 - o3); q.setAttribute("width", x1 - x0 + 2 * o3); q.setAttribute("height", y1 - y0 + 2 * o3); q.setAttribute("rx", 6); q.setAttribute("stroke-width", a[1]); gg.appendChild(q);
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("stroke-width", a[1]); gg.appendChild(p); svg.appendChild(gg); });
    box.appendChild(svg); el.appendChild(box);
  }

  // ---- 7a. More opens the panel at its first line
  document.addEventListener("click", function (e) { var m = e.target.closest && e.target.closest("#prompt .pmore"); if (!m || !on()) return;
    [0, 60, 250].forEach(function (ms) { setTimeout(function () { var p = $("prompt"), b = p && p.querySelector(".pwrap > .pbody"); if (!p || !p.classList.contains("s19bOpen") || !b) return; if (b.scrollTop || p.scrollTop) { act(); b.scrollTop = 0; p.scrollTop = 0; } }, ms); }); });

  function tick() { watchMoment(); try { phaseTick(); } catch (e) { } try { revealTick(); } catch (e) { } try { listTick(); } catch (e) { } try { retTick(); } catch (e) { } }
  setInterval(tick, 120);
  if (window.SSHooks) { SSHooks.on("pending", function () { setTimeout(tick, 0); }); SSHooks.on("frame", function () { setTimeout(tick, 0); }); }

  K.info = function () {
    var R = function (e) { if (!e || !e.getClientRects().length) return null; var q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
    return { on: on(), placed: K.placed, lastPlace: K.lastPlace, phases: K.phases.slice(), rets: Array.prototype.map.call(document.querySelectorAll("#s19kRet .s19kR"), function (e) { return { uid: e.dataset.uid, box: R(e), ring: JSON.parse(e.dataset.ring || "null") }; }),
      list: !!document.querySelector("#prompt.s19kList"), reveals: K.reveals };
  };
})();
