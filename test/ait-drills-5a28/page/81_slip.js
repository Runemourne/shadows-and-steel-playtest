// Sprint 10, the easy bot (ui-frontend, number 81; marks section 35, P1 and P2): the bot's mistake rate (rule bot_slip) goes to the
// engine with its strength, and the words for each strength are built from the two numbers, so they cannot go stale.
//   - A mission's level sends levels.<easy|medium|hard>.bot_slip (0 when absent) beside the bot_level page/80_ops.js sends.
//   - A Skirmish sends the pair (bot_level, bot_slip) for its strength from campaign/strengths.json; until that file loads, or if it does
//     not, the page sends what page/80_ops.js sent (bot_level 0, 1, 2) with bot_slip 0.
//   - Tutorials and a watched game are left as they are.
//   - The words: a pair of 0 and 0 keeps last night's words for its bot_level; a bot_slip above 0 says how often it picks at random
//     (second part, marks section 37 Q4: as a player would say it),
//     rounded to the nearest 1 in 10. One line a strength at 430 x 405 (listed in the hand-back for the reader).
// The session's part is session/81_slip.py (the slice's rules give way on bot_slip; the started game's bot_slip is read back).
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  // the words (shown to the player): last night's, for a bot that does not slip; and the shorter ones for a bot that does
  var W = {
    still: { 0: "looks ahead; always takes its best choice.", 1: "looks ahead like Hard; lesser pick half the time.", 2: "looks ahead like Hard; lesser pick whenever it can." },
    slips: { 0: "picks at random {r}, else its best.", 1: "picks at random {r}.", 2: "picks at random {r}, else lesser." },
    always: "picks at random for all but the marker move.",   // bot_slip 100, at any bot_level (the marker move never slips)
    rate: { under: "less than once in 10", once: "about once in 10", about: "about {n} times in 10", most: "nearly every time" }
  };
  var NAME = { easy: "Easy", medium: "Medium", hard: "Hard" }, BOT = { hard: 0, medium: 1, easy: 2 };
  function whole(v, lo, hi, dflt) { var n = Math.round(Number(v)); return isFinite(n) && v !== null && v !== "" ? Math.max(lo, Math.min(hi, n)) : dflt; }
  function pairOf(x, k) { x = x || {}; return { bot_level: whole(x.bot_level, 0, 2, BOT[k]), bot_slip: whole(x.bot_slip, 0, 100, 0) }; }
  function rate(s) { var n = Math.round(s / 10); return s < 10 ? W.rate.under : s < 15 ? W.rate.once : n >= 10 ? W.rate.most : W.rate.about.replace("{n}", n); }
  function line(k, pair) { var lv = pair.bot_level, s = pair.bot_slip;
    return NAME[k] + ": " + (s >= 100 ? W.always : s > 0 ? W.slips[lv].replace("{r}", rate(s)) : W.still[lv]); }

  // ---- a Skirmish's strengths, from campaign/strengths.json ----
  var STR = null;
  function strength(k) { return pairOf(STR && STR[k], k); }
  function sayStrengths() { var L = window.S80Level && window.S80Level.words; if (!L || !L.line || !STR) return;
    ["easy", "medium", "hard"].forEach(function (k) { L.line[k] = line(k, strength(k)); }); }
  try { fetch("campaign/strengths.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { STR = j || {}; sayStrengths(); refresh(); }, function () { }); } catch (e) { }
  function refresh() {   // the Play screen, if it is open: its strength line follows the file's words
    var h = document.querySelector(".s80step .hint"), b = document.querySelector('[data-set="level"] [aria-pressed="true"]');
    if (h && b && NAME[b.dataset.v]) h.textContent = line(b.dataset.v, strength(b.dataset.v)); }

  // ---- a mission's levels ----
  function missionPair(m, k) { var x = m && m.levels && m.levels[k]; return pairOf(x, k); }
  function current() { var st = document.querySelector("#s7ops .s7start"), id = st && st.dataset ? st.dataset.m : "";
    return window.S7OPS && window.S7OPS.byId ? window.S7OPS.byId(id) : null; }
  function sayMission(m, k) { var w = $("s80w"); if (w && m && NAME[k]) w.textContent = line(k, missionPair(m, k)); }
  function wrapBrief() { var O = window.S80Ops; if (!O || O.brief.s81) return !!O;
    var was = O.brief; O.brief = function (m, el) { was(m, el); try { sayMission(m, O.saved("mission")); } catch (e) { } }; O.brief.s81 = true; return true; }
  if (!wrapBrief()) document.addEventListener("DOMContentLoaded", wrapBrief);
  // after page/80_ops.js's own handler (registered first) has written last night's words: the mission's own
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#s7ops [data-s80lv]"); if (!b) return; sayMission(current(), b.dataset.s80lv); }, true);

  // ---- the start request (after page/80_ops.js's start hook, which sets bot_level and the level) ----
  if (window.SSHooks) SSHooks.on("start", function (d) { var r = d.request || {}; if (r.tutorial || r.spectate) return;
    var m = window.S7Mission && window.S7OPS && window.S7OPS.current && window.S7OPS.current();
    if (m && r.scenario && NAME[r.level]) { var p = missionPair(m, r.level);
      r.engine_rules = Object.assign({}, r.engine_rules || {}, { bot_level: p.bot_level, bot_slip: p.bot_slip }); return; }
    var S = window.SS && window.SS.set;
    if (S && S.mode === "bot" && NAME[r.level]) { var q = strength(r.level);
      r.engine_rules = Object.assign({}, r.engine_rules || {}, { bot_level: q.bot_level, bot_slip: q.bot_slip }); } });

  window.S81Slip = { line: line, pairOf: pairOf, strength: strength, missionPair: missionPair, words: W, loaded: function () { return !!STR; } };
})();
