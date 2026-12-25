// Sprint 18, package M2 (ui-frontend, number 40): one start-up service for every way into a one-player game
// (docs/plans/sprint18/Menus_And_Starting_A_Game_Map_v0.1.md, part 3a). Nothing a player sees changes, and the engine gets the request
// it got before (tools/parity/probe_start.js, the "before" and "after" in docs/plans/sprint18/m2_runs/).
//   The record: { kind: "skirmish" | "watch" | "basic" | "drill" | "mission", you, bot, terrain, first, seed, fd (hand at the end of the
//   round), end ("the game ends"), trial (table limit and Withdraw on), from (the screen it came from), mission (a campaign mission's
//   data, for "mission"), drill (an AIT drill's id, for "drill") }. SSStart.fromSet() makes one from the page's own choices (SET).
//   The service: SSStart.start(record, button) shows the loading screen (page/89_loading.js) and, a painted frame later, sends the
//   request; SSStart.begin(record, button) sends it at once (the Start button #pgo, which the loading screen has already put up).
//   Sending: the request is built from the record, each add-on's part is added (window.SSStartParts, in the order the add-ons load), and the
//   page's own start (patches_40_start.py: the music, "Setting up…" on the button, "/play/start", the table) sends it. The "start" hook
//   still fires inside it, so every listener still hears it; SSStart.current() is the record while it fires.
// A new way into a game is one record handed to SSStart.start. Two players (/two/start) do not come here.
(function () {
  "use strict";
  // an add-on that loads before this file gives its part by (window.SSStartParts = window.SSStartParts || []).push(fn); fn(record, request)
  var PARTS = window.SSStartParts = window.SSStartParts || [], CUR = null;
  function SET() { return (window.SS && window.SS.set) || {}; }
  function fromSet() { var S = SET();
    return { kind: S.mode === "train" ? "basic" : S.mode === "watch" ? "watch" : "skirmish", you: S.you, bot: S.bot, terrain: S.terrain, first: S.first,
      seed: S.seed || "", fd: S.fd, end: S.end, trial: S.mode === "bot" && S.trial === "1", from: S.screen || "" }; }
  function request(rec) { var P = window.SSStartPage, r;
    if (rec.kind === "basic") r = { tutorial: "basic" };
    else if (rec.kind === "drill") r = {};
    else { var t = rec.trial && P ? P.trialSettings() : {}; if (rec.trial) try { if (window.SS_REC) window.SS_REC("trial rules on: " + JSON.stringify(t)); } catch (x) { }
      r = Object.assign(t, { build: "", seed: rec.seed || "", spectate: rec.kind === "watch" ? "1" : "", you: rec.you, bot: rec.bot, terrain: rec.terrain, first: rec.first, concepts: "0", forced_discard: rec.fd, instant_end: rec.end }); }
    PARTS.forEach(function (p) { try { p(rec, r); } catch (e) { try { console.warn("SSStart: a part threw", e); } catch (x) { } } });
    return r; }
  function begin(rec, button) { var P = window.SSStartPage; if (!P) return;
    CUR = rec; try { return P.begin(request(rec), button || null); } finally { CUR = null; } }
  function start(rec, button) { var L = window.S89Load;
    if (L && L.press) return L.press(function () { return begin(rec, button); }, button);
    return begin(rec, button); }
  window.SSStart = { start: start, begin: begin, fromSet: fromSet, request: request, part: function (fn) { PARTS.push(fn); }, current: function () { return CUR; } };
})();
