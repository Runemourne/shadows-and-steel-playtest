// Sprint 18, package M3 (ui-frontend, number 40): one list of named screens, for every screen outside a game
// (docs/plans/sprint18/Menus_And_Starting_A_Game_Map_v0.1.md, part 3b). Nothing a player sees changes: each screen is drawn by the file
// that drew it before, and the page's own Back buttons go where they went (tools/parity/probe_screens.js, docs/plans/sprint18/m3_runs/).
//   The list: each name with what it needs to open, where its Back goes (a name, or a function of the moment for the Skirmish set-up,
//   whose Back is PLAY's choice when the operations have loaded, as page/30_ops.js backUp says), and how it opens: a screen of the cover
//   by the cover's own lines (patches_40_screens.py, window.SSScreensPage.go), an overlay by its owner's function, or null where the
//   screen opens only from its own button or from a game (a panel, the two-player screens, the AIT's old overlay, the loading screen).
//   SSScreens.open(name, needs) opens one (true when it did); SSScreens.back() opens where the screen last opened by name goes back to;
//   SSScreens.list() is the list, for proofs. A new screen or menu entry is one line on LIST.
// The add-ons that moved between screens by clicking a hidden button (page/30_ops.js, 83_ait.js, 87_menu.js, 99_x_training.js,
// 99_zz_ways.js, 99_x_manual.js) call SSScreens.open in its place.
(function () {
  "use strict";
  function cover(go) { return function () { var P = window.SSScreensPage; return !!(P && P.go(go)); }; }   // the cover's own lines
  function ops(fn) { return function (need) { var O = window.S7OPS; if (!O || !O[fn]) return false; O[fn](need); return true; }; }   // page/30_ops.js
  function call(obj, fn) { return function (need) { var o = window[obj]; if (!o || !o[fn]) return false; o[fn](need); return true; }; }
  function skirmishBack() { var O = window.S7OPS, up = O && O.backUp && O.backUp("play"); return up ? "play" : "menu"; }
  var LIST = {
    menu:                { needs: "",             back: "",          open: cover("menu") },
    notice:              { needs: "",             back: "under",     open: null },   // the playtest notice: battle.js noticeGate, first visit
    notices:             { needs: "",             back: "under",     open: null },   // the bell
    feedback:            { needs: "",             back: "under",     open: call("SS", "showSend") },
    settings:            { needs: "",             back: "under",     open: cover("settings") },
    cards:               { needs: "",             back: "under",     open: call("SS", "showLibrary") },
    manual:              { needs: "",             back: "under",     open: null },   // FIELD MANUAL: battle.js showManual, page/99_x_manual.js
    play:                { needs: "",             back: "menu",      open: ops("showPlay") },
    campaign:            { needs: "",             back: "play",      open: ops("openCampaign") },   // the operations (page/80_ops.js), or the one operation
    operation:           { needs: "an operation", back: "campaign",  open: null },   // from CAMPAIGN or the Main Menu's big button (page/87_menu.js)
    briefing:            { needs: "a mission",    back: "operation", open: null },   // a mission on the operation; NEXT MISSION on a Debrief
    skirmish:            { needs: "",             back: skirmishBack, open: cover("play") },   // the cover's screen "play"
    "skirmish.settings": { needs: "",             back: "skirmish",  open: null },   // CHANGE SETTINGS (page/99_setup.js)
    host:                { needs: "",             back: "skirmish",  open: null },   // page/86_two.js
    invite:              { needs: "",             back: "host",      open: null },
    join:                { needs: "an invite",    back: "skirmish",  open: null },
    reply:               { needs: "a reply link", back: "",          open: null },
    "two.lobby":         { needs: "two devices",  back: "",          open: null },
    training:            { needs: "",             back: "menu",      open: cover("train") },   // its tabs, BASIC TRAINING and AIT: page/99_x_training.js
    "ait.list":          { needs: "",             back: "training",  open: call("X99Training", "showAit") },   // the AIT tab of TRAINING
    library:             { needs: "",             back: "menu",      open: cover("library") },
    replays:             { needs: "",             back: "library",   open: cover("replays") },
    about:               { needs: "",             back: "menu",      open: cover("about") },
    loading:             { needs: "a start-up record", back: "",     open: null }   // page/89_loading.js, from page/40_start.js
  };
  var CUR = "";
  function open(name, needs) { var e = LIST[name]; if (!e || !e.open) return false; var ok = e.open(needs); if (ok) CUR = name; return ok; }
  function backOf(name) { var e = LIST[name]; if (!e) return ""; return typeof e.back === "function" ? e.back() : e.back; }
  function back() { var to = backOf(CUR); return to && to !== "under" ? open(to) : false; }
  window.SSScreens = { open: open, back: back, backOf: backOf, current: function () { return CUR; },
    list: function () { var o = {}; Object.keys(LIST).forEach(function (k) { o[k] = { needs: LIST[k].needs, back: backOf(k), opens: !!LIST[k].open }; }); return o; } };
})();
