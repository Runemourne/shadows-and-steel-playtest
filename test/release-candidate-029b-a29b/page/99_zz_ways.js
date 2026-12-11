// Sprint 16, package 22: Training's ways on (ui-frontend, number 99_zz; marks docs/plans/sprint16/build_marks.md, Package 22, W-1 to W-6).
// The lead (10 Dec 2026): Basic Training points the player to the AIT; a drill's end points to a match against the AI Opponent; the foot
// of the AIT list points to a match or to the campaign. Three places get new ways on, each an ordinary button of the page's kit:
//   W-1  the end of Basic Training (page/99_z_btend.js's end-of-match screen and the panel behind it): the lit button opens TRAINING on its
//        AIT tab (page/99_x_training.js's own showAit); PLAY THE AI OPPONENT stays, as an ordinary button (patches_99_zz_ways.py).
//   W-2  the end of each drill (page/83_ait.js's end screen): PLAY THE AI OPPONENT beside NEXT DRILL, which stays lit while a next drill
//        exists; after the last drill it is the lit one. It leaves the drill by the AIT's own way, then opens the Skirmish set-up.
//   W-3  the foot of the AIT list (page/99_x_training.js's AIT tab), under its note: PLAY THE AI OPPONENT and CAMPAIGN, side by side
//        where they fit, one over the other where they do not. START DRILL stays the one lit button.
// The Skirmish set-up and the Campaign menu are opened by the Play menu's own two ways (page/30_ops.js openSkirmish and openCampaign,
// offered by patches_99_zz_ways.py), with PLAYER VS AI chosen for the match, as the Main Menu's PLAY leaves it. No screen is copied.
// The words: the ways_on block of docs/plans/sprint16/words/menus_words.json; the two kept labels are read from the page itself.
window.ZZW_WORDS = {"bt_next": "Next: AIT, Advanced Individual Training. Eight short drills teach more of the fundamentals. In a match against the AI Opponent, the ? button shows what it would do.", "to_ait": "Continue to AIT", "to_campaign": "Campaign", "to_skirmish": "Play the AI Opponent"};   /* patches_99_zz_ways.py: docs/plans/sprint16/words/menus_words.json, ways_on */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function SS() { return window.SS || {}; }
  function w(k) { var o = window.ZZW_WORDS; return (o && typeof o[k] === "string") ? o[k] : ""; }
  // today's labels, as the page words them where they already are
  function skirmishWord() { var z = window.Z99BtEnd; try { if (z && z.playWord) return z.playWord(); } catch (e) { } return w("to_skirmish"); }
  function campaignWord() { var o = window.S7OPS; try { var c = o && o.copy && o.copy("campaign"); if (c) return c; } catch (e) { } return w("to_campaign"); }
  var PEND = null, went = [];   // went: for the proofs, each way taken, in order

  // ---- where each way leads ----
  function hideOps() { var el = $("s7ops"); if (el && !el.hidden) { el.hidden = true; el.innerHTML = ""; } }
  function toSkirmish() { went.push("skirmish"); var S = SS().set, O = window.S7OPS; if (!O || !O.openSkirmish) return;
    if (S && S.mode !== "bot") S.mode = "bot";   // PLAYER VS AI, as the Main Menu's PLAY chooses it
    hideOps(); O.openSkirmish(); }
  function toCampaign() { went.push("campaign"); var O = window.S7OPS, host = $("suBody"); if (!O || !O.openCampaign || !host) return;
    hideOps();
    var t = document.createElement("button"); t.dataset.go = "menu"; t.hidden = true; host.appendChild(t); t.click(); if (t.parentNode) t.remove();   // the Main Menu under it, as from PLAY
    O.openCampaign(); }
  function toAit() { went.push("ait"); var X = window.X99Training; if (X && X.showAit) X.showAit(); }
  // leave the finished Basic Training game for the menu (the note's own quit, offered as SS.z99 by patches_99_z_btend.py), then go on
  // W-7 (short fix): the page returns to the screen the lesson was started from (TRAINING) without drawing the Main Menu, so the step
  // that goes on waited for a Main Menu drawing and fired on the player's next "‹ Main Menu" instead. The Main Menu is now asked for (as
  // page/83_ait.js's leave does), and a step not spent within 15 seconds, or by a new game, is dropped.
  var PENDAT = 0;
  function leaveBT(then) { var s = SS(), d = $("debrief"); if (!s.z99 || !s.z99.quit) return; if (d) d.style.display = "none";
    if (s.set) s.set.screen = "menu"; PEND = then; PENDAT = Date.now(); s.z99.quit(); }

  // ---- W-1: the end of Basic Training ----
  function btLit() { if (!w("to_ait") || !window.X99Training) return null;    var b = document.createElement("button"); b.id = "zzwAit"; b.className = "big z99lit"; b.textContent = w("to_ait"); return b; }
  // W-8: the note's "next" line, on the end-of-match screen (.z99cd) and in the panel (.coach.end .cd), points where the lit button does
  function nextLine(root, sel) { var t = w("bt_next"); if (!t || !root) return; Array.prototype.forEach.call(root.querySelectorAll(sel), function (e) { if (e.textContent !== t) e.textContent = t; }); }
  function panelLit(p, play, send) { if (!w("to_ait") || !window.X99Training) return false;
    nextLine(p, ".coach.end .cd");
    var row = play.parentNode; if (!row) return false;
    var b = row.querySelector("#zzwAitP"); if (!b) { b = document.createElement("button"); b.id = "zzwAitP"; b.className = "cgo"; b.textContent = w("to_ait"); row.insertBefore(b, row.firstChild); }
    if (row.firstElementChild !== b) row.insertBefore(b, row.firstChild);
    if (play.classList.contains("cgo")) play.classList.remove("cgo"); if (!play.classList.contains("ghost")) play.classList.add("ghost");
    if (send && send.classList.contains("cgo")) { send.classList.remove("cgo"); send.classList.add("ghost"); }
    if (b.nextElementSibling !== play) row.insertBefore(play, b.nextElementSibling);
    return true; }

  // ---- W-2: a drill's end screen ----
  function drillEnd(first, rest, met, hasNext) { if (!SS().set || !window.S7OPS || !window.S7OPS.openSkirmish) return [first, rest];
    var sk = ["zzwSkirmish", skirmishWord()];
    if (met && !hasNext) return [sk, [first].concat(rest)];   // after the last drill: the match is the lit way on, FINISH AIT beside it
    return [first, [sk].concat(rest)]; }

  // ---- W-3: the foot of the AIT list ----
  function aitPanel() { var dr = document.querySelector("#x99t .x99drills"); return dr ? dr.closest(".x99p") : null; }   // the kit renames the panel's id (K88.tabs)
  function foot() { var pa = aitPanel(); if (!pa || !w("to_ait")) return;
    var f = $("zzwFoot");
    if (!f) { f = document.createElement("div"); f.id = "zzwFoot"; f.className = "zzwfoot"; f.setAttribute("role", "group");
      f.innerHTML = '<button type="button" class="ghost" id="zzwSkF"></button><button type="button" class="ghost" id="zzwCpF"></button>'; }
    // W-9: under the AIT's closing line ("Next: ...", page/83_ait.js's #s84Next), in place of its button to the Campaign's first mission
    var nx = pa.querySelector("#s84Next"), host = nx || pa;
    if (nx) { var old = nx.querySelector(":scope > .s84go"); if (old && old.style.display !== "none") { old.hidden = true; old.style.display = "none"; } if (nx.hasAttribute("aria-label")) nx.removeAttribute("aria-label"); }
    if (host.lastElementChild !== f) host.appendChild(f);
    var a = $("zzwSkF"), c = $("zzwCpF"), sw = skirmishWord(), cw = campaignWord();
    if (a.textContent !== sw) a.textContent = sw; if (c.textContent !== cw) c.textContent = cw;
    var lab = sw + ", " + cw; if (f.getAttribute("aria-label") !== lab) f.setAttribute("aria-label", lab); }

  // ---- W-9: the AIT's closing page (FINISH AIT): the two ways in place of the button to the Campaign's first mission ----
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function closing(big) { if (!w("to_ait") || !window.S7OPS || !window.S7OPS.openSkirmish) return null;
    return '<div class="s83foot zzwfoot zzwclose" role="group" aria-label="' + esc(skirmishWord() + ", " + campaignWord()) + '"><button type="button" class="' + (big ? "big" : "ghost") + '" id="zzwSkC">' + esc(skirmishWord()) + '</button><button type="button" class="ghost" id="zzwCpC">' + esc(campaignWord()) + "</button></div>"; }

  // ---- the presses ----
  document.addEventListener("click", function (e) { var b = e.target && e.target.closest ? e.target.closest("button") : null; if (!b) return;
    if (b.id === "zzwAit" || b.id === "zzwAitP") { e.stopPropagation(); return leaveBT(toAit); }
    if (b.id === "zzwSkF" || b.id === "zzwSkC") { e.stopPropagation(); return toSkirmish(); }
    if (b.id === "zzwCpF" || b.id === "zzwCpC") { e.stopPropagation(); return toCampaign(); } }, true);

  // W-8: after page/99_z_btend.js has dressed the screen (its hook is registered first, so it runs first)
  if (window.SSHooks) SSHooks.on("debrief", function (d) { try { var el = d && d.el; if (el && el.classList.contains("z99bt") && el.querySelector("#zzwAit")) nextLine(el, ".z99cd"); } catch (e) { } });
  if (window.SSHooks) SSHooks.on("menu", function () { if (!PEND) return; var f = PEND; PEND = null; if (Date.now() - PENDAT > 15000) return; setTimeout(f, 0); });
  if (window.SSHooks) SSHooks.on("start", function () { PEND = null; });
  var queued = false;
  function soon() { if (queued) return; queued = true; Promise.resolve().then(function () { queued = false; try { foot(); } catch (e) { if (window.console) console.warn("ZZWays", e); } }); }
  function watch() { try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { } soon(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  window.ZZWays = { closing: closing, btLit: btLit, panelLit: panelLit, drillEnd: drillEnd, toSkirmish: toSkirmish, toCampaign: toCampaign, toAit: toAit, went: function () { return went.slice(); }, words: function () { return window.ZZW_WORDS; } };
})();
