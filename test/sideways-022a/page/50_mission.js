// Sprint 9 (ui-frontend, number 50): a campaign game says which mission it was. When a mission starts (page/30_ops.js's start hook
// has just set window.S7Mission and the request's scenario), its id and title go on the start request as "mission";
// session/50_mission.py keeps them, with the scenario, in the game's record, which is the feedback form's game code. The form's
// summary line names the mission (patches_50_r2_play.py, gameLine). A Skirmish, a watched game and Basic Training are as before.
// Sprint 18 M2: given as this file's part of the start-up record's request (page/40_start.js), in place of rewriting it in the start hook.
(function () {
  "use strict";
  (window.SSStartParts = window.SSStartParts || []).push(function (rec, r) { var m = rec.mission;
    if (rec.kind !== "mission" || r.tutorial || !r.scenario || !m || !m.id) { delete r.mission; return; }
    r.mission = { id: String(m.id), title: String(m.title || "") }; });
})();
