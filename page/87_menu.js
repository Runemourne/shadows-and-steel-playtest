// Sprint 13, the menus, package H (ui-frontend, number 87; marks section 1, H1 to H8): the Main Menu's big button is the player's last
// started way to play, and OPERATION is no longer an entry of its own (the lead's words, 30 Nov 2026: "the Big button at the top ... was to
// allow the player to pickup on whatever their last selected activity or play mode was").
//   - What is "last started": the start request of a game (the page's "start" hook, after the operation screens and the AIT have marked
//     it): a drill or Basic Training is TRAINING, a mission is CAMPAIGN (its operation), any other game from the Play screen is SKIRMISH
//     (its forces, ground and choices). It is kept in this browser (ss.s87.last), else for this open page only.
//   - A browser with no such record (it played before this build, or never) starts from what it holds: CAMPAIGN if a mission has been won,
//     else SKIRMISH if the Play screen's strength choice is kept (ss.s80.level.skirmish), else TRAINING (a new player's page, as today).
//   - patches_87_menu.py asks top() from the Main Menu's own drawing (battle.js menuBody) and takes the OPERATION entry out of the
//     operation screens (page/30_ops.js); PLAY keeps its choice of CAMPAIGN and SKIRMISH (and any later choice) unchanged.
//   - One press: TRAINING opens the Training screen (the page's own button); CAMPAIGN opens the operation last played (the operation
//     screens' own functions); SKIRMISH opens the Play screen with the last Skirmish's choices put back.
// Another way to play (a later lane) adds itself with S87Menu.way(key, {label, line(rec), open(rec), from(request)}).
(function () {
  "use strict";
  var KEY = "ss.s87.last", MEM = { rec: null };
  // the words this file adds (listed in the hand-back for the reader); CAMPAIGN and SKIRMISH are read from the operation's own file first
  var W = {
    campaign: "CAMPAIGN", skirmish: "SKIRMISH", training: "TRAINING",
    next: "Next: {mission}", allWon: "every mission won",
    ait: "AIT: {count}",
    basic: "Basic Training: a 15-minute guided battle.",   // the page's own words (battle.js menuBody)
    more: "Basic Training, and more lessons as they come."            // the page's own words (battle.js menuBody)
  };
  var $ = function (id) { return document.getElementById(id); };
  function SET() { return (window.SS && window.SS.set) || {}; }
  function O() { return window.S7OPS; }
  function ops() { return (O() && O().ops && O().ops()) || []; }
  function opCopy(k) { var op = ops()[0]; return (op && op.copy && op.copy[k]) || ""; }
  function trained() { try { return !!localStorage.getItem("ss.trained"); } catch (e) { return false; } }

  // ---- the record ----
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && typeof v === "object" && typeof v.way === "string") return v; } catch (e) { } return MEM.rec; }
  function write(rec) { MEM.rec = rec; try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) { } }
  var WON = /^(decisive|pyrrhic|points)$/;
  // H5: a browser with no record starts from what it holds
  function first() {
    var won = null; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k !== "ss.s7ops.progress" && k.indexOf("ss.s7ops.progress.") !== 0) continue;
      var p = JSON.parse(localStorage.getItem(k) || "{}") || {}; if (Object.keys(p).some(function (m) { return WON.test(p[m]); })) { won = k; break; } } } catch (e) { }
    if (won) return { way: "campaign", key: won, first: true };
    var lv = null; try { lv = localStorage.getItem("ss.s80.level.skirmish"); } catch (e) { }
    if (lv) return { way: "skirmish", first: true };
    return { way: "training", course: "basic", first: true }; }
  function rec() { var r = read(); return r && WAYS[r.way] ? r : first(); }

  // ---- the operation a record names: by its file, else its progress key, else the first ----
  function opOf(r) { var a = ops(); if (!a.length) return null;
    return a.filter(function (o) { return r && r.op && o.file === r.op; })[0] || a.filter(function (o) { return r && r.key && (o.progress_key || "ss.s7ops.progress") === r.key; })[0] || a[0]; }
  function nextMission(op) { var S = O(), ms = (op && op.missions) || [], p = S && S.progressOf ? S.progressOf(op) : {};
    for (var i = 0; i < ms.length; i++) if (!WON.test(p[ms[i].id] || "")) return ms[i]; return null; }

  // ---- the ways to play: each its button's words, its line and its one press ----
  var WAYS = {
    training: { go: "train",
      label: function () { return W.training; },
      line: function (r) { var A = window.S83Ait, B = A && A.book && A.book(), ds = (B && B.drills) || [];
        if (r.course === "ait" && ds.length) { var done = A.done(), n = ds.filter(function (d) { return done.indexOf(d.id) >= 0; }).length;
          return W.ait.replace("{count}", A.words.count.replace("{n}", n).replace("{N}", ds.length)); }
        if (!trained()) return W.basic;
        return ds.length && A.words && A.words.menuLine ? A.words.menuLine : W.more; },
      from: function (q) { return q.ait ? { course: "ait", drill: q.ait } : q.tutorial ? { course: "basic" } : null; } },
    campaign: { go: "last",
      label: function () { return opCopy("campaign") || W.campaign; },
      line: function (r) { var op = opOf(r); if (!op) return "";
        var c = op.copy || {}, name = c.list_heading || op.name || "", m = nextMission(op), lab = (c.labels && c.labels.mission) || "MISSION";
        return name + " · " + (m ? W.next.replace("{mission}", lab + " " + m.number + ": " + m.title) : W.allWon); },
      open: function (r) { var S = O(), op = opOf(r); if (!S || !op || !S.show) return false; if (S.home) S.home(); S.use(op); S.showOperation(); return true; },   // its Back leads up to the Main Menu
      from: function (q) { var S = O(), m = window.S7Mission && S && S.current && S.current(); if (!m) return null; var op = S.op && S.op();
        return { op: op && op.file, key: op && (op.progress_key || "ss.s7ops.progress"), mission: m.id }; } },
    skirmish: { go: "last",
      label: function () { return opCopy("skirmish") || W.skirmish; },
      line: function (r, last) { var s = r.set; if (!s || !s.you || !s.bot) return last || ""; return s.you + " vs " + (window.Y99Random ? window.Y99Random.vs(s.bot, s.mode) : s.bot) + " · " + (s.terrain || "RANDOM MAP"); },   // the page's own form of the last set-up (battle.js menuBody)
      open: function (r) { var host = $("suBody"); if (!host) return false; put(r.set);
        var t = document.createElement("button"); t.dataset.go = "play"; t.dataset.s7pass = "1"; t.hidden = true; host.appendChild(t); t.click(); if (t.parentNode) t.remove(); return true; },   // the cover's own handler draws its Play screen, as CAMPAIGN's neighbour SKIRMISH does (page/30_ops.js)
      from: function (q) { var S = SET(); return { set: { you: S.you, bot: S.bot, terrain: S.terrain || "", first: S.first || "", mode: q.spectate ? "watch" : "bot", level: S.level, fd: S.fd, end: S.end, trial: S.trial } }; } }
  };
  var ORDER = ["training", "campaign"];   // asked in this order; the Play screen's own game (skirmish) is what is left
  // the last Skirmish's choices, put back where the build still offers them
  function put(s) { if (!s) return; var S = SET(), d = window.SS && window.SS.G && window.SS.G.setupData, cs = ((d && d.concepts) || []).map(function (c) { return c.name; }), ts = ((d && d.terrain) || []).map(function (t) { return t.name; });
    if (cs.indexOf(s.you) >= 0) S.you = s.you; if (cs.indexOf(s.bot) >= 0) S.bot = s.bot;
    if (s.terrain === "" || ts.indexOf(s.terrain) >= 0) S.terrain = s.terrain;
    ["first", "fd", "end", "trial", "level"].forEach(function (k) { if (typeof s[k] === "string") S[k] = s[k]; });
    if (s.mode === "watch" || s.mode === "bot") S.mode = s.mode; }

  // ---- the start of a game: hooks run in file order, so the operation screens (30) and the AIT (83) have marked the request ----
  function onStart(d) { var q = d.request || {}, G = window.SS && window.SS.G; if (G && G.replay) return;
    for (var i = 0; i < ORDER.length; i++) { var x = WAYS[ORDER[i]].from(q); if (x) { x.way = ORDER[i]; return write(x); } }
    var keys = Object.keys(WAYS).filter(function (k) { return ORDER.indexOf(k) < 0 && k !== "skirmish"; });   // a way added later asks before SKIRMISH
    for (var j = 0; j < keys.length; j++) { var y = WAYS[keys[j]].from && WAYS[keys[j]].from(q); if (y) { y.way = keys[j]; return write(y); } }
    var z = WAYS.skirmish.from(q); z.way = "skirmish"; write(z); }

  // ---- the Main Menu asks: {go, label, line, way} for its big button (patches_87_menu.py, battle.js menuBody) ----
  function top(o) { var r = rec(), w = WAYS[r.way]; var line = ""; try { line = w.line(r, o && o.last) || ""; } catch (e) { }
    return { go: w.go === "train" ? "train" : "last", label: w.label(r), line: line, way: r.way }; }
  // the line and words once the operations and the AIT's book have loaded (the menu may be drawn before them)
  function refresh() { var nav = document.querySelector("#suBody nav.mm:not(.lib)"), b = nav && nav.querySelector(":scope > .mprim"); if (!b) return;
    var t = top({ last: lastOf() }), l = nav.querySelector(":scope > .mline"), s = b.querySelector("span");
    if (b.dataset.way !== t.way) b.dataset.way = t.way;
    if (s && t.label && s.textContent !== t.label) s.textContent = t.label;
    if (l && t.line && l.textContent !== t.line) l.textContent = t.line; }
  function lastOf() { var S = SET(); return (S.you && S.bot ? S.you + " vs " + (window.Y99Random ? window.Y99Random.vs(S.bot, S.mode) : S.bot) : "") + " · " + (S.terrain || "RANDOM MAP"); }

  // ---- the one press of the big button when it is not TRAINING (TRAINING is the page's own data-go="train") ----
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest('#suBody nav.mm > .mprim[data-go="last"]'); if (!b) return;
    e.stopPropagation(); var r = rec(), w = WAYS[r.way]; if (w && w.open && w.open(r)) return;
    var p = document.querySelector('#suBody nav.mm [data-go="play"]'); if (p) p.click(); }, true);   // its screens not loaded yet: PLAY's own choice

  if (window.SSHooks) { SSHooks.on("start", onStart); SSHooks.on("menu", function () { refresh(); setTimeout(refresh, 0); }); }
  setInterval(refresh, 500);
  window.S87Menu = { top: top, record: rec, saved: read, first: first, words: W, key: KEY,
    way: function (k, def) { if (!k || WAYS[k] || !def || typeof def.label !== "function") return; WAYS[k] = Object.assign({ go: "last", line: function () { return ""; } }, def); } };
})();
