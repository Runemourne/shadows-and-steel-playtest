// Sprint 16, package 15: a picture and the terrain's effect for every map, where a map is chosen (ui-frontend, number 99_y; marks
// docs/plans/sprint16/build_marks.md, Package 15, P-1 to P-8, and C-1, C-3, C-5, C-7, C-9).
// The lead (9 Dec 2026): "add a small image of the map and a brief description of the terrain effects it imposes on players."
// Two places, each the page's own buttons, dressed in place after they are drawn (nothing is removed or renamed; every id, class,
// data- name and aria-pressed stays, so the page's own code chooses the map as before):
//   1. the Skirmish's MATCH SETTINGS, MAP tab: battle.js's row [data-set="terrain"] (redrawn by setupBody after each press), once
//      page/99_setup.js has laid the set-up out (#suBody.z99);
//   2. HOST A MATCH's map choice: page/86_two.js's row #s86 [data-pick="ground"], once page/99_x_host.js has laid the form out (.x99h).
// Each choice becomes one row: the map's picture (the file the table draws for it: terrain.js's keyOf and imgUrl, with
// window.SS_GROUND_KEYS from page/80_ground.js, so a map that later gets a picture of its own shows it here unchanged), its name as the
// page wrote it, and the terrain's printed rule, read now from the game's own set-up data (setupData.terrain[i].text). Random has a plain
// mark and the set-up's own line for it (page/99_setup.js's words, settings.map_random). This file holds no words of its own.
(function () {
  "use strict";
  var MARK = "y99row";
  function G() { return window.SS && window.SS.G; }
  function terrains() { var g = G(); return (g && g.setupData && g.setupData.terrain) || []; }
  function ruleOf(name) { var ts = terrains(); for (var i = 0; i < ts.length; i++) if (ts[i].name === name) return String(ts[i].text || ""); return null; }
  function randomLine() { var W = window.S99_WORDS, s = W && W.settings && W.settings.map_random; return typeof s === "string" ? s : ""; }
  // the picture the table draws for this map (game/terrain.js: keyOf, then imgUrl with the page's base, which is the page itself)
  function keyOf(name) { var T = window.SSTerrain; return T && T.keyOf ? T.keyOf(name) : ((window.SS_GROUND_KEYS || {})[String(name || "").toUpperCase()] || "open"); }
  function picture(name) { var key = keyOf(name); return key === "open" ? (window.SS_TERRAIN || "terrain.jpg") : ((window.SS_TIMG || {})[key] || "terrain/" + key + ".jpg"); }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // one choice: [picture] name / effect. The name is the button's own words (its text, or page/86_two.js's span), moved into the row.
  function dressButton(b) {
    if (b.classList.contains(MARK)) return;
    var v = b.getAttribute("data-v"); if (v == null) return;
    var fx = v ? ruleOf(v) : randomLine(); if (fx == null) return;
    var name = b.querySelector(":scope > span");
    if (!name) { name = el("span"); while (b.firstChild) name.appendChild(b.firstChild); }
    name.classList.add("y99name");
    var pic = el("span", "y99pic" + (v ? "" : " y99rand")); pic.setAttribute("aria-hidden", "true");
    if (v) { var im = el("img"); im.alt = ""; im.decoding = "async"; im.src = picture(v); im.setAttribute("data-y99key", keyOf(v)); pic.appendChild(im); }
    else pic.appendChild(el("i", "y99q", "?"));
    var txt = el("span", "y99txt"); txt.appendChild(name); txt.appendChild(el("span", "y99fx", fx));
    b.appendChild(pic); b.appendChild(txt); b.classList.add(MARK);
  }
  // (a class is added only when missing: adding one already there still counts as a change, and would wake the watcher again for ever)
  function dressRow(row) { if (!row) return false; if (!row.classList.contains("y99list")) row.classList.add("y99list"); Array.prototype.forEach.call(row.querySelectorAll(":scope > button[data-v]"), dressButton); return true; }

  function dress() {
    if (window.Y99_OFF) return;
    if (!terrains().length) return;
    // 1. the Skirmish's MAP tab, once page/99_setup.js has laid the set-up out
    var body = document.getElementById("suBody");
    if (body && body.classList.contains("z99")) dressRow(body.querySelector('[data-set="terrain"]'));
    // 2. HOST A MATCH, once page/99_x_host.js has laid the form out
    var inn = document.querySelector("#s86 .s86in.x99h");
    if (inn) dressRow(inn.querySelector('[data-pick="ground"]'));
  }

  var queued = false;
  function soon() { if (queued) return; queued = true; Promise.resolve().then(function () { queued = false; try { dress(); } catch (e) { try { console.warn("99_y_maps", e); } catch (x) { } } }); }
  function watchPage() { if (!window.MutationObserver) return; new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); soon(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchPage); else watchPage();
  window.Y99Maps = { dress: dress, picture: picture, keyOf: keyOf, rule: ruleOf, randomLine: randomLine };
})();
