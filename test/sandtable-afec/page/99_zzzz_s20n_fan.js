/* Sprint 20, package M0-71 (ui-frontend, number 99_zzzz_s20n): Page 1, the fan. A question that asks him to pick among cards that are not on
   the table brings those cards to him, side by side over the dimmed table, and he answers on them.
   docs/plans/sprint20/words/redesign_fan_words.json holds every line here. The question says so itself (pend.fan, page_45r.py):
     rule   forecast, enemy_deck: each card to the top or the bottom, in an order; salvage, requisition, discard, ash, hand, deploy: which cards; h_hour: which one first
     step   bottom, top or pick; by: the card whose line asks; among: the cards, the top one first; most, done: how many in all, and already

   RULES (the first part) is the choosing itself: no screen in it, and proved alone (docs/plans/sprint20/build/M0-71/ways.js).
   One CONFIRM is several of the engine's small answers. RUN sends them one by one: each only to a question of the same rule and card that
   offers that very card; else it stops, and what stands is shown. Nothing leaves the page before CONFIRM. */
(function () {
  "use strict";
  // ---------------------------------------------------------------- the choosing
  var R = {};
  function top(c) { return c.top; } function low(c) { return !c.top; } function on(c) { return c.on; } function idOf(c) { return c.id; }
  function kinds(cards) { return Object.keys(cards.reduce(function (o, c) { o[c.id] = 1; return o; }, {})).length; }
  function chosen(st) { return st.cards.filter(on).sort(function (a, b) { return a.at - b.at; }); }
  R.sorts = function (st) { return st.rule === "forecast" || st.rule === "enemy_deck"; };
  /* as things stand: every card on top, in the order the deck has now; or nothing chosen */
  R.start = function (p) {
    var f = p.fan, end = (p.meta || []).findIndex(function (m) { return !m.t && !m.card; }); return { rule: f.rule, step: f.step, by: f.by, half: p.half || null, n: p.n, done: f.done, left: f.most - f.done, ends: end >= 0, none: end < 0 ? "" : String((p.options || [])[end] || ""), asks: p.prompt, also: f.also || [], clock: 0,
      cards: f.among.map(function (id, k) { return { k: k, id: id, top: true, on: false, rows: f.rule === "deploy" ? p.meta.filter(function (m) { return m.card === id; }).map(function (m) { return m.row; }) : null, row: null }; }) };
  };
  R.put = function (st, k, up) {
    var c = st.cards.filter(function (c) { return c.k === k; })[0]; if (!c || st.step === "top" && !up) return false;
    if (st.rule === "enemy_deck" && !up) st.cards.forEach(function (o) { o.top = true; });   // exactly one goes down
    c.top = up; return true;
  };
  R.move = function (st, k, to) { var i = st.cards.findIndex(function (c) { return c.k === k; }); to = Math.max(0, Math.min(st.cards.length - 1, to)); if (i < 0 || i === to) return false; st.cards.splice(to, 0, st.cards.splice(i, 1)[0]); return true; };
  /* the stamp: this card and the next one of its side change places; the last one goes round to the first place */
  R.swap = function (st, k) {
    var side = st.cards.filter(function (c) { return c.k === k; })[0], same = st.cards.filter(function (c) { return c.top === side.top; }), i = same.indexOf(side), other = same[(i + 1) % same.length]; if (same.length < 2) return false;
    var a = st.cards.indexOf(side), b = st.cards.indexOf(other); st.cards[a] = other; st.cards[b] = side; return true;
  };
  /* choose a card, or put it back. False: as many are chosen as the line allows */
  R.pick = function (st, k, row) {
    var c = st.cards.filter(function (c) { return c.k === k; })[0]; if (!c) return false;
    if (c.rows) { row = row || (c.on ? c.rows[c.rows.indexOf(c.row) + 1] : c.rows[0]); if (c.on && c.row === row || !row) { c.on = false; c.row = null; return true; } }
    else if (c.on) { c.on = false; return true; }
    if (!c.on && chosen(st).length >= st.left) { if (st.left !== 1) return false; st.cards.forEach(function (o) { o.on = false; o.row = null; }); }
    c.on = true; c.row = row || null; c.at = ++st.clock; return true;
  };
  R.may = function (st) {
    var n = chosen(st).length; if (st.rule === "forecast" || st.step === "top") return true; if (st.rule === "enemy_deck") return st.cards.filter(low).length === 1;
    return st.ends ? n <= st.left : n === st.left;
  };
  /* M0-88e. One card is asked for: a tap on it is the whole answer, and there is no CONFIRM. Else CONFIRM is lit once the choice is whole: an order
     that may stand, or as many cards as the line asks for. The button for no card says so, in the rule's own word; "No more" is such a word only
     when a card has gone before, or of a card that is deployed */
  R.one = function (st) { return !R.sorts(st) && st.left === 1; };
  R.whole = function (st) { return R.may(st) && (R.sorts(st) || chosen(st).length === st.left); };
  R.none = function (st) { return R.sorts(st) || !st.ends || chosen(st).length ? "" : !st.none || /^No more$/i.test(st.none) && !st.done && st.rule !== "deploy" ? "TAKE NONE" : st.none.toUpperCase(); };
  /* what CONFIRM sends, in order. The card sent to the bottom last lies lowest; the first one sent to the top is the top card */
  R.steps = function (st) {
    var out = [], add = function (to) { return function (c) { out.push({ to: to, id: c.id, row: c.row }); }; };
    if (R.sorts(st)) { if (st.step === "bottom") { st.cards.filter(low).forEach(add("bottom")); if (st.rule === "forecast" && st.cards.some(top)) out.push({ to: "end" }); } st.cards.filter(top).forEach(add("top")); return out; }
    if (st.rule === "h_hour") return chosen(st).map(function (c) { return { to: "pick", id: c.id, at: c.k }; });   // two copies are two cards on the Mission Track, each with its own answer
    chosen(st).forEach(add("pick")); if (st.ends && out.length < st.left) out.push({ to: "end" }); return out;
  };
  /* the place of this step among the answers of the question that stands, or -1: another question, or it does not offer that very card */
  R.place = function (st, step, sent, p) {
    var f = p && p.fan; if (!f || !step || f.rule !== st.rule || f.by !== st.by || f.done !== st.done + sent || (step.to === "end" ? f.step === "top" : f.step !== step.to)) return -1;
    if (step.at != null) return f.among[step.at] === step.id && step.at < p.meta.length ? step.at : -1;
    return p.meta.findIndex(function (m) { return step.to === "end" ? !m.t && !m.card : m.card === step.id && (!step.row || m.row === step.row); });
  };
  /* is another question of this run still to come? The engine asks nothing that has one answer */
  R.more = function (st, step, rest) {
    if (!rest.length) return false; if (step.to === "bottom" && st.rule === "forecast") return true; if (rest[0].to === "top") return kinds(rest) > 1; if (rest[0].to === "end") return st.cards.length > chosen(st).length;
    return st.ends || kinds(st.cards.filter(function (c) { return !c.on; }).concat(rest)) > 1;
  };
  function then(l) { return l.join(", then "); }
  /* what CONFIRM will do, or what is still to choose */
  R.line = function (st, name) {
    var t = st.cards.filter(top).map(idOf).map(name), b = st.cards.filter(low).map(idOf).map(name), c = chosen(st), n = c.map(idOf).map(name), more = st.left - n.length;
    if (st.rule === "enemy_deck" && !R.may(st)) return "Choose 1 card for the bottom.";
    if (R.sorts(st)) return (t.length ? "On top: " + then(t) + "." : "") + (t.length && b.length ? " " : "") + (b.length ? "To the bottom: " + then(b) + (b.length > 1 ? " last." : ".") : "");
    if (st.rule === "salvage") return (n.length ? "To the Ash Heap: " + n.join(", ") + "." : "") + (more ? (n.length ? " Choose " + more + " more." : "Choose " + more + (more > 1 ? " cards." : " card.")) : "");
    if (st.rule === "deploy") return n.length ? "Deploy " + n[0] + ": " + (c[0].row === "F" ? "Frontline." : "Rear Area.") : "Choose 1 card and its row.";
    if (!n.length) return st.left > 1 ? "Choose up to " + st.left + " cards." : "Choose 1 card."; if (st.rule === "h_hour") return n[0] + " resolves first.";
    return st.rule === "hand" ? "Chosen: " + n.join(", ") + (st.done + n.length > 1 ? ". The enemy discards 1, then pays 2 Supply or discards the other." : ". The enemy discards it or pays 2 Supply.") : "To your hand: " + n.join(", ") + ".";
  };
  /* who asks, and what */
  /* printed: the number on the asking card. With 1 card in his Main Force fewer are looked at than it prints */
  R.head = function (st, name, entry, printed) {
    if (st.rule === "h_hour") return st.asks;   // no card asks this: the round does (M0-88e)
    var half = st.half && st.half.title && window.S21C ? S21C.over(st.half) : "", who = half || name(st.by) + ": ", n = st.cards.length;   // the half he chose stands here until it is paid (M0-102)
    var up = st.left > 1 ? "up to " + st.left + " cards" : "1 card";
    if (st.rule === "forecast" && n === 1 && !st.done && st.step !== "top" && printed !== 1) return who + "FORECAST " + (printed || n) + ". Your Main Force has 1 card left. Top or bottom is the same." + (entry ? " You draw from Initial Entry first: " + entry + " left." : "");
    if (st.rule === "forecast") return who + "FORECAST" + (st.done || st.step === "top" ? "" : " " + n) + ". " + (st.step === "top" ? "Put them in order." : "Keep on top or send to the bottom.") + (entry ? " You draw from Initial Entry first: " + entry + " left." : "");
    if (st.rule === "enemy_deck") return who + "the enemy\u2019s Main Force, top " + n + ". " + (st.step === "top" ? "Put them in order." : "Send 1 to the bottom.");
    if (st.rule === "salvage") return who + "SALVAGE " + st.left + (half ? ": choose " : ". Choose ") + st.left + (st.left > 1 ? " cards" : " card") + " for the Ash Heap.";
    if (st.rule === "requisition") return who + "REQUISITION. Take 1 of the cards that fit, or none. Your Main Force is then shuffled.";
    if (st.rule === "deploy") return who + "deploy 1 card from your Discard Pile" + (st.ends ? ", or no more." : ".") + " Choose its row.";
    if (st.rule === "hand") return who + "the enemy\u2019s hand. Choose " + up + (st.ends ? ", or none." : ".");
    return who + "return " + up + " from your " + (st.rule === "ash" ? "Ash Heap" : "Discard Pile") + " to your hand" + (st.ends ? ", or none." : ".");
  };

  /* the same question while he looks at the table: one line, so that it lies on no row and no card. The fan itself says it whole */
  R.brief = function (st, name) { return st.rule === "requisition" ? name(st.by) + ": REQUISITION. Take 1 card, or none." : ""; };

  var F = window.S20FAN = { rules: R }; if (typeof document === "undefined" || !document.documentElement) return;   // the proof without a browser stops here

  // ---------------------------------------------------------------- what stands
  var S = window.S45, DE = document.documentElement, ST = null, ROOT = null, AWAY = false, RUN = null, UNDONE = false, BACK = false, READY = 0, FULL = false, PAGE = 0, PER = 0, OFF = 0, DN = null, FOCUS = null;
  function IN() { return window.S45_IN; } function G() { return IN().G; }
  function esc(s) { return S.esc(s); }
  function name(id) { return (S.byId[id] || {}).name || "a card"; }
  /* the number that the asking card prints after FORECAST */
  function printed() { var c = S.data.printed[ST.by], m = c && /FORECAST (\d)/.exec(c.abilities.map(function (a) { return a.text; }).join(" ")); return m ? +m[1] : 0; }
  function entry() { return ST.rule === "forecast" ? G().view.you.ie : 0; }
  function still() { return !!G().rm; }
  function question() { var p = S.on() && IN().live() ? G().pend : null; return p && p.fan ? p : null; }
  F.asks = function () { var p = S.on() && G().pend; return !!(p && p.fan); };
  F.open = function () { var was = AWAY; AWAY = false; see(); if (was) IN().render(); };   // the foot is drawn again, now without its way back
  F.info = function () { return { open: !!ROOT && !OFF && !AWAY, away: AWAY, run: !!RUN, state: ST && JSON.parse(JSON.stringify(ST)), ready: performance.now() >= READY }; };

  /* asked by the page each time it draws (S.prompt). True: it draws no question now, because a run or a taking back is on its way */
  function see() {
    var p = question(); if (RUN) { if (!RUN.busy && p && p.n !== RUN.n) { RUN.busy = true; setTimeout(goOn, 0); } else if (!RUN.busy && G().over) RUN = null; return !!RUN; }
    if (BACK) return true; if (OFF) return !!(p || G().pend && !(window.S45W && S45W.laying && S45W.laying()));   // while it closes the next question waits; its row is laid beneath, all the same
    if (p && UNDONE && p.fan.done > 0 && G().canUndo) { wholeAgain(); return true; } if (p) UNDONE = false;
    if (!p) { if (ST) shut(); ST = null; return false; }
    if (!ST || ST.n !== p.n) { ST = R.start(p); AWAY = false; PAGE = 0; FULL = false; build(); } else if (AWAY && ROOT) hide(); else if (!AWAY) { if (ROOT) ROOT.hidden = false; else build(); }
    mark(); return false;
  }
  F.see = see;
  var GONE = 0; F.leaving = function () { return OFF ? Math.max(0, GONE - Date.now()) : 0; };   // how long the closing fan still lies over the table
  function mark() { DE.classList.toggle("s20nOpen", !!ROOT && !ROOT.hidden); }
  function hide() { ROOT.hidden = true; mark(); }
  function shut() { if (ROOT) { ROOT.remove(); ROOT = null; } OFF = 0; DN = null; mark(); }
  /* the foot of the question. Its buttons are drawn only while he looks at the table: the table lays them out as visible, so under the fan they would show for a moment */
  F.foot = function (p, more) { return p.fan && ST ? '<p class="instr">' + esc(AWAY && R.brief(ST, name) || R.head(ST, name, entry(), printed())) + '</p>' + (AWAY ? '<div class="btns">' + more + '<button data-s45="ask" class="ghost">BACK TO THE CARDS</button></div>' : "") : null; };

  // ---------------------------------------------------------------- Undo: one press brings back all the cards of the question
  /* the page's Undo goes back one small answer; it stays open back to the first of them, so it is asked again until that one stands */
  function wholeAgain() {
    var g = G(); BACK = true; g.pend = null; g.latestPend = null; g.busy = true;
    (function again() { return IN().api("/play/undo", {}).then(function () { return IN().api("/play/state", { since: 1e9 }); }).then(function (d) { var q = d.game; g.since = q.last; return q.pending && q.pending.fan && q.pending.fan.done > 0 && q.can_undo ? again() : null; }); })()
      .then(function () { BACK = false; UNDONE = false; IN().poll(); }, function (e) { BACK = false; UNDONE = false; g.err = String(e && e.message || e); g.busy = false; IN().render(); });
  }
  if (window.SSHooks) { SSHooks.on("frame", function (d) { if (((d.frame || {}).fx || {}).kind === "undo") UNDONE = true; }); SSHooks.on("start", function () { RUN = null; BACK = false; UNDONE = false; ST = null; shut(); }); }
  setInterval(function () { try { if (ROOT && !RUN && !BACK && !OFF && !question()) { ST = null; shut(); } if (ROOT && !ROOT.hidden && FOCUS && !reading() && document.activeElement === document.body) { FOCUS.focus({ preventScroll: true }); FOCUS = null; } } catch (e) { if (window.console) console.error(e); } }, 120);

  // ---------------------------------------------------------------- CONFIRM
  function confirm() {
    var p = question(); if (!p || !ST || ST.n !== p.n || RUN || OFF || AWAY || !R.may(ST) || performance.now() < READY) return;
    SENT = performance.now(); HOLD = SENT - PRESS.t < 1500 ? { x: PRESS.x, y: PRESS.y, t: SENT } : null; RUN = { st: ST, todo: R.steps(ST), sent: 0, n: 0, busy: true }; leave(); goOn();
  }
  /* M0-88e: one card is asked for, and this is the one. A card with two rows to choose from is not taken by a press on its face: its rows are pointed at */
  function take(c, row) {
    if (!ROOT || RUN || OFF || AWAY || !question() || performance.now() < READY) return;
    if (c.rows && !row) { if (c.rows.length > 1) return which(c); row = c.rows[0]; }
    if (!R.pick(ST, c.k, row)) return; draw(); try { IN().SFX.select && IN().SFX.select(); } catch (e) { } confirm();
  }
  function which(c) { var e = ROOT.querySelector('.s20nCard[data-k="' + c.k + '"]'), b = e.querySelector(".pk"); e.classList.remove("which"); void e.offsetWidth; e.classList.add("which"); b.focus({ preventScroll: true }); }
  /* M0-88e: a finger that taps twice means one tap. Within 0.7 seconds of what it sent, and in the same place, no press does anything, on the fan or
     on the table that comes back under it; nor does a press on a card where the press stood that brought the fan */
  var AGAIN = 700, SENT = -9999, HOLD = null, PRESS = { x: -999, y: -999, t: -9999 }, CAME = PRESS;
  function near(a, e) { return !!a && performance.now() - a.t < AGAIN && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 44; }
  ["pointerdown", "pointerup", "mousedown", "mouseup", "touchstart", "touchend", "click", "contextmenu"].forEach(function (t) { addEventListener(t, function (e) {
    var q = e.changedTouches ? e.changedTouches[0] : e; if (HOLD && e.isTrusted && !(t === "click" && !e.detail) && q && near(HOLD, q)) { if (t === "pointerdown") HOLD.t = performance.now(); e.stopImmediatePropagation(); if (e.cancelable && !/^touch/.test(t)) e.preventDefault(); return; }
    if (t !== "pointerdown" || !e.isTrusted) return; PRESS = { x: e.clientX, y: e.clientY, t: performance.now() }; if (!ROOT || ROOT.hidden || OFF) CAME = PRESS;
  }, { capture: true, passive: /^touch/.test(t) }); });
  function goOn() {
    var r = RUN, p = question(), g = G(), i = r && p ? R.place(r.st, r.todo[0], r.sent, p) : -1; if (!r) return;
    if (i < 0) { RUN = null; if (!OFF) IN().render(); return; }   // the question is another one than he answered: it is shown as it stands
    var step = r.todo.shift(), more = R.more(r.st, step, r.todo); r.n = p.n; r.sent++; r.busy = false; if (!more) RUN = null;
    S.send(i); if (more) g.skip = true;   // what is told between two answers of one confirm is not played out; the log has it
  }
  /* the cards go where he sent them, over the shut fan, which takes every press until it is gone: the second of a double tap ends here */
  function leave() {
    var t = Date.now(), end = still() ? 0 : 360; OFF = t; GONE = t + Math.max(460, end + 120); ROOT.classList.add("off");
    Array.prototype.forEach.call(ROOT.querySelectorAll(".s20nCard"), function (e) {
      var c = card(e), q = e.getBoundingClientRect(), to = home(c); if (!q.width) return; if (!end) { e.style.opacity = 0; return; }
      e.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + (to.x - q.left - q.width / 2) + "px," + (to.y - q.top - q.height / 2) + "px) scale(.16)", opacity: .2 }], { duration: end, easing: "cubic-bezier(.5,0,.8,.5)", fill: "forwards", delay: Array.prototype.indexOf.call(e.parentNode.children, e) % 6 * 30 });
    });
    setTimeout(function () { ROOT && ROOT.classList.add("gone"); }, end); setTimeout(function gone() { if (RUN) return setTimeout(gone, 40); if (!OFF) return; ST = null; shut(); IN().render(); }, Math.max(460, end + 120));
  }
  /* where a card goes: his hand, or the plate of the side whose pile it is; the bottom of a deck is that plate's lower edge */
  function home(c) {
    var toHand = c && c.on && /^(requisition|discard|ash)$/.test(ST.rule), foe = /^(enemy_deck|hand)$/.test(ST.rule), e = document.querySelector(toHand ? "#s19cHand" : foe ? "#bot .sbtn" : ST.rule === "h_hour" ? "#mtrack" : "#you .sbtn"), r = e && e.getBoundingClientRect();   // H-Hour: from the Mission Track, and the first one onto the table
    if (c && c.on && /^(deploy|h_hour)$/.test(ST.rule)) return { x: innerWidth / 2, y: innerHeight * .7 };
    var end = toHand && window.S57 && S57.on() && S57.end(); if (end) return end;   // M0-57: to the end of the open hand, where the card will lie
    if (!r || !r.width) return { x: toHand ? innerWidth / 2 : foe ? innerWidth - 120 : 100, y: foe ? 24 : innerHeight - 40 }; return { x: r.left + r.width / 2, y: R.sorts(ST) && c && !c.top ? r.bottom + 30 : r.top + r.height / 2 };
  }

  // ---------------------------------------------------------------- drawn once for each question; after that only its state changes
  function card(e) { return ST && ST.cards.filter(function (c) { return String(c.k) === e.dataset.k; })[0]; }
  function face(id) { try { return Face45.draw(Object.assign({}, S.data.printed[id]), { mark: false }).svg.replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"'); } catch (e) { return ""; } }
  /* the card's own words in its own order, one piece for each ability; "Attach to" and the keywords no ability names are pieces too */
  function pieces(id) {
    var c = S.data.printed[id], more; if (!c) return []; more = c.keywords.filter(function (w) { return !c.abilities.some(function (a) { return (a.timing + " " + a.text).toLowerCase().indexOf(w.toLowerCase()) >= 0; }); });
    return c.abilities.map(function (a) { return { em: a.timing || "Rules", say: a.text }; }).concat(c.attachTo ? [{ em: "Attach to", say: c.attachTo + (c.attachBonus ? ". Bonus: " + c.attachBonus : ""), one: true }] : [], more.length ? [{ em: more.join(", "), say: "" }] : []);
  }
  function piece(p) { return "<p><em>" + esc(p.em) + "</em>" + (p.say ? " " + esc(p.say) : "") + "</p>"; }
  function text(id) { return pieces(id).map(piece).join(""); }
  function btn(k, w, cls, more) { return '<button type="button" data-f="' + k + '" class="s20plate ' + (cls || "") + '"' + (more || "") + ">" + w + "</button>"; }
  function cardHtml(id, k, also) {
    var c = also ? null : ST.cards.filter(function (c) { return c.k === k; })[0];
    return '<div class="s20nCard' + (also ? " also" : "") + '" data-k="' + k + '" data-id="' + esc(id) + '"><div class="nm" aria-hidden="true">' + esc(name(id)) + '</div><div class="cd"><div class="fc" ' + (also ? 'role="group"' : 'role="button" tabindex="0"') + ">" + face(id) + '</div><div class="tx" aria-hidden="true">' + text(id) + '</div></div><div class="sw">' +
      (also ? "<span>A BASE: IT CAN\u2019T BE CHOSEN</span>" : R.sorts(ST) ? btn("top", "", "tp") + (ST.step === "top" ? "" : btn("bottom", "", "bt")) : c.rows ? c.rows.map(function (r) { return btn("row" + r, r === "F" ? "FRONTLINE" : "REAR AREA", "pk"); }).join("") : btn("pick", "", "pk")) + btn("read", "i", "i", ' aria-label="Read ' + esc(name(id)) + '"') + "</div></div>";
  }
  function build() {
    shut(); ROOT = document.createElement("section"); ROOT.id = "s20nFan"; ROOT.setAttribute("role", "dialog"); ROOT.setAttribute("aria-modal", "true"); ROOT.className = (R.sorts(ST) ? "sorts" : "picks") + (/^(enemy_deck|hand)$/.test(ST.rule) ? " foe" : "");
    var h = R.head(ST, name, entry(), printed()); ROOT.setAttribute("aria-label", h);
    ROOT.innerHTML = '<h2 id="s20nHead">' + esc(h) + '</h2><div class="mid">' + btn("less", "\u2039", "turn", ' aria-label="The cards before"') + '<div class="row">' + ST.cards.map(function (c) { return cardHtml(c.id, c.k); }).join("") + ST.also.map(function (id, i) { return cardHtml(id, "also" + i, true); }).join("") + "</div>" + btn("more", "\u203a", "turn", ' aria-label="The cards after"') + "</div>" +
      '<footer>' + (G().canUndo ? btn("undo", "\u21b6", "un", ' id="s20nUndo" aria-label="Undo"') : "") + btn("look", "LOOK AT THE TABLE") + '<p id="s20nLine" role="status" aria-live="polite"></p>' + btn("go", "CONFIRM", "go", ' id="s20nGo"') + "</footer>";
    listen(ROOT); document.body.appendChild(ROOT); READY = performance.now() + (still() ? 220 : 340); draw(); fit(); arrive(); mark();
    try { ROOT.querySelector(".fc").focus({ preventScroll: true, focusVisible: false }); } catch (e) { }
  }
  function arrive() {
    if (still()) return; var to = home(null);
    Array.prototype.forEach.call(ROOT.querySelectorAll(".s20nCard"), function (e, i) { var q = e.getBoundingClientRect(); if (!q.width) return; e.animate([{ transform: "translate(" + (to.x - q.left - q.width / 2) + "px," + (to.y - q.top - q.height / 2) + "px) scale(.2)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)", fill: "backwards", delay: i % 5 * 18 }); });
  }
  function stamp(c) { var same = ST.cards.filter(function (o) { return o.top === c.top; }), n = same.indexOf(c) + 1; return c.top ? "TOP " + n : same.length < 2 ? "BOTTOM" : n < same.length ? "BOTTOM " + n : "LOWEST"; }   // the last one down lies under all the others
  function set(e, h) { if (e && e._h !== h) { e.innerHTML = h; e._h = h; } }
  var TURN = '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 3.5H12M9.5 1 12 3.5 9.5 6M15 8.5H4M6.5 6 4 8.5 6.5 11"/></svg>', TICK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 6.5 4.8 9.8 10.8 2.2"/></svg>';
  /* the state, on the cards that stand: nothing is built again */
  function draw() {
    var row = ROOT.querySelector(".row"), at = document.activeElement, els = Array.prototype.slice.call(row.children), by = {}; els.forEach(function (e) { by[e.dataset.k] = e; });
    ST.cards.forEach(function (c, i) {
      var e = by[c.k], fc = e.querySelector(".fc"), t = stamp(c), many = ST.cards.filter(function (o) { return o.top === c.top; }).length > 1; if (row.children[i] !== e) row.insertBefore(e, row.children[i]);
      if (R.sorts(ST)) {
        e.classList.toggle("low", !c.top); var a = e.querySelector(".tp"), b = e.querySelector(".bt"); a.classList.toggle("lit", c.top); set(a, "<b>" + (c.top ? t : "TOP") + "</b>" + (c.top && many ? TURN : "")); a.setAttribute("aria-pressed", c.top); a.setAttribute("aria-label", name(c.id) + ": " + (c.top ? t + (many ? ", press to change the order" : "") : "TOP"));
        if (b) { b.classList.toggle("lit", !c.top); set(b, "<b>" + (c.top ? "BOTTOM" : t) + "</b>" + (!c.top && many ? TURN : "")); b.setAttribute("aria-pressed", !c.top); b.setAttribute("aria-label", name(c.id) + ": " + (c.top ? "BOTTOM" : t + (many ? ", press to change the order" : ""))); }
        fc.setAttribute("aria-label", name(c.id) + ". " + t + ". Card " + (i + 1) + " of " + ST.cards.length + ".");
      } else {
        e.classList.toggle("on", c.on); Array.prototype.forEach.call(e.querySelectorAll(".pk"), function (b, k) { var lit = c.on && (!c.rows || c.rows[k] === c.row), w = c.rows ? c.rows[k] === "F" ? "FRONTLINE" : "REAR AREA" : lit ? "CHOSEN" : "CHOOSE"; b.classList.toggle("lit", lit); b.setAttribute("aria-pressed", lit); set(b, (lit ? TICK : "") + "<b>" + w + "</b>"); b.setAttribute("aria-label", name(c.id) + ": " + w); });
        fc.setAttribute("aria-label", name(c.id) + ". " + (c.on ? c.rows ? c.row === "F" ? "FRONTLINE" : "REAR AREA" : "CHOSEN" : "CHOOSE") + ". Card " + (i + 1) + " of " + ST.cards.length + "."); fc.setAttribute("aria-pressed", c.on);
      }
    });
    if (at && at !== document.activeElement && ROOT.contains(at)) at.focus({ preventScroll: true });
    set(ROOT.querySelector("#s20nLine"), esc(R.line(ST, name)) + (FULL ? " " + ST.left + " of " + ST.left + " chosen: put one back first." : "") + (PER && ROOT.querySelectorAll(".s20nCard").length > PER ? " <small>Cards " + (PAGE * PER + 1) + " to " + Math.min((PAGE + 1) * PER, row.children.length) + " of " + row.children.length + "</small>" : ""));
    var g = ROOT.querySelector("#s20nGo"), none = R.none(ST); g.hidden = R.one(ST) && !none; g.disabled = !R.may(ST); set(g, esc(none || "CONFIRM")); g.classList.toggle("lit", !none && R.whole(ST));   // quiet while it would take none, or while the choice is not whole
  }
  /* the size of the cards from the room there is; many stand in pages. On a phone a card is too small to read: its name stands over it, and its printed
     words beside it, in the columns that room() shares out */
  var SMALLER = [1, .86, .72, .6];   // how far a face may shrink beside long words
  function fit() {
    if (!ROOT || ROOT.hidden) return; var mid = ROOT.querySelector(".mid"), row = ROOT.querySelector(".row"), all = Array.prototype.slice.call(row.children), n = all.length, W = mid.clientWidth, H = mid.clientHeight, sw = Math.max(44, ROOT.querySelector(".sw").offsetHeight), phone = innerHeight < 520, gap = phone ? 12 : 28;
    var h = Math.max(96, Math.min(H - sw - 12, innerHeight * .68)), w = Math.floor(h * 7 / 12), few = R.sorts(ST), big = Math.max(1, parseFloat(getComputedStyle(ROOT.querySelector("#s20nLine")).fontSize) / 14), least = Math.max(w, Math.round((few ? 212 : ST.rule === "deploy" ? 196 : 84) * big) + 46); PER = n;
    if (few) { least = Math.min(least, Math.floor((W - gap * (n - 1)) / n)); }
    else if (n * (least + gap) > W) { PER = Math.max(1, Math.floor((W - 112) / (least + gap))); if (phone) PER = Math.min(PER, Math.max(3, Math.floor((W - 112 + gap) / (215 * big + gap)))); }   // a page of a phone holds no more cards than have room for their words
    PAGE = Math.max(0, Math.min(PAGE, Math.ceil(n / PER) - 1)); ROOT.classList.toggle("turns", PER < n); ROOT.classList.toggle("phone", phone); all.forEach(function (e, i) { e.hidden = i < PAGE * PER || i >= (PAGE + 1) * PER; plain(e); });
    row.style.gap = gap + "px"; ROOT.style.setProperty("--w", w + "px"); ROOT.style.setProperty("--h", h + "px"); ROOT.style.setProperty("--c", least + "px");
    if (phone) { var on = all.filter(function (e) { return !e.hidden; }); room(on, W - (PER < n ? 112 : 0) - gap * (on.length - 1), H - sw - 12, few ? least : Math.round((ST.rule === "deploy" ? 196 : 84) * big) + 46, big); }
    ROOT.querySelector('[data-f="less"]').disabled = !PAGE; ROOT.querySelector('[data-f="more"]').disabled = (PAGE + 1) * PER >= n;
    draw();
  }
  /* a card as it is built: its face alone, its words whole and out of sight */
  function plain(e) { var t = e.querySelector(".tx"); e.classList.remove("wd"); e.style.removeProperty("--c"); if (t._cut) { t.innerHTML = text(e.dataset.id); t._cut = false; } }
  /* one page of a phone. A column is as wide as the card's own words need: all alike if all stand whole so; else the short ones lend room, then the faces beside
     long words shrink, and only then is a card cut. No column is under the room of its buttons (low) */
  function room(on, W, H, low, big) {
    var k = on.length, share = Math.floor(W / k), names = 0, w, h, most; low = Math.min(low, share);
    ROOT.style.setProperty("--n", "auto"); on.forEach(function (e) { wide(e, Math.min(share, Math.max(low, 280 * big))); }); on.forEach(function (e) { names = Math.max(names, e.querySelector(".nm").offsetHeight); });
    h = Math.max(96, Math.min(H - names, innerHeight * .68)); w = Math.floor(h * 7 / 12); most = w + Math.round(280 * big); ROOT.style.setProperty("--n", names + "px"); ROOT.style.setProperty("--w", w + "px"); ROOT.style.setProperty("--h", h + "px");
    if (share < 176 * big) return;   // too narrow for words: the name says which card it is
    function face(e, s) { e.style.setProperty("--fw", Math.floor(w * s) + "px"); e.style.setProperty("--fh", Math.floor(h * s) + "px"); }
    function stands(e, c) { wide(e, c); var t = e.querySelector(".tx"), l = t.lastElementChild, m = e.querySelector(".nm"); return !l || l.offsetTop + l.offsetHeight <= t.clientHeight - 2 && t.scrollWidth <= t.clientWidth + 1 && m.scrollHeight <= m.clientHeight + 1; }
    /* the narrowest column in which its words stand whole beside a face of this size */
    function need(e, s, hi) { face(e, s); if (!stands(e, hi)) return Infinity; if (stands(e, low)) return low; var a = low, b = hi; while (b - a > 3) { var c = (a + b) >> 1; if (stands(e, c)) b = c; else a = c; } return b; }
    on.forEach(function (e) { e.classList.add("wd"); face(e, 1); }); var even = Math.min(share, most); if (on.every(function (e) { return stands(e, even); })) return;
    var hi = W - low * (k - 1), full = on.map(function (e) { return need(e, 1, hi); }), at = full, s = 1, sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); };
    for (var i = 1; i < SMALLER.length && sum(at) > W; i++) { s = SMALLER[i]; at = on.map(function (e, j) { return full[j] <= share ? full[j] : Math.min(full[j], need(e, s, hi)); }); }
    if (at.every(function (c) { return c <= even; })) at = on.map(function () { return even; });   // alike again, once the faces have made the room
    var keep = on.map(function () { return true; }), left = W, cuts = 0;
    if (sum(at) > W) {   // the shortest first, two copies alike; each of the rest keeps room for a cut
      var least = Math.min(share, Math.max(low, Math.round(w * s + 130 * big))), byId = {}; keep = on.map(function () { return false; }); cuts = k; on.forEach(function (e, j) { (byId[e.dataset.id] = byId[e.dataset.id] || []).push(j); });
      Object.keys(byId).sort(function (a, b) { return at[byId[a][0]] - at[byId[b][0]]; }).forEach(function (id) { var l = byId[id], c = at[l[0]] * l.length; if (c + (cuts - l.length) * least > left) return; l.forEach(function (j) { keep[j] = true; }); left -= c; cuts -= l.length; });
      at = at.map(function (c, j) { return keep[j] ? c : Math.min(Math.floor(left / cuts), Math.max(most, least)); });
    }
    /* what is left over goes to all alike */
    for (var more = W - sum(at), open; more >= k; more = W - sum(at)) { open = at.filter(function (c) { return c < most; }).length; if (!open) break; at = at.map(function (c) { return c < most ? Math.min(most, c + Math.max(1, Math.floor(more / open))) : c; }); if (sum(at) > W) break; }
    on.forEach(function (e, j) { face(e, full[j] <= share || at[j] >= full[j] ? 1 : s); if (keep[j] ? !stands(e, at[j]) : true) cut(e, at[j], stands); });
  }
  function wide(e, c) { e.style.setProperty("--c", c + "px"); }
  /* words that cannot stand whole: as many abilities as fit, or, of one too long for the panel by itself, as many of its sentences; then the line that says so */
  function cut(e, c, stands) {
    var t = e.querySelector(".tx"), all = pieces(e.dataset.id), n = all.length, line = '<p class="more">MORE ON THE CARD: PRESS i</p>', fits = function (l) { t.innerHTML = l.map(piece).join("") + line; return stands(e, c); }, s, i; t._cut = true;
    while (n > 0 && !fits(all.slice(0, n))) n--;
    if (n < all.length && !all[n].one && !fits([all[n]])) {
      s = all[n].say.match(/[\s\S]*?[.!?](?=\s|$)|[\s\S]+$/g) || []; for (i = s.length - 1; i > 0; i--) if (fits(all.slice(0, n).concat({ em: all[n].em, say: s.slice(0, i).join("") }))) return;
    }
    if (n) fits(all.slice(0, n)); else e.classList.remove("wd");
  }
  F.fit = fit; addEventListener("resize", function () { if (ROOT) fit(); }); if (window.MutationObserver) new MutationObserver(function () { if (ROOT && !OFF) fit(); }).observe(DE, { attributes: true, attributeFilter: ["style"] });   // the text setting
  if (document.fonts && document.fonts.load) {   // the letters are there before the first fan; should they come late, it is measured again
    ["600 14px Barlow", "500 14px Barlow", "700 14px Barlow", "700 14px Rajdhani"].forEach(function (f) { document.fonts.load(f).catch(function () { }); });
    document.fonts.addEventListener("loadingdone", function () { if (ROOT && !OFF) fit(); });
  }

  /* a change of his: the cards slide to their new places; with reduced motion they stand there at once */
  function change(what) {
    if (!ROOT || OFF || !question()) return; var was = spots(); FULL = what() === false && !R.sorts(ST); draw(); slide(was); try { IN().SFX.select && IN().SFX.select(); } catch (e) { }
  }
  function spots() { var o = {}; Array.prototype.forEach.call(ROOT.querySelectorAll(".s20nCard"), function (e) { o[e.dataset.k] = e.getBoundingClientRect(); e.style.transform = ""; e.style.transition = ""; }); return o; }
  function slide(was) { if (still()) return; Array.prototype.forEach.call(ROOT.querySelectorAll(".s20nCard"), function (e) { var a = was[e.dataset.k], b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (b.width && Math.abs(dx) + Math.abs(dy) > 1) e.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 170, easing: "ease-out" }); }); }
  function toggle(c) { if (ST && R.one(ST)) return take(c); change(function () { return R.sorts(ST) ? R.put(ST, c.k, !c.top) : R.pick(ST, c.k); }); }
  function turn(by) { var n = PAGE + by; if (n < 0 || n * PER >= ROOT.querySelectorAll(".s20nCard").length) return; PAGE = n; FULL = false; fit(); }
  function read(id) { FOCUS = document.activeElement; S.read(S.byId[id], {}); }
  function reading() { var e = document.getElementById("s20tRead"); return !!e && !e.hidden; }

  // ---------------------------------------------------------------- presses: a tap, a flick up or down, a drag along the row, a hold to read
  function listen(root) {
    ["pointerdown", "pointerup", "touchstart", "touchend", "wheel", "click"].forEach(function (t) { root.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    root.addEventListener("pointerdown", function (e) {
      if (DN && !e.isPrimary) return drop(true); drop(true); var u = document.elementFromPoint(e.clientX, e.clientY) || root, el = u.closest("#s20nFan .s20nCard"), b = e.target.closest("button"), late = OFF || performance.now() < READY || ST && R.one(ST) && near(CAME, e);
      DN = { id: e.pointerId, type: e.pointerType, x: e.clientX, y: e.clientY, t: e.timeStamp, el: el, c: el && card(el), b: b, dead: late || e.button > 0, right: e.button === 2 }; if (DN.dead) return;
      if (el && !b) DN.hold = setTimeout(function () { if (!DN || DN.went) return; DN.held = true; read(el.dataset.id); }, 480);
    }, true);
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button"), d = DN, el = e.target.closest(".s20nCard"); DN = null; if (e.detail === 0 && !b && el && card(el) && e.target.closest(".fc")) return performance.now() >= READY && toggle(card(el));   // a reader's own press
      if (!b || b.disabled || OFF || e.detail !== 0 && (!d || d.dead || d.b !== b || d.went) || performance.now() < READY) return; press(b, el);
    });
    root.addEventListener("contextmenu", function (e) { e.preventDefault(); e.stopPropagation(); var el = e.target.closest(".s20nCard"), d = DN; DN = null; if (el && card(el) && d && d.right && d.type === "mouse" && !OFF && performance.now() >= READY) R.one(ST) ? read(el.dataset.id) : toggle(card(el)); });   // where a tap takes the card, the right button only reads it
  }
  function press(b, el) {
    var k = b.dataset.f, c = el && card(el);
    if (k === "go") return confirm(); if (k === "undo") return IN().undo(); if (k === "look") { AWAY = true; hide(); IN().render(); return; }
    if (k === "less" || k === "more") return turn(k === "more" ? 1 : -1); if (k === "read") return read(el.dataset.id); if (!c) return;
    if (k === "top" || k === "bottom") return change(function () { return c.top === (k === "top") ? R.swap(ST, c.k) : R.put(ST, c.k, k === "top"); });
    if (k === "pick") return toggle(c); if (/^row/.test(k)) R.one(ST) ? take(c, k.slice(3)) : change(function () { return R.pick(ST, c.k, k.slice(3)); });
  }
  /* the card in his fingers goes back to its place: nothing is changed */
  function drop(back) { if (!DN) return; clearTimeout(DN.hold); if (DN.went && back && ROOT) { var was = spots(); DN.el && DN.el.classList.remove("up"); slide(was); } if (back) DN = null; }
  addEventListener("pointermove", function (e) {
    var d = DN; if (!d || d.dead || e.pointerId !== d.id || !ROOT || OFF || d.held) return; var dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.went && Math.hypot(dx, dy) > (d.type === "mouse" ? 6 : 10)) { d.went = true; clearTimeout(d.hold); if (d.el && d.c && !d.b && R.sorts(ST)) d.el.classList.add("up"); }
    if (!d.went || !d.c || d.b || !R.sorts(ST)) return; d.el.style.transform = "translate(" + Math.round(dx) + "px," + Math.round(dy) + "px)"; var to = d.to = placeAt(e.clientX, d), i = ST.cards.indexOf(d.c), step = d.el.offsetWidth + (parseFloat(d.el.parentNode.style.gap) || 0);
    Array.prototype.forEach.call(d.el.parentNode.children, function (o, k) { if (o !== d.el) { o.style.transition = still() ? "" : "transform .14s ease-out"; o.style.transform = k > i && k <= to ? "translateX(" + -step + "px)" : k < i && k >= to ? "translateX(" + step + "px)" : ""; } });
  }, true);
  /* the place in the row under the finger */
  function placeAt(x, d) { var row = d.el.parentNode, l = Array.prototype.slice.call(row.children), at = x - row.getBoundingClientRect().left + row.offsetLeft, gap = parseFloat(row.style.gap) || 0, i = 0; while (i < l.length - 1 && at >= l[i].offsetLeft + l[i].offsetWidth + gap) i++; return i; }   // the columns need not be alike
  addEventListener("pointerup", function (e) {
    var d = DN; if (!d || e.pointerId !== d.id) return; clearTimeout(d.hold); if (d.dead || !ROOT || OFF || d.b) return;   // a button is told by its click
    if (d.held || !d.el || !d.c) { DN = null; if (d.went && !d.held && !R.sorts(ST)) swipe(d, e); return; }
    var dx = e.clientX - d.x, dy = e.clientY - d.y, quick = e.timeStamp - d.t < 380, r = ROOT.querySelector(".row").getBoundingClientRect(), inside = e.clientY > r.top - 12 && e.clientY < r.bottom + 12 && e.clientX > 0; DN = null;
    if (!d.went) { if (e.timeStamp - d.t >= 480) return read(d.el.dataset.id); return toggle(d.c); }
    d.el.classList.remove("up"); if (!R.sorts(ST)) { DN = null; return swipe(d, e); }
    if (Math.abs(dy) > 34 && Math.abs(dy) > 1.3 * Math.abs(dx) && (quick || inside)) return change(function () { return R.put(ST, d.c.k, dy < 0); });
    change(function () { return inside && d.to != null && Math.abs(dx) > Math.abs(dy) * .6 ? R.move(ST, d.c.k, d.to) : true; });
  }, true);
  function swipe(d, e) { var dx = e.clientX - d.x; if (Math.abs(dx) > 40 && Math.abs(dx) > 1.3 * Math.abs(e.clientY - d.y)) turn(dx < 0 ? 1 : -1); }
  addEventListener("pointercancel", function (e) { if (DN && e.pointerId === DN.id) drop(true); }, true);
  addEventListener("pointerdown", function (e) { if (DN && ROOT && !ROOT.contains(e.target)) drop(true); }, true);

  // ---------------------------------------------------------------- keys: up and down for top and bottom, left and right for the order, Enter confirms
  /* the fan puts the focus on its first card unseen: the first key shows where it stands, the next one takes the card */
  function seen(at) { if (at.matches(":focus-visible")) return true; at.blur(); at.focus({ preventScroll: true, focusVisible: true }); return false; }
  addEventListener("keydown", function (e) {
    if (/^(Enter| )$/.test(e.key) && performance.now() - SENT < AGAIN) { e.preventDefault(); e.stopPropagation(); return; }   // a key pressed twice is one press, as a tap is
    if (!ROOT || ROOT.hidden || reading() || document.querySelector("#s45:not([hidden])") || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, at = document.activeElement, el = at && at.closest && at.closest("#s20nFan .s20nCard"), c = el && card(el), b = at && at.closest && at.closest("#s20nFan button"), own = function () { e.preventDefault(); };
    e.stopPropagation(); if (OFF) return own(); if (k === "Escape") return own(); if (performance.now() < READY && k !== "Tab") return own();
    if (k === "Tab") { var f = Array.prototype.filter.call(ROOT.querySelectorAll('button:not([disabled]),[tabindex="0"]'), function (q) { return q.offsetWidth; }), i = f.indexOf(at); own(); return f[(i + (e.shiftKey ? f.length - 1 : 1) + (i < 0 && e.shiftKey ? 1 : 0)) % f.length].focus({ preventScroll: true }); }
    if (k === "Enter") {   // no card is taken only from the button that says so, and one card only where the focus is seen to stand
      if (b && /^(look|undo|read|less|more)$/.test(b.dataset.f)) return e.repeat ? own() : undefined; own(); if (e.repeat) return; if (b && b.dataset.f === "go" || R.sorts(ST) || !R.one(ST) && chosen(ST).length) return confirm();
      return !R.one(ST) || !c ? undefined : b ? press(b, el) : seen(at) && take(c);
    }
    if (!c) return; if (k === " " && !b) { own(); return e.repeat || R.one(ST) && !seen(at) ? undefined : toggle(c); }
    if (R.sorts(ST) && /^Arrow(Up|Down)$/.test(k)) { own(); return c.top === (k === "ArrowUp") ? undefined : change(function () { return R.put(ST, c.k, k === "ArrowUp"); }); }
    if (/^Arrow(Left|Right)$/.test(k)) { own(); var by = k === "ArrowRight" ? 1 : -1; if (R.sorts(ST)) return change(function () { return R.move(ST, c.k, ST.cards.indexOf(c) + by) || true; }); var next = by > 0 ? el.nextElementSibling : el.previousElementSibling; if (next && next.hidden) { turn(by); } if (next) { var q = next.querySelector(".fc"); q.focus({ preventScroll: true }); } }
  }, true);
})();
