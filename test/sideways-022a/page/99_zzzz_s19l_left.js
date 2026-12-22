/* Sprint 19, package S3v (ui-frontend, number 99_zzzz_s19l): what is left from the project lead's two plays of the sideways table.
   docs/plans/sprint19/briefs/Brief_S19_S3v_What_Is_Left_From_His_Plays_v0.1.md (his words: docs/plans/Decision_Register_Draft_Entries_v0.2.md,
   entries R, S and V). Acts only while the sideways table is on (S19A.on(), the switch ?sideways=1); with the switch off it sets nothing,
   draws nothing and asks the session nothing. The look is page/99_zzzz_s19l_left.css. It calls names the page gives, each seen in a browser
   run first (docs/plans/sprint19/build/s3v_runs/s3v_probe.js): window.SS.api (the page's own request to the session, here only
   "/play/state", which reads and changes nothing), window.SS.G (the game as the page holds it: pend, view, heldAtk, lastAtk, canUndo,
   landing, playing) and window.S19B.info (the tokens' places on the screen).

   1. Ready's first answer whole on a phone: where the Ready or Repair list stands under the action button (S3u's s19kLow), the line
      "You have N Supply" goes under the list instead of over it (the css), so the first answer starts the list. Nothing is hidden.
   2. Nothing covers the panel's words: where the pinned "?" press stands over the panel's first lines, a spacer of its size is floated
      at the top right of the panel's words, so they wrap round the press.
   3. A played Effect's picture (the dragged card, #dragGhost, left where it was let go on the Mission Track) is taken down while the card
      moment's panel (#ssm) is up. No drag can start while a moment is up (page/20_moments.js takes every press then).
   4. Undo says why when it is locked. Only while the game plays the rule undo_vs_computer (the session then adds state()["undo_locked"]:
      the words, or null): when Undo is locked the page draws no Undo; here a greyed Undo stands where the page's own would, and the
      session's words, as given, stand beside or under it. With the rule off the session sends no such key and nothing here acts.
   5. The Force Marker drags along the Terrain Card (the Zones across the field, left to right). At a Maneuver question, pressing on your
      marker's Zone and letting go on another Zone answers with the move that reaches it, as its button does (the button is pressed);
      let go anywhere else, or on a Zone no answer reaches, and nothing changes.
   6. A glowing unit drags onto the attack to react. At a Reaction or Support question, a unit that one of the answers names can be
      dragged onto the engagement (the attacking unit, the attacked one, or the arrow between them); letting go there gives that answer
      (its button is pressed). Let go anywhere else and nothing changes. A tap still opens the card, as before.
   window.S19_ON counts each time this acts. S19L.info() tells a proof what is drawn and where. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  var $ = function (id) { return document.getElementById(id); };
  function on() { try { return !!(window.S19A && S19A.on()); } catch (e) { return false; } }
  function act() { window.S19_ON += 1; }
  function G() { return window.SS && SS.G; }
  function R(e) { if (!e || !e.getClientRects().length) return null; var q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; }
  var L = window.S19L = { spacers: 0, ghostsDown: 0, undoDrawn: 0, locked: undefined, lockedN: null, drags: [], low: 0 };

  // ---- 1. the Ready or Repair list under the action button starts at its first answer (the css); at each new question it is at its top
  function lowTick() { var p = $("prompt"), g = G(); if (!p || !g || !g.pend) return; if (!p.classList.contains("s19kLow")) return;
    var key = g.pend.n; if (L.lowKey === key) return; L.lowKey = key; var b = p.querySelector(".pwrap > .pbody"); if (b) { b.scrollTop = 0; act(); L.low++; } }

  // ---- 2. the "?" press never stands over the panel's words
  function spacerTick() {
    var p = $("prompt"), b = p && p.querySelector(".pwrap > .pbody"), sp = $("s19lQ"), h = $("pHint");
    var hr = R(h), br = R(b);
    /* an answer's button drawn the panel's full width (a long answer) under the "?": it keeps clear of the press, as the others do
       (the class stays until the page draws the buttons again) */
    if (on() && hr && p) Array.prototype.forEach.call(p.querySelectorAll(".pfoot .btns > button"), function (x) {
      if (x === h || x.classList.contains("s19cAct") || x.classList.contains("s19lNarrow")) return; var q = R(x);
      if (q && q.l < hr.r - 1 && q.r > hr.l + 1 && q.t < hr.b - 1 && q.b > hr.t + 1) { x.classList.add("s19lNarrow"); act(); L.narrowed = (L.narrowed || 0) + 1; } });
    var want = on() && hr && br && !p.classList.contains("s19bOpen") && hr.b > br.t + 1 && hr.t < br.b && hr.l < br.r && hr.r > br.l;
    if (!want) { if (sp && sp.parentNode) sp.parentNode.removeChild(sp); return; }
    if (!sp || sp.parentNode !== b) { if (sp && sp.parentNode) sp.parentNode.removeChild(sp); sp = document.createElement("div"); sp.id = "s19lQ"; sp.setAttribute("aria-hidden", "true"); b.insertBefore(sp, b.firstChild); act(); L.spacers++; }
    else if (b.firstChild !== sp) b.insertBefore(sp, b.firstChild);
    var w = Math.max(0, Math.ceil(br.r - hr.l + 4)), top = sp.getBoundingClientRect().top, ht = Math.max(0, Math.ceil(hr.b - top + 4));
    if (sp.style.width !== w + "px") sp.style.width = w + "px"; if (sp.style.height !== ht + "px") sp.style.height = ht + "px";
  }

  // ---- 3. the dragged card's picture is taken down while a card moment is up
  function ghostTick() { var P = $("ssm"), d = $("dragGhost"), g = G(); if (!on() || !P || P.hidden || !d || (g && g.landing)) return;
    if (d.style.display !== "none" && getComputedStyle(d).display !== "none") { d.style.display = "none"; act(); L.ghostsDown++; } }

  // ---- 4. the greyed Undo and the session's words
  function askLock() {   // the session's words, read once per question (the request reads only)
    var g = G(); if (!on() || !g || !g.pend || !window.SS || typeof SS.api !== "function") return;
    var n = g.pend.n; if (L.lockedN === n && !L.again) return; L.lockedN = n; L.again = false;
    SS.api("/play/state", { since: 1e9 }).then(function (d) { var s = d && d.game; if (!s) return;
      L.locked = Object.prototype.hasOwnProperty.call(s, "undo_locked") ? s.undo_locked : undefined; L.canUndo = !!s.can_undo; undoTick(); }, function () { });
  }
  function undoTick() {
    var g = G(), mine = document.querySelector("#pUndo[data-s19l]"), why = $("s19lWhy"), btns = document.querySelector("#prompt .pfoot > .btns");
    var own = document.querySelector("#pUndo:not([data-s19l])");
    var want = on() && g && g.pend && !g.playing && !g.over && !g.canUndo && !own && typeof L.locked === "string" && L.locked && L.lockedN === g.pend.n && !!btns;
    var row = $("s19lUndoRow");
    if (!want) { [mine, why, row].forEach(function (x) { if (x && x.parentNode) x.parentNode.removeChild(x); }); return; }
    /* where the page's own Undo stands: in the buttons' row; in the panel opened by More (a phone, where the row lies under the action
       button), at the top of the opened panel's words, under SHUT */
    var p = $("prompt"), body = p.querySelector(".pwrap > .pbody"), host = btns;
    if (p.classList.contains("s19bOpen") && body) {
      if (!row || row.parentNode !== body) { if (row && row.parentNode) row.parentNode.removeChild(row); row = document.createElement("div"); row.id = "s19lUndoRow"; }
      var sh = $("s19jShut"), at = sh && sh.parentNode === body ? sh.nextSibling : body.firstChild; if (row.parentNode !== body || (row.previousSibling !== sh && sh && sh.parentNode === body)) body.insertBefore(row, at);
      host = row;
    } else if (row && row.parentNode) row.parentNode.removeChild(row);
    if (!mine) { mine = document.createElement("button"); mine.type = "button"; mine.id = "pUndo"; mine.className = "ghost s19lLocked"; mine.setAttribute("data-s19l", "1"); mine.disabled = true; mine.setAttribute("aria-disabled", "true");
      mine.innerHTML = '<span class="ic">\u21B6</span><span class="tx"> Undo</span>'; act(); L.undoDrawn++; }
    if (mine.parentNode !== host) host.appendChild(mine);
    mine.setAttribute("aria-label", "Undo, locked: " + L.locked); mine.title = L.locked;
    if (!why) { why = document.createElement("span"); why.id = "s19lWhy"; why.setAttribute("role", "status"); }
    if (why.textContent !== L.locked) why.textContent = L.locked;
    if (why.parentNode !== host || mine.nextSibling !== why) host.insertBefore(why, mine.nextSibling);
  }

  // ---- 5 and 6. drags on the table: the marker along the Terrain Card, a reacting unit onto the attack
  function pend() { var g = G(); return g && g.pend && !g.playing && !g.busy && !g.over && !(g.queue && g.queue.length) ? g.pend : null; }
  function pressOption(i) {   // the answer's own button, pressed as a person's press would (its click)
    var p = $("prompt"), pd = pend(); if (!p || !pd) return false; var txt = String(pd.options[i]);
    var b = p.querySelector('button[data-i="' + i + '"]') || Array.prototype.filter.call(p.querySelectorAll("button"), function (x) { return (x.textContent || "").replace(/\s+/g, " ").trim() === txt; })[0];
    if (!b || b.disabled) return false; act(); b.click(); return true;
  }
  function zones() { return Array.prototype.slice.call(document.querySelectorAll("#s19bField .rt .z")); }
  function zoneAt(x, y) { var zs = zones(); for (var k = 0; k < zs.length; k++) { var q = zs[k].getBoundingClientRect(); if (x >= q.left && x < q.right && y >= q.top - 4 && y <= q.bottom + 4) return k + 1; } return null; }
  function moves(pd) { var out = {}; pd.options.forEach(function (o, i) { o = String(o); var m = o.match(/^Advance (\d+) Zone/); if (m) out[+m[1]] = i; else if (/^Fall back/.test(o)) out[-1] = i; else if (/^Hold/.test(o)) out[0] = i; }); return out; }
  function toks() { try { return (window.S19B && S19B.info) ? S19B.info() : []; } catch (e) { return []; } }
  function inBox(r, x, y, pad) { pad = pad || 0; return !!r && x >= r.l - pad && x <= r.r + pad && y >= r.t - pad && y <= r.b + pad; }
  function reactors(pd) { var out = {}; (pd.meta || []).forEach(function (m, i) { if (m && m.src && !m.dst && !/^(Do not|No\b|Decline|Pass|Skip)/i.test(String(pd.options[i]))) (out[m.src] = out[m.src] || []).push(i); }); return out; }
  function engagement() { var g = G(), a = (g && (g.heldAtk || g.lastAtk)) || null; if (!a || !a.src || !a.dst) return null; var ts = toks(), s = null, d = null;
    ts.forEach(function (t) { if (t.uid === a.src) s = t; if (t.uid === a.dst) d = t; }); return s && d && s.r && d.r ? { src: s, dst: d } : null; }
  function onEngagement(x, y) { var e = engagement(); if (!e) return false; if (inBox(e.src.r, x, y, 6) || inBox(e.dst.r, x, y, 6)) return true;
    var ax = (e.src.r.l + e.src.r.r) / 2, ay = (e.src.r.t + e.src.r.b) / 2, bx = (e.dst.r.l + e.dst.r.r) / 2, by = (e.dst.r.t + e.dst.r.b) / 2, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    var t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0; return Math.hypot(x - (ax + t * dx), y - (ay + t * dy)) <= 30; }

  var dr = null;
  function layer(id, cls) { var el = $(id); if (!el) { el = document.createElement("div"); el.id = id; el.className = cls || ""; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); } return el; }
  function clearDrag() { var gh = $("s19lGhost"); if (gh) gh.style.display = "none"; var tg = $("s19lTargets"); if (tg) tg.innerHTML = ""; zones().forEach(function (z) { z.classList.remove("s19lHov"); }); dr = null; }
  function slop(type) { try { return window.SSInput && SSInput.slop ? SSInput.slop(type) : (type === "touch" ? 12 : 6); } catch (e) { return 8; } }
  addEventListener("pointerdown", function (e) {
    if (dr || !on() || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return; var pd = pend(); if (!pd) return; var x = e.clientX, y = e.clientY;
    if (e.target && e.target.closest && e.target.closest("button, #prompt, #s19cHand, #hand, #ssm, #zoom, #menu")) return;   // a press on a control or panel is theirs
    if (pd.kind === "maneuver") { var z = zoneAt(x, y), v = G().view; if (z != null && v && v.you && z === v.you.marker) dr = { kind: "marker", x: x, y: y, id: e.pointerId, type: e.pointerType, n: pd.n, from: z, on: false }; return; }
    if (/react|support|cover/.test(pd.kind || "")) { var rs = reactors(pd), hit = toks().filter(function (t) { return rs[t.uid] && inBox(t.r, x, y); })[0];
      if (hit) dr = { kind: "unit", uid: hit.uid, opt: rs[hit.uid][0], x: x, y: y, id: e.pointerId, type: e.pointerType, n: pd.n, on: false, w: hit.r.r - hit.r.l, h: hit.r.b - hit.r.t }; }
  }, true);
  addEventListener("pointermove", function (e) {
    if (!dr || e.pointerId !== dr.id) return; var x = e.clientX, y = e.clientY;
    if (!dr.on) { if (Math.hypot(x - dr.x, y - dr.y) <= slop(dr.type)) return; dr.on = true; act(); if (dr.kind === "unit") drawTargets(); }
    e.stopPropagation(); var pk = $("peek"); if (pk && pk.style.display !== "none") pk.style.display = "none";   // while this drag is on, the mouse's card preview stays down
    var gh = layer("s19lGhost"); gh.className = dr.kind === "marker" ? "mk" : "un"; gh.style.display = "block";
    var w = dr.kind === "marker" ? 22 : Math.round(dr.w * .6), h = dr.kind === "marker" ? 22 : Math.round(dr.h * .6);
    gh.style.width = w + "px"; gh.style.height = h + "px"; gh.style.left = Math.round(x - w / 2) + "px"; gh.style.top = Math.round(y - h / 2) + "px";
    if (dr.kind === "marker") { var z = zoneAt(x, y); zones().forEach(function (d, k) { d.classList.toggle("s19lHov", z != null && k + 1 === z && z !== dr.from); }); }
    else { var tg = $("s19lTargets"); if (tg) tg.classList.toggle("over", onEngagement(x, y)); }
  }, true);
  function drawTargets() { var e = engagement(), tg = layer("s19lTargets"); tg.innerHTML = ""; tg.classList.remove("over"); if (!e) return;
    [e.src, e.dst].forEach(function (t) { var b = document.createElement("div"); b.className = "t"; b.style.left = Math.round(t.r.l - 4) + "px"; b.style.top = Math.round(t.r.t - 4) + "px"; b.style.width = Math.round(t.r.r - t.r.l + 8) + "px"; b.style.height = Math.round(t.r.b - t.r.t + 8) + "px"; tg.appendChild(b); }); }
  function drop(e) {
    if (!dr || e.pointerId !== dr.id) return; var d = dr, x = e.clientX, y = e.clientY; clearDrag(); if (!d.on) return;
    var pd = pend(), done = false, out = { kind: d.kind, n: d.n, at: [Math.round(x), Math.round(y)], t: Date.now() };
    if (pd && pd.n === d.n && e.type === "pointerup") {
      if (d.kind === "marker") { var z = zoneAt(x, y), v = G().view, mv = moves(pd); out.zone = z; if (z != null && v && v.you) { var st = z - v.you.marker; out.steps = st; if (st !== 0 && mv[st] != null) { out.option = mv[st]; done = pressOption(mv[st]); } } }
      else if (onEngagement(x, y)) { out.option = d.opt; done = pressOption(d.opt); }
    }
    out.answered = done; L.drags.push(out); L.drags = L.drags.slice(-12);
    /* a drag is never a tap: the click that may follow the let-go does not reach the table */
    var stop = function (ev) { ev.stopPropagation(); ev.preventDefault(); }; addEventListener("click", stop, true); setTimeout(function () { removeEventListener("click", stop, true); }, 80);
  }
  addEventListener("pointerup", drop, true); addEventListener("pointercancel", drop, true);
  addEventListener("keydown", function (e) { if (dr && e.key === "Escape") clearDrag(); }, true);

  function tick() { if (!on()) { var sp = $("s19lQ"); if (sp && sp.parentNode) sp.parentNode.removeChild(sp); undoTick(); return; }
    watchMoment(); watchPrompt(); try { lowTick(); } catch (e) { } try { spacerTick(); } catch (e) { } try { ghostTick(); } catch (e) { } try { askLock(); } catch (e) { } try { undoTick(); } catch (e) { } }
  setInterval(tick, 120);
  if (window.SSHooks) { SSHooks.on("pending", function () { L.again = true; setTimeout(tick, 0); }); SSHooks.on("frame", function () { setTimeout(tick, 0); }); }
  function watchMoment() { var P = $("ssm"); if (!P || L.mm || !window.MutationObserver) return;   // at once as the moment opens, not at the next tick
    L.mm = new MutationObserver(function () { try { ghostTick(); } catch (e) { } }); L.mm.observe(P, { attributes: true, attributeFilter: ["hidden"] }); }
  watchMoment(); document.addEventListener("DOMContentLoaded", watchMoment);
  function watchPrompt() { var p = $("prompt"); if (!p || L.mo || !window.MutationObserver) return; L.mo = new MutationObserver(function () { if (on()) { try { spacerTick(); undoTick(); } catch (e) { } } }); L.mo.observe(p, { childList: true, subtree: true }); }
  watchPrompt(); document.addEventListener("DOMContentLoaded", watchPrompt);

  L.info = function () {
    var g = G(); return { on: on(), locked: L.locked, lockedN: L.lockedN, n: g && g.pend && g.pend.n, canUndo: g && g.canUndo, undo: R(document.querySelector("#pUndo[data-s19l]")),
      undoDisabled: !!(document.querySelector("#pUndo[data-s19l]") || {}).disabled, why: R($("s19lWhy")), whyText: ($("s19lWhy") || {}).textContent || null, spacer: R($("s19lQ")),
      spacers: L.spacers, ghostsDown: L.ghostsDown, undoDrawn: L.undoDrawn, drags: L.drags.slice(), low: L.low };
  };
})();
