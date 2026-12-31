/* The redesign's way into a match and out of it (Sprint 19, E5; made again in Sprint 20, M0-52b). Loaded after 99_zzzz_s19r_game.js; acts only
   with ?rules=45r in the address.
   The main menu: PLAY starts a match at once and the line under it names what will be dealt; SET UP beside it opens SKIRMISH (your deck, the
   opponent, the map, the rules, a deck to read). Nothing here opens unless it is pressed.
   Play Again (entry BU): every setting the player chose is kept, every setting left on Random is thrown again.
   The choices are the redesign's own (ss.45r.setup); today's game keeps its own places (patches_99_zzzz_s20f_faces.py, STORE). */
(function () {
  "use strict";
  var S = window.S45, KEY = "ss.45r.setup", $ = function (id) { return document.getElementById(id); };
  if (!S || !S.wanted) return;
  var FIRST_DECK = "Spectrum";   /* the deck of a player who has not played one yet: the one with the most painted units */
  var COVER = { Spearhead: ["DON05", 50, 62], Bulwark: ["AUS07", 48, 66], "Kill Chain": ["USC01", 55, 45], Spectrum: ["ARI05", 60, 62] };   /* each deck's picture: a painting of one of its own cards, and the middle of the part shown */
  function IN() { return window.S45_IN; }
  var SET = { you: "", bot: "", terrain: "", first: "", build: "starter_70", pay: "", payChosen: "" };   /* you: "" is no last deck. pay: "1" asks which Bases pay, "" lets the page pay */
  try { var kept = JSON.parse(localStorage.getItem(KEY) || "null"); Object.keys(SET).forEach(function (k) { if (kept && typeof kept[k] === "string") SET[k] = kept[k]; }); } catch (e) { }
  if (!SET.payChosen) SET.pay = "";   /* "1" was once the default and was kept by any press on the old sheet: it counts only when the player has pressed it (M0-30q) */
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(SET)); } catch (e) { } }
  function you() { return SET.you || FIRST_DECK; }
  function land(k) { var d = S.data && S.data.terrains.filter(function (t) { return t.key === k; })[0]; return d || null; }
  function known() {   /* a kept choice this build does not have is dropped */
    var d = S.data, has = function (n) { return d.starters.some(function (s) { return s.name === n; }); }; if (SET.you && !has(SET.you)) SET.you = ""; if (SET.bot && !has(SET.bot)) SET.bot = ""; if (SET.terrain && !land(SET.terrain)) SET.terrain = "";
    if (["", "you", "bot"].indexOf(SET.first) < 0) SET.first = ""; if (["starter_70", "stress_80"].indexOf(SET.build) < 0) SET.build = "starter_70";
  }
  function against() { return SET.bot ? SET.bot.toUpperCase() : "Random AI Opponent"; }
  function match() { if (SET.terrain && !S.data) return ""; return you().toUpperCase() + " vs " + against() + " \u00b7 " + (SET.terrain ? land(SET.terrain).name : "RANDOM MAP"); }

  // ---------------------------------------------------------------- the main menu
  function dress(d) {
    var nav = ((d && d.el) || document).querySelector("nav.mm:not(.lib)"), big = nav && nav.querySelector(":scope > .mprim"); if (!big || $("s20Play") && nav.contains($("s20Play"))) return;
    var line = nav.querySelector(":scope > .mline"), set = document.createElement("button"), p = document.createElement("p"), camp = nav.querySelector('.mlist [data-go="play"]');
    nav.classList.add("s20nav"); big.id = "s20Play"; big.removeAttribute("data-go"); big.removeAttribute("data-way"); big.querySelector("span").outerHTML = "<b>PLAY</b>"; big.setAttribute("aria-describedby", "s20Line"); big.onclick = function (e) { e.stopPropagation(); start(); };
    p.id = "s20Line"; p.textContent = match() || "\u00a0"; if (line) line.replaceWith(p); else big.after(p);
    set.type = "button"; set.id = "s20Set"; set.className = "ghost mi"; set.textContent = "SET UP"; set.setAttribute("aria-label", "Set up: your deck, the opponent, the map and the rules"); set.onclick = function (e) { e.stopPropagation(); open("skirmish"); }; big.after(set);
    if (camp) { camp.removeAttribute("data-go"); camp.id = "s20Camp"; camp.querySelector("span").textContent = "CAMPAIGN"; var sr = nav.querySelector("#md_play"); if (sr) sr.textContent = "Missions, one after another.";
      camp.onclick = function (e) { e.stopPropagation(); var O = window.S7OPS; if (!O) return; if (O.home) O.home(); if (O.ops().length > 1 && window.S80Ops) S80Ops.list(); else O.showOperation(); }; }
  }
  if (window.SSHooks) SSHooks.on("menu", dress);
  S.menu = function () {   /* battle.js calls this each time it comes to the menu */
    document.documentElement.classList.remove("s45g"); BUSY = false; dress(); S.load().then(function () { known(); var p = $("s20Line"); if (p) p.textContent = match(); if (AT) draw(); }, function () { });
  };
  S.setUp = function () { var out = $("cover").style.display === "none"; open("skirmish"); if (out) IN().quit(true); };   /* from the table: the match is left, and this screen already stands over the menu that comes */

  // ---------------------------------------------------------------- SKIRMISH, its settings, and a deck to read: one layer over the menu
  var AT = "", TAB = "bot", DECK = "", box = null, BUSY = false, esc = S.esc;
  function layer() {
    if (box) return box; box = document.createElement("section"); box.id = "s20Skir"; box.hidden = true; box.tabIndex = -1; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); document.body.appendChild(box);
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-w]"); if (!b) return; e.stopPropagation(); var a = b.dataset.w.split("|"); press(a[0], a[1], a[2]); });
    box.addEventListener("keydown", function (e) {
      if (S.shown && S.shown()) return; if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return press("back"); }
      var t = e.target.closest('[role="tab"]'); if (t && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); var T = ["bot", "terrain", "rules"]; press("tab", T[(T.indexOf(TAB) + (e.key === "ArrowRight" ? 1 : 2)) % 3]); var n = box.querySelector('[role="tab"][aria-selected="true"]'); if (n) n.focus(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && AT && (!document.activeElement || document.activeElement === document.body) && !(S.shown && S.shown())) { e.preventDefault(); press("back"); } });   // with no button in hand, Escape still goes back
    return box;
  }
  function open(at, tab) { layer(); AT = at; if (tab) TAB = tab; box.hidden = false; $("cover").inert = true; draw(); box.scrollTop = 0; try { (box.querySelector(at === "skirmish" ? '[data-w^="you|"][aria-pressed="true"]' : ".k88-back") || box).focus({ preventScroll: true }); } catch (e) { } var held = function (bad) { if (!AT) return; var e = document.activeElement, w = e && box.contains(e) && (e.dataset.w || (e.classList.contains("k88-back") ? "back" : "")); draw(bad); var b = w && box.querySelector('[data-w="' + w.replace(/"/g, '\\"') + '"]'); if (b) b.focus({ preventScroll: true }); };   // the keyboard keeps its place when the cards arrive
    S.load().then(function () { known(); held(); }, function () { held(true); }); }
  function shut() { AT = ""; if (box) box.hidden = true; $("cover").inert = !!($("notice") && !$("notice").classList.contains("again")); var p = $("s20Line"); if (p) p.textContent = match() || "\u00a0"; }
  function press(what, v, w) {
    if (what === "back") { if (AT === "skirmish") { shut(); try { $("s20Set").focus({ preventScroll: true }); } catch (e) { } return; } var was = AT; open("skirmish"); var b = box.querySelector(was === "deck" ? '[data-w="read"]' : '[data-w="settings"]'); if (b) b.focus({ preventScroll: true }); return; }
    if (what === "you") { SET.you = v; keep(); return again('[data-w="you|' + v + '"]'); }
    if (what === "set") { SET[v] = w; keep(); return again('[data-w="set|' + v + "|" + w + '"]'); }
    if (what === "tab") { TAB = v; return again('[data-w="tab|' + v + '"]'); }
    if (what === "settings") return open("settings"); if (what === "start") return start();
    if (what === "read") { DECK = v || you(); return open("deck"); } if (what === "deck") { DECK = v; box.scrollTop = 0; return again('[data-w="deck|' + v + '"]'); }
    if (what === "card") return S.read(S.data.faces[v], { look: true, back: function () { S.hide(); var c = box.querySelector('[data-w="card|' + v.replace(/"/g, '\\"') + '"]'); if (c) c.focus({ preventScroll: true }); } });
    if (what === "reload") return location.reload();
  }
  function again(sel) { var y = box.querySelector(".wy"), top = y ? y.scrollTop : 0; draw(); y = box.querySelector(".wy"); if (y) y.scrollTop = top; var b = box.querySelector(sel); if (b) b.focus({ preventScroll: true }); }
  function head(back, title) { return '<header><button type="button" class="k88-back" data-w="back">\u2039 ' + back + '</button><h2 class="t">' + title + "</h2></header>"; }
  function pick(w, on, name, more, cls) { return '<button type="button" class="wt' + (cls || "") + '" data-w="' + esc(w) + '" aria-pressed="' + on + '"><b>' + esc(name) + "</b>" + (more ? "<small>" + esc(more) + "</small>" : "") + "</button>"; }
  function seg(key, label, list) { return "<h3>" + label + '</h3><div class="wsg">' + list.map(function (c) { return pick("set|" + key + "|" + c[0], SET[key] === c[0], c[1], c[2]); }).join("") + "</div>"; }
  function draw(failed) {
    if (!AT) return; var d = S.data, h; box.className = "w-" + AT; box.setAttribute("aria-label", AT === "deck" ? "Read the deck" : AT === "settings" ? "Skirmish settings" : "Skirmish");
    if (!d) { box.innerHTML = head("MAIN MENU", "SKIRMISH") + '<div class="wy"><p class="wn">' + (failed ? "The cards could not be loaded." : "Loading the cards.") + "</p>" + (failed ? '<button type="button" class="k88-btn k88-primary" data-w="reload">TRY AGAIN</button>' : "") + "</div>"; return; }
    if (AT === "skirmish") {
      var P = window.FACE45_PICTURES || {}, mine = d.starters.filter(function (s) { return s.name === you(); })[0];
      h = head("MAIN MENU", "SKIRMISH") + '<div class="wy"><div class="wh"><h3>YOUR DECK</h3><button type="button" class="wl" data-w="read">Read the deck</button></div><div class="wd">' + d.starters.map(function (s) { var on = s.name === you(), c = COVER[s.name], pic = c && P[c[0]];
        return '<button type="button" class="wt deck" data-w="you|' + esc(s.name) + '" aria-pressed="' + on + '">' + (pic ? '<i style="background-image:url(' + esc(pic) + ");background-position:" + c[1] + "% " + c[2] + '%"></i>' : "") + (on ? '<em aria-hidden="true">YOU</em>' : "") + "<b>" + esc(s.name.toUpperCase()) + "</b><small>" + esc(s.force) + "</small></button>"; }).join("") +
        '</div><button type="button" class="wr" data-w="settings"><span>' + esc((mine ? mine.name.toUpperCase() : "") + " vs " + against() + " \u00b7 Map: " + (SET.terrain ? land(SET.terrain).name : "Random")) + "</span><b>CHANGE SETTINGS \u203a</b></button></div>";
    } else if (AT === "settings") {
      var T = [["bot", "OPPONENT"], ["terrain", "MAP"], ["rules", "RULES"]], t = SET.terrain && land(SET.terrain);
      h = head("SKIRMISH", "SETTINGS") + '<div class="wtabs" role="tablist" aria-label="Settings">' + T.map(function (x) { var on = x[0] === TAB; return '<button type="button" role="tab" class="k88-tab" data-w="tab|' + x[0] + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + x[1] + "</button>"; }).join("") + '</div><div class="wy" role="tabpanel">' +
        (TAB === "bot" ? '<div class="wg">' + pick("set|bot|", !SET.bot, "Random", "Any of the four decks, drawn as the match begins.") + d.starters.map(function (s) { return pick("set|bot|" + s.name, SET.bot === s.name, s.name.toUpperCase(), s.force); }).join("") + "</div>" :
          TAB === "terrain" ? '<div class="wg">' + pick("set|terrain|", !SET.terrain, "Random", "Any of the Terrain Cards but Aras River Valley, drawn as the match begins.") + d.terrains.map(function (q) { return pick("set|terrain|" + q.key, SET.terrain === q.key, q.name, q.words); }).join("") + "</div>" :
            seg("first", "WHO GOES FIRST", [["", "Coin toss", "the winner chooses"], ["you", "You", ""], ["bot", "AI Opponent", ""]]) + seg("build", "DECKS, BOTH SIDES", [["starter_70", "Starter", "70 Investment"], ["stress_80", "With Swap-Ins", "80 Investment"]])) + "</div>";
    } else {
      var s = d.starters.filter(function (x) { return x.name === DECK; })[0] || d.starters[0], L = s.lists[SET.build], part = function (title, names) { var n = {}; names.forEach(function (x) { n[x] = (n[x] || 0) + 1; }); return "<h3>" + title + " \u00b7 " + names.length + '</h3><div class="wg two">' + Object.keys(n).map(function (x) { return '<button type="button" class="wt" data-w="card|' + esc(x) + '"><b>' + n[x] + " \u00d7 " + esc(x) + "</b></button>"; }).join("") + "</div>"; };
      h = head("SKIRMISH", "READ THE DECK") + '<div class="wsg wdk">' + d.starters.map(function (x) { return pick("deck|" + x.name, x.name === s.name, x.name.toUpperCase(), ""); }).join("") + '</div><div class="wy"><p class="wn">' + esc(s.force) + " \u00b7 " + (SET.build === "stress_80" ? "With Swap-Ins" : "Starter") + "</p>" + part("INITIAL ENTRY", L.entry) + part("MAIN FORCE", L.main) + part("PERMANENT BASES", L.bases) + "</div>";
    }
    box.innerHTML = h + (AT === "deck" ? "" : '<footer><button type="button" class="k88-btn k88-primary" data-w="start">START MATCH</button></footer>');
  }

  // ---------------------------------------------------------------- the start: from PLAY, START MATCH and PLAY AGAIN
  function start() {
    var IN0 = IN(), g = IN0 && IN0.G, L = window.S89Load, nt = $("notice"); if (BUSY || !g || !g.engineUp && !g.setupData || nt && !nt.classList.contains("again")) return; BUSY = true;   /* the notice is answered at the menu, before a match can begin */
    var words = { kind: "skirmish", kick: "", title: "SKIRMISH", task: "", line: match() }; if (L && L.show) L.show(words); if (box) box.hidden = true;
    S.load().then(function () { known(); SET.you = you(); keep(); var F = window.S20F; return Promise.race([F ? Promise.all([F.load(), F.prepare && F.prepare(SET.you, SET.build)]) : null, new Promise(function (r) { setTimeout(r, 6000); })]); }, function (e) { throw Object.assign(new Error(e && e.message || String(e)), { cards: true }); })
      .then(function () { return IN0.api("/play/start", { rules45r: 1, you: SET.you, bot: SET.bot, terrain: SET.terrain, first: SET.first, build: SET.build, pay: SET.pay ? 1 : 0 }); })
      .then(function () {
        S.addBuild(); S.hide(); shut(); $("cover").style.display = "none"; $("debrief").style.display = "none"; IN0.reset(); g.buildOn = null; g.info = null; IN0.fit(); IN0.MUS.on = true; BUSY = false; return IN0.poll();
      }).catch(function (e) {
        BUSY = false; if (L && L.hide) L.hide("failed"); var up = $("cover").style.display !== "none", leave = function () { S.hide(); if (!up) IN0.quit(true); else { shut(); try { $("s20Play").focus({ preventScroll: true }); } catch (x) { } } };
        S.show({ kind: "setup", title: "The match did not start", html: '<p class="nt">' + (e && e.cards ? "The cards could not be loaded. Check the connection, then try again." : "The game could not deal this match. " + esc(e && e.message || e)) + "</p>", shut: leave,
          foot: '<button type="button" class="gh" data-s="menu">MAIN MENU</button><button type="button" class="go" data-s="retry">TRY AGAIN</button>', acts: { menu: leave, retry: function () { if (e && e.cards) return location.reload(); S.hide(); start(); } } });
      });
  }
  S.again = start;

  // ---------------------------------------------------------------- Settings: who chooses the Bases that pay (patches_99_zzzz_s20f_faces.py puts the row in)
  S.payRow = function () {
    var b = function (v, t) { return '<button type="button" data-s20pay="' + v + '" aria-pressed="' + (SET.pay === v) + '">' + t + "</button>"; };
    return '<div class="row s20pay"><span>Paying Supply<small>Who picks the Bases that pay when there is a choice. Choose for me: first the Base that would lose most at its next Restock. Counts from the next match.</small></span><div class="seg2">' + b("", "Choose for me") + b("1", "I choose the Bases") + "</div></div>";
  };
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-s20pay]"); if (!b) return; e.stopPropagation(); SET.pay = b.dataset.s20pay; SET.payChosen = "1"; keep(); Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute("aria-pressed", x === b); }); }, true);

  // ---------------------------------------------------------------- the end
  /* the engine's ending, in one sentence that says whose Homefront, Bases or marker it was */
  S.howItEnded = function () {
    var o = IN().G.over || {}, won = o.winner === "You", who = won ? "You win" : o.winner === "Nobody" ? "A draw" : "The enemy wins", round = " in round " + o.round, by = String(o.how || "").replace(/^.*?, /, "").replace(/\.$/, ""), loser = won ? "the enemy\u2019s" : "your";
    var how = { homefront_collapse: ". Homefront Collapse: " + loser + " Homefront fell to 0.", bases_destroyed: ". Base Degradation: all of " + loser + " Permanent Bases are Degraded.",
      supremacy: ". Theater Supremacy: " + loser + " Force Marker was pushed off its own home edge.", higher_homefront_last_round: ", the Final Round: " + by + ".", higher_homefront: ". Both sides met a way to win: " + by + ".",
      draw: (/^the Final Round/.test(o.how) ? ", the Final Round" : "") + ". Homefront and Force Markers are level." };
    return who + round + (how[o.ending] || ". " + String(o.how || "").replace(/\.?$/, "."));
  };
  /* level on Homefront, the more forward Force Marker decides: how far each stands from its own home edge (rulebook 11.2 and 11.3; M0-99) */
  function markers(o) {
    if (o.you_hf !== o.bot_hf || !o.zones || !/^(higher_homefront|draw)/.test(o.ending)) return "";
    var nth = function (n) { return n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th"); };
    return "<tr><th>Force Markers</th><td>Yours is in the " + nth(o.zones[0]) + " Zone from your home edge, the enemy\u2019s in the " + nth(o.zones[1]) + " from its own.</td></tr>";
  }
  S.end = function () {
    var g = IN().G, o = g.over, T0 = performance.now(); if (!o) return; var i = g.info, kept = [["you", "your deck"], ["bot", "the enemy\u2019s deck"], ["terrain", "the Terrain Card"]].concat(SET.first ? [["first", "who goes first"]] : []), word = function (on) { return kept.filter(function (k) { return on ? SET[k[0]] : !SET[k[0]]; }).map(function (k) { return k[1]; }); }, stay = word(true), roll = word(false);
    var why = function (n) { var w = o.why[n], ks = Object.keys(w).filter(function (k) { return w[k] > 0; }).sort(function (a, b) { return w[b] - w[a]; }); return ks.length ? ks.map(function (k) { return (LOST[k] || S.short(k)) + " " + w[k]; }).join(", ") : "None"; }, LOST = { "lost the Frontline Contest": "Frontline Contests", "the enemy controls the Objective": "Objective" };
    S.show({ kind: "end", title: o.winner === "You" ? "VICTORY" : o.winner === "Nobody" ? "A DRAW" : "DEFEAT", shut: function () { }, html: '<p class="big">' + esc(S.howItEnded()) + "</p><table><tr><th>Homefront</th><td>You " + o.you_hf + ", the enemy " + o.bot_hf + ".</td></tr>" + markers(o) + "<tr><th>You played</th><td>" + esc(i.sides[0]) + " against " + esc(i.sides[1]) + " on " + esc(i.terrain) + ". " + (i.first === "You" ? "You went first." : "The enemy went first.") +
      "</td></tr><tr><th>Homefront you lost</th><td>" + esc(why(0)) + ".</td></tr><tr><th>Homefront the enemy lost</th><td>" + esc(why(1)) + '.</td></tr></table><p class="nt">Play Again keeps ' + esc(stay.length ? stay.join(", ") : "nothing you chose") + (roll.length ? " and picks " + esc(roll.join(", ")) + " again at random." : ".") + (SET.first ? "" : " The coin is tossed again.") + "</p>",
      foot: '<button type="button" class="gh" data-s="menu">MAIN MENU</button><button type="button" class="gh" data-s="log">BATTLE LOG</button><button type="button" class="gh" data-s="shut">SEE THE TABLE</button><button type="button" class="gh" data-s="change">CHANGE THE SET-UP</button><button type="button" class="go" data-s="again">PLAY AGAIN</button>',
      /* the sheet comes by itself, and PLAY AGAIN lies where RESULT stood: a press on its way to RESULT starts no new match. The button is dim until it hears (99_zzzz_s20v_l.css) */
      acts: { again: function () { if (performance.now() - T0 < 900) return; S.hide(); start(); }, change: function () { S.hide(); S.setUp(); }, log: function () { S.hide(); IN().log(); }, menu: function () { S.hide(); IN().quit(true); } } });
  };
})();
