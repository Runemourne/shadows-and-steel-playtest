/* Sprint 20, package M0-102 (ui-frontend, number 99_zzzz_s21c): one card's choices, and moving, in the redesign's game only (S45T.on()).
   1 a card with two effects: its two buttons stand by the card, each with a short title over what it does, and what both take stands once before them. A card on the table: on a large screen
     they stand beside the piece, which is raised (S20VK.stand finds the ground); on a phone in the foot's row, and the piece is raised and lit. A card with no piece has a strip: its painting, name
     and class colour, as the phone's hand draws a card; a press on it opens the whole card
   2 the half he chose stays in view until it is done: before every question that follows, and at the head of the gallery he pays from
   3 a card taken up in Maneuver says what the move makes of his Frontline
   4, 5 each way of an attack is a trade he can read; the way back from a question that his own press opened
   6 the same by the keyboard: Tab and Enter on the table too
   Every number and every price is told by the rules (page_45r.py: halves, half, then, swaps); none is worked out here. The words: docs/plans/sprint20/words/redesign_m102_words.json.
   Who calls it: 99_zzzz_s20t_touch.js (halfFoot, widths, tall, lineOf, draw), 99_zzzz_s20n_fan.js (head), patches_99_zzzz_s21c_card.py (up, raised) */
(function () {
  "use strict";
  var C = window.S21C = {}, CLS = { FIRES: "#7A2424", INTEL: "#1F4A68", M2: "#4A522E", INFO: "#3A464E", C2: "#A3460F", SUST: "#7A6345", PROT: "#16524D", JOINT: "#4E3263" };
  function G() { return window.S45_IN && S45_IN.G; }
  function pend() { var g = G(); return g && g.pend; }
  function phone() { return innerHeight < 520; }
  function esc(t) { return S45.esc(t); }
  function css(k) { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(k)) || 1; }
  C.on = function () { return !!(window.S45T && S45T.on()); };

  // ---------------------------------------------------------------- 1 a card's two effects
  /* what the rules tell of the question: whose card, its uid on the table, what both halves take, the titles. null: another question */
  C.halves = function (p) { return C.on() && p && p.halves && p.options.length < 4 ? p.halves : null; };
  function standing() { var p = pend(), h = C.halves(p); return h && h.uid && S45_IN.live() && !G().playing ? h.uid : null; }
  function money(h) { return [h.supply ? h.supply + " Supply" : "", h.isr ? h.isr + " ISR" : ""].filter(Boolean).join(" and "); }
  function listed(l) { return l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l[l.length - 1] : l.join(""); }
  /* what both halves take, once */
  function takes(h) {
    var l = [h.exhausts ? "Exhaust this " + h.exhausts : "", h.salvage ? "SALVAGE " + h.salvage : "", money(h) ? "pay " + money(h) : "", h.base ? "exhaust a Base" : ""].filter(Boolean); if (!h.priced || !l.length) return "";
    if (!h.exhausts && !h.salvage) return "Costs " + listed([h.supply ? h.supply + " Supply" : "", h.isr ? h.isr + " ISR" : "", h.base ? "exhausting a Base" : ""].filter(Boolean)) + ". "; var t = listed(l); return t.charAt(0).toUpperCase() + t.slice(1) + ". ";
  }
  function name(id) { var q = S45.data.printed[id] || {}; return S45.short ? S45.short(q.name || "") : q.name || ""; }
  /* the question over the two buttons. An enemy card that makes him choose is named as the enemy's */
  C.line = function (p, whole, brief) { var h = p.halves, n = name(h.card), t = takes(h); return !h.own ? "The enemy\u2019s " + n + ": you choose one." : !t ? n + ": choose one." + S45.answers(p) : (whole ? n + ". " : "") + t + (idle(p) && !brief ? "Neither would do anything now." : "Choose one."); };
  function idle(p) { return !!window.S45VH && p.options.every(function (o, i) { return S45VH.why(i) && !/SALVAGE/.test(o); }); }   // the rules let him play it all the same, and each half says why (the break test, 2 Jan 2027)
  function low(w) { return /^(ISR|INFO|PROT|M2)\b/.test(w) ? w : w.charAt(0).toLowerCase() + w.slice(1); }
  /* run: how its words stand on a phone's button, which holds four rows. 1: title, words and reason on rows of their own. 2: the reason runs on after the words. 3: all in one run, and a title that its words say
     already stands out in them ("Give a Frontline M2 Unit ROUT through Assessment") */
  function texts(p, i, words, run) {
    var t = p.halves.titles[i], why = S45VH.why(i), w = words(p, p.options[i]), r = why ? why + "." : "", said = run > 2 && t && w.indexOf(t) >= 0 ? t : ""; if (said) t = ""; else if (t && run > 2) { t += ":"; w = low(w); }
    w += r && run > 1 ? "." : ""; return { t: t, w: said ? esc(w).replace(esc(said), "<b>" + esc(said) + "</b>") : esc(w), r: r, rows: (run > 2 ? [[t, w, r]] : run > 1 ? [[t], [w, r]] : [[t], [w], [r]]).map(function (l) { return l.filter(Boolean).join(" "); }).filter(Boolean) };
  }
  function half(p, i, words, run) {
    var q = texts(p, i, words, run || 1); return (q.t ? "<b" + (!run && q.w.indexOf(esc(q.t)) >= 0 ? ' class="s21cSaid"' : "") + ">" + esc(q.t) + "</b>" + (run > 2 ? " " : "\n") : "") + '<span class="w">' + q.w + "</span>" + (q.r ? (run > 1 ? " " : "\n") + '<span class="s20vWhy">' + esc(q.r) + "</span>" : "");
  }
  /* the card with no piece: its painting, name and class colour. whose: the enemy's has the enemy's colour on its edge */
  function strip(h) {
    var q = S45.data.printed[h.card] || {}, k = q.key, n = (window.S20F && S20F.WORD || {})[k] || String(q.name || "").split(" ")[0].toUpperCase();
    return '<button type="button" class="ghost s21cStrip' + (h.own ? "" : " foe") + '" data-s45t="read|c|' + esc(h.card) + '" data-card="' + esc(h.card) + '" aria-label="Read ' + esc(q.name || "") + '" style="--tint:' + (CLS[q.cls] || "#24343a") + '"><i class="pt"></i><b>' + esc(n) + "</b></button>";
  }
  /* K: what the touch file lends: words(p, o), broken(rows, w, font), room() of a phone's foot after his plate, b(attributes, words, class) */
  var ROW = null, FONT = "700 14px Rajdhani, sans-serif", STRIP = 84;
  C.foot = function (p, more, K) {
    var h = p.halves, by = !!h.uid, ph = phone(), n = p.options.length, list = ph ? "" : S45.listButton(n, K.b);
    if (!ph && by && C.ground) return '<p class="instr">' + esc(name(h.card) + ": choose one.") + '</p><div class="btns">' + more + list + "</div>";   // the buttons stand beside the piece
    ROW = null;
    if (ph) {
      more = more.replace(/<button data-s45="hand"[^>]*>[^<]*<\/button>/, ""); var room = K.room() - (/id="pUndo"/.test(more) ? 52 : 0) - (by ? 0 : STRIP + 8), one = function (r) { return (r - (n - 1) * 8) / n; };
      var rows = function (w, run) { return Math.max.apply(0, p.options.map(function (o, i) { return K.broken(texts(p, i, K.words, run).rows.map(function (t) { return [t, ""]; }), w - 14, FONT).length; })); };
      var part = by ? rows(one(room - 116), 1) : 9, run = 1; ROW = { n: p.n, late: part > 4, rows: part > 4 ? rows(one(room), 1) : part };   // PASS's place stays empty where the words still stand on four rows (M0-98); else the half that lies on it counts later
      while (ROW.rows > 4 && run < 3) ROW.rows = rows(one(room), ++run); ROW.run = run;   // two long reasons side by side (Echeloned Breakthrough): four rows are all a phone has under the pieces
    }
    var wide = ph && K.fits(C.line(p, true));
    return '<p class="instr"' + (ph || by ? "" : ' data-low="' + esc(C.line(p, false, true)) + '"') + ">" + esc(C.line(p, wide || !ph && !by)) + '</p><div class="btns">' + more + (by ? "" : strip(h)) + p.options.map(function (o, i) {
      return '<button type="button" data-i="' + i + '" class="ghost s20vHalf s20lHalf s21cHalf' + (ROW && ROW.late && i === n - 1 ? " s20lLate" : "") + (ROW && ROW.rows > 3 ? " s21cFour" : "") + (ROW && ROW.run > 1 ? " s21cRun" + ROW.run : "") + S45VH.cls(i) + '"' + S45VH.aria(i) + "><span>" + half(p, i, K.words, ROW && ROW.run) + "</span></button>"; }).join("") + "</div>";
  };
  /* a large screen whose column is short (a third enemy Base stands over it, or both effects give a long reason) cut the question's line: then the strip alone names the card, the line keeps the price, and all
     stands closer. T.fitHalves asks, in the moment the box is drawn, so that nothing jumps; the question itself may not be handed over yet, so it goes by what is drawn. It asks first with the
     two buttons above Undo, for there no button lies where PASS stood and a press counts at once; only where the short form has no room for that either, it asks again with them on PASS's place */
  C.low = function () {
    var e = document.querySelector("#prompt .pbody"), t = e && e.querySelector(".instr[data-low]"), c = document.documentElement.classList; c.remove("s21cLow", "s21cLeast", "s21cOver"); if (!t) return; t.textContent = t.s21c = t.s21c || t.textContent;
    if (e.scrollHeight > e.clientHeight + 1) { c.add("s21cLow"); t.textContent = t.getAttribute("data-low"); var g = document.querySelector("#prompt .pfoot"); if (g && e.getBoundingClientRect().bottom > g.getBoundingClientRect().top + 1) c.add("s21cLeast"); }
    var s = document.querySelector("#s19bField .ownfront.atR em"), a = e.getBoundingClientRect(), b = s && s.getBoundingClientRect(); c.toggle("s21cOver", !!b && b.width > 0 && a.left < b.right && a.top < b.bottom);   // the sign FRONTLINE at the end of his row steps aside while the box stands on it: half of the word would show between the rows
  };
  C.mine = function (b) { return b.classList.contains("s21cHalf") || b.classList.contains("s21cStrip"); };
  C.four = function (b) { return b.classList.contains("s21cFour") || b.classList.contains("s21cWay"); };
  C.widths = function (ans, room, g) {
    var has = function (b, c) { return b.classList.contains(c); }, wy = ans.filter(function (b) { return has(b, "s21cWay"); }).length, bk = ans.filter(function (b) { return has(b, "s21cBack"); }).length;
    if (wy && !S45T.ways()) return ans.map(function (b) { return has(b, "s21cBack") ? 64 : (room - bk * 64 - (ans.length - 1) * g) / (ans.length - bk); });
    if (!ROW || !ans.some(C.mine)) return null; var st = ans.filter(function (b) { return b.classList.contains("s21cStrip"); }).length, n = ans.length - st, w = (room - st * (STRIP + g) - (ROW.late ? 0 : 108) - (n - 1) * g) / n;
    return ans.map(function (b) { return b.classList.contains("s21cStrip") ? STRIP : w; });
  };
  C.tall = function (b) { return b.classList.contains("s21cFour") || C.mine(b) && ROW && ROW.rows > 3 ? 10 : 4; };
  /* a large screen: the two buttons, and what both take over them, as one block beside the piece. null: nothing of the kind is asked */
  C.ground = true;
  C.beside = function (p, K) {
    var h = C.halves(p), at = h && h.uid && !phone() && C.ground && window.S45N ? S45N.box(h.uid) : null; if (!at) return null;
    return { uid: h.uid, at: at, html: '<div class="s21cBy" role="group" aria-label="' + esc(name(h.card)) + '"><p>' + esc(C.line(p)) + "</p>" + p.options.map(function (o, i) {
      return '<button type="button" data-s45t="go|' + i + "|" + p.n + '" class="s21cPl' + S45VH.cls(i) + '"' + S45VH.aria(i) + ">" + half(p, i, K.words) + "</button>"; }).join("") + "</div>" };
  };
  /* the piece whose two effects are asked about stands up like one he has taken up (patches_99_zzzz_s21c_card.py) */
  C.up = function (uid) { return standing() === uid; };
  C.raised = function () { var u = standing(); return u && S45_IN.O()[u] || null; };
  /* the paintings of the strips: the page's own faces, drawn by the hand's maker of pictures */
  /* a computer's box of words that is too low for any other long question (three enemy Bases stand above it; the two effects of a card have C.low): the words are set a little smaller and closer, and a
     question after an enemy Effect loses what the table shows already */
  function roomy() {
    var p = pend(), i = p && !phone() && document.querySelector("#prompt .pbody > .instr"), b = i && i.parentNode, w = b && b.parentNode; if (!b || C.halves(p) || !i.getClientRects().length) return;
    var cut = function () { return i.getBoundingClientRect().bottom > Math.min(b.getBoundingClientRect().bottom, w.getBoundingClientRect().bottom) + 2; }; if (!cut()) return;
    i.classList.add("s21cSmall");
    if (cut() && window.S21P && /^The enemy uses /.test(p.prompt || "")) i.textContent = S21P.line(p, { room: 0, wide: function (w) { i.textContent = w; return cut() ? 1 : 0; } }) || p.prompt;   // the cards it names wear TARGET: as in a phone's one row
  }
  function paint() {
    roomy();
    Array.prototype.forEach.call(document.querySelectorAll(".s21cStrip[data-card]"), function (b) {
      var id = b.dataset.card, i = b.querySelector(".pt"); if (!i || i.style.backgroundImage) return; var r = i.getBoundingClientRect(), f = r.width && fit((S45.data.printed[id] || {}).key, r.width, r.height); if (f) Object.assign(i.style, f);
    });
  }
  /* its subject in the middle of the part that shows (as the phone's hand sets it, 99_zzzz_s20z_hand.js) */
  function fit(k, w, h) {
    if (!k) return null; var b = (window.S20F && S20F.BOX[k]) || [14, 26, 86, 74], s = Math.max(w, h, Math.min(w / ((b[2] - b[0]) / 100), h / ((b[3] - b[1]) / 100))), at = function (a, z, n) { return Math.min(0, Math.max(n - s, n / 2 - (a + z) / 200 * s)) + "px"; };
    return { backgroundImage: "url(page/cards45/" + k + ".webp)", backgroundSize: s + "px " + s + "px", backgroundPosition: at(b[0], b[2], w) + " " + at(b[1], b[3], h) };
  }

  // ---------------------------------------------------------------- 2 the half he chose, until it is done
  /* as a sentence: its title, and what it does without a price that the gallery tells */
  C.over = function (h) { return h.title + ": " + low(h.words.replace(/\.$/, "").replace(/^SALVAGE \d+: /, "")) + ". "; };
  /* before the question that follows it. Where that question says the same again, or a phone's row has no room, the title alone */
  C.chosen = function (p, room) {
    var h = C.on() && p && !p.halves && p.half; if (!h || !h.title || /^(action|arrange)$/.test(p.kind)) return "";
    return room === false ? h.title + ": " : C.over(h);
  };
  function same(a, b) { var k = function (t) { return t.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ").filter(function (x) { return x.length > 3; }); }, l = k(b); return k(a).filter(function (x) { return l.indexOf(x) >= 0; }).length >= Math.min(3, k(a).length); }

  // ---------------------------------------------------------------- 3 a card taken up in Maneuver
  /* what the rules say the Frontline is once the move is made, for each way to make it: one for a card that goes to an open slot; for a swap, one for each card it may change places with (by). */
  C.after = function (p, uid) {
    if (!C.on() || !p || p.kind !== "arrange") return null; var l = (S45_IN.maps().src[uid] || []).map(function (i) { return p.x && p.x[i] || {}; }), one = l.filter(function (x) { return x.then; })[0], by = l.filter(function (x) { return x.swaps; })[0];
    return one ? { then: one.then, to: (S45_IN.maps().src[uid] || []).some(function (i) { return p.x && p.x[i] === one && / to the Rear Area$/.test(p.options[i]); }) ? "rear" : "front" } : by ? { by: by.swaps } : null;
  };
  /* at the question with which card it changes places, every card of the answers has its own */
  C.swaps = function (p) { var out = {}, n = 0; if (!C.on() || !p || p.about !== "change_places") return null; p.meta.forEach(function (m, i) { if (m.src && p.x[i] && p.x[i].then) { out[m.src] = p.x[i].then; n++; } }); return n ? out : null; };
  function all(by) { var out = []; Object.keys(by).forEach(function (u) { var n = by[u].strength; if (out.indexOf(n) < 0) out.push(n); }); return out.sort(function (a, b) { return a - b; }); }
  /* to: the row it is about, where the card may go to one row alone */
  function becomes(now, then, to) { return then === now ? "Frontline Strength stays " + now : to === "front" ? "In the Frontline: Strength " + now + " becomes " + then : (to ? "To the Rear Area: " : "") + "Frontline Strength " + now + " becomes " + then; }
  function slots(n, to) { var v = G().view.you; return to === "rear" ? ", Frontline " + n + " of " + v.limit + " filled." : ", " + n + " of " + v.limit + " slots filled."; }
  /* his line while the card is up. swaps given: the question that asks with which card */
  C.moves = function (p, uid) {
    var now = G().view.you.strength, m = uid ? C.after(p, uid) : null, by = uid ? m && m.by : C.swaps(p), l; if (m && m.then) return becomes(now, m.then.strength, m.to) + slots(m.then.cards, m.then.strength === now ? "" : m.to); if (!by) return ""; l = all(by);
    return l.length === 1 ? becomes(now, l[0]) + slots(by[Object.keys(by)[0]].cards) : "Frontline Strength " + now + " now. Each lit card shows it after the swap.";
  };
  /* with a card up, a tap on another card of his that is not lit sends nothing and says why. Before, it put the card up into the open slot of that card's row, which he had not asked for */
  var TAP = S45T.tap;
  S45T.tap = function (o) {
    var p = pend(), h = C.on() && p && p.kind === "arrange" && !p.about ? S45T.info().held : null, u = o && o.uid, v = G().view && G().view.you, by, r;
    if (h && h.uid && h.n === p.n && u && u !== h.uid) {
      by = (C.after(p, h.uid) || {}).by; r = ["front", "rear"].filter(function (k) { return v[k].some(function (c) { return c.uid === u; }); })[0];
      if (r && !(by && by[u]) && S45.rowOpts(h.uid)[r] != null) return S45T.says(by ? S45.nameOf(u) + " can\u2019t change places with it. Tap a lit card." : "That row has an open slot, so no card changes places. Tap a lit slot.");
    }
    return TAP.apply(this, arguments);
  };
  /* the sign on each card it may change places with: what this swap makes of the Strength. Where every swap makes the same of it, the line says it once */
  C.signs = function (p, h) {
    var by = h ? h.uid && (C.after(p, h.uid) || {}).by : C.swaps(p); return by && all(by).length > 1 ? Object.keys(by).map(function (u) { return [u, [["STRENGTH " + by[u].strength, ""]]]; }) : [];
  };
  /* the same on each lit slot, where the slots differ: in the other row the move's own number, in its own row (it only moves along) the number of now. It is the word of the slot's own light (lamp), so that
     it stands beside that light's arrow and not under it. open: the lit slots of each row */
  C.slots = function (p, h, open, lamp) {
    var m = C.after(p, h.uid), now = G().view.you.strength, mine = G().view.you.front.some(function (u) { return u.uid === h.uid; }) ? "front" : "rear"; if (!m || !m.then || m.then.strength === now || !open.front.length || !open.rear.length) return;
    ["front", "rear"].forEach(function (k) { open[k].forEach(function (q) { lamp.forEach(function (d) { if (d.id === "row" + k + q.n && d.on === "place") d.word = "STRENGTH " + (k === mine ? now : m.then.strength); }); }); });
  };
  /* only what can be picked wears a light. While a card is up in Maneuver, his other cards lose the edge of a card that may move: the places it may go to are lit, and nothing else. A Base of his that
     can act now, or be repaired, has the thin edge that a piece has. p: null while nothing is asked */
  var EDGE = null;
  C.mark = function (p, h) {
    var on = C.on(), css = "", src = on && p && /^(action|ready)$/.test(p.kind) ? S45_IN.maps().src : {}; document.documentElement.classList.toggle("s21cUp", !!(on && p && h && h.uid && p.kind === "arrange"));
    if (on && p) G().view.you.bases.forEach(function (b) { if (src[b.uid] && !(h && h.uid === b.uid)) css += 'html.s45g:not(.s20tSets) #s19qBases .qB.own[data-s19base="' + b.uid + '"]{outline:2px solid #8fd3f8;outline-offset:-1px}'; });
    if (!css && !EDGE) return; if (!EDGE) { EDGE = document.createElement("style"); document.head.appendChild(EDGE); } if (EDGE.textContent !== css) EDGE.textContent = css;
  };
  /* a tap on a lit card says at once which one changes places, as letting the card go on it does: the rules' second question is answered with it, and one Undo takes both back (S45V.swap) */
  var ON = null;
  function under(e) { var v = G() && G().view; return v ? v.you.front.concat(v.you.rear).map(function (u) { return u.uid; }).filter(function (u) { var b = S45N.box(u); return b && e.clientX >= b.l && e.clientX <= b.l + b.w && e.clientY >= b.t && e.clientY <= b.t + b.h; })[0] : null; }
  addEventListener("pointerdown", function (e) { ON = null; if (!C.on() || !window.S45V || !e.isPrimary) return; var h = S45T.info().held, m = h && h.uid ? C.after(pend(), h.uid) : null, u = m && m.by ? under(e) : null; if (u && m.by[u]) ON = { p: pend(), u: u, x: e.clientX, y: e.clientY }; }, true);
  addEventListener("pointerup", function (e) { var q = ON; ON = null; if (!q || Math.abs(e.clientX - q.x) + Math.abs(e.clientY - q.y) > 12) return; setTimeout(function () { if (!S45T.info().held && (!pend() || G().busy || pend().n !== q.p.n)) S45V.swap(q.p, q.u); }, 30); }, true);
  /* the gold CONTEST tag: the new number beside the old one while the card is up, and as it was when it is down again */
  var OWN = /YOURS \d+(?: \u2192 \d+(?: OR \d+)*)?/;
  C.tag = function (p, h) {
    var e = document.querySelector("#s19bField b.ct") || document.querySelector("b.ct"), v = G().view, m, by, l, t, q, n; if (!e || !v) return; m = h && h.uid ? C.after(p, h.uid) : null; by = m ? m.by : h ? null : C.swaps(p); l = m && m.then ? [m.then.strength] : by ? all(by) : [];
    /* only his own number is written: the tag's other parts are the table's (what a Condition adds on a large screen, the crossed swords for its word on a phone, and what a screen reader hears) */
    t = "YOURS " + v.you.strength + (l.length && !(l.length === 1 && l[0] === v.you.strength) ? " \u2192 " + l.join(" OR ") : "");
    for (q = document.createTreeWalker(e, 4), n = q.nextNode(); n && !OWN.test(n.nodeValue);) n = q.nextNode(); if (n && OWN.exec(n.nodeValue)[0] !== t) n.nodeValue = n.nodeValue.replace(OWN, t);
    n = e.getAttribute("aria-label"); if (n && OWN.test(n) && OWN.exec(n)[0] !== t) e.setAttribute("aria-label", n.replace(OWN, t));
    edge(e);
  };
  /* with the new number in it the tag is wider: it ends where the table ends. Set when the number is written, and again when the table has laid its line and its tag */
  function edge(e) {
    if (e.style.translate) e.style.translate = ""; if (!/ \u2192 /.test(e.textContent)) return;
    var over = e.getBoundingClientRect().right - ((S19Q.sizes() || {}).r || innerWidth - 6); if (over > 0) e.style.translate = -Math.ceil(over) + "px 0";
  }

  // ---------------------------------------------------------------- 4 who supports: each way is a trade
  /* list: {who, short: the same by the words of the small pieces, sup, cost, not: the ISR of the same act without a Supporter where this way only saves ISR, out: the Supporters that become Exhausted (none: nothing is said, for the attacker does; the break test, 2 Jan 2027), hit: [[words, class]...], what each side takes}.
     room: the width of one button in a phone's row, 0 on a large screen (the box's own). Gives the words of each button and the class they share. Three rows, or four where who and the price
     do not stand in one; the longest words that fit, on every button alike, and a row no narrower than four fifths of its own width */
  C.ways = function (list, room, wide) {
    var dot = " \u2022 ", ph = room > 0, many = !ph && list.length > 3, px = ph ? 14 : many ? 15 : Math.max(15, 18 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--q-u")) || 1)), F = "700 " + px + "px Rajdhani, sans-serif", most = (ph ? room : (document.getElementById("prompt").getBoundingClientRect().width || 223) - 8) - 8, rate = function (t) { return most / wide(t, F); }, ok = function (l) { return l.every(function (t) { return rate(t) >= .86; }); };
    /* two Supporters whose own ways stand beside theirs: WITH BOTH, where their two names do not fit */
    var single = list.filter(function (w) { return w.sup.length === 1; }).map(function (w) { return w.sup[0]; }); var who = function (w, k) { return k > 1 && single.length === 2 && w.sup.length === 2 ? "WITH BOTH" : k ? w.short : w.who; };
    var price = function (w, sh) { var c = w.cost; if (w.not != null) c = (/ISR/.test(c) ? c : c + ", 0 ISR") + ", NOT " + w.not; return sh ? c.replace(/ SUPPLY\b/g, " SUP") : c; };
    var out = function (w, k) { var n = w.out.length; return !n ? "" : (n === 1 ? w.out[0] : k ? n === 2 ? "BOTH" : "ALL " + n : w.out.join(" + ")) + " EXHAUSTED"; };
    var hitWords = function (w, k) { return w.hit.map(function (r) { return k ? r[0].replace("DESTROYED", "LOST").replace("ASH HEAP", "ASH").replace("RESULT UNKNOWN", "UNKNOWN").replace(" TO 1 CARD", "") : r[0]; }); }, need = function (w, k) { return hitWords(w, k).join("") + (w.hit.length > 1 ? "MMM" : ""); };
    var pick = function (f) { return ok(list.map(function (w) { return f(w, 0); })) ? 0 : 1; }, n = [0, 1].filter(function (k) { return ok(list.map(function (w) { return who(w, k); })); }).concat(2)[0], one = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1]].filter(function (k) { return ok(list.map(function (w) { return who(w, k[0]) + dot + price(w, k[1]); })); })[0], two = pick(price), o = pick(out), h = pick(need);
    var row = function (t, html) { return '<em class="s20kR" style="transform:scaleX(' + Math.max(.78, Math.min(1, rate(t))).toFixed(3) + ')">' + html + "</em>"; };
    return { cls: " s21cWay" + (ph && !one ? " s21cFour" : "") + (many ? " s21cMany" : ""), html: list.map(function (w) {
      var rows = !one ? [row(who(w, n), esc(who(w, n))), row(price(w, two), esc(price(w, two)))] : [row(who(w, one[0]) + dot + price(w, one[1]), esc(who(w, one[0]) + dot) + "<i>" + esc(price(w, one[1])) + "</i>")];
      if (w.out.length) rows.push(row(out(w, o), '<i class="o">' + esc(out(w, o)) + "</i>")); if (w.hit.length) rows.push(row(need(w, h), hitWords(w, h).map(function (t, k) { var c = w.hit[k][1]; return '<i class="' + c + '">' + (c ? S45VF.side(c) : "") + esc(t) + "</i>"; }).join(" "))); return rows.join("<br>"); }) };
  };
  /* the question after an attack has turned up a Hidden card: who attacks what, and that the attack itself is paid */
  C.turned = function (p) { var x = p.x[0] || {}; return S45.nameOf(x.src) + " attacks " + S45.nameOf(x.dst) + ", now face up. Who supports " + S45.nameOf(x.src) + "?"; };

  // ---------------------------------------------------------------- 5 the way back from a question that his own press opened
  /* PUT IT BACK in Undo's place: the same step back, by its plain name. null: Undo is locked, and keeps its place and its reason */
  C.back = function (more) { var u = /<button[^>]*id="pUndo"[^>]*>.*?<\/button>/.exec(more); return !u || /aria-disabled="true"|disabled/.test(u[0]) ? null : more.replace(u[0], '<button type="button" class="ghost s21cBack" data-s21c="back"><span class="s20t14">PUT IT BACK</span></button>'); };
  /* with which card does it change places: the line says what each swap makes of his Frontline, each lit card wears its own, and PUT IT BACK takes the move back */
  C.changeFoot = function (p, more, b) {
    var m = C.moves(p), n = /your Hidden (.+)\?$|with (.+)\?$/.exec(p.prompt), who = n ? n[1] || n[2] : "", list = S45.listButton(p.options.length, phone() && window.S57 && S57.on() ? null : b);
    return '<p class="instr">' + esc("Tap the card that changes places with " + (S45.short ? S45.short(who) : who) + ". " + m) + '</p><div class="btns">' + (C.back(more) || more) + list + "</div>";
  };
  /* that question's line on a phone (S20F.sayAt lays it): where its whole words would lie on an enemy card (a long name, the CONTEST tag beside it, the largest text) it says the same in fewer.
     First goes what each lit card says itself */
  C.fewer = function (t) {
    var a = t.replace(" Each lit card shows it after the swap.", "").replace(/ \d+ of \d+ slots\.$/, ""), b = a.replace("Frontline Strength", "Your Strength:");
    return [a, b, b.replace(/^Tap the card that changes places with (.+?)\. Your Strength/, "Swap $1: tap a card. Your Strength")];
  };
  var LAY = window.S20F && S20F.sayAt;
  if (LAY) S20F.sayAt = function (e, P, L, l, r) {
    LAY(e, P, L, l, r); if (C.on()) fewer(e, P, L, l, r); var c = C.on() && document.querySelector("#s19bField b.ct"); if (c) edge(c);
  };
  function fewer(e, P, L, l, r) {
    if (!C.swaps(pend())) return; var w = C.fewer(e.textContent), i = 0, ins, on = function () {
      return Array.prototype.some.call((e.querySelector("span") || e).getClientRects(), function (q) { return P.units.some(function (u) { return u.side === "foe" && q.bottom > u.t + 1 && q.top < u.t + u.h && Math.min(q.right, u.l + u.w) - Math.max(q.left, u.l) > 1; }); }); };
    for (; i < w.length && on(); i++) { (e.querySelector("span") || e).textContent = w[i]; LAY(e, P, L, l, r); }
    ins = i && document.querySelector("#prompt .instr"); if (ins) ins.textContent = e.textContent;   // the table writes its line from there
  };
  addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('[data-s21c="back"]'); if (!b || !C.on()) return; e.preventDefault(); e.stopImmediatePropagation(); S45_IN.undo(); }, true);
  addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !C.on() || e.defaultPrevented) return; var p = pend(), b = document.querySelector('#prompt [data-s21c="back"]') || (C.halves(p) && document.getElementById("pUndo")), i = S45T.info();
    if (!b || i.held || i.read || document.querySelector("#s45:not([hidden]) .bd") || b.getAttribute("aria-disabled") === "true") return; e.preventDefault(); b.click();
  });

  // ---------------------------------------------------------------- 6 without a finger or a mouse
  /* Tab walks what can be pressed on the table and Enter presses it where a finger would: his cards and the enemy's that answer the question; with a card up, that card (it goes back) and each lit place.
     His Bases are buttons already. Nothing of it is on the page until Tab is pressed */
  var KEYS = null, KIN = null;
  function spots() {
    var p = pend(), v = G() && G().view, i = C.on() && p && v && S45_IN.live() && !G().playing ? S45T.info() : null, h = i && i.held, out = [], seen = {}, units = {}; if (!i || i.read || p.fan || document.querySelector("#s45:not([hidden]) .bd")) return out;
    var add = function (k, u, b, say) { if (b && !seen[k]) { seen[k] = 1; out.push({ k: k, u: u, l: b.l, t: b.t, w: b.w || b.r - b.l, h: b.h || b.b - b.t, say: say }); } };
    [v.you, v.bot].forEach(function (s) { s.front.concat(s.rear).forEach(function (u) { units[u.uid] = 1; }); }); var by = h && h.uid ? (C.after(p, h.uid) || {}).by : C.swaps(p), name = function (u) { return S45.nameOf(u) + (by && by[u] ? ", Strength " + by[u].strength + " after the swap" : ""); };
    if (h && h.uid) add(h.uid, h.uid, S45N.box(h.uid), "Put " + S45.nameOf(h.uid) + " back"); Object.keys(h && by || {}).forEach(function (u) { add(u, u, S45N.box(u), name(u)); });
    p.meta.forEach(function (m) { var u = !h ? m.src || m.dst : (h.uid ? m.src === h.uid : m.card === h.id || m.src === h.id) ? m.dst : null; if (units[u]) add(u, u, S45N.box(u), name(u)); });
    (window.S20LIGHT ? S20LIGHT.info().marks : []).filter(function (q) { return q.on === "place" && q.box; }).forEach(function (q, n) { add("place" + n, null, q.box, (S45_IN.rowAt((q.box.l + q.box.r) / 2, (q.box.t + q.box.b) / 2) === "front" ? "Frontline" : "Rear Area") + ", a lit slot"); });
    return out;
  }
  /* a press of a finger there, as the table hears it */
  function press(q) {
    var at = { clientX: q.l + q.w / 2, clientY: q.t + q.h / 2, bubbles: true, isPrimary: true, pointerId: 77, pointerType: "mouse", button: 0 }; document.body.dispatchEvent(new PointerEvent("pointerdown", at)); document.body.dispatchEvent(new PointerEvent("pointerup", at)); S45T.tap(q.u ? S45_IN.O()[q.u] : null); walk();
  }
  /* each spot is one button that stays while its card or its place stays, so the keyboard's place stays too, a change of the window's size included */
  function walk() {
    if (!KEYS) return; var box = KEYS.box, had = KEYS.map, now = {}, at = document.activeElement, l = spots(); if (at && at.parentNode === box) KEYS.in = true; else if (at && at !== document.body) KEYS.in = false;
    l.forEach(function (q, i) {
      var b = now[q.k] = had[q.k] || document.createElement("button"); if (!had[q.k]) { b.type = "button"; b.className = "s21cSpot"; b.addEventListener("click", function (e) { e.stopPropagation(); press(b.s21c); }); } b.s21c = q; b.setAttribute("aria-label", q.say);
      Object.assign(b.style, { left: q.l + "px", top: q.t + "px", width: q.w + "px", height: q.h + "px" }); if (box.children[i] !== b) box.insertBefore(b, box.children[i] || null);
    });
    Object.keys(had).forEach(function (k) { if (!now[k]) had[k].remove(); }); KEYS.map = now; if (!KEYS.in || document.activeElement !== document.body || !l.length) return; (at && at.isConnected && at.parentNode === box ? at : now[l[0].k]).focus({ preventScroll: true });
  }
  addEventListener("keydown", function (e) { if (e.key !== "Tab" || !C.on()) return; if (!KEYS) { var box = document.createElement("div"); box.id = "s21cKeys"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "The table"); document.body.appendChild(box); KEYS = { box: box, map: {}, in: false }; } walk(); }, true);
  /* the half or the way under the keyboard when the window changes its size: the same one in the new layout */
  addEventListener("focusin", function (e) { var b = e.target, g = b.getAttribute && b.getAttribute("data-s45t"), i = g && /^go\|/.test(g) ? g.split("|")[1] : b.getAttribute && b.getAttribute("data-i"); KIN = i != null && i !== "" && pend() ? { i: i, n: pend().n } : null; });
  addEventListener("resize", function () { var q = KIN; if (q && C.on()) [250, 700].forEach(function (ms) { setTimeout(function () { var p = pend(), b = p && p.n === q.n && document.activeElement === document.body && document.querySelector('#s20tPlates [data-s45t^="go|' + q.i + '|"],#prompt button[data-i="' + q.i + '"]'); if (b) b.focus({ preventScroll: true }); }, ms); }); });

  // ---------------------------------------------------------------- it takes its places
  function begin() {
    if (!window.S45 || !S45.asked || S45.asked.s21c) return; var was = S45.asked;
    S45.asked = function (p, alone) { var t = was.apply(this, arguments), h = p && p.half, c; if (alone || !h) return t; c = C.chosen(p, same(h.words, t) ? false : undefined); return c ? c + t : t; }; S45.asked.s21c = true;
  }
  begin(); if (window.SSHooks) SSHooks.on("start", begin);
  setInterval(function () { try { if (C.on()) { paint(); walk(); } } catch (e) { if (window.console) console.error(e); } }, 120);
})();
