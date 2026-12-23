// Sprint 11, notes never sent (ui-frontend, number 84; marks section 9, K3). With patches_84_feedback.py, which calls the two functions
// below from battle.js's sendForm. Only on the playtest website (site.js), whose games and notes stay in this browser.
//   offer(root, g)  Provide Feedback opened on the Main Menu (no game on the table; g is the newest game kept in this browser): when other
//                   kept games have notes never sent (or added since that game was last sent), the panel says how many and offers, with
//                   one button that stays pressed, to send them too. With no such game the panel is as before.
//   after(...)      after a send that worked: the game sent is marked as sent with its count of notes; then, if the player pressed
//                   "Send them too", each such game goes as its own answer to the same form address with the same fields (the page's own
//                   payload, built for that game), one after the other, and each is marked as sent when its answer has gone. A game
//                   offered and not sent is marked with 0 notes sent, so it is still offered after this send's ss.lastSent.
// Which kept games count as unsent (only games with notes). A game this file has marked (ss.s84sent, kept in this browser) counts while it
// holds more notes than when it was marked. A game with no mark (kept before this build, or never sent) is judged by the page's own
// record of its last send, ss.lastSent (battle.js sets it on every send that worked since v0.20.2): it counts only if there is no
// ss.lastSent at all, or if the game was saved (savedAt) after it. So a returning tester's games sent before this build are not offered.
(function () {
  "use strict";
  var W = { more: "{n} more games kept in this browser have notes not yet sent.", one: "1 more game kept in this browser has notes not yet sent.",
            also: "Send them too", sent: "Also sent: {n} more.", failed: "Not sent: {n} more. Try again later." };
  var KEY = "ss.s84sent", MEM = {}, LIST = [];
  function marks() { try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && typeof v === "object") return v; } catch (e) { } return MEM; }
  function mark(id, n) { if (!id) return; var m = marks(); m[id] = { notes: n, at: new Date().toISOString() }; MEM = m; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { } }
  function lastSent() { try { return localStorage.getItem("ss.lastSent") || ""; } catch (e) { return ""; } }
  function unsent(id, n, saved) { var m = marks()[id]; if (!(n > 0)) return false; if (m) return n > (+m.notes || 0);
    var ls = lastSent(); return !ls || String(saved || "") > ls; }
  function db() { return window.SS_LOCALDB || null; }
  // a kept game, as Provide Feedback reads the newest one (battle.js gameNow, kept-game branch, as patched)
  function asGame(id, g) { var r = null; try { r = JSON.parse(g.record || "null"); } catch (e) { }
    return { record: r, notes: g.notes || [], tutorial: !!(r && r.tutorial), spectate: !!g.spectate, you: g.you, bot: g.bot, terrain: g.terrain, finished: g.finished, winner: g.winner, how: g.how,
             round: g.round, id: "", saved: g.savedAt, ait: r && r.ait && r.ait.title ? String(r.ait.title) : "", sid: id, noteCount: (g.notes || []).length }; }
  function others(g) { var d = db(), skip = g && g.sid; if (!d) return Promise.resolve([]);
    return d.collection("games").get().then(function (s) { return s.docs.filter(function (x) { var v = x.data() || {}; return x.id !== skip && unsent(x.id, (v.notes || []).length, v.savedAt); })
      .map(function (x) { return asGame(x.id, x.data()); }).sort(function (a, b) { return a.saved < b.saved ? -1 : a.saved > b.saved ? 1 : 0; }); }, function () { return []; }); }
  function offer(root, g) { LIST = []; var go = root && root.querySelector(".go2"); if (!go || (g && !g.sid) || !(window.SS && window.SS.site)) return;   // the Main Menu only
    others(g).then(function (l) { if (!l.length || !root.isConnected) return; LIST = l;
      var box = document.createElement("div"); box.className = "s84more"; box.innerHTML = '<p class="q" id="s84MoreQ"></p><div class="opt"><button class="ghost" data-s84="more" aria-pressed="false" aria-describedby="s84MoreQ"></button></div>';
      box.querySelector("p").textContent = l.length === 1 ? W.one : W.more.replace("{n}", l.length); box.querySelector("button").textContent = W.also;
      go.parentNode.insertBefore(box, go);
      box.querySelector("button").addEventListener("click", function (e) { e.stopPropagation(); var b = e.currentTarget; b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); }); }); }
  function after(root, g, payload, action) {
    if (g) mark(g.sid || g.id, (g.notes || []).length);
    // games offered but not sent keep a mark of 0 notes sent, so this send's ss.lastSent does not hide them next time
    var b = root && root.querySelector('[data-s84="more"]'); if (!b || b.getAttribute("aria-pressed") !== "true" || !LIST.length) { LIST.forEach(function (x) { if (!marks()[x.sid]) mark(x.sid, 0); }); return; }
    LIST.forEach(function (x) { if (!marks()[x.sid]) mark(x.sid, 0); });   // until each is sent (then marked with its notes)
    var list = LIST.slice(), ok = 0, bad = 0, st = root.querySelector(".st");
    var line = function () { if (!st) return; var t = (ok ? " " + W.sent.replace("{n}", ok) : "") + (bad ? " " + W.failed.replace("{n}", bad) : ""); st.dataset.s84 = t; };
    list.reduce(function (p, x) { return p.then(function () { var P = payload(x), form = new URLSearchParams(); P.pairs.forEach(function (y) { form.append(y[0], y[1]); });
      return fetch(action, { method: "POST", mode: "no-cors", body: form }).then(function () { ok++; mark(x.sid, x.noteCount); }, function () { bad++; }).then(line); }); }, Promise.resolve())
      .then(function () { if (st && st.dataset.s84) st.textContent += st.dataset.s84; var box = root.querySelector(".s84more"); if (box && !bad) box.remove(); LIST = []; }); }
  window.S84Send = { offer: offer, after: after, unsent: function () { return others(null); }, words: W };
})();
