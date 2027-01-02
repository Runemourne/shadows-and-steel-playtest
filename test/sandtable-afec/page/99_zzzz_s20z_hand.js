/* Sprint 20, package M0-57 (ui-frontend, number 99_zzzz_s20z): the phone's hand of cards, as the five pictures the project lead approved show it
   (docs/plans/sprint20/hand57/; drafts entry GM). Acts only while S57.on(): a game of the redesign on a phone held sideways. The words:
   docs/plans/sprint20/words/redesign_m57_words.json.

     the hand lies open at the bottom edge, in every question and while the enemy plays; nothing raises it
     hold a card to read it, slide along to read the next, let go and it closes; pull it up to play it; tap it to take it up, to answer or to mark it
     when a question's own buttons need its place it sinks, and it comes back by itself

   It keeps the id and the names the rest of the page knows the hand by (#s19cHand, .r[data-s19c], .ok, .c, .n, em). Each card is one element for as
   long as it is in the hand. Who calls it: patches_99_zzzz_s19c_hand.py (draw), 99_zzzz_s19q_table.js (room), 99_zzzz_s20t_touch.js (label, home) */
(function () {
  "use strict";
  var H = window.S57 = {}, DE = document.documentElement, $ = function (i) { return document.getElementById(i); };
  /* FLAT: a way that rises less than this is a slide along the cards. REST: a finger that stops on its way reads after this long (ms). RISEN: a finger this far
     up (px) from where it last slid or read is on its way out with a card, and a stop changes nothing for it.
     LOW: how much lower a card lies that can't be used now. HOLD: a finger this long at rest reads (ms). SLOW: a press that lifts
     before this is still a tap. UP: a pull is this far up (px), and no flatter than
     SLOPE. DEAF: a question that is answered by one tap counts no press made before it has stood this long. STAY: between two questions the cards stand as they did */
  var LOW = 12, HOLD = 200, SLOW = 310, STILL = 9, UP = 18, SLOPE = .84, FLAT = .3, REST = 180, RISEN = 16, DEAF = 400, STAY = 600, BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  var CLS = { FIRES: "#7A2424", INTEL: "#1F4A68", M2: "#4A522E", INFO: "#3A464E", C2: "#A3460F", SUST: "#7A6345", PROT: "#16524D", JOINT: "#4E3263" };
  var SUP = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="1.5" y="1.5" width="9" height="9"/><path d="M1.5 1.5l9 9M10.5 1.5l-9 9"/></svg>', ISR = '<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="3" cy="9" r="1.5"/><path d="M2 5.5a4.5 4.5 0 0 1 4.5 4.5M2 2.2a7.8 7.8 0 0 1 7.8 7.8"/></svg>';
  var CROSS = '<svg viewBox="0 0 21 21" aria-hidden="true"><path d="M5.5 5.5l10 10M15.5 5.5l-10 10"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h9.5a5 5 0 0 1 0 10H8"/><path d="M9 4.6 4.6 9 9 13.4"/></svg>';
  function IN() { return window.S45_IN; }
  function G() { return IN().G; }
  function clock() { return performance.now(); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function printed(id) { return S45.data.printed[id] || {}; }
  H.on = function () { return innerHeight < 520 && !!(window.S45T && S45T.on()); };
  function calm() { return !!(window.S45_IN && G().rm) || matchMedia("(prefers-reduced-motion: reduce)").matches; }

  // ---------------------------------------------------------------- the place: a piece of the page of its own, under the id the hand has always had
  var OLD = null, BOX = null, SHADE = null;
  H.seat = function () {
    var on = H.on(), e = $("s19cHand"); DE.classList.toggle("s20z", on);
    if (on && e !== BOX) {
      if (!BOX) { BOX = document.createElement("div"); BOX.id = "s19cHand"; BOX.className = "s20zH"; BOX.setAttribute("role", "group"); SHADE = document.createElement("i"); SHADE.className = "sh"; BOX.appendChild(SHADE); }
      if (e) { OLD = e; e.parentNode.replaceChild(BOX, e); } else $("bot").appendChild(BOX);
    }
    if (!on && e && e === BOX) { stop(); if (OLD) BOX.parentNode.replaceChild(OLD, BOX); else BOX.remove(); L.forEach(function (r) { r.e.remove(); }); L = []; ROOM = null; }
  };

  // ---------------------------------------------------------------- the cards
  var L = [], ROOM = null, SUNK = false, FACT = {}, Q = { n: null, at: 0, can: {}, off: 0 };   // L: one record for each card, in the hand's order. Q: the question that stands, since when, and what it lets him use
  function fact(id, c) {
    if (FACT[id]) return FACT[id]; var p = printed(id), k = p.key || c.key, cap = p.deploy != null;
    return FACT[id] = { key: k, name: (window.S20F && S20F.WORD || {})[k] || String(p.name || c.name || "").split(" ")[0].toUpperCase(), title: p.name || c.name, sup: cap ? p.deploy : p.supply || 0, isr: cap ? 0 : p.isr || 0, tint: CLS[p.cls] || "#24343a" };
  }
  function priceOf(f) { return (f.sup || !f.isr ? '<span>' + SUP + (f.sup || 0) + "</span>" : "") + (f.isr ? "<span>" + ISR + f.isr + "</span>" : ""); }
  /* the price on a card is what he would pay now: an enemy card makes his Responses dearer (the Studio Lead, 1 Jan 2027: the hand said 1 Supply where the rules took 3). Between two questions it stays */
  function cost(r) {
    var p = stands(), f = fact(r.id, r.c), c = p && usable(r) && !Q.mark && S45T.costNow ? S45T.costNow(r.id) : null, k, e; if (!p && r.cost && usable(r)) return;
    if (c && c.sup === (f.sup || 0) && c.isr === (f.isr || 0)) c = null; k = c ? c.sup + "," + c.isr : ""; if ((r.cost || "") === k) return; r.cost = k; r.f = c ? Object.assign({}, f, { sup: c.sup, isr: c.isr }) : f;
    e = r.e.querySelector(".pr"); e.innerHTML = priceOf(r.f); e.classList.toggle("more", !!c && (c.sup > (f.sup || 0) || c.isr > (f.isr || 0))); e.classList.toggle("less", !!c && !e.classList.contains("more"));
  }
  function spokenPrice(f) { return [f.sup || !f.isr ? (f.sup || 0) + " Supply" : "", f.isr ? f.isr + " ISR" : ""].filter(Boolean).join(", "); }
  function make(id, c) {
    var f = fact(id, c), e = document.createElement("button"); e.type = "button"; e.className = "r s20zC"; e.dataset.s19c = id; e.style.setProperty("--tint", f.tint);
    e.innerHTML = '<i class="dk"></i><i class="ed"></i><i class="in"><i class="pt"></i><i class="nm"><b>' + esc(f.name) + '</b></i><i class="pr">' + priceOf(f) + '</i></i><i class="x">' + CROSS + '</i><em></em><span class="c">' + esc(f.sup || f.isr || 0) + '</span><span class="n">' + esc(String(f.title).toUpperCase()) + "</span>";
    return { id: id, f: f, e: e, c: c, ix: 0, fresh: true };
  }
  /* the records follow the hand: of two copies the one he pulled, tapped or marked goes first */
  function match() {
    var v = G().view, hs = []; (v && v.you.hand || []).forEach(function (c, i) { if (!c.held) hs.push({ c: c, ix: i }); });
    if (GONE && (stands() || hs.filter(function (h) { return h.c.id === GONE.id; }).length < GONE.n)) GONE = null; if (GONE) hs.splice(hs.findIndex(function (h) { return h.c.id === GONE.id; }), 1);
    var want = {}, left = L.slice(), out = [], had = L.length; hs.forEach(function (h) { want[h.c.id] = (want[h.c.id] || 0) + 1; });
    Object.keys(want).concat(L.map(function (r) { return r.id; })).filter(function (id, i, a) { return a.indexOf(id) === i; }).forEach(function (id) {
      var mine = left.filter(function (r) { return r.id === id; }), over = mine.length - (want[id] || 0); if (over <= 0) return;
      mine.sort(function (a, b) { return went(b) - went(a); }).slice(0, over).forEach(function (r) { left.splice(left.indexOf(r), 1); leave(r); });
    });
    hs.forEach(function (h) { var r = left.filter(function (q) { return q.id === h.c.id; })[0]; if (r) left.splice(left.indexOf(r), 1); else r = make(h.c.id, h.c); r.c = h.c; r.ix = h.ix; out.push(r); });
    L = out; L.forEach(function (r, i) { var at = BOX.children[i + 1]; if (at !== r.e) BOX.insertBefore(r.e, at || null); }); return had;
  }
  function went(r) { return (r.out ? 4 : 0) + (r.took ? 2 : 0) + (r.mark ? 1 : 0); }
  /* the card he took up by a tap and has played is no card of the hand from his press on. The row is laid for the next question before the telling has begun, and the hand came up with that card
     in it for half a second (the Studio Lead, 2 Jan 2027). Only the next question can bring it back: then the rules did not take it */
  function played(id) { var l = L.filter(function (q) { return q.id === id; }).sort(function (a, b) { return went(b) - went(a); }), r = l[0]; if (!r) return; GONE = { id: id, n: l.length }; L.splice(L.indexOf(r), 1); if (OPEN && OPEN.r === r) shut(); r.e.remove(); }
  function leave(r) {
    if (P && P.r === r) stop(); if (OPEN && OPEN.r === r) shut(); var e = r.e; delete e.dataset.s19c; e.removeAttribute("data-s19c"); e.classList.add("bye"); e.disabled = true;
    if (r.out || SUNK || calm()) return e.remove(); BOX.appendChild(e); void e.offsetWidth; e.style.opacity = "0"; e.style.transform = e.style.transform.replace(/,\s*([-\d.]+)px\)/, function (m, y) { return "," + (+y + (r.mark ? 90 : -34)) + "px)"; }); setTimeout(function () { e.remove(); }, 220);
  }

  /* the page lays the next question's row out before the telling of what led to it has begun (99_zzzz_s20w_pace.js): the hand takes its new room then, and nothing else of it */
  function ahead() { return !!(window.S45W && S45W.laying && S45W.laying()); }
  /* the question that stands: asked, and nothing of what was told before it is still to come */
  function stands() { return IN().live() && !ahead() && !(G().queue || []).length ? G().pend : null; }
  /* when a finger came: the event's own time, which a slow picture does not make later */
  function when(e) { var t = clock(), s = e.timeStamp; return s > 0 && s <= t && t - s < 1500 ? s : t; }
  /* what the question that stands lets him use. Between two questions the cards stand as they did for a moment, so that the hand does not blink */
  function ask() {
    var p = stands(), t = clock();
    if (p) { if (Q.n !== p.n) { Q = { n: p.n, at: t, can: {}, off: 0 }; seen(Q); } Q.can = IN().maps().card || {}; Q.off = 0; Q.mark = marks(p); Q.quick = !Q.mark && /^(reaction|target|discard)$/.test(p.kind); }
    else { if (!Q.off) { Q.off = t; setTimeout(H.draw, STAY + 20); } if (t - Q.off > STAY) { Q.can = {}; Q.quick = Q.mark = false; } }
    return p;
  }
  /* a question stands from the first picture that shows it: on a slow picture that is later than the moment it came */
  function seen(q) { requestAnimationFrame(function () { requestAnimationFrame(function () { if (Q === q) { q.at = clock(); if (q.quick) H.draw(); } }); }); }
  function marks(p) { return !!S45T.marking && S45T.marking(p); }
  function early(t) { return Q.quick && t < Q.at + DEAF; }   // the enemy attacks: a press made before he can have seen it answers nothing
  function usable(r) { return !!Q.can[r.id]; }

  var pen = document.createElement("canvas").getContext("2d");
  function wide(f) { if (!f.w || !f.sure) { pen.font = "700 14.5px Rajdhani"; f.w = pen.measureText(f.name).width + f.name.length * .35; f.sure = !document.fonts || document.fonts.check("700 14.5px Rajdhani"); } return f.w; }
  var TIGHT = .63;   // a name is never set narrower than this: whole and narrow reads better than wide and cut. It ends clear of the next card's dark outline
  /* the room a card must leave its price in: whole, always. Where many lie close, its two prices stand one over the other */
  function both(f) { return !!(f.isr && f.sup); }
  function priceRoom(f, close) { return close ? Q.mark && both(f) ? 54 : 32 : both(f) ? 62 : 37; }   // where he marks cards, the cross stands beside two prices, never on them
  function sum(a) { return a.reduce(function (n, x) { return n + x; }, 0); }
  /* the painting, with its subject in the middle of the part that shows (w by show), covering w by h */
  function fit(k, w, show, h) {
    var b = (window.S20F && S20F.BOX[k]) || [14, 26, 86, 74], s = Math.max(w, h, Math.min(w / ((b[2] - b[0]) / 100), show / ((b[3] - b[1]) / 100))), cx = (b[0] + b[2]) / 200 * s, cy = (b[1] + b[3]) / 200 * s;
    return { backgroundImage: "url(page/cards45/" + k + ".webp)", backgroundSize: s + "px " + s + "px", backgroundPosition: Math.min(0, Math.max(w - s, w / 2 - cx)) + "px " + Math.min(0, Math.max(h - s, show / 2 - cy)) + "px" };
  }
  function css(e, o) { Object.keys(o).forEach(function (k) { if (e.s20z == null) e.s20z = {}; if (e.s20z[k] !== o[k]) { e.style[k] = o[k]; e.s20z[k] = o[k]; } }); }
  function put(e, l) { l.forEach(function (c) { if (e.classList.contains(c[0]) !== !!c[1]) e.classList.toggle(c[0], !!c[1]); }); }

  /* the room the bottom row leaves the hand, from the page's own layout (99_zzzz_s19q_table.js, place): l and r, the row's top; sunk: a question's own buttons need it, or a card
     taken up by a tap stands there. row: there are buttons at all; while the enemy plays there are none, and the cards keep the place they had */
  H.room = function (l, r, top, sunk, row) {
    var h = S45T.info().held; if (h && h.id && !(P && P.up) && !document.body.classList.contains("dragging")) { sunk = true; STRIP = { id: h.id, n: h.n }; } else if (!sunk && STRIP) { if (SUNK && (stands() || {}).n !== STRIP.n) played(STRIP.id); STRIP = null; } if (!row && ROOM) { l = ROOM.l; r = ROOM.r; } else if (!row) r = l + 322;
    var rear = window.S19Q && S19Q.rowRect && S19Q.rowRect("rear"), t = Math.max(top + (innerHeight > 400 ? 1 : -1), rear ? rear.b + 2 : 0);
    var k = [Math.round(l), Math.round(r), Math.round(t * 2) / 2, !!sunk].join(); if (ROOM && ROOM.k === k) return; ROOM = { k: k, l: l, r: r, t: t }; DE.style.setProperty("--s20z-l", Math.round(l) + "px"); var back = SUNK && !sunk && KEY; if (SUNK !== !!sunk) { SUNK = !!sunk; if (SUNK) stop(); } H.draw(); if (back) { KEY = null; setTimeout(function () { if (!SUNK && L.indexOf(back) >= 0) back.e.focus({ preventScroll: true }); }, 60); }
  };
  H.sunk = function () { return SUNK; };
  function lay() {
    if (!ROOM || !BOX) return; L.forEach(cost);
    var l = L.filter(function (r) { return !r.out; }), n = l.length, big = innerHeight > 400, W = big ? n > 5 ? 80 : 88 : n > 5 ? 68 : 80, hh = Math.round(W * 1.5), room = ROOM.r - ROOM.l, close = false, t = ROOM.t, pulled = L.some(function (r) { return r.out; }), still = calm(), rise = [];
    /* what each card shows of itself: its name, all of them set narrower alike where it is tight, and never less than its price. Too many cards for their names: what is left over the prices is shared out */
    var need = function (z) { return l.slice(0, -1).map(function (r) { return Math.max(wide(r.f) * z + (close ? 9.1 : 10.8), close ? Q.mark && both(r.f) ? 55 : 38 : both(r.f) ? 62 : 42); }); }, z, adv, rest = function (a) { return room - W - sum(a); }, fits = function (low) { for (z = 1, adv = need(z); rest(adv) < 0 && z > low;) adv = need(z = Math.max(low, z - .01)); return rest(adv) >= 0; };
    if (!fits(.74)) { close = true; fits(TIGHT); }   // first the names a quarter narrower, as picture 5 has them; then the two prices one over the other; then the names as narrow as it takes, down to TIGHT
    if (rest(adv) >= 0) { var even = rest(adv) / Math.max(1, n - 1); adv = adv.map(function (a) { return Math.min(W + 4, a + even); }); }
    else { var low = function () { return l.slice(0, -1).map(function (r) { return priceRoom(r.f, close); }); }, base = low(); if (rest(base) < 0) { close = true; base = low(); } var more = adv.map(function (a, i) { return Math.max(0, a - base[i]); }), give = Math.max(0, rest(base)) / (sum(more) || 1); adv = base.map(function (a, i) { return a + more[i] * give; }); if (rest(adv) < 0) { var k = (room - W) / sum(adv); adv = adv.map(function (a) { return a * k; }); } }
    var all = sum(adv) + W, x = ROOM.l + (room - all) / 2 + W / 2, step = n > 1 ? Math.min(2.4, 10 / (n - 1)) : 0, first = x - W / 2;
    css(BOX, { top: t + "px", height: innerHeight - t + "px" }); put(BOX, [["sunk", SUNK], ["calm", still], ["close", close], ["none", !n]]); css(SHADE, { left: first - 9 + "px", width: all + 18 + "px" }); BOX.dataset.n = String(L.length);
    /* how a card lies: its slant, and its top below the hand's */
    var seat = function (i) {
      var r = l[i], q = i - (n - 1) / 2, read = OPEN && OPEN.r === r, y = Math.pow(Math.abs(q) / Math.max(1, (n - 1) / 2), 2) * (close ? 1 : n > 4 ? 5 : n > 2 ? 2.5 : 1.5) + (pulled ? close ? LOW : 15 : 0);   // close: a second price stands lower still, and it must end above the screen's edge
      if (read) y = -7; else if (r.mark) y -= 3; else if (!usable(r) && !pulled) y += LOW; return { rot: read ? 0 : q * step, y: SUNK ? y + 140 : y };
    }, lean = function (d, a) { return d * Math.sin(a * Math.PI / 180); };
    l.forEach(function (r, i) {
      var read = OPEN && OPEN.r === r, can = usable(r), me = seat(i), rot = me.rot, y = me.y, nx = i < n - 1 && !read ? seat(i + 1) : null, see = i === n - 1 || read ? W : adv[i];
      r.x = x; r.l = x - W / 2; r.r = i === n - 1 ? x + W / 2 : x - W / 2 + adv[i]; r.y = t + y; r.w = W; r.see = see;
      var e = r.e, at = "translate(" + (x - W / 2).toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)";
      put(e, [["ok", can], ["can", can && !r.mark], ["soon", can && early(clock())], ["mk", r.mark], ["no", !can && !r.mark], ["rd", read], ["last", i === n - 1]]); css(e, { width: W + "px", height: hh + "px", zIndex: String(read ? 61 : 10 + i) });
      var b = e.querySelector(".nm b"), w = wide(r.f), edge = i === n - 1 ? 12 : (close ? 9.1 : 10.8) + (nx ? Math.max(0, lean(16 + y - nx.y, nx.rot) - lean(16, rot)) : 0), sq = w > see - edge ? Math.max(TIGHT - .05, (see - edge) / w) : 1;   /* on the fan's right side the next card leans over the foot of this one's name */
      css(b, { transform: "translateY(-50%) scaleX(" + sq.toFixed(3) + ")" }); css(e.querySelector(".x"), { left: Math.max(close && both(r.f) ? 31 : 0, Math.min(see, W) / 2 - 11) + "px" }); css(e.querySelector(".pt"), fit(r.f.key, W - 3, innerHeight - t - 18, hh - 18));
      var from = r.from || (r.fresh ? { x: x, y: t + 90 } : null); if (from && !still && !SUNK) { e.style.transition = "none"; e.style.transform = "translate(" + (from.x - W / 2).toFixed(1) + "px," + (from.y - t).toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)"; e.s20z.transform = null; rise.push([e, at, !!r.from]); } else css(e, { transform: at }); r.fresh = false; r.from = null;
      css(e, { opacity: "1" });
      var say = String(r.f.title).replace(/\s*\|\s*/g, ", ") + ", " + spokenPrice(r.f) + ". " + (Q.mark ? r.mark ? "Marked. Tap to keep it" : "Tap to mark it to discard" : can ? "Can be used now" : "Can\u2019t be used now"); if (e.s20zs !== say) { e.s20zs = say; e.setAttribute("aria-label", say); if (Q.mark) e.setAttribute("aria-pressed", String(!!r.mark)); else e.removeAttribute("aria-pressed"); }
      x += adv[i] || 0;
    });
    if (rise.some(function (q) { return q[2]; })) { var bar = BOX.parentNode; bar.classList.add("s20zFly"); clearTimeout(FLY); FLY = setTimeout(function () { bar.classList.remove("s20zFly"); }, 230); }   // on its way home a card passes over the lit slots, not under them
    if (rise.length) { void BOX.offsetWidth; rise.forEach(function (q) { q[0].style.transition = ""; css(q[0], { transform: q[1] }); }); }
    L.forEach(function (r) { if (r.out) css(r.e, { opacity: "0" }); put(r.e, [["out", r.out]]); });
    var many = L.filter(usable).length, name = "Your hand, " + L.length + (L.length === 1 ? " card" : " cards") + ", " + many + " can be used now"; if (BOX.s20zs !== name) { BOX.s20zs = name; BOX.setAttribute("aria-label", name); }
  }
  var WAKE = 0;
  H.draw = function () {
    H.seat(); if (!H.on() || !G().view) return; if (ahead()) return L.length ? lay() : 0; SEEN = G().view; var had = match(), p = ask(), m = p && Q.mark ? S45T.marked() : Q.mark ? null : []; if (m) L.forEach(function (r) { r.mark = m.indexOf(r.ix) >= 0; });
    /* a pulled card is out of the hand until it has been put back or has gone */
    var i = S45T.info(), air = P && P.up || i.land || SENT && clock() - SENT < 1500 && !p; if (!air) { SENT = 0; L.forEach(function (r) { if (r.out) { r.out = false; r.from = LET; } }); LET = null; }
    lay(); clearTimeout(WAKE); if (p && Q.quick && early(clock())) WAKE = setTimeout(H.draw, Q.at + DEAF - clock() + 4); if (OPEN) words();
  };
  /* where a card of his hand lies, for the card that flies from it or to it */
  H.card = function (id, ix) { var r = L.filter(function (q) { return q.id === id && (ix == null || q.ix === ix); })[0]; return r ? r.e : null; };
  H.end = function () { var r = L[L.length - 1]; return r && ROOM ? { x: Math.min(ROOM.r - r.w / 2, r.x + r.w * .6), y: ROOM.t + 30 } : ROOM ? { x: (ROOM.l + ROOM.r) / 2, y: ROOM.t + 30 } : null; };

  // ---------------------------------------------------------------- the finger
  /* P: the finger on the hand. ax, ay: the point that follows it on a short leash; the way from there to the finger tells a pull from a slide, after a hold and
     after a slide as well. OPEN: the card whose words are shown. LET: where a pulled card was let go */
  var STRIP = null, GONE = null, SEEN = null;   // STRIP: the card that lies in the strip, and its question. GONE: the one he has played from there. SEEN: the table the hand was drawn for
  /* a card that answers by one tap, or that the enemy makes him discard, leaves the hand as soon as that is told, not with the next question */
  setInterval(function () { if (H.on() && G().view && G().view !== SEEN && !ahead()) H.draw(); }, 80);
  var P = null, OPEN = null, LET = null, SENT = 0, TAP = null, ATE = 0, DROP = false, FLY = 0, KEY = null;   // KEY: the card he took up by the keyboard, which has the focus again when it is put back
  function cardOf(t) { var e = t && t.closest ? t.closest(".s20zC") : null; return e && L.filter(function (r) { return r.e === e; })[0]; }
  function over(x) { var l = L.filter(function (r) { return !r.out; }), i = 0; while (i < l.length - 1 && x >= l[i].r) i++; return l[i]; }
  function stop() { if (P) clearTimeout(P.t); if (P && P.up) return; P = null; shut(); }
  /* a thumb that only rests on the glass, at the screen's edge or on a bare bar, is no second finger: the page's own rule (input.js, resting), which the closed hand kept (the break test, 2 Jan 2027) */
  var DOWN = {};
  /* and so is a thumb that lies on open ground while the other hand plays: he holds the phone with both hands. Once it has moved 10 px it counts like any finger, by the same rule */
  if (window.SSInput && SSInput.resting) { var EDGE = SSInput.resting; SSInput.resting = function (e) { return EDGE(e) || !!(e && e.pointerType === "touch" && H.on() && window.S45T && S45T.bare && S45T.bare(e)); }; }
  function finger(e) {
    if (e.isPrimary) DOWN = {}; var more = Object.keys(DOWN).some(function (i) { return !DOWN[i]; }), rests = !cardOf(e.target) && e.target !== SHADE && !!(window.SSInput && SSInput.resting && SSInput.resting(e)); DOWN[e.pointerId] = rests;
    return e.isPrimary || !more && !rests ? "first" : rests ? "rests" : "second";
  }
  ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function (e) { delete DOWN[e.pointerId]; }, true); });
  addEventListener("pointerdown", function (e) {
    if (!H.on()) return; var f = finger(e); if (f === "rests") return; if (OPEN && OPEN.stay) shut(); if (f === "second") return stop(); if (e.button) return; var r = cardOf(e.target) || e.target === SHADE && over(e.clientX); if (!r || SUNK) return; stop();
    var p = stands(), t = when(e); P = { id: e.pointerId, r: r, ax: e.clientX, ay: e.clientY, at: t, n: p ? p.n : null, early: early(t), x: e.clientX, y: e.clientY, mx: e.clientX, my: e.clientY, ry: e.clientY };
    var q = P; setTimeout(function () { if (P === q && !q.up && !OPEN) build(q.r); }, 40); q.t = setTimeout(rest, Math.max(60, HOLD - (clock() - t)), q);
  }, true);
  /* the finger lies still: the card under it is read, and what he does next is measured from here. A page that was busy hears the finger's ways late: they come first */
  function rest(q) { var x = q.x, y = q.y; requestAnimationFrame(function () { setTimeout(function () { if (P === q && !q.up && Math.hypot(q.x - x, q.y - y) <= 3) still(q); }, 0); }); }
  function still(q) { if (q.slid && q.ry - q.y >= RISEN) return; var r = q.slid ? over(q.x) : q.r; q.ax = q.x; q.ay = q.ry = q.y; if (r && (r !== q.r || !OPEN)) { q.r = r; read(r); } }
  addEventListener("pointermove", function (e) {
    if (!P || e.pointerId !== P.id || P.up) return; var x = e.clientX, y = e.clientY, dx = x - P.ax, dy = P.ay - y, far = Math.hypot(dx, dy), slop = window.SSInput ? SSInput.slop(e.pointerType) : 10, up = Math.max(UP, slop + 1), steep = dy > 0 && dy >= SLOPE * Math.abs(dx), rises = dy > FLAT * Math.abs(dx); P.x = x; P.y = y;
    if (steep && dy >= up && pull(e)) return;
    if (ROOM && y < ROOM.t - 12 && pull(e)) return;   // flatter than SLOPE, and out of the hand at the top: a pull all the same (the Studio Lead, 1 Jan 2027: five such pulls in one match only read the cards)
    /* on its way up a flat pull opens no words and passes over no other card to it: it takes the card he began on, or the one he read when he turned up */
    if (far > STILL) {
      P.slid = true; if (!rises) { P.ry = y; var r = over(x); if (r && (r !== P.r || !OPEN)) { P.r = r; read(r); } }
      if (Math.hypot(x - P.mx, y - P.my) > 3) { P.mx = x; P.my = y; clearTimeout(P.t); if (rises) P.t = setTimeout(rest, REST, P); }
    }
    var rope = up * 1.6; if (far > rope) { P.ax = x - dx * rope / far; P.ay = y + dy * rope / far; }
  }, true);
  /* the card goes with the finger: from here on it is the page's own drag */
  function pull(e) {
    var p = stands(), r = P.r, past = (window.SSInput ? SSInput.slop(e.pointerType) : 10) + 1; if (!p || early(clock()) || G().landing) return false; clearTimeout(P.t); P.up = true; shut(); r.out = true;
    /* the drag is told a start straight below the finger and past its own threshold: whether this is a pull has been settled here */
    IN().take({ kind: "card", c: r.c, ix: r.ix, x: e.clientX, y: Math.max(P.ay, e.clientY + past), im: { src: BLANK, getBoundingClientRect: function () { return r.e.getBoundingClientRect(); } }, on: false, id: e.pointerId, type: e.pointerType }); setTimeout(H.draw, 0); return true;
  }
  ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function (e) {
    var q = P; if (!q || e.pointerId !== q.id) return; P = null; clearTimeout(q.t);
    if (q.up) { var g = k === "pointerup" && document.querySelector("#dragGhost .pc"), b = g && g.getClientRects().length ? g.getBoundingClientRect() : null; LET = b ? { x: b.left + b.width / 2, y: b.top } : null; SENT = clock(); DROP = true; setTimeout(H.draw, 0); return; }   // the page's own drop answers
    var read1 = q.slid || when(e) - q.at >= SLOW; shut();   // by the finger's own times, and a slow tap is a tap: nobody has read a word that stood there for less than a tenth of a second
    if (read1 || k === "pointercancel") { ATE = clock(); return; }
    TAP = { q: q, t: setTimeout(tapNow, 80) };   // the click that follows is this tap: acting on it, not before it, keeps it from falling on what the tap puts there
  }, true); });
  /* let go: once the page's own drop has answered, in the same picture, the card is on its way to the table, or it goes from where it was let go into its gap */
  ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function () { if (DROP) { DROP = false; H.draw(); } }); });
  function tapNow() { var t = TAP; if (!t) return; TAP = null; clearTimeout(t.t); ATE = clock(); tap(t.q.r, t.q); }
  addEventListener("click", function (e) {
    if (!H.on()) return; var r = cardOf(e.target); if (TAP) { e.stopImmediatePropagation(); e.preventDefault(); return tapNow(); } if (!r) return; e.stopImmediatePropagation(); e.preventDefault();
    if (e.detail === 0 || clock() - ATE > 700) { var p = stands(); KEY = e.detail === 0 ? r : null; tap(r, { n: p ? p.n : null, early: early(clock()) }); }   // the keyboard and a screen reader give a click alone
  }, true);
  function tap(r, q) {
    var p = stands(); if (L.indexOf(r) < 0 || q.n !== (p ? p.n : null) || q.early) return;
    if (!p || !usable(r)) { read(r, true); if (p && S45T.refuses) S45T.refuses(r.id); return; } L.forEach(function (o) { o.took = o === r; }); S45T.tapHand(r.c, r.ix); H.draw();
  }
  addEventListener("keydown", function (e) { if (e.key === "Escape" && OPEN && H.on()) { shut(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener("blur", function () { stop(); });
  /* a card let go here goes back to the hand: from a little below the lowest row down to the edge */
  H.home = function (x, y) { var r = window.S19Q && S19Q.rowRect && S19Q.rowRect("rear"); return y > (r ? r.b + 5 : ROOM ? ROOM.t - 3 : innerHeight - 64); };

  // ---------------------------------------------------------------- the words of a card: everything it prints, above the finger
  var NUM = { ATK: ["M4 20 19 5M11 4h9v9", "a"], DUR: ["M2 5h20v14H2zM5 12h4l2-4 3 8 2-4h3", "d"], CONC: ["M3 12c4-6 14-6 18 0-4 6-14 6-18 0zM4 20 20 4", "c"], HF: ["M12 3C12 3 5 12 5 16a7 7 0 0 0 14 0C19 12 12 3 12 3z", "h"] }, FITS = {};
  function chip(k, v, w) { return v == null || v === "" ? "" : '<span class="' + (NUM[k] ? NUM[k][1] : "o") + '">' + (NUM[k] ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + NUM[k][0] + '"/></svg>' : "") + esc(v) + "<small>" + (w || k) + "</small></span>"; }
  function line(k, t) { return t ? '<div class="tx"><u>' + esc(k) + "</u>" + esc(t) + "</div>" : ""; }
  function inside(r) {   // what its printed face shows (99_zzzz_s19r_face.js); the Ready cost is no part of the face
    var c = printed(r.id), cap = c.deploy != null, kind = [c.cls, c.domain].concat(c.tags || [], String(c.range || "").replace(/^none$/i, "").replace(/ \u2022 /g, " ")).filter(Boolean).join(" \u2022 "), cost = [cap ? SUP + c.deploy + " Supply" : "", !cap && (c.supply || !c.isr) ? SUP + (c.supply || 0) + " Supply" : "", !cap && c.isr ? ISR + c.isr + " ISR" : ""].filter(Boolean), what = String(c.type || "").toUpperCase() + (c.gen != null ? " \u2022 GEN " + String(c.gen).replace(/^G/, "") : "");
    var seen = (c.abilities || []).map(function (a) { return a.timing + " " + a.text; }).join(" ").toUpperCase(), rest = (c.keywords || []).filter(function (k) { return seen.indexOf(k.toUpperCase()) < 0; });
    return '<div class="a"></div><div class="b"><div class="pic">' + cost.map(function (t) { return '<b class="co">' + t + "</b>"; }).join("") + (r.cost ? '<b class="co now">NOW ' + esc(spokenPrice(r.f)) + "</b>" : "") + (c.inv != null ? '<b class="co iv">INV ' + esc(c.inv) + "</b>" : "") + '<span class="id">' + esc(what) + "<br>" + esc(r.id) + '</span></div><div class="wd"><h4>' + esc(c.name) + '</h4><div class="ty">' + esc(kind) + "</div>" +
      (c.abilities || []).map(function (a) { return '<div class="tx">' + (a.timing || a.attached ? "<u>" + esc(String(a.timing || "Rules").toUpperCase()) + "</u>" : "") + esc(a.text).replace(/^([A-Z][A-Z\-]+(?: [A-Z\-]+)*(?: \d+)?)(?=[ (:.,]|$)/, "<b>$1</b>") + "</div>"; }).join("") + '<div class="qs">' + line("ATTACH TO", c.attachTo ? [c.attachTo, c.attachBonus].filter(Boolean).join(" \u2022 ") : "") + line("KEYWORDS", rest.join(", ")) + line("ACCESS", (c.domains || []).join(", ")) + line("UPGRADE FROM", c.upgrade) +
      '</div><div class="st">' + chip("ATK", /^none/i.test(c.range || "") ? null : c.atk) + chip("DUR", c.dur) + chip("CONC", c.conc) + chip("HF", c.hf) + chip("TIMER", c.timer) + chip("STOCK", c.stock) + chip("AT START", c.start) + chip("RESTOCK", c.restock) + chip("LIFT", c.lift) + "</div></div></div><i class=\"nub\"></i>";
  }
  function read(r, stay) { var had = OPEN && OPEN.r === r; OPEN = { r: r, stay: !!stay }; lay(); words(!had); }
  function shut() { if (!OPEN) return; OPEN = null; var e = $("s20zRead"); if (e) e.hidden = true; lay(); }
  /* the panel of a card, made ready but not shown: it is built while the finger rests, so that it opens at once */
  function build(r) {
    var e = $("s20zRead"), S = window.S19Q && S19Q.sizes() || {}, l = S.l || 20, rt = S.r || innerWidth - 20, big = innerHeight > 400, ts = Math.max(1, parseFloat(getComputedStyle(DE).getPropertyValue("--tsz")) || 1), foot = ROOM.t - 18;
    if (!e) { e = document.createElement("div"); e.id = "s20zRead"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    var k = [r.id, r.cost || "", ts, innerWidth, Math.round(foot)].join("|"); if (e._k !== k) {
      e._k = k; e.innerHTML = inside(r); e.hidden = false; e.style.visibility = "hidden"; var w0 = big ? 452 : 434, h0 = big ? 190 : 172, hm = foot - 4, h1 = Math.max(h0, foot - 64), wm = rt - l, f = FITS[k], tries = [];
      /* his size of text first: the panel grows up to the line at the top, then to the sides, then over the top of the screen, then the painting goes; only then are the words set smaller, never under 14 */
      if (!f) { for (var z = 14.5 * ts; z >= 14; z = z > 15 ? z - 1 : z > 14 ? 14 : 0) [[w0, h0], [w0, h1], [560, h1], [wm, h1], [w0, hm], [560, hm], [wm, hm], [wm, hm, 1]].forEach(function (q) { tries.push({ z: z, w: Math.min(q[0], wm), h: Math.min(q[1], hm), bare: !!q[2] }); }); for (var i = 0; i < tries.length; i++) { f = tries[i]; if (shape(e, r, f)) break; } FITS[k] = f; } else shape(e, r, f);
      var wd = e.querySelector(".wd"), st = e.querySelector(".st"), used = st.previousElementSibling.getBoundingClientRect().bottom - wd.getBoundingClientRect().top + st.offsetHeight + 12; if (f.h > h0 && used < f.h - 4) { f.h = Math.max(h0, Math.ceil(used + 4)); shape(e, r, f); } e._f = f; e._at = { l: l, r: rt, foot: foot }; e.hidden = true;
    }
    return e;
  }
  function words(fresh) {
    var r = OPEN.r, e = build(r), q = e._f, a = e._at, left = Math.max(a.l, Math.min(a.r - q.w, r.x - q.w / 2)); e.hidden = false; e.style.visibility = ""; css(e, { left: left + "px", top: a.foot - q.h + "px" }); css(e.querySelector(".nub"), { left: Math.max(6, Math.min(q.w - 24, r.x - left - 9)) + "px" }); if (fresh) e.classList.toggle("in", !calm());
  }
  function shape(e, r, f) {
    var pw = f.bare ? 0 : Math.round(Math.min(f.h, 190) * .66), pic = e.querySelector(".pic"), wd = e.querySelector(".wd"), p = e.querySelector(".pic"); e.classList.toggle("bare", f.bare); css(e, { width: f.w + "px", height: f.h + "px" }); e.style.setProperty("--z", f.z + "px"); if (!f.bare) { p.style.width = pw + "px"; css(pic, fit(r.f.key, pw, f.h, f.h)); } wd.style.left = f.bare ? "14px" : pw + 12 + "px";
    return wd.scrollHeight <= wd.clientHeight + .5 && wd.scrollWidth <= wd.clientWidth + .5 && (f.bare || [].every.call(pic.children, function (q) { return q.scrollWidth <= pic.clientWidth + 1; }));
  }

  // ---------------------------------------------------------------- the row's two squares, and the one label of a pulled card
  H.list = function (n) { return '<button type="button" data-s45="ask" class="ghost s20zSq" aria-label="List of all choices: ' + n + '"><span class="w">LIST</span><i>' + n + "</i></button>"; };
  H.undo = function (attrs) { return '<button type="button" class="ghost s20zSq" id="pUndo" ' + attrs + ">" + BACK + "</button>"; };
  if (window.SSHooks) SSHooks.on("start", function () { stop(); Q = { n: null, at: 0, can: {}, off: 0 }; SENT = 0; LET = null; STRIP = GONE = null; });
  H.info = function () { var R = function (e) { var q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; }; return { on: H.on(), room: ROOM, sunk: SUNK, open: OPEN && { id: OPEN.r.id, ix: OPEN.r.ix, stay: OPEN.stay }, finger: P && { up: !!P.up }, q: { n: Q.n, age: clock() - Q.at, quick: !!Q.quick, mark: !!Q.mark }, cards: L.map(function (r) { return { id: r.id, ix: r.ix, name: r.f.name, can: usable(r), mark: !!r.mark, out: !!r.out, sup: r.f.sup || 0, isr: r.f.isr || 0, x: r.x, y: r.y, l: r.l, r: r.r, see: r.see, w: r.w, box: R(r.e) }; }) }; };
})();
