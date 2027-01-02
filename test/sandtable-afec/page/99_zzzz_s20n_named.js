/* M0-34p (number 99_zzzz_s20n): a quiet ring round each card or Base that a card names, on both sides of the table, in the redesign's game only.
   99_zzzz_s19r_game.js calls S45N.prompt(el) each time it draws the question; the lines of the log come by the "frame" hook.
   A ring goes by the uid the rules send and by nothing else, so a face-down card is ringed and never named here.
   A question that asks for a card of the enemy's (M0-97): each card that can answer is framed as an attack's targets are, and one he has already picked
   for the same question wears the ring and its word from then on. His own cards are lit by the page, and the Bases by ringBases.
   No line of the rules says that a card is done. Its rings go at the first of these: its cancel; a line that begins something else (begins, below);
   a question that is not its own (the round's own questions, and a Response to anything but this card). A target that has fallen out loses its ring at once. */
(function () {
  "use strict";
  var named = null;       // { card, seat, uids }: the card at work and what it names, as the table shown has it
  var at = {};            // the same at each question shown, by the question's number: Undo goes back to one of them
  var last = 0, undone = false, reply = false, layer = null, turning = 0;
  var may = [], was = null;   // the enemy's cards that answer the question; was: { text, uids, picked }, the question as it last stood
  function I() { return window.S45_IN; }
  function on() { return !!(window.S45 && S45.on()); }
  function set(n) { named = n; draw(); }

  /* does this line begin something else than the card at work? The price of a Response is part of it; every other price is the next card's */
  function begins(fx, f) {
    if (/^(step|round|phase)$/.test(fx.kind || "") || fx.kind === "ability" || fx.kind === "attack") return true;   // the line of an Action carries this mark itself; a bonus does not
    if (f.kind === "paid") return !reply;
    return /^(played|track_put|attacked|passed|h_hour|canceled|track_canceled)$/.test(f.kind || "") || f.kind === "revealed" && /^(to_attack|in_command)$/.test(f.how || "");
  }
  if (window.SSHooks) SSHooks.on("frame", function (d) {
    if (!on()) { if (named || may.length) { may = []; was = null; set(null); } return; }
    var fr = d.frame || {}, fx = fr.fx || {}, f = fx.fact || {};
    if (fr.n <= last) { at = {}; named = was = null; } last = fr.n;   // another game
    if (fx.kind === "undo") { undone = true; return set(null); }
    if (f.how === "named" && f.targets) {
      reply = false; may = []; was = null;   // the choice is whole: the next card that asks in the same words begins anew
      set({ card: f.card, seat: f.seat, uids: f.targets.slice() }); var e = document.getElementById("s45Loud"); if (e && f.seat === 1) e.classList.remove("on");
      if (!d.skipping && f.targets.length) d.wait(f.seat === 1 ? 2.2 : 1.4); return;
    }
    if (!named) return;
    if (f.kind === "no_target" && f.targets) { if (!d.skipping) d.wait(2.2); return set({ card: named.card, seat: named.seat, uids: named.uids.filter(function (u) { return f.targets.indexOf(u) < 0; }) }); }
    if (begins(fx, f) || f.kind === "cover") return set(null);   // the card that steps in with GUARD is the defender from now on (9.4)
    if (f.kind !== "paid") reply = /^(reaction_played|reacted)$/.test(f.kind || "");
  });

  /* the enemy's cards that answer this question, and what he has picked for it: asked again in the same words, a card that could answer before and cannot now is the one he took */
  function choosing(p) {
    var M = p && p.kind === "target" ? I().maps() : null, v = I().G.view, foe = {}, now, old; if (!M || !v) { may = []; was = null; return; }
    v.bot.front.concat(v.bot.rear, v.bot.bases).forEach(function (u) { foe[u.uid] = 1; }); now = Object.keys(M.src).filter(function (u) { return foe[u]; });
    old = was && was.text === p.prompt ? was.picked.concat(was.uids).filter(function (u, i, a) { return foe[u] && now.indexOf(u) < 0 && a.indexOf(u) === i; }) : [];
    was = { text: p.prompt, uids: now, picked: old }; may = now;
  }
  /* a question has come: is it the card's own? */
  function asked(p) {
    if (undone) { undone = false; return set(at[p.n] || standing(p)); }
    if (named && (/^(action|arrange|deploy|maneuver|ready)$/.test(p.kind) || p.kind === "reaction" && !p.play)) set(null);
    if (!named && standing(p)) set(standing(p));
    at[p.n] = named;
  }
  /* M0-99: a question of a Response in use carries the cards that are aimed at. Their frames stand by it where no line of the play was heard: in a match opened at that question.
     M0-101: so does the question whether he responds at all */
  function standing(p) { var a = p.answers; return a && (a.by || p.kind === "reaction") && a.targets.length ? { card: a.card, seat: a.seat, uids: a.targets.map(function (t) { return t.uid; }) } : null; }

  // ---------------------------------------------------------------- the rings, drawn over the table and under every plate and sheet
  function box(uid) {
    var b = document.querySelector('#s19qBases .qB[data-s19base="' + uid + '"]'), r; if (b) { r = b.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, w: r.width, h: r.height, base: true, half: b.classList.contains("half"), side: b.classList.contains("own") ? "own" : "foe" } : null; }
    var o = (I().O() || {})[uid], q = o && o.alive !== false && window.S19Q ? S19Q.rect(o) : null; if (!q) return null;
    var c = window.S19Q_IN && S19Q_IN.camera, p = o.grp && o.grp.position, x = 0, y = 0;   // q is where the card comes to rest; while it glides, how far it still is
    if (c && p && (Math.abs(p.x - o.tx) > .01 || Math.abs(p.z - o.tz) > .01)) { var now = p.clone().project(c), end = p.clone(); end.x = o.tx; end.z = o.tz; end.project(c); x = (now.x - end.x) * innerWidth / 2; y = (end.y - now.y) * innerHeight / 2; }
    return { l: q.l + x, t: q.t + y, w: q.r - q.l, h: q.b - q.t, side: o.side };
  }
  function draw() {
    var uids = named && on() ? named.uids.slice() : [], rings, over = on() && window.S45T && S45T.aims ? S45T.aims() : null; if (over != null && uids.indexOf(over) < 0) uids.push(over); if (on() && was) was.picked.forEach(function (u) { if (uids.indexOf(u) < 0) uids.push(u); });
    /* M0-101: in an enemy attack the card under attack has the same frame, and the attacker its own, with ATTACKS: by the question's own facts (whom), for as long as it stands */
    var f = on() && window.S21P && I().live() ? S21P.fight(I().G.pend) : null; if (f) { uids = uids.filter(function (u) { return u !== f.src; }); if (uids.indexOf(f.dst) < 0) uids.push(f.dst); uids.push(f.src); }
    rings = uids.length; if (on()) may.forEach(function (u) { if (uids.indexOf(u) < 0) uids.push(u); });
    if (!layer) { if (!uids.length) return; layer = document.createElement("div"); layer.id = "s20nRings"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
    while (layer.children.length > uids.length) layer.removeChild(layer.lastChild);
    uids.forEach(function (u, i) {
      var e = layer.children[i], b = box(u); if (!e) { e = document.createElement("div"); e.innerHTML = "<i>TARGET</i>"; layer.appendChild(e); }
      if (e.dataset.uid !== u) e.dataset.uid = u; if (e.hidden !== !b) e.hidden = !b; if (!b) return; var atk = !!f && u === f.src, w = atk ? "ATTACKS" : "TARGET"; if (e.firstChild.textContent !== w) e.firstChild.textContent = w; e.className = (b.base ? "base " : "") + (b.half ? "half " : "") + (window.S21P && S21P.over(u) ? "pays " : "") + (i < rings ? atk ? "atk " : "" : "may ") + b.side;
      var s = "left:" + b.l.toFixed(1) + "px;top:" + b.t.toFixed(1) + "px;width:" + b.w.toFixed(1) + "px;height:" + b.h.toFixed(1) + "px"; if (e.s20n !== s) e.style.cssText = e.s20n = s;
    });
    if (uids.length && !turning) turning = requestAnimationFrame(function () { turning = 0; draw(); });
  }

  // ---------------------------------------------------------------- a game that cannot go on under this build's rules
  /* (pNote: a phone's line takes its words from there while no question waits.) only the rules' own refusal to play the answers again; any other error is shown by the page as it always was */
  function stopped(el) {
    var g = I().G; if (!/^ReloadDiffers: /.test(g.err || "")) return false; S45.hide();
    I().setPrompt(el, '<p class="instr" id="pNote">This game does not match this build\u2019s rules, so it can\u2019t go on. Start a new game.</p><div class="btns"><button data-s45="new">NEW GAME</button></div>', true); return true;
  }
  window.S45N = {
    prompt: function (el) { var g = I().G, p = g.pend; if (stopped(el)) return true; if (p && !g.playing && !g.busy && !g.replay) { asked(p); choosing(p); draw(); } else if (may.length) { may = []; draw(); } return false; },
    now: function () { return named; }, box: box, draw: draw, asks: function () { return { may: may.slice(), picked: was ? was.picked.slice() : [] }; }   // for the proofs, and for the lanes that stand the cards up
  };
})();
