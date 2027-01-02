/* M0-101 (ui-frontend, number 99_zzzz_s21p): the piece is the button. In the redesign's game only (S45T.on()).
   1 Every question that a press on a piece or a Base answers stands there as a button: its verb, its price or its number, one light round the piece
     (blue: he helps it; gold: he pays with it; light red: it is hurt). A press anywhere on the piece is that answer; a piece with two has two buttons.
   2 The line over the table says what each of them leaves or gives (S21P.line, asked by 99_zzzz_s20t_touch.js).
   3 In an enemy attack an arrow runs from the attacker to the card under attack, on ground where no number, name or word stands. The frames and their
     words are 99_zzzz_s20n_named.js's.
   Everything is read from the question as the rules side sent it: the answers, lacks, gives, deals and whom (page_45r.py). Nothing is reckoned here
   but what is left of his Supply. The buttons take no press themselves: the table under them does (S45T.tap asks S21P.press), so holding a piece still
   opens its words. They are real buttons for the keyboard and for a screen reader. */
(function () {
  "use strict";
  var P = window.S21P = {}, LAYER = null, ARROW = null, NOW = null, SEEN = "", OVER = null, LAST = { uid: null, t: -1e5, x: 0, y: 0, at: 0 }, loop = 0, KEEP = 1200;   // KEEP: so long the buttons stand after his press while the table carries it out
  var SUPPLY = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.500 1.500h9v9h-9zM1.500 1.500l9 9M10.500 1.500l-9 9"/></svg>';
  function game() { return window.S45_IN.G; }
  function asked() { return game().pend; }
  function phone() { return innerHeight < 520; }
  function esc(s) { return window.S45.esc(s); }
  function unitOf(uid) { return window.S45_IN.unit(uid) || {}; }
  function sides() { var v = game().view; return { own: v.you.front.concat(v.you.rear), foe: v.bot.front.concat(v.bot.rear), ownBases: v.you.bases, foeBases: v.bot.bases }; }
  function isOwn(uid) { var s = sides(); return s.own.concat(s.ownBases).some(function (c) { return c.uid === uid; }); }
  function nameOf(uid) { return window.S45.nameOf(uid); }

  // ---------------------------------------------------------------- what stands on each piece
  /* the rules' own words of an answer, and what its button says: the verb, a number before or after it, whether the number counts Supply, and the light */
  var SAYS = [
    [/^Ready /, function (i, p) { var price = supplyOf(i, p); return p.kind === "ready" ? { verb: "READY", price: price } : { verb: "READY", free: isFree(p) }; }, "help"],
    [/^(Remove|Mend) /, function (i, p) { return p.kind === "ready" ? { verb: "REPAIR", price: supplyOf(i, p) } : { verb: "REPAIR", more: String(p.deals[i] || "") }; }, "help"],
    [/^Cover /, function (i, p) { var m = /^\+\d+ [A-Z]+/.exec((p.gives || {}).words || ""); return { verb: "COVER", more: m ? m[0] : "" }; }, "help"],
    [/^Protect /, function (i, p) { return { verb: "PROTECT", more: p.gives && p.gives.n ? String(p.gives.n) : "" }; }, "help"],
    [/^Give ROUT /, function () { return { verb: "GIVE ROUT" }; }, "help"],
    [/^Give /, function (i, p) { var m = /\+\d+ [A-Z]+/.exec(p.prompt); return { verb: m ? m[0] : "GIVE" }; }, "help"],
    [/^Flip /, function () { return { verb: "HIDE" }; }, "help"],
    [/^Push /, function (i, p) { var m = /\+\d+ [A-Z]+/.exec((p.half || {}).words || ""); return { verb: m ? m[0] : "PUSH" }; }, "help"],
    [/ \(\d+ of \d+ Supply\)$/, function (i, p) { var m = /Add (\d+) Supply/.exec(p.prompt); return { verb: "+" + (m ? m[1] : ""), supply: true }; }, "help"],
    [/^Exhaust /, function () { return { verb: "EXHAUST" }; }, "pay"],
    [/^Hit /, function (i, p) { return { verb: "DAMAGE", first: p.deals[i] ? String(p.deals[i]) : "" }; }, "hurt"],
    [/^Reveal /, function () { return { verb: "REVEAL" }; }, "hurt"],
    [/^Drain /, function (i, p) { var m = /Remove (\d+) Supply/.exec(p.prompt); return { verb: "\u2212" + (m ? m[1] : ""), supply: true }; }, "hurt"],
    [/^Move .+ to the Rear Area$/, function () { return { verb: "TO REAR" }; }, "help"],
    [/^Take .+ to your hand$/, function () { return { verb: "TO HAND" }; }, "help"],
    [/^Respond with /, function (i, p) { var u = unitOf(p.meta[i].src), c = p.meta[i].card || u.id; return { verb: gainOf(c, p), cost: window.S45T.answerPrice(c, i) }; }, "help"]
  ];
  /* what a Response of a piece does, by its own printed line, where a word or two can say it: "+2 ATK", "PREVENT 3", "CANCEL". Else RESPOND (the Studio Lead, 1 Jan 2027: a player paid for +2 ATK and learned only
     then what he had bought) */
  function gainOf(id, p) {
    var l = ((window.S45.data.printed[id] || {}).abilities || []).filter(function (a) { return /Response/.test(a.timing || ""); }), t = l.length === 1 ? l[0].text.replace(/^.*Response \u2014 /, "") : "", fight = !!p.whom, m;
    if (!fight && /\b[Cc]ancel an enemy\b/.test(t)) return "CANCEL"; if ((m = /\b[Pp]revent (?:up to )?(\d+)/.exec(t))) return "PREVENT " + m[1]; if ((m = /\b[Dd]eal (\d+) damage\b/.exec(t))) return "DEAL " + m[1] + " DAMAGE"; if ((m = /\bgains? (\+\d+ (?:ATK|DUR|CONC))\b/.exec(t)) || (m = /^[^.]*?(\+\d+ (?:ATK|DUR|CONC))\b/.exec(t))) return (/\bthis unit gains?\b/i.test(t) ? "" : "GIVE ") + m[1]; return "RESPOND";
  }
  P.gain = gainOf;
  function supplyOf(i, p) { var m = /\bfor (\d+) Supply\b/.exec(p.options[i]); return m ? +m[1] : 0; }
  function isFree(p) { return /^Home Ready\b|\(the burst of /.test(p.prompt); }

  /* the questions whose answers stand on the pieces: a card of the table to press, in Ready and Repair, in a choice of a card, or for a Response. Not GUARD:
     its trade stands on each card already (guardRows). Not an Arrange, a Deploy or an attack: those lift the piece */
  P.draws = function (p) { return !!p && (p.kind === "ready" || p.kind === "target" && p.about !== "support" || p.kind === "reaction" && p.about !== "guard" || p.kind === "arrange" && p.about === "too_many"); };

  /* Supply he shares out among his Bases (the Studio Lead, 1 Jan 2027). The rules ask for the whole split at once, one answer for every way: mix, how many go to each Base, in the order of his Bases.
     Here each press lays 1, on the Base he presses; its plate counts up. When one way alone is left, that answer is sent. Undo first takes back the last one he laid */
  var SPLIT = { n: null, by: [] }, COUNT = null;   // by: the Bases he pressed, in turn, as places in the order of his Bases
  function splits(p) { return !!p && p.kind === "target" && (p.meta || []).length > 1 && p.meta.every(function (m) { return !!m && Array.isArray(m.mix); }); }
  function laidOn(p) { if (SPLIT.n !== p.n) SPLIT = { n: p.n, by: [] }; return p.meta[0].mix.map(function (_, b) { return SPLIT.by.filter(function (k) { return k === b; }).length; }); }
  function still(p, l) { return p.meta.map(function (m, i) { return i; }).filter(function (i) { return l.every(function (n, b) { return p.meta[i].mix[b] >= n; }); }); }
  function most(p) { var m = /at most (\d+) to a Base/.exec(p.prompt); return m ? +m[1] : 0; }
  function shares(p) {
    var l = laidOn(p); return game().view.you.bases.map(function (b, k) {
      if (!p.meta.some(function (m) { return m.mix[k] > 0; })) return null; var more = still(p, l.map(function (n, j) { return n + (j === k ? 1 : 0); })).length;
      return { uid: b.uid, light: more ? "help" : "off", acts: [{ lay: k, holds: b.sup + l[k], verb: "+1", supply: true, no: more ? "" : most(p) && l[k] >= most(p) ? "At most " + most(p) + " to a Base." : "No more fits there." }] };
    }).filter(Boolean);
  }
  function counted() {
    var p = asked(), l = splits(p) ? laidOn(p) : null, t = !l ? "" : game().view.you.bases.map(function (b, k) {   // the number itself, in the light of the buttons: a longer one ("13\u219214") makes the plate wider, and the button then lies over it
      var s = '#s19qBases .qB.own[data-s19base="' + b.uid + '"] .v', e = l[k] && document.querySelector(s), n = "html.s45g " + s + ">span:nth-child(2)"; return !e ? "" : n + "{font-size:0!important;color:#7fe9ff!important}" + n + '::after{content:"' + (b.sup + l[k]) + '";font-size:' + getComputedStyle(e).fontSize + "}"; }).join("");
    if (!COUNT) { if (!t) return; COUNT = document.createElement("style"); document.head.appendChild(COUNT); } if (COUNT.textContent !== t) COUNT.textContent = t;
  }
  /* one more on that Base: the answer, once one way alone is left */
  function lay(a) { if (a.no) return { no: a.no }; var p = asked(), w; if (window.S20VB) S20VB.unpay(); window.S45T.says(""); laidOn(p); SPLIT.by.push(a.lay); w = still(p, laidOn(p)); if (w.length === 1) return { i: w[0] }; again(); return {}; }
  function again() { window.S45_IN.render(); window.S45T.draw(); }
  /* what Undo takes back at this question before anything else: its words, or nothing (99_zzzz_s19r_game.js, undoButton) */
  P.back = function () { var p = asked(); return splits(p) && SPLIT.n === p.n && SPLIT.by.length ? "Undo: take 1 Supply back from " + nameOf(game().view.you.bases[SPLIT.by[SPLIT.by.length - 1]].uid) : ""; };
  addEventListener("click", function (e) { if (!(e.target.closest && e.target.closest("#pUndo")) || !window.S45_IN.live() || !P.back()) return; e.preventDefault(); e.stopImmediatePropagation(); SPLIT.by.pop(); window.S45T.says(""); again(); }, true);

  /* [{ uid, light, acts: [{ i, verb, ..., no }] }] : no is the reason of a button that is dimmed */
  function pieces(p) {
    if (splits(p)) return shares(p); var by = {}, order = [];
    function at(uid, light) { if (!by[uid]) { by[uid] = { uid: uid, light: light, acts: [] }; order.push(by[uid]); } return by[uid]; }
    p.options.forEach(function (words, i) {
      var uid = p.meta[i] && p.meta[i].src, says = uid && SAYS.filter(function (s) { return s[0].test(words); })[0], light, act;
      if (!says) return;
      light = says[2]; if (light === "pay" && !isOwn(uid)) light = "hurt";   // "Exhaust" on a card of the enemy's harms it
      act = says[1](i, p); act.i = i; at(uid, light).acts.push(act);
    });
    (p.lacks || []).forEach(function (q) {
      var verb = q.use === "repair" ? "REPAIR" : "READY";
      at(q.src, "off").acts.push({ verb: verb, price: q.supply, no: verb + " needs " + q.supply + " Supply. You have " + game().view.you.sup + "." });
    });
    order.forEach(function (q) { q.acts.sort(function (a, b) { return (a.verb === "REPAIR") - (b.verb === "REPAIR"); }); if (q.light === "off" && q.acts.some(function (a) { return !a.no; })) q.light = "help"; });
    return order;
  }

  // ---------------------------------------------------------------- how a button's words lie on a piece
  /* letters: 14 px and more on a phone, larger on a PC and with the text setting where the painting has the room */
  var pen = document.createElement("canvas").getContext("2d");
  function widthOf(text, size) { pen.font = "700 " + size + "px Rajdhani, sans-serif"; return pen.measureText(text).width; }
  function priceWidth(a, size) { return a.price ? widthOf(String(a.price), size) + size * .9 : a.free ? widthOf("FREE", size) : a.supply ? size * .78 : a.more ? widthOf(a.more, size) : 0; }
  function leftWidth(a, size) { return a.left == null ? 0 : widthOf("\u203A" + a.left, size) + size * .2; }
  function inOneRow(a, size) { var w = priceWidth(a, size); return widthOf((a.first ? a.first + " " : "") + a.verb, size) + (w ? w + size * (a.supply ? .1 : .22) : 0); }
  function costRow(a) { return a.cost ? a.cost.replace(/[\s\u2022]+$/, "") : ""; }   // the price of a Response as its own row; its line on the card ends in a dot
  /* the painting a piece has for its buttons. A face-down card of the enemy's has no name and no number: its lower half */
  function room(k) {
    var r = k.r, a = k.art || r, l; if (k.down && !r.base) return { l: r.l + 1, t: r.t + r.h * .36, w: r.w - 2, h: r.h * .62 };
    l = Math.max(a.l, r.l + 1); return { l: l, t: a.t, w: Math.min(a.l + a.w, r.l + r.w - 1) - l, h: a.h };
  }

  /* what is left after it stands on every button or on none: where the narrowest piece has the room for it beside the price. The line says it always */
  var SMALLER = .93;
  function roomForLeft(acts, size, w) { return acts.every(function (x) { return x.left == null || (inOneRow(x, size) + leftWidth(x, size)) * .95 + 12 <= w; }); }
  function leftOnAll(list) {
    var have = game().view.you.sup, least = Math.max(15, 17 * (window.S19Q.sizes().u || 1)) * SMALLER, ok = !phone(); list.forEach(function (q) { q.acts.forEach(function (x) { x.left = ok && x.price && !x.no ? have - x.price : null; }); });
    if (ok && !list.every(function (q) { return !q.k || roomForLeft(q.acts, least, room(q.k).w); })) list.forEach(function (q) { q.acts.forEach(function (x) { x.left = null; }); });
  }

  /* where the buttons of a piece stand, all in the screen's own measure. Each: box, the part of the piece that takes its press; plate, the dark plate with the
     verb; over, the row that stands on the painting above it (a price that has no room beside its verb) */
  function laid(q, k) {
    var a = room(k), n = q.acts.length, u = window.S19Q.sizes().u || 1, set = parseFloat(getComputedStyle(LAYER).fontSize) / 16 || 1;
    var least = phone() ? 14 : Math.max(15, 17 * u), size = Math.min(least * set, phone() ? a.h * .5 : a.h * .24), row, pad = phone() ? 2 : 5, split;
    size = Math.max(least, size);
    if (phone() && k.r.base) return onABase(q, k, least); if (phone() && n === 2) return twoOnAPhone(q, k, a, size);
    while (size > least && q.acts.some(function (x) { return inOneRow(x, size) + 2 * pad + 2 > a.w; })) size -= .5;
    if (!q.acts.every(function (x) { return x.left == null; })) while (size > least * SMALLER && !roomForLeft(q.acts, size, a.w)) size -= .25;
    var narrow = phone() ? .84 : .9;
    row = Math.round(size * (phone() ? 1.15 : 1.42));
    return { size: size, acts: q.acts.map(function (x, i) {
      var rows = [costRow(x)].filter(Boolean), two = !rows.length && inOneRow(x, size) * narrow + 4 > a.w, above = n - 1 - i, bottom = a.t + a.h - above * (row + 2);
      var h = row, plate = { l: a.l, t: bottom - h, w: a.w, h: h }, meet = a.t + a.h - row - 1, box = n === 1 ? k.r : i ? { l: k.r.l, t: meet, w: k.r.w, h: k.r.t + k.r.h - meet } : { l: k.r.l, t: k.r.t, w: k.r.w, h: meet - k.r.t };
      if (!two && !rows.length) return { act: x, box: box, plate: plate };
      return { act: x, box: box, plate: plate, over: { l: clear(k, a, widthOf(rows[0] || plain(x), size), plate.t - size, size), t: plate.t - Math.round(size * (phone() && aimed(q.uid) ? .93 : 1.04)), words: rows[0] || null, size: size } };
    }) };
  }
  /* under attack itself: the word TARGET stands over its price (99_zzzz_s20n_named.js asks over) */
  function aimed(uid) { var f = P.fight(asked()); return !!f && f.dst === uid; }
  P.over = function (uid) { return !!NOW && NOW.list.some(function (q) { return q.uid === uid && !q.k.r.base && q.laid && q.laid.acts.some(function (a) { return a.over; }); }); };
  /* a Base on a phone has its picture beside its numbers, as wide as one word: the button stands on the picture, a second word under the first. The
     half-wide Base that a fourth one makes has no picture: there it stands on the row of its Lift, between its name and its numbers */
  function onABase(q, k, size) {
    var r = k.r, no = k.no[0] || r, left = no.l - r.l > r.l + r.w - no.l - no.w, l = left ? r.l + 1 : no.l + no.w + 1, w = (left ? no.l - r.l : r.l + r.w - no.l - no.w) - 2, bare = w < 30; if (bare) { l = r.l + 2; w = r.w - 4; }
    return { size: size, acts: q.acts.slice(0, 1).map(function (x) {   // the rules ready and repair units alone: a Base has one answer
      /* a Response of a Base: what it does, and under it what it costs; of a long price the Supply alone */
      var pay = bare ? "" : costRow(x), under = pay && (widthOf(pay.replace(/ SUPPLY/g, "\u25a0"), size) * .84 + 2 <= w ? pay : (/\d+ SUPPLY/.exec(pay) || [pay])[0]), stack = !bare && (!!under || inOneRow(x, size) * .84 + 4 > w), h = stack ? 31 : bare ? 15 : 17, t = bare ? r.t + r.h * .35 - 1.5 : r.t + r.h - 2 - h;
      return { act: x, stack: stack, under: under, plate: { l: l, t: t, w: w, h: h }, box: r };
    }) };
  }
  function plain(a) { return a.price ? a.price + " \u25a0" : a.free ? "FREE" : a.more || ""; }
  /* the left end of a row over the painting: right of the signs in its corner, if it has the room there */
  function clear(k, a, w, t, size) {
    var x = a.l + 2; (k.soft || []).forEach(function (s) { if (s.is !== "tucked" && s.t < t + size && s.t + s.h > t + 2) x = Math.max(x, s.l + s.w + 1); });
    return x + w <= a.l + a.w ? x : Math.max(a.l, a.l + a.w - w - 1);
  }
  /* READY left, REPAIR right. Both verbs in one row over the name; the prices stand on the painting above them, right of its Exhausted light */
  function twoOnAPhone(q, k, a, size) {
    var fits = function (z) { return widthOf(q.acts[0].verb, z) + widthOf(q.acts[1].verb, z) + 9; }; while (size > 14 && fits(size) > a.w) size -= .5;
    var w0 = widthOf(q.acts[0].verb, size), w1 = widthOf(q.acts[1].verb, size), x = a.l + Math.round((a.w - 1) * (w0 + 3) / (w0 + w1 + 6)), row = Math.round(size * 1.15), t = a.t + a.h - row, press = Math.max(44, x - k.r.l);
    var z = function (i) { return widthOf(String(q.acts[i].price), size) + size * .7 + 1; }, p0 = clear(k, a, z(0), t - size, size), end = (k.soft || []).filter(function (s) { return s.is === "tucked"; }).map(function (s) { return s.l; })[0] || a.l + a.w;
    var p1 = Math.max(p0 + z(0) + 2, Math.min(x + 1 + (a.l + a.w - x - 1 - z(1)) / 2, end - z(1) - 1));
    return { size: size, two: true, acts: q.acts.map(function (act, i) {
      var plate = i ? { l: x + 1, t: t, w: a.l + a.w - x - 1, h: row } : { l: a.l, t: t, w: x - a.l, h: row }, half = { act: act, plate: plate, box: i ? { l: k.r.l + press, t: k.r.t, w: k.r.w - press, h: k.r.h } : { l: k.r.l, t: k.r.t, w: press, h: k.r.h } };
      half.over = { l: i ? p1 : p0, t: t - Math.round(size * 1.04), words: null, size: size }; return half;
    }) };
  }

  // ---------------------------------------------------------------- the buttons, drawn
  function css(b, from) { return "left:" + (b.l - from.l).toFixed(1) + "px;top:" + (b.t - from.t).toFixed(1) + "px;" + (b.w == null ? "" : "width:" + b.w.toFixed(1) + "px;") + (b.h == null ? "" : "height:" + b.h.toFixed(1) + "px;"); }
  function priceHtml(a) { return a.price ? "<i>" + a.price + SUPPLY + "</i>" : a.free ? "<i>FREE</i>" : a.more ? "<i>" + esc(a.more) + "</i>" : ""; }
  function costWidth(words, size) { return widthOf(words.replace(/(\d+) SUPPLY/g, "$1"), size) + (words.match(/\d+ SUPPLY/g) || []).length * size * .86 + 4; }
  function costHtml(words) { return "<i>" + esc(words).replace(/(\d+) SUPPLY/g, "$1" + SUPPLY) + "</i>"; }
  /* what a screen reader is told of a button: the whole sentence */
  function spoken(q, a) {
    var what = (a.first ? a.first + " " : "") + a.verb + (a.supply ? " Supply" : "") + (a.more ? ", " + a.more : "") + " \u2022 " + nameOf(q.uid) + place(q.uid), left = a.lay != null ? ", it holds " + a.holds : a.price ? ", " + a.price + " Supply, leaves " + (game().view.you.sup - a.price) : a.free ? ", free" : a.cost ? ", " + costRow(a) : "";
    return a.no ? what + ". " + a.no : what + left;
  }
  function place(uid) { var w = window.S20P && window.S20P.on() && window.S20P.where(uid); return w ? " (" + w + ")" : ""; }
  function around(a, b) { var l = Math.min(a.l, b.l), t = Math.min(a.t, b.t); return { l: l, t: t, w: Math.max(a.l + a.w, b.l + b.w) - l, h: Math.max(a.t + a.h, b.t + b.h) - t }; }
  function squeeze(need, w, least) { return need > w ? Math.max(least || .84, w / need) : 1; }
  function html(list) {
    return list.map(function (q) {
      var k = q.k, L = q.laid, r = k.r;
      return '<div class="pc ' + q.light + (r.base ? " base" : "") + (isOwn(q.uid) ? " own" : " foe") + (L.two ? " two" : "") + '" data-uid="' + esc(q.uid) + '" style="left:' + r.l.toFixed(1) + "px;top:" + r.t.toFixed(1) + "px;width:" + r.w.toFixed(1) + "px;height:" + r.h.toFixed(1) + "px;--z:" + L.size.toFixed(1) + 'px">' + L.acts.map(function (b) {
        var a = b.act, inside = !b.over, whole = around(b.box, b.plate),   // a browser clips what sticks out of a button: its own box holds its plate
           words = (a.first ? "<b>" + a.first + "</b>" : "") + "<b>" + esc(a.verb) + (a.supply ? SUPPLY : "") + "</b>" + (b.under ? costHtml(b.under) : inside ? priceHtml(a) : "") + (a.left != null ? "<em>\u203A" + a.left + "</em>" : ""), s = squeeze(inside && !b.stack ? inOneRow(a, L.size) + leftWidth(a, L.size) : widthOf(a.verb, L.size), b.plate.w - (phone() ? 5 : 8), b.under ? .74 : 0);
        return '<button type="button" class="b' + (a.no ? " off" : "") + (b.stack ? " stack" : "") + '" data-s21p="' + esc(q.uid) + "|" + a.verb + '"' + (a.no ? ' aria-disabled="true"' : "") + ' aria-label="' + esc(spoken(q, a)) + '" style="' + css(whole, r) + '">' +
          '<span class="p" style="' + css(b.plate, whole) + '"><u' + (s < .999 ? ' style="transform:scaleX(' + s.toFixed(3) + ')"' : "") + ">" + words + "</u></span>" + (b.over ? '<span class="v" style="' + css({ l: b.over.l, t: b.over.t }, whole) + (b.over.words ? ";transform:scaleX(" + Math.max(.7, Math.min(1, (b.plate.l + b.plate.w - b.over.l) / costWidth(b.over.words, b.over.size))).toFixed(3) + ")" : "") + '">' + (b.over.words ? costHtml(b.over.words) : priceHtml(a)) + "</span>" : "") + "</button>";
      }).join("") + "</div>";
    }).join("");
  }
  /* the buttons and the arrow lie at the height of the Bases' layer, so they have to stand after it in the page */
  function after(e) { var b = document.getElementById("s19qBases"); if (b && e.compareDocumentPosition(b) & 4) document.body.appendChild(e); return e; }
  function layer() {
    if (LAYER) return after(LAYER);
    LAYER = document.createElement("div"); LAYER.id = "s21p"; LAYER.setAttribute("role", "group"); LAYER.setAttribute("aria-label", "On the table"); document.body.appendChild(LAYER);
    /* only the keyboard (or a screen reader) presses a button itself: a finger's and a pointer's press goes through to the table */
    LAYER.addEventListener("click", function (e) { var b = e.target.closest("[data-s21p]"), a = b && actOf(b); if (!a || !window.S45_IN.live()) return; e.stopPropagation(); if (a.no) return window.S45T.says(a.no); if (a.lay != null) { var r = lay(a); return r.i == null ? undefined : window.S21P.send(r.i, asked().n); } done(a, b.dataset.s21p); window.S21P.send(a.i, asked().n); });
    ["focusin", "focusout"].forEach(function (t) { LAYER.addEventListener(t, function (e) { var b = e.target.closest("[data-s21p]"); leaves(t === "focusin" && b ? actOf(b) : null); }); });
    return LAYER;
  }
  function actOf(b) { var k = b.dataset.s21p.split("|"), q = NOW && NOW.list.filter(function (x) { return x.uid === k[0]; })[0]; return q ? q.acts.filter(function (a) { return a.verb === k[1]; })[0] : null; }

  /* called by S45T.draw with the question that stands, or null, and whether he holds a card. What is on the pieces stays while his answer is carried
     out, so nothing blinks */
  P.draw = function (p, holds) {
    arrow(p); document.documentElement.classList.toggle("s21pTags", !!p && (!!P.fight(p) || p.kind === "reaction" || p.kind === "target")); if (!P.draws(p) || holds || !window.S45N || !window.S20P) { if (NOW && (p || Date.now() - LAST.at > KEEP)) wipe(); return; }
    layer(); NOW = { n: p.n, p: p, list: pieces(p).filter(function (q) { q.k = window.S45T.kept(q.uid); return q.k; }) }; leftOnAll(NOW.list); NOW.list.forEach(function (q) { q.laid = laid(q, q.k); });
    counted(); put(); turn();
  };
  function wipe() { NOW = null; counted(); if (LAYER && LAYER.innerHTML) { LAYER.innerHTML = ""; SEEN = ""; } leaves(null); document.documentElement.classList.remove("s21pOn"); }
  function put() {
    var h = html(NOW.list), held, e; document.documentElement.classList.toggle("s21pOn", !!NOW.list.length); if (h === SEEN) return;
    held = document.activeElement && LAYER.contains(document.activeElement) ? document.activeElement.dataset.s21p : null; SEEN = h; LAYER.innerHTML = h;
    if (held) { e = LAYER.querySelector('[data-s21p="' + held + '"]') || LAYER.querySelector('[data-s21p^="' + held.split("|")[0] + '|"]') || LAYER.querySelector("[data-s21p]"); if (e) e.focus({ preventScroll: true }); }
    OVER = null; requestAnimationFrame(hover); hover();   // his counts are written anew with each question, just after this
  }
  /* the pieces may still glide, and the window may change: their places are read again each frame that something stands */
  function turn() {
    if (loop) return;
    loop = requestAnimationFrame(function () {
      loop = 0; if (!NOW && !FIGHT) return;
      if (!window.S45_IN.live()) { noArrow(); if (NOW && Date.now() - LAST.at > KEEP) wipe(); return turn(); }
      if (NOW) { var moved = NOW.list.some(function (q) { var r = window.S45N.box(q.uid); return r && (Math.abs(r.l - q.k.r.l) > .4 || Math.abs(r.t - q.k.r.t) > .4 || Math.abs(r.w - q.k.r.w) > .4); }); if (moved && asked() && asked().n === NOW.n) P.draw(asked()); }
      if (FIGHT) follow(); turn();
    });
  }

  // ---------------------------------------------------------------- a press
  /* the button of this piece under that place; null: the piece has none. Called by S45T.tap with the press that the table took */
  P.press = function (uid, x, y, t) {
    var q = NOW && asked() && NOW.n === asked().n && NOW.list.filter(function (k) { return k.uid === uid; })[0], b; if (!q) return null;
    if (q.acts[0].lay != null) return lay(q.acts[0]);   // two presses on one Base lay two
    if (uid === LAST.uid && t - LAST.t < 700 && Math.hypot(x - LAST.x, y - LAST.y) < 44) return {};   // the second half of a double press pays for nothing
    b = q.laid.acts.filter(function (a) { var r = a.box; return x >= r.l && x < r.l + r.w && y >= r.t && y < r.t + r.h; })[0] || q.laid.acts[0];
    if (b.act.no) return { no: b.act.no }; done(b.act, uid + "|" + b.act.verb); LAST.t = t; LAST.x = x; LAST.y = y; return { i: b.act.i };
  };
  /* his press is seen at once: that button goes down. The piece, the line and every price follow with the next question */
  function done(a, key) { LAST.uid = key.split("|")[0]; LAST.at = /^TO /.test(a.verb) ? 0 : Date.now(); LAST.t = -1e5; /* a piece that goes away takes its button with it */ var e = LAYER && LAYER.querySelector('[data-s21p="' + key + '"]'); if (e) e.classList.add("down"); }

  /* a pointer over a button, or the keyboard on it: it stands out, and his counts show what it leaves */
  var AT = null;
  addEventListener("pointermove", function (e) { AT = e.pointerType !== "touch" && e.target.closest && e.target.closest("canvas,#s19qBases,#s19bField") ? { x: e.clientX, y: e.clientY } : null; hover(); bend(); }, true);   // not through a sheet that lies over the table
  function hover() {
    var b = null; if (!LAYER) return;
    if (AT && NOW) NOW.list.forEach(function (q) { q.laid.acts.forEach(function (a) { var r = a.box; if (AT.x >= r.l && AT.x < r.l + r.w && AT.y >= r.t && AT.y < r.t + r.h) b = { q: q, a: a.act }; }); });
    var key = b ? b.q.uid + "|" + b.a.verb : null; Array.prototype.forEach.call(LAYER.querySelectorAll(".b"), function (e) { e.classList.toggle("over", e.dataset.s21p === key); });
    if (key !== OVER || b && !document.querySelector("#you .c.sup.s21to")) { OVER = key; if (b || !(document.activeElement && LAYER.contains(document.activeElement))) leaves(b && b.a); }
  }
  function leaves(a) {
    var c = document.querySelector("#you .c.sup"), n = c && c.querySelector("b"); if (!n) return;
    if (a && a.price && !a.no) { n.dataset.s21 = String(game().view.you.sup - a.price); c.classList.add("s21to"); } else c.classList.remove("s21to");
  }

  // ---------------------------------------------------------------- the line over the table
  /* fits: for a phone, how wide one row may be and how wide words are; the first wording that fits is said. On a PC the first */
  function first(all, fits) { all = all.filter(Boolean); return !fits ? all[0] : all.filter(function (t) { return fits.wide(t, "600 14px Barlow, system-ui, sans-serif") <= fits.room; })[0] || all[all.length - 1]; }
  /* the prices of one verb among the answers, and what each leaves: "READY leaves 24", "READY leaves 24 or 23" */
  function leavesWords(p, verb) {
    var have = game().view.you.sup, seen = []; pieces(p).forEach(function (q) { q.acts.forEach(function (a) { if (a.verb === verb && !a.no && seen.indexOf(have - a.price) < 0) seen.push(have - a.price); }); });
    return seen.length ? verb + " leaves " + seen.sort(function (a, b) { return b - a; }).join(" or ") : "";
  }
  P.line = function (p, fits) {
    var m, have = game().view.you.sup, all, says;
    if (p.kind === "ready" && p.ends) return (p.lacks.length ? "You have " + have + " Supply, too little for more." : "Nothing is left to ready or repair.") + " Press DONE.";
    if (p.kind === "ready" && /^Ready or repair a card\?/.test(p.prompt)) { all = [leavesWords(p, "READY"), leavesWords(p, "REPAIR")].filter(Boolean); return !all.length ? have + " Supply. " : first([have + " Supply. " + all.join("; ").replace("REPAIR leaves", "REPAIR removes 1 damage and leaves") + ".", have + " Supply. " + all.join(", ") + "."], fits); }
    if (p.kind === "reaction" && fits && /^The enemy uses /.test(p.prompt)) return usesLine(p.prompt, fits);
    if (p.kind !== "target") return "";
    if (splits(p)) { laidOn(p); var sum = p.meta[0].mix.reduce(function (n, k) { return n + k; }, 0), rest = sum - SPLIT.by.length, top = most(p) ? ", at most " + most(p) + " to a Base" : "", tap = " Tap a Base for each one."; return first(!SPLIT.by.length ? ["Add " + sum + " Supply" + top + "." + tap] : [rest + " of " + sum + " Supply left to add" + top + "." + tap, rest + " of " + sum + " Supply left to add." + tap], fits); }
    if ((m = /^(.+): exhaust which Base\?$/.exec(p.prompt))) { var half = window.S21C && S21C.chosen ? S21C.chosen(p, false) : "", e = half ? half + "exhaust" : "Exhaust"; return first([e + " a Base to pay for " + m[1] + ".", e + " a Base to pay for it."], fits); }   // the effect he chose stays named while he pays for it
    if (p.gives) {
      says = window.S45.answers(p).trim(); all = p.gives.words;   // who is attacked or aimed at, in the words the page has for it, with its slot
      return first([p.prompt + " " + all + " " + says, p.prompt + " " + all + " " + says.replace(/ \([^)]*\)/g, ""), p.prompt + " " + all], fits);
    }
    return "";
  };
  /* an enemy card that he may answer, in a phone's one row. What does not fit goes, first what the table shows already: the cards it names wear TARGET. What the
     card does stays longest */
  function usesLine(t, fits) {
    var s = [], m, plain, line = function (l) { return l.join(" "); }; t.split(". ").forEach(function (q, i, a) { q += i < a.length - 1 ? "." : ""; if (s.length && /\bU\.S\.$/.test(s[s.length - 1])) s[s.length - 1] += " " + q; else s.push(q); });
    plain = s.filter(function (q) { return !/^It names /.test(q); }); m = /^The enemy uses (.+?) \((.+)\)\.$/.exec(s[0]);
    return first([t, line(plain)].concat(m ? ["Enemy " + m[1] + ": " + m[2] + ". Respond?", "Enemy: " + m[2] + ". Respond?"] : [s[0] + " Respond?"]), fits);
  }
  /* the GUARD question: what happens without one, and that a lit card is pressed. a and b: the attacker's and the target's names; no(k): the sentence without a
     guard, ever shorter with k */
  P.guardLine = function (a, b, no, fits) { var do_ = "Press a lit card to GUARD, which exhausts it. ", brief = "Press a lit card to GUARD. "; return first([a + " attacks " + b + ". " + do_ + no(0), do_ + no(0), do_ + no(1), brief + no(0), do_ + no(2), brief + no(1), brief + no(2)], fits); };

  /* of two cards of one name that stand on his side, which: "SAPPERS (Frontline, slot 2)" */
  P.which = function (uid) { var s = sides(), l = s.own.concat(s.ownBases).some(function (c) { return c.uid === uid; }) ? s.own : s.foe, n = nameOf(uid); return l.filter(function (c) { return nameOf(c.uid) === n; }).length > 1 ? place(uid) : ""; };

  // ---------------------------------------------------------------- who attacks whom: the arrow
  var FIGHT = null, BENT = null;
  /* the enemy's attack that this question stands in, by the question's own facts: GUARD, a Response and all that it asks (which half, what he discards for it,
     Cover, Protect). Once the blows have fallen the question tells no more what they would do (hits), and there is none */
  P.fight = function (p) { var w = p && p.whom; return w && !w.mine && (p.kind === "reaction" || w.hits) ? { src: w.src, dst: w.dst } : null; };
  function noArrow() { if (ARROW && FIGHT) ARROW.innerHTML = ""; FIGHT = null; BENT = null; document.documentElement.classList.remove("s21pFight"); }
  function arrow(p) {
    var f = P.fight(p); if (!f) return noArrow();
    if (!FIGHT || FIGHT.n !== p.n) { FIGHT = { n: p.n, src: f.src, dst: f.dst, key: "" }; BENT = null; } bend(); follow(); turn();
  }
  /* on a PC, the pointer on a card that can GUARD: the arrow goes to that card, and back when it leaves */
  function bend() {
    if (!FIGHT || phone()) return; var p = asked(), M = p && p.about === "guard" ? window.S45_IN.maps().src : {}, over = Object.keys(M).filter(function (u) { var r = isOwn(u) && window.S45N.box(u); return r && AT && AT.x >= r.l && AT.x <= r.l + r.w && AT.y >= r.t && AT.y <= r.t + r.h; })[0] || null;
    if (over !== BENT) { BENT = over; follow(); }
  }
  function follow() {
    var a = FIGHT && window.S45N.box(FIGHT.src), b = FIGHT && window.S45N.box(BENT || FIGHT.dst), key; if (!a || !b) { if (ARROW) ARROW.innerHTML = ""; if (FIGHT) FIGHT.key = ""; return; }
    key = [a.l, a.t, a.w, b.l, b.t, b.w, innerWidth, innerHeight].map(Math.round).join(); if (key === FIGHT.key) return; FIGHT.key = key;
    if (!ARROW) { ARROW = document.createElement("div"); ARROW.id = "s21pArrow"; ARROW.setAttribute("aria-hidden", "true"); document.body.appendChild(ARROW); } after(ARROW);
    var d = way(a, b, [FIGHT.src, BENT || FIGHT.dst]); document.documentElement.classList.toggle("s21pFight", !!d); ARROW.innerHTML = d ? '<svg width="' + innerWidth + '" height="' + innerHeight + '"><path class="k" d="' + d.line + '"/><path class="k" d="' + d.head + '"/><path class="l" d="' + d.line + '"/><path class="h" d="' + d.head + '"/></svg>' : "";
  }
  P.arrowAt = function () { return ARROW && ARROW.innerHTML ? { from: FIGHT.src, to: BENT || FIGHT.dst, points: WAY } : null; };   // for the proofs

  /* the way: the cheapest walk over a grid of small squares from the edge of one piece to the edge of the other. Shut: every number, name and word. Dear: the
     paintings of other pieces. Cheap: the ground between. Then straightened where nothing shut lies between two of its points */
  var WAY = [];
  function way(a, b, ends) {
    var g = phone() ? 2 : 4, W = Math.ceil(innerWidth / g), H = Math.ceil(innerHeight / g), cost = new Float32Array(W * H).fill(1), plan = window.S19Q.plan() || { units: [], bases: [] }, half = phone() ? 3 : 5, out = phone() ? 2 : 4, x, y, i;
    function mark(r, c, m) { for (var v = Math.max(0, Math.floor((r.t - m) / g)); v <= Math.min(H - 1, Math.floor((r.t + r.h + m) / g)); v++) for (var u = Math.max(0, Math.floor((r.l - m) / g)); u <= Math.min(W - 1, Math.floor((r.l + r.w + m) / g)); u++) cost[v * W + u] = Math.max(cost[v * W + u], c); }
    plan.units.map(function (q) { return q.un.uid; }).concat(plan.bases.map(function (q) { return q.b.uid; })).forEach(function (u) { var k = window.S45T.kept(u); if (!k) return; mark(k.r, ends.indexOf(u) >= 0 ? 1e6 : 30, 0); if (!k.down) k.no.forEach(function (r) { mark(r, 1e6, 0); }); });
    var zones = window.S45VF.words("#s19bField .z span"), zone = function (r) { return zones.some(function (z) { return Math.abs(z.l - r.l) < 1 && Math.abs(z.t - r.t) < 1; }); };   // the letters of the Zone track: a straight line may cross them
    window.S45VF.words().forEach(function (r) { if (zone(r)) mark(r, 12, 0); else mark(r, 1e6, half); });
    Array.prototype.forEach.call(document.querySelectorAll("#s20nRings i,#s21p .p,#s21p .v,#s20tSigns b"), function (e) { var r = e.getBoundingClientRect(); if (r.width) mark({ l: r.left, t: r.top, w: r.width, h: r.height }, 1e6, 1); });
    window.S45VF.marks(plan).forEach(function (r) { mark(r, 8, 0); });
    /* the squares along a piece's edge where the line may begin or end: dearer the farther from the middle of that edge */
    function edge(r) {
      var l = {}, add = function (px, py, off) { var u = Math.floor(px / g), v = Math.floor(py / g), n = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || cost[n] >= 1e6) return; if (l[n] == null || l[n] > off) l[n] = off; };
      for (var s = .03; s <= .97; s += .02) { var off = Math.abs(s - .5) * 30; add(r.l + r.w * s, r.t - out, off); add(r.l + r.w * s, r.t + r.h + out, off); add(r.l - out, r.t + r.h * s, off + 6); add(r.l + r.w + out, r.t + r.h * s, off + 6); } return l;
    }
    function far(u, v) { var px = (u + .5) * g, py = (v + .5) * g; return Math.hypot(Math.max(b.l - px, 0, px - b.l - b.w), Math.max(b.t - py, 0, py - b.t - b.h)) / g - slack; }   // never more than the way still costs
    var from = edge(a), to = edge(b), dist, back, heap, best = -1, bestAt, slack = 2, Z = phone() ? 10 : 17, side = phone() ? 4 : 7;
    function at_(px, py) { var u = Math.floor(px / g), v = Math.floor(py / g); return u < 0 || v < 0 || u >= W || v >= H ? 1e6 : cost[v * W + u]; }
    /* where the head can be seen: the ground straight before a point of the card's edge is free of pieces, words, markers and the track's letters. The way goes to
       the far end of that ground and from there straight to the edge. A head once vanished in the gap between two cards (the Studio Lead, 1 Jan 2027) */
    function ground(r) {
      var l = {}, add = function (px, py, ox, oy, off) { for (var i = 1; i <= Z; i += g / 2) for (var j = -side; j <= side; j += g / 2) if (at_(px + ox * i + oy * j, py + oy * i + ox * j) >= 8) return; var n = Math.floor((py + oy * Z) / g) * W + Math.floor((px + ox * Z) / g); if (!l[n] || l[n].off > off) l[n] = { off: off, x: px, y: py }; };
      for (var s = .05; s <= .95; s += .02) { var off = Math.abs(s - .5) * 30; add(r.l + r.w * s, r.t - out, 0, -1, off); add(r.l + r.w * s, r.t + r.h + out, 0, 1, off); add(r.l - out, r.t + r.h * s, -1, 0, off + 6); add(r.l + r.w + out, r.t + r.h * s, 1, 0, off + 6); } return l;
    }
    /* the head of a straight line from p to q: on no other piece and no word, and for the most part outside the frame of the card it points at */
    function shows(p, q) {
      var z = phone() ? 9 : 15, l = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / l, uy = (q.y - p.y) / l, m = phone() ? 4 : 5, c = [[z, 0], [z, .55 * z], [z, -.55 * z], [z / 2, 0]].map(function (k) { return [q.x - ux * k[0] - uy * k[1], q.y - uy * k[0] + ux * k[1]]; });
      return c.every(function (k) { return at_(k[0], k[1]) < 30; }) && c.filter(function (k) { return k[0] > b.l - m && k[0] < b.l + b.w + m && k[1] > b.t - m && k[1] < b.t + b.h + m; }).length < 2;
    }
    /* a straight line first: over the ground, and only where no other will do over the Zone track's letters and the markers; over no other piece and no word. The walk is for where one of these lies between */
    function straight(seen) { var one = null; Object.keys(from).forEach(function (n) {
      var p = { x: (n % W + .5) * g, y: (Math.floor(n / W) + .5) * g }; Object.keys(to).forEach(function (m) {
        var q = { x: (m % W + .5) * g, y: (Math.floor(m / W) + .5) * g }, c = Math.hypot(p.x - q.x, p.y - q.y) / g + (from[n] + to[m]) * 1.5; if (one && c >= one.c) return;
        if (!open(p, q, 8)) { c += 32; if (one && c >= one.c || !open(p, q, 12)) return; } if (seen && !shows(p, q)) return; one = { c: c, l: [p, q] };
      });
    }); return one && one.l; }
    var one = straight(true), never = function () { return false; }; if (one) return drawn(one, never);
    function push(n, d) { heap.push([d, n]); for (var c = heap.length - 1; c > 0;) { var q = (c - 1) >> 1; if (heap[q][0] <= heap[c][0]) break; var z = heap[q]; heap[q] = heap[c]; heap[c] = z; c = q; } }
    function pop() { var top = heap[0], end = heap.pop(); if (heap.length) { heap[0] = end; for (var c = 0; ;) { var l = 2 * c + 1, s = c; if (l < heap.length && heap[l][0] < heap[s][0]) s = l; if (l + 1 < heap.length && heap[l + 1][0] < heap[s][0]) s = l + 1; if (s === c) break; var z = heap[s]; heap[s] = heap[c]; heap[c] = z; c = s; } } return top; }
    function walk(to) {
    dist = new Float32Array(W * H).fill(1e9); back = new Int32Array(W * H).fill(-1); heap = []; best = -1; bestAt = 1e9; Object.keys(from).forEach(function (n) { dist[n] = from[n]; push(+n, from[n] + far(n % W, Math.floor(n / W))); });
    while (heap.length) {
      var q = pop(), n = q[1], d0 = dist[n]; x = n % W; y = (n - x) / W; if (q[0] > d0 + far(x, y) + 1e-3) continue; if (q[0] >= bestAt) break; if (to[n] != null && d0 + to[n] < bestAt) { bestAt = d0 + to[n]; best = n; }
       for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { if (!dx && !dy || x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= H) continue; i = (y + dy) * W + x + dx; if (cost[i] >= 1e6) continue; var d = d0 + cost[i] * (dx && dy ? 1.414 : 1); if (d < dist[i] - 1e-4) { dist[i] = d; back[i] = n; push(i, d + far(x + dx, y + dy)); } }
    }
    }
    var free = ground(b), offs = {}, end = null; Object.keys(free).forEach(function (n) { offs[n] = free[n].off; }); slack = 2 + Math.ceil(Z / g); walk(offs);
    if (best >= 0) end = free[best]; else { one = straight(false); if (one) return drawn(one, never); slack = 2; walk(to); }   // no such ground: any way there is
    if (best < 0) { WAY = []; return null; }
    var pts = []; for (i = best; i >= 0; i = back[i]) pts.unshift({ x: (i % W + .5) * g, y: (Math.floor(i / W) + .5) * g, c: cost[i] });
    function open(p, q, most) { var n = Math.ceil(Math.hypot(p.x - q.x, p.y - q.y) / (g / 2)), k; for (k = 0; k <= n; k++) if (cost[Math.floor((p.y + (q.y - p.y) * k / n) / g) * W + Math.floor((p.x + (q.x - p.x) * k / n) / g)] > most) return false; return true; }
    var line = [pts[0]], at = 0; while (at < pts.length - 1) { var next = at + 1, most = pts[at].c; for (i = at + 1; i < pts.length; i++) { most = Math.max(most, pts[i].c); if (open(pts[at], pts[i], most)) next = i; } line.push(pts[next]); at = next; }
    if (end) line.push({ x: end.x, y: end.y });
    return drawn(line, function (x, y) { return cost[Math.floor(y / g) * W + Math.floor(x / g)] >= 1e6; });
  }
  /* its points as one line with round bends, and the head at its end. A bend is only as round as keeps it off what is shut */
  function drawn(p, shut) {
    WAY = p; var z = phone() ? 9 : 15, n = p.length - 1, e = p[n], f = p[n - 1] || e, len = Math.hypot(e.x - f.x, e.y - f.y) || 1, ux = (e.x - f.x) / len, uy = (e.y - f.y) / len, s = "M" + p[0].x.toFixed(1) + " " + p[0].y.toFixed(1), i;
    for (i = 1; i < n; i++) { var a = p[i - 1], b = p[i], c = p[i + 1], la = Math.hypot(b.x - a.x, b.y - a.y), lc = Math.hypot(c.x - b.x, c.y - b.y), r = Math.min(phone() ? 9 : 18, la / 2, lc / 2), cuts = function () { return [.25, .4, .5, .6, .75].some(function (t) { var m = (1 - t) * (1 - t) * r / la, q = t * t * r / lc; return shut(b.x + (a.x - b.x) * m + (c.x - b.x) * q, b.y + (a.y - b.y) * m + (c.y - b.y) * q); }); }; while (r > 1 && cuts()) r *= .6; s += "L" + (b.x - (b.x - a.x) / la * r).toFixed(1) + " " + (b.y - (b.y - a.y) / la * r).toFixed(1) + "Q" + b.x.toFixed(1) + " " + b.y.toFixed(1) + " " + (b.x + (c.x - b.x) / lc * r).toFixed(1) + " " + (b.y + (c.y - b.y) / lc * r).toFixed(1); }
    s += "L" + (e.x - ux * z * .5).toFixed(1) + " " + (e.y - uy * z * .5).toFixed(1);
    return { line: s, head: "M" + (e.x + ux * 3).toFixed(1) + " " + (e.y + uy * 3).toFixed(1) + "L" + (e.x - ux * z - uy * z * .55).toFixed(1) + " " + (e.y - uy * z + ux * z * .55).toFixed(1) + "L" + (e.x - ux * z + uy * z * .55).toFixed(1) + " " + (e.y - uy * z - ux * z * .55).toFixed(1) + "Z" };
  }

  // ---------------------------------------------------------------- ALL CHOICES: the line under the pointer or the keyboard lights its piece (and the card it aims at)
  var LIT = null;
  function light(e) {
    if (e.pointerType === "touch") return; var b = e.target && e.target.closest && e.target.closest('#s45 [data-s^="pick|"]'), p = window.S45T && window.S45T.on() && asked(), m = b && p && p.meta[+b.dataset.s.split("|")[1]];
    var h = m ? [m.src, m.dst].map(function (u) { var r = u && window.S45N.box(u); return r ? '<div style="' + css({ l: r.l - 4, t: r.t - 4, w: r.w + 8, h: r.h + 8 }, { l: 0, t: 0 }) + '"></div>' : ""; }).join("") : "";
    if (!LIT) { if (!h) return; LIT = document.createElement("div"); LIT.id = "s21pLit"; LIT.setAttribute("aria-hidden", "true"); document.body.appendChild(LIT); } if (LIT.innerHTML !== h) LIT.innerHTML = h;
  }
  ["pointerover", "focusin", "focusout", "click"].forEach(function (t) { addEventListener(t, t === "click" ? function () { if (LIT) LIT.innerHTML = ""; } : light, true); });

  // ---------------------------------------------------------------- for the proofs: what is drawn, and where it is pressed
  P.shown = function () {
    return NOW ? [].concat.apply([], NOW.list.map(function (q) { return q.laid.acts.map(function (b) { var e = LAYER.querySelector('[data-s21p="' + q.uid + "|" + b.act.verb + '"]'); return { uid: q.uid, light: q.light, verb: b.act.verb, more: b.act.first || b.act.more || (b.act.free ? "FREE" : ""), cost: costRow(b.act), price: b.act.price || 0, i: b.act.i == null ? null : b.act.i, no: b.act.no || "", words: e ? e.textContent : "", name: nameOf(q.uid), box: b.box, plate: b.plate, piece: q.k.r, size: q.laid.size }; }); })) : [];
  };
  /* the price of a Response without the dot that ends its line on some cards, wherever the page says it */
  (function () { var was = window.S45T && window.S45T.answerPrice; if (was) window.S45T.answerPrice = function () { return was.apply(this, arguments).replace(/[\s\u2022]+$/, ""); }; })();
})();
