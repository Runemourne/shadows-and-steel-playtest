/* Sprint 19, package S3n (ui-frontend, number 99_zzzz_s19g): mends from the three-round play of the sideways table.
   docs/plans/sprint19/briefs/Brief_S19_S3n_Play_Faults_v0.1.md. Acts only while the sideways table is on (S19A.on(), the switch
   ?sideways=1); with the switch off it draws nothing and changes nothing. With patches_99_zzzz_s19g_play.py and page/99_zzzz_s19g_play.css.

   1. (fault 2) At the Ready and Repair questions each card you may ready or repair carries its cost on its token, in the picture's top
      right corner ("1 SUPPLY"), read from the question's own options ("Pay N and ready X" / "Pay N and remove 1 damage from X", their
      meta.src the unit). The question's words say the cost is shown on each marked card (s19gWords).
   2. (fault 9) A Base tile's status word (DEVASTATED) fits whole: 11 px, then narrower letters down to 80 per cent, never cut.
   3. (fault 8) The raised hand: each card's PICK tab is put on its own card again whenever it has drifted (the cards are laid out after
      the tabs); when the cards do not all fit, a cue at the cut edge ("MORE ›" / "‹ MORE") shows the row scrolls, and the row scrolls by
      a sideways swipe (touch-action pan-x in the css) without choosing anything.
   4. (fault 11) More is hidden when it has nothing to open (the panel's words already show whole), and is told to a screen reader so.
   window.S19_ON counts each time this acts. S19G.info() tells a proof what is drawn and where. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  function G() { return (window.SS || {}).G || {}; }
  function on() { try { return !!(window.S19A && S19A.on()); } catch (e) { return false; } }
  function act() { window.S19_ON += 1; }
  var KEY = "";

  // ---- 1. the cost on each card the question lets you ready or repair
  function costs(p) {
    var out = {}; if (!p || (p.kind !== "ready_select" && p.kind !== "ready")) return out;
    (p.options || []).forEach(function (l, i) { var m = (p.meta || [])[i] || {}, c = /^Pay (\d+) and /.exec(String(l)); if (m.src && c) out[m.src] = +c[1]; });
    return out;
  }
  function costLayer() {
    var g = G(), p = g.pend && !g.over && !g.playing ? g.pend : null, cs = costs(p), el = document.getElementById("s19gCost");
    var ids = Object.keys(cs);
    if (!ids.length || !window.S19B || !S19B.info) { if (el && el.innerHTML) { el.innerHTML = ""; KEY = ""; } return; }
    act(); if (!el) { el = document.createElement("div"); el.id = "s19gCost"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); }
    var info = S19B.info().filter(function (o) { return o.side === "own" && o.type !== "base" && cs[o.uid] != null && o.r; });
    var key = (p.n || 0) + "|" + info.map(function (o) { return o.uid + ":" + cs[o.uid] + ":" + [o.r.l, o.r.t, o.r.r, o.r.b].map(Math.round).join(","); }).join(";");
    if (key === KEY && el.innerHTML) return; KEY = key;
    el.innerHTML = info.map(function (o) {
      var r = o.r, t = o.t || { h: r.b - r.t }, k = (r.b - r.t) / (t.h || (r.b - r.t)), nameH = t.h >= 56 ? 15 : 13;
      if (window.S19S && window.S19Q && S19Q.on()) return S19S.cost(o, cs[o.uid]);   /* Sprint 19 L2 */
      return '<b class="s19gC" data-uid="' + o.uid + '" style="right:' + Math.round(innerWidth - r.r + 3) + "px;top:" + Math.round(r.t + (1 + nameH) * k + 2) + 'px">' + cs[o.uid] + " SUPPLY</b>";
    }).join("");
  }

  // ---- 2. a Base tile's status word whole
  function baseWords() {
    Array.prototype.forEach.call(document.querySelectorAll(".s19bBase em"), function (e) {
      if (e.dataset.s19g === e.textContent + "|" + innerWidth) return; act();
      e.style.transform = ""; e.style.fontSize = "";
      var w = e.clientWidth, s = e.scrollWidth; if (s > w + .5 && w > 0) { var k = Math.max(.8, w / s); e.style.transform = "scaleX(" + k.toFixed(3) + ")"; e.dataset.s19gK = k.toFixed(3); } else e.dataset.s19gK = "1";
      e.dataset.s19g = e.textContent + "|" + innerWidth;
    });
  }

  // ---- 3. the raised hand: the PICK tabs on their own cards, and the scroll cue
  function handTabs() {
    var up = document.documentElement.classList.contains("s19cUp"), hand = document.getElementById("hand"), st = hand && hand.querySelector(".strip"), cue = document.getElementById("s19gCue");
    if (!up || !st) { if (cue) cue.className = ""; return; }
    act();
    var off = Array.prototype.some.call(st.querySelectorAll(".rdy"), function (t) { var im = st.querySelector('img[data-ix="' + t.dataset.ix + '"]'); return im && Math.abs(t.offsetLeft - (im.offsetLeft + 4)) > 2; });
    if (off && typeof window.placeTabs === "function") { try { window.placeTabs(st); } catch (e) { } }
    if (!st.dataset.s19g) { st.dataset.s19g = "1"; st.addEventListener("scroll", function () { handTabs(); }, { passive: true }); }
    if (!cue) { cue = document.createElement("div"); cue.id = "s19gCue"; cue.setAttribute("aria-hidden", "true"); cue.innerHTML = '<b class="l">\u2039 MORE</b><b class="r">MORE \u203a</b>'; hand.appendChild(cue); }
    var more = st.scrollWidth > st.clientWidth + 2, right = more && st.scrollLeft + st.clientWidth < st.scrollWidth - 2, left = more && st.scrollLeft > 2;
    cue.className = (right ? "r" : "") + (left ? " l" : "");
    st.setAttribute("aria-label", more ? "Your hand. More cards to the side: swipe to see them" : "Your hand");
  }

  // ---- 4. More only when it opens something
  function moreBtn() {
    var p = document.getElementById("prompt"), m = p && p.querySelector(".pmore"), b = p && p.querySelector(".pbody"); if (!m || !b) return;
    if (p.classList.contains("s19bOpen")) return;
    // what the panel holds beyond the instruction (the strip shows it whole): anything with words or a press, shown or scrolled out of sight
    var extra = Array.prototype.some.call(b.children, function (c) { return !c.classList.contains("instr") && c.getClientRects().length && (c.textContent || "").trim(); });
    var hid = b.scrollHeight > b.clientHeight + 2;
    var none = !extra && !hid;
    if (m.classList.contains("s19gNone") !== none) { act(); m.classList.toggle("s19gNone", none); }
  }

  // ---- 5. (fault 6) a question longer than the strip: it ends at the last whole word that fits, then "… MORE ▾"; a press shows it
  //      whole (as many lines as it needs, over the top of the field) and a second press shuts it. The strip's own words stay as they are
  //      (a screen reader hears them whole); this press lies over it.
  var QT = "", QTXT = "", QOPEN = false;
  function qStrip() {
    var st = document.getElementById("s19aStrip"), q = document.getElementById("s19gQ"), de = document.documentElement;
    var r = st && st.getClientRects().length ? st.getBoundingClientRect() : null, t = st ? (st.textContent || "").replace(/\s+/g, " ").trim() : "";
    var cut = !!(r && t && st.scrollWidth > st.clientWidth + 1);
    if (!cut) { if (q && !q.hidden) { q.hidden = true; de.classList.remove("s19gQ"); } QOPEN = false; QT = ""; QTXT = ""; return; }
    act();
    if (!q) { q = document.createElement("button"); q.type = "button"; q.id = "s19gQ"; q.hidden = true; document.body.appendChild(q);
      q.addEventListener("click", function (e) { e.stopPropagation(); act(); QOPEN = !QOPEN; QT = ""; qStrip(); }); }
    if (t !== QTXT) { QTXT = t; QOPEN = false; }   // a new question starts shut
    var key = t + "\u0001" + QOPEN + "\u0001" + Math.round(r.width) + "x" + Math.round(r.height);
    var cs = getComputedStyle(st);
    q.style.left = r.left + "px"; q.style.top = r.top + "px"; q.style.width = r.width + "px"; q.style.minHeight = r.height + "px";
    q.style.font = cs.font; q.style.color = cs.color; q.style.letterSpacing = cs.letterSpacing; q.style.padding = cs.padding;
    q.hidden = false; de.classList.add("s19gQ"); q.classList.toggle("open", QOPEN); q.setAttribute("aria-expanded", QOPEN ? "true" : "false");
    q.setAttribute("aria-label", QOPEN ? "Shut the whole question" : "Read the whole question");
    if (key === QT) return; QT = key;
    if (QOPEN) { q.innerHTML = ""; q.appendChild(document.createTextNode(t + " ")); var b0 = document.createElement("b"); b0.textContent = "LESS \u25b4"; q.appendChild(b0); return; }
    var w = t.split(" "), lo = 1, hi = w.length, best = 1;
    var fill = function (k) { q.innerHTML = ""; q.appendChild(document.createTextNode(w.slice(0, k).join(" ") + "\u2026 ")); var b = document.createElement("b"); b.textContent = "MORE \u25be"; q.appendChild(b); return q.scrollWidth <= q.clientWidth + 1; };
    while (lo <= hi) { var mid = (lo + hi) >> 1; if (fill(mid)) { best = mid; lo = mid + 1; } else hi = mid - 1; }
    fill(best);
  }

  function tick() { if (!on()) { var el = document.getElementById("s19gCost"), q = document.getElementById("s19gQ"); if (el && el.innerHTML) el.innerHTML = ""; if (q && !q.hidden) { q.hidden = true; document.documentElement.classList.remove("s19gQ"); } return; }
    try { costLayer(); } catch (e) { } try { baseWords(); } catch (e) { } try { handTabs(); } catch (e) { } try { moreBtn(); } catch (e) { } try { qStrip(); } catch (e) { } }
  setInterval(tick, 150);
  if (window.SSHooks) { SSHooks.on("pending", function () { setTimeout(tick, 0); }); SSHooks.on("frame", function () { setTimeout(tick, 0); }); }

  window.S19G = { info: function () {
    var R = function (e) { if (!e || !e.getClientRects().length) return null; var q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
    var cue = document.getElementById("s19gCue"), m = document.querySelector("#prompt .pmore");
    return { on: on(), placeTabs: typeof window.placeTabs, costs: Array.prototype.map.call(document.querySelectorAll("#s19gCost .s19gC"), function (c) { return { uid: c.dataset.uid, text: c.textContent, r: R(c) }; }),
      bases: Array.prototype.map.call(document.querySelectorAll(".s19bBase em"), function (e) { return { text: e.textContent, k: e.dataset.s19gK, px: parseFloat(getComputedStyle(e).fontSize), whole: e.scrollWidth * (+e.dataset.s19gK || 1) <= e.clientWidth + 1, r: R(e) }; }),
      cue: cue ? cue.className : "", cueR: R(cue && cue.querySelector(".r")), moreNone: !!(m && m.classList.contains("s19gNone")), more: R(m) };
  } };
})();
