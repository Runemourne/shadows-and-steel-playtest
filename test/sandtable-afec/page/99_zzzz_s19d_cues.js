/* Sprint 19, build package S3r (ui-frontend, number 99_zzzz_s19d): what each of your units can do now, on the field of the sideways table.
   docs/plans/sprint19/briefs/Brief_S19_S3r_Reasons_And_Cues_v0.1.md, marks 1 and 3; the build plan's part 3, row S3.

   1. The switch tells the session: while the sideways switch is on (S19A.chosen()), the start request carries s19d_why = 1, and the
      session (session/99_zzzz_s19d_why.py) then sends with each question the reasons as data (pending.why). With the switch off the
      request is untouched.
   2. The field's cues, read from the question's own option list (G.pend.meta: an option whose tag names a unit as src acts with it; one
      that lists it in sup uses it as a supporter), drawn over your tokens in a layer of their own (#s19dCues, no presses):
        can act now            full brightness, four corner brackets just outside the token (a shape, not colour alone)
        can only support       full brightness, a dashed edge just outside the token and a SUPPORT tag in the picture's top corner
        ready, no action now   the picture dimmed slightly (the name bar, the numbers, the state band and the damage chip are left
                               as drawn, so their contrast is the token's own)
        exhausted              nothing added: the token's own EXHAUSTED band shows it once
      The cues show at an Operations question and at any question whose options name one of your units; at any other question (deploy,
      the Force Marker, a discard) nothing is drawn. Only your own units get a cue; an enemy unit is never marked. They follow the list
      as it changes in place (a new question, a token moved) and are drawn again when it does. No movement: nothing here animates.
   window.S19_ON counts each time this acts; with the switch off it stays 0. S19D.info() tells a proof what is drawn and where. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  var KEY = "";
  function S() { return window.SS || {}; }
  function G() { return S().G || {}; }
  function act() { window.S19_ON += 1; }
  function chosen() { try { return !!(window.S19A && S19A.chosen()); } catch (e) { return false; } }
  function on() { try { return !!(window.S19A && S19A.on() && window.S19B && S19B.info); } catch (e) { return false; } }

  // ---- 1. the switch tells the session (after the position loader's own start hook, which rewrites the request: files load in sorted order)
  if (window.SSHooks) SSHooks.on("start", function (d) {
    if (!d || !d.request || d.request.tutorial || !chosen()) return;
    act(); d.request.s19d_why = "1";
  });

  // ---- 2. the cues
  function ownUnits(v) { var y = (v && v.you) || {}; return [].concat(y.front || [], y.rear || []); }
  function states(p, v) {
    var meta = (p && p.meta) || [], src = {}, sup = {}, any = false, mine = {};
    ownUnits(v).forEach(function (u) { mine[u.uid] = u; });
    meta.forEach(function (m) { if (!m) return; if (m.src && mine[m.src]) { src[m.src] = 1; any = true; } (m.sup || []).forEach(function (s) { if (mine[s]) { sup[s] = 1; any = true; } }); });
    if (!(p && (p.kind === "action" || any))) return null;
    var out = {};
    Object.keys(mine).forEach(function (uid) { var u = mine[uid];
      out[uid] = src[uid] ? "act" : sup[uid] ? "support" : u.ex ? "exhausted" : "idle"; });
    return out;
  }
  function layer() {
    var el = document.getElementById("s19dCues");
    if (!el) { el = document.createElement("div"); el.id = "s19dCues"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el);
      var say = document.createElement("p"); say.id = "s19dCuesSay"; document.body.appendChild(say); }
    return el;
  }
  // the token's parts as s19bDraw lays them out (patches_99_zzzz_s19b_units.py): the name bar on top, the numbers (and Durability's
  // segments) at the foot, the picture between; the state band at the picture's foot, the damage chip at its top left
  function parts(t, u) {
    if (t.f45) return { py: t.f45.head, pb: t.h - t.f45.foot, band: 0, chip: null };
    if (window.S19S && window.S19Q && S19Q.on()) { var z = S19Q.sizes(), a = Math.round(z.nm * 1.25) + 1, b = t.h - Math.round(z.val * 1.32); return { py: a, pb: b, band: t.states && t.states.length ? Math.min(Math.round(z.lab * 1.3), b - a) : 0, chip: null }; }   /* Sprint 19 L2: the new tile's own parts, so the dimming never covers a name or a number */
    var h = t.h, nameH = h >= 56 ? 15 : 13, numH = h >= 56 ? 18 : 15, segH = (t.dur > 0) ? 4 : 0;
    var py = 1 + nameH, pb = h - 1 - segH - numH, band = (t.states && t.states.length) ? Math.min(13, pb - py) : 0;
    return { py: py, pb: pb, band: band, chip: t.dmg ? { w: 8 + 7 * String(t.dmg).length + 6, h: 15 } : null };
  }
  /* M0-79: on the redesign's table a card that can act has one thin bright line round it, its two cut corners followed, and the small pointer above it. t: how the piece was
     drawn; x, y: where the piece begins in its box; w, h: its size on the screen */
  function edge(t, x, y, w, h) {
    var Z = window.S19Q.sizes(), d = Z.phone ? 1.2 : 1.8, c = (Z.phone ? 6 : 10 * Z.u) * w / t.w - d * .4, f = function (n) { return n.toFixed(2); };
    return '<svg class="s20yE" style="left:' + f(x) + "px;top:" + f(y) + "px;width:" + f(w) + "px;height:" + f(h) + 'px" viewBox="0 0 ' + f(w) + " " + f(h) + '"><path d="M' + f(-d) + " " + f(-d) + "H" + f(w - c) + "L" + f(w + d) + " " + f(c) + "V" + f(h + d) + "H" + f(c) + "L" + f(-d) + " " + f(h - c) + 'Z"/></svg>';
  }
  function draw() {
    var g = G(), p = g.pend && !g.over && !g.playing ? g.pend : null, v = g.view, st = p ? states(p, v) : null, el = document.getElementById("s19dCues");
    if (!on() || !st) { if (el && el.innerHTML) { el.innerHTML = ""; el.dataset.k = ""; KEY = ""; var s0 = document.getElementById("s19dCuesSay"); if (s0) s0.textContent = ""; } return; }
    act(); el = layer();
    var info = S19B.info().filter(function (o) { return o.side === "own" && o.type !== "base" && st[o.uid]; });
    var byUid = {}; ownUnits(v).forEach(function (u) { byUid[u.uid] = u; });
    var key = (p.n || 0) + "|" + info.map(function (o) { return o.uid + ":" + st[o.uid] + ":" + [o.r.l, o.r.t, o.r.r, o.r.b].map(Math.round).join(",") + ":" + (o.t ? o.t.w + "x" + o.t.h : ""); }).join(";");
    if (key === KEY && el.innerHTML) return; KEY = key;
    var h = "", n = { act: 0, support: 0, idle: 0, exhausted: 0 };
    info.forEach(function (o) {
      var s = st[o.uid], r = o.r, w = r.r - r.l, ht = r.b - r.t; n[s] += 1;
      var L = Math.floor(r.l), T = Math.floor(r.t), box = "left:" + L + "px;top:" + T + "px;width:" + (Math.ceil(r.r) - L) + "px;height:" + (Math.ceil(r.b) - T) + "px";   // the whole token inside the box, so a mark outside the box is outside the token
      if (s === "act") h += '<div class="s19dC act' + (window.S19S && S19S.tight && window.S19Q && S19Q.on() && S19S.tight(o) ? " s19sIn" : "") + '" data-uid="' + o.uid + '" style="' + box + '">' + (o.t && o.t.f45 ? edge(o.t, r.l - L, r.t - T, w, ht) : '<i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i>') + "</div>";
      else if (s === "support") {
        var t0 = o.t || { w: w, h: ht }, k0 = ht / (t0.h || ht), q0 = parts(t0, byUid[o.uid]);
        h += '<div class="s19dC sup" data-uid="' + o.uid + '" style="' + box + '"><b style="top:' + Math.round(q0.py * k0 + 2) + 'px">SUPPORT</b></div>';
      } else if (s === "idle" && o.t && !(window.S45 && S45.on && S45.on())) {   // the redesign: a Ready card with nothing to do keeps its full color, and only an Exhausted one is gray (M0-96)
        var t = o.t, q = parts(t, byUid[o.uid]), W = t.w, top = q.py + .5, bot = q.pb - q.band - .5;
        var exact = "left:" + r.l.toFixed(2) + "px;top:" + r.t.toFixed(2) + "px;width:" + w.toFixed(2) + "px;height:" + ht.toFixed(2) + "px";   // the token's own box, unrounded
        if (bot - top < 2) return;
        // the dimmed picture: one path with the damage chip left out (even-odd), in the token's own pixels, scaled to its box
        var d = "M0 " + top + "H" + (t.f45 ? t.f45.pw : W) + "V" + bot + "H0Z";
        if (q.chip) d += "M2 " + (top + 2) + "h" + q.chip.w + "v" + q.chip.h + "h-" + q.chip.w + "Z";
        h += '<svg class="s19dC idle" data-uid="' + o.uid + '" style="' + exact + '" viewBox="0 0 ' + W + " " + t.h + '" preserveAspectRatio="none"><path fill-rule="evenodd" d="' + d + '"/></svg>';
      }
    });
    el.innerHTML = h; el.dataset.k = key;
    var say = document.getElementById("s19dCuesSay");
    if (say) say.textContent = "Your units: " + n.act + " can act now, " + n.support + " can only support, " + n.idle + " ready with no action now, " + n.exhausted + " exhausted.";
  }
  function tick() { try { if (chosen()) draw(); } catch (e) { } }
  setInterval(tick, 120);
  if (window.SSHooks) { SSHooks.on("pending", function () { setTimeout(tick, 0); }); SSHooks.on("frame", function () { setTimeout(tick, 0); }); SSHooks.on("over", function () { setTimeout(tick, 0); }); }

  window.S19D = {
    states: function () { var g = G(); return g.pend ? states(g.pend, g.view) : null; },
    info: function () {
      var el = document.getElementById("s19dCues"), out = [];
      if (el) Array.prototype.forEach.call(el.querySelectorAll(".s19dC"), function (c) { var r = c.getBoundingClientRect(); out.push({ uid: c.getAttribute("data-uid"), cue: c.getAttribute("class").replace("s19dC ", ""), r: { l: r.left, t: r.top, r: r.right, b: r.bottom } }); });
      var say = document.getElementById("s19dCuesSay");
      return { on: on(), key: el ? el.dataset.k || "" : "", cues: out, states: window.S19D.states(), say: say ? say.textContent : "" };
    }
  };
})();
