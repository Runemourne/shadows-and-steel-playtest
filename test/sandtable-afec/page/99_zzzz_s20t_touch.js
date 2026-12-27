/* Sprint 20, package M0-51 (ui-frontend, number 99_zzzz_s20t): Page 1, touch. The hand on the redesign's table.
   docs/plans/sprint20/words/redesign_page_words.json, group "touch", holds every line here. Acts only while a game of the redesign is on
   the sideways table (S45T.on()); battle.js asks it through the doors of patches_99_zzzz_s20t_touch.py.

     letting go sends; a tap on a lit card acts when the card is the whole answer; else the tap lifts it and the second tap sends
     what is said at the finger, on the lit cards and on the plates comes from the question's own answers (words, x) or the printed line
     nothing here knows a rule: where the page is not told why something is closed, the line says only that it is

   HELD is the card in his hand: {id, uid, n, down}. It lives only for the question it was lifted at (n) and while battle.js has it chosen (G.sel).
   RUN is what he has already said the whole of: the marked discards, or the target he dropped an Effect on. */
(function () {
  "use strict";
  var T = window.S45T = {}, S = window.S45, $ = function (id) { return document.getElementById(id); }, DE = document.documentElement;
  var HELD = null, SETS = null, MARKS = {}, GUARD = null, RUN = null, WHY = null, TOLD = null, LAND = null;
  function IN() { return window.S45_IN; }
  function G() { return IN().G; }
  function esc(s) { return S.esc(s); }
  T.on = function () { return !!(S.on() && window.S19Q && S19Q.on()); };
  function live() { return IN().live(); }
  function view() { return G().view; }
  function small() { return innerHeight < 520; }
  function face(id) { return S.byId && S.byId[id] || {}; }
  function handOf(id) { return (view().you.hand || []).filter(function (c) { return c.id === id; })[0]; }
  function mine(uid) { var o = IN().O()[uid]; return !!o && o.side === "own"; }

  // ---------------------------------------------------------------- the answers a card can give
  function answers(key) { var p = G().pend, M = IN().maps(); if (!p || p.fan) return []; return M.src[key] || M.card[key] || S.optionsFor(p, key) || []; }
  function meta(i) { return (G().pend.meta || [])[i] || {}; }
  function facts(i) { return (G().pend.x || [])[i] || {}; }
  function words(i) { return G().pend.options[i]; }
  function hides(list) { return list.filter(function (i) { return meta(i).t === "hide"; }); }
  function faceUp(list) { return list.filter(function (i) { return meta(i).t !== "hide"; }); }
  function guards(p) { return !!p && p.kind === "reaction" && /GUARD with which card/.test(p.prompt); }
  function drawFirst(p) { return !!p && p.kind === "discard" && S.ending(p) >= 0; }   // the discard before the draw: he may keep them all
  function down() { return !!(HELD && HELD.down); }
  function held(key) { var g = G(); if (HELD && (!g.pend || HELD.n !== g.pend.n || g.sel !== HELD.key)) { HELD = null; SETS = null; } return HELD && (key == null || HELD.key === key) ? HELD : null; }
  /* only what the switch stands on: face up, or Hidden */
  function now(key) { var l = answers(key); return HELD && HELD.key === key && HELD.down ? hides(l) : faceUp(l); }

  // ---------------------------------------------------------------- the prices, and what he keeps
  function supplyIn(i) { var x = facts(i), m = /\bfor (\d+) Supply\b/.exec(words(i)); return x.supply != null ? x.supply : m ? +m[1] : 0; }
  /* 1 Lift for each answer of the step that spends Lift. A deploy that a card gives asks its own question, and its Lift went with that card's line.
     An Effect played in Command costs the Lift its Command line prints: the facts sent name only its Supply and ISR */
  function spendsLift() { return /^Spend \d+ Lift/.test(G().pend.prompt); }
  function liftIn(i) { var m = meta(i), t = m.t, c; if (t === "effect") { c = spendsLift() && /(\d+) total Lift/.exec(text0(m.card).split(/ Operations \u2014 /)[0]); return c ? +c[1] : 0; } return /^(hide|wd|up)$/.test(t) || t === "dep" && spendsLift() ? 1 : 0; }
  function givesLift(i) { return meta(i).t === "dep" && meta(i).row === "Base" ? (S.data.printed[meta(i).card] || {}).lift || +(/Lift (\d+)/.exec(text0(meta(i).card)) || [0, 0])[1] : 0; }   // a new Temporary Base gives its Lift at once
  function price(i) {
    var l = liftIn(i), s = supplyIn(i), r = facts(i).isr || 0, y = view().you, out = [], keep = [];
    if (l) { out.push(l + " Lift"); keep.push(y.lift - l + givesLift(i) + " Lift"); } if (s) { out.push(s + " Supply"); keep.push(y.sup - s + " Supply"); } if (r) { out.push(r + " ISR"); keep.push(y.isr - r + " ISR"); }
    return { is: out.join(", ") || "No price", keep: keep.length ? " You keep " + keep.join(", ") + "." : "", s: s, l: l, r: r };
  }
  /* who supports this way to attack (x.support): short, for the line at the finger; whole, for the choice between ways, with what the card's own Support line gives */
  function gives(id) { var w = ""; ((S.data.printed[id] || {}).abilities || []).forEach(function (a) { if (!w && !a.attached && /Support/.test(a.timing || "")) w = a.text.split(" \u2014 ").pop(); }); return w; }
  function helped(x) { var l = (x.support || []).map(function (h) { return h.name; }); return l.length ? " Supported by " + l.join(" and ") + ", which become" + (l.length > 1 ? "" : "s") + " Exhausted." : ""; }
  function helpedWhole(x) { return (x.support || []).map(function (h) { return " " + h.name + " becomes Exhausted: " + gives(h.id); }).join(""); }
  /* what an attack does, from the engine's own reckoning of that answer */
  function outcome(x, bare) { return result(x) + (bare ? "" : helpedWhole(x)); }
  function result(x) {
    if (x.unknown) return "ATK " + x.atk + (x.atk_on_a_capability !== x.atk ? " (" + x.atk_on_a_capability + " on a Capability)" : "") + ". Face down: result unknown.";
    return "It takes " + x.hits.join(" and ") + (x.destroyed ? x.degrades ? ": Degraded" : ": destroyed" : "") + ". " + (x.spared ? "Yours takes 0." : "Yours takes " + x.back + (x.own_lost ? ": destroyed" : "") + ".");
  }
  /* a printed line that says what becomes of the attacker, or what it costs, after its own attack: the facts sent do not say it */
  T.afterwards = function (uid) {
    var u = IN().unit(uid), c = u && S.data.printed[u.id], m = null; if (!c) return "";
    c.abilities.concat(u.attached && S.data.printed[u.attached.id] ? S.data.printed[u.attached.id].abilities : []).forEach(function (a) { m = m || /After (?:attacking|this Capability attacks)[^.]*\./.exec(a.text); }); return m ? m[0] : "";
  };
  /* once in a match, at the first question he takes up an attacker in: by a tap or in a drag */
  function canChange(uid, n) { var g = G().info && G().info.seed; if (TOLD === null || TOLD.g !== g) TOLD = { g: g, uid: uid, n: n }; return TOLD.n === n ? " A GUARD or a Response can change these numbers." : ""; }
  function attackLine(i, how) {
    var x = facts(i), c = price(i), more = T.afterwards(meta(i).src);
    return (how || "") + (x.ambush ? "Ambush, turned face up: " : "") + c.is + ". " + outcome(x, true) + helped(x) + (more ? " " + more : "") + c.keep;
  }
  /* the card he is about to hit, named first; two of one name are told apart by where they stand */
  function targetName(uid) {
    var v = view().bot, n = S.nameOf(uid), like = v.front.concat(v.rear, v.bases || []).filter(function (u) { return S.nameOf(u.uid) === n; }).length, w = "";
    if (like > 1) [["front", "Frontline"], ["rear", "Rear Area"]].forEach(function (r) { v[r[0]].forEach(function (u, k) { if (u.uid === uid) w = " (" + r[1] + " " + (k + 1) + ")"; }); });
    return n.charAt(0).toUpperCase() + n.slice(1) + w + ". ";
  }
  function text0(id) { var a = (S.data.printed[id] || {}).abilities || []; return a.length ? a[0].text : ""; }
  function effectLine(i, onto) {
    var x = facts(i), c = price(i), b = x.exhausts || [], hf = /[Pp]ay (\d+) Homefront .*, or pay (\d+) Homefront/.exec(text0(meta(i).card));
    return (face(meta(i).card).timer ? "Mission Track: " : "Play it: ") + (hf ? (c.is === "No price" ? "" : c.is + ", ") + hf[1] + " Homefront or " + hf[2] + " Homefront, by the half you choose" : c.is) + "." + (/^SALVAGE \d+ to /.test(text0(meta(i).card)) ? " And " + /^SALVAGE \d+/.exec(text0(meta(i).card))[0] + "." : "") + (b.length ? " It exhausts " + (b.length > 1 ? "one Base: " : "") + b.join(" or ") + "." : "") + (x.ends ? " It works at once and " + x.ends + "." : "") + (x.names ? NEXT : x.names == null && onto && !/^Condition/.test((S.data.printed[meta(i).card] || {}).type || "") ? " Paid first. If it names a target, you name it next." : "") + c.keep;
  }
  function rowName(r) { return r === "F" ? "Frontline" : r === "R" ? "Rear Area" : "Your Bases"; }
  function putLine(i, bare) {
    var m = meta(i), c = price(i), x = facts(i);
    if (m.t === "effect") return effectLine(i); if (m.t === "attack") return attackLine(i);
    if (m.t === "dep" || m.t === "hide") return (bare ? "" : rowName(m.row) + (m.t === "hide" ? ", Hidden" : "") + ": ") + c.is + "." + (x.late ? " It enters Exhausted: the enemy\u2019s " + x.late + "." : "") + (givesLift(i) ? " This Base adds " + givesLift(i) + " Lift now." : "") + c.keep;
    if (m.t === "up") return (m.use === "attach" ? "Tuck beneath " : "Upgrade ") + S.nameOf(m.dst) + ": " + c.is + "." + c.keep;
    if (m.t === "card") return G().pend.kind === "discard" ? "Let go: discard it." : /^Respond with/.test(words(i)) ? "Respond: " + (x.pays ? paid(i, m.card) + "." + raisedBy(i, m.card) + (x.names ? NEXT : "") : asPrinted(printed(m.card, false, /Response/), " printed") + ". An enemy card can raise it.") : words(i) + ".";
    return words(i) + ".";
  }
  /* the price printed on a line whose price is not sent as a number: what stands before its dash or colon; without one, the whole line */
  function printed(id, attached, when) {
    var c = S.data.printed[id], out = []; if (!c) return "";
    /* the line beneath another card may print its own moment in its words ("Operations • Action — ..."), after the price of tucking it there */
    c.abilities.filter(function (a) { return !!a.attached === !!attached && (when.test(a.timing) || attached && when.test(a.text.split(" \u2014 ")[0])); }).forEach(function (a) {
      /* a line that holds an Action and a Response: the half that is asked for */
      var two = a.text.split(/(?:^| )((?:Battle )?(?:Action|Response)) \u2014 /), t = a.text, k = 1; for (; k < two.length; k += 2) if (when.test(two[k])) { t = two[k + 1]; break; }
      var m = /(?:^|[.)] )((?:Exhaust|Pay|SALVAGE|Discard)[^.:\u2014]*?)(?: \u2014 |: )/.exec(t) || /^(Exhaust(?: the host)?|SALVAGE \d+)(?= to )/.exec(t) || /(exhaust this unit(?: and pay \d+ Supply)?)/.exec(t); out.push(m ? m[1] : "");
    });
    /* what a card costs from the hand is no part of the price of its line beneath another card */
    var hand = attached ? "" : [c.supply ? c.supply + " Supply" : "", c.isr ? c.isr + " ISR" : ""].filter(Boolean).join(", "), l = out.filter(Boolean)[0];
    return [hand, l].filter(Boolean).join(", ") || (hand === "" && !attached && c.supply != null ? "No price" : "Price on the card");
  }
  var NEXT = " Paid first, then you name its target.";
  /* where the page is not told what a Response really costs, its price is known only as printed: an enemy card can raise it */
  function asPrinted(w, tail) { return w === "Price on the card" ? w : w + tail; }
  /* told (x.pays): the Supply and the ISR that will be taken, and after them what else its line prints as its price */
  function paid(i, id) {
    var y = facts(i).pays, w = printed(id, false, /Response/), more = w === "No price" || w === "Price on the card" ? "" : w.replace(/\b(?:and )?(?:Pay )?\d+ (?:Supply|ISR)\b/gi, "").replace(/(?:^|,)\s*(?=,|$)/g, "").replace(/^\s*,\s*|\s*,\s*$/g, "").trim();
    return [y.supply ? y.supply + " Supply" : "", y.isr ? y.isr + " ISR" : "", more].filter(Boolean).join(", ") || (w === "Price on the card" ? w : "No price");
  }
  /* what an enemy card adds to it, from the two numbers: what is taken and what is printed */
  function raisedBy(i, id) {
    var y = facts(i).pays, w = printed(id, false, /Response/), n = function (k) { return (w.match(new RegExp("\\d+ " + k + "\\b", "gi")) || []).reduce(function (a, q) { return a + parseInt(q, 10); }, 0); }, more = [["supply", "Supply"], ["isr", "ISR"]].map(function (k) { var d = (y[k[0]] || 0) - n(k[1]); return d > 0 ? d + " " + k[1] : ""; }).filter(Boolean);
    return more.length && w !== "Price on the card" ? " Enemy cards raised it by " + more.join(" and ") + "." : "";
  }
  T.answerPrice = function (id, i) { if (i == null) i = answers(id).filter(function (k) { return meta(k).t === "card"; })[0]; return up(i != null && facts(i).pays ? paid(i, id) : asPrinted(printed(id, false, /Response/), " printed")); };

  // ---------------------------------------------------------------- why not
  /* true and short. What the page cannot read off the table it is not told, and then the line says only that it can't */
  function stands(uid, row) { return ((view().you || {})[row] || []).some(function (q) { return q.uid === uid; }); }
  function full(row) { var n = S.rowTaken(view().you, row); return n[1] && n[0] >= n[1] ? "Your " + (row === "front" ? "Frontline" : "Rear Area") + " is full: " + n[0] + " of " + n[1] + " slots." : ""; }
  function whyCard(id, row, onto) {
    var p = G().pend, c = S.data.printed[id] || {}, y = view().you, l = now(id), all = answers(id), unit = /^(Capability|Enabler)/.test(c.type || "");
    if (p.kind === "deploy" && !(l.length)) {
      if (spendsLift() && y.lift < 1 && (unit || c.stock != null)) return "Not enough Lift: you have 0.";
      if (unit && row && full(row)) return full(row);
      if ((unit || c.stock != null) && c.deploy > y.sup) return "Not enough Supply: it costs " + c.deploy + ", you have " + y.sup + ".";
      return all.length && !down() ? "It can\u2019t be played face up now." : "This card can\u2019t be played now.";
    }
    if (p.kind === "action" && !l.length && !unit) { if (c.supply > y.sup) return "Not enough Supply: it costs " + c.supply + ", you have " + y.sup + "."; if (c.isr > y.isr) return "Not enough ISR: it costs " + c.isr + ", you have " + y.isr + "."; }
    if (!l.length) return "This card can\u2019t be played now.";
    if (onto) return "It can\u2019t go on that card.";
    if (row && l.some(function (i) { return meta(i).row; })) return full(row) || "It can\u2019t go in that row.";
    return l.some(function (i) { return meta(i).row; }) ? "Let go in one of your rows." : l.some(function (i) { return meta(i).dst; }) ? "Let go on one of the lit cards." : "";
  }
  /* the Terrain Card's own first sentence, when it is the ground that refuses the attack and not the unit's range */
  function ground() { var v = view(), i = G().info || {}, t = String(v.rule || "").split(". ")[0].replace(/\.$/, "").replace(/'/g, "\u2019"); return " " + v.terrain + (/^T\d/.test(i.terrain_key || "") ? " (" + i.terrain_key + ")" : "") + ": " + t.charAt(0).toLowerCase() + t.slice(1) + "."; }
  /* the engine's own first reason (page_45r.py, why_not_a_target), in the words of the unit's printed attack */
  function barred(word, u, t, y) {
    var c = S.data.printed[u.id] || {}, r = String(c.range || "").split(" vs "), d = Math.abs(y.marker - view().bot.marker), hits = r[1] ? " It attacks " + r[1].replace(" \u2022 ", " ").replace(/\/(Air|Maritime)/, " or $1").replace("Unit/Base", "Units and Bases").replace(/Unit$/, "Units") + (word === "restriction" ? ", within its printed limits." : ".") : "";
    var b = /\((\d+)(?:\D(\d+))?\)/.exec(r[0]), cost = /^price (\d+) (\d+)$/.exec(word);   // the price comes with its Supply and its ISR
    if (word === "distance") return b && d >= +b[1] && d <= +(b[2] || b[1]) ? ground() : " Out of range: it reaches " + r[0] + ", and the Force Markers are " + d + " Zone" + (d === 1 ? "" : "s") + " apart.";
    if (word === "tags" || word === "restriction") return hits; if (word === "screened") return " The enemy\u2019s Frontline screens it."; if (word === "Temporary Base first") return " Destroy the Temporary Base first."; if (word === "Degraded") return " This Base is Degraded.";
    if (t && !t.hidden && t.conc > y.isr) return " Its Concealment is " + t.conc + ", you have " + y.isr + " ISR."; return !cost ? "" : +cost[2] > y.isr ? " Not enough ISR: it costs " + cost[2] + ", you have " + y.isr + "." : " Not enough Supply: it costs " + cost[1] + ", you have " + y.sup + ".";
  }
  function whyUnit(uid, foe, row) {
    var p = G().pend, u = IN().unit(uid) || {}, t = foe && IN().unit(foe), y = view().you, l = answers(uid);
    if (p.kind === "action") {
      if (u.ex) return "It is Exhausted: it can\u2019t attack."; if (!foe) return l.some(function (i) { return meta(i).t === "attack"; }) ? "Let go on a lit target." : "It has no attack to make now.";
      var note = (p.notes || []).filter(function (n) { return t && t.name && n.indexOf(t.name + ": ") === 0; })[0]; if (note) return note.slice(t.name.length + 2);
      return "This unit can\u2019t attack that." + barred(((p.bars || {})[uid] || {})[foe], u, t, y);
    }
    if (p.kind === "arrange") return !row ? (l.length ? "Let go in the other row." : "This card can\u2019t move now.") : stands(uid, row) ? "It stands there already." : full(row) || "This card can\u2019t move now.";
    return p.kind === "deploy" ? "Cards move after you deploy." : "It can\u2019t do that now.";
  }

  // ---------------------------------------------------------------- send
  /* only to the question that stood when he lifted the card */
  function send(i, n) { var g = G(); if (!g.pend || g.pend.n !== n || i == null) return put(); HELD = null; SETS = null; WHY = null; g.sel = null; g.selT = null; DONE = AT; shutRead(); stays(); S.send(i); clean(); }
  /* a card placed by taps: its strip stays, at rest and without the card, until the next row of buttons is laid: the row beneath it would be seen for a quarter of a second */
  var LEAVE = null;
  function stays() { var u = $("s20tUp"); if (!u || u.hidden || !u.innerHTML || !window.MutationObserver || !$("pCancel")) return; if (LEAVE) leave(); LEAVE = { o: new MutationObserver(function () { if (!$("pCancel")) leave(); }), t: setTimeout(leave, 700) }; LEAVE.o.observe($("prompt"), { childList: true, subtree: true }); u.classList.add("s20tLeaves"); }
  function leave() { var u = $("s20tUp"); if (!LEAVE) return; clearTimeout(LEAVE.t); LEAVE.o.disconnect(); LEAVE = null; u.classList.remove("s20tLeaves"); stripGone(); u.innerHTML = ""; u._h = ""; u.hidden = true; }
  function put() { DONE = AT; HELD = null; SETS = null; WHY = null; var g = G(); g.sel = null; g.selT = null; IN().render(); T.draw(); }   // put it down: nothing is played
  /* one answer: send it. Several ways to attack one target: the sets of Supporters stand at the foot */
  function go(idx) { var n = G().pend.n; if (idx.length === 1) return send(idx[0], n); SETS = { idx: idx, n: n }; if (!held()) { var m = meta(idx[0]); lift(m.src || m.card, !!m.src); } S.prompt(); T.draw(); }
  S.confirm = function (idx) { go([].concat(idx)); };
  var LAY = [];   // where the cards of an open hand lay as one of them was lifted: the hand makes way for the strip
  function lift(key, unit) { var g = G(); if (!small() && !unit && !HELD) LAY = Array.prototype.map.call(document.querySelectorAll("#s19cHand .r[data-s19c]"), function (e, i) { var r = e.getBoundingClientRect(); return { id: e.dataset.s19c, ix: i, l: r.left, t: r.top, r: r.right, b: r.bottom }; }); if (!HELD || HELD.key !== key || HELD.n !== g.pend.n) HELD = { key: key, uid: unit ? key : null, id: unit ? null : key, n: g.pend.n, down: !unit && onlyHidden(key) }; DONE = AT; g.sel = key; g.selT = null; WHY = null; if (S19C.up) { UP = AT; IN().raise(false); } IN().render(); T.draw(); }
  /* a card taken from the raised hand: the hand drops away and leaves the table under the same finger. No answer from a second press in the
     same place for a second and more after that: a double tap only lifts the card. A press anywhere else is his next act, however quick */
  function tooSoon(x, y) { return S19C.up || AT.t - UP.t < 1400 && Math.hypot(x - UP.x, y - UP.y) < 44; }
  /* the second half of a double tap: the spot of the act before it, less than half a second later. One act, never two */
  function echo() { return AT !== DONE && AT.t - DONE.t < 450 && Math.hypot(AT.x - DONE.x, AT.y - DONE.y) < 26; }
  function no(line) { WHY = { t: line, at: Date.now(), n: G().pend && G().pend.n }; T.draw(); }

  // ---------------------------------------------------------------- a tap
  /* where and when his finger last lifted. A press that the pace files kept and give again counts from the moment he made it */
  var AT = { x: 0, y: 0, t: -1e5 }, UP = { t: -1e5, x: 0, y: 0 }, DONE = AT, MADE = AT;
  addEventListener("pointerup", function (e) { AT = { x: e.clientX, y: e.clientY, t: e.isTrusted || Math.hypot(e.clientX - MADE.x, e.clientY - MADE.y) > 14 ? e.timeStamp : MADE.t }; if (e.isTrusted) MADE = AT; }, true);
  /* the choices that this card joins: the one with it alone, else the only one it is in. More than one: he says which, below */
  function joins(uid) { var l = SETS.idx.filter(function (i) { return (meta(i).sup || []).indexOf(uid) >= 0; }), one = l.filter(function (i) { return meta(i).sup.length === 1; }); return one.length ? one.slice(0, 1) : l; }
  /* a tap on the table: o is what lies under it, or null */
  T.tap = function (o) {
    if (echo()) return; if (!live()) { if (o && o.u) read(o.u); return; }
    var h = held(), p = G().pend, M = IN().maps(), uid = o && o.uid, row = IN().rowAt(AT.x, AT.y);
    if (SETS) { var j = uid ? joins(uid) : []; return j.length === 1 ? send(j[0], SETS.n) : j.length ? no(S.nameOf(uid) + " can join in more than one way. Choose below.") : put(); }
    if (h && !h.uid && tooSoon(AT.x, AT.y)) return;
    if (h && uid && uid === h.uid) return put();
    if (h) {
      var l = now(h.key), on = uid ? l.filter(function (i) { return meta(i).dst === uid; }) : [];
      if (on.length) return go(on);
      if (h.uid) { var ro = S.rowOpts(h.uid), r2 = ro[row]; if (r2 != null) return send(r2, h.n); if (o && !mine(uid)) return no(whyUnit(h.uid, uid)); if (p.kind === "arrange" && row) return no(whyUnit(h.uid, null, row)); }
      else {
        var here = places(l, row); if (here.length && !IN().dropOff(AT.x, AT.y, { kind: "card", c: { id: h.id } })) { if (uid && meta(here[0]).t === "effect") RUN = { kind: "name", uid: uid, n: h.n }; return send(here[0], h.n); }
        if (o || row) return no(whyCard(h.id, row, !!o && !row));
      }
      if (!o || !answers(uid).length) return put();   // nothing under the finger: the card goes back
    }
    if (!o) return; var list = answers(uid); if (!list.length) return read(o.u, uid);
    if (guards(p)) return send(list[0], p.n);   // M0-88d: the trade stands on the card before the tap (guardRows), so the tap is the whole answer
    /* the card is the whole answer: one tap. Not a row move (it needs its place), an Action, or Withdraw and Take back */
    if (list.length === 1 && !meta(list[0]).dst && !/^(ab|wd)$/.test(meta(list[0]).t) && !(p.kind === "arrange" && !p.about)) return send(list[0], p.n);
    lift(uid, true);
  };
  /* the answers of a card of the hand that fit where the finger is: its row, or anywhere on the table for a card that has no row */
  function places(l, row) { return l.filter(function (i) { var m = meta(i); return !m.dst && (!m.row || m.row === "Base" || row && m.row === (row === "front" ? "F" : "R")); }); }
  T.tapHand = function (c, ix) {
    if (echo()) return; var p = live() && G().pend, l = p ? answers(c.id) : [];
    if (!l.length) return p && p.kind === "deploy" && !view().you.hand.every(function (q) { return !answers(q.id).length; }) ? read(c) : read(c);
    if (held() && tooSoon(AT.x, AT.y)) return; if (held(c.id)) return put();
    if (drawFirst(p) || S45V.forced(p)) return mark(ix);
    if (l.length === 1 && meta(l[0]).t === "card" || p.kind === "discard" || p.kind === "target") return send(l[0], p.n);
    lift(c.id, false);
  };

  // ---------------------------------------------------------------- the discard before the draw: X on each, one button
  function marked() { var p = G().pend; if (!drawFirst(p) && !S45V.forced(p)) return []; if (MARKS.key !== p.n) { MARKS = { key: p.n, at: {} }; if (S45V.forced(p) && view().you.hand.length <= S45V.asks(p).left) view().you.hand.forEach(function (c, k) { MARKS.at[k] = MARKS.up = k + 1; }); } return Object.keys(MARKS.at).map(Number); }   // the whole hand must go: no choice, so no marks to make, one button
  /* a rule that asks for so many takes no more marks than that: one more takes the place of the first he set (M0-88a) */
  function mark(ix) { marked(); var p = G().pend, most = S45V.forced(p) ? S45V.asks(p).left : 99, l = Object.keys(MARKS.at); if (MARKS.at[ix]) delete MARKS.at[ix]; else { if (l.length >= most) delete MARKS.at[l.sort(function (a, c) { return MARKS.at[a] - MARKS.at[c]; })[0]]; MARKS.up = (MARKS.up || 0) + 1; MARKS.at[ix] = MARKS.up; } IN().render(); T.draw(); S45V.speak(marked()); }
  function drawTo(p) { var m = /draw to (\d+)/.exec(p.prompt); return m ? +m[1] : null; }
  function discard() { var p = G().pend, h = view().you.hand; if (S45V.forced(p)) { var l = marked().map(function (k) { return h[k].id; }); if (l.length < S45V.asks(p).left) return; S45V.follow(p, l.slice(1)); return send(S.optionsFor(p, l[0])[0], p.n); } RUN = { kind: "discard", prompt: p.prompt, ids: marked().map(function (k) { return h[k].id; }), n: 0 }; run(); }
  /* what he has already said the whole of. Each answer only to the kind of question expected, and only while it offers that very card */
  function run() {
    var r = RUN, p = G().pend; if (!r) return; if (!live()) return; if (p.n === r.n) return;
    if (r.kind === "discard") {
      if (!drawFirst(p) || p.prompt !== r.prompt) { RUN = null; return; } r.n = p.n; if (!r.ids.length) { RUN = null; return send(S.ending(p), p.n); }
      var id = r.ids.shift(), i = S.optionsFor(p, id)[0]; if (i == null) { RUN = null; return; } return send(i, p.n);
    }
    var a = p.about === "name_target" ? IN().maps().src[r.uid] : null;
    if (a) { RUN = null; if (a.length === 1) send(a[0], p.n); return; }
    if (p.kind === "effect_choice" || p.kind === "target" && p.about !== "name_target" && /exhaust which Base/.test(p.prompt)) { r.n = p.n; return; }   // a half of an "or" line, or the Base that pays, is his to say first
    RUN = null;
  }
  /* the question he has already answered by where he let the Effect go: the page answers it itself, so neither its line nor its buttons are drawn (pace.js, lay) */
  T.names = function (p) { var r = RUN, a; if (!r || r.kind !== "name" || !p || p.n === r.n || p.about !== "name_target") return false; a = IN().maps().src[r.uid]; return !!(a && a.length === 1); };
  setInterval(function () { try { if (T.on()) { run(); T.draw(); } else if (LAYER) clean(true); } catch (e) { if (window.console) console.error(e); } }, 80);

  // ---------------------------------------------------------------- the foot of the question
  /* a plate: words, what a press does, and whether it is the step's own ending answer */
  function b(k, w, cls, off) { return '<button type="button" ' + k + (cls ? ' class="' + cls + '"' : "") + (off ? " disabled" : "") + '><span class="s20t14">' + esc(w) + "</span></button>"; }
  T.foot = function (p, more) {
    var h = held(), end = S.ending(p), n;
    if (h && SETS) return setsFoot();   // a tap elsewhere takes it back
    if (h) return '<p class="tgh" role="status">' + esc(nameOf(h)) + '</p><div class="btns">' + b('id="pCancel"', "PUT IT BACK", "ghost") + (p.meta.some(function (m) { return m.dst && (m.src === h.key || m.card === h.key); }) ? b('data-s45="ask"', "TARGET LIST", "ghost") : "") + "</div>";
    if (S45V.fromHand(p)) { var own = S45V.foot(p, more, marked().length, b); if (own) return own; }   // M0-88a
    if (drawFirst(p)) { n = marked().length; var to = drawTo(p), draw = to == null ? null : Math.max(0, to - view().you.hand.length + n);
      return '<p class="instr">' + esc(p.prompt) + " Tap a card to mark it.</p>" + '<div class="btns">' + more + b('data-s45="ask"', "ALL CHOICES \u00b7 " + (p.options.length - 1), "ghost") + (n ? b('data-s45t="discard"', "DISCARD " + n + (draw == null ? "" : " \u2192 DRAW " + draw), "ghost") : b('data-i="' + end + '"', "KEEP ALL" + (draw ? " \u2192 DRAW " + draw : ""), "ghost")) + "</div>"; }
    if (guards(p)) return '<p class="instr">' + esc(guardLine(p)) + '</p><div class="btns">' + more + b('data-i="' + end + '"', "NO GUARD", "ghost") + "</div>";
    if (halves(p)) return halfFoot(p, more);
    return null;
  };
  /* who supports an attack: the ways are buttons of the foot's row, over no card and no Base (M0-88f). Each says only what is not the same on all: what the target
     takes, what his takes, the price, who becomes Exhausted. With three ways or more the line tells that last part once */
  function supWord(u) {
    var all = [], v = view().you, n = v.front.concat(v.rear).map(function (c) { return c.uid; }), rear = function (w) { return n.indexOf(w) >= v.front.length; }; SETS.idx.forEach(function (j) { (meta(j).sup || []).forEach(function (w) { if (S.nameOf(w) === S.nameOf(u) && all.indexOf(w) < 0) all.push(w); }); }); all.sort(function (a, b) { return n.indexOf(a) - n.indexOf(b); });
    if (all.length < 2) return up(small() ? tileWord(S.nameOf(u)) : S.nameOf(u)); if (!small()) return up(S.nameOf(u) + " (" + whereIs(u) + ")");
    return up(tileWord(S.nameOf(u))) + ", " + (all.length > 2 ? up(whereIs(u)) : rear(all[0]) !== rear(all[1]) ? rear(u) ? "REAR" : "FRONT" : u === all[0] ? "LEFT" : "RIGHT");
  }
  /* what a Supporter gives, in its card's own words, where the numbers on the buttons do not show it (the enemy's loss, a hit on another card) */
  function gain() {
    var l = SETS.idx, row = l.map(function (i) { var s = signOf(i); return s[0][0] + "|" + s[1][0]; }), alone = l.map(function (i) { return (meta(i).sup || []).length; }).indexOf(0), by = {};
    l.forEach(function (i, k) { if (row[k] === row[alone < 0 ? 0 : alone]) (facts(i).support || []).forEach(function (h) { var t = gives(h.id); if (t) by[(small() ? tileWord(h.name) : h.name) + " becomes Exhausted: " + t] = 1; }); });
    by = Object.keys(by); return by.length === 1 ? by[0] : "";
  }
  function setsFoot() {
    var l = SETS.idx, many = l.length > 2, says = l.map(function (i) { var s = signOf(i); return [s[0][0], s[1][0], up(price(i).is)]; });
    return '<p class="tgh"></p><div class="btns">' + l.map(function (i, k) {
      var who = (meta(i).sup || []).map(supWord), more = says[k].filter(function (w, j) { return says.some(function (q) { return q[j] !== w; }); }); if (who.length && !many) more.push(who.join(" + ") + " EXHAUSTED");
      return '<button type="button" data-s45t="go|' + i + "|" + SETS.n + '" class="ghost s20vHalf"><span>' + esc((many ? "" : "ATTACK ") + (who.length ? (many ? "" : "WITH ") + who.join(" + ") : "ALONE")) + (more.length ? "<br>" + esc(more.join(" \u2022 ")) : "") + "</span></button>"; }).join("") + "</div>";
  }
  /* the halves of an "or" line, whole, are the buttons of the question themselves (M0-88d): in the bottom row, so no card, number or Base lies under
     them. One press each, one weight. On a phone they stand on two rows of words at most, and HAND stands before them while they still do */
  function halves(p) { return !!p && !held() && p.kind === "effect_choice" && p.options.length < 4 && (!p.about || !S.atFoot(p)); }
  function halfWords(p, o) { var l = halfLift(p, o); return o + (l ? " \u2022 " + l + " Lift" : ""); }
  function halfFoot(p, more) {
    var L = S19Q.sizes() || {}, me = document.querySelector("#you .s19bC"), n = p.options.length, room = (L.r || innerWidth - 20) - (me ? me.getBoundingClientRect().right + 8 : (L.l || 0) + 200) - (/id="pUndo"/.test(more) ? 66 : 0);
    var two = p.options.every(function (o) { return broken([[halfWords(p, o), ""]], (room - 84 - (n - 1) * 8) / n - 18, "700 14px Rajdhani, sans-serif").length < 3; });
    if (small() && !two) more = more.replace(/<button data-s45="hand"[^>]*>[^<]*<\/button>/, "");
    return '<p class="instr">' + esc(p.prompt) + '</p><div class="btns">' + more + p.options.map(function (o, i) { return '<button type="button" data-i="' + i + '" class="ghost s20vHalf"><span>' + esc(halfWords(p, o)) + "</span></button>"; }).join("") + "</div>";
  }
  /* true while he says who supports an attack: the bottom row is then for the ways alone, and the hand gives up its place (99_zzzz_s19q_table.js) */
  T.ways = function () { return !!(T.on() && live() && held() && SETS); };
  /* the parts of the phone's bottom row, asked for by the table (patches_99_zzzz_s20v_d.py): a small HAND, the halves alike. null: equal parts */
  T.widths = function (ans, room, g) {
    if (T.ways()) return ans.map(function () { return (room - (ans.length - 1) * g) / ans.length; });
    if (!T.on() || !live() || !halves(G().pend) || !ans[0] || ans[0].dataset.s45 !== "hand") return null; var w = (room - 76 - (ans.length - 1) * g) / (ans.length - 1); return ans.map(function (b, i) { return i ? w : 76; });
  };
  /* the half that deploys takes the Lift its card prints for it: the answer's own words name only the Supply */
  function halfLift(p, o) { var n = /^(.*): which\?$/.exec(p.prompt), id = n && /^Deploy /.test(o) && Object.keys(S.data.printed).filter(function (k) { return face(k).name === n[1]; })[0], m = id && /\bor deploy [^.]*? for (\d+) Lift\b/.exec(text0(id)); return m && +m[1] || 0; }
  function nameOf(h) { return h.uid ? S.nameOf(h.uid) : (handOf(h.id) || face(h.id)).name; }
  /* the battle as it stands without a guard. What it would be with each guard stands on that card (guardRows) */
  function fight(w) { return w.hits ? "Without it: " + w.target + " takes " + w.hits.join(" and ") + (w.destroyed ? w.degrades ? ": Degraded" : ": destroyed" : "") + "; " + w.attacker + " takes " + w.back + (w.own_lost ? ": destroyed" : "") + "." : ""; }
  /* the word a phone's tile wears for a card, else its name */
  function tileWord(name) { var F = window.S20F && S20F.WORD, f = (G().faces || {})[name] || {}, w = F && F[f.key]; return w || name; }
  var PEN = null;
  function wide(t, font) { PEN = PEN || document.createElement("canvas").getContext("2d"); PEN.font = font; return PEN.measureText(t).width; }
  /* on a phone one line over the enemy's cards, and no second one (M0-88d): who attacks which card, and what comes of it without a guard. The step line
     over it already asks USE GUARD?. Full names where they fit beside the CONTEST count, else both cards by the word on their tiles */
  function guardLine(p) {
    var w = p.whom; if (!small() || !w) return p.prompt + (w ? " " + fight(w) : ""); if (!w.hits) return p.prompt;
    var room = topRoom((S19Q.sizes() || {}).l || 20), say = function (a, b, k) { var lost = function (x, d) { return !x ? "" : d ? ", Degraded" : k > 1 ? ", lost" : ", destroyed"; }, no = k ? "No GUARD: " : "Without a GUARD: "; return a + " attacks " + b + ". " + no + b + " takes " + w.hits.join(" and ") + lost(w.destroyed, w.degrades) + "; " + a + " takes " + w.back + lost(w.own_lost) + "."; };
    var a = tileWord(w.attacker), b = w.target === "a Hidden card" ? "your Hidden card" : baseWord(w) || tileWord(w.target), all = [say(w.attacker, w.target, 0), say(a, b, 0), say(a, b, 1), say(a, b, 2)];
    return all.filter(function (q) { return wide(q, "600 14px Barlow, system-ui, sans-serif") <= room; })[0] || all[3];
  }
  /* how long one row of words may be over the enemy's cards, from x on: up to the CONTEST count on a phone, else up to the enemy's plate */
  function topRoom(x) { var e = document.querySelector(small() ? "#s19bField .ct" : "#foe"), r = e && e.getBoundingClientRect(); return (r && r.width && r.left > innerWidth / 2 ? r.left : innerWidth - 40) - x - 14; }
  /* the line while he aims is one row: a second one lies on the enemy's numbers. What does not fit goes at a full stop, the last sentence first; what becomes
     of his own card after its attack goes last of all. A first sentence too long for one row stands whole */
  function oneRow(t, x) {
    var fs = parseFloat(getComputedStyle($("s20tSay")).fontSize) || 14, room = topRoom(x), s = [], k; t.split(". ").forEach(function (q, i, a) { q += i < a.length - 1 ? "." : ""; if (s.length && /\bU\.S\.$/.test(s[s.length - 1])) s[s.length - 1] += " " + q; else s.push(q); });
    while (s.length > 1 && wide(s.join(" "), "600 " + fs + "px Barlow, system-ui, sans-serif") > room) { for (k = s.length - 1; k > 0 && /^After /.test(s[k]);) k--; s.splice(k, 1); }
    return s.join(" ");
  }
  /* the short name that a Base of his wears on its plate; "": the card under attack is no Base */
  function baseWord(w) { var b = view().you.bases.filter(function (q) { return q.uid === w.dst; })[0], e = document.createElement("span"); if (!b) return ""; e.innerHTML = S.basePlate(b); return e.firstChild ? e.firstChild.textContent.trim() : ""; }
  /* on each card of his that can GUARD, before he touches it: what it would take as the defender, and what the attacker would. The engine's own reckoning
     of that answer (page_45r.py, guard_result), in the same signs as an attack's target; seen from his own card, so the other side is the ENEMY */
  function guardRows(i) {
    var x = facts(i), gone = small() ? " LOST" : ": DESTROYED"; if (!x.hits) return null;
    return [["TAKES " + x.hits.join("+") + (x.destroyed ? gone : ""), x.destroyed ? "x" : ""], ["ENEMY " + x.back + (x.own_lost ? gone : ""), x.own_lost ? "x" : ""]];
  }
  /* on a large screen the strip comes up over the hand: a second press made before he could have seen it is for the card that lies there */
  function second() {
    if (small() || !live() || AT === DONE || AT.t - DONE.t >= 450) return false; if (echo()) return true;
    var hc = LAY.filter(function (c) { return AT.x >= c.l && AT.x <= c.r && AT.y >= c.t && AT.y <= c.b; }).pop(); if (!hc) return false;   // of two that overlap, the one on top
    T.tapHand({ id: hc.id }, hc.ix); return true;
  }
  document.addEventListener("click", function (e) {
    if (T.on() && e.target.closest && e.target.closest("#s20tUp") && (LEAVE || second())) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    var q = e.target.closest && e.target.closest("[data-s45t]"); if (!q || q.disabled || !T.on()) return; e.stopImmediatePropagation(); e.preventDefault(); var a = q.dataset.s45t.split("|"), p = G().pend;
    if (a[0] === "shut") return shutRead(); if (a[0] === "read") return read(a[1] === "u" ? IN().unit(a[2]) : handOf(a[2]) || face(a[2]), a[1] === "u" ? a[2] : null);
    if (!live()) return;
    if (a[0] === "discard") return discard(); if (a[0] === "guard") { if (GUARD && GUARD.n === p.n) { var i = answers(GUARD.uid)[0]; GUARD = null; send(i, p.n); } return; }
    if (a[0] === "back") return put(); if (a[0] === "turn") return turn(a[1] === "down");
    if (a[0] === "go") return +a[2] === p.n && send(+a[1], p.n);
  }, true);

  // ---------------------------------------------------------------- the switch
  function canTurn(id) { var l = answers(id); return hides(l).length > 0; }
  function onlyHidden(id) { return canTurn(id) && !faceUp(answers(id)).length; }
  function turn(to) { var h = held(); if (!h || h.uid || !canTurn(h.id)) return false; if (h.down && to !== true && onlyHidden(h.id)) { if (!DRAG) { h.down = false; var y = whyCard(h.id); h.down = true; no(y + HIDE); } return true; } h.down = to == null ? !h.down : to; WHY = null; SETS = null; IN().render(); T.draw(); if (DRAG) say(DRAG.d, DRAG.x, DRAG.y); return true; }
  function parts(id) {
    var l = answers(id), up = faceUp(l), c = S.data.printed[id] || {}, one = up[0], cost = one != null ? supplyIn(one) : c.deploy != null ? c.deploy : c.supply;
    return [["up", "FACE UP \u2022 " + (cost || 0) + " SUPPLY", !up.length], ["down", "HIDDEN \u2022 1 LIFT", false]];
  }
  var HIDE = " You can place it Hidden.";
  /* a card that can only go Hidden says HIDE on its tab, so it is taken up turned: one pull places it, as his tried page did. FACE UP is dimmed, and a press on it says why */
  function switchOf(id) { return parts(id).map(function (q) { var on = (q[0] === "down") === down() && !q[2]; return '<button type="button" data-s45t="turn|' + q[0] + '" class="' + (on ? "on" : "") + (q[2] ? " cant" : q[0] === "down" && !on && onlyHidden(id) ? " offer" : "") + '" aria-pressed="' + on + '">' + esc(q[1]) + "</button>"; }).join(""); }
  addEventListener("contextmenu", function (e) { if (T.on() && turn()) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener("keydown", function (e) {
    if (!T.on() || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === "Escape" && READ) { e.preventDefault(); e.stopImmediatePropagation(); return shutRead(); }
    if (/^f$/i.test(e.key) && !(e.target.closest && e.target.closest("input,textarea")) && turn()) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  // ---------------------------------------------------------------- a drag
  var DRAG = null;
  /* battle.js has lifted it: his own card face in place of the old one, and the switch on its top edge */
  T.ghost = function (d) {
    var g = $("dragGhost"), im = g.querySelector("img.pc"), key = d.kind === "card" ? d.c.id : d.uid, was = held(key); d.n = G().pend.n; HELD = { key: key, uid: d.kind === "unit" ? key : null, id: d.kind === "card" ? key : null, n: d.n, down: !!(was && was.down) || d.kind === "card" && onlyHidden(key) }; G().sel = key; SETS = null; WHY = null; shutRead(); DRAG = { d: d, x: d.x, y: d.y }; S.prompt();
    if (d.kind !== "card") return; var e = faceEl(key); e.classList.add("pc"); if (im) g.replaceChild(e, im); else g.insertBefore(e, g.firstChild);
  };

  function faceEl(id) { var e = document.createElement("span"); e.className = "s20tFace"; try { e.innerHTML = Face45.draw(Object.assign({}, S.data.printed[id]), { mark: false }).svg; } catch (x) { } return e; }
  /* what letting go here would do: {idx, t}, or {t} alone: why it does nothing */
  /* a card he pulls past his own rows goes to the row he pulled it over: above the Frontline is the Frontline, below the Rear Area the Rear Area */
  function past(x, y) { var f = S19Q.rowRect && S19Q.rowRect("front"), r = S19Q.rowRect && S19Q.rowRect("rear"); return f && r && x >= f.l && x <= f.r ? y < f.t ? "front" : y > r.b ? "rear" : null : null; }
  function landing(d, x, y) {
    var p = G().pend, M = IN().maps(), key = d.kind === "card" ? d.c.id : d.uid, l = now(key), o = IN().targetAt(x, y, M.dsts), uid = o && o.uid, row = IN().rowAt(x, y), on;
    /* a card to be deployed passes over the enemy's cards on its way down from the raised hand: they are nothing to it, nor is a Base it can't go on. Only an Effect is let go on one */
    if (d.kind === "card" && uid && (!mine(uid) || o.type === "base") && !l.some(function (i) { return meta(i).dst === uid || meta(i).t === "effect"; })) o = uid = null;
    /* his finger is on the ground of a row where this card can go, and the card found is only near it, in the other row or a Base: the row is meant */
    if (d.kind === "card" && uid && row && !stands(uid, row) && IN().objAt(x, y) !== o && places(l, row).some(function (i) { return meta(i).t !== "effect"; })) o = uid = null;
    if (d.kind === "card" && (drawFirst(p) || S45V.forced(p))) return y < d.y - 30 ? { mark: d.ix, t: marked().indexOf(d.ix) >= 0 ? "Let go: keep it" : "Let go: mark it to discard" } : { t: "Flick it up to mark it" };
    if (IN().dropOff(x, y, d)) return { t: d.kind === "card" ? "Let go: back to your hand" : "Let go: nothing happens" };
    on = uid ? l.filter(function (i) { return meta(i).dst === uid; }) : [];
    if (S45V.home(d, x, y, on.length > 0)) return { t: "Let go: back to your hand" }; if (d.kind === "card" && !row && !on.length) row = S45V.rowBeside(x, y) || (past(x, y) === "rear" ? "rear" : null);   // M0-88a; a little below the Rear Area is the Rear Area, whatever card lies near
    if (d.kind === "unit" && p.kind === "arrange" && !row && (!uid || mine(uid))) row = past(x, y);
    if (on.length && meta(on[0]).t === "attack") return { idx: on, foe: uid, t: targetName(uid) + attackLine(on[0], on.length === 1 ? "" : (meta(on[0]).sup || []).length ? "With " + meta(on[0]).sup.map(S.nameOf).join(" and ") + ": " : "Alone: ") + (on.length > 1 ? " Let go, then choose who supports." : "") + canChange(d.uid, p.n) };
    if (on.length) return { idx: on.slice(0, 1), t: putLine(on[0]) };
    if (d.kind === "unit") {
      if (guards(p)) return p.whom && uid && (uid === p.whom.src || uid === p.whom.dst) && l.length ? { idx: l, t: "GUARD with " + S.nameOf(d.uid) + "." } : { t: l.length ? "Let go on the attacker to guard." : "It can\u2019t guard." };
      var ro = S.rowOpts(d.uid), k = ro[row], with1 = ro.swap && uid && uid !== d.uid && o.type !== "base" && mine(uid) ? uid : null;   // let go on a card of his in a full row: he has shown which one changes places (M0-88a)
      if (k != null) return { idx: [k], with1: with1, t: rowName(row === "front" ? "F" : "R") + (with1 ? ", in place of " + S.nameOf(with1) : ro.swap || "") + "." };
      /* that row is full and the other is not: the card he lets it go on goes back first, then this one takes its place (one drag; both rows full is the case above) */
      var back = p.kind === "arrange" && row && uid && uid !== d.uid && o.type !== "base" && mine(uid) && !stands(d.uid, row) && full(row) ? S.rowOpts(uid)[row === "front" ? "rear" : "front"] : null;
      if (back != null) return { idx: [back], then: d.uid, to: row, t: rowName(row === "front" ? "F" : "R") + ", in place of " + S.nameOf(uid) + "." };
      return { t: whyUnit(d.uid, o && !mine(uid) ? uid : null, row) };
    }
    var here = places(l, row); if (here.length) return { idx: here.slice(0, 1), onto: meta(here[0]).t === "effect" && facts(here[0]).names !== false && uid || null, t: meta(here[0]).t === "effect" ? effectLine(here[0], uid) : putLine(here[0]) };
    var why = whyCard(key, row, !!o && !row); if (!down() && onlyHidden(key)) return { t: why + " Let go, press HIDDEN, then tap a row.", stay: true, why: why + HIDE };
    return { t: why };
  }
  function say(d, x, y) {
    var g = $("dragGhost"), tip = g.querySelector(".dtip"), l = d.kind === "marker" ? {} : d.n !== (G().pend || {}).n ? { t: "The question has changed. Nothing is sent." } : landing(d, x, y), id = d.kind === "card" && d.c.id, sw = g.querySelector(".s20tSw");
    if (id && l.t && innerHeight < 520) l.t = (handOf(id) || {}).name + ". " + l.t; if (tip && tip.textContent !== (l.t || "")) tip.textContent = l.t || ""; if (tip) tip.style.display = l.t ? "" : "none"; g.classList.toggle("ok", !!l.idx); g.classList.toggle("no", !l.idx);
    if (id && canTurn(id)) { var h = switchOf(id).replace(/<button type="button" data-s45t="[^"]*"/g, "<span").replace(/<\/button>/g, "</span>"); if (!sw) { sw = document.createElement("div"); sw.className = "s20tSw"; sw.setAttribute("aria-hidden", "true"); g.appendChild(sw); } if (sw._h !== h) { sw.innerHTML = h; sw._h = h; } sw.style.marginLeft = "0px"; var w = sw.getBoundingClientRect(), off = w.left < 4 ? 4 - w.left : w.right > innerWidth - 4 ? innerWidth - 4 - w.right : 0; if (off) sw.style.marginLeft = Math.round(off) + "px"; }
    var o = d.kind !== "marker" && IN().targetAt(x, y, IN().maps().dsts), foe = o && o.uid && !mine(o.uid) && (d.kind !== "card" || l.onto === o.uid || l.idx && meta(l.idx[0]).dst === o.uid) ? box(o.uid) : null; clearOf(g, tip && l.t ? tip : null, foe, x);
    if (tip && l.t && !foe) { tip.style.marginLeft = "0px"; tip.classList.remove("low"); var r = tip.getBoundingClientRect(), sh = r.left < 6 ? 6 - r.left : r.right > innerWidth - 6 ? innerWidth - 6 - r.right : 0; if (sh) tip.style.marginLeft = Math.round(sh) + "px"; if (r.top < 2) tip.classList.add("low"); }
    if (tip) { tip.style.translate = ""; if (l.t && !foe) aside(tip, g); }
    return l;
  }
  /* what he needs while he aims: the Mission Tracks, and the row he may be aiming at. The line leaves them clear, else it stands where it covers least */
  function needed() { var out = [], e = $("mtrack"), r = e && e.getBoundingClientRect(), f = S19Q.rowRect && S19Q.rowRect("front"), P = S19Q.plan(); if (r && r.width) out.push({ l: r.left, t: r.top, w: r.width, h: r.height }); if (f) out.push({ l: f.l, t: f.t, w: f.r - f.l, h: f.b - f.t }); if (P) P.units.forEach(function (q) { if (q.side === "own") out.push({ l: q.l, t: q.t, w: q.w, h: q.h }); }); return out; }
  function lies(a, r) { return Math.max(0, Math.min(a.l + a.w, r.l + r.w) - Math.max(a.l, r.l)) * Math.max(0, Math.min(a.t + a.h, r.t + r.h) - Math.max(a.t, r.t)); }
  function aside(tip, g) {
    var q = tip.getBoundingClientRect(), a = { l: q.left, t: q.top, w: q.width, h: q.height }, own = Array.prototype.map.call(g.querySelectorAll(".pc,img,canvas,.s20tSw > *"), function (e) { var r = e.getBoundingClientRect(); return { l: r.left - 2, t: r.top - 2, w: r.width + 4, h: r.height + 4 }; }).filter(function (r) { return r.w > 4; }), side = Math.min.apply(null, own.map(function (r) { return r.l; }).concat([innerWidth])), no = needed(), bad = function (b) { return no.concat(own).reduce(function (n, r) { return n + lies(b, r); }, 0); }, best = { n: bad(a), a: a }, first = best; if (!best.n) return;
    var W = innerWidth, x = Math.max(4, Math.min(W - a.w - 4, a.l)), top = Math.min.apply(null, no.slice(1).map(function (r) { return r.t; }).concat([innerHeight]));
    [[side - a.w - 4, a.t], [side - a.w - 4, no[0] ? no[0].t + no[0].h + 3 : 44], [x, top - a.h - 4], [x, no[0] ? no[0].t + no[0].h + 3 : 44], [4, top - a.h - 4], [W - a.w - 4, top - a.h - 4], [x, innerHeight - a.h - 2]].forEach(function (s) { if (s[1] < 2 || s[0] < 2) return; var b = { l: s[0], t: s[1], w: a.w, h: a.h }, n = bad(b); if (n < best.n - 1) best = { n: n, a: b }; });
    if (best !== first) tip.style.translate = Math.round(best.a.l - a.l) + "px " + Math.round(best.a.t - a.t) + "px";
  }
  /* over an enemy card or Base nothing of his may lie on it or on its neighbours: the line and the card, drawn small, stand where they cover
     least of the enemy's side, and never the one he is about to hit while there is another place */
  function clearOf(g, tip, foe, x) {
    var pc = g.querySelector(".pc") || g.querySelector("img,canvas"); g.classList.toggle("s20tOver", !!foe);
    if (!foe) { [tip, pc].forEach(function (e) { if (e) { e.style.left = ""; e.style.top = ""; } }); return; }
    var P = S19Q.plan() || { units: [], bases: [] }, near = P.units.concat(P.bases.map(function (q) { return { un: { uid: q.b.uid, side: q.side } }; })).filter(function (q) { return !mine(q.un.uid); }).map(function (q) { return box(q.un.uid); }).filter(Boolean), W = innerWidth, H = innerHeight, taken = [], cx = foe.l + foe.w / 2;
    var over = function (a, r) { return Math.max(0, Math.min(a[0] + a[2], r.l + r.w) - Math.max(a[0], r.l)) * Math.max(0, Math.min(a[1] + a[3], r.t + r.h) - Math.max(a[1], r.t)); };
    var put1 = function (e, spots) {
      var w = e.offsetWidth, h = e.offsetHeight, best = null; spots(w, h).forEach(function (s) { var a = [Math.max(4, Math.min(W - w - 4, s[0])), Math.max(2, Math.min(H - h - 2, s[1])), w, h], n = over(a, foe) * 1000; near.forEach(function (r) { n += over(a, r) * (Math.abs(r.t - foe.t) < 8 ? 20 : 1); }); hud.forEach(function (r, k) { n += over(a, r) * (k ? 1 : 30); }); taken.forEach(function (r) { n += over(a, r) * 5000; }); if (!best || n < best.n - 1) best = { n: n, a: a }; });
      e.style.left = Math.round(best.a[0]) + "px"; e.style.top = Math.round(best.a[1]) + "px"; taken.push({ l: best.a[0], t: best.a[1], w: w, h: h });
    }, under = foe.t + foe.h + 6, low = near.reduce(function (n, r) { return r.base ? n : Math.max(n, r.t + r.h); }, foe.t + foe.h) + 6;
    var hud = needed(), under0 = hud[0] ? hud[0].t + hud[0].h + 3 : 44; if (tip) put1(tip, function (w, h) { var c = cx - w / 2, l = small() ? [[(W - w) / 2, under0]] : []; return l.concat([[c, under], [c, low], [foe.l + foe.w + 14, foe.t], [foe.l - w - 14, foe.t], [(W - w) / 2, 2], [(W - w) / 2, H - h - 2]]); });
    if (pc) put1(pc, function (w, h) { var t = taken[0], c = cx - w / 2, l = [[c, under], [c, low]]; if (t) l.push([c, t.t + t.h + 6], [t.l - w - 8, t.t], [t.l + t.w + 8, t.t]); return l.concat([[c + foe.w + 20, low], [c - foe.w - 20, low]]); });
  }
  T.dragTip = function (d, x, y) { DRAG = { d: d, x: x, y: y }; d.said = say(d, x, y).t; T.draw(); };
  T.drop = function (d, x, y) {
    DRAG = null; if (d.kind === "marker") return IN().render(); var p = G().pend, l; if (!p || d.n !== p.n) return put(); held(); l = landing(d, x, y);
    if (l.mark != null) { HELD = null; G().sel = null; return mark(l.mark); }
    if (!l.idx) { if (l.stay) { IN().render(); return no(l.why); } var own = IN().objAt(x, y); put(); if (l.t && !(own && own.uid && own.uid === d.uid) && !/^(Let go|Flick|It stands)/.test(l.t)) no(l.t); return; }   // the reason stays in the question's line for a few seconds: a quick flick would show it for a blink
    if (l.onto) RUN = { kind: "name", uid: l.onto, n: p.n }; if (l.with1) S45V.swap(p, l.with1); if (l.then) S45V.swap(p, l.then, l.to); if (l.idx.length === 1) land(d, x, y, l.idx[0], l.then ? l.to : null); go(l.idx);
  };
  /* the card stays where he let it go until the table has drawn it there: no going home first, no gap, no second one */
  function land(d, x, y, i, to) {
    var g = $("dragGhost"), t = meta(i).t, stays = /^(attack|unit)$/.test(t) && G().pend.kind !== "arrange"; if (stays || t === "effect" && !d.c) return; var pc = g.querySelector(".pc"), c; if (!pc) return; g.style.display = "block"; var r = pc.getBoundingClientRect(), w = pc.offsetWidth; g.style.display = "none";   // measured while it shows: put away, it has no width
    if (pc.tagName === "CANVAS") { c = document.createElement("canvas"); c.width = pc.width; c.height = pc.height; c.getContext("2d").drawImage(pc, 0, 0); } else c = pc.cloneNode(true);
    c.className = "s20tLand" + (pc.tagName === "CANVAS" ? "" : " s20tFace"); c.style.cssText = "width:" + Math.round(w) + "px;left:" + Math.round(r.left + r.width / 2) + "px;top:" + Math.round(r.top + r.height / 2) + "px"; document.body.appendChild(c);
    LAND = { el: c, uid: d.kind === "unit" ? d.uid : null, to: to, was: all(), t: Date.now(), ix: d.kind === "card" ? d.ix : null, view: view(), goes: t === "up" ? meta(i).dst : null, brief: t === "up" || t === "effect" }; DE.classList.add("s20tLanding"); landed();
  }
  /* while the card is on its way its piece is not drawn, not even for one picture: asked before each picture of the table (S19S.still) */
  var AIR = null; function came(L) { return L.uid ? null : Object.keys(all()).filter(function (u) { return !L.was[u]; })[0]; }
  function veil(k) { var u = k || (LAND ? LAND.uid || came(LAND) : AIR), o = u && IN().O()[u]; if (o && o.mesh) o.mesh.material.opacity = k ? 1 : 0; }
  (function () { var F = window.S19S, was = F && F.still; if (was) F.still = function () { if (LAND || AIR) veil(); return was.apply(F, arguments); }; })();
  function all() { var P = S19Q.plan(), o = {}; if (P) P.units.concat(P.bases.map(function (q) { return { un: q.b, base: 1 }; })).forEach(function (q) { o[q.un.uid] = 1; }); return o; }
  function landed() {
    var L = LAND; if (!L) return; var st = $("s20tGone"); if (!st) { st = document.createElement("style"); st.id = "s20tGone"; document.head.appendChild(st); }
    var o = L.uid && IN().O()[L.uid], g = G(), late = Date.now() - L.t, now1 = L.brief ? null : came(L), fresh = now1 || view() !== L.view && (L.uid ? !L.to || stands(L.uid, L.to) : L.brief || !g.playing && !(g.queue || []).length && !g.busy) || late > 6000;   // drawn there; a card that goes beneath another flies to it, and an Effect is gone, as soon as the rules have answered: neither lies over what is told next
    if (!fresh) { if (o && o.mesh) o.mesh.material.opacity = 0; st.textContent = L.ix == null ? "" : "html.s20tLanding #s19cHand .r:nth-child(" + (L.ix + 1) + "){opacity:0!important}"; return requestAnimationFrame(landed); }
    LAND = null; st.textContent = ""; DE.classList.remove("s20tLanding"); if (o && o.mesh) { o.mesh.material.opacity = 1; if (o.grp && o.tx != null) { o.grp.position.x = o.tx; o.grp.position.z = o.tz; } }
    /* it settles where the table draws it; the drawn one shows as it arrives */
    var el = L.el, uid = now1 || L.uid, r = (uid || L.goes) && box(uid || L.goes), end = function () { AIR = null; if (uid) veil(uid); el.classList.add("bye"); setTimeout(function () { el.remove(); }, 120); };
    if (!r || g.rm) return end();
    AIR = uid || null; el.classList.add("s20tFly"); el.style.left = Math.round(r.l + r.w / 2) + "px"; el.style.top = Math.round(r.t + r.h / 2) + "px"; if (now1 || L.goes) el.style.width = Math.round(Math.min(el.offsetWidth, r.w)) + "px"; setTimeout(end, 170);
  }
  /* may this card of his be taken up at all? The line then says why it does nothing */
  T.grab = function (o) { var p = G().pend; return !!(o && o.side === "own" && o.u && o.type !== "base" && /^(action|arrange|deploy)$/.test(p.kind) || o && o.side === "own" && guards(p) && answers(o.uid).length); };

  // ---------------------------------------------------------------- reading: a hold, a resting mouse, a tap on a card that answers nothing
  var READ = null, PRESS = null, REST = null, EAT = 0;
  function under(x, y) {
    var e = document.elementFromPoint(x, y), q; if (!e || !e.closest) return null; if (e.closest("#s20tRead,#s45,#menu,#zoom,#s19sSlot,#cover,#settings")) return null;
    if (q = e.closest("#s20tUp")) return held() ? { u: handOf(HELD.id), key: HELD.id, el: q } : null;
    if (q = e.closest("#s19cHand [data-s19c]")) return { u: handOf(q.dataset.s19c), key: q.dataset.s19c + q.style.zIndex, el: q }; if (q = e.closest("#hand img[data-card]")) return { u: handOf(q.dataset.card), key: q.dataset.card + q.dataset.ix, el: q };
    if (q = e.closest("[data-s19base]")) return { u: IN().unit(q.dataset.s19base), key: q.dataset.s19base, uid: q.dataset.s19base };
    if (e.id !== "gl" && !e.closest("#s19bField,#tplates,#s19qBases")) return null; var o = IN().objAt(x, y); return o && o.u && o.uid ? { u: o.u, key: o.uid, uid: o.uid } : null;
  }
  function read(u, uid, rest) {
    if (!u) return; var w = S.whole(u, {}), e = $("s20tRead"), keep = [], add = function (r) { if (r) keep.push(r); };
    if (!e) { e = document.createElement("section"); e.id = "s20tRead"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "false"); document.body.appendChild(e); ["pointerdown", "pointerup", "touchstart", "touchend", "wheel"].forEach(function (t) { e.addEventListener(t, function (q) { q.stopPropagation(); }, { passive: true }); }); }
    e.setAttribute("aria-label", w.title); e.innerHTML = '<header><h2 tabindex="-1">' + esc(w.title) + (w.id ? " <small>" + esc(w.id) + "</small>" : "") + '</h2><button type="button" data-s45t="shut" aria-label="Close the reading">\u2715</button></header><div class="bd">' + w.html + "</div>"; e.hidden = false; READ = { uid: uid || u.uid || null, rest: !!rest };
    if (held() && HELD.uid) { add(box(HELD.uid)); } add(READ.uid && box(READ.uid)); var W = Math.min(Math.floor(innerWidth / 3), 460), t = 4, H = innerHeight - 8;
    var where = [[4, t, H], [innerWidth - W - 4, t, H], [4, t, H / 2], [innerWidth - W - 4, t, H / 2], [4, t + H / 2, H / 2], [innerWidth - W - 4, t + H / 2, H / 2]].map(function (q) { return { q: q, over: keep.reduce(function (n, r) { return n + Math.max(0, Math.min(q[0] + W, r.l + r.w) - Math.max(q[0], r.l)) * Math.max(0, Math.min(q[1] + q[2], r.t + r.h) - Math.max(q[1], r.t)); }, 0) }; }), best = where.reduce(function (a, c) { return c.over < a.over ? c : a; });
    e.style.cssText = "left:" + Math.round(best.q[0]) + "px;top:" + Math.round(best.q[1]) + "px;width:" + W + "px;height:" + Math.round(best.q[2]) + "px"; e.querySelector(".bd").scrollTop = 0; if (!rest) try { e.querySelector("h2").focus({ preventScroll: true }); } catch (x) { }
  }
  function shutRead() { READ = null; var e = $("s20tRead"); if (e) e.hidden = true; }
  T.read = function (u, o) { read(o && o.act && o.act.uid && IN().unit(o.act.uid) || u, u.uid || null); };
  addEventListener("pointerdown", function (e) {
    EAT = 0; clearTimeout(REST && REST.t); REST = null; if (!T.on() || !e.isPrimary) { clearTimeout(PRESS && PRESS.t); PRESS = null; return; }
    if (READ && !(e.target.closest && e.target.closest("#s20tRead"))) { var rest = READ.rest; shutRead(); if (!rest) { EAT = Date.now(); e.stopImmediatePropagation(); return; } }   // one press closes it, and does nothing else
    var sb = $("s81end"); if (sb && window.S81End && S81End.isOpen() && sb.classList.contains("full") && !(e.target.closest && e.target.closest("#s81end,#s19qPhase,#phase"))) { S81End.hide(); EAT = Date.now(); e.stopImmediatePropagation(); return; }   // the box on how the game ends: the same
    var q = e.button ? null : under(e.clientX, e.clientY); PRESS = { x: e.clientX, y: e.clientY, at: e.timeStamp, q: q, far: 0, id: e.pointerId, type: e.pointerType, up: e.target.closest && !!e.target.closest("#s20tUp"), b: e.target.closest && !!e.target.closest("button") };
    /* a press that starts on the lifted unit is that card's, also where a phone would move it onto a plate beside it */
    var hb = !e.button && live() && held() && HELD.uid && !SETS && box(HELD.uid), pad = hb && e.target.closest && e.target.closest("#s20tPlates");
    if (pad && e.clientX >= hb.l && e.clientX <= hb.l + hb.w && e.clientY >= hb.t && e.clientY <= hb.t + hb.h) { PRESS.own = true; PRESS.b = false; IN().take({ kind: "unit", uid: HELD.uid, x: e.clientX, y: e.clientY, on: false, id: e.pointerId, type: e.pointerType, start: function () { } }); e.stopImmediatePropagation(); }
    if (PRESS.up && live() && held()) IN().take({ kind: "card", c: handOf(HELD.id), ix: ixOf(HELD.id), x: e.clientX, y: e.clientY, im: $("s20tUp").querySelector(".s20tFace"), on: false, id: e.pointerId, type: e.pointerType });
    if (q && q.u) PRESS.t = setTimeout(function still() { if (!PRESS) return; if (PRESS.far > 4 && Date.now() - PRESS.mt < 140) { PRESS.t = setTimeout(still, 150); return; } PRESS.held = true;   // a finger still on its way is no hold; one that goes on after it takes the card up all the same
      read(q.u, q.uid); }, 480);
  }, true);
  function ixOf(id) { var h = view().you.hand, i = 0; for (; i < h.length; i++) if (h[i].id === id) return i; return 0; }
  addEventListener("pointermove", function (e) {
    if (PRESS && e.pointerId === PRESS.id) {
      var dx = e.clientX - PRESS.x, dy = e.clientY - PRESS.y; PRESS.far = Math.hypot(dx, dy); PRESS.mt = Date.now(); if (PRESS.far > (PRESS.type === "mouse" ? 5 : 10)) { PRESS.went = true; clearTimeout(PRESS.t); }   // a press that ever went a drag's distance is a drag, wherever it ends: never a hold
 if (PRESS.held) { if (PRESS.far <= 14) return e.stopImmediatePropagation(); PRESS.held = false; shutRead(); }
      if (PRESS.up && !PRESS.gone) { if (e.clientY < $("s20tUp").getBoundingClientRect().top) PRESS.gone = true; else return e.stopImmediatePropagation(); }   // over its top edge it is the drag, whatever its slope; a swipe stays inside the strip, and is told when the finger lifts
    }
    if (e.pointerType !== "mouse" || e.buttons || !T.on()) return; if (G().sel || DRAG) { if (REST) { clearTimeout(REST.t); REST = null; } return; }
    var q = e.target.closest && !e.target.closest("#s20tRead") ? under(e.clientX, e.clientY) : null, k = q && q.u && q.key; if (REST && REST.k === k) return; if (REST) clearTimeout(REST.t); REST = null; if (READ && READ.rest) shutRead(); if (!k) return;
    REST = { k: k, t: setTimeout(function () { if (!G().sel && !READ) read(q.u, q.uid, true); }, 600) };
  }, true);
  ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function (e) {
    if (PRESS) clearTimeout(PRESS.t);
    if (PRESS && !PRESS.held && k === "pointerup" && PRESS.q && PRESS.q.u && !PRESS.went && e.timeStamp - PRESS.at >= 480) { PRESS.held = true; read(PRESS.q.u, PRESS.q.uid); }   // a hold is told by the press's own time: on a slow screen the finger is up before the timer is heard, and a hold must never send
    if (PRESS && PRESS.held) { PRESS = null; IN().stop(); EAT = Date.now(); return; }
    if (PRESS && k === "pointerup" && (PRESS.own && !PRESS.went || PRESS.up && !PRESS.gone)) {
      var b1 = PRESS.b && !PRESS.went, far = PRESS.went, across = far && Math.abs(e.clientX - PRESS.x) > 34 && Math.abs(e.clientX - PRESS.x) > 2 * Math.abs(e.clientY - PRESS.y); PRESS = null; IN().stop(); if (b1) return; EAT = Date.now(); if (across) turn(); return far || second() ? undefined : put();
    }
    PRESS = null; }, true); });
  addEventListener("click", function (e) {
    if (!T.on() || e.detail === 0) return; if (EAT && Date.now() - EAT < 900) { EAT = 0; e.stopImmediatePropagation(); e.preventDefault(); return; }
    /* DONE and PASS stand where the lifted card's strip stood: after a press on the strip took it away, a second one there ends nothing for a second */
    if (OVER && Date.now() - SHUT < 1000 && e.target.closest && e.target.closest("#prompt button[data-i]")) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (live() && held() && !HELD.uid && e.target.closest && e.target.closest("#mtrack")) { if (tooSoon(e.clientX, e.clientY)) { e.stopImmediatePropagation(); e.preventDefault(); return; } var l = now(HELD.id).filter(function (i) { return meta(i).t === "effect"; }); if (l.length) { e.stopImmediatePropagation(); e.preventDefault(); send(l[0], HELD.n); } }
  }, true);

  // ---------------------------------------------------------------- what is drawn: his line, the prices and losses on the lit cards, the plates, the lifted card
  var LAYER = null, HAD = "";
  function layer() { if (LAYER) return LAYER; LAYER = document.createElement("div"); LAYER.id = "s20t"; LAYER.innerHTML = '<div id="s20tSay" role="status" aria-live="polite"></div><div id="s20tSigns" aria-hidden="true"></div><div id="s20tPlates"></div><div id="s20tFoot"></div><div id="s20tUp"></div>'; document.body.appendChild(LAYER); ["pointerdown", "pointerup"].forEach(function (t) { ["s20tPlates", "s20tFoot"].forEach(function (i) { $(i).addEventListener(t, function (e) { e.stopPropagation(); }); }); }); return LAYER; }
  var SHUT = 0, OVER = null;   // OVER: where the press was that took the strip away
  function stripGone() { var e = $("s20tUp"); if (!e || e.hidden || !e.innerHTML) return; var r = e.getBoundingClientRect(); SHUT = Date.now(); OVER = AT.x >= r.left && AT.x <= r.right && AT.y >= r.top && AT.y <= r.bottom ? AT : null; if (!OVER) return; DE.classList.add("s20tShut"); setTimeout(function () { if (Date.now() - SHUT >= 990) DE.classList.remove("s20tShut"); }, 1000); }
  function clean(off) { HAD = ""; if (!LEAVE) stripGone(); if (LAYER) ["s20tSay", "s20tSigns", "s20tPlates", "s20tFoot", "s20tUp"].forEach(function (i) { var e = $(i); if (LEAVE && i === "s20tUp") return; e.innerHTML = ""; e._h = ""; if (i === "s20tUp") e.hidden = true; }); DE.classList.remove("s20tHeld", "s20tSaid", "s20tDown", "s20tQ", "s20tSets", "s20vGd"); lights([]); if (off) shutRead(); }
  function lights(m) { if (window.S20LIGHT) { if (m.length) S20LIGHT.show("touch", m); else S20LIGHT.clear("touch"); } }
  function box(uid) { return window.S45N ? S45N.box(uid) : null; }
  function up(s) { return String(s).toUpperCase(); }
  /* three short rows for a target, no wider than its tile: what it takes, what his takes, the price */
  function signOf(i) {
    var x = facts(i), c = price(i), r = [c.s ? c.s + " SUPPLY" : "", c.r ? c.r + " ISR" : ""].filter(Boolean).join(" ") || "FREE";
    var hd = held(), help = (x.support || []).map(function (h) { return up(tileWord(h.name)); }).join(" + "), last = [[r, ""]];   // who supports it, by the word on its piece
    if (help) last = hd && onePrice(hd) ? [[help + " EXHAUSTED", ""], [r, ""]] : [[r + " \u2022 " + help + " EXHAUSTED", ""]];   // T.draw leaves the last row out where one price holds for every target
    if (x.unknown) return [["ATK " + x.atk + (x.atk_on_a_capability !== x.atk ? " (" + x.atk_on_a_capability + ")" : ""), ""], ["UNKNOWN", ""]].concat(last);
    var gone = small() ? " LOST" : ": DESTROYED";   // a phone's tile has no room for the longer word
    return [["TAKES " + x.hits.join("+") + (x.destroyed ? x.degrades ? " DEGRADED" : gone : ""), x.destroyed ? "x" : ""], [x.spared ? "YOURS 0" : "YOURS " + x.back + (x.own_lost ? gone : ""), x.own_lost ? "x" : ""]].concat(last);
  }
  /* the Lift that a line which deploys prints for itself: for the whole line, or for one half of an "or" line */
  function liftOf(line) { var a = /^Exhaust[^\u2014]*\u2014 Deploy [^.]*?(\d+) Lift\b/.exec(line), o = /\bor deploy [^.]*? for (\d+) Lift\b/.exec(line); return a && +a[1] ? " \u2022 " + a[1] + " Lift" : o && +o[1] ? " \u2022 " + o[1] + " Lift if you deploy" : ""; }
  function abWords(i) {
    var m = meta(i), at = m.use === "attached", u = IN().unit(m.src), w = words(i), id = at ? m.card || u.attached && u.attached.id : u.id, line = w.replace(/^Use .*?: /, ""), c = printed(id, at, /Action/);
    return (at ? up(face(id).name || "ATTACHED") : "ACTION") + " \u2022 " + up(c === "Price on the card" ? line : c + liftOf(line));
  }
  /* what an Action does, in its printed words after its price: whole, or not at all (stand() leaves it out where it would lie on something) */
  function does(i) {
    var m = meta(i), line = words(i).replace(/^Use .*?: /, ""), t = /^(?:Exhaust|Pay|SALVAGE|Discard)[^.]*?(?: \u2014 |: )(.+)$/.exec(line); if (m.t !== "ab" || !t) return facts(i).names ? NEXT.trim() : "";
    return t[1] + (facts(i).names ? NEXT : "");
  }
  function plates(h) {
    return answers(h.key).filter(function (i) { return !meta(i).dst && !(G().pend.kind === "arrange"); }).map(function (i) {
      var m = meta(i), w = words(i), c = price(i), more = does(i), t = m.t === "ab" ? abWords(i) : m.t === "wd" ? S.decoy(m) ? "TAKE BACK \u2022 1 LIFT" : "WITHDRAW \u2022 1 LIFT" : m.use ? up(m.use) + " \u2022 " + up(c.is) : up(w.replace(/ for \d+ Supply$/, "").replace(S.nameOf(m.src), "").replace(/\s+/g, " ").trim()) + (c.s ? " \u2022 " + up(c.is) : "");
      return '<button type="button" data-s45t="go|' + i + "|" + h.n + '" aria-label="' + esc(t + (m.t === "ab" ? ". " + w : "") + (facts(i).names ? "." + NEXT : "")) + '">' + (more ? "<b>" + esc(t) + "</b><small>" + esc(more) + "</small>" : esc(t)) + "</button>"; });
  }
  /* the prices of one card of his at the question that makes cards ready: every one, FREE too. Two answers: which is which */
  function readyRows(l) {
    var two = l.length > 1; return l.map(function (i) { var s = supplyIn(i), w = meta(i).use === "repair" ? "REPAIR" : "READY"; if (small()) return [s ? w + " " + s + " SUP" : two ? w + " FREE" : "FREE", ""]; return [(two || w === "REPAIR" ? w + " " : "") + (s ? s + " SUPPLY" : "FREE"), ""]; });
  }

  // ---------------------------------------------------------------- where the words on a card stand: never on a number or a name
  /* what a tile's own words and numbers cover, from the measures the pieces were drawn with (99_zzzz_s20f_faces.js); a Base's, from its label */
  function kept(uid) {
    var r = box(uid), o = { t: (IN().O()[uid] || {}).tokInfo }, f = o.t && o.t.f45, k, out = []; if (!r) return null;
    if (r.base) { Array.prototype.forEach.call(document.querySelectorAll('#s19qBases [data-s19base="' + uid + '"] *'), function (e) { if (e.children.length || !e.textContent.trim()) return; var q = e.getBoundingClientRect(); if (q.width) out.push({ l: q.left, t: q.top, w: q.width, h: q.height }); }); return { r: r, no: out, art: null }; }
    if (!f) { out.push({ l: r.l, t: r.t, w: r.w, h: r.h * (small() ? .34 : .2) }, { l: r.l, t: r.t + r.h * (small() ? .64 : .8), w: r.w, h: r.h * (small() ? .36 : .2) }); return { r: r, no: out, art: { l: r.l, t: r.t, w: r.w, foot: r.h * (small() ? .36 : .2) } }; }
    k = r.w / o.t.w; out.push({ l: r.l + f.pw * k, t: r.t, w: r.w - f.pw * k, h: r.h }); if (f.foot) out.push({ l: r.l, t: r.t + r.h - f.foot * k, w: f.pw * k, h: f.foot * k });
    if (o.t.chip) out.push({ l: r.l + o.t.chip.x * k, t: r.t + o.t.chip.y * k, w: o.t.chip.w * k, h: o.t.chip.h * k });
    return { r: r, no: out, art: { l: r.l, t: r.t, w: f.pw * k, foot: f.foot * k }, top: { l: r.l, t: r.t, w: f.pw * k, h: small() ? 16 : f.head * k } };
  }
  /* a row broken at its spaces so that it is no wider than w */
  function broken(rows, w, font) { var out = []; rows.forEach(function (q) { var line = ""; q[0].split(" ").forEach(function (x) { if (line && wide(line + " " + x, font) > w) { out.push([line, q[1]]); line = x; } else line = line ? line + " " + x : x; }); out.push([line, q[1]]); }); return out; }
  /* the signs, each with its place on free ground by its card: 99_zzzz_s20v_f.js (M0-88f). They grow with the text setting as far as they stand clear */
  function lay(signs) {
    var P = S19Q.plan() || { units: [], bases: [] }, all = {}; P.units.map(function (q) { return q.un.uid; }).concat(P.bases.map(function (q) { return q.b.uid; })).forEach(function (u) { var k = kept(u); if (k) all[u] = k; });
    return S45VF.lay(signs, all, { phone: small(), wide: wide, broken: broken, ts: parseFloat(getComputedStyle($("s20tSay")).fontSize) || 14 });
  }
  T.lay = lay;
  function signsHtml(signs) { var q = signs.length ? lay(signs) : { f: 1, out: [] }; $("s20tSigns").style.setProperty("--sf", q.f.toFixed(2)); LAID = q.out.map(function (e) { return { uid: e.s.uid || null, at: e.a || null, own: !!e.own, bad: !!e.bad }; }); return q.out.map(function (e) { return S45VF.html(e, esc); }).join(""); }
  var LAID = [];
  /* what Withdraw and Take back give back, said before the plate is pressed */
  function leaves(uid) {
    var u = IN().unit(uid) || {}, w = answers(uid).filter(function (i) { return meta(i).t === "wd"; })[0]; if (w == null) return "";
    return S.decoy(meta(w)) ? "it goes back to your hand. No Supply comes back." : "it goes to your Discard Pile. Half its Deploy cost, rounded down, goes back to one Base." + (u.attached ? " The card attached to it goes too." : "");
  }
  /* two Supporters of one name are told apart by where they stand */
  function whereIs(uid) { var v = view().you, n = v.front.concat(v.rear), i = v.front.map(function (u) { return u.uid; }).indexOf(uid); return i >= 0 ? "Frontline " + (i + 1) : "Rear Area " + (v.rear.map(function (u) { return u.uid; }).indexOf(uid) + 1); }
  /* the GUARD question, and the halves of an "or" line: answers of one weight, so their buttons are drawn equal, with Undo before them */
  T.even = function () { return T.on() && live() && (guards(G().pend) || halves(G().pend) || !!(held() && SETS)); };
  /* one price for every target of a lifted unit stands in the line, not on each of them */
  /* a target's sign shows the first way to attack it; a second price on one or two targets is told by their names: the signs then have two rows */
  function onePrice(h) {
    var seen = {}, by = {}, l = []; now(h.key).forEach(function (i) { var m = meta(i), w; if (m.t !== "attack" || seen[m.dst]) return; seen[m.dst] = 1; w = price(i).is; if (!by[w]) l.push(by[w] = { is: w, who: [] }); by[w].who.push(S.nameOf(m.dst)); });
    if (l.length !== 2) return l.length === 1 ? l[0].is : ""; l.sort(function (a, b) { return b.who.length - a.who.length; });
    var odd = l[1].who; if (odd.length > 2 || odd.some(function (n) { return l[0].who.indexOf(n) >= 0; }) || odd.length === 2 && odd[0] === odd[1]) return ""; return l[0].is + "; " + odd.map(function (n) { return small() ? tileWord(n) : n; }).join(", ") + ": " + l[1].is;
  }
  function attacker(h) { return h.uid && G().pend.kind === "action" && answers(h.uid).some(function (i) { return meta(i).t === "attack"; }); }
  function lineOf(h) {
    if (WHY && Date.now() - WHY.at < 4000) return WHY.t; if (!h) return ""; if (SETS) return small() && gain() || (small() ? "" : S.nameOf(h.uid) + " attacks " + S.nameOf(meta(SETS.idx[0]).dst) + ". " + (gain() ? gain() + " " : "")) + "Choose who supports" + (SETS.idx.length > 2 ? ": it becomes Exhausted. Tap elsewhere to cancel." : ", or tap elsewhere to take it back.");
    if (h.uid) { if (!attacker(h)) return S.nameOf(h.uid) + ": " + (G().pend.kind === "arrange" ? "tap the other row." : leaves(h.uid) || (answers(h.uid).some(function (i) { return meta(i).t === "ab"; }) ? "Tap the Action to use it." : "Tap a choice, or tap it again to put it down.")); return (small() ? "" : S.nameOf(h.uid) + ". ") + (onePrice(h) ? onePrice(h) + ". " : "") + "Tap a lit target." + (T.afterwards(h.uid) ? " " + T.afterwards(h.uid) : "") + canChange(h.uid, h.n); }
    var l = now(h.id), nm = small() ? "" : nameOf(h) + ". ", one = l.filter(function (i) { return !meta(i).dst; }), aims = l.filter(function (i) { return meta(i).dst; }); if (!l.length) return nm + whyCard(h.id) + (canTurn(h.id) ? HIDE : "");
    if (one.length && meta(one[0]).t === "effect") return nm + effectLine(one[0]) + (face(h.id).timer ? " Tap the Mission Track or the table." : " Tap the table.");
    return nm + (one.length ? (one.length > 1 ? "Tap a lit row: " : meta(one[0]).row === "Base" ? "Tap the table: " : "Tap your " + rowName(meta(one[0]).row) + ": ") + putLine(one[0], true) : "") + (aims.length ? (one.length ? " Or tap a lit card." : "Tap a lit card: " + price(aims[0]).is + "." + price(aims[0]).keep) : "");
  }
  T.draw = function () {
    if (!T.on()) return; var p = G().pend, ok = live(), h = ok ? held() : null; if (!ok) { if (HAD) clean(); if (!live() && G().sel == null) HELD = null; return; }
    if (LEAVE) leave(); layer(); var L = S19Q.sizes() || {}, ph = !small() && $("s19qPhase") && $("s19qPhase").getBoundingClientRect(), sx = Math.round(ph ? ph.right + 12 : L.l || 20), drag = !!DRAG, line = drag ? "" : oneRow(lineOf(h), sx), signs = [], lamp = [], add = function (uid, rows) { var r = box(uid), s = [r, rows]; s.uid = uid; if (r) signs.push(s); };
    if (h && !SETS) now(h.key).forEach(function (i) { var m = meta(i); if (!m.dst || signs.some(function (s) { return s.uid === m.dst; })) return; var r = box(m.dst); if (r) { var s = [r, m.t === "attack" ? signOf(i).slice(0, onePrice(h) ? -1 : 3) : [[up(price(i).is), ""]]]; s.uid = m.dst; signs.push(s); } });
    /* the Supporters: only the cards that can join are lit, and the target they would join against */
    if (h && SETS) { var who = {}; SETS.idx.forEach(function (i) { (meta(i).sup || []).forEach(function (u) { who[u] = 1; }); }); Object.keys(who).forEach(function (u) { var r = box(u); if (r) lamp.push({ is: "may-press", id: u, on: "card", side: "own", at: r }); }); var aim = box(meta(SETS.idx[0]).dst); if (aim && !aim.base) lamp.push({ is: "target", id: meta(SETS.idx[0]).dst, on: "card", side: "foe", at: aim }); } DE.classList.toggle("s20tSets", !!(h && SETS));
    if (!h) { var M = IN().maps(); Object.keys(M.src).forEach(function (uid) { var l = M.src[uid]; if (!mine(uid)) return; if (guards(p)) { var g2 = guardRows(l[0]); if (g2) add(uid, g2); return; } if (p.kind === "ready") return add(uid, readyRows(l)); if (l.length !== 1) return; var i = l[0], c = price(i); if (p.kind === "reaction") add(uid, [[T.answerPrice(IN().unit(uid).id, i), ""]]); else if (/^Discard your Hidden /.test(words(i))) add(uid, [["DISCARD", ""]]); else if (c.s) add(uid, [[up(c.is), ""]]); }); }   // a decoy's one answer throws it away: the card says so before the tap
    /* the open hand of a large screen: a Response there is sent by one click, so its price stands on the card first, as on the tab of a phone's raised hand */
    if (!h && p.kind === "reaction" && !guards(p) && !S19C.up && !small()) Array.prototype.forEach.call(document.querySelectorAll("#s19cHand .r[data-s19c]"), function (e) { var id = e.dataset.s19c, r = e.getBoundingClientRect(); if (!r.width || !answers(id).some(function (i) { return meta(i).t === "card"; })) return; var s = [{ l: r.left, t: r.top + 10, w: r.width, h: 0 }, [["RESPOND \u2022", ""], [T.answerPrice(id), ""]]]; s.tab = true; signs.push(s); });
    if (h && !h.uid && !SETS) now(h.id).filter(function (i) { return /^[FR]$/.test(meta(i).row || ""); }).forEach(function (i) { var r = S19Q.rowRect(meta(i).row === "F" ? "front" : "rear"); if (r) lamp.push({ is: h.down ? "hidden" : "may-press", id: "row" + meta(i).row, on: "place", side: "own", at: { l: r.l + 2, t: r.t + 2, w: r.r - r.l - 4, h: r.b - r.t - 4 } }); });
    if (h && h.uid && p.kind === "arrange") { var ro = S.rowOpts(h.uid); ["front", "rear"].forEach(function (k) { var r = ro[k] != null && S19Q.rowRect(k); if (r) lamp.push({ is: "may-press", id: "row" + k, on: "place", side: "own", at: { l: r.l + 2, t: r.t + 2, w: r.r - r.l - 4, h: r.b - r.t - 4 } }); }); }
    marked().forEach(function (k) { var e = S19C.up ? document.querySelector('#hand img[data-ix="' + k + '"]') : document.querySelectorAll("#s19cHand .r[data-s19c]")[k], r = e && e.getBoundingClientRect(); if (r && r.width) lamp.push({ is: "discard", id: "h" + k, on: "hand", at: { l: r.left, t: r.top, w: r.width, h: r.height } }); });
    /* the closed hand: a card that can answer the question rises a little */
    if (small()) Array.prototype.forEach.call(document.querySelectorAll("#s19cHand .r[data-s19c]"), function (e) { e.classList.toggle("s20tAns", !h && p.kind === "reaction" && !S19C.up && answers(e.dataset.s19c).some(function (i) { return meta(i).t === "card"; })); });
    var key = JSON.stringify([p.n, line, signs, lamp, h, SETS && SETS.idx, drag, innerWidth, DE.className.indexOf("s19cUp"), getComputedStyle(DE).getPropertyValue("--ts")]); if (key === HAD) return; HAD = key; lights(lamp);
    set("s20tSay", esc(line)); DE.classList.toggle("s20tSaid", !!line || drag); DE.classList.toggle("s20tDown", !!(h && h.down)); DE.classList.toggle("s20tQ", guards(p) || drawFirst(p)); DE.classList.toggle("s20vGd", guards(p)); DE.classList.toggle("s20tHeld", !!h && !drag); var sy = $("s20tSay"); sy.style.cssText = "left:" + sx + "px;top:" + Math.round(ph ? ph.top : (L.t || 0) + 41) + "px;max-width:" + Math.round(topRoom(sx) + 12) + "px";
    set("s20tSigns", signsHtml(signs));
    var pl = h && h.uid && !SETS && !drag ? plates(h) : [], pe = $("s20tPlates"), hb = h && h.uid && box(h.uid); if (h && h.uid && !SETS && !drag) pl.push('<button type="button" class="i" data-s45t="read|u|' + esc(h.uid) + '" aria-label="Read ' + esc(S.nameOf(h.uid)) + '">i</button>');
    /* an Action's words stand under its price where they find room beside the targets and their losses; else none of them (the i reads the card) */
    set("s20tPlates", pl.join("")); pe.classList.remove("bare"); if (pl.length === 1 && hb) beside(pe, hb, h.uid); else if (pl.length && hb) { var aims = signs.filter(function (s) { return s.uid; }).map(function (s) { return s[0]; }), n = stand(pe, hb, aims); if (pe.querySelector("small") && (n > 0 || small() && pe.offsetHeight > 96)) { pe.classList.add("bare"); stand(pe, hb, aims); } } sayClear(hb);
    if (SETS) S45VF.plain(); set("s20tFoot", "");   // the ways of a supported attack stand in the foot's row: setsFoot()
    /* its X stands at the strip's left end, over the hand: the right end lies over DONE and PASS */
    var card = h && !h.uid && !drag ? handOf(h.id) : null; if (!card) stripGone(); $("s20tUp").hidden = !card; if (card) { var html = (canTurn(h.id) ? '<div class="s20tSw" role="group" aria-label="Face up or Hidden">' + switchOf(h.id) + "</div>" : "") + '<div class="cd"><button type="button" class="i x" data-s45t="back" aria-label="Put it back in your hand">\u2715</button><span class="nm">' + esc(card.name) + "</span>" + '<button type="button" class="i" data-s45t="read|c|' + esc(h.id) + '" aria-label="Read ' + esc(card.name) + '">i</button></div>'; var ue = $("s20tUp"); if (ue._h !== html) { ue.innerHTML = html; ue._h = html; ue.querySelector(".cd").insertBefore(faceEl(h.id), ue.querySelector(".nm")); } } else { $("s20tUp").innerHTML = ""; $("s20tUp")._h = ""; }
    if (window.S20LIGHT && S20LIGHT.plate) Array.prototype.forEach.call(document.querySelectorAll('#s20tFoot button,#prompt [data-s45t="guard"]'), function (q) { S20LIGHT.plate(q); });
  };
  function set(id, h) { var e = $(id); if (e._h !== h) { e.innerHTML = h; e._h = h; } }
  /* the plates stand beside their card: over it when it is in the Frontline, under it in the Rear Area, inside the screen */
  function stand(e, r, aims) {
    e.style.cssText = "left:0;top:0"; var w = e.offsetWidth, hh = e.offsetHeight, gap = 12, x = Math.max(6, Math.min(innerWidth - w - 6, r.l + r.w / 2 - w / 2)), mid = r.t + r.h / 2 - hh / 2, best = null;
    /* never on the lifted card nor within a finger's slack of it, and never over a lit target or the losses that stand on it */
    var keep = aims.concat(Array.prototype.map.call(document.querySelectorAll("#s20tSigns span"), function (s) { var q = s.getBoundingClientRect(); return { l: q.left, t: q.top, w: q.width, h: q.height }; })), above = [x, r.t - hh - gap], below = [x, r.t + r.h + gap];
    (r.t + r.h / 2 < innerHeight * .62 ? [above, below] : [below, above]).concat([[r.l + r.w + gap, mid], [r.l - w - gap, mid]]).forEach(function (s) {
      var out = s[0] < 5 || s[0] + w > innerWidth - 5 || s[1] < 2 || s[1] + hh > innerHeight - 4, n = (out ? 1e6 : 0) + keep.reduce(function (m, q) { return m + Math.max(0, Math.min(s[0] + w, q.l + q.w) - Math.max(s[0], q.l)) * Math.max(0, Math.min(s[1] + hh, q.t + q.h) - Math.max(s[1], q.t)); }, 0); if (!best || n < best.n) best = { n: n, s: s };
    });
    e.style.cssText = "left:" + Math.round(best.s[0]) + "px;top:" + Math.round(best.s[1]) + "px"; return best.n;
  }
  /* the i alone (M0-88d): beside its card in the card's own row, else at an end of that row; on no other card, Base, loss, button or plate, and off the row's name where it can be */
  function beside(e, r, uid) {
    e.style.cssText = "left:0;top:0"; var w = e.offsetWidth, hh = e.offsetHeight, gap = 6, y = r.t + r.h / 2 - hh / 2, P = S19Q.plan() || { units: [], bases: [] }, best = null, R = function (q) { return Array.prototype.map.call(document.querySelectorAll(q), function (x) { var b = x.getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; }).filter(function (b) { return b.w && b.h; }); };
    var tiles = P.units.map(function (q) { return q.un.uid; }).concat(P.bases.map(function (q) { return q.b.uid; })).filter(function (u) { return u !== uid; }).map(box).filter(Boolean), row = tiles.concat([r]).filter(function (t) { return !t.base && Math.abs(t.t - r.t) < r.h / 2; });
    var hard = tiles.concat(R("#s20tSigns span,#prompt .btns button,#s19cHand,#you .s19bC,#foe,#mtrack")), soft = R("#s19bField .row em"), end = Math.max.apply(0, row.map(function (t) { return t.l + t.w; })), start = Math.min.apply(0, row.map(function (t) { return t.l; }));
    [[r.l + r.w + gap, y], [r.l - w - gap, y], [end + gap, y], [start - w - gap, y], [r.l + r.w / 2 - w / 2, r.t - hh - gap], [r.l + r.w / 2 - w / 2, r.t + r.h + gap]].forEach(function (s) {
      var on = function (m, q) { return m + Math.max(0, Math.min(s[0] + w, q.l + q.w) - Math.max(s[0], q.l)) * Math.max(0, Math.min(s[1] + hh, q.t + q.h) - Math.max(s[1], q.t)); };
      var out = s[0] < 5 || s[0] + w > innerWidth - 5 || s[1] < 2 || s[1] + hh > innerHeight - 4, n = (out ? 1e6 : 0) + hard.reduce(on, 0) * 20 + soft.reduce(on, 0) + Math.abs(s[0] + w / 2 - r.l - r.w / 2) * .1; if (!best || n < best.n) best = { n: n, s: s };
    });
    e.style.cssText = "left:" + Math.round(best.s[0]) + "px;top:" + Math.round(best.s[1]) + "px";
  }
  /* at a large text his line can reach down over the losses on the lit cards: then it stands where it covers none of them, and least of his lifted card, the plates and the buttons */
  function sayClear(own) {
    var e = $("s20tSay"), R = function (q) { return q.getBoundingClientRect(); }, on = function (a, b) { return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); }, signs = Array.prototype.map.call(document.querySelectorAll("#s20tSigns span:not(.tab)"), R), r = R(e), best = null; if (!r.width || !signs.some(function (q) { return on(r, q); })) return;
    var soft = Array.prototype.map.call(document.querySelectorAll("#s20tPlates button,#prompt .btns button"), R); if (own) soft.push({ left: own.l, top: own.t, right: own.l + own.w, bottom: own.t + own.h });
    e.style.maxWidth = innerWidth - 40 + "px"; e.style.left = "20px"; r = R(e); var low = signs.reduce(function (n, q) { return Math.max(n, q.bottom); }, 0);
    [2, low + 4, innerHeight - r.height - 2].forEach(function (y) { if (y + r.height > innerHeight) return; var a = { left: r.left, right: r.right, top: y, bottom: y + r.height }, n = signs.reduce(function (m, q) { return m + 100 * on(a, q); }, 0) + soft.reduce(function (m, q) { return m + on(a, q); }, 0); if (!best || n < best.n) best = { n: n, y: y }; }); if (best) e.style.top = Math.round(best.y) + "px";
  }

  // ---------------------------------------------------------------- the page passes
  /* its own setting, apart from today's game's: on as shipped, kept in its own place; a player who turned today's off keeps it off here */
  var KEY = "ss.45r.pass", PASSED = "";
  function passes() { try { var v = localStorage.getItem(KEY); if (v) return v === "on"; return (JSON.parse(localStorage.getItem("ss.settings") || "{}") || {}).autopass !== false; } catch (e) { return true; } }
  T.passes = passes;
  Object.defineProperty(IN().PREF, "pass45", { enumerable: false, get: passes, set: function (v) { try { localStorage.setItem(KEY, v ? "on" : "off"); } catch (e) { } } });
  T.passKey = function () { var i = G().info; return (i ? i.rules === "45r" : S.wanted) ? "pass45" : "autopass"; };
  /* the words of a turn with nothing in it: once in a run of such turns in one phase */
  T.passWords = function (quiet) { var v = view(), p = G().pend, k = v.round + v.phase; if (PASSED && PASSED.k === k && PASSED.n !== p.n) return quiet; PASSED = { k: k, n: p.n }; return "NO LEGAL MOVES \u2014 PASSING"; };
  if (window.SSHooks) { SSHooks.on("pending", function (d) { var p = d.pending || {}; if ((p.options || []).length > 1) PASSED = ""; if (RUN) Promise.resolve().then(function () { try { if (T.on()) run(); } catch (e) { if (window.console) console.error(e); } }); }); SSHooks.on("start", function () { PASSED = ""; TOLD = null; RUN = null; HELD = null; clean(true); }); }

  T.info = function () { return { held: HELD, sets: SETS, run: RUN, read: READ, why: WHY, land: !!LAND, line: $("s20tSay") ? $("s20tSay").textContent : "", lamps: window.S20LIGHT ? S20LIGHT.info().refused : null }; };
})();
