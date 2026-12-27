/* Sprint 20, package M0-30s (ui-frontend, number 99_zzzz_s20s): what the table tells in a fight of the redesign.
   Nothing here acts unless a game of the redesign is on the table (S45.on()); it tells, it decides nothing. The doors that ask this file are in
   patches_99_zzzz_s19r_table.py, the list FIGHT and beside it.

   One fight stands at a time. What it is comes from the FACT of each told line, never from its English:
     begins   attacked                      the attacker and the card it attacks
     moves    cover                         the guard is now the card being fought
     ends     canceled, attack_ended        the attack stopped there
              destroyed, of a fighter       the card is gone and the line has nothing to join
              the last damage (or none) between the two, when no later line of this telling is about them
              passed, a new round or step, a line on the Mission Track, a move of a marker, a question that is no part of a battle
   The shot flies just before the line that says the card being fought takes the attacker's damage: after every GUARD and Response, at the card that
   is really hit. An attack that is canceled, ends or does no damage shows no shot.
   A kind this file does not know neither ends nor starts a fight. The dashed line is drawn from that and from where the tiles stand now. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, DE = document.documentElement, S = window.S45F = {};
  function on() { return !!(window.S45 && S45.on()); }
  function G() { return window.SS && SS.G; }

  // ---------------------------------------------------------------- the fight
  var F = null, asked = [], undone = false;   // asked: at each question, by its number, what stood then (an Undo goes back to one of them)
  var OTHER = { passed: 1, round_begins: 1, contest: 1, contest_held: 1, moved: 1, h_hour: 1, track_put: 1, game_over: 1, deployed: 1 };
  function fighter(uid) { return !!F && uid != null && (uid === F.src || uid === F.dst); }
  function nameOf(uid) { var u = S45_IN.unit(uid); return u ? u.name : null; }
  /* a line of damage, or of none, between the two that fight */
  function blow(f) {
    if (f.kind === "damaged") return fighter(f.unit) && (!f.by || !F.names[f.unit === F.src ? "dst" : "src"] || f.by === F.names[f.unit === F.src ? "dst" : "src"]);
    return f.kind === "base_damaged" && fighter(f.base) || f.kind === "no_damage" && fighter(f.target);
  }
  function factOf(q) { return ((q || {}).fx || {}).fact || {}; }
  /* does a later line of this telling still belong to the two? */
  function moreOfIt() {
    var q = G().queue || [], i, f; for (i = 0; i < q.length; i++) { f = factOf(q[i]); if (f.kind === "attacked" || OTHER[f.kind]) return false; if (blow(f) || f.kind === "destroyed" && fighter(f.unit)) return true; } return false;
  }
  function end(ms) { if (!F) return; if (!ms) { F = null; draw(); return; } var one = F; one.over = true; setTimeout(function () { if (F === one) { F = null; draw(); } }, ms / Math.max(1, G().speed || 1)); }
  function learn() { if (F) ["src", "dst"].forEach(function (k) { var n = nameOf(F[k]); if (n) F.names[k] = n; }); }

  if (window.SSHooks) {
    SSHooks.on("start", function () { F = null; asked = []; undone = false; });
    SSHooks.on("frame", function (d) {
      if (!on()) { F = null; return; } var fx = d.frame.fx || {}, f = fx.fact || {}, g = G();
      if (fx.kind === "undo") { F = null; undone = true; return draw(); }   // what stood at the question he goes back to is known when that question comes: one Undo may pass over several
      if (F && F.over) F = null;   // its last line was the one before this one
      if (d.skipping) FALL = []; else if (f.kind === "destroyed") falling(g.view, d.frame.view);
      if (f.kind === "attacked") { F = { src: f.unit, dst: f.target, names: {}, aim: true }; learn(); }   // aim: its shot has not flown yet
      else if (F) {
        learn();
        if (f.kind === "cover") { F.dst = f.unit; delete F.names.dst; learn(); }
        else if (f.kind === "canceled" && f.unit === F.src) { if (!d.skipping) plate("CANCELLED"); end(d.skipping ? 0 : 600); }
        else if (f.kind === "attack_ended") end(d.skipping ? 0 : 600);
        else if (OTHER[f.kind] || /^step/.test(fx.kind || "") || f.kind === "destroyed" && fighter(f.unit)) end(0);
        else if (blow(f) && !moreOfIt()) end(d.skipping ? 0 : 1100);
      }
      setTimeout(draw, 0);
    });
    SSHooks.on("pending", function (d) {
      if (!on()) return; var p = d.pending || {}, v = d.view || {};
      if (undone) { undone = false; F = null; var was = null; while (asked.length && asked[asked.length - 1].n >= p.n) was = asked.pop(); if (was && was.n === p.n && was.fight) F = Object.assign({}, was.fight, { names: Object.assign({}, was.fight.names) }); }
      if (F && (F.over || /^(action|deploy|maneuver|arrange|repair|ready)/.test(p.kind || "") || v.phase && v.phase !== "Operations")) F = null;
      asked.push({ n: p.n, prompt: p.prompt, round: v.round, fight: F && { src: F.src, dst: F.dst, names: F.names, aim: F.aim } }); draw(); unpause();
    });
    SSHooks.on("over", function () { if (on()) { end(0); unpause(); } });
  }

  S.later = function () { return 0; };   // no shot as the attack is told: S.shot sends it
  /* the shot that is due before the next line is told, or null (a door in the telling asks, battle.js playNext) */
  S.shot = function () {
    var g = G(), f = factOf((g.queue || [])[0]); if (!on() || g.skip || !F || !F.aim || F.over) return null;
    if (!blow(f) || (f.kind === "damaged" ? f.unit : f.kind === "base_damaged" ? f.base : null) !== F.dst) return null;
    F.aim = false; return { kind: "attack", src: F.src, dst: F.dst };
  };

  // ---------------------------------------------------------------- where the tiles stand, and the line between two of them
  function tiles() {
    var P = window.S19Q && S19Q.plan(), out = []; if (!P) return out;
    P.units.forEach(function (q) { out.push({ uid: q.un.uid, l: q.l, t: q.t, w: q.w, h: q.h }); });
    P.bases.forEach(function (q) { out.push({ uid: q.b.uid, l: q.l, t: q.t, w: q.w, h: q.h, base: true }); }); return out;
  }
  function over(a, b) { return Math.max(0, Math.min(a.l + a.w, b.l + b.w) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.t + a.h, b.t + b.h) - Math.max(a.t, b.t)); }
  /* words that stand near the rows: the line passes behind them, as it does behind every tile */
  function words() {
    var out = []; Array.prototype.forEach.call(document.querySelectorAll("#s19qSay span, .s19bC, #s19bField .row em, #s19cHand [data-s19c]" + (innerHeight < 520 ? "" : ", #prompt")), function (e) { var r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).visibility !== "hidden") out.push({ l: r.left, t: r.top, w: r.width, h: r.height }); }); return out;
  }
  /* the tip: a point on the border of the card being fought, on the side the attack comes from, where the arrowhead lies on no other tile */
  function tipOn(b, from, all, head) {
    var best = null, k, i, n = 12;
    for (k = 0; k < 4; k++) for (i = 1; i < n; i++) {
      var s = i / n, nx = [0, 1, 0, -1][k], ny = [-1, 0, 1, 0][k], x = nx ? (nx > 0 ? b.l + b.w : b.l) : b.l + b.w * s, y = ny ? (ny > 0 ? b.t + b.h : b.t) : b.t + b.h * s, dx = from.x - x, dy = from.y - y, far = Math.hypot(dx, dy) || 1;
      if ((dx * nx + dy * ny) / far < .3) continue; dx /= far; dy /= far;
      var box = { l: Math.min(x, x + dx * head) - 4, t: Math.min(y, y + dy * head) - 4, w: Math.abs(dx * head) + 8, h: Math.abs(dy * head) + 8 }, hid = all.reduce(function (m, q) { return m + (q === b ? 0 : over(box, q)); }, 0), cost = hid * 6 + Math.abs(s - .5) * 60 + far * .15;
      if (!best || cost < best.cost) best = { cost: cost, x: x + dx * 3, y: y + dy * 3 };
    }
    return best;
  }
  var drawn = "";
  function draw() {
    var v = $("ssmSvg"); if (!v) return; var l = v.querySelector("line.atk"), g = G();
    if (!F || !on() || !g || g.replay || g.skip) { if (l) l.remove(); drawn = ""; if (on() && v.style.clipPath) v.style.clipPath = ""; return; }
    var all = tiles(), a = all.filter(function (q) { return q.uid === F.src; })[0], b = all.filter(function (q) { return q.uid === F.dst; })[0];
    if (!a || !b) { if (l) l.remove(); drawn = ""; return; }
    var from = { x: a.l + a.w / 2, y: a.t + a.h / 2 }, tip = tipOn(b, from, all, innerHeight < 520 ? 12 : 16); if (!tip) return;
    var c = 'path(evenodd,"' + "M0 0H" + innerWidth + "V" + innerHeight + "H0Z" + union(all.concat(words()).map(function (q) { return [Math.floor(q.l) - 1, Math.floor(q.t) - 1, Math.ceil(q.w) + 2, Math.ceil(q.h) + 2]; })) + '")', key = [from.x, from.y, tip.x, tip.y].map(Math.round).join() + c + DE.classList.contains("rm");
    if (l && key === drawn) return; drawn = key;
    if (!l) { l = document.createElementNS("http://www.w3.org/2000/svg", "line"); l.setAttribute("marker-end", "url(#ssmArr)"); v.appendChild(l); }
    l.setAttribute("class", "atk" + (DE.classList.contains("rm") ? "" : " mv")); [["x1", from.x], ["y1", from.y], ["x2", tip.x], ["y2", tip.y]].forEach(function (q) { l.setAttribute(q[0], Math.round(q[1] * 10) / 10); });
    v.style.clipPath = c;
  }
  /* the places as one path with no overlaps, so that where two of them meet the rule "even and odd" does not open a hole again */
  function union(R) {
    var ys = [], out = ""; R.forEach(function (q) { ys.push(q[1], q[1] + q[3]); }); ys = ys.sort(function (m, n) { return m - n; }).filter(function (y, i, s) { return !i || y !== s[i - 1]; });
    for (var i = 0; i + 1 < ys.length; i++) {
      var row = R.filter(function (q) { return q[1] <= ys[i] && q[1] + q[3] >= ys[i + 1]; }).map(function (q) { return [q[0], q[0] + q[2]]; }).sort(function (m, n) { return m[0] - n[0]; }), run = null, put = function (r) { out += "M" + r[0] + " " + ys[i] + "H" + r[1] + "V" + ys[i + 1] + "H" + r[0] + "Z"; };
      row.forEach(function (r) { if (run && r[0] <= run[1]) run[1] = Math.max(run[1], r[1]); else { if (run) put(run); run = r; } }); if (run) put(run);
    }
    return out;
  }
  // ---------------------------------------------------------------- what falls
  /* A card that is destroyed falls where it stood. Its place in the row stays open until it is gone (the fall takes 1.3 seconds), so that no card
     that lives slides under the word. The counts of the rows do not wait: they are what the rules say. */
  var FALL = [], ROWS = [["bot", "front"], ["bot", "rear"], ["you", "front"], ["you", "rear"]];
  function falling(was, is) {
    if (!was || !is) return; var T = tiles(), n = 0; ROWS.forEach(function (r) { (was[r[0]][r[1]] || []).forEach(function (u, i) { if (is[r[0]][r[1]].some(function (x) { return x.uid === u.uid; }) || ROWS.some(function (q) { return is[q[0]][q[1]].some(function (x) { return x.uid === u.uid; }); })) return; n++; FALL.push({ uid: u.uid, who: r[0], row: r[1], i: i, r: T.filter(function (q) { return q.uid === u.uid; })[0], t: Date.now() }); }); });
    if (n) setTimeout(function () { FALL = FALL.filter(function (x) { return Date.now() - x.t < 1300; }); if (on() && G().view) S19Q_IN.sync(); }, 1350);
  }
  S.held = function (v) { if (!on() || !FALL.length) return v; var c = Object.assign({}, v, { you: Object.assign({}, v.you), bot: Object.assign({}, v.bot) }); FALL.forEach(function (x) { var row = c[x.who][x.row] = c[x.who][x.row].slice(); row.splice(Math.min(x.i, row.length), 0, { uid: "fall|" + x.uid, falls: true }); }); return c; };
  S.closeUp = function (P) { P.units = P.units.filter(function (q) { return !q.un.falls; }); return P; };
  S.fell = function (uid) {
    var x = FALL.filter(function (q) { return q.uid === uid; })[0], r = x && x.r || tiles().filter(function (q) { return q.uid === uid; })[0]; if (!r || G().skip) return;
    var d = document.createElement("div"); d.className = "call"; d.classList.add("s20sFell"); d.textContent = "DESTROYED"; d.style.left = Math.round(r.l + r.w / 2) + "px"; d.style.top = Math.round(r.t + r.h / 2) + "px"; d.style.color = "#ff9a7a"; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1500);
    var wide = d.offsetWidth; if (wide > r.w) d.style.fontSize = Math.max(9, Math.floor(parseFloat(getComputedStyle(d).fontSize) * r.w / wide)) + "px";
  };
  /* the plate at the attack that was canceled: the page's own look and time */
  function plate(word) {
    var fx = $("ssmFx"), t = tiles().filter(function (q) { return q.uid === F.dst; })[0]; if (!fx || !t) return;
    var d = document.createElement("div"); d.className = "ssmTag"; d.classList.add("sMiss"); d.textContent = word; d.style.left = Math.round(t.l + t.w / 2) + "px"; d.style.top = Math.round(t.t - 13) + "px"; fx.appendChild(d); setTimeout(function () { d.remove(); }, 2500);
  }

  // ---------------------------------------------------------------- the pause
  /* a pause ends with the telling it stopped: once the question stands there is nothing left to hold */
  function unpause() { var g = G(); if (on() && g.paused && !g.playing && !g.busy && !g.replay && !(g.queue && g.queue.length) && (g.pend || g.over)) { g.paused = false; g.waiting = false; S45_IN.render(); } }
  /* a phone's foot while moves are told: its buttons stand at the right end, past every place where the hand's strip lies at a question */
  S.foot = function (buttons, left, right, by) {
    var g = G(), e = $("s20sHeld"), pause = buttons.filter(function (b) { return b.id === "pPause"; })[0]; if (!pause || !g || g.replay) { if (e) e.hidden = true; return null; }
    var held = !!g.paused, W = { pNote: 50, pPause: 50, pStep: 58 }, x = right, out = [];
    ["pNote", "pPause", "pStep"].forEach(function (id) { var b = buttons.filter(function (q) { return q.id === id; })[0]; if (!b) return; x -= W[id]; out.push([b, { left: Math.round(x) + "px", width: W[id] + "px", visibility: "visible", "white-space": "normal", "font-size": "12px", "line-height": "1.1", padding: "2px", "letter-spacing": "0", "text-align": "center" }]); x -= 8; });
    if (!e) { e = document.createElement("div"); e.id = "s20sHeld"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    e.hidden = !held; if (held) { e.textContent = "PAUSED. Press RESUME to go on."; e.style.cssText = "left:" + Math.round(left) + "px;top:" + Math.round(by) + "px;width:" + Math.round(x - left) + "px"; } return out;
  };

  // ---------------------------------------------------------------- which cards can be hit
  /* the word TARGET stands under its card where that is free ground; where it would lie on a tile, a Base or the foot (always on a phone), each card
     that can be hit wears a frame in the word's own color instead, and the ring that lies on it stays */
  S.targets = function (P, L) {
    var all = Array.prototype.slice.call(document.querySelectorAll("#tplates span")), T = tiles(); if (!all.length || !P) return;
    var pairs = all.map(function (s) { var x = parseFloat(s.style.left), y = parseFloat(s.style.top), near = null; if (s._s20s) return [s, T.filter(function (q) { return q.uid === s._s20s; })[0] || null]; T.forEach(function (q) { var far = Math.abs(q.l + q.w / 2 - x) + Math.abs(q.t + q.h + 2 - y); if (!near || far < near[0]) near = [far, q]; }); s._s20s = near && near[1].uid; return [s, near && near[1]]; });
    var frame = L.phone || pairs.some(function (p) { if (p[0].classList.contains("s20sT")) return true; var r = p[0].getBoundingClientRect(), box = { l: r.left, t: r.top, w: r.width, h: r.height }; return T.some(function (q) { return over(box, q) > 0; }); });
    pairs.forEach(function (p) { var s = p[0], q = p[1]; if (!q) return; s.classList.toggle("s20sT", frame); if (!frame) return; var css = [["left", q.l + "px"], ["top", q.t + "px"], ["--w", q.w + "px"], ["--h", q.h + "px"], ["transform", "none"]]; css.forEach(function (c) { if (s.style.getPropertyValue(c[0]) !== c[1]) s.style.setProperty(c[0], c[1]); }); });
  };

  // ---------------------------------------------------------------- words
  function ground() { var g = G(), i = g.info || {}; return ((g.view || {}).terrain || i.terrain) + (i.terrain_key && /^T\d/.test(i.terrain_key) ? " (" + i.terrain_key + ")" : ""); }
  function rule() { return String((G().view || {}).rule || ""); }
  /* the Terrain Card asks for this discard: which card asks, how many, and which of them this is. The rules' own question is not changed */
  S.asks = function (p) {
    var many = /each player discards (\d+) cards/.exec(rule()); if (p.kind !== "discard" || !many || !/^Congestion\b/.test(p.prompt)) return p.prompt;
    var i = asked.length - 1, k = 0; for (; i >= 0 && asked[i].prompt === p.prompt && asked[i].round === G().view.round; i--) k++;
    return ground() + ": each player discards " + many[1] + " cards. Choose card " + Math.min(+many[1], Math.max(1, k)) + " of " + many[1] + ".";
  };
  function noneHidden() { return /can't be deployed Hidden/.test(rule()); }
  /* a card of the hand at Deploy: what is closed to it, and what that closes. row: S45's count of a row, [taken, there] */
  S.closed = function (c, row) {
    var out = [], unit = /^(Capability|Enabler)/.test(c.type), prints = (c.keywords || []).some(function (k) { return /^Hidden\b/i.test(k); });
    if (unit || !noneHidden()) [["front", "Frontline"], ["rear", "Rear Area"]].forEach(function (r) { var n = row(r[0]); if (n[1] && n[0] >= n[1]) out.push("Your " + r[1] + " is full: " + n[0] + " of " + n[1] + " slots. " + (unit ? "This card can't be deployed there." : "This card can't be deployed Hidden there, as a decoy.")); });
    if (prints && noneHidden()) out.push(ground() + ": cards can't be deployed Hidden.");
    return out;
  };
  /* the enemy's marker: the square of the track it reaches, by the name the track prints, and beside it the Zone the rules count from its own end */
  S.words = function (f) { var k = factOf(f); if (on() && k.kind === "moved" && k.seat === 1 && f.view && f.view.bot) f.text = String(f.text).replace(/\bto (Zone \d+)/, function (m, own) { return "to Z" + f.view.bot.marker + " (its " + own + ")"; }); return f; };

  (function rows() { var f = $("s19bField"); if (!f) return setTimeout(rows, 300); new MutationObserver(function () { if (F) draw(); }).observe(f, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] }); })();   // the tiles were set anew
  setInterval(function () { try { if (!on()) return; draw(); unpause(); var e = $("s20sHeld"); if (e && !e.hidden && !(G().paused && G().playing)) e.hidden = true; } catch (e) { if (window.console) console.error(e); } }, 90);
  S.info = function () { return { fight: F, asked: asked.length }; };
})();
