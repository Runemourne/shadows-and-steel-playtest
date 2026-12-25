/* Sprint 19, package E5 (number 99_zzzz_s19r): the 4.5R game's set-up and its end. Loaded after 99_zzzz_s19r_game.js; acts only with ?rules=45r.
   Play Again (entry BU): every setting the player chose is kept, every setting left on Random is thrown again. */
(function () {
  "use strict";
  var S = window.S45, KEY = "ss.45r.setup", $ = function (id) { return document.getElementById(id); }, away = false;
  if (!S || !S.wanted) return;
  function IN() { return window.S45_IN; }
  var SET = { you: "", bot: "", terrain: "", first: "", build: "starter_70", pay: "", payChosen: "" };   /* pay: "1" asks which Bases pay, "" lets the page pay */
  try { var kept = JSON.parse(localStorage.getItem(KEY) || "null"); Object.keys(SET).forEach(function (k) { if (kept && typeof kept[k] === "string") SET[k] = kept[k]; }); } catch (e) { }
  if (!SET.payChosen) SET.pay = "";   /* "1" was once the default and was kept by any press on this sheet: it counts only when the player has pressed it here since (M0-30q) */
  function keep() { try { localStorage.setItem(KEY, JSON.stringify(SET)); } catch (e) { } }

  /* the main menu stands behind: a marked button brings the set-up back when the player has gone to the menu */
  S.menu = function () {
    var b = $("s45Entry"); if (!b) { b = document.createElement("button"); b.id = "s45Entry"; b.type = "button"; b.textContent = "NEW CARDS 4.5R \u00b7 PLAY A GAME"; b.addEventListener("click", function () { S.setUp(); }); document.body.appendChild(b);
      new MutationObserver(function () { b.hidden = $("cover").style.display === "none"; }).observe($("cover"), { attributes: true, attributeFilter: ["style"] }); }   /* it stands on the main menu only */
    b.hidden = false; document.documentElement.classList.remove("s45g"); if (!away) S.setUp();
  };
  S.setUp = function () {
    S.show({ kind: "setup", title: "New cards, rules 4.5R", html: '<p class="nt">Loading the new cards.</p>', shut: toMenu });
    S.load().then(draw, function (e) { S.show({ kind: "setup", title: "New cards, rules 4.5R", html: "<p class=\"nt\">The new cards could not be loaded. " + S.esc(e && e.message || e) + "</p>", shut: toMenu }); });
  };
  function toMenu() { away = true; }
  function choices(key, label, list) {
    return "<h3>" + label + '</h3><div class="ch">' + list.map(function (c) { var on = SET[key] === c[0]; return '<button type="button" data-s="set|' + key + "|" + S.esc(c[0]) + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '"><b>' + S.esc(c[1]) + "</b>" + (c[2] ? "<small>" + S.esc(c[2]) + "</small>" : "") + "</button>"; }).join("") + "</div>";
  }
  function draw(again) {
    var d = S.data, starters = d.starters.map(function (s) { return [s.name, s.name, s.force]; }), any = [["", "Random"]], land = d.terrains.filter(function (t) { return t.key === SET.terrain; })[0];
    var h = choices("you", "Your Starter deck", any.concat(starters)) + choices("bot", "The enemy\u2019s Starter deck", any.concat(starters)) + choices("terrain", "Terrain Card", any.concat(d.terrains.map(function (t) { return [t.key, t.name]; }))) + (land ? '<p class="nt">' + S.esc(land.words) + "</p>" : "") +
      choices("first", "Who goes first", [["", "Coin toss", "the winner chooses"], ["you", "You"], ["bot", "The enemy"]]) + choices("build", "Decks, both sides", [["starter_70", "Starter", "70 Investment"], ["stress_80", "With Swap-Ins", "80 Investment"]]) +
      choices("pay", "Paying Supply", [["1", "I choose the Bases", "asked whenever there is a choice, filled in for you"], ["", "Choose for me", "from the Base that would lose most of its next Restock"]]);
    S.show({ kind: "setup", keep: again === true, title: "New cards, rules 4.5R", html: h, shut: toMenu, foot: '<button type="button" class="gh" data-s="menu">MAIN MENU</button><button type="button" class="gh" data-s="deck">READ THE DECK</button><button type="button" class="go" data-s="start">START THE GAME</button>',
      acts: { set: function (v) { var a = v.split("|"); SET[a[0]] = a[1]; if (a[0] === "pay") SET.payChosen = "1"; keep(); draw(true); }, start: start, deck: function () { deck(SET.you || "Kill Chain"); }, menu: function () { S.hide(); toMenu(); } } });
  }
  function deck(name) {
    var s = S.data.starters.filter(function (x) { return x.name === name; })[0], L = s.lists[SET.build], part = function (title, names) {
      var n = {}; names.forEach(function (x) { n[x] = (n[x] || 0) + 1; }); return "<h3>" + title + " \u00b7 " + names.length + '</h3><div class="ls two">' + Object.keys(n).map(function (x) { return '<div class="rw"><button type="button" class="an" data-s="read|' + S.esc(x) + '"><b>' + n[x] + " \u00d7 " + S.esc(x) + "</b></button></div>"; }).join("") + "</div>"; };
    S.show({ kind: "deck", title: "Deck: " + name, back: true, shut: function () { draw(); }, html: '<div class="ch">' + S.data.starters.map(function (x) { return '<button type="button" data-s="deck|' + S.esc(x.name) + '" class="' + (x.name === name ? "on" : "") + '"><b>' + S.esc(x.name) + "</b></button>"; }).join("") + "</div>" + part("Initial Entry", L.entry) + part("Main Force", L.main) + part("Permanent Bases", L.bases),
      acts: { deck: deck, read: function (x) { S.read(S.data.faces[x], { look: true, back: function () { deck(name); } }); } } });
  }
  function start() {   /* leaving a game leads back here, unless the player asks for the main menu (the lead's menu answers) */
    var IN0 = IN(), g = IN0.G; away = false; S.show({ kind: "setup", title: "New cards, rules 4.5R", html: '<p class="nt">Dealing the cards.</p>', shut: null });
    IN0.api("/play/start", { rules45r: 1, you: SET.you, bot: SET.bot, terrain: SET.terrain, first: SET.first, build: SET.build, pay: SET.pay ? 1 : 0 }).then(function () {
      S.addBuild(); $("cover").style.display = "none"; $("debrief").style.display = "none"; $("s45Entry").hidden = true; IN0.reset(); g.buildOn = null; g.info = null; IN0.fit(); IN0.MUS.on = true; S.hide(); return IN0.poll();
    }).catch(function (e) { S.show({ kind: "setup", title: "The game did not start", html: '<p class="nt">' + S.esc(e && e.message || e) + "</p>", shut: toMenu }); });
  }
  S.again = start;

  // ---------------------------------------------------------------- the end
  /* the engine's ending, in one sentence that says whose Homefront, Bases or marker it was */
  S.howItEnded = function () {
    var o = IN().G.over || {}, won = o.winner === "You", who = won ? "You win" : o.winner === "Nobody" ? "A draw" : "The enemy wins", round = " in round " + o.round, by = String(o.how || "").replace(/^.*?, /, "").replace(/\.$/, ""), loser = won ? "the enemy\u2019s" : "your";
    var how = { homefront_collapse: ". Homefront Collapse: " + loser + " Homefront fell to 0.", bases_destroyed: ". Base Degradation: all of " + loser + " Permanent Bases are Degraded.",
      supremacy: ". Theater Supremacy: " + loser + " Force Marker was pushed off its own home edge.", higher_homefront_last_round: ", the Final Round: " + by + ".", higher_homefront: ". Both sides met a way to win: " + by + ".",
      draw: (/^the Final Round/.test(o.how) ? ", the Final Round" : "") + ". Homefront and Force Markers are level." };
    return who + round + (how[o.ending] || ". " + String(o.how || "").replace(/\.?$/, "."));
  };
  S.end = function () {
    var g = IN().G, o = g.over; if (!o) return; var i = g.info, kept = [["you", "your Starter deck"], ["bot", "the enemy\u2019s Starter deck"], ["terrain", "the Terrain Card"]].concat(SET.first ? [["first", "who goes first"]] : []), word = function (on) { return kept.filter(function (k) { return on ? SET[k[0]] : !SET[k[0]]; }).map(function (k) { return k[1]; }); }, stay = word(true), roll = word(false);
    var why = function (n) { var w = o.why[n], ks = Object.keys(w).filter(function (k) { return w[k] > 0; }).sort(function (a, b) { return w[b] - w[a]; }); return ks.length ? ks.map(function (k) { return (LOST[k] || k) + " " + w[k]; }).join(", ") : "None"; }, LOST = { "lost the Frontline Contest": "Frontline Contests", "the enemy controls the Objective": "Objective" };
    S.show({ kind: "end", title: o.winner === "You" ? "VICTORY" : o.winner === "Nobody" ? "A DRAW" : "DEFEAT", shut: function () { }, html: '<p class="big">' + S.esc(S.howItEnded()) + "</p><table><tr><th>Homefront</th><td>You " + o.you_hf + ", the enemy " + o.bot_hf + ".</td></tr><tr><th>You played</th><td>" + S.esc(i.sides[0]) + " against " + S.esc(i.sides[1]) + " on " + S.esc(i.terrain) + ". " + (i.first === "You" ? "You went first." : "The enemy went first.") +
      "</td></tr><tr><th>Homefront you lost</th><td>" + S.esc(why(0)) + ".</td></tr><tr><th>Homefront the enemy lost</th><td>" + S.esc(why(1)) + '.</td></tr></table><p class="nt">Play Again keeps ' + S.esc(stay.length ? stay.join(", ") : "nothing you chose") + (roll.length ? " and picks " + S.esc(roll.join(", ")) + " again at random." : ".") + (SET.first ? "" : " The coin is tossed again.") + "</p>",
      foot: '<button type="button" class="gh" data-s="menu">MAIN MENU</button><button type="button" class="gh" data-s="log">BATTLE LOG</button><button type="button" class="gh" data-s="shut">SEE THE TABLE</button><button type="button" class="gh" data-s="change">CHANGE THE SET-UP</button><button type="button" class="go" data-s="again">PLAY AGAIN</button>',
      acts: { again: start, change: function () { draw(); }, log: function () { S.hide(); IN().log(); }, menu: function () { S.hide(); away = true; IN().quit(true); } } });
  };
})();
