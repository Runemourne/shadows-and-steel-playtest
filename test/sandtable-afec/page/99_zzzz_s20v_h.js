/* Sprint 20, package M0-89 (ui-frontend, number 99_zzzz_s20v_h): faults from a playtester's match, in the redesign's game only (S45.on()).
   1 a choice that would find nothing to do is dimmed and wears its reason; a press on it says the reason and sends nothing.
   The page is told by the rules' own rehearsal of that answer (page_45r.py, finds_nothing): idle, the reason in words; shut, it is not sent. */
(function () {
  "use strict";
  var H = window.S45VH = {};
  function G() { return window.SS && SS.G; }
  function esc(s) { return S45.esc(s); }
  H.on = function () { return !!(window.S45 && S45.on()); };
  function told(i) { var p = G() && G().pend; return p && (p.x || [])[i] || {}; }

  // ---------------------------------------------------------------- 1 a choice that can do nothing
  H.why = function (i) { return told(i).idle || ""; };
  H.shut = function (i) { return !!told(i).shut; };
  /* what its button is given: a class and the state a screen reader tells; and the reason, under its words */
  H.cls = function (i) { return H.shut(i) ? " s20vIdle" : ""; };
  H.aria = function (i) { return H.shut(i) ? ' aria-disabled="true"' : ""; };
  H.reason = function (i) { var w = H.why(i); return (aimedAt(i) ? '<em class="s20vTg">TARGET</em>' : "") + (w ? '<em class="s20vWhy">' + esc(w) + "</em>" : ""); };
  /* M0-99: in the list of a Response's question, the card that is aimed at has the word its frame has on the table */
  function aimedAt(i) { var p = G().pend, a = p && p.answers, m = p && (p.meta || [])[i]; return !!(a && a.by && m && a.targets.some(function (t) { return t.uid === m.src || t.uid === m.dst; })); }
  function answerOf(b) { var d = b.dataset, m = /^go\|(\d+)\|/.exec(d.s45t || "") || /^pick\|(\d+)$/.exec(d.s || ""); return m ? +m[1] : d.i != null ? +d.i : null; }
  addEventListener("click", function (e) {
    var b = H.on() && e.target.closest && e.target.closest('#prompt [data-i],[data-s^="pick|"]'); if (b && H.stops(b)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  /* true when the answer of this button is not sent; the reason is then said where he pressed */
  H.stops = function (b) {
    var i = answerOf(b), w; if (i == null || !H.on() || !H.shut(i)) return false; w = H.why(i) + ".";
    if (b.dataset.s) { b.classList.remove("s20vSaid"); void b.offsetWidth; b.classList.add("s20vSaid"); }   // in the list the reason stands on the row itself
    else if (b.dataset.s45t) S45T.says(w); else S45.saysWhy(w);
    aloud(w); return true;
  };

  // ---------------------------------------------------------------- 2 who can GUARD the attack he aims
  /* told with each attack (x.guards: page_45r.py, who_can_guard): Ready, face up units only, each with the battle as it would then be. Over a target, or once it is
     named, only those that can GUARD that target; else every one that can GUARD some target of his. add(uid, rows) puts the rows on the piece */
  var PT = { x: -1, y: -1 };
  ["pointermove", "pointerdown"].forEach(function (k) { addEventListener(k, function (e) { PT = { x: e.clientX, y: e.clientY }; }, true); });
  /* what a sign says of an attacker that its own text sends to the Ash Heap after the attack */
  H.spent = function () { return "YOURS: ASH HEAP"; };   // it is not lost in the fight, and costs no Homefront
  function trade(g, ash) { var gone = ": DESTROYED"; if (innerHeight < 520) return [S45T.side(true, g.destroyed ? "DESTROYED" : "", g.hits.join("+")), S45T.side(false, g.own_lost ? "DESTROYED" : ash ? "ASH HEAP" : "", g.spared ? 0 : g.back)]; return [["TAKES " + g.hits.join("+") + (g.destroyed ? gone : ""), g.destroyed ? "x" : ""], [ash && !g.own_lost ? H.spent() : g.spared ? "YOURS 0" : "YOURS " + g.back + (g.own_lost ? gone : ""), g.own_lost || ash ? "x" : ""]]; }
  H.guards = function (idx, box, signs, add) {
    var p = G().pend, first = {}, over = null, by = {}, named = {};
    idx.forEach(function (i) { var m = p.meta[i], r; if (m.t !== "attack" || !p.x[i].guards) return; named[m.dst] = 1; if (first[m.dst] == null) first[m.dst] = i; r = box(m.dst); if (r && PT.x >= r.l && PT.x <= r.l + r.w && PT.y >= r.t && PT.y <= r.t + r.h) over = m.dst; });
    Object.keys(first).forEach(function (d) { if (over && d !== over) return; p.x[first[d]].guards.forEach(function (g) { var w = trade(g, S45T.spent(p.meta[first[d]].src)), k = JSON.stringify(w); if (!by[g.uid]) by[g.uid] = { rows: w, k: k }; else if (by[g.uid].k !== k) by[g.uid].k = ""; }); });
    Object.keys(by).forEach(function (u) {
      var s = signs.filter(function (q) { return q.uid === u; })[0], t = by[u];
      /* a unit he cannot name, only be stopped by, is never taken for a target: its sign begins with CAN GUARD and says what that costs him, no more.
         On a target the trade is told once, as it stands there; the mark itself is then its last row (a drawn shield on a phone: F.lay) */
      if (!s) return add(u, [["CAN GUARD", "gh"]].concat(t.k ? [t.rows[1]] : []));
      s[1] = s[1].concat(!t.k || JSON.stringify(s[1].slice(0, 2)) === t.k ? [] : [["GUARD: " + t.rows[0][0], "g"], [t.rows[1][0], "g"]], [["CAN GUARD", "g"]]);
    });
  };
  /* a target of his that can GUARD another one: only there a phone draws the shield, and says what it stands for */
  H.any = function (idx) { var p = G().pend, l = idx.filter(function (i) { return p.meta[i].t === "attack"; }); return l.some(function (i) { return (p.x[i].guards || []).some(function (g) { return l.some(function (k) { return p.meta[k].dst === g.uid; }); }); }); };
  /* who can GUARD, a name each; of two units of one name, the slots, and one line where the trade is the same (M0-99) */
  H.guardWords = function (x, short) {
    var l = [], times = {};
    (x.guards || []).forEach(function (g) {
      var n = S45.short(g.name), w = short(g), r = l.filter(function (r) { return r.n === n && r.w === w; })[0];
      times[n] = (times[n] || 0) + 1; if (r) r.at.push(g.uid); else l.push({ n: n, w: w, at: [g.uid] });
    });
    return l.map(function (r) { var at = times[r.n] > 1 ? slots(r.at) : ""; return r.n + (at ? " (" + at + ")" : "") + " can GUARD: " + (/^deals/.test(r.w) ? "yours then " : "") + r.w; }).join(" \u00b7 ");
  };
  function slots(uids) {
    var rows = {}; if (!window.S20P || !S20P.on()) return "";
    uids.forEach(function (u) { var m = /^(.*), slot (\d+)$/.exec(S20P.where(u) || ""); if (m) (rows[m[1]] = rows[m[1]] || []).push(+m[2]); });
    return Object.keys(rows).map(function (k) { var n = rows[k].sort(), z = n.pop(); return k + (n.length ? ", slots " + n.join(", ") + " and " + z : ", slot " + z); }).join("; ");
  }
  function aloud(w) {
    var e = document.getElementById("s20vAloud"); if (!e) { e = document.createElement("div"); e.id = "s20vAloud"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    e.textContent = ""; setTimeout(function () { e.textContent = w; }, 60);
  }
})();
