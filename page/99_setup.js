// Sprint 15, package 7, the Skirmish set-up (ui-frontend, number 99; marks docs/plans/sprint15/marks_package_7.md, Z-1 to Z-6).
// The set-up is battle.js's setupBody, with the rows the add-ons put in (page/86_two.js's OPPONENT, page/80_ops.js's difficulty), dressed
// by page/91_wayin.js. This file lays it out again after each drawing, in the order the lead's notes and the research give (drafts entry C;
// docs/research/Sprint_15_Research_Match_Setup_Menus_Words_and_Manual_v0.1.md, M4):
//   1. MATCH TYPE: PLAYER VS AI or PLAYER VS PLAYER, two wide tiles; "Watch a match" small under them, with PLAYER VS AI only;
//   2. YOUR DECK: the four deck tiles and the chosen one's line (the page's own row);
//   3. one ready line (the opponent's deck, the map, the difficulty) that opens CHANGE SETTINGS: the kit's tabs OPPONENT, MAP,
//      DIFFICULTY and RULES, each the page's own row, and DONE;
//   4. START MATCH, lit.
// Nothing is removed or renamed: every row, id, class and data- name the page, the add-ons and the older proofs use stays in the page;
// the rows behind CHANGE SETTINGS are hidden until it is open, and the two old rows of choices (OPPONENT, Play or Watch) stay hidden and
// are pressed by this file's tiles. The last deck and settings are kept on the device (ss.s99.last); the difficulty keeps its own key.
// Every word is window.S99_WORDS (docs/plans/sprint15/words/setup_words.json, put in by patches_99_setup.py); without it nothing changes.
window.S99_WORDS = {"_about": "Sprint 15, package 7, the Skirmish set-up and the names (ui-frontend, number 99; marks docs/plans/sprint15/marks_package_7.md, Z-1 to Z-11). patches_99_setup.py puts the whole file into the staged page/99_setup.js as window.S99_WORDS and writes the names below into the older add-ons at stage time, so a change of name is one line here. Keys starting with _ are notes, not screen words.", "_difficulty": "The lead's names (drafts entries C and E), keyed by the engine's own values, which do not change (easy is bot_level 2, medium 1, hard 0). Shown on the set-up's DIFFICULTY tab and ready line, the briefing's three emblems, the lost-link line of a game between two people.", "_map": "The menus' word for the place a match is played (the lead, drafts entry D). The maps' own names do not change. terrain_heading is the campaign briefing's ORDER paragraph, where the rules speak (the printed rules' word).", "_opponent": "Sprint 16, package 17 (the lead, 9 Dec 2026, drafts entry H): Random heads the OPPONENT list of a PLAYER VS AI match and is what a player has until they choose a deck. The page draws the deck when the match starts, from the decks other than the player's own (the Studio Lead's call). ready_random stands where the ready line and the Main Menu's line under PLAY would name the opponent's deck. reveal is shown once as the match begins. Marks: docs/plans/sprint16/build_marks.md, 'Package 17'.", "_player_not_friend": "9 Dec 2026 (the lead, drafts entry G of the fourteenth set): the other person in a match is 'another player', never 'a friend' ('not everyone playing this game together is a friend'). Changed here: match_type.pvp.line, play_tile, two.host_setup. The invite screens' own words are in docs/plans/sprint16/words/invite_words.json.", "_read_10dec": "The second reader (docs/plans/Sprint_16_Words_Read_10Dec_Hand_Back_v0.1.md) failed two lines for the opponent's name in a Skirmish (RD-331). ready_random takes its line, 'Random AI Opponent' (it was 'Random opponent'). reveal stays 'Your opponent: {bot}', the Studio Lead's call and the lead's to change: it is a plain sentence shown once in large letters as the match begins, 'opponent' there is the common word and the deck's name follows it, and the longer line would not fit one row on a phone.", "_rules": "Package 7b (marks docs/plans/sprint15/marks_package_7b.md, N-1): the RULES tab in small pieces. page/99_setup.js writes these over the page's own rows (battle.js's 'Rules for this game'); the two choices keep their data-set and data-v. FULL RULE opens the page's own paragraph (battle.js's TRIAL_LIVE_NOTE), every word kept.", "deck": {"heading": "YOUR DECK", "watch_heading": "DECK TO WATCH"}, "difficulty": {"easy": "Beginner", "hard": "Advanced", "medium": "Intermediate"}, "map": {"menu_random": "RANDOM MAP", "random": "Random", "terrain_heading": "TERRAIN", "word": "Map"}, "match_type": {"heading": "MATCH TYPE", "pvai": {"line": "Take on the AI Opponent.", "name": "PLAYER VS AI"}, "pvp": {"line": "You and another player, each on your own device.", "name": "PLAYER VS PLAYER"}, "watch": "Watch a match"}, "opponent": {"banner": "AI Opponent", "random": "Random", "random_line": "An AI Opponent chosen at random. You see which one when the match begins.", "ready_random": "Random AI Opponent", "reveal": "Your opponent: {bot}"}, "play_tile": "One match against the AI Opponent or another player.", "ready": {"change": "CHANGE SETTINGS", "line": "vs {bot} \u00b7 Map: {map} \u00b7 {level}", "watch_line": "vs {bot} \u00b7 Map: {map}"}, "rules": {"concepts": "Concept benefits: campaign only.", "end": "The match ends at the last step of a round.", "every": "IN EVERY SKIRMISH", "first": "FIRST PLAYER", "first_bot": "AI Opponent", "first_random": "Random", "first_you": "You", "full": "FULL RULE", "hand": "HAND AT ROUND END", "hand_keep": "Keep", "hand_new": "Draw 5 new", "limit": "Table limit: 10 cards a side. Withdraw makes room."}, "settings": {"back": "\u2039 SKIRMISH", "done": "DONE", "label": "Match settings", "map_random": "A map chosen at random.", "tabs": {"level": "DIFFICULTY", "map": "MAP", "opp": "OPPONENT", "rules": "RULES"}, "title": "MATCH SETTINGS"}, "start": {"play": "START MATCH", "watch": "WATCH THE MATCH"}, "two": {"host": "HOST A MATCH", "host_setup": "The host's match", "join": "JOIN A MATCH", "map": "Map", "setup": "The match", "starting": "Starting the match\u2026"}};
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function W() { return window.S99_WORDS || null; }
  function w(path) { var o = W(); String(path).split(".").forEach(function (k) { o = o && o[k]; }); return typeof o === "string" ? o : ""; }
  function SET() { return window.SS && window.SS.set; }
  function data() { return window.SS && window.SS.G && window.SS.G.setupData; }
  var KEY = "ss.s99.last", KEEP = ["you", "bot", "terrain", "first", "fd"], OPEN = false, TAB = "opp", FULL = false, BACK = "";

  // ---- Z-4: the last deck and settings, kept on the device; checked against the page's decks and maps before they are used ----
  (function restore() { var S = SET(), L = null; if (!S || !W()) return; try { L = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { L = null; }
    if (!L || typeof L !== "object") return; KEEP.forEach(function (k) { if (typeof L[k] === "string") S[k] = L[k]; }); })();
  function save(S) { var o = {}; KEEP.forEach(function (k) { o[k] = String(S[k] == null ? "" : S[k]); }); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } }
  function fix(S, d) { var bad = false, cs = (d.concepts || []).map(function (c) { return c.name; }), ts = (d.terrain || []).map(function (t) { return t.name; });
    if (cs.length && cs.indexOf(S.you) < 0) { S.you = cs[0]; bad = true; } if (cs.length && cs.indexOf(S.bot) < 0) { S.bot = cs[1] || cs[0]; bad = true; }
    if (S.terrain && ts.indexOf(S.terrain) < 0) { S.terrain = ""; bad = true; } if (["", "you", "bot"].indexOf(S.first || "") < 0) { S.first = ""; bad = true; }
    if (["0", "1"].indexOf(String(S.fd)) < 0) { S.fd = "0"; bad = true; } return bad; }

  function cap(s) { s = String(s || ""); return s.charAt(0) + s.slice(1).toLowerCase(); }
  function levelName(S) { var L = window.S80Level && window.S80Level.words, n = L && L.name; return (n && n[S.level]) || ""; }
  function readyLine(S) { var t = w(S.mode === "watch" ? "ready.watch_line" : "ready.line");
    return t.replace("{bot}", (window.Y99Random ? window.Y99Random.vs(S.bot, S.mode) : S.bot) || "").replace("{map}", S.terrain ? cap(S.terrain) : w("map.random")).replace("{level}", levelName(S)); }
  function setAttr(e, k, v) { if (e && e.getAttribute(k) !== v) e.setAttribute(k, v); }
  function setText(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  function mark(e, c) { if (e && !e.classList.contains(c)) e.classList.add(c); }
  function frag(h) { var t = document.createElement("template"); t.innerHTML = h; return t.content.firstElementChild; }

  function typeRow() {
    var tile = function (k) { return '<button type="button" class="z99tile" data-z99="' + k + '" aria-pressed="false"><span class="z99tn">' + esc(w("match_type." + k + ".name")) + '</span><span class="z99tl">' + esc(w("match_type." + k + ".line")) + "</span></button>"; };
    return '<section class="step z99type" aria-labelledby="z99TypeL"><h2 id="z99TypeL">' + esc(w("match_type.heading")) + '</h2><div class="z99tiles" role="group" aria-labelledby="z99TypeL">' + tile("pvai") + ($("s86Opp") ? tile("pvp") : "") + "</div>" +
      '<div class="z99wrow"><button type="button" class="z99watch" data-z99="watch" aria-pressed="false">' + esc(w("match_type.watch")) + "</button></div></section>"; }

  // ---- the set-up, laid out again after each drawing (a no-op once done) ----
  function dress() {
    var cv = $("cover"), body = $("suBody"), S = SET(), d = data();
    var on = !!(W() && cv && body && S && d && cv.dataset.screen === "play" && cv.style.display !== "none" && body.querySelector(".forces.you"));
    if (!on) { OPEN = false; return; }
    if (fix(S, d) && typeof window.setupBody === "function") return window.setupBody(d);
    var friend = body.classList.contains("s86friend"), watch = S.mode === "watch";
    mark(body, "z99");
    var deck = body.querySelector(".forces.you").closest("section"), ob = body.querySelector(".forces.bot"), tr = body.querySelector('[data-set="terrain"]');
    var parts = { opp: ob && ob.closest("section"), map: tr && tr.closest("section"), level: body.querySelector(".s80step"), rules: body.querySelector("details.more") };
    mark(deck, "z99deck"); Object.keys(parts).forEach(function (k) { mark(parts[k], "z99p"); });
    // 1. MATCH TYPE
    var mt = body.querySelector(".z99type"); if (!mt) { mt = frag(typeRow()); body.insertBefore(mt, body.firstChild); }    setAttr(mt.querySelector('[data-z99="pvai"]'), "aria-pressed", String(!friend)); setAttr(mt.querySelector('[data-z99="pvp"]'), "aria-pressed", String(friend));
    var wb = mt.querySelector('[data-z99="watch"]'); setAttr(wb, "aria-pressed", String(watch));
    // 2. YOUR DECK
    var h = deck.querySelector("h2"); setText(h, w(watch ? "deck.watch_heading" : "deck.heading"));
    // 3. the ready line, and CHANGE SETTINGS
    var rd = body.querySelector(".z99ready");
    if (!rd) { rd = frag('<button type="button" class="z99ready" id="z99Change" aria-haspopup="true"><span class="z99rl" id="z99Ready"></span><span class="z99cs">' + esc(w("ready.change")) + '<i aria-hidden="true"> ›</i></span></button>'); deck.after(rd); }
    setText(rd.querySelector(".z99rl"), readyLine(S));
    // 4. START MATCH, and DONE for the settings
    var go = body.querySelector(".go"), pg = $("pgo");
    if (pg && !pg.disabled) setText(pg, w(watch ? "start.watch" : "start.play"));
    if (go && !$("z99Done")) go.appendChild(frag('<button type="button" class="big" id="z99Done">' + esc(w("settings.done")) + "</button>"));
    if (S.mode === "bot" || watch) save(S);
    rulesTab(parts.rules, watch);
    settings(body, parts, friend);
  }

  // ---- N-1 (package 7b): the RULES tab in small pieces, written over the page's own rows ----
  // Two choices (the page's own data-set="first" and "fd" rows, renamed), then IN EVERY SKIRMISH: three short lines. FULL RULE opens, in
  // place, the page's own paragraph (battle.js's TRIAL_LIVE_NOTE row), every word kept. The rows "Concept benefits" (after the first
  // choice) and "The game ends" (after the second) are hidden: their rules are the short lines. Found by place, not by their words.
  function rulesTab(det, watch) {
    var opts = det && det.querySelector(".opts"); if (!opts || !w("rules.first")) return;
    var rowOf = function (e) { var r = e; while (r && r.parentElement !== opts) r = r.parentElement; return r; };
    var label = function (row, t) { var l = row && row.querySelector(":scope > label"); setText(l, t); };
    var fs = opts.querySelector('[data-set="first"]'), fd = opts.querySelector('[data-set="fd"]'), fr = rowOf(fs), dr = rowOf(fd);
    var plain = function (row) { return row && !row.classList.contains("z99mine") && !row.classList.contains("z99fullrule") && !row.querySelector("[data-set]"); };
    // the table limit's paragraph: the row after "The game ends" (after the second choice), against the AI Opponent only (battle.js)
    var endRow = dr && plain(dr.nextElementSibling) ? dr.nextElementSibling : null, trial = opts.querySelector(":scope > .z99fullrule");
    if (!trial && endRow && !watch) { var nx = endRow.nextElementSibling; while (nx && nx.classList.contains("z99mine")) nx = nx.nextElementSibling; if (plain(nx) && nx.querySelector(":scope > p.hint")) trial = nx; }
    if (fr) { label(fr, w("rules.first")); setText(fs.querySelector('[data-v=""]'), w("rules.first_random"));
      if (!watch) { setText(fs.querySelector('[data-v="you"]'), w("rules.first_you")); setText(fs.querySelector('[data-v="bot"]'), w("rules.first_bot")); }
      if (plain(fr.nextElementSibling)) mark(fr.nextElementSibling, "z99gone"); }
    if (dr) { label(dr, w("rules.hand")); setText(fd.querySelector('[data-v="0"]'), w("rules.hand_keep")); setText(fd.querySelector('[data-v="1"]'), w("rules.hand_new"));
      if (plain(dr.nextElementSibling)) mark(dr.nextElementSibling, "z99gone"); }
    var head = opts.querySelector(".z99every"), tail = opts.querySelector(".z99tail");
    if (!head) { head = frag('<div class="z99mine z99every"><label>' + esc(w("rules.every")) + "</label>" + (trial ? '<p class="z99line z99limit"><span>' + esc(w("rules.limit")) +
        '</span><button type="button" class="z99full" id="z99Full" aria-expanded="false" aria-controls="z99FullRule">' + esc(w("rules.full")) + "</button></p>" : "") + "</div>");
      if (trial) opts.insertBefore(head, trial); else opts.appendChild(head); }
    if (!tail) { tail = frag('<div class="z99mine z99tail"><p class="z99line">' + esc(w("rules.concepts")) + '</p><p class="z99line">' + esc(w("rules.end")) + "</p></div>");
      if (trial) trial.after(tail); else opts.appendChild(tail); }
    if (trial) { mark(trial, "z99fullrule"); if (trial.id !== "z99FullRule") trial.id = "z99FullRule"; trial.classList.toggle("z99shut", !FULL);
      setAttr(head.querySelector("#z99Full"), "aria-expanded", String(FULL)); }
  }

  // ---- CHANGE SETTINGS: the kit's tabs over the page's own rows ----
  function settings(body, parts, friend) {
    var host = body.querySelector(".z99tabs"), want = OPEN && !friend;
    body.classList.toggle("z99set", want);
    var st = document.querySelector("#cover .su-h .w91st"), sw = want ? w("settings.title") : null;   // M-2: the screen's name while the settings are open
    if (st && sw && st.textContent !== sw) st.textContent = sw;
    // N-4 (package 7b): the back control names where it goes: "‹ SKIRMISH" while the settings are open, the page's own label ("‹ PLAY") again once closed
    var bk = $("suBack"), bw = w("settings.back");
    if (bk && bw) { if (want) { if (bk.textContent !== bw) { BACK = bk.textContent; bk.textContent = bw; } } else if (BACK && bk.textContent === bw) { bk.textContent = BACK; BACK = ""; } }
    if (!want) { if (host) { host.remove(); Object.keys(parts).forEach(function (k) { if (parts[k]) parts[k].hidden = false; }); } return; }
    if (parts.rules && !parts.rules.open) parts.rules.open = true;
    if (host) return;
    host = document.createElement("div"); host.className = "z99tabs"; body.insertBefore(host, body.firstChild);
    var tabs = ["opp", "map", "level", "rules"].filter(function (k) { return parts[k]; }).map(function (k) { return { id: k, label: w("settings.tabs." + k) }; });
    if (!tabs.length) return;
    if (!parts[TAB]) TAB = tabs[0].id;
    if (window.K88 && window.K88.tabs) window.K88.tabs(host, { label: w("settings.label"), tabs: tabs, panel: function (id) { return parts[id]; }, start: TAB, onChange: function (id) { TAB = id; var cv = $("cover"); if (cv) cv.scrollTop = 0; } });
    else tabs.forEach(function (t) { parts[t.id].hidden = false; });
  }
  function open() { OPEN = true; TAB = "opp"; FULL = false; dress(); var cv = $("cover"); if (cv) cv.scrollTop = 0;
    try { var t = document.querySelector("#suBody .z99tabs [role=tab][aria-selected=true]"); if (t) t.focus({ preventScroll: true }); } catch (e) { } }
  function close() { OPEN = false; dress(); var cv = $("cover"); if (cv) cv.scrollTop = 0; try { var c = $("z99Change"); if (c) c.focus({ preventScroll: true }); } catch (e) { } }

  // ---- the presses: the tiles press the page's own (hidden) choices, so the page and the add-ons do what they did ----
  function press(sel) { var b = document.querySelector(sel); if (b) b.click(); }
  var onPress = function (e) {
    var t = e.target && e.target.closest && e.target.closest("#suBody [data-z99], #z99Change, #z99Done, #z99Full, #suBack"); if (!t) return;
    if (t.id === "suBack") { if (!OPEN) return; e.preventDefault(); e.stopImmediatePropagation(); return close(); }
    e.stopPropagation();
    if (t.id === "z99Change") return open();
    if (t.id === "z99Done") return close();
    if (t.id === "z99Full") { FULL = !FULL; return dress(); }   // N-1: FULL RULE opens and closes the whole paragraph in place
    var S = SET() || {}, friend = !!document.querySelector("#suBody.s86friend"), k = t.dataset.z99; OPEN = false;
    if (k === "pvp") { if (!friend) press('#s86Opp [data-s86="oppfriend"]'); return; }
    if (k === "pvai") { if (friend) press('#s86Opp [data-s86="oppbot"]'); else if (S.mode === "watch") press('#suBody [data-set="mode"] [data-v="bot"]'); return; }
    if (k === "watch") press('#suBody [data-set="mode"] [data-v="' + (S.mode === "watch" ? "bot" : "watch") + '"]');
  };
  window.addEventListener("click", onPress, true);   // on window, so Back closes the settings before any add-on on document sends it to PLAY (M-2)

  // ---- Z-9: PLAY's Skirmish tile says "match" ----
  function playTile() { var l = $("s7cl_skirmish"), t = w("play_tile"); if (l && t) setText(l, t); }

  var queued = false;
  function all() { queued = false; try { dress(); } catch (e) { } try { playTile(); } catch (e) { } }
  function soon() { if (queued) return; queued = true; Promise.resolve().then(all); }
  function watchPage() { if (!window.MutationObserver) return; new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "data-screen", "aria-pressed", "style"] }); all(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchPage); else watchPage();
  window.S99Setup = { words: W, open: open, close: close, isOpen: function () { return OPEN; }, fullOpen: function () { return FULL; }, title: function () { return w("settings.title"); }, ready: function () { var S = SET(); return S ? readyLine(S) : ""; } };
})();
