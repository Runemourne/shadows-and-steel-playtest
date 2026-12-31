/* Sprint 20, package M0-52a (ui-frontend, number 99_zzzz_s20w): Page 1, pace.
   The rules answer in a small part of a second and the page knows the next question before it shows the first told line. So the player never
   waits for the telling: a press ends it, every line still goes to the strip and the Battle Log, and the press is carried out.
   Nothing here acts unless a game of the redesign is on the table (S45.on()). The doors that ask this file are in patches_99_zzzz_s20w_pace.py;
   how long each kind of line is shown is in 99_zzzz_s20w_lengths.js, and only there. */
(function () {
  "use strict";
  var W = window.S45W = window.S45W || {}, $ = function (id) { return document.getElementById(id); }, DE = document.documentElement;
  function I() { return window.S45_IN; }
  function G() { return window.SS && SS.G; }
  function on() { return !!(window.S45 && S45.on() && G() && !G().replay && !G().dir); }
  W.on = on;
  function now() { return performance.now(); }
  function waiting() { var g = G(); return !!(g.busy || g.playing); }
  function factOf(f) { return ((f || {}).fx || {}).fact || {}; }

  // ---------------------------------------------------------------- 1. whose act the untold lines are
  /* THE RULE OF THE THIRD ROW, in one place. true: the lines he has not been shown hold something the enemy did, or may: a press then only ends
     the telling and sends nothing. ACTS: a choice, made by the side the fact names. ENDS: what comes of a choice, whoever it is about, so it
     belongs to the side that chose. Every other line (a step, a round, an H-Hour, a kind not listed) counts as the enemy's. */
  var ACTS = { attacked: 1, deployed: 1, deployed_hidden: 1, moved: 1, played: 1, ability: 1, reaction_played: 1, reaction_fired: 1, cover: 1, track_put: 1, revealed: 1, upgraded: 1, passed: 1, searched: 1, discarded: 1, readied: 1, repaired: 1, paid: 1, supply_added: 1, drew: 1, isr_gained: 1, returned: 1, withdrawn: 1, attached: 1 };
  var ENDS = { damaged: 1, destroyed: 1, homefront_lost: 1, no_damage: 1, damage_reduced: 1, base_damaged: 1, base_hit: 1, base_devastated: 1, exhausted: 1, isr_lost: 1, attack_ended: 1, canceled: 1, evacuated: 1 };
  var actor = 0;   // who made the choice that the lines now being told come from: 0 him, 1 the enemy
  /* what an act does, told about the side it was done to: a card's effect on the enemy (the fact says bonus), a Hidden card turned up or a decoy found, Supply lost.
     "The enemy pays 1 Supply and 1 ISR more for each Response this phase" comes from his own Action. */
  function done(k) { return (k.kind === "ability" && !!k.bonus) || k.kind === "decoy" || (k.kind === "revealed" && k.how === "exposed") || (k.kind === "supply_added" && k.n < 0); }
  /* before: the line told before this one. A card put in the Discard Pile because it was destroyed or found out goes with what did that */
  function whose(f, was, before) { var k = factOf(f), b = factOf(before); if (/^step/.test(((f || {}).fx || {}).kind || "")) return 1; if (done(k) || (k.kind === "discarded" && (b.kind === "destroyed" || b.kind === "decoy") && b.seat === k.seat && b.card === k.card)) return was; if (ACTS[k.kind] && (k.seat === 0 || k.seat === 1)) return k.seat; if (ENDS[k.kind]) return was; return 1; }
  var told = null;   // the last line told
  function foeUntold() { var q = G().queue || [], a = actor; for (var i = 0; i < q.length; i++) { a = whose(q[i], a, i ? q[i - 1] : told); if (a === 1) return true; } return false; }
  W.foeUntold = foeUntold; W.whose = whose; W.actor = function () { return actor; };

  // ---------------------------------------------------------------- 2. the telling: one timer on a real clock, and one way to end it
  var due = 0;       // when the line being shown should end, by the lengths alone
  var line = null;   // the line being shown: { go, left (ms), t (when its timer was set), id }
  function stopLine() { if (line && line.id) clearTimeout(line.id); if (line) line.id = 0; }
  function runLine() { if (!line) return; stopLine(); var one = line; one.t = now(); one.id = setTimeout(function () { if (line !== one) return; var late = now() - one.t - one.left; if (document.hidden) { one.id = 0; return; } if (late > 1500) { one.left = Math.min(one.left, 700); return runLine(); } next(); }, one.left); }
  function next() { var one = line; line = null; if (one) { stopLine(); clearTimeout(one.id); one.go(); } }
  /* battle.js asks here where it would wait after a line. true: this file waits instead */
  W.hold = function (go, f, asked) {
    if (!on()) return false; stopLine(); actor = whose(f, actor, told); told = f; var sec = W.length ? W.length(f) : asked / (G().speed || 1);
    // drawing a line takes the machine a moment too. What it took is taken off the lines after it, never more than three quarters of one
    var ms = Math.max(0, sec * 1000), t = now(); due = Math.max(due, t - 900) + ms; var least = W.books && W.books(f) ? 0 : ms * .25;   // bookkeeping that is behind its time goes with the next line, in one picture
    if (factOf(f).kind === "attacked" && factOf(f).seat === 1) least = Math.max(least, 450);   // whom the enemy attacks, and with what, is there to be read, however late the telling is
    if (loss && corner === loss && (sec >= .25 || !(G().queue || []).length)) least = Math.max(least, 450);   // what a fight cost him is there to be read, however late the telling is
    if (WROTE === f) least = Math.max(least, factOf(f).kind === "passed" ? 450 : 350);   // whatever is written in the question's line is there to be read, however late the telling is
    if (W.firm && W.firm(f)) { due = t + ms; least = ms; }   // the end of his own attack before the enemy acts, a Hidden card of his that is gone: these stand their whole time
    var under = WROTE === f && window.S20FAN && S20FAN.leaving ? S20FAN.leaving() : 0;   // a line written beneath the closing cards has its time when they are gone
    line = { go: go, left: ms ? under + Math.max(least, Math.min(ms, due - t)) : 0, id: 0, t: 0 }; if (G().paused) return true; if (FIGHT[factOf(f).kind]) fast = now() + 650 + (factOf(f).kind === "cover" ? line.left : 0);   /* the blow comes when the GUARD has been told, as quick as any other */ if (line.left < 1) { next(); return true; } if (!document.hidden) runLine(); return true;
  };
  /* an attack is drawn quicker than the page draws it by itself, so that the blow and its numbers come together */
  var fast = 0, FIGHT = { attacked: 1, cover: 1, damaged: 1, base_damaged: 1, canceled: 1, reaction_played: 1, no_damage: 1 }; W.haste = function () { return now() < fast ? 3.2 : 1; };
  /* the pause: the line that stands keeps what is left of its time. The table's menu asks here (99_zzzz_s20w_place.js) */
  function keepNotice(yes) { var e = $("s45Loud"); if (e) e.classList.toggle("s20wKeep", !!yes && e.classList.contains("on")); }   // the enemy's card notice that stands when he pauses stands until he goes on
  W.pause = function (yes) { var g = G(); if (!on() || (yes && !waiting())) return; g.paused = !!yes; keepNotice(yes); if (yes) { if (line && line.id) { line.left = Math.max(100, line.left - (now() - line.t)); stopLine(); } return; } due = now() + (line ? line.left : 0); if (line) return runLine(); if (g.waiting) { g.waiting = false; I().pace.next(); } };
  W.step = function () { var g = G(); if (!on() || !g.paused) return; keepNotice(false); g.stepOnce = true; if (line) next(); else if (g.waiting) { g.waiting = false; I().pace.next(); } };
  /* the card shown large (page/20_moments.js) stands this long, beneath his play */
  W.card = function () { return (W.lengths ? W.lengths.named : 1.2) / (G().speed || 1); };
  /* a phone that was locked, a tab that was hidden: the line that stood is still there, and the telling goes on from it */
  document.addEventListener("visibilitychange", function () { if (!line) return; if (document.hidden) { if (line.id) { line.left = Math.max(150, line.left - (now() - line.t)); stopLine(); } } else if (!G().paused) { due = now() + line.left; runLine(); } });
  /* every line still untold goes to the strip and the log, in its order, and the question stands. false: nothing was being told */
  W.cut = function () { var g = G(); if (!on() || !g.playing || !line || g.paused) return false; W.cuts = (W.cuts || 0) + 1; g.skip = true; next(); return true; };

  // ---------------------------------------------------------------- 3. the row at the foot: laid once, for the next question
  var laying = false;
  /* the page's own places that lay the foot ask here: while he waits nothing of it is laid again */
  W.still = function () { return on() && !laying && waiting() && !G().err; };
  /* the row, the hand's strip and their colours, drawn as they will stand when the question comes, before the first line is told */
  function lay() {
    var g = G(), p = g.latestPend; if (!p || !g.latest || laying) return; var keep = { pend: g.pend, playing: g.playing, busy: g.busy, view: g.view, queue: g.queue, over: g.over }, N = window.S45N, F = window.S45F, np = N && N.prompt;
    var fan = DE.classList.contains("s20nOpen"); if (fan) DE.classList.remove("s20nOpen");   // the fan that is just closing hides the row's buttons: laid out under it, the row would be a hand's button alone
    laying = true; g.pend = p; g.playing = false; g.busy = false; g.view = g.latest; g.queue = []; if (N) N.prompt = function () { return false; };
    try { if (!(window.S45T && S45T.names && S45T.names(p))) { var P = I().pace; S45.prompt(); P.hand(); P.foot(); P.head(); if (window.S19Q && S19Q.place) { S19Q.place(); if (W.gold) W.gold(); S19Q.place(); } } } catch (e) { if (window.console) console.error(e); }
    finally { if (fan) DE.classList.add("s20nOpen"); if (N) N.prompt = np; Object.keys(keep).forEach(function (k) { g[k] = keep[k]; }); laying = false; }
    W.laid = p.n; S45.prompt(); W.lays = (W.lays || 0) + 1;   // asked again while the lines are told, so that no Base is ringed before its question
  }
  W.laying = function () { return laying; };   // the marks on the cards wait for the question itself
  /* prompt() of battle.js, when the redesign's own panel has nothing to ask: the row stays as it is */
  W.row = function () { var g = G(); if (!on() || g.err || g.stepHold || !waiting()) return false; DE.classList.add("s20wRest"); return true; };
  /* the rules have answered: the lines are in the queue and the next question is known */
  W.news = function () {
    if (!on()) return; var g = G(); if (W.plan) W.plan(g.queue); if (g.playing) return; due = now();
    if (g.queue.length && g.latestPend && !(W.instant && W.instant())) lay(); if (kept) setTimeout(take, 0);
  };
  function calm() { if (!on() || !waiting()) DE.classList.remove("s20wRest"); }

  // ---------------------------------------------------------------- 4. a press
  var last = null, dead = null, guard = 0, quiet = null, kept = null, hold = null;   // last: the press before; dead: a finger whose press counts for nothing; quiet: a press that may not send
  var owed = 0;   // when a finger whose press counts was lifted, until its click has come
  function near(a, x, y, d) { return !!a && Math.hypot(a.x - x, a.y - y) < d; }
  function stop(e) { e.stopImmediatePropagation(); if (e.cancelable && e.type !== "touchstart") e.preventDefault(); }
  function tileAt(x, y) { var P = window.S19Q && S19Q.plan(), r = null; if (!P) return null; P.units.forEach(function (q) { if (!r && q.un.uid != null && x >= q.l && x < q.l + q.w && y >= q.t && y < q.t + q.h) r = q.un.uid; }); return r; }
  /* what lies under the finger: "send" a button of the foot that gives an answer, "look" a card, a Base, the hand or a button that only opens
     something, "open" the table itself, null anything else (the menu, the log, a sheet), which is not asked here */
  function what(t, x, y) {
    if (!t || !t.closest) return null; var b = button(t); if (b && b.dataset.s45t) return /^(go|discard|guard)\b/.test(b.dataset.s45t) ? "send" : "look"; if (b) return /^(pHint|pView|pCancel|pNote|pWhy|pPause|pStep|pNextStep)$/.test(b.id) || b.dataset.s45 || b.classList.contains("pmore") ? "look" : "send";
    if (t.closest("#s19cHand,#hand,#s19qBases .qB,#s45Away,#mtrack")) return "look"; if (t.id === "gl" || t.closest("#s19bField")) return tileAt(x, y) != null ? "look" : "open"; return null;
  } W.what = what;   // 99_zzzz_s20v_a.js asks it which buttons of the row give an answer (M0-88a)
  function endsIt(b) { var p = G().pend, i = b && b.dataset.i; if (!b || b.dataset.s45t) return false; if (/^(no\b|pass|done|decline|keep|stay|end|halt)/i.test((b.textContent || "").trim())) return true; return i != null && !!p && b.classList.contains("s19cAct"); }
  /* a button of the question: the row's own, or one of touch's (99_zzzz_s20t_touch.js), whose plates stand beside the card he holds and at the foot */
  var ROW = "#prompt button", OURS = ROW + ",#s20tPlates button,#s20tFoot button,#s20tUp button";
  function button(t) { return t && t.closest ? t.closest(OURS) : null; }
  function same(q) { return Array.prototype.filter.call(document.querySelectorAll(OURS), function (b) { return b.textContent.trim() === q.key && b.id === q.bid && (b.dataset.s45t || "") === (q.t45 || "") && b.getClientRects().length; })[0]; }
  /* the discard before the draw and the Command step end in one place. For a moment after the first the button of the second is at rest, so that a
     slow second press ends nothing (M0-78c). SOON: counted from the answer he gave */
  var SOON = 0, gave = null;   // 0 since M0-88: every button of the row has its own short rest (99_zzzz_s20v_a.js)
  function soon() { var p = G() && G().pend; return !!(gave && on() && now() - gave.t < SOON && (waiting() || p && p.kind === "deploy")); }
  function dim() { DE.classList.toggle("s20wSoon", soon()); if (gave && now() - gave.t < SOON) setTimeout(dim, 40); }

  addEventListener("pointerdown", function (e) {
    if (!e.isTrusted || !on() || G().paused || (e.pointerType === "mouse" && e.button) || !e.isPrimary) return;
    var x = e.clientX, y = e.clientY, k = what(e.target, x, y), g = G(), t = now(); quiet = null; hold = null; if (dead && dead.id === e.pointerId) dead = null; if (!k) { last = null; return; }
    var b = button(e.target), ends = k === "send" && endsIt(b);   // a slow second tap on the button that ends a step is still the same press: the next question may already stand there
    var at = e.timeStamp || t;   // the finger's own time: a busy page hears of two far taps close together
    if (last && at - last.t < (last.ends && ends ? 400 : 250) && !(last.ends && ends && at - last.down > 480) && near(last, x, y, 26) || !waiting() && ends && soon()) { dead = { id: e.pointerId, t: t }; W.twice = (W.twice || 0) + 1; return stop(e); }
    last = { x: x, y: y, t: at, down: at, ends: ends }; owed = 0;
    if (!waiting()) { if (t < guard && ends) { dead = { id: e.pointerId, t: t }; stop(e); } return; }
    if (g.busy && !g.playing) {   // the rules have not answered yet: the press is kept, and carried out when they have
      if (k === "open") return; kept = { k: k, x: x, y: y, id: e.pointerId, type: e.pointerType, down: true, key: b ? b.textContent.trim() : "", bid: b ? b.id : "", t45: b ? b.dataset.s45t : "", b: !!b, uid: k === "look" && e.target.id === "gl" ? tileAt(x, y) : undefined }; dead = { id: e.pointerId, t: t }; return stop(e);
    }
    if (k === "open") { if (line) { due = t; next(); } return; }
    var foe = foeUntold(), uid = e.target.id === "gl" ? tileAt(x, y) : undefined, was = uid != null && I().unit ? I().unit(uid) : null; if (!W.cut()) return; guard = t + 400;
    if (uid !== undefined) hold = { uid: uid, x: x, y: y, card: was };
    if (foe) { quiet = { x: x, y: y }; if (k === "send") { dead = { id: e.pointerId, t: t }; W.hushed = (W.hushed || 0) + 1; return stop(e); } }
    if (ends && soon()) { dead = { id: e.pointerId, t: t }; return stop(e); }
    if (!e.target.isConnected) { stop(e); dead = { id: e.pointerId, t: t }; again({ x: x, y: y, id: e.pointerId, type: e.pointerType, down: true, k: k, b: !!b, key: b ? b.textContent.trim() : "", bid: b ? b.id : "", t45: b ? b.dataset.s45t : "" }); }
  }, true);
  addEventListener("pointermove", function (e) { if (kept && kept.id === e.pointerId && e.isTrusted) { if (!near(kept, e.clientX, e.clientY, 14)) kept.moved = true; kept.nx = e.clientX; kept.ny = e.clientY; } }, true);
  addEventListener("pointerup", function (e) {
    if (!e.isTrusted) return; if (quiet && !near(quiet, e.clientX, e.clientY, 40)) quiet = null;   // carried somewhere and let go: an act of its own. Brought back to where it began: nothing
    /* the card he pressed was lost in the lines he had not been shown: it opens for reading all the same */
    if (hold && hold.card && near(hold, e.clientX, e.clientY, 14) && I().unit && !I().unit(hold.uid) && window.S45 && S45.read) { var gone = hold.card; setTimeout(function () { if (on() && !waiting()) S45.read(gone, { look: true }); }, 60); }
    if (last && !(dead && dead.id === e.pointerId) && !(kept && kept.id === e.pointerId)) owed = now();
    if (last && !(dead && dead.id === e.pointerId)) last.t = e.timeStamp || now();   // a tap that counted for nothing does not put off the next one: steady taps on PASS are taken (M0-78c)
    if (kept && kept.id === e.pointerId) { kept.down = false; stop(e); if (kept.ready) take(); return; } if (dead && dead.id === e.pointerId) { stop(e); dead.up = now(); }
  }, true);
  addEventListener("pointercancel", function (e) { if (kept && kept.id === e.pointerId) kept = null; if (dead && dead.id === e.pointerId) dead = null; }, true);
  ["mousedown", "mouseup", "click", "dblclick"].forEach(function (n) { addEventListener(n, function (e) { if (n === "click" && e.isTrusted && owed) { var first = now() - owed < 700; owed = 0; if (first) return; }   // the first of two quick taps, heard late
    if (!dead || !e.isTrusted || (e.detail === 0 && n === "click") || !on()) return; if (dead.up && now() - dead.up > 700) { dead = null; return; } stop(e); if (n === "click") dead = null; }, true); });

  /* the table settles after the press: the card that was under the finger when it came down is the card that is pressed, wherever its row has slid */
  W.under = function (x, y) { if (!hold || !on()) return undefined; if (!near(hold, x, y, 14)) { hold = null; return undefined; } var o = hold.uid != null && (I().O() || {})[hold.uid]; return o && o.alive !== false ? o : hold.uid != null ? null : undefined; };
  /* battle.js asks here before an answer or an Undo is sent: true, and it is not */
  W.hush = function () { if (!on()) return false; if (!quiet) { var p = G().pend; gave = p && p.kind === "discard" ? { t: now() } : null; dim(); return false; } W.hushed = (W.hushed || 0) + 1; quiet = null; I().render(); return true; };

  /* a press that came before the rules had answered */
  function take() {
    var q = kept, g = G(); if (!q) return; if (!on()) { kept = null; return; } if (g.busy) return; if (q.k === "send" && q.down) { q.ready = true; return; }
    kept = null; var foe = g.playing && foeUntold(); if (g.playing) { if (!W.cut()) return; guard = now() + 400; } if (g.busy || !g.pend) return;
    if (q.k === "send") { if (foe) { W.hushed = (W.hushed || 0) + 1; return; } if (q.moved) return; var b = same(q); if (b && !(endsIt(b) && soon())) b.click(); return; }
    if (foe) quiet = { x: q.x, y: q.y }; if (q.uid !== undefined) hold = { uid: q.uid, x: q.x, y: q.y }; again(q);
  }
  /* the same press once more, now that what it was made for stands: with the finger still down it goes on under that finger */
  function again(q) {
    var t = document.elementFromPoint(q.x, q.y); if (!t) return; if (q.b) { var one = same(q); if (one) one.click(); return; }
    var o = { bubbles: true, cancelable: true, composed: true, pointerId: q.id, pointerType: q.type, isPrimary: true, clientX: q.x, clientY: q.y, button: 0, buttons: 1 }, ev = function (n, m) { return new PointerEvent(n, Object.assign({}, o, m)); };
    dead = null; t.dispatchEvent(ev("pointerdown")); if (q.down) { if (q.moved) t.dispatchEvent(ev("pointermove", { clientX: q.nx, clientY: q.ny })); return; }
    t.dispatchEvent(ev("pointerup", { buttons: 0 })); if (t.id !== "gl") { var c = t.closest("button,[data-s19c],img") || t; c.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: q.x, clientY: q.y, detail: 0 })); }
  }

  /* the same by keyboard: Enter or Space on a button of the foot */
  var lastKey = 0; addEventListener("keydown", function (e) {
    if (!e.isTrusted || !on() || G().paused || !/^(Enter| )$/.test(e.key)) return; var b = button(document.activeElement); if (!b) return; var t = now(), send = what(b, 0, 0) === "send"; quiet = null;
    if (e.repeat || t - lastKey < 250 || endsIt(b) && soon()) return stop(e); lastKey = t; if (!waiting()) { if (t < guard && send && endsIt(b)) stop(e); return; }
    if (G().busy && !G().playing) { stop(e); kept = { k: send ? "send" : "look", x: 0, y: 0, down: false, key: b.textContent.trim(), bid: b.id, t45: b.dataset.s45t, b: true }; return; }
    var foe = foeUntold(); if (!W.cut()) return; guard = t + 400; if (foe && send) { W.hushed = (W.hushed || 0) + 1; stop(e); }
  }, true);
  /* the focus stays on the row when it is laid anew: on the same button, or on the one that ends the step */
  var spot = null; addEventListener("focusin", function (e) { var b = e.target && e.target.closest ? e.target.closest(ROW) : null; spot = b ? { id: b.id, i: b.dataset.i, end: b.classList.contains("s19cAct") } : null; }, true);
  /* he plays by keyboard: an answer given from a sheet leaves the focus on the row too, once the sheet is gone */
  var keyed = false; addEventListener("keydown", function (e) { if (e.isTrusted) keyed = true; }, true); addEventListener("pointerdown", function () { keyed = false; }, true);
  setInterval(function () { if (keyed && !spot && on()) focusBack(); }, 150);
  function focusBack() { if (!(spot || keyed) || !on() || (document.activeElement && document.activeElement !== document.body)) return; if (!spot && DE.classList.contains("s45open")) return; var s = spot || {}, b = (s.id && $(s.id)) || document.querySelector("#prompt button.s19cAct") || document.querySelector("#prompt .pfoot button"); if (b && b.getClientRects().length) b.focus({ preventScroll: true }); }

  /* the enemy's card notice stood up to three seconds, over the cards he put down next. It goes when his next act on the table is told */
  var notice = null, notice2 = null, ONTABLE = { deployed: 1, deployed_hidden: 1, moved: 1, withdrawn: 1, returned: 1, attacked: 1, moved_marker: 1 };
  /* have the big words of a round that begins the time to be read, before the enemy's next act on the table or his question? They wait a third of a second first */
  function long(f) { return W.length ? W.length(f) : 1; }
  function stands(f) { var q = G().queue || [], n = long(f), i, k; for (i = 0; i < q.length; i++) { k = factOf(q[i]); if (k.seat === 1 && ONTABLE[k.kind]) break; n += long(q[i]); } return n >= .9; }
  /* the line of the question on a phone, while things are told (99_zzzz_s19q_table.js asks W.sayLine). What would stand there less than a quarter of a second is not written: nobody can read it, the signs on the
     table tell it and the log keeps it. A fight ends with what it cost a Homefront or a Base, not with a card's way to the Discard Pile. The next question's words are not there for a moment while the row is laid for it */
  var corner = "", loss = "", WROTE = null, blow = false;   // blow: an attack's own words stand there. What the attack pays does not take their place: its signs and the log tell it
  function heavy(k) { return /^(homefront_lost|base_damaged|base_hit|base_devastated)$/.test(k.kind || ""); }
  function result(f) { return !!(W.result && W.result(f)); }
  function lossStands(f) { var q = G().queue || [], n = long(f), i; for (i = 0; i < q.length; i++) { if (heavy(factOf(q[i])) || (long(q[i]) >= .25 && !result(q[i]))) break; n += long(q[i]); } return n >= .3; }
  function say(f, k) {
    var was = corner, t = (f.text || "").replace(/^--- | ---$/g, ""), big = heavy(k); if (k.kind === "attacked" || !result(f)) loss = ""; if (big) loss = t; blow = k.kind === "attacked" || blow && result(f);
    if (G().paused || k.kind === "attacked" || W.tells && W.tells(f)) corner = t; else if (k.kind === "paid" && blow) return; else if (long(f) >= .25) corner = !big && loss ? loss : t; else if (big && lossStands(f)) corner = t;
    if (corner !== was) WROTE = f;
  }
  W.sayLine = function (live) { return !on() ? null : laying ? "" : !live && G().playing ? corner : null; };
  if (window.SSHooks) SSHooks.on("pending", function () { corner = loss = ""; });
  if (window.SSHooks) SSHooks.on("frame", function (d) {
    if (!on()) return; var k = factOf(d.frame), e = $("s45Loud");
    // nor do the big words of a round or a step lie across what he does next: they go with his first act
    if (k.kind === "round_begins" || k.kind === "contact" || k.kind === "moved" && k.reaches_contact) W.unsaid = !stands(d.frame);   // the words of a round, or IN CONTACT, that would go after a moment are not begun (99_zzzz_s20w_place.js): they would be a flash
    if (/^step/.test(((d.frame || {}).fx || {}).kind || "") || k.kind === "round_begins") DE.classList.remove("s20wAct"); else if (k.seat === 1 && ONTABLE[k.kind]) DE.classList.add("s20wAct");
    say(d.frame || {}, k);
    if (!e || !e.classList.contains("on")) { notice = null; return; }
    if (notice !== e.innerHTML) { notice = e.innerHTML; notice2 = k.card; return; }   // this very line brought it
    if (k.seat === 1 && ONTABLE[k.kind] && !(k.kind === "attacked" && k.card === notice2)) e.classList.remove("on");
  });
  if (window.SSHooks) { SSHooks.on("start", function () { stopLine(); line = null; kept = hold = quiet = dead = null; actor = 0; W.laid = null; }); SSHooks.on("pending", function () { actor = 0; DE.classList.remove("s20wRest"); }); SSHooks.on("over", calm); }
  (function watch() { var p = $("prompt"); if (!p || !window.MutationObserver) return setTimeout(watch, 200); var mo = new MutationObserver(function () { settle(); focusBack(); mo.takeRecords(); }); mo.observe(p, { childList: true, subtree: true }); })();
  /* a row that was just written is put in its places and given its colours before the browser draws it, not one picture later */
  function settle() { if (!on() || waiting() || laying || !window.S19Q || !S19Q.place) return; try { I().pace.foot(); S19Q.place(); if (W.gold) W.gold(); S19Q.place(); } catch (e) { if (window.console) console.error(e); } }
  setInterval(function () { try { calm(); if (on() && kept && !waiting()) take(); } catch (e) { if (window.console) console.error(e); } }, 120);
  W.info = function () { return { line: !!line, foe: G() ? foeUntold() : null, cuts: W.cuts || 0, twice: W.twice || 0, hushed: W.hushed || 0, lays: W.lays || 0, laid: W.laid, kept: !!kept }; };
})();
