/* Sprint 18, package 6b (ui-frontend, number 40): the page reads the engine's facts, not its sentences.
   Since package 3a every sentence the page tests also carries a fact, fx.fact = {kind, seat, and its details}. A place on the page
   asks SSFacts.is(fx, question, text, pattern, me): when the event has a fact, the answer comes from the fact; when it has none (the
   released engine copy sends none), from the sentence, as before. The sentence test always stays beside the question, at the place.
   question: a name in Q below (one per listed place, tools/golden/boundary.json "page_matches"), or a list of fact kinds.
   me: the seat the sentences call "You" (0 in a game against the bot; null in a watched game or a game between two people, whose
   sentences name both sides).
   Address words: ?factcheck  asks both ways on every event and counts each one where the two answers differ (SSFacts.report());
                  ?nofacts    answers from the sentence only (the fallback, as the released engine plays).
   Also usable from Node (module.exports), for the check against the recorded games: docs/plans/sprint18/p6b_runs/check_reader.js. */
(function (root) {
  "use strict";
  var K = function () { var ks = Array.prototype.slice.call(arguments); return function (f) { return ks.indexOf(f.kind) >= 0; }; };
  var mine = function (f, me) { return me != null && f.seat === me; };
  var owed = function (f, kind, field) { return f.kind === kind && !(field in f); };   // a fact of this kind without the detail (an older engine)
  // One question per listed place. Each answers from the fact alone (f: the fact; me: the "You" seat or null).
  var Q = {
    deploy: K("deployed", "deployed_hidden"),                                                    // /deploy/
    reaction_line: K("cover", "intercepted", "action_canceled", "counterfired"),                 // reactionMoment's first match
    canceled_line: K("intercepted", "action_canceled"),                                          // ICPT
    round: K("round_begins"),                                                                    // /^--- Round/, /^--- /, /^---/
    h_hour: K("h_hour"),                                                                         // /^H-Hour/
    h_hour_yours: function (f, me) { return f.kind === "h_hour" && mine(f, me); },               // /^H-Hour: Your /
    contest: K("contest"),                                                                       // /^Frontline contest/
    track_canceled: K("track_canceled"),                                                         // / cancels .+ on the Mission Track/
    uses: function (f, me) { return f.kind === "ability" && !mine(f, me); },                     // /uses/
    deploys: K("deployed", "deployed_hidden", "upgraded", "returned"),                           // /deploys|upgrades|returns to|^You (deploy|upgrade)/
    you_deploy: function (f, me) { return (f.kind === "deployed" || f.kind === "deployed_hidden" || f.kind === "upgraded") && mine(f, me); },   // /^You (deploy|upgrade)/
    you_deploy_name: function (f, me) { return f.kind === "deployed" && mine(f, me); },         // /^You deploy (NAME)/
    passes: function (f, me) { return f.kind === "passed" && !mine(f, me); },                    // /passes/
    is_destroyed: K("destroyed"),                                                                // /is destroyed/
    game_over: K("game_over"),                                                                   // /^Game over/
    h_hour_named: function (f, me) { return f.kind === "h_hour" && !mine(f, me); },             // /'s NAME (resolves|ends|completes)/
    fires_named: function (f, me) { return f.kind === "reaction_fired" && !mine(f, me); },      // / fires NAME:/
    cancels_yours: function (f, me) { return f.kind === "track_canceled" && mine(f, me); },     // / cancels Your /
    loses_hf: function (f, me) { return f.kind === "cost_of_war" || (f.kind === "homefront_lost" && !mine(f, me)); },   // /loses \d+ Homefront/
    falls_back: function (f, me) { return f.kind === "base_devastated" || (f.kind === "moved" && f.zones < 0 && !mine(f, me)); },   // /falls back|is pushed back/
    loses_3: function (f, me) { return (f.kind === "homefront_lost" && !mine(f, me) && f.n >= 3) || (f.kind === "cost_of_war" && f.n >= 3); },   // /loses ([3-9]|\d\d) Homefront/
    ends: function (f) { return f.kind === "attack_ended" || (f.kind === "h_hour" && f.result === "ends"); },  // /ends\.?$/
    // Sprint 18, package 6c: the places that waited on a detail the facts now carry (game_over ending, homefront_lost reason, track_put
    // and revealed how, moved reaches_contact; tools/golden/boundary.json). A fact from an engine without the detail answers undefined,
    // and the place reads its sentence, as before (owed() below). The questions marked "not mine" are the enemy's only when "me" is
    // known: a sentence about You says "You play", "You reveal", "You lose", which the place's pattern does not find.
    destroyed: function (f) { return owed(f, "game_over", "ending") ? undefined : f.kind === "destroyed" || (f.kind === "game_over" && f.ending === "bases_destroyed"); },   // sync's /destroyed/
    plays_or_puts: function (f, me) { return owed(f, "track_put", "how") ? undefined : !mine(f, me) && (f.kind === "played" || f.kind === "reaction_played" || (f.kind === "contest_held" && f.how === "stall") || (f.kind === "track_put" && f.how === "put")); },   // not mine; / (plays|puts) NAME( on the Mission Track \((\d+) round|[:.])/
    reveals_hidden: function (f, me) { return owed(f, "revealed", "how") ? undefined : !mine(f, me) && f.kind === "revealed" && (f.how === "to_attack" || f.how === "to_use_a_line"); },   // not mine; /reveals a Hidden card/
    in_contact: function (f) { return owed(f, "moved", "reaches_contact") && f.contact ? undefined : f.kind === "contact" || (f.kind === "moved" && !!f.reaches_contact); },   // /in Contact/
    cards_lost: function (f) { return owed(f, "homefront_lost", "reason") ? undefined : f.kind === "homefront_lost" && f.reason === "cards_lost"; },   // /lost\)/
    devastated: function (f) { return owed(f, "homefront_lost", "reason") ? undefined : f.kind === "base_devastated" || (f.kind === "homefront_lost" && f.reason === "base_devastated"); },   // /devastated/
    loses_hf_devastated: function (f, me) { return owed(f, "homefront_lost", "reason") ? undefined : !mine(f, me) && f.kind === "homefront_lost" && f.reason === "base_devastated"; }   // not mine; /loses \d+ Homefront \([^)]*devastated\)/
  };
  var flags = String((root.location && root.location.search) || "");
  var S = {
    Q: Q,
    check: /[?&]factcheck\b/.test(flags),
    ignore: /[?&]nofacts\b/.test(flags),
    asked: {}, fromFact: {}, owed: {}, differ: {}, diffs: [],
    is: function (fx, q, text, re, me) {
      var name = typeof q === "string" ? q : q.join("+"), test = typeof q === "string" ? Q[q] : K.apply(null, q);
      var fact = !S.ignore && fx && fx.fact, said = re.test(String(text || ""));
      S.asked[name] = (S.asked[name] || 0) + 1;
      if (!fact || !test) return said;
      var told = test(fact, me);
      if (told === undefined) { S.owed[name] = (S.owed[name] || 0) + 1; return said; }   // 6c: the fact lacks the detail; the sentence answers
      var ans = !!told;
      S.fromFact[name] = (S.fromFact[name] || 0) + 1;
      if (S.check && ans !== said) { S.differ[name] = (S.differ[name] || 0) + 1; if (S.diffs.length < 200) S.diffs.push({ q: name, text: String(text || ""), fact: fact, me: me, fact_says: ans });
        if (root.console) console.error("SSFacts: the fact and the sentence differ at " + name + ": " + String(text || "").slice(0, 80)); }   // a proof that reads only the console still sees it
      return ans;
    },
    report: function () { var n = 0; Object.keys(S.differ).forEach(function (k) { n += S.differ[k]; }); return { check: S.check, ignore: S.ignore, asked: S.asked, fromFact: S.fromFact, owed: S.owed, differ: S.differ, differ_total: n, diffs: S.diffs }; }
  };
  root.SSFacts = S;
  if (typeof module !== "undefined" && module.exports) module.exports = S;
})(typeof window !== "undefined" ? window : globalThis);
