/* Sprint 20, package M0-88b (ui-frontend): the redesign's phone: every word of the table at 14 px or more, the Text size setting on the table's own
   words, the Mission Track as the cards that are coming, and what each Base paid, on the Base. Only a 4.5R game in the new look: S45.on().
   S20VB.fit() is called at the end of the table's place() (99_zzzz_s19q_table.js); S20VB.paid() by paid() in 99_zzzz_s19r_game.js. */
(function () {
  "use strict"; if (!window.S19Q || !window.S45) return;
  var V = window.S20VB = {}, DE = document.documentElement, KEY = "", $ = function (i) { return document.getElementById(i); };
  /* every word this file puts on the screen (docs/plans/sprint20/words/redesign_m88b_words.json) */
  var W = V.words = { to: ["ROUNDS TO", "H-HOUR"], none: ["MISSION TRACK", "NO CARDS"], say: "No cards on the Mission Tracks." };
  function on() { return !!(S45.on && S45.on() && S19Q.on && S19Q.on()); }
  /* the Text size setting. The browser hands --ts back as a sum in words ("calc(1 * 2)"), not as a number: its two numbers are read instead */
  function ts() { var c = getComputedStyle(DE), n = function (k) { return parseFloat(c.getPropertyValue(k)) || 1; }; return Math.max(1, Math.min(2, n("--ui") * n("--tsz"))); }
  function put(k, z) { DE.style.setProperty(k, z + "px"); }
  function width(e) { return e ? e.getBoundingClientRect().width : 0; }
  V.ts = ts; if (S45.wanted) DE.classList.add("s20vW");   /* the redesign's own menu, before a match */
  /* the sizes a phone starts from: 14 px and more, more with the Text size setting, as far as a plate of 44 px takes two rows */
  V.sizes = function (f) { var k = ts(), z = function (most) { return Math.min(most, Math.round(14 * k)); }; f.lab = 14; f.nm = 14; f.val = 14; f.num = 15; f.ctl = z(17); return f; };

  // ---------------------------------------------------------------- the plates at the top and the foot
  /* the enemy's counts and yours as large as the setting asks while the Track keeps the room its cards need, and never under 14 px */
  V.fit = function (P, L) {
    var p = on() && L && L.phone, tr = $("mtrack"); DE.classList.toggle("s20vP", !!p); DE.classList.toggle("s20vC", !!(on() && L && !L.phone)); if (tr && on()) { paint(tr); keepTrack(tr); } if (!p) { KEY = ""; return; }
    var fo = $("foe"), me = document.querySelector("#you .s19bC"), k = ts(); if (!tr || !fo) return; tag(tr);
    var chips = Array.prototype.reduce.call(tr.querySelectorAll(".ms.s45t"), function (n, m) { return n + Math.max(1, .5 + .5 * m.querySelectorAll("span").length); }, 0), key = [k, innerWidth, innerHeight, L.l, L.r, chips, fo.textContent, me && me.textContent, P && P.bases.map(function (q) { return q.b.uid + q.h + q.b.sup + q.b.dmg; })].join("|");
    if (key !== KEY) {
      KEY = key; var most = Math.min(17, Math.round(14 * k)), z, pw = k > 1.2 ? 178 : 160, room = 0, need = chips ? chips * 40 + 12 : 104, lab = document.querySelector("#mtrack .s20vT"); put("--b-pw", pw);
      for (z = most; z >= 14; z--) { put("--b-lab", z); put("--b-num", z + 1); room = L.r - 52 - width(fo) - 8 - (L.l + pw + 8); if (room >= need) break; }
      put("--b-tz", Math.min(most, 16)); tr.classList.add("s20vL"); var full = (lab ? Math.max(lab.scrollWidth, Math.ceil(width(lab))) : 70) + 9 + chips * 48 + 14; if (full > room) tr.classList.remove("s20vL"); put("--b-trw", Math.round(Math.max(44, Math.min(room, chips && full > room ? chips * 48 + 14 : full))));
      for (z = most; z >= 14; z--) { put("--b-lab2", z); put("--b-num2", z + 1); if (width(me) <= 232) break; }
      basesFit(P, most);
    }
  };
  /* the page fits the words of an answer one button at a time, down to 13 px: 14 is the least here */
  V.floor = function (all) { var z = Math.min(17, Math.round(14 * ts())); all.forEach(function (b) { if (parseFloat(getComputedStyle(b).fontSize) >= 14) return; b.style.setProperty("font-size", z + "px", "important"); if (z > 14 && b.scrollWidth > b.clientWidth + 1) b.style.setProperty("font-size", "14px", "important"); }); };
  /* the words of a Base's plate have the room they need; its picture has what is left, and never less than 22 px at the usual text size. The sizes are kept on the box of all four, which stays
     when the page writes the Bases anew, so a picture keeps its size while a move is told. What a Base paid ("15→14", three seconds) is not measured: that plate grows over its own picture, and nothing else moves */
  function basesFit(P, most) {
    var el = $("s19qBases"), all = Array.prototype.slice.call(document.querySelectorAll("#s19qBases .qB")), keep = ts() > 1.2 ? 6 : 22, z, ring = $("s45Ring"), told = ring ? ring.textContent : ""; if (!all.length) return; if (told) ring.textContent = "";
    for (z = Math.min(16, most); z >= 14; z--) { put("--b-base", z); if (all.every(function (b) { var p = b.querySelector(".p"); return p.offsetWidth <= b.offsetWidth - keep && p.offsetHeight <= b.offsetHeight + 1; })) break; }
    ["own", "foe"].forEach(function (s) { var l = all.filter(function (b) { return b.classList.contains(s); }), w = 0; if (!l.length) return; el.style.setProperty("--b-min-" + s, "0px"); l.forEach(function (b) { w = Math.max(w, b.querySelector(".p").offsetWidth); }); el.style.setProperty("--b-min-" + s, w + "px"); el.style.setProperty("--b-pic-" + s, Math.max(0, Math.min.apply(0, l.map(function (b) { return b.offsetWidth; })) - w) + "px"); });
    if (told) ring.textContent = told;
  }
  /* the released page writes the Mission Track anew when a card lands on it or leaves it: its words and paintings are put back before the next picture is drawn */
  var WATCHED = null;
  function keepTrack(tr) { if (!tr || tr === WATCHED || !window.MutationObserver) return; WATCHED = tr; new MutationObserver(function () { if (on() && !(DE.classList.contains("s20vP") && tr.querySelector(".s20vT")) && S19Q.plan && S19Q.sizes) V.fit(S19Q.plan(), S19Q.sizes()); }).observe(tr, { childList: true }); }

  /* the Contest's plate: its word, or crossed swords when the question needs the room (S20F.sayAt sets "short"). What a Condition adds is counted in; its line stands on a large screen,
     and here for a screen reader, with the Condition itself on the Mission Track */
  V.contest = function (c) {
    if (c.dataset.b88 || !c.firstChild || c.firstChild.nodeType !== 3 || !on()) return; var t = c.firstChild.nodeValue.split(" \u00b7 "); if (t.length < 3) return; c.dataset.b88 = "1"; c.setAttribute("aria-label", c.textContent.replace(/(\d)(YOUR|ENEMY)/, "$1. $2")); var s = document.createElement("span"); s.innerHTML = '<span class="sw"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l10 10M14 2L4 12M9.500 14.500l5-5M1.500 9.500l5 5"/></svg></span><span class="w">' + t[0] + " \u00b7 </span>" + t.slice(1).join(" \u00b7 "); c.replaceChild(s, c.firstChild);
  };

  // ---------------------------------------------------------------- the Mission Track
  /* each card on it wears its painting (the page looks for the released game's picture, and a card of the redesign has its own list) */
  function paint(tr) {
    var v = window.S19Q_IN && S19Q_IN.G().view, F = window.FACE45_PICTURES || {}; if (!v) return;
    Array.prototype.forEach.call(tr.querySelectorAll("[data-tr]"), function (c) { var t = (((+c.dataset.own ? v.you : v.bot) || {}).track || [])[+c.dataset.tr], u = t && F[t.key]; if (u && c.dataset.b88 !== u) { c.dataset.b88 = u; c.style.backgroundImage = 'url("' + u + '")'; } });
  }
  /* what the plate says beside its cards; the page's own words stay in it for a screen reader */
  function tag(tr) {
    var w = tr.querySelector(".ms.s45t") ? W.to : W.none, e = tr.querySelector(".s20vT"), h = "<b>" + w[0] + "</b><b>" + w[1] + "</b>"; if (!e) { e = document.createElement("u"); e.className = "s20vT"; tr.insertBefore(e, tr.firstChild); } if (e.innerHTML !== h) { e.innerHTML = h; KEY = ""; }
  }
  /* one target: a press anywhere on it opens the nearest card on it, whole; with no card on it one line says so. A card of the hand that may go there is let through */
  window.addEventListener("click", function (e) {
    if (!e.isTrusted || !on()) return; var m = e.target.closest && e.target.closest("#mtrack"); if (!m || m.classList.contains("can")) return; e.stopPropagation(); e.preventDefault(); var best = null, bd = 1e9;
    Array.prototype.forEach.call(m.querySelectorAll("[data-tr]"), function (c) { var r = c.getBoundingClientRect(), d = Math.hypot(e.clientX - Math.max(r.left, Math.min(r.right, e.clientX)), e.clientY - Math.max(r.top, Math.min(r.bottom, e.clientY))); if (r.width && d < bd) { bd = d; best = c; } });
    if (best && m.onclick) return m.onclick({ target: best, stopPropagation: function () { }, preventDefault: function () { } }); none(m);
  }, true);
  var noneT = 0;
  function none(m) {
    var e = $("s20vNone"), r = m.getBoundingClientRect(); if (!e) { e = document.createElement("div"); e.id = "s20vNone"; e.setAttribute("role", "status"); document.body.appendChild(e); } e.textContent = ""; e.textContent = W.say; e.style.left = Math.round(r.left) + "px"; e.style.top = Math.round(r.bottom + 6) + "px"; e.classList.add("on"); m.classList.add("s20vNo"); clearTimeout(noneT); noneT = setTimeout(function () { e.classList.remove("on"); m.classList.remove("s20vNo"); e.textContent = ""; }, 2200);
  }

  // ---------------------------------------------------------------- what a Base paid, on the Base, until his next press or three seconds, whichever is later
  var PRESS = 0, PAY = null, LAST = 3000;
  V.paid = function (e, ring, by, had, words) {
    e.className = "s20vSr"; e.innerHTML = "<p>" + words + "</p>"; if (!PAY || PAY.press !== PRESS) { if (PAY) clearTimeout(PAY.h); PAY = { press: PRESS, from: {} }; } var q = PAY; q.t = Date.now(); q.ring = ring; by.forEach(function (b) { if (!(b.uid in q.from)) q.from[b.uid] = had(b); });   // "14→13": what it held before this press, then what it holds
    ring.textContent = Object.keys(q.from).map(function (u) { var s = 'html.s45g #s19qBases .qB.own[data-s19base="' + u + '"]', n = s + " .v>span:nth-child(2)"; return s + "{outline:3px solid #ffd27a!important;outline-offset:-1px}" + n + "{gap:0!important}" + n + " svg{order:-1;margin-right:2px}" + s + ".half .v>span svg{display:none!important}" + n + '::before{content:"' + q.from[u] + '\u2192";color:#ffd27a}'; }).join("") + "html.s20vP .dmg.sup{visibility:hidden!important}";   // the rising "−2 Supply" says the same number a second time, over the row's label. A narrow plate (two Temporary Bases side by side) shows the numbers alone for these seconds: with its two small drawings the last one was cut
    clearTimeout(q.h); q.h = setTimeout(function () { if (PRESS > q.press) V.unpay(); }, LAST);
  };
  V.unpay = function () { if (!PAY) return; clearTimeout(PAY.h); PAY.ring.textContent = ""; PAY = null; };
  window.addEventListener("pointerdown", function () { PRESS += 1; if (PAY && Date.now() - PAY.t >= LAST) V.unpay(); }, true);

  // ---------------------------------------------------------------- his line over a lifted card: as large as the setting asks, while it ends above the first row of cards
  V.lineFit = function () {
    var e = $("s20tSay"), P = S19Q.plan && S19Q.plan(), L = S19Q.sizes && S19Q.sizes(); if (!e || !P || !L || !L.phone || !on()) return; e.style.removeProperty("font-size"); if (!e.textContent) return;
    var r = e.getBoundingClientRect(), z = parseFloat(getComputedStyle(e).fontSize), end = P.units.reduce(function (m, q) { var a = Math.max(r.left, q.l), b = Math.min(r.right, q.l + q.w); return q.side === "foe" && q.t + q.h > r.top && (b > a || q.t < r.bottom) ? Math.min(m, q.t) : m; }, L.h);
    while (z > 14 && e.getBoundingClientRect().bottom > end) { z = Math.max(14, z - 1); e.style.setProperty("font-size", z + "px", "important"); }
  };
  if (window.MutationObserver) { var host = null, mo = new MutationObserver(function () { V.lineFit(); }); setInterval(function () { var e = $("s20tSay"); if (e && e !== host) { host = e; mo.observe(e, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] }); V.lineFit(); } }, 200); }
})();
