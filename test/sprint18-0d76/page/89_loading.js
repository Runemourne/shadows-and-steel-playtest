// Sprint 13, the menus, package B (ui-frontend, number 89; marks section 8, B4): the loading screen for the wait that already exists
// between a start and the table. The page's own start (battle.js, the Start button #pgo) sends "/play/start" to the engine, which deals in
// the page's own thread; then it hides the cover, asks for the game's state and plays the first frame. This screen covers that wait:
//   - it is shown when the Start button is pressed (a mission's START THE MISSION presses it too), and the press reaches the page one
//     painted frame later, so the screen is on the glass before the deal holds the page;
//   - its bar moves by the start's own steps: pressed (10), the start request sent (35, the "start" hook), dealt (70, the cover hidden),
//     the table (100, the first frame or question shown), and it goes at that moment;
//   - a start that fails (the page's own error under its Start button) or never sends a request takes it away at once.
// What it names: a mission (its operation and number, its title, its first task and one line, from the words file's loading block), a
// Skirmish (the page's SKIRMISH and the words file's matchup line), Basic Training or an AIT drill (the Training screen's and the AIT's
// own names). With reduced motion the bar steps without sliding (page/89_brief.css). window.S89_LOAD_OFF = true leaves the page as before.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ON = false, PASS = false, SENT = false, DEALT = false, IV = null, T0 = 0, NEXT = null, BAR = null, LOG = [], ERR0 = "";
  function LW() { return (window.S89_WORDS && window.S89_WORDS.loading) || {}; }
  function G() { return window.SS && window.SS.G; }
  function O() { return window.S7OPS; }

  // ---- what is being started, read at the press ----
  // the mission being started: the operation screens name it as they press Start (patches_89_brief.py: window.S89Pending), else the open briefing
  function mission() { var p = window.S89Pending; if (p && p.id) return p;
    var ov = $("s7ops"), b = ov && !ov.hidden && ov.querySelector(".s7start[data-m]"); return b && O() && O().byId ? O().byId(b.dataset.m) : null; }
  function what() { var S = (window.SS && window.SS.set) || {}, m = mission(), lw = LW();
    if (m) { var op = (O().op && O().op()) || {}, lab = ((op.copy || {}).labels || {}).mission || "", x = (lw.missions || {})[m.id] || {};
      return { kind: "mission", id: m.id, kick: (op.name || "") + " · " + lab + " " + m.number, title: m.title, task: x.task || "", line: x.line || "" }; }
    if (S.mode === "train") { var A = window.S83Ait, B = A && A.book && A.book(), d = NEXT && B && (B.drills || []).filter(function (q) { return q.id === NEXT; })[0];
      if (d) return { kind: "drill", id: d.id, kick: (A.words && A.words.name) || "", title: d.title, task: "", line: "" };
      return { kind: "training", kick: "TRAINING", title: "Basic Training", task: "", line: "" }; }   // the page's own words (the Main Menu, the Training screen)
    var sk = (O() && O().copy && O().copy("skirmish")) || "SKIRMISH", tpl = (lw.skirmish || {}).line || "";
    return { kind: S.mode === "watch" ? "watch" : "skirmish", kick: "", title: sk, task: "", line: tpl.replace("{you}", S.you || "").replace("{bot}", S.bot || "").replace("{ground}", S.terrain ? String(S.terrain).charAt(0) + String(S.terrain).slice(1).toLowerCase() : "Random") }; }
  // an AIT drill is started from the AIT's own buttons: the drill they start is noted at the press (the AIT keeps it to itself)
  document.addEventListener("click", function (e) { var b = e.target && e.target.closest && e.target.closest("[data-s83]"); if (!b) return; var A = window.S83Ait, a = b.dataset.s83, B = A && A.book && A.book(), ds = (B && B.drills) || [];
    if (a === "drill") NEXT = b.dataset.d || null;
    else if (a === "again") NEXT = (A && A.current && A.current()) || NEXT;
    else if (a === "next") { var cur = A && A.current && A.current(), i = ds.map(function (d) { return d.id; }).indexOf(cur); NEXT = i >= 0 && ds[i + 1] ? ds[i + 1].id : NEXT; } }, true);

  // ---- the screen ----
  function layer() { var el = $("s89load"); if (el) return el;
    el = document.createElement("div"); el.id = "s89load"; el.className = "k88-scene"; el.hidden = true; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "s89lT"); el.setAttribute("aria-describedby", "s89lS"); el.tabIndex = -1; document.body.appendChild(el); return el; }
  function show(w) { var el = layer(), lw = LW(), tl = (lw.labels || {}).task || "";
    el.innerHTML = '<div class="s89lin"><span class="s89lem" aria-hidden="true">' + (window.K88 ? window.K88.piece("hex") : "") + "</span>" +
      (w.kick ? '<p class="s89lk">' + esc(w.kick) + "</p>" : "") + '<h2 class="s89lt" id="s89lT">' + esc(w.title) + "</h2>" +
      (w.task ? '<p class="s89ltask"><b>' + esc(tl) + "</b> " + esc(w.task) + "</p>" : "") +
      '<p class="s89ls" id="s89lS">' + esc(lw.status || "") + '</p><div class="s89lbar"></div>' + (w.line ? '<p class="s89ll">' + esc(w.line) + "</p>" : "") + "</div>";
    BAR = window.K88 && window.K88.bar ? window.K88.bar(0, lw.status || "") : null; if (BAR) el.querySelector(".s89lbar").appendChild(BAR);
    el.dataset.kind = w.kind; el.dataset.id = w.id || ""; el.hidden = false; el.setAttribute("aria-busy", "true"); ON = true; SENT = false; DEALT = false; T0 = Date.now(); LOG = []; ERR0 = ($("serr") || {}).textContent || "";
    try { el.focus({ preventScroll: true }); } catch (e) { } step(10, "pressed");
    clearInterval(IV); IV = setInterval(watch, 200); }
  function step(p, what) { if (!ON) return; LOG.push({ p: p, at: Date.now() - T0, what: what }); if (BAR && BAR.k88set) BAR.k88set(p); }
  function hide(why) { window.S89Pending = null; if (!ON) return; ON = false; clearInterval(IV); var el = $("s89load"); if (el) { el.hidden = true; el.removeAttribute("aria-busy"); el.innerHTML = ""; }
    LOG.push({ p: -1, at: Date.now() - T0, what: why }); window.S89Load.last = LOG.slice(); }
  function watch() { if (!ON) return; var er = $("serr"), cv = $("cover");
    if (er && er.textContent && er.textContent !== ERR0 && !DEALT) return hide("failed");
    if (!DEALT && SENT && cv && cv.style.display === "none") { DEALT = true; step(70, "dealt"); }
    if (Date.now() - T0 > 120000) hide("timed out"); }
  function ready(why) { if (!ON || !SENT) return; if (!DEALT) { DEALT = true; step(70, "dealt"); } step(100, why);
    var ov = $("s7ops"), cv = $("cover"); if (ov && !ov.hidden && cv && cv.style.display === "none") ov.hidden = true;   // the briefing under it goes too (page/30_ops.js empties it on its next look)
    hide(why); }

  // ---- the press: the screen first, the page's own Start a painted frame later ----
  window.addEventListener("click", function (e) { var b = e.target && e.target.closest && e.target.closest("#pgo");
    if (!b || PASS || window.S89_LOAD_OFF) return;
    if (ON) { e.stopImmediatePropagation(); e.preventDefault(); return; }   // a second press while the first is on its way: the first stands
    if (b.disabled || !(G() && G().engineUp)) return;
    e.stopImmediatePropagation(); e.preventDefault(); try { if (window.Y99Random) window.Y99Random.beforeStart(); } catch (x) { } show(what());   // patches_99_y_random.py
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      if (!document.contains(b) || b.disabled) { NEXT = null; return hide("not started"); }
      PASS = true; try { b.click(); } finally { PASS = false; } NEXT = null;
      if (!SENT) hide("not started"); }); }); }, true);
  // Sprint 18 M2: a start handed to the start-up service (page/40_start.js) by a mission or a drill, with no press of the Start button:
  // the same screen first and the start a painted frame later, as for a press of the button (b: the Start button it stands for)
  function press(fn, b) {
    if (window.S89_LOAD_OFF) return fn();
    if (ON) return;   // a start on its way: the first stands
    if ((b && b.disabled) || !(G() && G().engineUp)) return fn();
    show(what());
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      if (b && (!document.contains(b) || b.disabled)) { NEXT = null; return hide("not started"); }
      try { fn(); } finally { NEXT = null; }
      if (!SENT) hide("not started"); }); }); }
  if (window.SSHooks) {
    SSHooks.on("start", function () { window.S89Pending = null; if (!ON) return; SENT = true; step(35, "request sent"); });
    SSHooks.on("frame", function () { ready("table: first frame"); });
    SSHooks.on("pending", function () { ready("table: first question"); });
    SSHooks.on("over", function () { ready("table: game over"); });
  }
  window.S89Load = { show: show, hide: hide, step: step, what: what, press: press, on: function () { return ON; }, last: null };
})();
