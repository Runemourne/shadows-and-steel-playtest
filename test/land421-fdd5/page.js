/* Land 4.2.1, the page enough to play (Sprint 17, package 7a).
   The game runs in the browser's Python (pyodide/, copied from game/ at stage time) through page_421.py, which answers
   /cards, /start, /choose and /view with JSON. This file only draws what that answer holds and sends back the person's pick:
   every kind of choice the engine asks is shown the same way (its prompt and every option in the engine's own words).
   The page makes no request beyond its own files. */
"use strict";
(function () {
  const S = { handle: null, cat: null, view: null, renders: 0, picks: { mine: null, theirs: null, first: "0", bot: "bot" },
              sheetOpen: true };
  const $ = id => document.getElementById(id);
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const EMPTY = ["", "-", "\u2013", "\u2014"];
  const store = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode: nothing kept */ } }
  };

  // ------------------------------------------------------------ the engine
  function call(path, body) {
    const answer = JSON.parse(S.handle(path, JSON.stringify(body || {})));
    if (answer.error) { const e = new Error(answer.error); e.trace = answer.trace; throw e; }
    return answer;
  }
  function busy(on) { document.body.dataset.busy = on ? "1" : "0"; }
  function done() { S.renders += 1; document.body.dataset.renders = String(S.renders); busy(false); }
  function act(path, body) {   // let the screen show the press, then ask the game (the replay takes a moment)
    busy(true);
    setTimeout(() => {
      try { S.view = call(path, body); window.__view421 = S.view; drawGame(); }
      catch (e) { showError(e); }
      done();
    }, 30);
  }
  function showError(e) {
    const box = $("prompt");
    const record = S.view ? JSON.stringify(S.view.record) : "";
    if (box) box.innerHTML = '<span class="error">The game stopped with an error: ' + esc(e.message) + "<br>Game record: " + esc(record) + "</span>";
    console.warn(e.trace || e);
  }

  // ------------------------------------------------------------ text size
  function setText(level) {
    document.documentElement.dataset.text = String(level);
    store.set("land421.text", String(level));
    placeSheet();
    if (S.view) { drawRecent(S.view); fitExchange(); }   // 7e (E2, E8): the sheet fits again at the new text size
  }
  function nextText() { setText(((+document.documentElement.dataset.text || 0) + 1) % 3); }

  // ------------------------------------------------------------ the start screen
  function show(screen) {
    for (const id of ["loading", "start", "game"]) $(id).hidden = id !== screen;
    document.body.dataset.screen = screen;
    $("sheet").hidden = screen !== "game";
    placeSheet();
  }
  function choiceButtons(box, items, key) {
    $(box).innerHTML = items.map(([value, words]) =>
      '<button type="button" role="radio" data-pick="' + esc(key) + '" data-value="' + esc(value) + '" aria-checked="' +
      (S.picks[key] === value) + '">' + esc(words) + "</button>").join("");
  }
  function drawStart() {
    const forces = S.cat.forces.map(f => [f, f]);
    choiceButtons("pickMine", forces, "mine");
    choiceButtons("pickTheirs", forces, "theirs");
    choiceButtons("pickFirst", [["0", "You"], ["1", "The opponent"], ["coin", "Toss a coin"]], "first");
    choiceButtons("pickBot", S.cat.bots, "bot");
    $("begin").disabled = !(S.picks.mine && S.picks.theirs);
    $("begin").textContent = S.picks.mine && S.picks.theirs ? "Begin" : "Begin (choose both forces first)";
    $("resume").hidden = !store.get("land421.record");
  }
  function begin() {
    if (!(S.picks.mine && S.picks.theirs)) return;
    const first = S.picks.first === "coin" ? (Math.random() < 0.5 ? 0 : 1) : +S.picks.first;
    const typed = $("seed").value.trim();
    const body = { mine: S.picks.mine, theirs: S.picks.theirs, first: first, bot: S.picks.bot };
    // 7e (E5): digits only, nine at most; anything else, and the page says a random number was used
    if (/^\d{1,9}$/.test(typed)) { body.seed = +typed; S.seedNote = ""; }
    else {
      body.seed = 1 + Math.floor(Math.random() * 999999);
      S.seedNote = typed ? "The game number takes digits only, nine at most: \"" + typed + "\" could not be used, so a random number was used: " + body.seed + "." : "";
    }
    show("game");
    act("/start", body);
  }
  function resume() {
    try { const record = JSON.parse(store.get("land421.record")); show("game"); act("/start", record); }
    catch (e) { store.set("land421.record", ""); drawStart(); }
  }

  // ------------------------------------------------------------ the table
  function card(code) { return S.cat.cards[code] || {}; }
  function num(v) { return EMPTY.includes(String(v == null ? "" : v).trim()) ? "\u2013" : v; }
  function tile(c, where) {
    const marks = S.concerned || {};
    const cls = ["tile"];
    if (c.ex) cls.push("ex");
    if (c.degraded) cls.push("degraded");
    if (marks[c.id]) cls.push("concerned");
    if (!c.code) {   // an enemy Hidden card: face down, nothing of its face
      cls.push("facedown");
      const st = [c.ex ? "Exhausted" : "Ready", c.dmg ? "Damage " + c.dmg : ""].filter(Boolean).join(" \u00b7 ");
      return '<button type="button" class="' + cls.join(" ") + '" data-card="" data-id="' + esc(c.id) + '" data-hidden="1" data-ex="' +
        (c.ex ? 1 : 0) + '" data-dmg="' + c.dmg + '"><span class="t-title">Hidden card</span><span class="t-state">Face down \u00b7 ' + st + "</span></button>";
    }
    if (c.hidden) cls.push("facedown");
    if (c.pair) cls.push("pair");
    const nums = c.supply !== undefined
      ? "Supply " + c.supply + " of " + c.stock + " \u00b7 Damage " + c.dmg + " of " + c.dur
      : (c.atk ? "ATK " + c.atk + " \u00b7 " : "") + "DUR " + c.dur + (c.dmg ? " \u00b7 Damage " + c.dmg : "");
    const state = [];
    if (c.supply !== undefined) state.push(c.degraded ? "Degraded" : "Operational");
    if (c.hidden) state.push("Hidden (face down; only you see it)");
    state.push(c.ex ? "Exhausted" : "Ready");
    return '<button type="button" class="' + cls.join(" ") + '" data-card="' + esc(c.code) + '" data-id="' + esc(c.id) + '" data-code="' +
      esc(c.code) + '" data-ex="' + (c.ex ? 1 : 0) + '" data-dmg="' + c.dmg + '"' + (c.hidden ? ' data-own-hidden="1"' : "") +
      (c.supply !== undefined ? ' data-supply="' + c.supply + '" data-degraded="' + (c.degraded ? 1 : 0) + '"' : "") +
      (c.pair ? ' data-pair="' + esc(c.pair.carrier + " " + c.pair.attachment) + '"' : "") +
      (where ? ' data-where="' + esc(where) + '"' : "") + '><span class="t-title">' + esc(c.title) + "</span>" +
      (c.pair ? '<span class="t-pair">+ ' + esc(c.pair.attachment_title) + ' (attached)</span>' : "") + '<span class="t-nums">' + esc(nums) +
      '</span><span class="t-state">' + esc(state.join(" \u00b7 ")) + "</span></button>";
  }
  function handTile(code, aside) {
    const c = card(code);
    const cls = "tile" + ((S.concerned || {})["hand:" + code] && !aside ? " concerned" : "") + (aside ? " set-aside" : "");
    const nums = [c.deploy_or_supply && !EMPTY.includes(c.deploy_or_supply) ? (c.card_type === "Effect" ? "Supply " : "Deploy ") + c.deploy_or_supply : "",
                  c.atk && !EMPTY.includes(c.atk) ? "ATK " + c.atk : "", c.dur && !EMPTY.includes(c.dur) ? "DUR " + c.dur : ""].filter(Boolean).join(" \u00b7 ");
    return '<button type="button" class="' + cls + '" data-card="' + esc(code) + '" data-id="hand:' + esc(code) + '" data-code="' + esc(code) +
      '"' + (aside ? ' data-aside="1"' : "") + '><span class="t-title">' + esc(c.title) + '</span><span class="t-nums">' + esc(nums) + '</span><span class="t-state">' +
      esc((c.card_type || "") + (aside ? " \u00b7 Set aside to discard" : "")) + "</span></button>";
  }
  function row(cards, where) { return cards.length ? cards.map(c => tile(c, where)).join("") : '<p class="empty">None</p>'; }
  function chips(codes) {
    return '<div class="chips">' + codes.map(code => '<button type="button" data-card="' + esc(code) + '">' + esc(card(code).title) + "</button>").join("") + "</div>";
  }
  function stat(key, label, value) {
    return '<div class="stat"><span class="k">' + esc(label) + '</span><span class="v" data-stat="' + key + '">' + esc(value) + "</span></div>";
  }
  function drawSide(side) {
    const who = side.you ? "You" : "Opponent";
    let h = "<h2>" + who + ": " + esc(side.force) + (side.supremacy ? " \u00b7 Supremacy earned" : "") + "</h2>";
    h += '<div class="stats">' + stat("homefront", "Homefront", side.homefront) + stat("isr", "ISR", side.isr) +
      stat("lift", "Lift now", side.lift) + stat("supply", "Supply, all Bases", side.supply) + stat("zone", "Marker in Zone", side.zone) + "</div>";
    h += '<p class="note">Lift each Command: ' + side.lift_next + "</p>";
    h += "<h3>Base Area</h3>" + '<div class="row" data-row="base">' + row(side.bases.concat(side.fobs), "base") + "</div>";
    h += "<h3>Frontline (" + side.front.length + " of 4)</h3>" + '<div class="row" data-row="front">' + row(side.front, "front") + "</div>";
    h += "<h3>Rear Area</h3>" + '<div class="row" data-row="rear">' + row(side.rear, "rear") + "</div>";
    h += trackHtml(side);
    if (side.you) {
      // 7e (E1): during the Command discard, the cards already chosen show as set aside (one tile per copy chosen)
      const aside = {};
      for (const code of (S.view.choice && S.view.choice.set_aside) || []) aside[code] = (aside[code] || 0) + 1;
      const nAside = Object.values(aside).reduce((n, k) => n + k, 0);
      h += "<h3>Your hand (" + side.hand.length + (nAside ? ", " + nAside + " set aside to discard" : "") + ")</h3>" + '<div class="row" data-row="hand">' +
        (side.hand.length ? side.hand.map(code => { const out = aside[code] > 0; if (out) aside[code]--; return handTile(code, out); }).join("") : '<p class="empty">No cards</p>') + "</div>";
    }
    h += '<div class="piles"><span>' + (side.you ? "" : 'Hand: <b data-stat="hand_count">' + side.hand_count + "</b> " + (side.hand_count === 1 ? "card" : "cards") + " \u00b7 ") +
      "Initial Entry: " + side.entry_count + " \u00b7 Main Force: " + side.main_count + "</span></div>";
    h += "<details><summary>Discard pile (" + side.discard.length + ")</summary>" + chips(side.discard.slice().reverse()) + "</details>";
    h += "<details><summary>Ash Heap (" + side.ash.length + ")</summary>" + chips(side.ash.slice().reverse()) + "</details>";
    const box = side.you ? $("sideYou") : $("sideEnemy");
    box.innerHTML = h;
    box.dataset.seat = side.seat;
  }
  function trackHtml(side) {   // the Mission Track: spaces 3, 2, 1 and H, each with what waits there and its count
    const marks = S.concerned || {};
    let h = '<h3>Mission Track (' + side.track.length + (side.track.length === 1 ? " card" : " cards") + ")</h3>" +
      '<div class="track" data-track-seat="' + side.seat + '">';
    for (const space of [3, 2, 1, 0]) {
      const here = side.track.filter(e => e.space === space);
      h += '<div class="space" data-space="' + space + '"><span class="sn">' + (space ? space : "H") + "</span>";
      h += here.length ? here.map(e => {
        const cls = "tile track-card" + (e.hidden ? " facedown" : "") + (marks[e.id] ? " concerned" : "");
        if (!e.code) return '<button type="button" class="' + cls + '" data-card="" data-id="' + esc(e.id) + '" data-hidden="1" data-space="' + space +
          '"><span class="t-title">Hidden</span><span class="t-state">Face down</span></button>';
        return '<button type="button" class="' + cls + '" data-card="' + esc(e.code) + '" data-id="' + esc(e.id) + '" data-code="' + esc(e.code) +
          '" data-space="' + space + '"><span class="t-title">' + esc(e.title) + '</span><span class="t-state">' + esc(e.effect) + " \u00b7 " +
          (space ? space + " to H" : "at H") + (e.hidden ? " \u00b7 face down; only you see it" : " \u00b7 face up") + "</span></button>";
      }).join("") : '<span class="empty">Empty</span>';
      h += "</div>";
    }
    return h + "</div>";
  }
  function pairName(c) { return (c.title || "a Hidden card") + (c.pair ? " with " + c.pair.attachment_title : ""); }
  function drawZones(v) {
    let h = "";
    for (let z = 1; z <= v.zones; z++) {
      h += '<div class="zone" data-zone="' + z + '"><span class="zn">' + z + "</span>";
      for (const side of v.sides) if (side.zone === z) h += '<span class="marker ' + (side.you ? "you" : "enemy") + '">' + (side.you ? "You" : "Opp") + "</span>";
      h += "</div>";
    }
    $("zones").innerHTML = h;
    $("distance").textContent = v.distance === 0 ? "The markers share a Zone: Contact." : "Distance between the markers: " + v.distance + " Zone" + (v.distance === 1 ? "" : "s") + ".";
  }
  function seatName(v, seat) { return seat === 0 ? "You" : "The opponent"; }
  function battleHtml(v, b) {
    const att = pairName(b.attacker), def = pairName(b.defender);
    // 7e (E2): a one-line summary and a button; when the sheet is short the rest folds away so the question stays in sight
    let h = '<div class="battle-head"><p class="battle-sum">Attack open: <b>' + esc(att) + "</b> deals " + b.deals + ", <b>" + esc(def) + "</b> returns " + b.returns + ".</p>" +
      '<button type="button" id="battleToggle" aria-expanded="true">Hide the exchange</button></div><div class="battle-body">';
    h += "<h3>Attack open: the exchange</h3>";
    h += "<p>" + esc(seatName(v, b.attacker_seat)) + " attack" + (b.attacker_seat === 0 ? "" : "s") + " with <b>" + esc(att) + "</b> (" + esc(b.profile) + ", " + b.price + " ISR).</p>";
    if (b.guard) h += '<p data-guard="1">Guard: <b>' + esc(def) + "</b> stepped in for " + esc(b.declared.title || "a Hidden card") + ".</p>";
    h += "<p>Defender: <b>" + esc(def) + "</b>" + (b.supporters.length ? " \u00b7 Supporters: " + b.supporters.map(c => esc(card(c).title)).join(", ") : "") + "</p>";
    h += '<div class="dmg"><div>' + esc(att) + ' deals <b data-deals="' + b.deals + '">' + b.deals + "</b>" +
      (b.prevented ? " (" + b.dealt + " less " + b.prevented + " prevented)" : "") + (b.bonus ? " (includes +" + b.bonus + " ATK)" : "") + "</div>" +
      "<div>" + esc(def) + ' returns <b data-returns="' + b.returns + '">' + b.returns + "</b></div></div>";
    h += '<p class="note">Prevented so far: <span data-prevented="' + b.prevented + '">' + b.prevented + "</span>" +
      (b.responses.length ? " \u00b7 Responses: " + b.responses.map(r => esc(card(r.card).title) + (r.from_hand ? " (from hand: " + esc(r.line) + ")" : " (INTERCEPT " + r.intercept + ")")).join(", ") : " \u00b7 No Response yet") +
      " \u00b7 Passes in a row: " + b.passes + ". Damage is dealt when both sides pass.</p></div>";
    return h;
  }
  function lastHtml(v, b) {
    let h = "<h3>Last exchange (round " + b.round + ")</h3>";
    const withIt = c => c.title + (c.pair ? " with " + c.pair : "");
    h += "<p>" + esc(seatName(v, b.attacker_seat)) + ": <b>" + esc(withIt(b.attacker)) + "</b> dealt " + b.deals + (b.prevented ? " (" + b.prevented + " prevented)" : "") +
      " to <b>" + esc(withIt(b.defender)) + "</b>" + (b.guard ? " (guarding " + esc(b.declared.title) + ")" : "") + ", which returned " + b.returns + ".</p>";
    h += "<p>" + (b.left.length ? "Left play for the Ash Heap: " + esc(b.left.map(c => card(c).title).join(", ")) + "." : "Nothing left play.") +
      (b.degraded.length ? " Degraded: " + esc(b.degraded.map(c => card(c).title).join(", ")) + "." : "") + "</p>";
    return h;
  }
  function drawLog(v) {
    let h = "", round = -1;
    const lines = v.log.slice().reverse();
    for (const line of lines) {
      if (line.silent) continue;
      if (line.round !== round) { round = line.round; h += '<li class="r">' + (round ? "Round " + round : "Set up") + "</li>"; }
      h += '<li class="' + (line.seat === 0 ? "you" : line.seat === 1 ? "enemy" : "") + (line.kind === "PAGE_ANSWERED" ? " page-answered" : "") +
        '" data-kind="' + esc(line.kind) + '">' + esc(line.text) + "</li>";
    }
    $("log").innerHTML = h;
  }
  function drawChoice(v) {
    const ch = v.choice;
    drawRecent(v);
    $("battle").hidden = !v.battle;
    if (v.battle) $("battle").innerHTML = battleHtml(v, v.battle);
    if (v.over) {
      const w = v.over.winner;
      $("sheetTitle").textContent = "The game is over";
      // 7e (E9): the end sheet gives the reasons in words
      const lost = w === 0 ? "the opponent's" : "your";
      const reasons = { Homefront: lost + " Homefront reached 0", Devastation: "both " + lost + " permanent Bases are Degraded",
                        Supremacy: (w === 0 ? "you" : "the opponent") + " won a Frontline contest that pushed " + lost + " marker past its home end" };
      $("prompt").textContent = (w < 0 ? "A draw" : w === 0 ? "You win" : "The opponent wins") + ": " + v.over.how + "." +
        (w >= 0 ? " " + v.over.how.split("+").filter(k => reasons[k]).map(k => reasons[k]).join(", and ").replace(/^./, c => c.toUpperCase()) + "." : "");
      $("options").innerHTML = '<button type="button" class="primary" data-new="1">New game</button><button type="button" data-golog="1">Read what happened</button>';
      return;
    }
    if (!ch) { $("prompt").textContent = "Waiting for the game."; $("options").innerHTML = ""; return; }
    $("sheetTitle").textContent = "Your choice";
    $("prompt").textContent = ch.prompt_words || ch.prompt;   // 7d: the question in printed titles
    $("prompt").dataset.prompt = ch.prompt;
    const names = {};   // the titles of the cards an option names, so a code in the engine's words reads as the card
    for (const side of v.sides) {
      for (const c of side.bases.concat(side.fobs, side.front, side.rear)) names[c.id] = c.code ? pairName(c) : "a Hidden card";
      for (const e of side.track) names[e.id] = e.title ? e.title + " (Mission Track)" : "a Hidden Effect (Mission Track)";
    }
    const titles = o => [...new Set(o.marks.map(m => m.indexOf("hand:") === 0 ? card(m.slice(5)).title : names[m]).filter(Boolean))];
    // item 4: copies of one design with the same words are one button that says how many; it sends the first
    $("options").innerHTML = ch.options.filter(o => o.folded_into === undefined).map(o =>
      '<button type="button" class="opt' + (/^(Pass|Done|No guard|Keep|Leave|Hold|Stay|No Ability)/.test(o.label) ? " pass" : "") +
      '" data-opt="' + o.index + '" data-marks="' + esc(o.marks.join(" ")) + '"' + (o.copies ? ' data-copies="' + o.copies + '" data-folded="' + esc(o.folded.join(" ")) + '"' : "") +
      ' data-label="' + esc(o.label) + '"><span class="opt-label">' + esc(o.words || o.label) + "</span>" + (o.copies ? '<span class="opt-copies">' + o.copies + " copies</span>" : "") +
      // 7d: the titles line only where it tells more than the words above it (a pair's partner, the Mission Track)
      (titles(o).some(tt => (o.words || "").indexOf(tt) < 0) ? '<span class="opt-cards">' + esc(titles(o).join(" \u00b7 ")) + "</span>" : "") + "</button>").join("");
    $("sheetBody").scrollTop = 0;
    requestAnimationFrame(() => { $("sheetBody").scrollTop = 0; });   // 7d: at 200% text the sheet opens at its question
  }
  function drawGame() {
    const v = S.view;
    S.concerned = {};
    if (v.choice) for (const o of v.choice.options) for (const m of o.marks) S.concerned[m] = true;
    const you = v.sides.find(s => s.you), enemy = v.sides.find(s => !s.you);
    $("roundPhase").textContent = v.over ? "Game over \u00b7 round " + v.round : (v.round ? "Round " + v.round + " of " + S.cat.rules.last_round + " \u00b7 " + v.phase : v.phase) +
      " \u00b7 " + (v.active === 0 ? "you are the Active Player" : "the opponent is the Active Player");
    $("endBanner").hidden = !v.over;
    const ways = { Homefront: "the losing side's Homefront fell to 0 or less", Devastation: "both the losing side's permanent Bases are Degraded",
                   Supremacy: "the winner won a Frontline contest that pushed the losing side's marker past its home end" };
    const why = v.over ? v.over.how.split("+").filter(w => ways[w]).map(w => w + ": " + ways[w]).join("; ") : "";
    if (v.over) $("endBanner").innerHTML = '<span data-winner="' + v.over.winner + '">' + esc(v.over.winner < 0 ? "A draw" : v.over.winner === 0 ? "You win" : "The opponent wins") +
      "</span>: " + esc(v.over.how) + ". Homefront: you " + you.homefront + ", the opponent " + enemy.homefront + "." +
      (why ? '<p class="note">' + esc(why) + ".</p>" : "");
    drawZones(v);
    $("lastExchange").hidden = !v.last_battle;
    if (v.last_battle) $("lastExchange").innerHTML = lastHtml(v, v.last_battle);
    drawSide(enemy);
    drawSide(you);
    drawLog(v);
    drawChoice(v);
    const r = v.record;
    $("gameNumber").textContent = "Game number " + r.seed + " \u00b7 " + r.mine + " against " + r.theirs + " \u00b7 " + (r.first === 0 ? "you went first" : "the opponent went first") +
      " \u00b7 opponent: " + ({ bot: "the bot", random: "test opponent, random", first: "test opponent, first legal choice" }[r.bot] || r.bot) + " \u00b7 " + r.answers.length + " choices made." +
      (S.seedNote ? " " + S.seedNote : "");
    $("gameNumber").dataset.seedNote = S.seedNote ? "1" : "";
    store.set("land421.record", v.over ? "" : JSON.stringify(r));
    placeSheet();
    fitExchange();
    S.drawnAt = Date.now();   // 7e (E7): taps in the next 400 ms are ignored
    document.body.dataset.drawnAt = String(S.drawnAt);
  }
  function drawRecent(v) {   // 7e (E8): what the opponent did since the person's last choice, newest first, above the question
    const box = $("recent");
    let since = [];
    for (let i = v.log.length - 1; i >= 0; i--) {
      const l = v.log[i];
      if (l.seat === 0 && l.kind !== "PAGE_ANSWERED") break;
      if (l.seat === 1 && !l.silent) since.push(l.text);
    }
    if (v.over || !since.length) { box.hidden = true; box.innerHTML = ""; return; }
    const room = window.innerHeight >= 600 ? 3 : 1;
    const shown = since.slice(0, room), rest = since.length - shown.length;
    box.hidden = false;
    box.innerHTML = '<p class="recent-head">Since your last choice, the opponent:</p><div class="recent" data-recent="' + since.length + '">' +
      shown.map(t => "<p>" + esc(t) + "</p>").join("") + "</div>" +
      (rest ? '<p class="recent-more">and ' + rest + " more " + (rest === 1 ? "line" : "lines") + ' <button type="button" data-golog="1">Log</button></p>' : "");
  }
  function setExchange(open) {
    const b = $("battle");
    b.classList.toggle("folded", !open);
    const t = $("battleToggle");
    if (t) { t.textContent = open ? "Hide the exchange" : "Show the exchange"; t.setAttribute("aria-expanded", String(open)); }
  }
  function fitExchange() {
    // 7e (E2): when the question or the first option would be out of sight, fold the exchange to its one line; if that is not
    // enough (large text, or the phone on its side), the question and options come first and the rest follows below them
    const body = $("sheetBody");
    body.classList.remove("short");
    const hidden = () => { const first = document.querySelector("#options button"), sheet = body.getBoundingClientRect();
      return S.sheetOpen && !!first && first.getBoundingClientRect().top + 24 > Math.min(window.innerHeight, sheet.bottom); };
    if (!$("battle").hidden) {
      if (S.exchangeChosen !== undefined && S.exchangeKey === battleKey()) setExchange(S.exchangeChosen);
      else { setExchange(true); if (hidden()) setExchange(false); }
    }
    body.scrollTop = 0;
    if (hidden()) body.classList.add("short");
    body.scrollTop = 0;
  }
  function battleKey() { const b = S.view && S.view.battle; return b ? [b.attacker_seat, b.attacker.id, b.defender.id, S.view.round].join("/") : ""; }
  function point(marks, on) {
    for (const el of document.querySelectorAll(".tile.pointed")) el.classList.remove("pointed");
    if (!on) return;
    for (const m of marks) for (const el of document.querySelectorAll('[data-id="' + CSS.escape(m) + '"]')) el.classList.add("pointed");
  }

  // ------------------------------------------------------------ the card reader and the card list
  function where(el) {
    if (!el || !el.dataset.id || !S.view) return "";
    const id = el.dataset.id;
    for (const side of S.view.sides) {
      for (const [name, list] of [["the Base Area", side.bases.concat(side.fobs)], ["the Frontline", side.front], ["the Rear Area", side.rear]]) {
        const c = list.find(x => x.id === id);
        if (c) return (side.you ? "Yours" : "The opponent's") + ", in " + name + ": " + (c.ex ? "Exhausted" : "Ready") + ", damage " + c.dmg +
          (c.dur !== undefined ? " of " + c.dur : "") + (c.supply !== undefined ? ", Supply " + c.supply + " of " + c.stock + ", " + (c.degraded ? "Degraded" : "Operational") : "") +
          (c.hidden ? ", Hidden (face down)" : "") + (c.pair ? ". The numbers are the pair's" : "") + ".";
      }
      const e = side.track.find(x => x.id === id);
      if (e) return (side.you ? "Yours" : "The opponent's") + ", on the Mission Track " + (e.space ? "at " + e.space + " (" + e.space + " to H)" : "at H") +
        (e.hidden ? ", face down" : ", face up") + ".";
    }
    return id.indexOf("hand:") === 0 ? "In your hand." : "";
  }
  function openReader(code, el) {
    let h;
    if (!code) {
      $("readerHead").textContent = "Hidden card";
      h = '<p class="r-title">Hidden card</p><p>A face-down card. Only its owner sees its face.</p><p class="r-state">' + esc(where(el)) + "</p>";
    } else if (el && el.dataset.pair) {   // a pair: both cards' printed words, the carrier first
      const [carrier, attached] = el.dataset.pair.split(" ");
      $("readerHead").textContent = "Pair";
      const st = where(el);
      h = '<p class="r-pairhead">' + esc(card(carrier).title) + " carrying " + esc(card(attached).title) + ": one pair, fighting as one card.</p>" +
        (st ? '<p class="r-state">' + esc(st) + "</p>" : "") +
        '<section class="r-card" data-reader-card="' + esc(carrier) + '"><p class="r-role">The carrier</p>' + printedHtml(carrier) + "</section>" +
        '<section class="r-card" data-reader-card="' + esc(attached) + '"><p class="r-role">Attached</p>' + printedHtml(attached, "", true) + "</section>";
    } else {
      $("readerHead").textContent = "Card";
      h = printedHtml(code, where(el));
    }
    $("readerBody").innerHTML = h;
    $("reader").hidden = false;
    $("reader").dataset.code = code || "";
    $("reader").dataset.pair = el && el.dataset.pair ? el.dataset.pair : "";
    $("readerClose").focus();
  }
  function printedHtml(code, st, covered) {   // every printed column of one card, as 7a's reader shows it
    let h;
    {
      const c = card(code);
      const label = {};
      for (const [col, words] of S.cat.printed) label[col] = words;
      const filled = col => c[col] !== undefined && !EMPTY.includes(String(c[col]).trim());
      h = '<p class="r-title" data-col="title">' + esc(c.title) + '</p><p class="r-code">Card ' + esc(code) + "</p>";
      if (st) h += '<p class="r-state">' + esc(st) + "</p>";
      h += '<p class="r-meta"><span data-col="card_type">' + esc(c.card_type) + "</span>" + (c.layout && c.layout !== c.card_type ? " \u00b7 Layout <span data-col=\"layout\">" + esc(c.layout) + "</span>" : "") +
        (filled("joint_class") ? ' \u00b7 Class <span data-col="joint_class">' + esc(c.joint_class) + "</span>" : "") +
        (filled("tags") ? ' \u00b7 <span data-col="tags">' + esc(c.tags) + "</span>" : "") +
        (filled("generation") ? ' \u00b7 Generation <span data-col="generation">' + esc(c.generation) + "</span>" : "") + "</p>";
      const numbers = ["investment", "deploy_or_supply", "ready", "hf", "atk", "range", "target", "dur", "conc", "timer", "isr", "mission_timer",
                       "stock", "gain", "lift", "pulse_tag", "base_type", "on_station"];
      // 7c: an Enabler carried by another card has its upper part covered (3.5 p.3); its words stay printed, marked as covered
      if (covered) h += '<div class="r-covered" data-covered="1"><p class="r-covered-note">Covered while attached: the upper part below stays printed here, ' +
        "but the pair uses only the visible bonuses, extra profile and attached text.</p>";
      h += '<div class="r-nums">' + numbers.filter(filled).map(col => '<div><span class="k">' + esc(label[col]) + '</span><span data-col="' + col + '">' + esc(c[col]) + "</span></div>").join("") + "</div>";
      let first = true, coveredOpen = !!covered;
      for (const [stamp, cost, limit, body] of [["stamp", "cost_1", "limit_1", "body"], ["second", "cost_2", "limit_2", "more"]]) {
        if (!filled(stamp) && !filled(body)) continue;
        if (coveredOpen && !first) { h += '</div><p class="r-visible-note">Visible while attached:</p>'; coveredOpen = false; }
        first = false;
        h += '<div class="r-line">' + (filled(stamp) ? '<p class="r-stamp" data-col="' + stamp + '">' + esc(c[stamp]) + "</p>" : "") +
          ((filled(cost) || filled(limit)) ? '<p class="r-meta">' + (filled(cost) ? 'Cost: <span data-col="' + cost + '">' + esc(c[cost]) + "</span>" : "") +
            (filled(cost) && filled(limit) ? " \u00b7 " : "") + (filled(limit) ? 'Limit: <span data-col="' + limit + '">' + esc(c[limit]) + "</span>" : "") + "</p>" : "") +
          (filled(body) ? '<p data-col="' + body + '">' + esc(c[body]) + "</p>" : "") + "</div>";
      }
      if (coveredOpen) h += '</div><p class="r-visible-note">Visible while attached:</p>';
      const others = ["eligible", "attach_supply", "attached_name", "atk_delta", "dur_delta", "conc_delta", "alt_atk", "alt_range", "alt_target", "upgrade_from"];
      for (const col of others.filter(filled)) h += '<p class="r-other"><span class="k">' + esc(label[col]) + ':</span> <span data-col="' + col + '">' + esc(c[col]) + "</span></p>";
    }
    return h;
  }
  function openLibrary() {
    const seen = {};
    let h = "";
    for (const f of S.cat.forces) {
      const r = S.cat.rosters[f];
      const codes = [];
      for (const pile of ["entry", "main", "bases"]) for (const code of r[pile]) if (!codes.includes(code)) codes.push(code);
      codes.forEach(code => { seen[code] = true; });
      h += "<h3>" + esc(f) + " (" + codes.length + " designs)</h3>" + chips(codes);
    }
    const rest = Object.keys(S.cat.cards).filter(code => !seen[code]).sort();
    if (rest.length) h += "<h3>In no force (" + rest.length + ")</h3>" + chips(rest);
    $("libraryBody").innerHTML = h;
    $("libraryBox").hidden = false;
    $("libraryClose").focus();
  }

  // ------------------------------------------------------------ the bottom sheet keeps clear of the table
  function placeSheet() {
    const sheet = $("sheet");
    sheet.classList.toggle("closed", !S.sheetOpen);
    $("sheetToggle").textContent = S.sheetOpen ? "Hide" : "Show the choice";
    $("sheetToggle").setAttribute("aria-expanded", String(S.sheetOpen));
    const h = sheet.hidden ? 0 : sheet.getBoundingClientRect().height;
    document.body.style.paddingBottom = (h + 16) + "px";
  }

  // ------------------------------------------------------------ presses
  document.addEventListener("click", ev => {
    const t = ev.target.closest("button");
    if (!t || document.body.dataset.busy === "1" && !t.closest(".modal")) return;
    if (t.dataset.pick) { S.picks[t.dataset.pick] = t.dataset.value; drawStart(); return; }
    if (t.dataset.opt !== undefined) {
      if (Date.now() - (S.drawnAt || 0) < 400) return;   // 7e (E7): a second tap just after a redraw answers nothing
      point([], false); act("/choose", { index: +t.dataset.opt }); return;
    }
    if (t.id === "battleToggle") {
      const open = $("battle").classList.contains("folded");
      S.exchangeChosen = open; S.exchangeKey = battleKey(); setExchange(open); return;
    }
    if (t.dataset.card !== undefined) {
      if (t.closest("#libraryBody")) $("libraryBox").hidden = true;
      openReader(t.dataset.card, t.dataset.id ? t : null); return;
    }
    if (t.dataset.new || t.id === "newGame") { if (t.id === "newGame" && S.view && !S.view.over && !window.confirm("Leave this game and start a new one?")) return; S.view = null; store.set("land421.record", ""); show("start"); drawStart(); return; }
    if (t.dataset.golog || t.id === "goLog") { $("logWrap").scrollIntoView(); return; }
    switch (t.id) {
      case "begin": begin(); break;
      case "resume": resume(); break;
      case "startTextSize": case "textSize": nextText(); break;
      case "startLibrary": case "library": openLibrary(); break;
      case "readerClose": $("reader").hidden = true; break;
      case "libraryClose": $("libraryBox").hidden = true; break;
      case "sheetToggle": S.sheetOpen = !S.sheetOpen; placeSheet(); break;
    }
  });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape") { $("reader").hidden = true; $("libraryBox").hidden = true; } });
  for (const kind of ["pointerover", "focusin"]) document.addEventListener(kind, ev => {
    const t = ev.target.closest && ev.target.closest("[data-opt]");
    point(t ? (t.dataset.marks || "").split(" ").filter(Boolean) : [], !!t);
  });
  window.addEventListener("resize", () => { placeSheet(); if (S.view) fitExchange(); });

  // ------------------------------------------------------------ loading
  async function boot() {
    const msg = t => { $("loadmsg").textContent = t; };
    setText(+(store.get("land421.text") || 0) % 3);
    try {
      const base = new URL("./", location.href).href;
      // A test page (stage_421.py --test-page) loads the browser's Python from the site's own root (its meta ss-root says where)
      const rootMeta = document.querySelector('meta[name="ss-root"]');
      const root = new URL(rootMeta ? rootMeta.content : "./", location.href).href;
      msg("Loading the game's Python.");
      const { loadPyodide } = await import(root + "pyodide/pyodide.mjs");
      const py = await loadPyodide({ indexURL: root + "pyodide/", stdLibURL: root + "pyodide/python_stdlib.wasm" });
      msg("Loading the cards and rules.");
      const man = await (await fetch(base + "py/manifest.json")).json();
      for (const f of man.files) {
        const r = await fetch(base + "py/" + encodeURIComponent(f.served));
        if (!r.ok) throw new Error("Could not load " + f.served);
        const path = "/ss/" + f.path;
        py.FS.mkdirTree(path.slice(0, path.lastIndexOf("/")));
        py.FS.writeFile(path, new Uint8Array(await r.arrayBuffer()));
      }
      py.runPython("import sys; sys.dont_write_bytecode = True; sys.path.insert(0, '/ss/land421/page'); import page_421");
      S.handle = py.globals.get("page_421").handle;
      S.cat = call("/cards");
      window.__cat421 = S.cat;
      show("start");
      drawStart();
      done();
    } catch (e) {
      msg("The game could not load in this browser.");
      $("loaderr").hidden = false;
      $("loaderr").textContent = String(e && (e.stack || e.message) || e);
      console.error(e);
      done();
    }
  }
  boot();
})();
