/* Sprint 20, M0-76 (ui-frontend): full screen and the Home Screen, for the redesign only (?rules=45r in the address).
   1. The phone's edges. Opened from an icon on an iPhone the page gets its whole size at once and the edges (the notch, the corners, the bar at the foot) up to
      1.6 seconds later, with no new size (docs/plans/sprint20/size_page/Lead_Phone_Record_25_Dec_2026.md). So they are watched, and the table is laid out again
      when they are no longer those it was laid out by. While a finger is down it waits: a card in the hand is not dropped for it.
   2. One line in the two menus: FULL SCREEN where the browser lets a page fill the screen; ADD TO HOME SCREEN on an iPhone and an iPad, which opens a screen of
      that menu with the steps; no line where the page is already open as an app, or where neither is possible. It opens nothing by itself.
   The page asks once whether it is an app, in the head, before the first drawing (S20H_APP, patches_99_zzzz_s20h_home.py). */
(function () {
  "use strict";
  var S = window.S45, DE = document.documentElement, $ = function (id) { return document.getElementById(id); };
  if (!S || !S.wanted || !window.S20H_APP) return;
  var ICON_APP = DE.classList.contains("s20hApp");
  /* docs/plans/sprint20/words/redesign_home_words.json, "home", word for word; [Chrome] is the browser he is in, [phone] the device */
  var W = {
    line_full: "FULL SCREEN", line_leave: "LEAVE FULL SCREEN", line_icon: "ADD TO HOME SCREEN", refused: "The browser did not allow full screen.",
    title: "Add to Home Screen", here: "You are in [Chrome].", does: "Opened from its icon, the game has no browser bars and fills the screen.",
    apart: "The icon keeps its own settings, finished lessons and set-up. What is saved in [Chrome] is not seen there.", match: "A match in progress stays here, in [Chrome].",
    step_share_chrome: "Tap Share, at the right of the address bar.", step_share: "Tap Share. If you do not see it, tap the three dots first.", step_add: "Tap Add to Home Screen. If it is not in sight, slide the list up, or tap More.",
    step_yes: "If you see a switch called Open as Web App, leave it on. Tap Add.", step_open: "Hold the [phone] sideways and tap the new icon.",
    inside: "This page is open inside another app. Open its address in Chrome or Safari.", back_table: "MENU", back_main: "MAIN MENU"
  };

  // ---------------------------------------------------------------- 1. the edges
  var PA = null, PB = null, DOWN = {}, DUE = false;
  function probes() {   // two boxes no one sees, as large as the edges: a change of any one of the four changes a box
    if (PA) return; var mk = function (id, w, h) { var e = document.createElement("div"); e.id = id; e.setAttribute("aria-hidden", "true"); e.style.cssText = "position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;width:env(safe-area-inset-" + w + ",0px);height:env(safe-area-inset-" + h + ",0px)"; document.body.appendChild(e); return e; };
    PA = mk("s20hEdgeA", "left", "top"); PB = mk("s20hEdgeB", "right", "bottom");
    if (window.ResizeObserver) { var ro = new ResizeObserver(look); ro.observe(PA); ro.observe(PB); }
  }
  function edges() { probes(); var a = getComputedStyle(PA), b = getComputedStyle(PB), n = function (v) { return parseFloat(v) || 0; }; return { l: n(a.width), t: n(a.height), r: n(b.width), b: n(b.height) }; }
  /* what the page's own files keep clear at the sides and the foot: the edges as an app; in a tab nothing, as before */
  function pad() { return ICON_APP ? edges() : { l: 0, t: 0, r: 0, b: 0 }; }
  function held() { return Object.keys(DOWN).length > 0; }
  function look() {
    if (!window.S19A || !S19A.stale || !S19A.stale()) { DUE = false; return; } if (held()) { DUE = true; return; } DUE = false;
    // the clear part of the screen has a new size: the page draws its table, its fit and its bars again (the call 99_zzzz_s19n_phone.js makes at a turn; SS.fit is no name of the page's), and whoever places by the screen is told
    try { if (window.SS && SS.applyPrefs) SS.applyPrefs(); dispatchEvent(new Event("resize")); } catch (e) { if (window.console) console.error(e); }
  }
  function soon() { [0, 120, 350, 700, 1200, 1800, 3000].forEach(function (t) { setTimeout(look, t); }); }   // a second way to hear of them, at the moments his phone changed them
  addEventListener("pointerdown", function (e) { DOWN[e.pointerId] = 1; }, true);
  ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function (e) { delete DOWN[e.pointerId]; if (DUE && !held()) setTimeout(look, 80); }, true); });
  probes(); soon(); ["orientationchange", "pageshow"].forEach(function (k) { addEventListener(k, soon); }); document.addEventListener("visibilitychange", function () { if (!document.hidden) { DOWN = {}; soon(); } });

  // ---------------------------------------------------------------- 2. the line and the screen of steps
  var UA = navigator.userAgent, hit = function (r) { var m = r.exec(UA); return m ? m[1] : ""; };
  var KIND = (function () {   // told apart as the measuring page does it (docs/plans/sprint20/size_page/index.html)
    var dev = /iPhone|iPod/.test(UA) ? "iPhone" : /iPad/.test(UA) || /Macintosh/.test(UA) && navigator.maxTouchPoints > 1 ? "iPad" : "", name = "", rows = [["Chrome", /CriOS\/(\d+)/], ["Firefox", /FxiOS\/(\d+)/], ["Edge", /EdgiOS\/(\d+)/], ["", /GSA\/(\d+)/], ["Safari", /Version\/([\d.]+).*Safari/]];
    for (var i = 0; i < rows.length; i++) if (hit(rows[i][1])) { name = rows[i][0]; break; }
    return { dev: dev, name: name };   // on an iPhone or an iPad without a name, the page is open inside another app
  })();
  function can() { return S20H_APP() ? "" : KIND.dev ? "icon" : document.fullscreenEnabled && DE.requestFullscreen ? "full" : ""; }
  function fill(t) { return t.replace("[Chrome]", KIND.name).replace("[phone]", KIND.dev === "iPad" ? "iPad" : "phone"); }
  var SAID = "", AT = "", how = null, tell = null;
  function lines() {   // the words of the line, for the moment; the same in both menus
    var k = can(); [$("s20hMain"), $("s20hTable")].forEach(function (b) { if (!b) return; b.hidden = !k; var t = b.querySelector(".s20hT"), n = b.querySelector(".s20hNo"), w = k === "icon" ? W.line_icon : document.fullscreenElement ? W.line_leave : W.line_full; if (t.textContent !== w) t.textContent = w; if (n.textContent !== SAID) n.textContent = SAID; });
  }
  function say(t) { SAID = t; lines(); if (!tell) { tell = document.createElement("div"); tell.className = "sr"; tell.id = "s20hSay"; tell.setAttribute("role", "status"); tell.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"; document.body.appendChild(tell); } tell.textContent = t; }
  function press(where) {
    if (can() === "icon") return open(where); say("");
    if (document.fullscreenElement) { var x = document.exitFullscreen(); if (x && x.catch) x.catch(function () { }); return; }
    var p; try { p = DE.requestFullscreen({ navigationUI: "hide" }); } catch (e) { p = Promise.reject(e); } if (p && p.catch) p.catch(function () { say(W.refused); });   // the whole page, so that menus and sheets stay in sight
  }
  ["fullscreenchange", "resize"].forEach(function (k) { (k === "resize" ? window : document).addEventListener(k, function () { if (document.fullscreenElement) SAID = ""; lines(); }); });

  function screenOf(where) {
    var inside = !KIND.name, li = [KIND.name === "Chrome" ? W.step_share_chrome : W.step_share, W.step_add, W.step_yes, W.step_open], p = function (t) { return "<p>" + fill(t) + "</p>"; };
    return '<header><button type="button" class="k88-back">\u2039 ' + (where === "main" ? W.back_main : W.back_table) + '</button><h2 class="t" tabindex="-1">' + W.title + "</h2></header>" +
      '<div class="hb"><div>' + (inside ? p(W.inside) + p(W.does) : p(W.does) + p(W.apart) + p(W.match)) + "</div>" + (inside ? "" : "<div>" + p(W.here) + "<ol>" + li.map(function (t) { return "<li>" + fill(t) + "</li>"; }).join("") + "</ol></div>") + "</div>";
  }
  function open(where) {   // in the menu's place: over the Main Menu as its other screens are; inside the table's menu, with the menu's own size
    if (!how) { how = document.createElement("section"); how.id = "s20hHow"; how.setAttribute("aria-label", W.title); how.addEventListener("click", function (e) { if (e.target.closest(".k88-back")) { e.stopPropagation(); shut(); } }); }
    AT = where; how.className = where; how.innerHTML = screenOf(where); how.hidden = false; var mn = $("menu");
    if (where === "main") { document.body.appendChild(how); $("cover").inert = true; how.scrollTop = 0; } else { mn.appendChild(how); mn.classList.add("s20hOpen"); mn.scrollTop = 0; }
    try { how.querySelector("h2").focus({ preventScroll: true }); } catch (e) { }
  }
  function shut(quiet) {
    if (!AT) return; var at = AT; AT = ""; how.hidden = true; if (at === "main") $("cover").inert = false; else $("menu").classList.remove("s20hOpen"); if (quiet) return;
    var b = $(at === "main" ? "s20hMain" : "s20hTable"); try { b.scrollIntoView({ block: "nearest" }); b.focus({ preventScroll: true }); } catch (e) { }
  }
  addEventListener("keydown", function (e) { if (e.key !== "Escape" || !AT) return; e.preventDefault(); e.stopImmediatePropagation(); shut(); }, true);   // back to the menu he left, and no further

  function button(id, cls, where, inner) { var b = document.createElement("button"); b.type = "button"; b.id = id; b.className = cls; b.innerHTML = inner; b.onclick = function (e) { e.stopPropagation(); press(where); }; return b; }
  var NAME = '<span><span class="s20hT"></span><small class="s20hNo"></small></span>';
  function main() {   // after the Main Menu's last entry, dressed as that entry is
    var l = document.querySelector("#cover nav.mm:not(.lib) .mlist"), last = l && l.querySelector(":scope > button:last-of-type"); if (!last || $("s20hMain") && l.contains($("s20hMain"))) return lines(); if (AT === "main") shut(true);
    l.appendChild(button("s20hMain", last.className, "main", NAME + '<i aria-hidden="true">\u2192</i>')); SAID = ""; lines();
  }
  function table() {   // under TABLE in the menu on the table, after Settings
    var mn = $("menu"), M = window.S99xMenu; if (!mn || !M || $("s20hTable")) return; M.tabs.forEach(function (t) { if (t.id === "table") t.ids.splice(t.ids.indexOf("bSettings") + 1, 0, "s20hTable"); });
    mn.appendChild(button("s20hTable", "ghost", "table", NAME)); lines();
    if (window.MutationObserver) new MutationObserver(function () { if (mn.hidden) { if (AT === "table") shut(true); SAID = ""; } else lines(); }).observe(mn, { attributes: true, attributeFilter: ["hidden"] });
  }
  if (window.SSHooks) SSHooks.on("menu", function () { main(); setTimeout(main, 0); }); table(); main();
  window.S20H = { app: S20H_APP, pad: pad, edges: edges, kind: KIND, words: W };
})();
