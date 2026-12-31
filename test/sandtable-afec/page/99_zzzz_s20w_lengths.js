/* Sprint 20, package M0-52a (ui-frontend, number 99_zzzz_s20w): how long each kind of line is shown, in seconds, in the redesign's game.
   THE ONE TABLE. Change a number here and nothing else. The kind is the fact the rules give with a line (fx.fact.kind), never the English of the
   sentence; a step's heading has no fact. Speed in Settings divides every number. */
(function () {
  "use strict";
  var W = window.S45W = window.S45W || {};   // 99_zzzz_s20w_pace.js, which asks here, is loaded after this file
  /* the page's doors ask S45W from the first picture on. Until pace.js and place.js are there (a slow line), each question has the answer "today's way" */
  function no() { return false; }
  var REST = { on: no, still: no, hush: no, row: no, hold: no, halts: no, spent: no, laying: no, news: no, whole: no, under: function () { return undefined; }, haste: function () { return 1; }, corner: function (bs, a) { return a; }, once: function (truly) { return truly(); }, actor: function () { return 0; } };
  Object.keys(REST).forEach(function (k) { if (!W[k]) W[k] = REST[k]; });
  var T = W.lengths = {
    // what he did himself
    own: 0,             // a line that repeats what he has just done
    ownNews: .6,        // a line of his act that tells him something new
    ownMore: .15,       // the second such line of one act, and each one after it
    // what the enemy did
    act: .7,            // a plain act: a deploy, a Hidden card, a move, a card made Ready by a choice
    actMore: .4,        // the third plain act in a row, and each one after it
    named: 1.2,         // a named card: played, revealed, used, put on the Mission Track, a Response
    struck: 1.2,        // a Hidden card of his that the enemy's act turned up or took: stands whole, however late the telling is
    why: 1.2,           // a loss that no attack on the table explains: the second hit of BREAKTHROUGH, the Homefront that shuffling the Main Force again costs
    guard: 1.2,         // a GUARD, the enemy's or his own: its line and its shield stand whole before the blow lands (M0-96)
    pass: .45,
    paid: 0,            // told with what it paid for
    book: .15,          // bookkeeping: a draw, a Restock, ISR, a ready line, a discard
    step: .05,          // a step's heading
    toss: 1.2,
    // an attack, his or the enemy's, is one moment
    blow: .3,           // the attack itself, before its first number
    result: .12,        // each line of what came of it
    fightDone: .55,     // the most from the blow to the last number and loss, drawing not counted: with it they are up within a second
    fightOwn: 0,        // his own attack: the still table after its last line, when his next question follows
    fightOwnThen: .6,   // the same, when the enemy acts next: the blow has landed before that act begins. It stands whole, however late the telling is
    fight: 1.2,         // the enemy's attack, whole
    fightBase: 2.0,     // the enemy's attack, whole, when a Base falls
    // the most a stretch may take; a longer one is drawn quicker, never cut
    roundTurn: 2.2,     // a round's end and the next one's start, together
    run: 5.0,           // any run of lines with no question to him
    // the page's own pass: 1.5 from the question, the time to draw it included (about a sixth of a second)
    autoPass: 1.33
  };
  /* which kinds are what. A kind that stands in no list is a plain act, and W.unknown keeps its name */
  var NAMED = { played: 1, revealed: 1, reaction_played: 1, reaction_fired: 1, reacted: 1, track_put: 1, upgraded: 1, ability: 1, h_hour: 1, h_hour_reached: 1, track_canceled: 1, attached: 1, spotlighted: 1, hijacked: 1, air_assaulted: 1, counterfired: 1 };
  var PLAIN = { deployed: 1, deployed_hidden: 1, moved: 1, withdrawn: 1, returned: 1, contact: 1, contest: 1, contest_won: 1, contest_held: 1, homefront_lost: 1, damaged: 1, destroyed: 1, base_damaged: 1, base_devastated: 1, game_over: 1, canceled: 1, cover: 1, exhausted: 1, suppressed: 1, collapse: 1, homefront_reached: 1, evacuated: 1, flipped: 1 };
  var BOOK = { drew: 1, supply_added: 1, isr_gained: 1, isr_lost: 1, readied: 1, repaired: 1, discarded: 1, searched: 1, round_begins: 1, centre_held: 1, centre_spared: 1, cost_of_war: 1, scored: 1, timer: 1, track_moved: 1, reshuffled: 1, strength_bonus: 1, recovered: 1, looked: 1, no_damage: 1, damage_reduced: 1, hands_discarded: 1, hand_replaced: 1, held_back: 1, held_position: 1, undo: 1, advantage: 1 };
  var RESULT = { damaged: 1, destroyed: 1, homefront_lost: 1, no_damage: 1, damage_reduced: 1, base_damaged: 1, base_hit: 1, base_devastated: 1, cover: 1, canceled: 1, attack_ended: 1, action_canceled: 1, reaction_played: 1, reaction_fired: 1, ability: 1, exhausted: 1, isr_lost: 1, discarded: 1, evacuated: 1, intercepted: 1, counterfired: 1, decoy: 1, revealed: 1, paid: 1, suppressed: 1 };
  var NEWS = { revealed: 1, drew: 1, searched: 1, looked: 1 };
  W.unknown = {};
  function fact(f) { return ((f || {}).fx || {}).fact || {}; }
  function isStep(f) { return /^step/.test(((f || {}).fx || {}).kind || ""); }
  function books(f) { return isStep(f) || !!BOOK[fact(f).kind]; }
  /* a line that may share its picture with the next one when the telling is behind its time: bookkeeping, and what came of an attack before its last line */
  var QUICK = {}; W.books = function (f) { return books(f) || !!QUICK[f.n]; }; W.result = function (f) { return !!RESULT[fact(f).kind]; };

  var HOLD = {}, inFight = null, plain = 0, news = 0;   // HOLD: the seconds for each line, by its number; inFight: the side whose attack is being told
  var FIRM = {}; W.firm = function (f) { return !!FIRM[f.n]; };   // a line whose time is not cut short when the telling is behind
  /* a line that must be read, for nothing else on the table says why */
  /* the enemy's Response in a fight: its card is told whole before what it does to his own */
  function answers(f) { var k = fact(f); return k.kind === "reaction_played" && k.seat === 1; }
  function why(k) { return k.keyword === "BREAKTHROUGH" || k.kind === "homefront_lost" && k.reason === "reshuffle"; }
  W.tells = function (f) { return why(fact(f)); };
  /* one line outside an attack. who: the side whose act it comes from, whoever it is about */
  function one(f, who) {
    var k = fact(f), foe = k.seat === 1; if (isStep(f)) { plain = news = 0; return T.step; } if (k.kind === "paid") return T.paid; if (k.kind === "toss") return T.toss; if (k.kind === "cover") { plain = 0; FIRM[f.n] = 1; return T.guard; }
    if (why(k)) { plain = 0; FIRM[f.n] = 1; return T.why; }
    if (who === 0 && foe) return BOOK[k.kind] ? T.book : news++ ? T.ownMore : T.ownNews;   // what his own act did to the enemy
    if (who === 1 && k.seat === 0 && (k.kind === "decoy" || k.kind === "revealed")) { FIRM[f.n] = 1; return T.struck; }
    if (k.seat === 0) return NEWS[k.kind] && k.kind !== "drew" ? T.ownNews : k.kind === "h_hour" ? T.named : k.kind === "homefront_lost" || k.kind === "round_begins" ? T.book : PLAIN[k.kind] && who === 1 ? T.act : T.own;
    if (k.kind === "passed") { plain = 0; return T.pass; } if (k.kind === "ability" && k.how === "named") return T.act; if (NAMED[k.kind]) { plain = 0; return T.named; } if (BOOK[k.kind]) return T.book;
    if (!PLAIN[k.kind] && k.kind) W.unknown[k.kind] = (W.unknown[k.kind] || 0) + 1; if (foe) plain++; return plain > 2 ? T.actMore : T.act;
  }
  /* a line that would fit in an attack's results, but begins the next act: an Action used, or what the other side pays or turns up for an attack of its own */
  function opens(q, j, side) {
    var k = fact(q[j]), x; if (k.kind === "ability") return !k.bonus && k.how !== "named"; if (k.seat !== 1 - side || !(k.kind === "paid" || (k.kind === "revealed" && k.how !== "exposed"))) return false;
    for (var m = j + 1; m < q.length; m++) { x = fact(q[m]); if (x.kind === "attacked") return x.seat === k.seat; if (x.kind !== "paid" && x.kind !== "revealed" && !(x.kind === "ability" && x.bonus)) return false; } return false;
  }
  /* the rules have answered: every line gets its seconds before the first is shown, because only then is it known how long the whole takes */
  W.plan = function (q) {
    var i = 0, a = W.actor(), n = q.length, secs = [], fell = false, whos = q.map(function (f, j) { return a = W.whose(f, a, q[j - 1]); }); HOLD = {}; QUICK = {}; FIRM = {}; plain = news = 0;
    while (i < n) {
      var f = q[i], k = fact(f), start = k.kind === "attacked", goesOn = i === 0 && inFight != null && RESULT[k.kind] && !opens(q, 0, inFight);
      if (start || goesOn) {   // an attack, or what is left of one that waited for an answer
        var side = start ? k.seat : inFight, j = i + 1, sum = 0, named = false; while (j < n && RESULT[fact(q[j]).kind] && !isStep(q[j]) && !opens(q, j, side)) j++; while (j < n && j - 1 > i && fact(q[j - 1]).kind === "paid" && fact(q[j - 1]).seat === 1 - side) j--; inFight = side; for (var h = i + 1; h < j - 1; h++) QUICK[q[h].n] = 1;
        for (var m = i; m < j; m++) { var x = fact(q[m]).kind; if (x === "base_devastated") fell = true; if (m > i && NAMED[x] && !fact(q[m]).bonus && !answers(q[m])) named = true; secs[m] = x === "paid" || x === "discarded" || x === "cover" ? 0 : m === i && start ? T.blow : T.result; }
        var most = T.fightDone; for (m = i; m < j - 1; m++) sum += secs[m]; if (sum > most) for (m = i; m < j - 1; m++) secs[m] *= most / sum; sum = Math.min(sum, most);   // the blow, the numbers and the losses are always up within a second
        var whole = side === 1 ? (fell ? T.fightBase : T.fight) : fell ? T.fightBase : 0; if (named) whole = Math.max(whole, T.named + .2);
        secs[j - 1] = side === 0 && j >= n && !named ? T.fightOwn : Math.max(whole - sum, side === 0 ? T.fightOwnThen : .3); if (side === 0 && j < n) FIRM[q[j - 1].n] = 1;
        for (m = i; m < j; m++) if (fact(q[m]).kind === "cover" || answers(q[m])) { secs[m] = answers(q[m]) ? T.named : T.guard; FIRM[q[m].n] = 1; delete QUICK[q[m].n]; }   // a GUARD and the enemy's Response are no result of the blow: each is told whole, and before it
        for (m = i; m < j; m++) if (why(fact(q[m]))) { secs[m] = T.why; FIRM[q[m].n] = 1; delete QUICK[q[m].n]; }
        if (j < n) inFight = null; i = j; plain = news = 0; continue;
      }
      inFight = null; if (whos[i] !== 0) news = 0; secs[i] = one(f, whos[i]); i++;
    }
    if (n && !books(q[n - 1]) && !why(fact(q[n - 1])) && inFight == null && fact(q[n - 1]).seat === 0 && whos[n - 1] === 0) secs[n - 1] = Math.min(secs[n - 1], T.ownNews);
    // a round's end and the next one's start: each stretch of bookkeeping is drawn quicker when it is too long
    var s = 0, e, tot; while (s < n) { if (!books(q[s]) && fact(q[s]).seat !== 0) { s++; continue; } e = s; tot = 0; while (e < n && (books(q[e]) || secs[e] === 0)) tot += secs[e++]; if (e === s) { s++; continue; } if (tot > T.roundTurn) for (m = s; m < e; m++) if (!why(fact(q[m]))) secs[m] *= T.roundTurn / tot; s = e; }
    tot = secs.reduce(function (p, x) { return p + x; }, 0); if (tot > T.run) secs = secs.map(function (x) { return x * T.run / tot; });
    q.forEach(function (f, i) { HOLD[f.n] = secs[i]; }); W.planned = Math.min(tot, T.run);
  };
  W.length = function (f) { var s = HOLD[f.n]; return (s == null ? T.act : s) / ((window.SS && SS.G.speed) || 1); };
  /* nothing at all is held: the question stands at once, and the row is drawn with it */
  W.instant = function () { return W.planned < .001; };
})();
