// Sprint 7, package 7: the operation's screens (owner: the operation's screens lane, ui-frontend).
// The way in (a Main Menu entry), the operation screen, a mission's order, the start of a mission, the orders during the
// mission (an entry in the ☰ menu) and the after-action part of the Debrief. Built on the hooks (page/00_hooks.js) and the
// globals the page already gives (window.SS); battle.js is not patched. Package 12: PLAY on the Main Menu opens a choice of CAMPAIGN (this operation)
// or SKIRMISH (the page's own Play screen, unchanged); a mission opens only when the one before it has been won, and keeps its best result.
// Every word these screens show comes from campaign/operation.json (the narrative lane's file), the labels from copy.labels;
// the one exception is the back button, which reads the page's own Main Menu button.
(function () {
  "use strict";
  window.S89_WORDS = {"brief": {"dr1": {"intent": "Take and hold the airfield, Zone 3, and break THE SOUTHERN CORPS by the end of round 4, to open the road north.", "tasks": ["Take Zone 3 in round 1; hold it.", "Keep the convoys, RED BALL, coming.", "Fight only where the corps stands."]}, "dr2": {"intent": "Hold the bridges, Zone 3, to the end of round 6 and strike what comes out of the towns, to keep the road open.", "tasks": ["Keep the Force Marker in Zone 3.", "Strike what comes out of the towns.", "Keep both Bases standing."]}, "dr3": {"intent": "Break THE GUARD ARMOR and take the crossing by the end of round 6, to open the last road to the capital.", "tasks": ["Find: reveal their Hidden cards.", "Mass fires on the counterattack.", "Take Zone 3, then push the Guard back."]}, "dr4": {"intent": "Hold the center, Zone 3, to the end of round 5, so the defenders can no longer claim the city as their own.", "tasks": ["Never fall back from Zone 3.", "Keep the Hub working.", "Keep the convoy, RED BALL, alive."]}, "labels": {"bot": "ENEMY", "commanders_intent": "MISSION", "key_tasks": "KEY TASKS", "start": "START THE MISSION", "you": "YOU"}, "m1": {"intent": "Clear MOUNTAIN PASS by the end of round 8, driving the enemy off its home edge, to open the road to the capital.", "tasks": ["Reach Contact by round 3.", "Win every Frontline contest.", "Keep Supply on both Bases."]}, "m2": {"intent": "Hold the crest, Zone 3, until the battle ends after round 6, to keep the pass open for the relief force.", "tasks": ["Keep the Force Marker in Zone 3.", "Strike every round.", "Keep the Hub working."]}, "tabs": {"brief": "BRIEF", "doctrine": "DOCTRINE", "order": "ORDER"}}, "loading": {"labels": {"task": "TASK"}, "missions": {"dr1": {"line": "Overnight the corps' border watch posts were destroyed.", "task": "Take Zone 3 in round 1; hold it."}, "dr2": {"line": "A sandstorm, DUST WALL, grounds every helicopter for the first two rounds.", "task": "Keep the Force Marker in Zone 3."}, "dr3": {"line": "The Guard's high command expects our main attack from the north.", "task": "Find: reveal their Hidden cards."}, "dr4": {"line": "Two days ago a first armored run tested the defense. Today we go in to stay.", "task": "Never fall back from Zone 3."}, "m1": {"line": "The enemy trades ground for time and drains our ISR and our Bases' Supply.", "task": "Reach Contact by round 3."}, "m2": {"line": "The enemy cannot afford a long fight. Relief follows round 6.", "task": "Keep the Force Marker in Zone 3."}}, "skirmish": {"line": "{you} vs {bot} \u00b7 Map: {ground}"}, "status": "Setting up the battle"}};   // patches_89_brief.py: docs/plans/sprint13/words/menus_words.json
  var OP = null, CUR = null, PENDING = null, AFTER_MENU = null, FROM_PLAY = false, MEM = {}, KEY = "ss.s7ops.progress";
    var LABELS = { situation: "", mission: "", execution: "", sustainment: "", command: "", intent: "", you: "", bot: "", close: "", learn: "" };   // every label is copy.labels in the data
  var PARAS = ["situation", "mission", "execution", "sustainment", "command"];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };
  function lab(k) { var c = (OP && OP.copy && OP.copy.labels) || {}; return c[k] != null ? c[k] : LABELS[k]; }
  function copy(k) { return (OP && OP.copy && OP.copy[k]) || ""; }
  function paras(t) { return String(t || "").split(/\n\s*\n/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); }
  function missions() { return (OP && OP.missions) || []; }
  function byId(id) { return missions().filter(function (m) { return m.id === id; })[0] || null; }
  function nextOf(m) { var ms = missions(), i = ms.indexOf(m); return i >= 0 && i + 1 < ms.length ? ms[i + 1] : null; }

  // ---- what the player has completed: in the browser when it allows, else for this open page only ----
  var OPS = [];
  function opKey() { return (OP && OP.progress_key) || KEY; }
  function progress() { try { var raw = localStorage.getItem(opKey()); if (raw) return JSON.parse(raw) || {}; } catch (e) { } return MEM[opKey()] || {}; }
  // package 12 (the lead, 25 Nov): a mission opens only when the one before it has been won; a mission keeps its best result,
  // so a win once made is never lost by a later replay (the three victories first, then the even results, then the defeats)
  var RANK = { decisive: 9, pyrrhic: 8, points: 7, stalemate: 5, protraction: 5, draw: 5, defeat_points: 3, defeat_pyrrhic: 2, defeat_decisive: 1 };
  function won(key) { return /^(decisive|pyrrhic|points)$/.test(key || ""); }
  function record(id, key) { var p = progress(), old = p[id]; if (!old || (RANK[key] || 0) >= (RANK[old] || 0)) p[id] = key; MEM[opKey()] = p; try { localStorage.setItem(opKey(), JSON.stringify(p)); } catch (e) { } }
  function stateOf(m) { var ms = missions(), i = ms.indexOf(m), p = progress();
    if (i > 0 && !won(p[ms[i - 1].id])) return { locked: true, after: ms[i - 1] };   // locked comes first: a result kept from an older page does not open it
    if (p[m.id]) return { done: true, key: p[m.id] };
    return { ready: true }; }
  function fill(t, o) { return String(t || "").replace(/\{(\w+)\}/g, function (x, k) { return o[k] != null ? o[k] : ""; }); }

  // ---- the result from the player's side (seat 0 is the player) ----
  function resultKey(r) { if (!r || !r.kind) return "";
    if (r.winner === 1 && /^(decisive|pyrrhic|points)$/.test(r.kind)) return "defeat_" + r.kind;
    return r.kind; }
  function resultName(key) { var n = (OP && OP.copy && OP.copy.result_names) || {}; return n[key] || ""; }

  // ---- the overlay that holds the operation screen and the orders ----
  function layer() { var el = $("s7ops"); if (!el) { el = document.createElement("div"); el.id = "s7ops"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.hidden = true; document.body.appendChild(el); el.addEventListener("click", onClick); } return el; }
  function close() { var el = $("s7ops"); if (el) { el.hidden = true; el.innerHTML = ""; } }
  function backWord() { var b = $("suBack"); return b && (!b.dataset.up || b.dataset.up === "menu") ? b.textContent : "‹ Main Menu"; }   // the page's own Main Menu button
  function show(html, label, focusSel) { var el = layer(); el.innerHTML = html; el.setAttribute("aria-label", label || ""); el.hidden = false;
    var sc = el.querySelector(".s7scroll"); if (sc) sc.scrollTop = 0; try { (el.querySelector(focusSel || "button") || el).focus({ preventScroll: true }); } catch (e) { } }

  function forces(m) { var ln = m.lists || {}, nm = function (s) { return ln[s] && ln[s].name ? esc(ln[s].name) + " · " : ""; };
    return '<p class="s7f"><span class="fr"><i aria-hidden="true">■</i> ' + nm("you") + esc(m.you) + " <small>" + esc(lab("you")) + '</small></span> <span class="ho"><i aria-hidden="true">◆</i> ' + nm("bot") + esc(m.bot) + " <small>" + esc(lab("bot")) + "</small></span></p>"; }
  function headLine(m) { return esc(lab("mission")) + " " + esc(m.number) + ": " + esc(m.title); }

  function many() { return OPS.length > 1 && !!window.S80Ops; }
  function showOperation() {
    var h = '<div class="s7scroll"><div class="s7in">' + (many() ? '<button class="ghost s7back" data-s7="ops">' + esc("‹ " + window.S80Ops.listName()) + "</button>" : FROM_PLAY ? '<button class="ghost s7back" data-s7="play">' + esc(copy("play_back")) + "</button>" : '<button class="ghost s7back" data-s7="menu">' + esc(backWord()) + "</button>") +
      '<h2 class="s7t" id="s7h">' + esc(copy("list_heading") || OP.name) + '</h2><p class="s7tag">' + esc(OP.tagline) + "</p>" + paras(OP.intro) + '<ol class="s7ms">';
    missions().forEach(function (m) { var st = stateOf(m);
      var body = '<span class="s7n" aria-hidden="true">' + esc(m.number) + '</span><span class="s7mb"><b>' + esc(m.title) + "</b><span>" + esc(m.place) + "</span>" + forces(m).replace(/<p class="s7f">|<\/p>/g, "") +
        '<span class="s7st">' + (st.done ? '<i aria-hidden="true">' + (won(st.key) ? "✓" : "·") + "</i> " + esc(resultName(st.key)) : st.locked ? esc(fill(copy("locked"), { prev: st.after.title })) : "") + "</span></span>" + (st.locked ? "" : '<i class="s7go" aria-hidden="true">→</i>');
      h += "<li>" + (st.locked ? '<div class="s7m locked" aria-disabled="true">' + body + "</div>" : '<button class="s7m' + (st.ready ? " ready" : " done") + '" data-s7="order" data-m="' + esc(m.id) + '">' + body + "</button>") + "</li>"; });
    show(h + "</ol></div></div>", copy("list_heading") || OP.name, ".s7m.ready, .s7m.done, .s7back");
  }

  // ---- package 12: PLAY opens a choice of CAMPAIGN (the operation) or SKIRMISH (the page's own Play screen, as it is) ----
  function showPlay() { FROM_PLAY = false;
    var opt = function (k, cls) { return '<li><button class="s7m s7c ' + cls + '" data-s7="' + k + '" aria-labelledby="s7c_' + k + '" aria-describedby="s7cl_' + k + '"><span class="s7mb"><b id="s7c_' + k + '">' + esc(copy(k)) + '</b><span id="s7cl_' + k + '">' + esc(copy(k + "_line")) + '</span></span><i class="s7go" aria-hidden="true">→</i></button></li>'; };
    show('<div class="s7scroll"><div class="s7in s7play"><button class="ghost s7back" data-s7="menu" data-f="play">' + esc(backWord()) + "</button>" +
      '<h2 class="s7t" id="s7h">' + esc(copy("play_title")) + '</h2><ul class="s7ms" aria-labelledby="s7h">' + opt("campaign", "ready") + opt("skirmish", "") + "</ul></div></div>", copy("play_title"), "[data-s7=campaign]"); }
  // package 16: the Play screen (SKIRMISH) goes back to PLAY's choice, one level up, and its Back says so (copy.play_back)
  function backUp(sc) { return sc === "play" && OP && copy("play_back") ? { go: "s7play", label: copy("play_back") } : null; }
  function toPlay() { if (!$("suBody")) return; window.SSScreens.open("menu");   // Sprint 18 M3: the Main Menu by its name (page/40_screens.js), no hidden press
    showPlay(); try { var sk = document.querySelector("#s7ops [data-s7=skirmish]"); if (sk) sk.focus({ preventScroll: true }); } catch (x) { } }
  function playButton() { return document.querySelector("#suBody [data-go=play]"); }
  function openSkirmish() { if (!$("suBody")) return; close();
    window.SSScreens.open("skirmish"); }   // the cover's own lines draw its Play screen, as from the old PLAY (Sprint 18 M3: by its name, page/40_screens.js)

  function orderBody(m) {
    var o = m.order || {}, h = '<header class="s7oh"><p>' + esc(OP.name) + '</p><h2 class="s7t" id="s7h">' + headLine(m) + '</h2><p>' + esc(m.place) + "</p>" + forces(m) + "</header>";
    if (m.picture && window.S7Picture) h += window.S7Picture.figure(m);   // package 16: the mission's picture above the SITUATION (40_brief.js)
    if (m.handicap && String(m.handicap).trim()) h += '<div class="s7hc" role="note"><i aria-hidden="true">⚠</i><p>' + esc(m.handicap) + "</p></div>";
    // the commander's intent opens paragraph 3, as an operation order carries it
    h += '<ol class="s7o">' + PARAS.map(function (k, i) { var intent = k === "execution" && m.intent ? '<div class="s7int"><h4>' + esc(lab("intent")) + "</h4>" + paras(m.intent) + "</div>" : "";
      return o[k] || intent ? "<li><h3>" + (i + 1) + ". " + esc(lab(k)) + "</h3>" + intent + paras(o[k]) + "</li>" : ""; }).join("") + "</ol>";
    if (m.learn && m.learn.text) h += '<div class="s7learn">' + (lab("learn") ? "<h3>" + esc(lab("learn")) + "</h3>" : "") + "<blockquote>" + paras(m.learn.text) + "</blockquote>" + (m.learn.source ? "<cite>" + esc(m.learn.source) + "</cite>" : "") + "</div>";
    return h;
  }
  function openCampaign() { FROM_PLAY = true; if (many()) return window.S80Ops.list(); showOperation(); }
  function showOrder(m) {
    if (window.S89Brief && !window.S89_OFF) try { if (window.S89Brief.show(m)) return; } catch (e89) { try { console.warn("89_brief: the briefing", e89); } catch (x) { } }   // patches_89_brief.py
    var h = '<div class="s7scroll"><div class="s7in"><button class="ghost s7back" data-s7="op">' + esc("‹ " + (copy("list_heading") || OP.name)) + "</button>" + orderBody(m) + "</div></div>" +
      '<div class="s7foot"><button class="big s7start" data-s7="start" data-m="' + esc(m.id) + '">' + esc(copy("brief_button")) + "</button></div>";
    show(h, headLine(m).replace(/&amp;/g, "&"), ".s7start");
    if (window.S80Ops) try { window.S80Ops.brief(m, $("s7ops")); } catch (e) { try { console.warn("80_ops: the briefing", e); } catch (x) { } }
  }

  // ---- the start: the page's own Play screen and Start button, with the mission's choices for this one start ----
  function startMission(m) {
    var S = window.SS && window.SS.set, cover = $("cover"); if (!S || !cover) return;
    var keep = { you: S.you, bot: S.bot, terrain: S.terrain, first: S.first, mode: S.mode, trial: S.trial, screen: S.screen || "menu", wdest: S.wdest, wref: S.wref, wfix: S.wfix };
    PENDING = { m: m, keep: keep }; window.S89Pending = m;   // patches_89_brief.py: the loading screen names the mission (FIGHT IT AGAIN starts with no briefing open)
    S.mode = "bot"; S.trial = m.table_limit_and_withdraw === false ? "0" : "1"; S.wdest = "3"; S.wref = "2"; S.wfix = "0"; S.you = m.you; S.bot = m.bot; S.terrain = m.terrain || ""; S.first = m.first === "bot" ? "bot" : m.first === "you" ? "you" : "";
    window.SSScreens.open("skirmish");   // the cover's own lines draw the Play screen (Sprint 18 M3: by its name, page/40_screens.js)
    var go = $("pgo"); if (!go || go.disabled) { PENDING = null; window.S89Pending = null; Object.assign(S, keep); return; }
    var sb = document.querySelector("#s7ops .s7start"); if (sb) sb.disabled = true;
    window.SSStart.start(Object.assign(window.SSStart.fromSet(), { kind: "mission", mission: m, from: "briefing" }), go);   // Sprint 18 M2: the start-up service, no press of #pgo
    var n = 0, iv = setInterval(function () { var er = $("serr"); n++;
      if (cover.style.display === "none") { clearInterval(iv); close(); }
      else if ((er && er.textContent) || n > 600) { clearInterval(iv); close(); window.S7Mission = null; } }, 200);   // a start that failed shows the page's own error and Back
  }

  // ---- the orders during the mission: an entry in the ☰ menu ----
  function menuEntry() { var mn = $("menu"), b = $("s7Orders"); if (!mn) return;
    if (!CUR) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("button"); b.className = "ghost"; b.id = "s7Orders"; var first = mn.querySelector(":scope > button"); mn.insertBefore(b, first); }   /* patches_99_x_tablemenu.py: the first entry, never a tab */
    b.textContent = headLine(CUR).replace(/&amp;/g, "&"); }
  function showOrdersInGame() { if (!CUR) return; var o = CUR.order || {};
    if (window.S99xOrder && !window.S99X_OFF) try { if (window.S99xOrder.inGame(CUR)) return; } catch (e99x) { try { console.warn("99_x_order: the order in play", e99x); } catch (x) { } }   // patches_99_x_order.py
    var h = '<div class="s7scroll"><div class="s7in"><header class="s7oh"><p>' + esc(OP.name) + '</p><h2 class="s7t" id="s7h">' + headLine(CUR) + "</h2></header>" +
      (o.mission ? "<h3>2. " + esc(lab("mission")) + "</h3>" + paras(o.mission) : "") + (CUR.intent ? '<div class="s7int"><h3>' + esc(lab("intent")) + "</h3>" + paras(CUR.intent) + "</div>" : "") + "</div></div>" +
      '<div class="s7foot"><button class="big" data-s7="close">' + esc(lab("close")) + "</button></div>";
    show(h, headLine(CUR).replace(/&amp;/g, "&"), "[data-s7=close]"); }

  function leaveDebrief(then) { var S = window.SS && window.SS.set, b = $("dNew"); if (!b) return; if (S) S.screen = "menu"; AFTER_MENU = then; b.click(); }

  function onClick(e) { var b = e.target.closest("button[data-s7]"); if (!b) return; var a = b.dataset.s7, m = byId(b.dataset.m);
    if (a === "menu" || a === "close") { close(); FROM_PLAY = false; try { var t = a === "menu" ? (b.dataset.f === "play" ? playButton() : $("s7Op") || document.querySelector("#suBody nav.mm > .mprim")) : $("bMenu"); if (t) t.focus({ preventScroll: true }); } catch (x) { } return; }
    if (a === "play") return showPlay();
    if (a === "campaign") return openCampaign();
    if (a === "skirmish") return openSkirmish();
    if (a === "op") return showOperation();
    if (a === "ops" && many()) return window.S80Ops.list();
    if (a === "useop" && OPS[+b.dataset.op]) { OP = OPS[+b.dataset.op]; return showOperation(); }
    if (a === "order" && m) return showOrder(m);
    if (a === "start" && m) return startMission(m); }

  document.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || !OP) return;
    if (b.id === "suBack" && b.dataset.up === "s7play") { e.stopPropagation(); return toPlay(); }
    if (b.id === "s7Op") { e.stopPropagation(); FROM_PLAY = false; if (many()) return window.S80Ops.list(); return showOperation(); }
    if (b.dataset.go === "play" && !b.dataset.s7pass && b.closest("#suBody")) { e.stopPropagation(); return showPlay(); }
    if (b.id === "s7Orders") { e.stopPropagation(); var mn = $("menu"); if (mn) mn.hidden = true; return showOrdersInGame(); }
    if (b.dataset.s7d) { e.stopPropagation(); var m = byId(b.dataset.m); if (!m) return;
      if (b.dataset.s7d === "again") return leaveDebrief(function () { startMission(m); });
      if (b.dataset.s7d === "next") return leaveDebrief(function () { showOrder(m); });
      return leaveDebrief(showOperation); } }, true);
  addEventListener("keydown", function (e) { var el = $("s7ops"); if (e.key !== "Escape" || !el || el.hidden) return; e.preventDefault(); e.stopImmediatePropagation();
    var b = el.querySelector(".s7back, [data-s7=close]"); if (b) b.click(); }, true);

  // ---- the hooks ----
  function menuHook(d) { if (!OP || !d.el) return; var nav = d.el.querySelector("nav.mm"); if (!nav || $("s7Op")) return;
    var old = window.S87Menu ? null : nav.querySelector(".mprim"), line = old && old.nextElementSibling;   // patches_87_menu.py: the big button stays
    if (old) { old.className = "ghost mi"; var ar = old.querySelector("i"); if (ar) ar.textContent = "→"; var list = nav.querySelector(".mlist"); if (line && line.classList.contains("mline")) { line.className = "sr"; } if (list) { list.insertBefore(old, list.firstChild); if (line) old.after(line); } }
    if (!window.S87Menu) nav.insertAdjacentHTML("afterbegin", '<button class="big mprim" id="s7Op" aria-describedby="md_s7op"><span>' + esc(copy("menu_title")) + '</span><i aria-hidden="true">↗</i></button><p class="mline" id="md_s7op">' + esc(copy("menu_line")) + "</p>");
    try { dispatchEvent(new Event("resize")); } catch (x) { }   // the page fits the key-art band to the menu's new height
    if (AFTER_MENU) { var f = AFTER_MENU; AFTER_MENU = null; setTimeout(f, 0); } }
  function startHook(d) { var r = d.request || {};
    if (!PENDING || r.tutorial) { PENDING = null; CUR = null; menuEntry(); window.S7Mission = null; return; }
    var m = PENDING.m, S = window.SS && window.SS.set;   // the mission's choices are on the request already (its part, below)
    if (S) Object.assign(S, PENDING.keep);   // an ordinary game from PLAY afterwards keeps the player's own choices
    CUR = m; PENDING = null; menuEntry(); window.S7Mission = { id: m.id, title: m.title }; }
  function overHook(d) { var G = window.SS && window.SS.G; if (!CUR || (G && G.replay)) return;
    var r = d.over && d.over.result; record(CUR.id, resultKey(r) || "draw"); }
  function debriefHook(d) { var G = window.SS && window.SS.G; if (d.el) d.el.classList.toggle("s7mdb", !!(CUR && !(G && G.replay)));   // a mission's review: its small print at 16 px (30_ops.css)
    if (!CUR || !d.el || (G && G.replay)) return; var m = CUR, db = d.el.querySelector(".db"); if (!db) return;
    var old = $("s7-deb"); if (old) old.remove(); var oi = $("s7-intent"); if (oi) oi.remove();
    var r = d.over && d.over.result, key = resultKey(r), nx = nextOf(m), sec = document.createElement("section"); sec.id = "s7-deb";
    // package 12: after a win, as before; otherwise FIGHT IT AGAIN leads, NEXT MISSION shows only if an earlier win opened it,
    // and the line about the next mission gives way to one that says what opens it
    var win = won(key), open = nx && !stateOf(nx).locked, nextLine = !nx || win ? m.next : open ? "" : fill(copy("locked_after"), { next: nx.title, prev: m.title });
    var buttons = '<div class="s7db">' + (open && win ? '<button class="big" data-s7d="next" data-m="' + esc(nx.id) + '">' + esc(copy("onward")) + "</button>" : "") +
      '<button class="' + (open && win ? "ghost" : "big") + '" data-s7d="again" data-m="' + esc(m.id) + '">' + esc(copy("again")) + "</button>" + (open && !win ? '<button class="ghost" data-s7d="next" data-m="' + esc(nx.id) + '">' + esc(copy("onward")) + "</button>" : "") + '<button class="ghost" data-s7d="op" data-m="' + esc(m.id) + '">' + esc("‹ " + (copy("list_heading") || OP.name)) + "</button></div>";
    var res = db.querySelector("#s7-result") || $("s7-result"), slot = res && db.contains(res) && res.querySelector(".s7r-mission");   // the Debrief's own block: the end strip under the Debrief carries a block with the same id
    if (slot) {   // the table lane's block says the result once: its name from the data, the mission's ending in the slot, the intent in one small line
      var nm = res.querySelector(".s7r-name"); if (nm && resultName(key)) nm.textContent = resultName(key);
      slot.textContent = (m.endings || {})[key] || ""; slot.hidden = !slot.textContent;
      if (m.intent) { var il = document.createElement("p"); il.id = "s7-intent"; il.className = "s7r-intent"; il.textContent = lab("intent") + ": " + m.intent; slot.after(il); }
      sec.className = "s7after"; sec.innerHTML = (nextLine ? '<p class="s7next">' + esc(nextLine) + "</p>" : "") + buttons; res.after(sec);
    } else {
    sec.setAttribute("aria-labelledby", "s7dk");
    sec.innerHTML = '<p class="s7dh">' + esc(copy("debrief_heading")) + " · " + headLine(m) + '</p><h2 class="s7dk" id="s7dk">' + esc(resultName(key)) + "</h2>" +
      '<div class="s7cmp"><div class="s7was">' + paras((m.endings || {})[key]) + (r && r.words ? '<p class="s7w">' + esc(r.words) + "</p>" : "") + "</div>" +
      '<div class="s7int"><h3>' + esc(lab("intent")) + "</h3>" + paras(m.intent) + "</div></div>" + (nextLine ? '<p class="s7next">' + esc(nextLine) + "</p>" : "") + buttons;
    if (res && db.contains(res)) res.after(sec); else db.insertBefore(sec, db.firstChild); }
    var rd = $("dRedeploy"); if (rd) rd.hidden = true;   // in a mission, the "again" button (copy.again) takes Redeploy's place (Redeploy would start the Play screen's own matchup)
    db.scrollTop = 0; }

  // window.S7Mission ({id, title}) lasts from a mission's start request until the player leaves that game: the setup screens
  // (Main Menu, Play, Training) coming back means the game was left, whether by the Debrief's buttons or by abandoning it
  window.S7Mission = null;
  if (window.SS_TEST_NAME) document.documentElement.classList.add("s7test");
  (function watchCover() { var cv = $("cover"); if (!cv || !window.MutationObserver) return setTimeout(watchCover, 500);
    new MutationObserver(function () { if (cv.style.display !== "none" && !PENDING) window.S7Mission = null; }).observe(cv, { attributes: true, attributeFilter: ["style"] }); })();
  // Sprint 18 M2: a mission's part of the start-up record's request (page/40_start.js), in place of rewriting it in the start hook
  (window.SSStartParts = window.SSStartParts || []).push(function (rec, r) { var m = rec.mission; if (rec.kind !== "mission" || !m) return;
    r.you = m.you; r.bot = m.bot; r.terrain = m.terrain || ""; r.spectate = "";
    r.first = m.first === "bot" ? "bot" : m.first === "you" ? "you" : ""; r.scenario = JSON.parse(JSON.stringify(m.scenario || {})); });
  if (window.SSHooks) { SSHooks.on("menu", menuHook); SSHooks.on("start", startHook); SSHooks.on("over", overHook); SSHooks.on("debrief", debriefHook); }
  // a mission whose enemy has its own words (enemy_alternates, keyed by the enemy's name) reads them in place of the general ones
  function withEnemy(m) { var a = m && m.enemy_alternates && m.enemy_alternates[m.bot]; if (!a) return m; var out = Object.assign({}, m), o = Object.assign({}, m.order || {}), e = Object.assign({}, m.endings || {});
    Object.keys(a).forEach(function (k) { if (k === "endings") Object.assign(e, a.endings); else if (PARAS.indexOf(k) >= 0) o[k] = a[k]; else if (k !== "order") out[k] = a[k]; else Object.assign(o, a.order); });
    out.order = o; out.endings = e; return out; }
  function getJ(f) { return fetch("campaign/" + f).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function prep(j, f) { j.missions = (j.missions || []).map(withEnemy); j.file = f; if (f !== "operation.json") j.progress_key = KEY + "." + (j.id || f.replace(/\.json$/, "")); return j; }
  getJ("index.json").then(function (ix) { var fs = (ix && ix.operations) || []; if (!fs.length) throw new Error("empty index");
    return Promise.all(fs.map(function (f) { return getJ(f).then(function (j) { return prep(j, f); }, function () { return null; }); })).then(function (a) { a = a.filter(Boolean); if (!a.length) throw new Error("no operation"); return a; }); })
  .catch(function () { return getJ("operation.json").then(function (j) { return [prep(j, "operation.json")]; }); })
  .then(function (a) { OPS = a; return a[0]; }).then(function (j) { OP = j;
    var el = document.querySelector("#suBody nav.mm"); if (el) menuHook({ el: $("suBody") }); }, function () { OP = null; });
  window.S7OPS = { openSkirmish: function () { return openSkirmish(); }, openCampaign: function () { return openCampaign(); },   /* patches_99_zz_ways.py */ orderBody: orderBody, lab: lab, home: function () { FROM_PLAY = false; }, ops: function () { return OPS; }, use: function (o) { if (OPS.indexOf(o) >= 0) OP = o; }, show: show, showOperation: showOperation, fromPlay: function () { return FROM_PLAY; }, esc: esc, progressOf: function (o) { var k = OP; OP = o; try { return progress(); } finally { OP = k; } }, wonKey: won, withEnemy: withEnemy, resultKey: resultKey, resultName: resultName, progress: progress, op: function () { return OP; }, current: function () { return CUR; }, key: KEY, backUp: backUp, copy: copy, byId: byId, showPlay: showPlay };
})();
