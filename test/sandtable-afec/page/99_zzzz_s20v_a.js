/* Sprint 20, package M0-88a (ui-frontend, number 99_zzzz_s20v): Page 1, the hand and the finger. docs/plans/sprint20/words/redesign_m88a_words.json,
   group "m88a", holds every new line here. Acts only while S45T.on(): a game of the redesign on the sideways table. battle.js asks it through the
   doors of patches_99_zzzz_s20v_a.py, page/99_zzzz_s20t_touch.js by name.

     a finger that goes along the raised hand is looking through it: the hand stays up and nothing is aimed at
     a card leaves the hand when it is pulled out of it, down or up; let go again where it lay, and nothing is sent */
(function () {
  "use strict";
  var A = window.S45V = {}, PULL = 20, SLANT = 36, WANDER = 15, SPOT = 40, ASIDE = 44, LOOK = 350, SEEN = 250;
  A.on = function () { return !!(window.S45T && S45T.on()); };

  /* battle.js asks before it lifts a card. true: he is still going along the raised hand.
     Out of it is 20 px down or up and no more along than that; or 36 px down or up, however far along: the way to the far end of a row is
     nearly flat, and so is a thumb's sweep over the cards. Such a slanted way is remembered until he steers 40 px back. A pull straight to the side is
     one too, 44 px along and a third of a second after its first step: a sweep over the cards is quicker (30 Dec, the third checker) */
  A.along = function (d, e) {
    if (!A.on() || d.kind !== "card") return false;
    if (!S19C.up) return innerHeight < 520 && e.pointerType !== "mouse";   // on a phone the resting hand's cards are too small to choose one by: a finger that sweeps up from them raises the hand (SWEEP, below) and lifts none
    var dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y), t = clock(); if (!d.since) d.since = t;
    if (dy >= PULL && dy >= dx) d.out = { slant: false }; else if (dy >= SLANT || dx >= ASIDE && t - d.since >= LOOK) d.out = { slant: true, way: e.clientY < d.y ? -1 : 1, far: 0, at: t }; else return true;
    return false;
  };
  /* is this where the card lay in the hand? After a straight pull the very spot he took it from, so that the row which lies there can still be
     aimed at beside it, and never a card it can go on (lit); after a slanted one the height of it, along the whole hand, until he has had a quarter
     of a second to see the table: then a slot that is lit under his finger is meant (place). A card that may be let go anywhere on the table (an
     Effect, a Response, a Base) has no such slot: at the height where it lay it goes back to the hand, however long he slid */
  A.home = function (d, x, y, lit, place) {
    var o = d.out; if (!o) return false; var dy = Math.abs(y - d.y);
    if (o.slant) { var v = (y - d.y) * o.way; o.far = Math.max(o.far, v); if (o.far - v >= 40) o.slant = false; if (place && clock() - o.at >= SEEN) return false; }
    return o.slant ? dy < 2 * WANDER : !lit && dy <= WANDER && Math.abs(x - d.x) <= SPOT;
  };
  /* the column of his own Bases stands beside his rows: a card that cannot go on a Base takes the row at that height */
  A.rowBeside = function (x, y) { var f = window.S19Q && S19Q.rowRect && S19Q.rowRect("front"); return f && x < f.l && x > 3 ? S45_IN.rowAt(f.l + 1, y) : null; };

  // ---------------------------------------------------------------- a discard that a rule asks for: marked in his own hand, sent by one button (Q5)
  var ASKED = null, REST = null, SWAP = null, ROSE = null;   // ASKED: the discard that stands; REST: marked cards still to be given; SWAP: the card he let another go on
  function hand() { var v = S45_IN.G.view; return (v && v.you.hand || []).map(function (c) { return c.id; }); }
  /* every answer is a card of his hand, and he must give one */
  A.fromHand = function (p) { var h = hand(); return !!p && A.on() && !!p.meta && p.meta.length > 0 && S45.ending(p) < 0 && p.meta.every(function (m) { return m && m.card && !m.src && !m.dst && h.indexOf(m.card) >= 0; }); };
  A.forced = function (p) { return !!p && p.kind === "discard" && A.fromHand(p); };
  /* what asks, in the words of the table's own line, and how many cards it still takes: the rules ask for them one by one */
  A.asks = function (p) {
    if (p.m88) return p.m88; var g = S45_IN.G, v = g.view || {}, i = g.info || {}, same = ASKED && ASKED.n === p.n && ASKED.round === v.round && ASKED.seed === i.seed ? ASKED : null, many = /^Congestion\b/.test(p.prompt) && /each player discards (\d+) cards/.exec(v.rule || "");
    var k = many && ASKED && ASKED.many && ASKED.round === v.round && ASKED.n === p.n - 1 ? ASKED.k + 1 : same ? same.k : 1, name = (v.terrain || i.terrain) + (/^T\d/.test(i.terrain_key || "") ? " (" + i.terrain_key + ")" : "");
    ASKED = p.m88 = { n: p.n, seed: i.seed, many: !!many, round: v.round, k: k, left: many ? Math.max(1, Math.min(many[1] - k + 1, hand().length)) : 1, line: many ? name + ": each player discards " + many[1] + " cards." : p.prompt };
    if (many) p.prompt = name + ": discard which card?"; return ASKED;   // the list of all choices names the rule as the table does
  };
  /* the foot of such a question. On a phone CHOOSE raises his hand; no list opens unless he asks for it */
  A.foot = function (p, more, n, b) {
    var rises = innerHeight < 520 && !S19C.up, hint = p.rate && p.rate.length ? '<button class="ghost" id="pHint" aria-label="Hint"><span class="ic">?</span><span class="tx">Hint</span></button>' : "", list = b('data-s45="ask"', "ALL CHOICES \u00b7 " + p.options.length, "ghost"), choose = b('data-s45="hand"', "CHOOSE", "ghost");
    ROSE = S19C.up; if (!A.forced(p)) return rises ? '<p class="instr">' + S45.esc(p.prompt) + '</p><div class="btns">' + more + hint + list + choose + "</div>" : null;
    var q = A.asks(p), to = Math.max(0, q.left - n);
    return '<p class="instr">' + S45.esc(q.line + (!to ? "" : n ? " Tap " + to + " more to mark it." : q.left > 1 ? " Tap " + q.left + " cards to mark them." : " Tap a card to mark it.")) + '</p><div class="btns">' + more + hint + list + (rises && !n && !REST ? choose : b('data-s45t="discard"', "DISCARD " + q.left, "ghost", to > 0 || !!REST)) + "</div>";
  };
  A.follow = function (p, ids) { REST = ids.length ? { n: p.n, line: A.asks(p).line, ids: ids } : null; };
  /* both rows are full and he let one card go on another: the drop has answered the second question too. With a row named, the other card has gone back to make room, and this one now goes to that row */
  A.swap = function (p, uid, row) { SWAP = { n: p.n, uid: uid, row: row, at: Date.now() }; if (row) A.hush(); };
  A.hush = function () { var e = document.querySelector("#prompt .instr"); if (e && e.textContent) e.textContent = ""; };   // the name of the card he let go does not stand on in the line while the two pass
  /* two cards are passing each other: the question between the two moves is answered at once and is not drawn (its line stood there for two pictures) */
  A.passing = function () { var p = S45_IN.G.pend; return !!(SWAP && SWAP.row && p && p.n !== SWAP.n && p.kind === "arrange" && Date.now() - SWAP.at < 1500 && S45.rowOpts(SWAP.uid)[SWAP.row] != null); };
  /* a question the page answers for him, as the second half of one gesture: Undo gives back the whole gesture (page_45r.py, last_decision) */
  A.joined = function (n) { S45_IN.api("/play/joined", { n: n }); };
  function goOn() {
    var p = S45_IN.G.pend, i, l; if (!REST && !SWAP || !p || !S45_IN.live()) return;
    if (SWAP && p.n !== SWAP.n) { l = p.about === "change_places" ? S45_IN.maps().src[SWAP.uid] || [] : []; if (SWAP.row) { i = p.kind === "arrange" ? S45.rowOpts(SWAP.uid)[SWAP.row] : null; l = i == null ? [] : [i]; } SWAP = null; if (l.length === 1) { A.joined(p.n); return S45.send(l[0]); } S45.prompt(); }
    if (!REST || p.n === REST.n) return; if (!A.forced(p) || p.n < REST.n || A.asks(p).line !== REST.line) { REST = null; return; }
    i = S45.optionsFor(p, REST.ids.shift())[0]; REST.n = p.n; if (!REST.ids.length) REST = null; if (i != null) { A.joined(p.n); S45.send(i); }
  }
  if (window.SSHooks) SSHooks.on("start", function () { REST = SWAP = ASKED = null; });
  if (window.SSHooks) SSHooks.on("pending", function () { if (SWAP) setTimeout(goOn, 0); });   // the second move of a swap follows at once, so that the table and the line do not stop between the two
  setInterval(function () { if (!A.on()) { REST = SWAP = ASKED = null; return; } goOn(); if (ROSE != null && ROSE !== S19C.up && S45_IN.live() && A.fromHand(S45_IN.G.pend)) S45.prompt(); }, 60);
  /* how a card of the raised hand is spoken: in a discard a tap marks it (Q10) */
  A.spoken = function (ix, on) { var g = S45_IN.G; return A.on() && g.pend && g.pend.kind === "discard" && !g.playing ? on ? ". Marked. Tap to keep it" : ". Tap to mark it" : ""; };
  A.speak = function (marks) { Array.prototype.forEach.call(document.querySelectorAll("#hand img[data-ix]"), function (e) { var ix = +e.dataset.ix, w = A.spoken(ix, marks.indexOf(ix) >= 0); if (w) e.setAttribute("aria-label", e.alt + w); }); };

  // ---------------------------------------------------------------- the row's buttons: a press counts, or is seen not to (K2; M0-98)
  /* END COMMAND, DONE ARRANGING, HALT, PASS, KEEP ALL and KEEP THEM HIDDEN stand in one place one after another. A button that gives an answer is
     deaf for READ ms after its words came to stand where another question's answer had stood (LAST), and for AGAIN ms after a press on that spot. Where
     no answer had stood it counts at once: nobody can have meant another one (31 Dec: the first half of an "or" was deaf there, and nothing showed it).
     A press refused so does nothing, is not kept, and shows on the button: a line along its foot fills until it counts (99_zzzz_s20v_l.css).
     A half of an "or" that has to lie where PASS stands (T.fitHalves, 99_zzzz_s20t_touch.js) is deaf for LATE ms, and wears that line from the start. It lengthens the wait only where it follows a press that was taken (a burst of taps on PASS answers one question, not two), and never past
     MOST ms from the moment the words stood there: who goes on tapping has read them. A press that only came too early costs him nothing: the next
     one counts. The two that open something (the list of all choices, his hand) have the second half of it: a
     second press on PASS never opens what stands there next. Undo is no answer: he may press it as quickly as he likes */
  var READ = 400, AGAIN = 900, MOST = 1300, LATE = 1000, ENDS = 2500, STOOD = [], LAST = [], HIT = null, KEY = -1e5, DEAF = null, WAKE = 0;
  function clock() { return performance.now(); }
  function gives(b) { return !!b && b.id !== "pUndo" && !!(window.S45W && S45W.what) && S45W.what(b, 0, 0) === "send"; }
  function opens(b) { return !!b && /^(ask|hand)$/.test(b.dataset.s45 || ""); }
  function rowOf(t) { return t && t.closest ? t.closest("#prompt button") : null; }
  function within(r, q, m) { return q.x >= r.l - m && q.x <= r.r + m && q.y >= r.t - m && q.y <= r.b + m; }
  /* what stands in the row now, and since when. The same words in the same place have stood on. So has a button whose words changed by his own
     marking while one question stands: he knows what he did */
  A.word = function (b) { var s = b.querySelector(".s20lLeft"); return (s ? b.firstChild.textContent : b.textContent).trim(); };   // the Lift that is left is no part of the button's word: it goes down with each card, and the button is the same
  function stand() {
    var g = S45_IN.G, n = g.pend ? g.pend.n : null, t = clock(), was = STOOD; if (window.S45T && S45T.fitHalves) S45T.fitHalves(); if (was.length && was[0].n !== n) LAST = was;
    STOOD = Array.prototype.filter.call(document.querySelectorAll("#prompt button"), function (b) { return b.getClientRects().length && (gives(b) || opens(b)); }).map(function (b) {
      var q = b.getBoundingClientRect(), r = { b: b, o: opens(b), n: n, w: A.word(b), l: q.left, t: q.top, r: q.right, b1: q.bottom, at: t }, c = { x: (q.left + q.right) / 2, y: (q.top + q.bottom) / 2 };
      var old = was.filter(function (o) { return (o.w === r.w || o.n === n && n != null) && within({ l: o.l, r: o.r, t: o.t, b: o.b1 }, c, 0); })[0]; r.no = old && old.n === n ? old.no : 0;
      if (old) { r.at = old.at; r.ms = old.ms; } else r.ms = LAST.some(function (o) { return !o.o && shares(o, r); }) ? READ : 0; if (b.classList.contains("s20lLate")) r.ms = LATE; return r;
    });
  }
  /* the two lie on one place: a quarter of the one that stood before, or more */
  function shares(o, r) { return Math.max(0, Math.min(o.r, r.r) - Math.max(o.l, r.l)) * Math.max(0, Math.min(o.b1, r.b1) - Math.max(o.t, r.t)) * 4 >= (o.r - o.l) * (o.b1 - o.t); }
  function there(q, p) { return !!p && within({ l: q.l, r: q.r, t: q.t, b: q.b1 }, p, 10); }
  /* how long this button is still deaf. hit: the press before this one; hit.no: that one was refused, and hit.ok is when the last press on this spot was taken (0: none) */
  /* the button that ends Command with Lift left (s20lEnds) comes where KEEP ALL or DRAW was pressed: a second press there, up to two and a half seconds later, was meant for that one */
  function again(q) { return q.b.classList.contains("s20lEnds") ? ENDS : AGAIN; }
  function wait(q, t, hit) {
    var w = q.o ? 0 : Math.max(q.at + q.ms, q.no || 0) - t; if (there(q, hit)) w = Math.max(w, (!hit.no ? hit.t + again(q) : hit.ok ? Math.max(hit.ok + again(q), Math.min(hit.t + AGAIN, q.at + MOST)) : 0) - t);
    return Math.max(w, 0);
  }
  /* it looks as it is: not yet ready, until it is. The line at its foot runs for a press that was refused, and for a half that is deaf longer than the other */
  function show() {
    if (!A.on()) { STOOD = []; LAST = []; return; } stand(); var t = clock(), next = 1e9; STOOD.forEach(function (q) { var w = wait(q, t, HIT); q.b.classList.toggle("s20vWait", w > 0); line(q, w); if (w > 0) next = Math.min(next, w); });
    clearTimeout(WAKE); if (next < 1e9) WAKE = setTimeout(show, next + 4);
  }
  function line(q, w) {
    var e = q.b.querySelector(".s20lBar"), on = w > 0 && (q.no || q.b.classList.contains("s20lLate") && clock() < q.at + q.ms); if (!on) { if (e) e.remove(); return; }
    var end = clock() + w; if (e && Math.abs(e.end - end) < 60) return; if (!e) { e = document.createElement("i"); e.className = "s20lBar"; e.setAttribute("aria-hidden", "true"); q.b.appendChild(e); }
    e.end = end; e.style.setProperty("--w", Math.round(w) + "ms"); e.innerHTML = "<b></b>";   // a new piece, so that the line starts again when a second early press puts the end off
  }
  function refuse(q, t) { A.refused = (A.refused || 0) + 1; q.no = Math.max(q.no || 0, t + 200); show(); }   // seen for a fifth of a second at the least
  function halt(e) { e.stopImmediatePropagation(); if (e.cancelable && e.type !== "touchstart") e.preventDefault(); }
  addEventListener("pointerdown", function (e) {
    if (!e.isTrusted || !e.isPrimary || e.pointerType === "mouse" && e.button || !A.on()) return; DEAF = null;
    var g = S45_IN.G, b = rowOf(e.target), t = e.timeStamp || clock(), was = HIT, sends = gives(b), q; HIT = { x: e.clientX, y: e.clientY, t: t, sent: false }; if (!sends && !opens(b)) return;
    stand(); q = STOOD.filter(function (o) { return o.b === b; })[0]; if (!q) return;
    var twice = was && was.sent && g.busy && !g.playing && there(q, was);   // the rules still think about his press on this very spot
    if (twice || wait(q, t, was) > 0) { HIT.sent = !!(was && was.sent); HIT.no = true; HIT.ok = there(q, was) ? was.no ? was.ok : was.t : 0; DEAF = { id: e.pointerId, up: 0 }; refuse(q, clock()); return halt(e); }
    HIT.sent = sends; show();
  }, true);
  ["pointerup", "mousedown", "mouseup", "click", "dblclick"].forEach(function (k) { addEventListener(k, function (e) {
    if (!DEAF || !e.isTrusted || k === "click" && e.detail === 0) return; if (k === "pointerup") { if (e.pointerId === DEAF.id) { DEAF.up = clock(); halt(e); } return; }
    if (DEAF.up && clock() - DEAF.up > 700) { DEAF = null; return; } halt(e); if (k === "click") DEAF = null;
  }, true); });
  /* a finger that sweeps up from HAND raises his hand, and one that sweeps down from the raised hand's heading lowers it, as a tap there does */
  var SWEEP = null;
  addEventListener("pointerdown", function (e) {
    SWEEP = null; if (!e.isTrusted || !e.isPrimary || e.pointerType === "mouse" || DEAF || !A.on() || !e.target.closest) return;
    var up = window.S19C && S19C.up; if (e.target.closest(up ? "#s19cHand" : '#prompt [data-s45="hand"], #s19cHand')) SWEEP = { id: e.pointerId, x: e.clientX, y: e.clientY, up: up };
  }, true);
  addEventListener("pointerup", function (e) {
    var s = SWEEP; if (!s || e.pointerId !== s.id) return; SWEEP = null; var dy = (e.clientY - s.y) * (s.up ? 1 : -1), h = document.getElementById("s19cHand");
    if (h && !!S19C.up === !!s.up && dy >= 24 && Math.abs(e.clientX - s.x) < dy * 1.5) h.click();
  }, true);
  addEventListener("pointercancel", function () { SWEEP = null; }, true);
  /* the same by keyboard, where the focus stays on the row from one question to the next */
  addEventListener("keydown", function (e) {
    if (!e.isTrusted || !/^(Enter| )$/.test(e.key) || !A.on()) return; var b = rowOf(document.activeElement); if (!gives(b)) return; stand(); var t = clock(), was = KEY, q = STOOD.filter(function (o) { return o.b === b; })[0]; KEY = t;
    if (e.repeat || t - was < (q ? again(q) : AGAIN) || q && t < q.at + q.ms) { if (q && !e.repeat) refuse(q, t); else A.refused = (A.refused || 0) + 1; halt(e); }
  }, true);
  /* seen before the browser draws a row that was just written; what changes without being written is caught a moment later */
  function watch() { var p = document.getElementById("prompt"); if (!p) return setTimeout(watch, 200); new MutationObserver(show).observe(p, { childList: true, subtree: true, characterData: true }); setInterval(show, 120); }
  watch();
  A.info = function () { return { refused: A.refused || 0, row: STOOD.map(function (q) { return [q.w, Math.round(clock() - q.at), q.b.classList.contains("s20vWait")]; }) }; };
})();
