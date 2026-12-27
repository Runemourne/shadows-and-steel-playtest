/* M0-34p (number 99_zzzz_s20n): a quiet ring round each card or Base that a card names, on both sides of the table, in the redesign's game only.
   99_zzzz_s19r_game.js calls S45N.prompt(el) each time it draws the question; the lines of the log come by the "frame" hook.
   A ring goes by the uid the rules send and by nothing else, so a face-down card is ringed and never named here.
   No line of the rules says that a card is done. Its rings go at the first of these: its cancel; a line that begins something else (begins, below);
   a question that is not its own (the round's own questions, and a Response to anything but this card). A target that has fallen out loses its ring at once. */
(function () {
  "use strict";
  var named = null;       // { card, seat, uids }: the card at work and what it names, as the table shown has it
  var at = {};            // the same at each question shown, by the question's number: Undo goes back to one of them
  var last = 0, undone = false, reply = false, layer = null, turning = 0;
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
    if (!on()) { if (named) set(null); return; }
    var fr = d.frame || {}, fx = fr.fx || {}, f = fx.fact || {};
    if (fr.n <= last) { at = {}; named = null; } last = fr.n;   // another game
    if (fx.kind === "undo") { undone = true; return set(null); }
    if (f.how === "named" && f.targets) {
      reply = false; set({ card: f.card, seat: f.seat, uids: f.targets.slice() }); var e = document.getElementById("s45Loud"); if (e && f.seat === 1) e.classList.remove("on");
      if (!d.skipping && f.targets.length) d.wait(f.seat === 1 ? 2.2 : 1.4); return;
    }
    if (!named) return;
    if (f.kind === "no_target" && f.targets) { if (!d.skipping) d.wait(2.2); return set({ card: named.card, seat: named.seat, uids: named.uids.filter(function (u) { return f.targets.indexOf(u) < 0; }) }); }
    if (begins(fx, f)) return set(null);
    if (f.kind !== "paid") reply = /^(reaction_played|reacted)$/.test(f.kind || "");
  });

  /* a question has come: is it the card's own? */
  function asked(p) {
    if (undone) { undone = false; return set(at[p.n] || null); }
    if (named && (/^(action|arrange|deploy|maneuver|ready)$/.test(p.kind) || p.kind === "reaction" && !p.play)) set(null);
    at[p.n] = named;
  }

  // ---------------------------------------------------------------- the rings, drawn over the table and under every plate and sheet
  function box(uid) {
    var b = document.querySelector('#s19qBases .qB[data-s19base="' + uid + '"]'), r; if (b) { r = b.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, w: r.width, h: r.height, base: true, side: b.classList.contains("own") ? "own" : "foe" } : null; }
    var o = (I().O() || {})[uid], q = o && o.alive !== false && window.S19Q ? S19Q.rect(o) : null; if (!q) return null;
    var c = window.S19Q_IN && S19Q_IN.camera, p = o.grp && o.grp.position, x = 0, y = 0;   // q is where the card comes to rest; while it glides, how far it still is
    if (c && p && (Math.abs(p.x - o.tx) > .01 || Math.abs(p.z - o.tz) > .01)) { var now = p.clone().project(c), end = p.clone(); end.x = o.tx; end.z = o.tz; end.project(c); x = (now.x - end.x) * innerWidth / 2; y = (end.y - now.y) * innerHeight / 2; }
    return { l: q.l + x, t: q.t + y, w: q.r - q.l, h: q.b - q.t, side: o.side };
  }
  function draw() {
    var uids = named && on() ? named.uids : [];
    if (!layer) { if (!uids.length) return; layer = document.createElement("div"); layer.id = "s20nRings"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
    while (layer.children.length > uids.length) layer.removeChild(layer.lastChild);
    uids.forEach(function (u, i) {
      var e = layer.children[i], b = box(u); if (!e) { e = document.createElement("div"); e.innerHTML = "<i>TARGET</i>"; layer.appendChild(e); }
      if (e.dataset.uid !== u) e.dataset.uid = u; if (e.hidden !== !b) e.hidden = !b; if (!b) return; e.className = (b.base ? "base " : "") + b.side;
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
    prompt: function (el) { var g = I().G, p = g.pend; if (stopped(el)) return true; if (p && !g.playing && !g.busy && !g.replay) asked(p); return false; },
    now: function () { return named; }, box: box   // for the proofs, and for the lanes that stand the cards up
  };
})();
