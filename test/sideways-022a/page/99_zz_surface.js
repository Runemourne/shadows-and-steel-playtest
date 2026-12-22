// Sprint 16, package 25 (ui-frontend, number 99_zz; fault F31, the table that turns white; marks docs/plans/sprint16/build_marks.md,
// "Package 25", S-2 to S-7). When the browser stops drawing the table (it takes away the page's 3D drawing surface), the page says so
// over the table, in plain words, and:
//   - when the browser gives the surface back, the table is drawn again by itself (three.js does that) with its own haze colour put
//     back, and the notice goes away (S-3);
//   - when it has not come back after about 5 seconds, the notice offers one button that makes a fresh surface behind the old one and
//     draws the match on it, without reloading the page (S-4; window.SS.zzs.fresh, by patches_99_zz_surface.py);
//   - when no fresh surface can be made either, the notice says reloading the page is the way out and that the match will be lost,
//     with one button that reloads (S-5).
// It listens for the surface's own two events (webglcontextlost, webglcontextrestored) on the table's canvas and does nothing
// else: no work in the page's frame loop, and no timer while the table is drawn (S-6). Every word is
// docs/plans/sprint16/words/surface_words.json's, put in at stage time (window.ZZS_WORDS, by patches_99_zz_surface.py).
// The old canvas #gl stays where it is and keeps every touch the page listens for; a fresh surface is a canvas behind it.
(function () {
  "use strict";
  window.ZZS_WORDS = {"notice": {"fail": "Your browser will not draw the table on this page. To play on, reload the page. This match will be lost.", "fail_button": "RELOAD THE PAGE", "lost": "Your browser stopped drawing the table. Your match is still running. The table should come back by itself.", "offer": "The table has not come back by itself. Your match is still running. Press DRAW THE TABLE AGAIN to try once more.", "offer_button": "DRAW THE TABLE AGAIN"}};
  var $ = function (id) { return document.getElementById(id); };
  var S = { lost: false, at: 0, phase: "", clear: null, wait: 0, poll: 0, fresh: 0, runs: 0, events: [] };
  var AVOID = ["top", "me", "hand", "prompt", "mtrack", "route", "tools", "phase", "wint"];   // the bars, the hand, the trainer's note, the Mission Track, the Zone markers, the corner buttons
  function W(k) { var d = window.ZZS_WORDS, n = d && d.notice; return n && n[k] ? n[k] : ""; }
  function api() { return window.SS && window.SS.zzs; }
  function shown(e) { if (!e) return false; var r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; var cs = getComputedStyle(e); return cs.display !== "none" && cs.visibility !== "hidden" && +cs.opacity > 0; }
  // the table is in view: a match is on, and neither the menus' cover nor the Debrief stands over it
  function tableUp() { var G = window.SS && window.SS.G; if (!G || !G.view) return false; return !shown($("cover")) && !shown($("debrief")); }

  var box = null;
  function build() {
    if (box) return box;
    box = document.createElement("div"); box.id = "zzs"; box.className = "k88-dialog zzs"; box.hidden = true;
    box.setAttribute("role", "status"); box.setAttribute("aria-live", "assertive");
    box.innerHTML = '<div class="k88-dbody"><p id="zzsLine"></p><div class="k88-dbtns"><button type="button" id="zzsGo" class="k88-btn" hidden></button></div></div>';
    document.body.appendChild(box);
    $("zzsGo").addEventListener("click", function () { if (S.phase === "offer") fresh(); else if (S.phase === "fail") { try { location.reload(); } catch (e) { } } });
    return box;
  }
  function rect(e) { var r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }
  function hits(a, b) { return a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b; }
  // where the notice stands: over the table, clear of the two bars, the hand, the trainer's note and the track (S-2)
  function place() {
    if (!box || box.hidden) return;
    var vw = innerWidth, vh = innerHeight, w0 = Math.min(560, vw - 16), obs = [], best = null, w = w0;
    AVOID.forEach(function (id) { var e = $(id); if (shown(e)) obs.push(rect(e)); });
    box.style.left = "0px"; box.style.top = "0px";
    // the widest that stands clear, narrowing in steps (on a phone the track and the zone markers flank the table)
    for (var k = 0; k < 4 && !best; k++) {
      w = Math.max(260, Math.round(w0 * (1 - k * .12))); box.style.width = w + "px";
      var h = box.offsetHeight, xs = [Math.round((vw - w) / 2), 8, Math.round(vw - w - 8)];
      for (var y = 8; y + h <= vh - 8 && !best; y += 6) for (var i = 0; i < xs.length && !best; i++) {
        var a = { l: xs[i], t: y, r: xs[i] + w, b: y + h };
        if (!obs.some(function (o) { return hits(a, o); })) best = a;
      }
    }
    if (!best) { w = w0; box.style.width = w + "px"; var tb = $("top"), y0 = shown(tb) ? rect(tb).b + 8 : 8; best = { l: Math.round((vw - w) / 2), t: y0 }; box.dataset.fit = "over"; } else box.dataset.fit = "clear";
    box.style.left = best.l + "px"; box.style.top = best.t + "px";
  }
  function show(phase) {
    build(); S.phase = phase;
    $("zzsLine").textContent = W(phase);
    var b = $("zzsGo"), k = phase === "offer" ? "offer_button" : phase === "fail" ? "fail_button" : "";
    b.hidden = !k || !W(k); b.textContent = k ? W(k) : "";
    box.dataset.phase = phase; sync();
  }
  function hide() { S.phase = ""; if (box) { box.hidden = true; box.dataset.phase = ""; } }
  // while the table is lost (and only then), every half second: the notice stands while the table is in view
  function sync() {
    S.runs++;
    if (!box || !S.phase) return;
    var up = tableUp(); if (box.hidden === up) { box.hidden = !up; if (up) place(); }
  }
  function startPoll() { if (!S.poll) S.poll = setInterval(sync, 500); }
  function stopPoll() { if (S.poll) clearInterval(S.poll); S.poll = 0; }

  function onLost(e) {
    S.events.push("lost " + Math.round(performance.now()));
    if (S.lost) return; S.lost = true; S.at = Date.now();
    try { var r = api() && api().r(); if (r && window.THREE) S.clear = [r.getClearColor(new window.THREE.Color()).getHex(), r.getClearAlpha()]; } catch (x) { }
    show("lost"); startPoll();
    clearTimeout(S.wait); S.wait = setTimeout(function () { if (S.lost) show("offer"); }, 5000);
  }
  function onBack() {
    S.events.push("back " + Math.round(performance.now()));
    clearTimeout(S.wait); S.lost = false; stopPoll();
    // three.js draws the table again by itself; it starts again with a black clear colour, so the table's haze is put back
    try { var r = api() && api().r(); if (r && S.clear) r.setClearColor(S.clear[0], S.clear[1]); } catch (x) { }
    hide();
  }
  function watch(cv) { cv.addEventListener("webglcontextlost", onLost, false); cv.addEventListener("webglcontextrestored", onBack, false); }

  // S-4: a fresh surface behind the old canvas; the old one (and its touches) stays, see-through
  function fresh() {
    var a = api(), old = $("gl"); if (!a || !a.fresh || !old) { show("fail"); return false; }
    var prev = $("zzsGl"), cv = document.createElement("canvas"); cv.className = "zzs-gl";
    if (prev) prev.id = "";
    cv.id = "zzsGl"; old.parentNode.insertBefore(cv, old);
    try { a.fresh(cv); } catch (e) {
      cv.remove(); if (prev) prev.id = "zzsGl";
      try { console.warn("99_zz_surface: no fresh surface", e && e.message); } catch (x) { }
      clearTimeout(S.wait); show("fail"); return false;
    }
    if (prev) prev.remove();
    S.fresh++; old.classList.add("zzs-gone"); watch(cv);
    clearTimeout(S.wait); S.lost = false; stopPoll(); hide();
    return true;
  }

  function start() { var cv = $("gl"); if (!cv) return; watch(cv); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  addEventListener("resize", function () { if (S.phase) place(); });
  window.ZZSurface = { state: function () { return { lost: S.lost, phase: S.phase, fresh: S.fresh, runs: S.runs, poll: !!S.poll, events: S.events.slice(), shown: !!box && !box.hidden }; }, words: function () { return window.ZZS_WORDS; }, place: place };
})();
