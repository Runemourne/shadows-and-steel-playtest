// Sprint 10, the night build, package N5 (ui-frontend, number 80): two operations, a mission's own lists, three strengths, the new ground.
// The operation screens stay page/30_ops.js's; patches_80_ops.py lets them hold several operations (each read from its own file named in
// campaign/index.json, each with its own progress) and calls this file for what is new:
//   - the list of operations, opened by the Main Menu's entry and by CAMPAIGN when there are two or more (with one, nothing changes);
//   - on a mission's order: the ground and its printed rule, and the strength (Easy, Medium, Hard; Medium first) beside START THE MISSION;
//   - on the Play screen, for "Play the bot": the bot's strength (Hard first, the bot as it was), said in words on a line of its own
//     under START THE GAME, beside the trial-rule line;
//   - on the start request (the night's contract, section 3): a mission's "lists", and engine_rules.bot_level (Hard 0, Medium 1, Easy 2),
//     with a level's own "scenario" keys, if the mission's "levels" block gives one, replacing the mission's own.
// The choice is remembered in the browser when it allows (ss.s80.level.mission, ss.s80.level.skirmish), else for this open page.
// Every word of an operation comes from that operation's file; the strength words are this file's (LEVEL below), for review.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  // the strength words: shown to the player (listed in the hand-back for review)
  var LEVEL = {
    order: { mission: ["easy", "medium", "hard"], skirmish: ["hard", "medium", "easy"] },
    name: { easy: "Easy", medium: "Medium", hard: "Hard" },
    // N14: in the engine report's own words, as the weaker bots are after N16 (docs/plans/Sprint_10_Night_Engine_v0.1.md, the N16
    // addendum: Medium and Easy keep Hard's look-ahead for their moves; Medium takes one of its next two best in half its other choices,
    // Easy one of its next three best whenever it has another)
    line: { hard: "Hard: looks ahead; always takes its best choice.", medium: "Medium: looks ahead like Hard; lesser pick half the time.", easy: "Easy: looks ahead like Hard; lesser pick whenever it can." },
    fair: "At any strength the bot sees only what its seat could.",
    rules: "RULES", rulesOn: "Table limit of 10 and Withdraw: on.", rulesOff: "Table limit of 10 and Withdraw: off for this mission.",
    label: "Difficulty", heading: "The bot’s strength", play: "The bot at {level}.", ground: "GROUND"
  };
  // the bot judges only what its seat could see when the build's rules set bot_fair (the night's trial rules do); read from the manifest
  var FAIR = false; try { fetch("gamefiles/manifest.json").then(function (r) { return r.json(); }).then(function (j) { FAIR = !!(((j.slice_page || {}).rules || {}).bot_fair); fairShow(); }, function () { }); } catch (e) { }
  function fairShow() { Array.prototype.forEach.call(document.querySelectorAll(".s80fair"), function (x) { x.hidden = !FAIR; }); }
  function fairP(cls) { return '<p class="' + cls + ' s80fair"' + (FAIR ? "" : " hidden") + ">" + esc(LEVEL.fair) + "</p>"; }
  var BOT = { hard: 0, medium: 1, easy: 2 }, FIRST = { mission: "medium", skirmish: "hard" }, MEM = {};
  function saved(k) { var v = null; try { v = localStorage.getItem("ss.s80.level." + k); } catch (e) { } v = v || MEM[k]; return BOT[v] != null ? v : FIRST[k]; }
  function keep(k, v) { if (BOT[v] == null) return; MEM[k] = v; try { localStorage.setItem("ss.s80.level." + k, v); } catch (e) { } }
  function O() { return window.S7OPS; }
  function ops() { return (O() && O().ops && O().ops()) || []; }
  function copyOf(op, k) { return (op && op.copy && op.copy[k]) || ""; }

  // ---- the list of operations ----
  function listName() { return copyOf(ops()[0], "campaign") || "CAMPAIGN"; }
  function backWord() { var b = $("suBack"); return b && (!b.dataset.up || b.dataset.up === "menu") ? b.textContent : "‹ Main Menu"; }
  function list() { var S = O(); if (!S) return; var fp = S.fromPlay();
    var h = '<div class="s7scroll"><div class="s7in">' + (fp ? '<button class="ghost s7back" data-s7="play">' + esc(copyOf(ops()[0], "play_back")) + "</button>" : '<button class="ghost s7back" data-s7="menu">' + esc(backWord()) + "</button>") +
      '<h2 class="s7t" id="s7h">' + esc(listName()) + '</h2><ul class="s7ms s80ops" aria-labelledby="s7h">';
    ops().forEach(function (op, i) { var ms = op.missions || [], p = S.progressOf(op), n = ms.filter(function (m) { return S.wonKey(p[m.id]); }).length;
      h += '<li><button class="s7m s7c' + (i === 0 ? " ready" : "") + '" data-s7="useop" data-op="' + i + '" aria-describedby="s80o' + i + '"><span class="s7mb"><b>' + esc(copyOf(op, "list_heading") || op.name) + "</b>" +
        '<span id="s80o' + i + '">' + esc(op.tagline || "") + (copyOf(op, "menu_line") ? " " + esc(copyOf(op, "menu_line")) : "") + "</span>" +
        '<span class="s7st s80won">' + esc(n + " of " + ms.length + " won") + '</span></span><i class="s7go" aria-hidden="true">→</i></button></li>'; });
    S.show(h + "</ul></div></div>", listName(), ".s80ops button"); }
  // the Main Menu's entry and CAMPAIGN's line name every operation (each its own menu_line); the entry's title stays the first operation's
  function words() { if (ops().length < 2) return; var first = ops()[0], all = ops().map(function (op) { return copyOf(op, "menu_line"); }).filter(Boolean).join(" ");
    var t = document.querySelector("#s7Op > span"); if (t && t.textContent !== copyOf(first, "menu_title")) t.textContent = copyOf(first, "menu_title");
    var l = $("md_s7op"); if (l && all && l.textContent !== all) l.textContent = all;
    var c = $("s7cl_campaign"); if (c && all && c.textContent !== all) c.textContent = all; }

  // ---- a mission's order: the ground's printed rule; the strength beside START THE MISSION ----
  function levelsOf(m) { var lv = (m && m.levels) || {}, out = {};
    ["easy", "medium", "hard"].forEach(function (k) { var x = lv[k] || {}; out[k] = { bot_level: x.bot_level != null ? +x.bot_level : BOT[k], scenario: x.scenario || null }; }); return out; }
  function grounds() { var d = window.SS && window.SS.G && window.SS.G.setupData; return (d && d.terrain) || []; }
  function groundRule(name) { var t = grounds().filter(function (x) { return x.name === name; })[0]; return t ? t.text : ""; }
  function brief(m, el) { if (!m || !el) return;
    var hd = el.querySelector(".s7oh"), lv = saved("mission");
    if (hd && m.terrain && !el.querySelector(".s80g")) { var rule = groundRule(m.terrain);
      hd.insertAdjacentHTML("beforeend", '<p class="s80g"><b>' + esc(LEVEL.ground) + "</b> " + esc(m.terrain) + (rule ? ": " + esc(rule) : "") + "</p>"); }
    if (hd && !el.querySelector(".s80r")) hd.insertAdjacentHTML("beforeend", '<p class="s80g s80r"><b>' + esc(LEVEL.rules) + "</b> " + esc(m.table_limit_and_withdraw === false ? LEVEL.rulesOff : LEVEL.rulesOn) + "</p>");
    if (hd && !el.querySelector(".s80w")) hd.insertAdjacentHTML("beforeend", '<p class="s80w" id="s80w" aria-live="polite">' + esc(LEVEL.line[lv]) + "</p>" + fairP("s80w"));
    if (hd && !el.querySelector(".s80note")) { var nt = noteOf(m, lv); hd.insertAdjacentHTML("beforeend", '<p class="s80w s80note" id="s80note" aria-live="polite"' + (nt ? "" : " hidden") + ">" + esc(nt) + "</p>"); }
    var go = el.querySelector(".s7foot .s7start"); if (!go || el.querySelector(".s80lv")) return;
    go.insertAdjacentHTML("beforebegin", '<div class="s80lv" role="group" aria-labelledby="s80lvL"><span id="s80lvL">' + esc(LEVEL.label) + "</span>" +
      LEVEL.order.mission.map(function (k) { return '<button type="button" class="ghost" data-s80lv="' + k + '" aria-pressed="' + (k === lv) + '" aria-describedby="s80w">' + esc(LEVEL.name[k]) + "</button>"; }).join("") + "</div>"); }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#s7ops [data-s80lv]"); if (!b) return; var k = b.dataset.s80lv; keep("mission", k);
    Array.prototype.forEach.call(document.querySelectorAll("#s7ops [data-s80lv]"), function (x) { x.setAttribute("aria-pressed", x === b); });
    var w = $("s80w"); if (w) w.textContent = LEVEL.line[k];
    var n = $("s80note"), m = window.S7OPS && window.S7OPS.byId && window.S7OPS.byId((document.querySelector("#s7ops .s7start") || {}).dataset ? document.querySelector("#s7ops .s7start").dataset.m : ""); if (n) { n.textContent = noteOf(m, k); n.hidden = !n.textContent; } }, true);
  // a mission's level may carry one plain line of what it changes in this mission ("note"); nothing is shown without one
  function noteOf(m, k) { var x = m && m.levels && m.levels[k]; return x && typeof x.note === "string" ? x.note.trim() : ""; }

  // ---- the Play screen: the bot's strength, Hard first ----
  function setLevel(SET) { if (BOT[SET.level] == null) SET.level = saved("skirmish"); else keep("skirmish", SET.level); return SET.level; }
  function section(SET, seg) { var lv = setLevel(SET);
    return '<section class="step s80step"><h2><i>4</i>' + esc(LEVEL.heading) + "</h2>" + seg("level", LEVEL.order.skirmish.map(function (k) { return [k, LEVEL.name[k]]; })) + '<p class="hint">' + esc(LEVEL.line[lv]) + "</p>" + fairP("hint") + "</section>"; }
  function line(SET) { return LEVEL.play.replace("{level}", LEVEL.name[setLevel(SET)]); }
  window.S80Level = { section: section, line: line, words: LEVEL, bot: BOT };

  // ---- the start request ----
  if (window.SSHooks) SSHooks.on("start", function (d) { var r = d.request || {}; if (r.tutorial) return;
    var m = window.S7Mission && O() && O().current && O().current();
    if (m && r.scenario) { var lv = saved("mission"), x = levelsOf(m)[lv];
      r.engine_rules = Object.assign({}, r.engine_rules || {}, { bot_level: x.bot_level });
      if (x.scenario) r.scenario = Object.assign({}, r.scenario || {}, JSON.parse(JSON.stringify(x.scenario)));
      if (m.lists) r.lists = JSON.parse(JSON.stringify(m.lists)); else delete r.lists;
      r.level = lv; return; }
    delete r.lists; var S = window.SS && window.SS.set;
    if (!r.spectate && S && S.mode === "bot") { r.engine_rules = Object.assign({}, r.engine_rules || {}, { bot_level: BOT[setLevel(S)] }); r.level = S.level; } });

  window.S80Ops = { fair: function () { return FAIR; }, list: list, listName: listName, brief: brief, levelsOf: levelsOf, saved: saved, words: LEVEL };
  try { new MutationObserver(words).observe(document.body, { childList: true, subtree: true }); } catch (e) { }
})();
