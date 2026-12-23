// Sprint 16, package 7a (Host a match lane): HOST A MATCH laid out as sketch 3, redrawn 8 Dec (ui-frontend, number 99_x; marks
// docs/plans/sprint16/build_marks.md, C-1 to C-9 and H-1 to H-4). The form is page/86_two.js's own (hostForm), drawn as before; this file
// lays it out again each time it is drawn (patches_99_x_host.py calls X99Host.dress at the end of hostForm). From the top:
//   the back plate "‹ Skirmish" (the page's own button, data-s86="close": it closes the form onto the Skirmish set-up) and the title;
//   the one line; YOUR NAME (the page's own #s86name, with the words file's hint);
//   YOUR DECK as four tiles (the page's own deck buttons, data-pick="deck"), each with its Concept's picture: the same picture the
//     Skirmish set-up's deck tile shows (battle.js conceptArt), else the art's Concept_NAME;
//   the chosen deck's line (the Skirmish set-up's own line for that deck);
//   the map's line with CHANGE SETTINGS ›, which opens in place the page's own MAP row (data-pick="ground"), every map as today;
//   the lit button at the foot (the page's own data-s86="make"), "Create Invite".
// Nothing is removed or renamed: every id, class and data- name of the form stays, so the invite made is the same invite for the same
// choices. JOIN A MATCH (the friend's side) is not touched. Without this file, or with window.X99H_OFF set, the form is as before.
(function () {
  "use strict";
  // ---- the words: docs/plans/sprint16/words/menus_words.json, part "host_a_match", word for word (the screen's style sets capitals) ----
  var X = {
    back: "‹ Skirmish",
    title: "Host a match",                       // the title itself stays the page's own (HOST A MATCH, Sprint 15's words file); the same words
    line: "Create an invite. The other player opens it.",
    name_label: "Your name",
    name_hint: "The name the other player sees",
    deck_label: "Your deck",
    map_line: "Map: Random",                     // "Random" is put back by the chosen map's name once one is chosen (hand-back, C-4)
    change: "Change settings ›",
    go: "Create Invite"
  };
  var OPEN = false;   // CHANGE SETTINGS open or shut: kept while the page is open, so the form comes back as it was left (C-8)
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function cap(s) { s = String(s || ""); return s.charAt(0) + s.slice(1).toLowerCase(); }
  function G() { return window.SS && window.SS.G; }
  function concept(name) { var g = G(), cs = (g && g.setupData && g.setupData.concepts) || []; for (var i = 0; i < cs.length; i++) if (cs[i].name === name) return cs[i]; return null; }
  function skirmishTile(name) { var bs = document.querySelectorAll("#suBody .forces.you [data-you]"); for (var i = 0; i < bs.length; i++) if (bs[i].getAttribute("data-you") === name) return bs[i]; return null; }
  // the Concept's picture: the Skirmish set-up's own tile's, else the art's Concept_NAME
  function art(name) { var t = skirmishTile(name), im = t && t.querySelector("img"); if (im && im.getAttribute("src")) return im.getAttribute("src");
    var A = window.ART || {}; return A["Concept_" + name] || ""; }
  // the deck's line: the Skirmish set-up's own line for it (battle.js THEORY, as the page's add-ons left it), else the deck's own text
  function deckLine(name) { var t = skirmishTile(name), em = t && t.querySelector("em"); if (em && em.textContent.trim()) return em.textContent.trim();
    var c = concept(name); return (c && c.text) || ""; }
  function mapLine(ground) { return ground ? X.map_line.replace(/Random$/, cap(ground)) : X.map_line; }

  function frag(h) { var t = document.createElement("template"); t.innerHTML = h; return t.content.firstElementChild; }

  // ---- the form, laid out again (called by page/86_two.js's hostForm after each drawing) ----
  function dress(T, W) {
    if (window.X99H_OFF) return false;
    var root = $("s86"), inn = root && root.querySelector(".s86in"), deck = inn && inn.querySelector('[data-pick="deck"]'), ground = inn && inn.querySelector('[data-pick="ground"]');
    var make = inn && inn.querySelector('[data-s86="make"]'), name = $("s86name");
    if (!inn || !deck || !ground || !make || !name) return false;
    inn.classList.add("x99h");
    var bk = inn.querySelector(".s86h .s86back"); if (bk) { bk.textContent = X.back; bk.classList.add("x99hback"); }
    var ln = inn.querySelector(".s86line"); if (ln) ln.textContent = X.line;
    var labels = inn.querySelectorAll(".s86l");
    if (labels[0]) labels[0].textContent = X.name_label;
    if (labels[1]) labels[1].textContent = X.deck_label;
    name.setAttribute("placeholder", X.name_hint);
    // YOUR DECK: the tiles, each with its picture
    deck.classList.add("x99htiles");
    Array.prototype.forEach.call(deck.querySelectorAll("button[data-v]"), function (b) {
      var v = b.getAttribute("data-v"), src = art(v); b.classList.add("x99htile");
      if (!b.querySelector(".x99hart")) b.insertBefore(frag('<i class="x99hart" aria-hidden="true"' + (src ? ' style="background-image:url(&quot;' + esc(src) + '&quot;)"' : "") + "></i>"), b.firstChild); });
    var dl = frag('<p class="x99hline" id="x99hLine" aria-live="polite"></p>'); deck.after(dl); drawLine(T);
    // the map's line and CHANGE SETTINGS; the page's MAP row (its label and its choices) is the fold
    var mapLabel = labels[2], fold = frag('<div class="x99hfold" id="x99hFold"></div>');
    var btn = frag('<button type="button" class="x99hchange" id="x99hChange" aria-expanded="false" aria-controls="x99hFold"><span class="x99hmap" id="x99hMap"></span><span class="x99hcs">' + esc(X.change.replace(/\s*›$/, "")) + ' <i aria-hidden="true">›</i></span></button>');
    dl.after(btn); btn.after(fold); if (mapLabel) fold.appendChild(mapLabel); fold.appendChild(ground);
    drawMap(T); setOpen(OPEN);
    // the lit button at the foot
    make.textContent = X.go; var go = make.closest(".s86go"); if (go) go.classList.add("x99hfoot");
    var msg = $("s86msg"); if (msg && go) go.insertBefore(msg, go.firstChild);
    return true;
  }
  function drawLine(T) { var e = $("x99hLine"), d = T && T.me && T.me.deck; if (!e) return; e.innerHTML = d ? '<b>' + esc(d) + "</b> " + esc(deckLine(d)) : ""; }
  function drawMap(T) { var e = $("x99hMap"); if (e) e.textContent = mapLine(T && T.ground); }
  function setOpen(on) { OPEN = !!on; var b = $("x99hChange"), f = $("x99hFold"); if (b) b.setAttribute("aria-expanded", String(OPEN)); if (f) f.hidden = !OPEN; }

  // ---- the presses: page/86_two.js's own click on #s86 chooses the deck or the map first; this one, on the document, follows it ----
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest("#s86 .s86in.x99h button"); if (!t) return;
    if (t.id === "x99hChange") { setOpen(!OPEN); if (OPEN) { var f = $("x99hFold"); try { if (f) f.scrollIntoView({ block: "nearest" }); } catch (x) { } } return; }
    var pk = t.closest("[data-pick]"); if (!pk) return;
    var T = { me: { deck: "" }, ground: "" }, chosen = function (k) { var b = document.querySelector('#s86 [data-pick="' + k + '"] button[aria-pressed="true"]'); return b ? b.getAttribute("data-v") : ""; };
    T.me.deck = chosen("deck"); T.ground = chosen("ground");
    if (pk.getAttribute("data-pick") === "deck") drawLine(T); else drawMap(T);
  });

  window.X99Host = { words: X, dress: dress, isOpen: function () { return OPEN; }, art: art, deckLine: deckLine, mapLine: mapLine };
})();
