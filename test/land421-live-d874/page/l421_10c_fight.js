// Land 4.2.1 on the live page (Sprint 17, package 10c): the 4.2.1 fight on the live table. Staged only with stage.py --land421
// (files named l421_*), so the released page never loads this file. Everything it draws comes from the session's state
// (session/l421_10c_fight.py) and the engine behind it. It calls the page's exported functions only (window.SS, window.CardFace,
// SSHooks); battle.js reaches it through patches_l421_10c_fight.py (window.L421C.panel and .reader).
//  1. The attached pair (sketch 03): on the table a Capability with an Enabler attached is drawn with the Enabler tucked under
//     it, its title and printed bonus showing on the edge below ("Field Repair +1 DUR"); it is one card on the table, so it
//     moves, exhausts and readies as one. The reader shows the Capability whole and the Enabler whole under it (sketch 04, the
//     two cards one under the other).
//  2. The fight panel (sketch 05): before FIRE, the attacker and the target side by side, each side's attack and range, the
//     damage each will take, Durability after, the ISR cost and one sentence; CANCEL returns to the choice. Against a face-down
//     card it shows only what the person may know.
//  3. The Response window (sketch 07): the panel names the attack and shows each Response the engine offers with its printed
//     line and cost; a Response is played the live page's way (its glowing card touched, then its move), Pass is a button.
//  4. The landing (sketch 06): when an exchange's damage lands, both numbers rise from the two cards in the same beat and one
//     line says what happened; the board shows both damages and the losses gone in the same frame (the session's frames).
//  5. The TARGET plates under a full row at 390 wide are made smaller, then staggered, so no two overlap.
(function () {
  "use strict";
  if (!window.SS || !window.CardFace) return;
  var C = window.L421C = { lands: [], panels: [], sel: {} };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function G() { return window.SS.G; }
  function l421() { var g = G(); return !!(g && g.info && g.info.build === "land421"); }
  function face(title) { var g = G(); return (g && g.faces && g.faces[title]) || null; }

  // ---- 1. the pair on the table, and in the reader
  var inner = window.CardFace.draw;
  window.CardFace.draw = function (u, S, o, pictures) {
    var p = u && u.l421pair;
    if (!p) return inner.apply(this, arguments);
    o = o || {};
    var top = Object.assign({}, u, { name: p.carrier }); delete top.l421pair;
    var draw = window.CardFace.draw;   // the outermost (the faces' art comes with it)
    if (o.hand || (S || 1) >= 2) return draw.call(this, top, S, o, pictures);   // the reader: the Capability whole (the Enabler under it, below)
    var c0 = draw.call(this, top, S, o, pictures), en = face(p.enabler);
    if (!en) return c0;
    var c1 = draw.call(this, Object.assign({}, en, { ex: !!u.ex }), S, { side: o.side }, pictures);
    var W = c0.width, H = c0.height, k = 0.8, c = document.createElement("canvas"); c.width = W; c.height = H;
    var g = c.getContext("2d");
    g.drawImage(c1, W * (1 - k), H * (1 - k), W * k, H * k);   // the Enabler, tucked under and down to the right
    g.drawImage(c0, 0, 0, W * k, H * k);                          // the Capability over it
    // the Enabler's visible edge: its title and its printed bonus
    var y0 = H * k + 2, hh = H - y0 - 2, x0 = W * (1 - k) + 2, ww = W - x0 - 2;
    g.fillStyle = "rgba(239,233,214,.96)"; g.fillRect(x0, y0, ww, hh);
    g.fillStyle = "#16191a"; g.textBaseline = "middle";
    var px = Math.max(8, Math.floor(hh * 0.36)); g.font = "600 " + px + "px " + (window.CardFace.BAR || "sans-serif");
    var t = p.enabler; while (px > 7 && g.measureText(t).width > ww - 8) { px--; g.font = "600 " + px + "px " + (window.CardFace.BAR || "sans-serif"); }
    g.fillText(t, x0 + 4, y0 + hh * 0.3);
    var bp = Math.max(9, Math.floor(hh * 0.46)); g.font = bp + "px " + (window.CardFace.BOO || "sans-serif");
    while (bp > 8 && g.measureText(p.bonus || "").width > ww - 8) { bp--; g.font = bp + "px " + (window.CardFace.BOO || "sans-serif"); }
    g.fillText(p.bonus || "", x0 + 4, y0 + hh * 0.72);
    return c;
  };
  C.reader = function (u) {
    var z = document.getElementById("zImg"), old = document.getElementById("l421cZ2"); if (old) old.remove();
    var old2 = document.getElementById("l421cZ2c"); if (old2) old2.remove();
    var p = u && u.l421pair; if (!z || !p) return;
    var en = face(p.enabler); if (!en) return;
    var cap = document.createElement("p"); cap.id = "l421cZ2c"; cap.className = "l421cZc";
    cap.innerHTML = "Attached: <b>" + esc(p.enabler) + "</b>" + (p.bonus ? " · " + esc(p.bonus) : "");
    var im = document.createElement("img"); im.id = "l421cZ2"; im.alt = p.enabler; im.className = "l421cZ2";
    try { im.src = window.SS.drawCard(Object.assign({}, en), 2.5).toDataURL(); } catch (e) { return; }
    z.parentNode.insertBefore(cap, z.nextSibling); z.parentNode.insertBefore(im, cap.nextSibling);
  };

  // ---- 2. the fight panel (the preview, sketch 05)
  function thumb(title, side) { var f = face(title); if (!f) return ""; try { return '<img class="l421xi" alt="" src="' + window.SS.drawCard(Object.assign({}, f, { side: side }), .6).toDataURL("image/jpeg", .85) + '">'; } catch (e) { return ""; } }
  C.panel = function (el, idx) {
    var g = G(), pend = g.pend, key = idx.join(","), pick = C.sel[key]; if (idx.indexOf(pick) < 0) pick = idx[0];
    var m = pend.meta[pick] || {}, x = m.l421x || {};
    var row = function (lab, a, b, ka, kb, hot) { return "<tr><th>" + lab + '</th><td data-k="' + ka + '"' + (hot === 1 ? ' class="hot"' : "") + ">" + a + '</td><td data-k="' + kb + '"' + (hot === 2 ? ' class="hot"' : "") + ">" + b + "</td></tr>"; };
    var h = '<div class="pvh"><p class="pve">Attack preview · both fire at once</p><h3>' + esc(x.attacker) + ' <span aria-hidden="true">▸</span><span class="sr"> attacks </span> ' + esc(x.hidden ? "Hidden card" : x.defender) + "</h3></div><div class=\"pvb l421x\">";
    if (idx.length > 1) h += '<div class="l421xs"><p>Choose how:</p>' + idx.map(function (i) { return '<button type="button" class="ghost' + (i === pick ? " on" : "") + '" data-x="' + i + '" aria-pressed="' + (i === pick) + '">' + esc(pend.options[i]) + "</button>"; }).join("") + "</div>";
    h += '<table class="l421xt"><tr><th></th><td class="you">' + thumb(x.attacker, "own") + "<b>YOU</b><span>" + esc(x.attacker) + '</span></td><td class="foe">' + (x.hidden ? "" : thumb(x.defender, "foe")) + "<b>ENEMY</b><span>" + esc(x.hidden ? "Hidden card" : x.defender) + "</span></td></tr>";
    if (x.hidden) {
      h += row("Attack (" + esc(x.band) + ")", x.deals, "?", "deals", "returns") + row("ISR cost", x.price, "–", "price", "none") + "</table>" +
        '<p class="res">Attacking a Hidden card reveals it. A decoy ends the attack; against a Capability, pay its Concealment and any range cost, or the attack ends.</p>';
    } else {
      var dmax = function (n, d) { return n + " / " + d; };
      h += row("Attack (" + esc(x.band) + ")", x.deals, x.returns + (x.choose ? "*" : ""), "deals", "returns") +
        row("Damage taken", x.returns, x.deals, "atk_takes", "def_takes") +
        row("Durability after", dmax(x.atk_after, x.atk_dur), dmax(x.def_after, x.def_dur), "atk_after", "def_after", x.def_gone || x.def_degraded ? 2 : x.atk_gone ? 1 : 0) +
        row("ISR cost", x.price, "–", "price", "none") + "</table>" + '<p class="res">' + esc(x.line) + "</p>" +
        (x.choose ? '<p class="pvs">* the largest of its profiles that may hit your card; the defender chooses which.</p>' : "");
    }
    if (x.ambush) h += '<p class="pvs">Ambush: pay its Deploy (' + x.supply + " Supply) to reveal it; +1 ATK.</p>";
    h += '<p class="pvs">' + ((x.supporters || []).length ? "With " + esc(x.supporters.join(" and ")) : "Alone, no supporters") + "</p>" +
      '<p class="pvs">A guard or a Response may still change these numbers.</p></div>' +
      '<div class="row pvf"><button class="ghost" id="pvX">Cancel</button><button class="primary" id="pvFire" data-i="' + pick + '">Fire</button></div>';
    el.className = "atk l421xp"; el.innerHTML = h; el.dataset.l421x = JSON.stringify({ i: pick, x: x });
    C.panels.push({ n: pend.n, i: pick, x: x });
    if (C.panels.length > 200) C.panels.shift();
  };
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("#preview button[data-x]"); if (!b) return;
    var g = G(), pv = g && g.pv; if (!pv) return;
    C.sel[pv.idx.join(",")] = +b.dataset.x;
    var el = document.getElementById("preview"), keep = el.style.cssText; C.panel(el, pv.idx); el.style.cssText = keep;
  });

  // ---- 3. the Response window (sketch 07): its own panel over the enemy half, under the status rows, down to the
  // table's centre line; the answers stay where the live page has them (the glowing cards, and Pass at the panel's foot)
  var respKey = "";
  function respTick() {
    var g = G(), p = g && g.pend, r = p && p.l421resp, el = document.getElementById("l421cResp");
    var on = !!(r && l421() && !g.playing && !(g.queue || []).length && !g.busy && document.getElementById("zoom").style.display !== "flex");
    if (!on) { if (el) el.style.display = "none"; respKey = ""; return; }
    if (!el) { el = document.createElement("div"); el.id = "l421cResp"; el.className = "l421r"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Response window"); document.body.appendChild(el); }
    var key = p.n + "|" + innerWidth + "x" + innerHeight;
    if (key !== respKey) {
      respKey = key;
      el.innerHTML = '<p class="l421rh">' + esc(r.head) + '</p><p class="l421rr why">' + esc(r.rule) + "</p>" +
        (r.offers || []).map(function (o) { return '<div class="l421ro" data-i="' + o.i + '">' + thumb(o.title, "own") + "<div><p><b>" + esc(o.title) + "</b> · " + esc(o.where) + " · " + esc(o.cost) + "</p><p>" + esc(o.line) + "</p></div></div>"; }).join("") +
        '<p class="l421rr">Glowing cards can act: tap one to read it and play its Response, or press Pass.</p>';
    }
    var top = document.getElementById("top"), tb = top ? top.getBoundingClientRect().bottom : 60, pr = document.getElementById("prompt"), pt = pr && pr.getClientRects().length ? pr.getBoundingClientRect().top : innerHeight;
    // over the enemy half only: down to the table's centre line (the route's own top, set by the page to the board's middle)
    var rt = document.getElementById("route"), mid = rt && parseFloat(rt.style.top) > 0 ? parseFloat(rt.style.top) : innerHeight * 0.5;
    if (innerHeight <= 500 && innerWidth >= 600 && side(el, tb, pr)) return;
    el.style.left = el.style.width = ""; el.style.right = "";
    el.style.top = Math.round(tb + 6) + "px"; el.style.maxHeight = Math.max(90, Math.round(Math.min(pt, mid) - tb - 12)) + "px"; el.style.display = "block";
  }
  // package 10k, K1: a phone on its side: the window takes the wider of the two strips beside the table's cards (left of them,
  // right of the Mission Track and above the prompt; or right of them, under the flag and menu buttons' row and above your
  // status rows or the prompt), so it is whole without scrolling and covers no card
  function side(el, tb, pr) {
    var objs = ((window.SS.fitInfo() || {}).objs || []).filter(function (o) { return o.r && o.r.b > tb && o.r.t < innerHeight; });
    if (!objs.length) return false;
    var L0 = Math.min.apply(null, objs.map(function (o) { return o.r.l; })), R0 = Math.max.apply(null, objs.map(function (o) { return o.r.r; }));
    var rect = function (id) { var e = document.getElementById(id); return e && e.getClientRects().length ? e.getBoundingClientRect() : null; };
    var mt = rect("mtrack"), me = rect("me"), pq = pr && pr.getClientRects().length ? pr.getBoundingClientRect() : null, tl = rect("tools");
    var top = Math.round(Math.max(tb, tl ? tl.bottom : 0) + 6);
    var floor = function (l, r) { var b = innerHeight; [pq, me].forEach(function (q) { if (q && q.left < r && q.right > l && q.top > top) b = Math.min(b, q.top); }); return b - 6; };
    var A = { l: (mt ? mt.right : 0) + 6, r: L0 - 8 }, B = { l: R0 + 8, r: innerWidth - 10 };
    [A, B].forEach(function (s) { s.b = floor(s.l, s.r); s.area = Math.max(0, s.r - s.l) * Math.max(0, s.b - top); });
    var s = A.area >= B.area ? A : B; if (s.r - s.l < 220) return false;
    el.style.right = "auto"; el.style.left = Math.round(s.l) + "px"; el.style.width = Math.round(s.r - s.l) + "px";
    el.style.top = top + "px"; el.style.maxHeight = Math.round(s.b - top) + "px"; el.style.display = "block";
    return true;
  }
  setInterval(respTick, 250);

  // ---- 4. the landing (sketch 06)
  var aim = null, landT = null;
  function rectOf(uid) { var o = (window.SS.fitInfo().objs || []).filter(function (q) { return q.uid === uid; })[0]; return o && o.r ? o.r : null; }
  function chip(r, n, cls) {
    var s = document.createElement("span"); s.className = "l421cHit " + cls; s.textContent = "−" + n;
    s.style.left = Math.round((r.l + r.r) / 2) + "px"; s.style.top = Math.round(r.t + (r.b - r.t) * .4) + "px"; return s;
  }
  function land(fr) {
    var box = document.getElementById("l421cLand"); if (!box) { box = document.createElement("div"); box.id = "l421cLand"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite"); document.body.appendChild(box); }
    var info = fr.l421c, hits = document.getElementById("l421cHits"); if (hits) hits.remove();
    hits = document.createElement("div"); hits.id = "l421cHits"; hits.setAttribute("aria-hidden", "true");
    var nums = (info.line.match(/deals (\d+) to/g) || []).map(function (s) { return +s.replace(/\D/g, ""); });
    if (aim && aim.dst && aim.src && nums.length === 2) { if (aim.rd) hits.appendChild(chip(aim.rd, nums[0], "a")); if (aim.rs) hits.appendChild(chip(aim.rs, nums[1], "b")); }
    document.body.appendChild(hits);
    box.textContent = info.line; box.style.display = "block";
    var top = document.getElementById("top"), tb = top ? top.getBoundingClientRect().bottom : 60; box.style.top = Math.round(tb + 6) + "px";
    C.lands.push({ line: info.line, chips: hits.children.length, at: Date.now() });
    clearTimeout(landT); landT = setTimeout(function () { box.style.display = "none"; if (hits) hits.remove(); }, 2600);
  }
  if (window.SSHooks && SSHooks.on) SSHooks.on("frame", function (d) {
    var f = d && d.frame; if (!f || !l421()) return;
    if (f.fx && f.fx.kind === "attack") aim = { src: f.fx.src, dst: f.fx.dst, rs: rectOf(f.fx.src), rd: rectOf(f.fx.dst) };
    if (f.l421c && f.l421c.step === "aim" && aim) { aim.rs = rectOf(aim.src) || aim.rs; aim.rd = rectOf(aim.dst) || aim.rd; }
    if (f.l421c && f.l421c.step === "land" && f.l421c.line) { if (d.skipping) { C.lands.push({ line: f.l421c.line, chips: 0, skipped: true }); return; } land(f); }
  });

  // ---- 5. TARGET plates that would overlap
  function plates() {
    var el = document.getElementById("tplates"); if (!el || el.dataset.l421c === el.dataset.k) return; el.dataset.l421c = el.dataset.k || "";
    var ts = Array.prototype.slice.call(el.children); if (ts.length < 2) return;
    var over = function () { for (var a = 0; a < ts.length; a++) for (var b = a + 1; b < ts.length; b++) { var A = ts[a].getBoundingClientRect(), B = ts[b].getBoundingClientRect(); if (A.left < B.right && B.left < A.right && A.top < B.bottom && B.top < A.bottom) return [a, b]; } return null; };
    for (var fz = 9; over() && fz >= 7; fz -= .5) ts.forEach(function (t) { t.style.fontSize = fz + "px"; t.style.padding = "1px 3px"; });
    var guard = 0, ov; while ((ov = over()) && guard++ < 12) { var t = ts[ov[1]]; t.style.top = Math.round(parseFloat(t.style.top) + t.offsetHeight + 1) + "px"; }
  }
  try { new MutationObserver(plates).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
})();
