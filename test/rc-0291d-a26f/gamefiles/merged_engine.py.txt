"""[Candidate v0.16-SC: SPECTRUM control keys added by apply_sc_keys.py; RD-143]
Shadows & Steel: Merged Baseline rules engine (Beta 3.5 structure + the Gemini v5.1 changes + the pieces kept from the Core Set).
30 Nov 2026 (Sprint 12, the decoy rule C, drafts entry B; OFF by default, so the game is unchanged): strike_face_up_only 1 = an
Operator's strike at H-Hour may be aimed only at a face-up enemy card, unless the Operator's own card says STRIKE HIDDEN (a new card
word, TRIAL_TEXT; on no released card): then every face-down enemy card is offered too, and a decoy struck is discarded, the strike spent.
30 Nov 2026 (Sprint 12, two people at one game; OFF by default, so the game is unchanged): every_player_a_person 1 = every player is a
person: each person-only choice (behind is_human) is asked of the player it belongs to, a Reaction included, and no bot plays. The
seats are a list (seats_of_people), so the rule does not fix the game at two players. INJECT's track options say "your" to the player asked.
29 Nov 2026 (Sprint 10, the night build, package N1; nothing changes while these are unused, so the game is unchanged): the scenario key
sides[i].track puts Plans and Conditions on a side's Mission Track before round 1 (printed Timer unless one is given). A new ground,
DESERT CITY, in TERRAIN (box "Campaign", so no rotation of grounds picks it). Two card keys: E_NOHALT and E_DUSTWALL, and the Req form
"TAG <tag>" (a face-up card of yours with that tag). One switch, OFF by default: bot_level 1 or 2 = a weaker bot (bot_beginner below);
a person's choices and the rules never change by it, and at 0 the bot throws no new dice. One more switch, OFF by default:
bot_fair 1 = the bot judges only what its seat could see (cannot_look, worth_as_seen, deal_the_unseen_again): its look-ahead deals the
unseen cards again on its copy, with dice of its own; it rates a card the enemy has just played without looking at the enemy's hand;
an Operator's strike rates a face-down card at the average worth of its deck list. One more switch, OFF by default: bot_slip N (0 to
100) = a bot that slips in N choices of 100, taking any option at random (bot_slip below); never the marker move, a look-ahead or a person.
28 Nov 2026 (Sprint 9 round two, package 12c: two more values, OFF by default): draw_fire 2 = DRAW FIRE "must target it if able":
an attack is bound only while its attacker can pay the usual price to target the card, and pays that price. retransmit_hhour 3 = as 1
(1 ISR and an advance), but a person may answer "Do not advance a card" and is asked even with one card; the bot plays as at 1.
28 Nov 2026 (Sprint 9 round two, package 12b: trial cards v0.10): retransmit_hhour 2 = RETRANSMIT as printed on v0.10, "Choose one:
GAIN ISR 1, or ADVANCE 1 friendly Mission Track card by 1": a person is always asked; the bot advances a Plan or Operator on space 1,
else gains 1 ISR. Three more switches, all OFF by default: draw_fire 1 = DRAW FIRE (key DRAW_FIRE): while a face-up card with it is in
its owner's Frontline, an enemy attack that may target it may target no other Frontline card, and attacking it costs no ISR.
sead_fires 1 = the E_SEAD Order may instead deal DAMAGE 2 to 1 enemy FIRES Capability (a person chooses; the bot prefers the first).
collapse_track 1 = the E_COLLAPSE Order, with more ISR than the enemy, costs 1 Homefront per card on your Mission Track (at most 3).
28 Nov 2026 (Sprint 9 round two: the lead's play of the test page, drafts entry B): two switches, both OFF by default, so the game is
unchanged. retransmit_hhour 1 = RETRANSMIT may advance any of the player's Mission Track cards (any kind, any space); from space 1 it
goes to H-Hour and resolves at once, as INJECT's may under inject_hhour; a person chooses the card when there is more than one; the bot
never advances a Condition, and of its Plans and Operators advances the one closest to H-Hour, the costlier on a tie, and says so.
more_conditions_win 1 = when both sides meet a win condition on equal Homefront, the side that met more of the three wins, a Pyrrhic
victory (ruled 28 Nov 2026, drafts entry C, ruling 2; on in the trial, off as released); still equal, a Stalemate or Protraction.
26 Nov 2026 (Sprint 8 round two, package 12: the trial's sixth version): one more switch, OFF by default: breach_order 1 = the
E_BREACH Order ("Ignore enemy OBSTACLE and RIPOSTE this round") sets only E_BREAK's flag for ignoring OBSTACLE, none of its
Frontline Strength, ATK or ROUT; with break_riposte 1 that flag also quiets RIPOSTE. The bot rates it as it rates E_BREAK.
25 Nov 2026 (Sprint 8, package 5c: the words a person is shown): one more switch, OFF by default: jam_card_name 1 = the E_JAMSWEEP
Reaction's option and the attacker's pay question name the card by its printed Name, not by an old name (fault F21). With
tw_react 1, the E_WITHDRAW Reaction's option gives the whole effect; with sitrep_support 1, SITREP's option says it readies a card with
a SUPPORT line. No switch: A_RIPOSTE's log line names the ability as the card's ACTION line prints it (RIPOSTE when released).
25 Nov 2026 (Sprint 8, package 5b: the trial's third version): one more switch, OFF by default: break_riposte 1 = in the round a side
plays its E_BREAK Order ("Ignore enemy OBSTACLE and RIPOSTE this round"), the enemy's RIPOSTE does not answer that side's attacks.
No switch: A_SPOOF charges the ISR its ACTION line prints ("ACTION [1 ISR][EXHAUST] · SPOOF"), and is offered only to a player who can
pay it. The released card prints no ISR there, so it costs nothing, as before.
25 Nov 2026 (Sprint 8, package 5: the reworked Concept decks; five switches, all OFF by default, so the game is unchanged):
sitrep_support 1 = SITREP readies only one of your other cards that has a SUPPORT line (fault F19; RD-203 item 7). tw_react 1 = TACTICAL
WITHDRAWAL's Reaction answers an attack on your Frontline only, and has the Order's whole effect: the enemy can't advance next round, and
the +1 Survivability counts against the attack itself (fault F20; RD-156). inject_hhour 1 = INJECT may advance a card from space 1 to
H-Hour, where it resolves at once (a person's choice; the bot never does). hold_adds 1 = HOLD N adds N to the card's 1 for Frontline
Strength (RD-286 (h); one bot arm only). After the doctrine check, two more, both OFF by default: riposte_close 1 = RIPOSTE answers
a Close attack on the Frontline only; shield_self 1 = an R_SHIELD reaction may protect its own card ("this card or another"), and not a Base.
No switch: the bot values the E_COUNTERATK card when the card's own requirement is met (as released, for the released card), and the
say-lines of E_NAVWAR and E_DCO print the card's own name (the trial renames both cards).
22 Nov 2026 (Sprint 3, package 3a: the trial build of the redesigned Sustainment cards; trial switches, all OFF by default, so the game is
unchanged): sust_trial 1 turns on the printed lines of the trial cards (docs/plans/derivation_pilot/sust/trial/). Each line also has its own
switch in SUST_TRIAL below, on at its priced value while sust_trial is 1; set one to 0 to switch that line off, or sust_repair to 2 for
"recover 2" at steps II and III. The trial lines use trial keys (TRIAL_TEXT) or switched released keys (ROM, A_REPAIR, A_PRINT, E_PREPO,
E_REPAIR) that only the replaced cards carry. Every printed "may" is a choice for a person behind is_human(); the bot takes sust_bot()'s
plain default, which package 3b replaces. The order of Sustainment is unchanged (restock and CONVOY, then readying).
23 Nov 2026 (Sprint 3, package 3b; two more switches, both OFF by default, so the game is unchanged): bot_sust 1 gives the bot the written
rules of BOT_SUST_VERSION for the trial cards (the same for both seats; a person's choices are untouched). rng_split 1 gives each player's
shuffles, the bot's tie-breaks and the look-ahead their own dice, so two arms' games stay matched card for card.

Reads SS_Merged_Cards_v<latest>.csv and SS_Merged_Decks_v<latest>.csv from this folder.
Every choice a player makes goes through Game.decide(); a bot takes the highest value, a person picks from the labels.
Rule settings are the RULES dictionary below.
14 Nov 2026 (Battlefield v0.15, RD-142 (1)): where a card's printed text leaves a choice to the player, a person now chooses
(WRAITH INJECT, THE SILENT FALSE PICTURE and PARALYSIS, KILL WEB STRIKE PACKAGE, GREY KITE SCAN, ORACLE SPOOF, RELAY RETRANSMIT).
All behind is_human(); the bot and the simulations are unchanged (merged_engine_v0.15.py is the rollback).
20 Nov 2026 (engine v0.17.4, draft entry AN.4; a name only, no rules change): the waiting Effect subtype is called Plan (was Operation):
an Order happens now, a Plan waits on the Mission Track and then happens at H-Hour, a Condition works while it waits. Cards v0.17.2 print
Plan. A card file that still says Operation (v0.17.1 and older, test files, old records) is read as Plan, so it plays exactly as before.
The word a player sees changes in three places: "Discard X (Plan)", the DISRUPT keyword text and the SPECTRUM deck-building goal.
19 Nov 2026 (engine v0.17.3, draft entry AW with the rules audit's fixes; trial switches, all OFF by default, so the game is unchanged):
table_cap n = at most n cards on a player's table (Frontline plus Rear Area, face-down cards and decoys included; not Bases or the Mission
Track). At the limit no deployment is offered (upgrades are); a card an effect would bring onto the table goes to its owner's hand instead
(an Operator coming home), AIR ASSAULT deploys only into free places (a person picks which) and 3D PRINT is not offered.
withdraw 1 = in Command, for 1 Lift each, return Ready cards from the table to your hand (not a Frontline card in Contact, not a PINNED
card); its damage is gone; not destruction (no Homefront loss); it can't be deployed again this round. 2 = to the discard pile (open, so a
face-down card is named). 3 (the lead's ruling, 19 Nov) = a face-up card to the discard pile, a face-down card or decoy to hand, not named. withdraw_refund: a share of the Supply actually paid for the card on the table (deploy, turning face up,
upgrades): 0 none, 1 one Supply, 2 half rounded down, 3 all of it less its damage, 4 relief in place: no Supply back, but the next card
you deploy face up this Command costs half of what was paid less 1 per damage point less (never below 1; the larger of two such
discounts applies; lost when Command ends; not for upgrades). withdraw_fix 1 = an enemy FIX in force (the test that stops falling back)
also stops withdrawing your Frontline cards. Person-only choices behind is_human(); the bot withdraws
only to make room for a better card or to save a card one hit from destruction.
19 Nov 2026 (engine v0.17.2, draft entry AS item 5; no rules change): a person repairs from one list of every damaged card (one press removes 1 damage;
any order; "No more repairs" ends it), behind is_human(); the bot and the simulations are unchanged. Rule repair_list 0 restores the old prompt.
15 Nov 2026 (Battlefield v0.16): decide() keeps the bot's rating of a person's options in s.opt_vals, for the Hint button (changes nothing). A card's behaviour comes from its Keys column; its printed lines are the Line 1-4 columns (Line 4 is for Effects)."""
import csv, os, re, random, copy

HERE = os.path.dirname(os.path.abspath(__file__))


def whole_number_seed(fraction):
    """The whole number that a 64-bit Python seeds random.Random with for this fraction (zero or more): its hash.
    Seeding with it gives the same dice on every Python; the browser's 32-bit Python hashes a fraction differently (F10)."""
    top, bottom = fraction.as_integer_ratio()
    prime = 2 ** 61 - 1
    return top % prime * pow(bottom, prime - 2, prime) % prime


RULES = dict(hf=20, hand=5, isr0=4, isr_income=2, isr_cap=10, zones=5, front_limit=4, tac_reach=3, last=8, lift=4, tick_hi=12, tick_lo=6,
             hidden_isr=2, ambush=1, recover_cost=2, base_hf=3, span_max=3, supremacy=1, home_bonus=3, centre=1, war_cost=1, reshuffle_hf=1, lookahead=1,
             concepts=0, instant_end=0, forced_discard=0, ranged_isr=1, la_samples=2,
             shield_rockets=0, close_reach=0, contest_hf=1, no_fallback=0, contest_retreat=1, break_str=3, ie_first=1,
             collapse_cap=4, collapse_min=3, collapse_all=1, comp_isr=0, pin_isr=1, pin_str=0, cascade_sup=0, sc_mill=2, pay_hub=40, spec_zero=1, navwar=2, maint=1, conv_ex=4, convoy_value=1.0, grayzone=1, tw_hold=1, hk_dmg=2, dco_isr=2, stall=1)   # Patch 15 (RD-158, RD-156, RD-160, RD-162): the Hub pays pay_hub % of each cost, rounded down (0 = the old rule, the fullest Base pays; RD-161: 40); NAVIGATION WARFARE: advancing or pursuing costs navwar ISR (RD-161: 2); WRENCH's MAINTENANCE takes maint off each repair and upgrade (0 = off); STALL on (stall; was COMMAND DISRUPTION, renamed and simplified RD-162); DECISION ADVANTAGE costs 1 more Homefront when the enemy has no ISR; how much the bot values hitting a card with CONVOY; GRAY ZONE; TACTICAL WITHDRAWAL stops the enemy advancing next round; HARD KILL deals hk_dmg to the attacker; DEFENSIVE CYBERSPACE OPERATIONS drains dco_isr ISR from the attacker  # v0.16-SC (RD-143): COLLAPSE OF WILL's cap, the smallest gap at which the bot fires it, and whether it empties your ISR (1) or costs ISR equal to the Homefront taken (0); the ISR cost of a COMPROMISE action, and of PIN; a PINNED card counts 0 for Frontline Strength (1) or still counts (0); SYSTEMS CASCADE hits Bases with this much Supply or less; when the bot COMPROMISEs: 2 = discard everything; 1 = discard everything when the reshuffle is close or WAR WEARINESS is out, otherwise only the strong cards; 0 = only the strong cards  # the last two are trial switches, both off: air defence also intercepts ROCKET attacks; Close attacks reach 1 Zone
ROUND_STEPS = (   # the fifteen printed sub-steps of a round, in the rulebook's words (section 3); the step events read this list and nothing else names the steps
    dict(number=1, phase="Command", section="3.1", in_phase=1, name="Discard and draw", each_player=True),
    dict(number=2, phase="Command", section="3.1", in_phase=2, name="Reveal", each_player=True),
    dict(number=3, phase="Command", section="3.1", in_phase=3, name="Deploy and upgrade", each_player=True),
    dict(number=4, phase="Command", section="3.1", in_phase=4, name="Arrange", each_player=True),
    dict(number=5, phase="Command", section="3.1", in_phase=5, name="Move", each_player=True),
    dict(number=6, phase="Operations", section="3.2", in_phase=1, name="Mission Track first", each_player=False),
    dict(number=7, phase="Operations", section="3.2", in_phase=2, name="Then take turns", each_player=False),
    dict(number=8, phase="Sustainment", section="3.3", in_phase=1, name="Replenish", each_player=False),
    dict(number=9, phase="Sustainment", section="3.3", in_phase=2, name="Ready", each_player=True),
    dict(number=10, phase="Sustainment", section="3.3", in_phase=3, name="Recover", each_player=True),
    dict(number=11, phase="Assessment", section="3.4", in_phase=1, name="Frontline contest", each_player=False),
    dict(number=12, phase="Assessment", section="3.4", in_phase=2, name="The centre", each_player=False),
    dict(number=13, phase="Assessment", section="3.4", in_phase=3, name="Concepts and Conditions", each_player=False),
    dict(number=14, phase="Assessment", section="3.4", in_phase=4, name="The cost of war", each_player=False),
    dict(number=15, phase="Assessment", section="3.4", in_phase=5, name="Check for the end", each_player=False),
)
# Sprint 7: each step as a player reads it, in the lead's terms (drafts entries J item 3, L and M) and the rulebooks' words.
# title: the step's name; stage: the step a player sees it under; about: what happens in it; together: both players do it together.
STEP_WORDS = {
    1: ("Draw", "Draw", True,
        "Discard any cards you do not want, then draw until you have 5, from your Initial Entry deck until it is empty."),
    2: ("Reveal", "Force Posture", True,
        "You may reveal any of your Hidden Capabilities by paying their Deployment Cost."),
    3: ("Deploy and upgrade", "Force Posture", True,
        "Spend 1 Lift for each card you deploy or upgrade, and pay its cost in Supply from your Bases."),
    4: ("Arrange", "Maneuver", False,
        "Arrange your cards between the Frontline and the Rear Area, within your Zone's Frontline limit."),
    5: ("Move", "Maneuver", False,
        "Move your Force Marker 1 Zone toward the enemy, 1 Zone toward home, or stay; you never pass the enemy marker."),
    6: ("Shaping", "Shaping", False,
        "Each card on the Mission Track moves 1 space toward H-Hour; cards that reach H-Hour resolve, and no one may react to them."),
    7: ("Action turns", "Action turns", False,
        "Starting with the Active Player, each player takes one action or passes; the phase ends when both pass in a row."),
    8: ("Replenish", "Sustainment", True,
        "Each player gains ISR, cards with a CONVOY line add Supply, each Base restocks, and the Bases ready."),
    9: ("Ready", "Sustainment", False,
        "Each player may pay an exhausted card's Ready cost in Supply to ready it; an AIR card left exhausted goes to the discard pile, "
        "with no Homefront loss."),
    10: ("Recover", "Sustainment", False,
         "Each player may pay 2 Supply from its Bases to remove 1 damage from one of its cards, as many times as it can pay."),
    11: ("Frontline contest", "Assessment", True,
         "If the markers are in Contact, the side with more Frontline Strength wins; the loser loses 1 Homefront and retreats 1 Zone, "
         "more against ROUT, and a side pushed past its home edge gives the enemy Supremacy."),
    12: ("Holding the center", "Assessment", True,
         "If only one Force Marker has reached or passed the middle Zone of the route, the other player loses 1 Homefront."),
    13: ("Concept and Condition effects", "Assessment", True,
         "Concept benefits and Conditions on a Mission Track that work at Assessment take effect now; most cost the enemy Homefront."),
    14: ("The cost of war", "Assessment", True,
         "Each player loses 1 Homefront."),
    15: ("Check for the end", "Assessment", True,
         "If a side has met a win condition (Homefront collapse, Devastation or Supremacy), or this is the last round, the game ends "
         "and is decided as printed; if not, the other player becomes the Active Player."),
}
for printed_step in ROUND_STEPS:
    title, stage, together, about = STEP_WORDS[printed_step["number"]]
    printed_step.update(title=title, stage=stage, together=together, about=about)
CLASS_KEY = {"Movement & Maneuver": "M2", "Fires": "FIRES", "Protection": "PROT", "Intelligence": "INTEL", "Information": "INFO", "Command & Control": "C2", "Sustainment": "SUST", "Joint": "JOINT"}
CLASS_NAME = {"M2": "Movement & Maneuver", "FIRES": "Fires", "PROT": "Protection", "INTEL": "Intelligence", "INFO": "Information", "C2": "Command & Control", "SUST": "Sustainment", "JOINT": "Joint"}
BASE_TYPES = {"Hub": dict(stock=15, restock=1, surv=4, alone=2, dur=8, conc=0, hf=3, access=("SPACE", "MARITIME", "CYBER")),
              "Staging Base": dict(stock=10, restock=5, surv=1, dur=6, conc=2, hf=3, access=("LAND", "AIR"))}
DEGRADED = dict(stock=5, restock=1)
BOX_ALIAS = {"Crimson Reign": "Steel", "Stormwatch": "Shadow"}  # product names (RD-131) -> the internal Base and terrain sets
def box_key(b): return BOX_ALIAS.get(b, b)
BASES = {"Steel": [("IRON MOUNTAIN", "Hub"), ("FIREBASE ANVIL", "Staging Base"), ("FORT GRANITE", "Hub"), ("CAMP FORGE", "Staging Base")],
         "Shadow": [("SITE MERIDIAN", "Hub"), ("OUTPOST LANTERN", "Staging Base"), ("STATION ECHO", "Hub"), ("CAMP VEIL", "Staging Base")]}
TERRAIN = {"OPEN PLAIN": dict(box="Steel", text="No special rule."), "URBAN SPRAWL": dict(box="Steel", text="Each Frontline holds at most 3 cards.", front_limit=3),
           "HIGH DESERT": dict(box="Shadow", text="Each player gains 1 more ISR in Sustainment.", isr_income=3), "MOUNTAIN PASS": dict(box="Shadow", text="Each Frontline holds at most 3 cards.", front_limit=3)}
# Sprint 10 (the night build): a campaign's own ground. Its box names no deck's box, so a game that picks a ground by the decks' boxes never picks it.
TERRAIN["DESERT CITY"] = dict(box="Campaign", text="Each Frontline holds at most 3 cards. Each player gains 1 more ISR in Sustainment.",
                              front_limit=3, isr_income=3)
CONCEPTS = {
    "SPEARHEAD": dict(box="Steel", isr=-1, sup=5, text="ARMORED SHOCK. Start with 1 less ISR and 5 more Base Supply. In Contact, your ARMOR and ROBOT cards get +1 ATK. Once a round, one M2 card readies for 0 Supply.",
                      criteria=[("8 or more M2 cards", lambda d: sum(c.cls == "M2" for c in d) >= 8), ("4 or more ARMOR cards", lambda d: sum("ARMOR" in c.tags for c in d) >= 4), ("3 or more Sustainment cards", lambda d: sum(c.cls == "SUST" for c in d) >= 3)]),
    "BULWARK": dict(box="Steel", text="ELASTIC DEFENSE. Your Bases get +2 Survivability. When an enemy attack on your Frontline is canceled or does no damage, gain 1 ISR and 1 Base Supply.",
                    criteria=[("6 or more Protection cards", lambda d: sum(c.cls == "PROT" for c in d) >= 6), ("4 or more Sustainment cards", lambda d: sum(c.cls == "SUST" for c in d) >= 4), ("3 or more cards with HOLD", lambda d: sum("HOLD" in c.keys for c in d) >= 3)]),
    "KILL CHAIN": dict(box="Shadow", isr=1, text="SENSOR TO SHOOTER. Start with 1 more ISR. Once a round, a Fires attack supported by an Intelligence card costs 0 ISR and ignores 1 more Survivability.",
                       criteria=[("8 or more Fires cards", lambda d: sum(c.cls == "FIRES" for c in d) >= 8), ("4 or more Intelligence cards", lambda d: sum(c.cls == "INTEL" for c in d) >= 4), ("3 or more cards with HOLD", lambda d: sum("HOLD" in c.keys for c in d) >= 3)]),
    "SPECTRUM": dict(box="Shadow", isr=1, text="DECISION ADVANTAGE. Start with 1 more ISR. At Assessment, if you have 3 or more ISR more than the enemy, the enemy loses 1 Homefront (2 if it has no ISR).",
                     criteria=[("8 or more Information cards", lambda d: sum(c.cls == "INFO" for c in d) >= 8), ("4 or more Intelligence cards", lambda d: sum(c.cls == "INTEL" for c in d) >= 4), ("3 or more Plans or Conditions", lambda d: sum(c.sub in ("Plan", "Condition") for c in d) >= 3)])}
# keyword list for the Workbench: word -> (when, how it is typed, what it does)
ABILITY_TEXT = {
    "HOLD": ("Frontline", "HOLD {n}", "Counts as {n} for Frontline Strength."), "ROUT": ("Contact", "ROUT", "If you win the Frontline contest, the enemy retreats 1 more Zone."),
    "SEIZE": ("Frontline", "SEIZE", "Your Force Marker may advance 1 extra Zone."), "OVERRUN": ("Contact", "OVERRUN", "When this card's attack destroys a Frontline card, ready this card (once a round)."), "UPGRADE_ONLY": ("Deploy", "FLAGSHIP", "Enters play only as an upgrade of a card in play (pay the difference)."), "INF_HIT": ("Infiltrate", "INFILTRATE: DIRECT ACTION {n}", "From the Frontline, pay 1 ISR: go to the Mission Track for its Timer; at H-Hour deal {n} damage to an enemy LAND card anywhere, then return to the Rear Area exhausted."), "INF_INTEL": ("Infiltrate", "INFILTRATE: SPECIAL RECONNAISSANCE {n}", "From the Frontline, pay 1 ISR: go to the Mission Track for its Timer; at H-Hour gain {n} ISR and draw 1, then return to the Rear Area exhausted."), "INF_REVEAL": ("Infiltrate", "INFILTRATE: COUNTER-RECONNAISSANCE {n}", "From the Frontline, pay 1 ISR: go to the Mission Track for its Timer; at H-Hour gain 2 ISR and reveal up to {n} Hidden enemy cards, then return to the Rear Area exhausted."), "A_RIPOSTE": ("Action", "RIPOSTE {n}", "Deal {n} damage to each Exhausted enemy Frontline card."), "DISRUPT": ("Infiltrate", "DISRUPT {n}", "At H-Hour, also cancel {n} enemy Mission Track card(s): Conditions first, then Plans, then Operators. Canceled cards go to their owner's discard pile."), "FLAGSHIP": ("Deploy", "FLAGSHIP", "Only one of this card in play per player."), "A_FLIP": ("Action", "FALSE PICTURE {n}", "Flip up to {n} of your other cards face down; revealing them again costs nothing."), "A_STRIKEPKG": ("Action", "STRIKE PACKAGE {n}", "Ready up to {n} of your FIRES cards."), "SHOOTER": ("Ability", "SENSOR-TO-SHOOTER {n}", "Your FIRES attacks cost {n} less ISR."), "RETARGET": ("Ability", "RE-ATTACK", "When your FIRES attack destroys a card or damages a Base, ready that card (once a round each)."), "RIPOSTE": ("Ability", "RIPOSTE {n}", "When an enemy unit attacks your Frontline, deal {n} damage to it."), "IMMOVABLE": ("Frontline", "IMMOVABLE", "While in your Frontline, your Force Marker is pushed back at most 1 Zone."), "RAMPAGE": ("Contact", "BREAKTHROUGH ASSAULT", "Each time this card's attack destroys a card, ready this card."),
    "HIJACK_ATK": ("Attack", "HIJACK", "Take control of 1 enemy DRONE or ROBOT, even if it is exhausted, and attack with its ATK. Then exhaust it."),
    "SPOT_ISR": ("Action", "SPOTLIGHT +{n} ISR", "SPOTLIGHT also gains {n} ISR."),
    "LIFT": ("Ability", "THROUGHPUT {n}", "You get +{n} Lift each Command phase."),
    "MAINT": ("Ability", "MAINTENANCE {n}", "Recovering damage and upgrading each cost you {n} less Supply (repairs at least 1)."),
    "A_PIN": ("Action", "PIN {n}", "Pay 1 ISR: exhaust {n} enemy Frontline card(s); a PINNED card does not ready at the Recovery of this round."),
    "A_COMPROMISE": ("Action", "COMPROMISE {n}", "Look at the top {n} cards of the enemy Main Force; discard any of them and put the rest back in any order."),
    "ADV_DRAW": ("Sustainment", "ADVANTAGE: DRAW {n}", "At Recovery, if you have more ISR than the enemy, draw {n}."),
    "ADV_SUPPLY": ("Sustainment", "ADVANTAGE: SUPPLY {n}", "At Recovery, if you have more ISR than the enemy, put {n} Supply on your Bases."),
    "A_OVERWATCH": ("Action", "OVERWATCH {n}", "If the enemy has more Capabilities in play than you: gain {n} ISR and ready 1 of your Supporters."),
    "A_REPAIR": ("Action", "FIELD MAINTENANCE {n}", "Remove {n} damage from 1 of your cards or Bases."),
    "A_BRIEF": ("Action", "COMMANDER'S INTENT", "Pay 1 ISR: ready 1 of your other cards; it gets +1 ATK this round."),
    "R_SCREEN": ("Reaction", "SCREEN {n}", "Exhaust: a Rear Area card or a Base gets +{n} Survivability, or cancel a DRONE or ROBOT attack on it."),
    "OBSTACLE": ("Frontline", "OBSTACLE", "The enemy cannot SEIZE or PURSUE, and enemy ROUT has no effect."),
    "FIX": ("Frontline", "FIX", "While the Force Markers are 1 Zone apart or in Contact, the enemy marker cannot fall back."), "PURSUIT": ("Contact", "PURSUIT", "When the enemy Force Marker falls back or is pushed back, yours may follow 1 Zone."), "FLANK": ("Attack", "FLANK", "In Contact, may target the Rear Area and Bases."),
    "DEEP": ("Attack", "DEEP", "DEEP FIRES: out of Contact, may target the Rear Area and Bases."), "SUPPRESS": ("Attack", "SUPPRESS", "Exhaust the target before it can react."),
    "PREC": ("Attack", "PREC {n}", "PRECISION: ignores {n} Survivability."), "KILL": ("Attack", "KILL <tag> {n}", "+{n} ATK against cards with that tag."),
    "SWARM": ("Attack", "SWARM", "+1 ATK for each other ROBOT or DRONE card you control."), "SELFDMG": ("Attack", "SELFDMG", "The attacker takes 1 damage."),
    "FS": ("Support", "FS {n}", "FIRE SUPPORT: the supported attack gets +{n} ATK."), "CUE": ("Support", "CUE {n}", "CROSS-CUE: the supported action costs {n} less ISR."),
    "JAM": ("Support", "JAM {n}", "The enemy must pay {n} ISR to react to the supported action."), "DELIVER": ("Command", "FORWARD DELIVERY {n}", "Your first deploy or upgrade each Command phase costs {n} less Supply."), "SUSTAIN": ("Support", "SUSTAIN {n}", "After the supported action, put {n} Supply on your Bases."),
    "SUSTAINR": ("Support", "SUSTAINR {n}", "As SUSTAIN, and ready the acting card."), "MEDEVAC": ("Support", "MEDEVAC", "After the supported action, remove 1 damage from the acting card."),
    "COMMAND": ("Ability", "COMMAND {n}", "Your Span of Control is +{n} (most 3)."), "CONVOY": ("Sustainment", "CONVOY {n}", "Put {n} Supply on your Bases each Sustainment."),
    "REACTOR": ("Sustainment", "REACTOR", "Your other cards ready for 0 Supply."), "DOME": ("Ability", "DOME", "Your Bases and Rear Area cards get +1 Survivability."),
    "MESHNET": ("Ability", "MESHNET {n}", "While this card is ready, enemy Concealment is at most {n}."), "AITEMPO": ("Ability", "AITEMPO", "Once a round, using an ACTION line does not end your turn."),
    "R_COVER": ("Reaction", "R_COVER {n}", "Exhaust: the target gets +{n} Survivability."), "R_SHIELD": ("Reaction", "R_SHIELD {n}", "Exhaust: +{n} Survivability, or cancel an AIR, MISSILE or DRONE attack."),
    "R_ESCORT": ("Reaction", "R_ESCORT {n}", "Exhaust: a Frontline card gets +{n} Survivability, or cancel an AIR attack on a Frontline card."),
    "R_GUARD": ("Reaction", "R_GUARD {n}", "Exhaust: a Rear Area card or a Base gets +{n} Survivability, or cancel an AIR or ROCKET attack on it."),
    "AIRDROP": ("Deploy", "AIRDROP", "Deploying this card uses no Lift."),
    "RELOAD": ("Ability", "RELOAD", "RAPID RELOAD: after this card attacks, pay 1 Supply to ready it (once a round)."),
    "ROM": ("Sustainment", "ROM {n}", "Up to {n} of your M2 or AIR cards ready for 1 less Supply."),
    "NOINT": ("Attack", "NOINT", "This card's attacks cannot be canceled by a card's reaction."),
    "R_COUNTERFIRE": ("Reaction", "R_COUNTERFIRE", "After an enemy Fires card attacks: 2 damage to it."), "R_CASEVAC": ("Reaction", "R_CASEVAC", "When your card is destroyed: pay 1 Supply to return it to hand, no Homefront loss."),
    "R_GLIDE": ("Reaction", "R_GLIDE", "Cancel an enemy Tactical or Theater attack, or an enemy Effect, and deal 2 damage to the attacking card."),
    "A_SCAN": ("Action", "A_SCAN", "Reveal 1 enemy Hidden card and gain 2 ISR."), "A_SPOTLIGHT": ("Action", "A_SPOTLIGHT", "An enemy card has Concealment 0 and can be hit in the Rear Area this round."),
    "A_SPOOF": ("Action", "A_SPOOF", "The enemy loses 2 ISR; exhaust 1 enemy Intelligence or C2 card."), "A_INJECT": ("Action", "A_INJECT", "Pay 1 ISR: move a Mission Track card 1 space; the enemy loses 2 ISR."),
    "A_HIJACK": ("Action", "A_HIJACK", "Pay 1 ISR: an enemy DRONE or ROBOT deals its ATK as damage to an enemy card, then is exhausted."), "A_MALWARE": ("Action", "A_MALWARE {n}", "Pay 1 ISR: an enemy Base loses 2 Supply and the enemy loses {n} Homefront."),
    "A_SITREP": ("Action", "A_SITREP", "Draw 1 card and ready 1 other card."), "A_PARALYZE": ("Action", "PARALYSIS {n}", "Exhaust up to {n} enemy cards."), "BLACKOUT": ("Ability", "BLACKOUT {n}", "At the start of each Operations phase, the enemy loses {n} ISR."), "DECEIVE": ("Ability", "FALSE PICTURE {n}", "Enemy attacks against your cards cost {n} more ISR."), "REACH": ("Ability", "HUNTER-KILLER", "This card's Close attacks reach {n} Zone."), "A_RETRANS": ("Action", "A_RETRANS", "Advance 1 of your Mission Track cards and gain 1 ISR."),
    "A_UPLINK": ("Action", "A_UPLINK", "Look at the top 3 cards of your deck and take 1."), "A_PREDICT": ("Action", "A_PREDICT", "Pay 1 ISR: look at the top 3 Main Force cards and take 1."),
    "A_PRINT": ("Action", "A_PRINT", "Pay 2 Supply: return a Generation I or II card from your discard pile or Ash Heap to your Rear Area."), "SIEGE": ("Attack", "SIEGE {n}", "+{n} ATK against a Base."), "EXPLOIT": ("Contact", "EXPLOIT {n}", "When you win the Frontline contest, deal {n} damage to an enemy Base (the Staging Base first)."), "SABOT": ("Infiltrate", "SABOT {n}", "This card's infiltration deals {n} damage to an enemy Base instead of costing Homefront."), "CYBER": ("Action", "CYBER {n}", "This card's MALWARE deals {n} damage to an enemy Base instead of costing Homefront."), "INF_PSYOP": ("Infiltrate", "INF_PSYOP", "From the Frontline, pay 1 ISR: go to the Mission Track for its Timer; at H-Hour the enemy loses 2 Homefront, then return to the Rear Area exhausted.")}
OP_TEXT = {"E_...": "Each Effect has its own instruction name (the Keys column). Its printed text is Line 1."}
# Sprint 3 trial (package 3a): the per-line switches, read only while rule sust_trial is 1 (value = on at the priced number; 0 = that line off,
# or for a switched released key, ROM, A_REPAIR, A_PRINT or E_PREPO, that key's released rule). While sust_trial is 1, E_REPAIR is JURY RIG only.
SUST_TRIAL = dict(sust_fs=1,        # RED BALL · FORWARD SUPPORT (key ROM: any card, +1 in the Frontline, only if Ready at the start of Sustainment)
                  sust_fm=1,        # WRENCH · FIELD MAINTENANCE (key A_REPAIR: your other cards only, no Bases)
                  sust_wrecker=1,   # WRENCH, LATHE · WRECKER (key R_WRECKER)
                  sust_evac=1,      # DUSTOFF · EVACUATE (key R_EVAC)
                  sust_rearm=1,     # ARMING STATION · REARM AND REFUEL (key A_REARM)
                  sust_exposed=1,   # ARMING STATION · EXPOSED (key EXPOSED)
                  sust_jump=1,      # JUMP POINT (key E_ARM)
                  sust_repair=3,    # LATHE, FORGEWORKS · PREDICTIVE MAINTENANCE: how much it recovers (3 priced; 2 as designed; key PREDICT_FIX)
                  sust_rebuild=1,   # FORGEWORKS · REBUILD (key A_PRINT: Ash Heap only, into the hand, 1 damage on itself)
                  sust_prepo=1,     # PREPOSITIONED STOCKS · the discount on deploys only (key E_PREPO)
                  sust_jr=1,        # JURY RIG on your cards (key E_REPAIR; 0 with the trial on: the card does nothing on cards, and FIELD REPAIR is off too)
                  sust_jr_base=1,   # JURY RIG on your Bases (key E_REPAIR)
                  sust_rail=1,      # RAILHEAD · RAIL TRANSFER (key RAIL)
                  sust_basefix=1,   # RAILHEAD · BASE REPAIR (key A_BASEFIX)
                  sust_airlift=1,   # VITTLES · AIRLIFT (key AIRLIFT)
                  sust_fielding=1,  # FIELDING TEAM · FIELDING (key FIELDING)
                  sust_neweq=1,     # FIELDING TEAM · NEW EQUIPMENT (key A_NEWEQ)
                  sust_urgent=1,    # URGENT NEED (key E_URGENT)
                  sust_refit=0,     # Sprint 4: ARMING STATION · REFIT (key REFIT): 1 card with an ATTACK line costs 1 less to ready at Sustainment (off in Sprint 3's arms)
                  sust_onereact=0)  # Sprint 4: WRECKER, EVACUATE and JURY RIG are the defender's one Reaction to the enemy action (0 = Sprint 3's reading)
BOT_SUST_VERSION = "bot_sust 1.2 (rules 1 to 12 as frozen in 1.1; rules 13 to 15 added for Sprint 4's lines, frozen 23 Nov 2026)"   # Sprint 3 (3b): the bot's written rules for the trial cards, read while rule bot_sust is 1; frozen, never tuned
LIFT_TANKS = ("JUGGERNAUT", "CATAPHRACT", "WARLORD")   # Sprint 4, rule lift_tank: the tank cards, by name, exactly as the Lift harness (lift_arm.py, TANKS) defines them
TRIAL_TEXT = {   # the trial cards' keys (kept apart from ABILITY_TEXT, so the Workbench's keyword list is unchanged)
    "R_WRECKER": ("Reaction", "WRECKER", "When another of your cards is destroyed: pay 1 Supply to put it from your Ash Heap into your hand."),
    "R_EVAC": ("Reaction", "EVACUATE", "When another of your cards is destroyed: pay 1 Supply. You lose no Homefront for it."),
    "A_REARM": ("Action", "REARM AND REFUEL {n}", "Ready up to {n} of your Exhausted cards that have an ATTACK line. The next attack of each this round gets +1 ATK (does not stack)."),
    "EXPOSED": ("Ability", "EXPOSED", "While this card is Exhausted, its Concealment is 0 and attacks on it gain DEEP FIRES."),
    "DRAW_FIRE": ("Ability", "DRAW FIRE", "While this card is in your Frontline, enemy attacks on your Frontline must target it. Attacking it costs no ISR."),
    "PREDICT_FIX": ("Sustainment", "PREDICTIVE MAINTENANCE {n}", "RECOVER {n} damage on 1 of your other face-up cards."),
    "REFIT": ("Sustainment", "REFIT {n}", "{n} of your cards with an ATTACK line costs 1 less Supply to ready."),
    "RAIL": ("Ability", "RAIL TRANSFER {n}", "While your Staging Base has no damage, it restocks {n} more. Does not stack."),
    "A_BASEFIX": ("Action", "BASE REPAIR {n}", "RECOVER {n} damage on 1 of your Bases."),
    "AIRLIFT": ("Sustainment", "AIRLIFT {n}", "Put {n} Supply onto your Bases. If one of your Bases is damaged or devastated, put 3 instead."),
    "FIELDING": ("Ability", "FIELDING {n}", "Your upgrades cost {n} less Supply (at least 1)."),
    "A_NEWEQ": ("Action", "NEW EQUIPMENT {n}", "Look at the top {n} cards of your Main Force. You may put 1 that can upgrade a revealed card of yours in play into your hand. Put the rest on the bottom."),
    "STRIKE_HIDDEN": ("Infiltrate", "STRIKE HIDDEN", "Its mission may strike a Hidden enemy card. A revealed decoy is discarded and the strike is spent.")}   # rule strike_face_up_only


def vkey(f): return [int(x) for x in re.findall(r"\d+", f)]
def latest(prefix):
    fs = sorted((f for f in os.listdir(HERE) if re.match(re.escape(prefix) + r"v[\d.]+\.csv$", f)), key=vkey)
    return fs[-1] if fs else None


class Card:
    def __init__(s, r):
        g = lambda k, d=0: int(float(r.get(k) or d))
        s.id, s.name, s.type, s.cls, s.gen, s.sub = r["ID"], r["Name"].strip().upper(), r["Type"], r["Class"], r["Gen"], (r.get("Subtype") or "").title()
        if s.sub == "Operation": s.sub = "Plan"   # v0.17.4 (AN.4): the subtype is called Plan; a card file that still says Operation is read as Plan
        s.tags = set((r.get("Tags") or "").upper().split()); s.cost, s.ready, s.isr, s.timer = g("Cost"), g("Ready", 1), g("ISR"), g("Timer")
        s.conc, s.surv, s.dur, s.atk, s.hf = g("Conc"), g("Surv"), g("Dur"), g("ATK"), g("HF")
        s.range, s.targets, s.req = r.get("Range") or "", r.get("Targets") or "", (r.get("Req") or "").upper().split()
        raw = [x.strip() for x in (r.get("Line 1"), r.get("Line 2"), r.get("Line 3"), r.get("Line 4")) if x and x.strip()]
        s.expend = any(x.rstrip(".") == "EXPEND" or x.rstrip(".").endswith(" EXPEND") for x in raw); s.l = [x for x in raw if x != "EXPEND"]  # EXPEND is printed with the card's costs; a bare EXPEND line (older files) still counts
        s.inv = float(r.get("Inv") or 0); s.copies = g("Copies", 3); s.rep = r.get("Represents") or ""; s.box = r.get("Box") or ""
        s.cap = s.type == "Capability"; s.keys = {}; s.kill = {}
        for tok in (r.get("Keys") or "").split(";"):
            w = tok.split()
            if not w: continue
            if w[0] == "KILL": s.kill[w[1]] = int(w[2])
            else: s.keys[w[0]] = int(w[1]) if len(w) > 1 else 1
        if s.cap:
            for k in s.keys:
                if k not in ABILITY_TEXT and k not in TRIAL_TEXT: raise KeyError(k)   # Sprint 3 trial keys (TRIAL_TEXT)
        s.air = (r.get("Tags") or "").upper().split()[:1] == ["AIR"]; _ut = (r.get("Upgrades From") or "").strip(); s.upfrom = _ut; s.up_cls = None; s.up_tags = set()
        if _ut:   # "[Class or Any] [Generation] ([TAG] or [TAG])": the tag may be a Specialization (strict), a Type, or a Domain (broad); no tag means any card of that Class
            _cn = re.sub(r"\s+(I|II|III)\b.*$", "", _ut.split("(")[0].strip()); s.up_cls = "*" if _cn.lower() == "any" else CLASS_KEY.get(_cn, _cn)
            _m = re.search(r"\(([^)]*)\)", _ut); s.up_tags = set(t.strip().upper() for t in re.split(r"\bor\b|/|,", _m.group(1), flags=re.I) if t.strip()) if _m else set()
        s.gi = {"I": 1, "II": 2, "III": 3}.get(s.gen, 1)
    def lines(s): return list(s.l)
    def action_isr(s, ability):
        """The ISR printed in the costs of this card's ACTION line for the named ability ("ACTION [1 ISR][EXHAUST] · SPOOF:"), or 0."""
        for line in s.l:
            printed = re.match(r"ACTION\s*((?:\[[^\]]*\])*)\s*·\s*" + re.escape(ability) + r":", line)
            if printed:
                cost = re.search(r"\[(\d+) ISR\]", printed.group(1))
                return int(cost.group(1)) if cost else 0
        return 0
    def action_name(s, effect, otherwise):
        """The name this card's ACTION line prints for the ability whose words hold `effect` ("ACTION [EXHAUST] · NAME 2: effect"), or otherwise."""
        for line in s.l:
            printed = re.match(r"ACTION\s*(?:\[[^\]]*\])*\s*·\s*([^:]*?)(?:\s+\d+)?:(.*)", line)
            if printed and effect.lower() in printed.group(2).lower(): return printed.group(1)   # "Exhausted" or "exhausted" (v0.10)
        return otherwise
    def cost_text(s):
        if s.cap: return "Deploy %d" % s.cost
        b = ["%d Supply" % s.cost] if s.cost else []
        if s.isr: b.append("%d ISR" % s.isr)
        return " + ".join(b) or "Free"
    def stats(s): return "Conceal %d · Surviv %d · Durab %d%s · Ready %d" % (s.conc, s.surv, s.dur, " · ATK %d %s" % (s.atk, s.range) if s.atk else "", s.ready) if s.cap else ""
    def kind(s): return "Capability" if s.cap else s.sub
    def text(s): return " / ".join(s.l)


def load_cards(path=None):
    f = path or os.path.join(HERE, latest("SS_Merged_Cards_"))
    with open(f, newline="", encoding="utf-8-sig") as fh: rows = list(csv.DictReader(fh))
    return {c.name: c for c in map(Card, rows)}, os.path.basename(f)


def load_decks(cards, path=None):
    f = path or os.path.join(HERE, latest("SS_Merged_Decks_")); out = {}
    with open(f, newline="", encoding="utf-8-sig") as fh:
        for r in csv.DictReader(fh):
            d = out.setdefault(r["Deck"], dict(concept=r["Deck"], box=r["Box"], ie=[], deck=[]))
            d["ie" if r["Part"].startswith("Initial") else "deck"] += [r["Card"].strip().upper()] * int(r["Copies"])
    return out


def deck_cost(cards, names): return round(sum(cards[n].inv for n in names if n in cards), 2)


class Unit:
    N = [0]
    def __init__(s, c, row="R", hidden=False):
        s.c, s.row, s.ex, s.dmg, s.hidden, s.spot, s.over, s.fresh = c, row, False, 0, hidden, False, False, False; s.pin = False; Unit.N[0] += 1; s.uid = "u%d" % Unit.N[0]
    def k(s, key): return 0 if s.hidden or not s.c.cap else s.c.keys.get(key, 0)


class Base:
    def __init__(s, name, kind): s.name, s.kind, s.dmg, s.dev, s.ex = name, kind, 0, False, False; s.sup = BASE_TYPES[kind]["stock"]
    def t(s): return BASE_TYPES[s.kind]
    def stock(s): return DEGRADED["stock"] if s.dev else s.t()["stock"]
    def restock(s): return DEGRADED["restock"] if s.dev else s.t()["restock"]


class Player:
    def __init__(s, i, spec, cards, R, rng, box_i):
        s.i, s.name, s.concept = i, spec.get("name") or spec["concept"], spec["concept"]; s.con = CONCEPTS[s.concept]
        s.ie = [cards[n] for n in spec["ie"]]; s.mf = [cards[n] for n in spec["deck"]]; rng.shuffle(s.ie); rng.shuffle(s.mf)
        s.hand, s.discard, s.ash, s.units, s.track = [], [], [], [], []
        bs = BASES[box_key(spec.get("box") or s.con["box"])][box_i * 2: box_i * 2 + 2]; s.bases = [Base(n, k) for n, k in bs]  # the deck file's Box column decides the box (falls back to the Concept)
        s.ben = s.concept if R["concepts"] else ""; on = 1 if R["concepts"] else 0
        s.hf = R["hf"] + on * s.con.get("hf", 0); s.isr = R["isr0"] + on * s.con.get("isr", 0); s.bases[0].sup += on * s.con.get("sup", 0)
        s.ticks = set(); s.fl = {}; s.lift = 0; s.span_bonus = 0
    def front(s): return [u for u in s.units if u.row == "F"]
    def rear(s): return [u for u in s.units if u.row == "R"]
    def sup(s): return sum(b.sup for b in s.bases)
    def has(s, key): return any(u.k(key) for u in s.units)
    def cls_units(s, *cl): return [u for u in s.units if not u.hidden and u.c.cls in cl]


class Over(Exception): pass


SCENARIO_KEYS = dict(game=("first", "last", "sides"), side=("homefront", "isr", "bases", "marker", "frontline", "rear", "track"),
                     base=("supply", "damage", "devastated"), track=("card", "timer"))
def refuse_unknown(what, given, allowed):
    unknown = sorted(set(given) - set(allowed))
    if unknown: raise ValueError("The scenario's %s has keys the engine does not know: %s." % (what, ", ".join(unknown)))
def whole_number(what, value, lowest, highest):
    """A scenario's number, refused in plain words unless it is a whole number from lowest to highest."""
    if isinstance(value, bool) or not isinstance(value, int) or not lowest <= value <= highest:
        raise ValueError("The scenario's %s must be a whole number from %d to %d, not %r." % (what, lowest, highest, value))
    return value
def checked_scenario(scenario):
    """A mission's starting situation (the Sprint 7 contract, section 3). A key the engine does not know is refused, never ignored."""
    scenario = dict(scenario or {}); refuse_unknown("game", scenario, SCENARIO_KEYS["game"])
    if scenario.get("first") not in (None, 0, 1): raise ValueError("The scenario's first Active Player must be seat 0 or 1.")
    if scenario.get("first") is None: scenario.pop("first", None)
    if len(scenario.get("sides", [])) > 2: raise ValueError("The scenario has more than two sides.")
    for side in scenario.get("sides", []):
        refuse_unknown("side", side, SCENARIO_KEYS["side"])
        if len(side.get("bases", [])) > 2: raise ValueError("A side of the scenario has more than two Bases.")
        for base in side.get("bases", []):
            refuse_unknown("Base", base, SCENARIO_KEYS["base"])
            if base.get("devastated") not in (None, True, False): raise ValueError("A Base's devastated must be true or false.")
        check_the_track_list(side.get("track", []))
    return scenario
def check_the_track_list(track):
    """Sprint 10: a side's "track" is a list of {"card": NAME} or {"card": NAME, "timer": n}."""
    if not isinstance(track, list): raise ValueError("A side's track must be a list of cards, each written as {\"card\": NAME}.")
    for entry in track:
        if not isinstance(entry, dict) or "card" not in entry:
            raise ValueError("Each card on a side's track is written as {\"card\": NAME} or {\"card\": NAME, \"timer\": n}, not %r." % (entry,))
        refuse_unknown("Mission Track card", entry, SCENARIO_KEYS["track"])


class Game:
    def __init__(s, a, b, cards, terrain=None, seed=0, first=None, rules=None, log=False, scenario=None):
        s.R = dict(RULES); s.R.update(rules or {}); s.rng = random.Random(seed); s.cards = cards; s.seed_given = seed
        s.rngs = s.new_rngs(seed) if s.R.get("rng_split", 0) else None   # trial rng_split: separate dice (None = the one stream, as released)
        s.terrain = terrain or "OPEN PLAIN"; T = TERRAIN[s.terrain]
        for k in ("front_limit", "isr_income"):
            if k in T: s.R[k] = T[k]
        same = box_key(a.get("box") or CONCEPTS[a["concept"]]["box"]) == box_key(b.get("box") or CONCEPTS[b["concept"]]["box"])
        s.P = [Player(0, a, cards, s.R, s.rs("deck", 0), 0), Player(1, b, cards, s.R, s.rs("deck", 1), 1 if same else 0)]   # rng_split: each player's own shuffle dice
        s.Z = s.R["zones"]; s.pos = [1, s.Z]; s.round = 0; s.first = s.rng.randrange(2) if first is None else first
        s.log = [] if log else None; s.why = [{}, {}]; s.info = 0; s.on_event = None; s.on_decide = None; s.fx = None; s.meta = []; s.endq = []; s.human = None; s.human_pid = None; s.winner = None; s.how = ""; s.phase = "Set up"; s.stats = dict(attacks=0, kills=0, supported=0, effects=0, reactions=0, hidden=0)
        s.result = None; s.scenario = checked_scenario(scenario); s.first = s.scenario.get("first", s.first)
        s.give_the_start_bonus(); s.evl = []; s.set_up_the_scenario()
    # ------------------------------------------------------------ Sprint 7: the start bonus and a mission's starting situation
    def give_the_start_bonus(s):
        """Rule start_bonus: 0 (as released) the first player gains 1 ISR and the second 1 Supply; 1 (Rulebook 3.6.5, section 4, and
        the lead's original rule, drafts entries H, I and K) the second player draws 1 more card and the first gets nothing; 2 none."""
        if s.R.get("start_bonus", 0) == 0: s.P[s.first].isr += 1; s.add_supply(s.P[1 - s.first], 1)
    def start_card(s, player):   # start_bonus 1: the second player's one more card, drawn with its first hand in round 1
        second = player is s.P[1 - s.first] and s.round == 1
        return 1 if second and s.R.get("start_bonus", 0) == 1 else 0
    def set_up_the_scenario(s):
        """A mission's starting situation (the Sprint 7 contract, section 3), applied after the start bonus."""
        if "last" in s.scenario: s.R["last"] = whole_number("last round", s.scenario["last"], 1, 99)
        for player, side in zip(s.P, s.scenario.get("sides", [])): s.set_up_side(player, side)
    def set_up_side(s, player, side):
        if "homefront" in side: player.hf = whole_number("Homefront", side["homefront"], 1, s.R["hf"])
        if "isr" in side: player.isr = whole_number("ISR", side["isr"], 0, s.R["isr_cap"])
        states = list(zip(player.bases, side.get("bases", [])))
        for base, state in states:   # Bases that start devastated first, their Supply moving as in play; then the numbers as stated
            if state.get("devastated"): s.devastate_at_start(player, base)
        for base, state in states: s.set_up_base(base, state)
        if "marker" in side: s.place_marker(player, whole_number("Force Marker's Zone", side["marker"], 1, s.Z))
        for row, key in (("F", "frontline"), ("R", "rear")):
            for name in side.get(key, []): s.put_on_the_table(player, name, row)
        for entry in side.get("track", []): s.put_on_the_track(player, entry)
    def put_on_the_track(s, player, entry):
        """Sprint 10: a Plan or Condition on the side's Mission Track before round 1, with its printed Timer unless a timer is given.
        It moves toward H-Hour in round 1, as a card put there in Command does. A copy is taken from the side's decks if one is there."""
        name = entry["card"]; card = s.cards.get(name)
        if card is None or card.cap or card.sub not in ("Plan", "Condition"):
            raise ValueError("%s cannot start on the Mission Track: only a Plan or a Condition in the card file can." % name)
        timer = whole_number("Timer of %s" % name, entry.get("timer", card.timer), 1, 3)
        if s.one_copy_only(card) and any(waiting["c"].name == name for waiting in player.track):
            raise ValueError("%s is on that side's Mission Track twice: only one copy may wait there." % name)
        s.take_a_copy_from_the_decks(player, name)
        player.track.append(dict(c=card, t=timer, kind="op" if card.sub == "Plan" else "cond"))
    def take_a_copy_from_the_decks(s, player, name):
        for pile in (player.ie, player.mf):
            copy_in_deck = next((other for other in pile if other.name == name), None)
            if copy_in_deck is not None: pile.remove(copy_in_deck); return
    def devastate_at_start(s, player, base):   # as in play: Supply over what a devastated Base holds moves to the other Base
        other = next(other for other in player.bases if other is not base); base.dev = True; base.dmg = base.t()["dur"]
        extra = max(0, base.sup - base.stock()); base.sup = min(base.sup, base.stock()); other.sup = min(other.stock(), other.sup + extra)
    def set_up_base(s, base, state):
        if "supply" in state and whole_number("Supply", state["supply"], 0, 999) > base.stock():
            words = "a devastated Base holds" if base.dev else "it holds"
            raise ValueError("%s cannot start with %d Supply: %s at most %d." % (base.name, state["supply"], words, base.stock()))
        if "supply" in state: base.sup = state["supply"]
        if "damage" in state and base.dev: raise ValueError("%s starts devastated: give it no damage as well." % base.name)
        if "damage" in state: base.dmg = whole_number("damage on %s" % base.name, state["damage"], 0, base.t()["dur"] - 1)
    def place_marker(s, player, zone):
        others = s.pos[1 - player.i]; ahead = zone <= others if player.i == 0 else zone >= others
        if not 1 <= zone <= s.Z or not ahead: raise ValueError("A Force Marker cannot start in Zone %d: it would leave the route or pass the enemy marker." % zone)
        s.pos[player.i] = zone
    def put_on_the_table(s, player, name, row):
        """A card that starts on the table: face up, Ready and undamaged; a copy is taken from the side's decks if one is there."""
        card = s.cards.get(name)
        if card is None or not card.cap: raise ValueError("%s is not a Capability in the card file." % name)
        if row == "F" and len(player.front()) >= s.R["front_limit"]: raise ValueError("%s: the Frontline is full." % name)
        s.take_a_copy_from_the_decks(player, name)
        player.units.append(Unit(card, row))
    # ------------------------------------------------------------ helpers
    def new_rngs(s, x): return dict(deck=[random.Random("%r deck %d" % (x, i)) for i in (0, 1)], bot=random.Random("%r bot" % x), la=random.Random("%r la" % x))   # rng_split: one stream per purpose
    def rs(s, what, i=None):   # the dice for one purpose: the one stream (rng_split 0, as released) or that purpose's own
        r = getattr(s, "rngs", None); return s.rng if not r else (r[what][i] if i is not None else r[what])
    def ev(s, p, key):   # a note for the probes (who did what, in which round); changes nothing
        if not getattr(s, "_la", False): s.evl.append((s.round, p.i, key))
    def adv(s, p): return p.isr > s.opp(p).isr   # ADVANTAGE: only while you have more ISR than the enemy
    def pin_value(s, x):   # the bot pins the card that matters most: a ready attacker, or the card holding the line when the forces are close
        return (0.3 * x.c.atk + 0.8 if not x.ex else 0) + ((x.k("HOLD") or 1) * (0.9 if s.dist() == 0 else (0.4 if s.dist() == 1 else 0.1)) if s.R["pin_str"] else 0) + 0.05 * s.unit_value(x)
    def card_worth(s, c): return (c.cost + 0.5 * c.atk + c.hf + (3 if c.keys.get("FLAGSHIP") else 0)) if c.cap else (1.0 + c.cost + c.isr + (1 if c.req[:1] == ["PULSE"] else 0))
    def compromise(s, p, n, src):
        """COMPROMISE n: p looks at the top n cards of the enemy Main Force, discards any of them and puts the rest back (in any order)."""
        o = s.opp(p); top = o.mf[-n:] if n > 0 else []
        if not top: return 0
        s.info += 1; out = []
        if s.is_human(p):   # a person picks, one at a time, and may stop
            pool = list(top)
            while pool:
                ch = s.decide(p, "compromise", "%s: COMPROMISE %d. Discard which of the enemy's top Main Force cards? (%d discarded)" % (src, n, len(out)), [(1, "Discard %s (%s)" % (c.name, c.kind()), c) for c in dict.fromkeys(pool)] + [(0, "Done", 0)])
                if not ch: break
                pool.remove(ch); out.append(ch)
        else:   # the bot: when the reshuffle is close or WAR WEARINESS is out, discard everything; otherwise discard the strong cards and leave the weak ones on top
            m = s.R["sc_mill"]; out = [c for c in top if m == 2 or (m == 1 and (len(o.mf) <= n + 4 or s.cond(p, "E_WEARY"))) or s.card_worth(c) >= 3.5]
        for c in out: o.mf.remove(c); o.discard.append(c)   # removes one copy; which copy does not matter
        if out: s.say("%s: %s's Main Force is compromised, %d card%s discarded (%s)." % (src, s.who(o), len(out), "" if len(out) == 1 else "s", ", ".join(c.name for c in out)))
        else: s.say("%s: %s looks at the top of %s's Main Force." % (src, s.who(p), s.who(o)))
        s.ev(p, "COMPROMISED %d" % len(out)); return len(out)
    def spoof_orders(s, p, c):
        """SPOOFED ORDERS (reaction): when p plays a Plan or a Pulse, the enemy may cancel it unless p pays 2 ISR. ADVANTAGE: p cannot pay. True if canceled."""
        d = s.opp(p); r = next((x for x in d.hand if "R_SPOOFORD" in x.keys and d.sup() >= x.cost and d.isr >= x.isr), None)
        if not r: return False
        n = r.keys["R_SPOOFORD"]
        if not s.decide(d, "reaction", "%s plays %s: %s Play %s (%s): cancel it unless the enemy pays %d ISR?" % (s.who(p), c.name, c.l[0], r.name, r.cost_text(), n), [(s.effect_value(p, c, seen_by=d) + 0.4, "Yes, play %s" % r.name, 1), (0.9, "No", 0)]): return False
        s.pay(d, r.cost); d.isr -= r.isr; d.hand.remove(r); d.discard.append(r); s.stats["reactions"] += 1; s.ev(d, "R_SPOOFORD"); s.say(s.who(d), "reacts with", r.name + ".")
        if not s.adv(d) and p.isr >= n and s.decide(p, "pay", "%s: pay %d ISR to push %s through?" % (r.name, n, c.name), [(1, "Pay %d ISR" % n, 1), (0, "Let it be canceled", 0)]): p.isr -= n; s.say(s.who(p), "pays %d ISR; %s goes ahead." % (n, c.name)); return False
        s.say(c.name, "is canceled."); s.ev(d, "CANCELED"); return True
    def who(s, p): return p.name
    def say(s, *a):
        if s.log is None: return
        m = " ".join(str(x) for x in a)
        if "You" in m:  # second person for the human seat
            m = m.replace("You's", "Your").replace("You is ", "You are ").replace("You must", "You must")
            m = re.sub(r"\bYou (deploy|upgrade|play|use|put|advance|lose|reveal|react|fire|pay|take|get|win|hold|retreat|reshuffle|air-assault|withdraw)s\b", r"You \1", m)
            m = m.replace("You passes", "You pass").replace("You reaches", "You reach").replace("You falls", "You fall").replace("You cannot", "You cannot")
        s.log.append(m); del s.log[:-400]
        if s.on_event: s.on_event(m, s.fx)
        s.fx = None
    def mark(s, kind, src=None, dst=None, sup=()): s.fx = dict(kind=kind, src=s.oid(src), dst=s.oid(dst), sup=[x.uid for x in sup])
    def oid(s, x): return None if x is None else (x.uid if isinstance(x, Unit) else ("b:" + x.name if isinstance(x, Base) else str(x)))
    def opt_meta(s, pl):
        """What an option is about, so a screen can attach it to the right card."""
        if isinstance(pl, Unit): return dict(t="unit", src=pl.uid)
        if isinstance(pl, Card): return dict(t="card", card=pl.id)
        if isinstance(pl, int) and not isinstance(pl, bool): return dict(t="num", n=pl)
        if isinstance(pl, tuple) and pl:
            k = pl[0]
            if k == "attack": return dict(t="attack", src=pl[1].uid, dst=s.oid(pl[3]), sup=[x.uid for x in pl[4]])
            if k == "ab": return dict(t="ab", src=pl[1].uid)
            if k == "effect": return dict(t="effect", card=pl[1].id)
            if k in ("dep", "hide"): return dict(t=k, card=pl[1].id)
            if k == "up": return dict(t="up", card=pl[1].id, dst=pl[2].uid)
            if k == "wd": return dict(t="wd", src=pl[1].uid)   # trial withdraw (AW)
            if k in ("cover", "cancel", "glide"): return dict(t="react", src=pl[1].uid)
            if k == "card": return dict(t="react", card=pl[1].id)
        return dict(t="")
    def opp(s, p): return s.P[1 - p.i]
    def dist(s): return abs(s.pos[0] - s.pos[1])
    def contact(s): return s.dist() == 0
    def own_half(s, p): return s.pos[p.i] <= (s.Z + 1) / 2.0 if p.i == 0 else s.pos[p.i] >= (s.Z + 1) / 2.0
    def is_human(s, p): return s.human is not None and p.i in s.seats_of_people()
    def seats_of_people(s):
        """Sprint 12, rule every_player_a_person (0 as released): the seats a person answers for. At 0, the one seat human_pid and
        a bot for every other player. At 1, every player is a person: each person-only choice is asked of the player it belongs to."""
        if s.R.get("every_player_a_person", 0): return [player.i for player in s.P]
        return [s.human_pid]
    def decide(s, p, kind, prompt, opts):
        """opts: list of (value, label, payload). Returns the payload chosen."""
        if not opts: return None
        if s.is_human(p):
            s.meta = [s.opt_meta(o[2]) for o in opts]; s.opt_vals = [o[0] for o in opts]   # the bot's own rating of each option, for the screen's Hint (changes nothing)
            return opts[s.human(s, p, kind, prompt, [o[1] for o in opts])][2]
        s.info += 1  # the bot chose something: you cannot take a move back past this point
        best = max(v for v, _, _ in opts); pick = [o for o in opts if o[0] >= best - 1e-9]
        tie_broken = s.rs("bot").choice(pick)   # rng_split: the bot's own tie-break dice
        ch = s.choice_of_its_strength(p, kind, opts, tie_broken)   # Sprint 10, rules bot_slip and bot_level (at 0 no new dice)
        if s.on_decide: s.on_decide(p, kind, prompt, opts, ch)  # for the screens: what the bot chose, and how it rated every option (changes nothing)
        return ch[2]
    # Sprint 10, rule bot_level (0 as released; 1 Medium; 2 Easy on the page): only the bot's own choices change. A weaker bot moves
    # its marker as the full bot does, looking ahead (N16), and in its other choices now and then takes a lesser one in place of its best: never "do nothing" in
    # place of something, and never a choice it rates at 0 or less (with nothing else to take, it takes its best). Its dice are its own, so the game's other dice are not used.
    # Medium: half its choices are its best, the other half one of its next two. Easy: every choice is one of its next three, when it has them.
    BEGINNER_MOVES_AS_THE_FULL_BOT = ("maneuver",)   # the marker move: when the fight starts is not left to a lesser choice
    BEGINNER = {1: dict(chance=0.5, among=2), 2: dict(chance=1.0, among=3)}   # how often it takes a lesser choice, and from how many
    def bot_level(s, player): return 0 if s.is_human(player) else max(0, min(2, s.R.get("bot_level", 0)))
    def beginner_choice(s, player, options, best):
        habit = s.BEGINNER[s.bot_level(player)]
        if best[2] is None or s.beginner_dice().random() >= habit["chance"]: return best
        lesser = sorted((option for option in options if option is not best and option[2] is not None and option[0] > 0),
                        key=lambda option: -option[0])[:habit["among"]]
        return s.beginner_dice().choice(lesser) if lesser else best
    def beginner_dice(s):
        if getattr(s, "beginner_rng", None) is None: s.beginner_rng = random.Random("%r beginner" % (s.seed_given,))
        return s.beginner_rng
    # Sprint 10, rule bot_slip (0 as released; 0 to 100): a bot that makes mistakes. In that many choices in 100 it slips: in place of
    # the choice its strength would make, it takes any one of the choices open to it, each as likely as another, doing nothing included.
    # The marker move is never a slip (N16), a look-ahead's copy of the game never slips, and a person never slips. Its dice are its own.
    def choice_of_its_strength(s, player, kind, options, best):
        if s.slips(player, kind): return s.slip_dice().choice(options)   # a slip: any option at all
        if s.bot_level(player) and kind not in s.BEGINNER_MOVES_AS_THE_FULL_BOT: return s.beginner_choice(player, options, best)   # a weaker bot
        return best
    def bot_slip(s, player): return 0 if s.is_human(player) else max(0, min(100, s.R.get("bot_slip", 0)))
    def slips(s, player, kind):
        if s.bot_slip(player) <= 0 or kind in s.BEGINNER_MOVES_AS_THE_FULL_BOT or getattr(s, "_la", False): return False
        return s.slip_dice().random() * 100 < s.bot_slip(player)
    def slip_dice(s):
        if getattr(s, "slip_rng", None) is None: s.slip_rng = random.Random("%r slip" % (s.seed_given,))
        return s.slip_rng
    def pick_upto(s, p, kind, n, prompt, pool, label, none):
        """A person picks up to n of pool, one at a time, and may stop (Done). prompt takes the number chosen so far."""
        pick = []; pool = list(pool)
        while pool and len(pick) < n:
            ch = s.decide(p, kind, prompt % len(pick), [(1, label(x), x) for x in pool] + [(0, "Done" if pick else none, 0)])
            if not ch: break
            pick.append(ch); pool.remove(ch)
        return pick
    def hidden_label(s, q, x):
        row = [y for y in q.units if y.hidden and y.row == x.row]
        return "the Hidden card%s in the enemy %s" % ((" %d of %d" % (row.index(x) + 1, len(row))) if len(row) > 1 else "", "Frontline" if x.row == "F" else "Rear Area")
    def is_the_one_asked(s, owner, asked):   # "your" card: as released, the person's; with every_player_a_person, the asked player's
        if asked is not None and s.R.get("every_player_a_person", 0): return owner is asked
        return s.is_human(owner)
    def may_move(s, waiting, rounds):
        """A person's ADVANCE or DELAY of a Mission Track card: "never past space 3" (Rulebook 3.6.5, ADVANCE X / DELAY X; fault
        F37, drafts entry Q). An ADVANCE from space 1 to H-Hour only under rule inject_hhour."""
        if rounds > 0: return waiting["t"] < 3
        return waiting["t"] > 1 or bool(s.R.get("inject_hhour", 0))
    def track_label(s, q, t, d, asked=None):
        whose = "your" if s.is_the_one_asked(q, asked) else "the enemy's"
        if t["t"] + d == 0: return "Advance %s %s to H-Hour: it resolves now" % (whose, t["c"].name)   # rule inject_hhour 1
        return "%s %s %s (H-Hour in %d round%s, then %d)" % ("Delay" if d > 0 else "Advance", whose, t["c"].name, t["t"], "" if t["t"] == 1 else "s", t["t"] + d)
    def pay(s, p, n):
        k = s.R.get("pay_hub", 0)
        if k:   # Patch 15 (RD-158): the Hub pays k% of each cost (rounded down), the Staging Base the rest; a Base that can't cover its part leaves the rest to the other
            hub = n * k // 100; left = 0
            for kind, m in (("Staging Base", n - hub), ("Hub", hub)):
                for b in [b for b in p.bases if (b.kind == "Hub") == (kind == "Hub")]:
                    t = min(m, b.sup); b.sup -= t; m -= t
                left += m
            for b in sorted(p.bases, key=lambda b: -b.sup):
                t = min(left, b.sup); b.sup -= t; left -= t
            return
        for b in sorted(p.bases, key=lambda b: -b.sup):
            t = min(n, b.sup); b.sup -= t; n -= t
            if not n: break
    def add_supply(s, p, n):
        for b in sorted(p.bases, key=lambda b: b.kind != "Staging Base"):
            t = max(0, min(n, b.stock() - b.sup)); b.sup += t; n -= t
    def gain_isr(s, p, n): p.isr = max(0, min(s.R["isr_cap"], p.isr + n))
    def lose_hf(s, p, n, why="", told=None):   # told: the line said in place of the usual one (rule as_printed's wording)
        if n <= 0: return
        if s.cond(p, "E_DCO") and not why.endswith(" lost") and not why.endswith("devastated") and why not in ("lost the Frontline contest", "the enemy holds the centre", "reshuffle", ""): n -= 1
        if n <= 0: return
        k = "cards lost" if why.endswith(" lost") else ("Base devastated" if why.endswith("devastated") else (why if why in ("lost the Frontline contest", "the enemy holds the centre", "reshuffle") else "enemy Effects and abilities"))
        s.why[p.i][k] = s.why[p.i].get(k, 0) + n
        p.hf -= n
        if told: s.say(told)
        else: s.say(s.who(p), "loses %d Homefront%s (now %d)." % (n, " (" + why + ")" if why else "", p.hf))
        s.tick(p)
        if p.hf <= 0: s.end(s.opp(p), "Homefront collapse")
    def tick(s, p):
        if p.hf <= s.R["tick_hi"] and "hi" not in p.ticks:
            p.ticks.add("hi"); s.gain_isr(p, 2); s.add_supply(p, 2); s.say(s.who(p), "reaches Homefront %d or less: mobilization, +2 ISR and +2 Supply." % s.R["tick_hi"])
        if p.hf <= s.R["tick_lo"] and "lo" not in p.ticks:
            p.ticks.add("lo"); s.draw(p, 1, True); p.span_bonus = 1; s.say(s.who(p), "reaches Homefront %d or less: national emergency, draws 1 card and +1 Span of Control." % s.R["tick_lo"])
    def end(s, w, how, now=False):
        if not (now or s.R["instant_end"] or (s.phase == "Assessment" and not s.as_printed())):
            when = "the check for the end" if s.phase == "Assessment" else "Assessment"
            if w is not None and not any(q[0] is w and q[1] == how for q in s.endq): s.endq.append((w, how)); s.say(how.split(":")[0] + ": the game will be decided at %s." % when)
            return
        if s.winner is None: s.winner, s.how = (w.i if w else -1), how
        raise Over()
    def deck(s, p):  # ruling of 13 Nov: you draw from the Main Force only once your Initial Entry deck is empty (ie_first=0 restores the old rule: Main Force from round 3)
        if s.R.get("ie_first", 1): return p.ie if p.ie else p.mf
        return p.ie if (p.ie and s.round <= 2) or (p.ie and not p.mf and not p.discard) else p.mf
    def draw(s, p, n, force_mf=False):
        for _ in range(n):
            d = p.mf if force_mf and p.mf else s.deck(p)
            if not d:
                if d is p.ie or not p.discard:
                    if p.mf and d is p.ie: d = p.mf
                    else: return
                else:
                    p.mf = p.discard; p.discard = []; s.rs("deck", p.i).shuffle(p.mf); d = p.mf   # rng_split: the player's own shuffle dice
                    s.say(s.who(p), "reshuffles the discard pile into a new Main Force."); s.ev(p, "RESHUFFLE"); s.lose_hf(p, s.R["reshuffle_hf"], "reshuffle")
                    _w = max([t["c"].keys.get("E_WEARY", 0) for t in s.opp(p).track if t["kind"] == "cond"] + [0])
                    if _w: s.lose_hf(p, _w, "WAR WEARINESS")
            if not d: return
            p.hand.append(d.pop()); s.info += 1
    def span(s, p): return min(s.R["span_max"] + (1 if p.fl.get("sync") else 0), 1 + sum(u.k("COMMAND") for u in p.units) + p.span_bonus) if not p.fl.get("sync") else 4
    def frontline_count(s, unit):   # HOLD N counts as N (as released); with rule hold_adds 1, HOLD N adds N to the card's 1 (RD-286 (h))
        if s.R.get("hold_adds", 0): return 1 + unit.k("HOLD")
        return unit.k("HOLD") or 1
    def strength(s, p):
        v = (sum(s.frontline_count(u) for u in p.front() if not u.hidden and u.c.cap and not (u.pin and s.R["pin_str"]))
             + p.fl.get("str", 0) + (2 if s.battle_position_counts(p) else 0))
        if s.pos[p.i] == (1 if p.i == 0 else s.Z): v += s.R["home_bonus"] or sum(1 for b in p.bases if not b.dev)
        return v
    def track_threat(s, o):   # how much the enemy's Mission Track is worth disrupting (bot)
        return sum(1.6 if t["kind"] == "cond" else (1.2 if t["kind"] == "op" else 0.9) for t in o.track)
    def cancel_track(s, o, src):
        """DISRUPT: cancel 1 enemy Mission Track card (Conditions first, then Plans, then Operators); it goes to its owner's discard pile."""
        if not o.track: return
        t = max(o.track, key=lambda t: ({"cond": 3, "op": 2}.get(t["kind"], 1), -t["t"])); o.track.remove(t); o.discard.append(t["c"])
        s.say(src, "cancels", s.who(o) + "'s", t["c"].name, "on the Mission Track.")
    def obstacle(s, p): return (p.has("OBSTACLE") and any(u.k("OBSTACLE") and u.row == "F" for u in p.units)) or s.cond(p, "E_DEPTH")
    def cond(s, p, key): return any(t["kind"] == "cond" and key in t["c"].keys for t in p.track)
    def track_card_name(s, player, key): return next(entry["c"].name for entry in player.track if entry["kind"] == "cond" and key in entry["c"].keys)   # the Condition's printed name
    def tconc(s, a, d, u):
        if u.spot or d.fl.get("zero_conc") or s.exposed(u): return 0   # trial: ARMING STATION · EXPOSED, Concealment 0 while Exhausted
        c = u.c.conc + (2 if d.fl.get("cloak") else 0) + (1 if s.cond(d, "E_PSYOP") else 0) + max([x.k("DECEIVE") for x in d.units if not x.hidden] + [0])
        mesh = [x.k("MESHNET") for x in a.units if x.k("MESHNET") and not x.ex and not x.hidden]
        if mesh: c = min(c, min(mesh))  # MESHNET n: while the card is ready, enemy Concealment is at most n
        return c
    def tsurv(s, d, t, base=False):
        if base: return (t.t()["alone"] if t.t().get("alone") is not None and all(x.dev for x in d.bases if x is not t) else t.t()["surv"]) + (2 if d.ben == "BULWARK" else 0) + (1 if d.has("DOME") else 0) + (1 if s.cond(d, "E_DEPTH") else 0)
        return t.c.surv + (1 if t.row == "R" and d.has("DOME") else 0) + (1 if t.row == "F" and (s.cond(d, "E_DEPTH") or d.fl.get("wd")) else 0)
    def unit_value(s, u): return s.card_value_on_table(u.c)
    def card_value_on_table(s, card): return 1.5 + card.cost * 0.6 + card.hf * 1.5 + (0.5 if card.gi > 1 else 0) + s.R.get("convoy_value", 0) * card.keys.get("CONVOY", 0)
    # Sprint 3 trial (package 3a): the redesigned Sustainment cards' switches and helpers (sust_trial 0 = the game as it was)
    def tr(s, k): return s.R.get(k, SUST_TRIAL[k]) if s.R.get("sust_trial", 0) else 0
    def sust_bot(s, p, line, pool, x=None):   # the bot's answer to a printed "may" (None = it declines): bot_sust 0, the plain default (the first of pool); 1, the rules below
        if not pool or not s.R.get("bot_sust", 0): return pool[0] if pool else None
        if line == "JUMP POINT": ok = bool(s.targets(p, pool[0])) and p.sup() - 1 + s.coming_supply(p, 1) >= sum(u.c.ready for u in p.units if u.ex and not u.hidden)   # rule 3 (1.1): pay only with a target now, and if Supply after paying plus the coming restock and CONVOY covers the next readies
        elif line == "JURY RIG": ok = isinstance(x, Base) or x.c.gi >= 2 or x.c.cost >= 4   # rule 5: always on a Base; on a card only if Generation II or more, or Cost 4 or more
        elif line in ("NEW EQUIPMENT", "URGENT NEED"): pool = sorted(pool, key=lambda c: (s.up_price(p, c) > p.sup(), s.up_price(p, c), -c.cost)); ok = True   # rules 6, 7: the upgrade it can pay for soonest
        elif line == "WRECKER": ok = x.c.cost >= 2   # rule 9 (log only): not for a 1-Cost card
        elif line == "EVACUATE": ok = x.c.hf >= 2 or bool(x.c.keys.get("FLAGSHIP"))   # rule 10 (log only): a card worth 2 Homefront or more, or a flagship
        elif line == "WRECKER OR EVACUATE":   # rule 14 (1.2, sust_onereact): both offered for one destruction: EVACUATE where rule 10 takes it, else WRECKER where rule 9 takes it, else neither
            pool = [y for y in pool if y[0] == "EVACUATE" and (x.c.hf >= 2 or bool(x.c.keys.get("FLAGSHIP")))] + [y for y in pool if y[0] == "WRECKER" and x.c.cost >= 2]; ok = bool(pool)
            s.ev(p, "BOT:WRECKER OR EVACUATE:%s" % (("take " + pool[0][0]) if ok else "no")); return pool[0] if ok else None
        else: ok = True
        s.ev(p, "BOT:%s:%s" % (line, ("take " + pool[0].name) if ok and line in ("NEW EQUIPMENT", "URGENT NEED") else ("yes" if ok else "no"))); return pool[0] if ok else None
    def up_price(s, p, c):   # bot_sust: what upgrading into c costs now (the cheapest host, MAINTENANCE and FIELDING as in Command; 99 with no host)
        m = s.R.get("maint", 0) if any(x.k("MAINT") for x in p.units if not x.hidden) else 0; ds = [max(0, c.cost - u.c.cost - m) for u in s.up_hosts(p, c)]
        return min([max(min(d, 1), d - sum(x.k("FIELDING") for x in p.units)) if s.tr("sust_fielding") else d for d in ds] or [99])
    def coming_supply(s, p, spend=0):   # rule 3 (1.1): what CONVOY and the restock of p's own Bases will add at the coming Sustainment, after spending now, within the Base limits
        b = sorted(p.bases, key=lambda b: b.kind != "Staging Base"); v = [x.sup for x in b]; n = spend
        for i in sorted(range(len(b)), key=lambda i: -v[i]): t = min(n, v[i]); v[i] -= t; n -= t
        v0 = sum(v); c = sum(u.k("CONVOY") for u in p.units)
        for i in range(len(b)): t = max(0, min(c, b[i].stock() - v[i])); v[i] += t; c -= t
        return sum(min(b[i].stock(), v[i] + b[i].restock()) for i in range(len(b))) - v0
    def keep_price(s, p, c): return s.up_price(p, c) if s.R.get("bot_sust", 0) and s.up_hosts(p, c) else c.cost   # rule 8: at Command an upgrade card is weighed by its upgrade price while a host is in play
    def close_threat(s, p): return any(x.c.cap and not x.hidden and x.c.atk and x.c.range == "Close" and s.dist() - 2 <= s.R["close_reach"] + x.c.keys.get("REACH", 0) for x in s.opp(p).units)   # rule 1: a face-up enemy Close attacker that can be in reach this round (each marker may advance 1)
    def rearm_pick(s, p, u, pool=None):   # the cards REARM AND REFUEL readies for the bot: strongest first; bot_sust rule 2, those with a legal target now first
        pool = [x for x in p.units if x.ex and x is not u and not x.hidden and (x.c.atk or x.k("HIJACK_ATK"))] if pool is None else pool
        return sorted(pool, key=lambda x: ((not s.targets(p, x)) if s.R.get("bot_sust", 0) else 0, -(s.unit_value(x) + x.c.atk)))[:u.k("A_REARM")]
    def rearm_value(s, p, u):   # rule 2: 0.6, + 0.7 for each card it would ready that has a legal target now, - 0.8 if a ready enemy card could hit the station once it is exposed
        v = 0.6 + 0.7 * sum(1 for x in s.rearm_pick(p, u) if s.targets(p, x)); ex = u.ex; u.ex = True; o = s.opp(p)
        risk = bool(s.tr("sust_exposed")) and any(not y.ex and not y.hidden and y.c.cap and any(t is u for _, t in s.targets(o, y)) for y in o.units); u.ex = ex
        if v - (0.8 if risk else 0) <= 0.15 and not s.is_human(p): s.ev(p, "BOT:REARM AND REFUEL:held%s" % (" (exposed)" if risk else ""))   # below the bot's pass line: not used
        return v - (0.8 if risk else 0)
    def pm_target(s, p, pool, n):   # the bot's PREDICTIVE MAINTENANCE target: most damage, then worth; bot_sust rule 4: most damage the repair removes (a full repair first), then worth
        x = max(pool, key=lambda x: (min(x.dmg, n), s.unit_value(x), x.dmg) if s.R.get("bot_sust", 0) else (x.dmg, s.unit_value(x)))
        if s.R.get("bot_sust", 0): s.ev(p, "BOT:PREDICTIVE MAINTENANCE:%s" % ("same" if x is max(pool, key=lambda x: (x.dmg, s.unit_value(x))) else "changed"))
        return x
    def neweq_ok(s, p):   # rule 6: the bot uses NEW EQUIPMENT only while its Main Force still holds an upgrade for a revealed card of its in play (it knows its decklist)
        ok = not s.R.get("bot_sust", 0) or s.is_human(p) or any(s.upgrade_for(p, c) for c in dict.fromkeys(p.mf))
        if not ok: s.ev(p, "BOT:NEW EQUIPMENT:held")
        return ok
    def rebuild_ok(s, p, c, less=0): return c.gi == 1 or c.cost <= p.sup() - 2 - less   # rule 11 (log only): REBUILD a Generation I card, or one it can deploy again after paying 2 (less: Supply a face-down FORGEWORKS must first pay to turn up)
    def exposed(s, u): return bool(u.ex and u.k("EXPOSED") and s.tr("sust_exposed"))   # ARMING STATION · EXPOSED: a computed state, from Exhausted
    def sust_choice(s, p, line, prompt, opts, none="No", about=None):   # a printed "may": a person chooses (or declines); the bot takes sust_bot() (about: the card or Base it is for)
        if s.is_human(p): return s.decide(p, "reaction" if line in ("WRECKER", "EVACUATE", "JURY RIG", "WRECKER OR EVACUATE") else "target", prompt, [(1, lab, x) for lab, x in opts] + [(0, none, None)])
        return s.sust_bot(p, line, [x for lab, x in opts], about)   # 3b: passes what the choice is about
    # Sprint 4 (package 3), rule sust_onereact: WRECKER, EVACUATE and JURY RIG work as every other Reaction does (the action being resolved is s.act)
    def one_act(s, by=None, hh=False):   # an action starts (by: who acts; hh: H-Hour, where no one may react); only while sust_onereact is on
        if s.tr("sust_onereact") or s.as_printed(): s.act = dict(by=by, hh=hh, used={}, jam=0, rx=0)
    # Sprint 6 (package 4), rule as_printed (0, the default, plays as released): the printed rules where faults F1 to F5 were
    def as_printed(s): return bool(s.R.get("as_printed", 0))
    def may_react(s, defender):   # 3.2 and 6.3 step 2, as printed: one Reaction to each enemy action, paying JAM's ISR; none at H-Hour
        action = getattr(s, "act", None)
        if not s.as_printed() or action is None: return True
        if action["by"] == defender.i: return False   # the lead (drafts entry F): no stack; the acting player never reacts in its own action
        return not action["hh"] and defender.i not in action["used"] and defender.isr >= action["jam"]
    def jam_to_react(s, defender):   # 6.3 step 2: JAM on a supporter makes the defender pay ISR to react (as_printed: every Reaction)
        action = getattr(s, "act", None)
        return action["jam"] if s.as_printed() and action is not None and action["by"] != defender.i else 0
    def pay_jam(s, defender): s.note_jam_paid(defender, s.jam_to_react(defender)); defender.isr -= s.jam_to_react(defender)
    def note_jam_paid(s, defender, jam):   # a note for the checks (changes nothing): the defender paid JAM's ISR for a Reaction
        if jam and s.as_printed(): s.ev(defender, "JAM PAID %d" % jam)
    def jam_words(s, defender):   # the prompt's words for JAM's ISR, as COVER's menu has them
        jam = s.jam_to_react(defender)
        return " (reacting costs %d ISR: jammed)" % jam if jam else ""
    def the_one_reaction(s, defender):   # as_printed: saving a destroyed card (CASEVAC, BATTLE DAMAGE REPAIR) is the one Reaction
        if s.as_printed(): s.pay_jam(defender); s.one_use(defender, "react")
    def later_reaction_value(s, defender, ctx):   # as_printed, the bot only: declining a Reaction now is worth the best one still to come
        if not s.as_printed() or s.is_human(defender) or ctx["kind"] != "attack": return 0.0
        attacker, target, jam = ctx.get("unit"), ctx.get("target"), ctx.get("jam", 0)
        fires_back = isinstance(target, Unit) and target.row == "F" and any("E_FPF" in card.keys and defender.sup() >= card.cost
                                                                            and defender.isr >= card.isr + jam and s.req_ok(defender, card) for card in defender.hand)
        counterfire = attacker is not None and attacker.c.cls == "FIRES" and defender.isr >= jam and any(unit.k("R_COUNTERFIRE") and not unit.ex for unit in defender.units)
        return max(1.6 if fires_back else 0.0, 1.5 if counterfire else 0.0)
    def one_end(s):
        if getattr(s, "act", None) is not None: s.act = None
    def one_use(s, d, kind="sust"):   # d has used its one Reaction to this action ("react": the released kinds; "sust": WRECKER, EVACUATE or JURY RIG)
        a = getattr(s, "act", None)
        if a is not None: a["used"].setdefault(d.i, kind)
    def one_rx(s, n):   # inside a Reaction's own resolution (its damage is a Reaction's kill)
        a = getattr(s, "act", None)
        if a is not None: a["rx"] += n
    def one_jam(s): return (getattr(s, "act", None) or {}).get("jam", 0)   # JAM's ISR on reacting to this action
    def one_sust_used(s, d): return bool(getattr(s, "act", None)) and s.act["used"].get(d.i) == "sust"
    def one_block(s, d):   # why d may not answer a destruction now with WRECKER, EVACUATE or JURY RIG (None: it may)
        a = getattr(s, "act", None)
        if a is None: return "outside an action"
        if a["hh"]: return "H-Hour"
        if a["rx"]: return "a Reaction's kill"
        if a["by"] == d.i: return "own action"
        if d.i in a["used"]: return "already reacted"
        return None
    def hold_for(s, d, t, jam):   # bot_sust rule 15: would the bot answer t's destruction with JURY RIG (rule 5), WRECKER (rule 9) or EVACUATE (rule 10)?
        b = isinstance(t, Base)
        jr = s.tr("sust_jr_base" if b else "sust_jr") and any("E_REPAIR" in c.keys and d.sup() >= c.cost and d.isr >= c.isr + jam and (b or t.c.gi >= 2 or t.c.cost >= 4) for c in d.hand)
        if b or jr: return bool(jr)
        rdy = lambda key: any(x.k(key) and not x.ex and x is not t for x in d.units)
        return d.sup() >= 1 and d.isr >= jam and ((s.tr("sust_wrecker") and t.c.cost >= 2 and rdy("R_WRECKER")) or (s.tr("sust_evac") and (t.c.hf >= 2 or bool(t.c.keys.get("FLAGSHIP"))) and rdy("R_EVAC")))
    def stops_kill(s, pl, ctx):   # rule 15: a Reaction that keeps the target from being destroyed by this attack (cancels it, or covers it enough)
        if pl is None or pl[0] in ("cancel", "glide"): return True
        if pl[0] == "cover": return ctx["hits"] - pl[2] < ctx["need"]
        c = pl[1]; u = ctx.get("unit")
        return bool("E_HARDKILL" in c.keys or "E_JAMSWEEP" in c.keys or ("E_WITHDRAW" in c.keys and u is not None and u.c.range == "Close"))
    def sust_destroy1(s, d, u, why):   # sust_onereact: one of WRECKER or EVACUATE, as the defender's one Reaction to the enemy action that destroyed the card; JAM's ISR applies
        evs = [x for x in d.units if x.k("R_EVAC") and not x.ex] if s.tr("sust_evac") and d.sup() >= 1 else []
        wrs = [x for x in d.units if x.k("R_WRECKER") and not x.ex] if s.tr("sust_wrecker") and d.sup() >= 1 else []
        line = "WRECKER OR EVACUATE" if evs and wrs else ("EVACUATE" if evs else "WRECKER"); jam = s.one_jam()
        no = (s.one_block(d) or ("ISR for JAM" if d.isr < jam else None)) if evs or wrs else None
        if no: s.ev(d, "UNANSWERED:%s:%s" % (no, line)); evs = wrs = []   # a destruction the line could not answer, by reason (the games count them)
        opts = [("Yes, evacuate with %s (1 Supply): you lose no Homefront for it" % x.c.name, ("EVACUATE", x)) for x in evs] + [("Yes, recover it to hand with %s (1 Supply)" % x.c.name, ("WRECKER", x)) for x in wrs]
        pk = s.sust_choice(d, line, "%s is destroyed. Your one Reaction to this action:%s%s%s?" % (u.c.name, " EVACUATE (pay 1 Supply; you lose no Homefront for it)" if evs else "", " or" if evs and wrs else "",
                           " WRECKER (pay 1 Supply: put it from your Ash Heap into your hand)" if wrs else "") + (" Reacting costs %d ISR (jammed)." % jam if jam else ""), opts, about=u) if opts else None
        evac = bool(pk) and pk[0] == "EVACUATE"
        if pk: s.one_use(d); d.isr -= jam; s.stats["reactions"] += 1
        if evac: pk[1].ex = True; s.pay(d, 1); s.ev(d, "EVACUATE")
        d.ash.append(u.c); s.stats["kills"] += 1; s.say(s.who(d) + "'s", u.c.name, "is", why + "." + (" %s evacuates it: no Homefront is lost." % pk[1].c.name if evac else ""))
        if not evac: s.lose_hf(d, u.c.hf, u.c.name + " lost")
        if pk and pk[0] == "WRECKER":
            pk[1].ex = True; s.pay(d, 1); d.ash.remove(u.c); d.hand.append(u.c); s.ev(d, "WRECKER"); s.say(pk[1].c.name, "recovers", u.c.name, "from the Ash Heap into", s.who(d) + "'s hand.")
    def sust_destroy(s, d, u, why):   # WRECKER and EVACUATE both answer one destruction, in either order: the card comes back to hand and no Homefront is lost
        if s.tr("sust_onereact"): return s.sust_destroy1(d, u, why)   # Sprint 4: one of them, as the one Reaction
        evs = [x for x in d.units if x.k("R_EVAC") and not x.ex] if s.tr("sust_evac") and d.sup() >= 1 else []   # DUSTOFF · EVACUATE (fix round: every ready card with the line is offered)
        ev = s.sust_choice(d, "EVACUATE", "%s is destroyed. Use EVACUATE (pay 1 Supply; you lose no Homefront for it)?" % u.c.name, [("Yes, evacuate with %s (1 Supply)" % x.c.name, x) for x in evs], about=u) if evs else None; evac = bool(ev)   # one choice for each, plus No
        if evac: ev.ex = True; s.pay(d, 1); s.ev(d, "EVACUATE")
        d.ash.append(u.c); s.stats["kills"] += 1; s.say(s.who(d) + "'s", u.c.name, "is", why + "." + (" %s evacuates it: no Homefront is lost." % ev.c.name if evac else ""))
        if not evac: s.lose_hf(d, u.c.hf, u.c.name + " lost")
        wrs = [x for x in d.units if x.k("R_WRECKER") and not x.ex] if s.tr("sust_wrecker") and u.c in d.ash and d.sup() >= 1 else []   # WRENCH, LATHE · WRECKER (fix round: every ready card with the line is offered)
        wr = s.sust_choice(d, "WRECKER", "%s is destroyed. Use WRECKER (pay 1 Supply: put it from your Ash Heap into your hand)?" % u.c.name, [("Yes, recover it to hand with %s (1 Supply)" % x.c.name, x) for x in wrs], about=u) if wrs else None   # one choice for each, plus No
        if wr:
            wr.ex = True; s.pay(d, 1); d.ash.remove(u.c); d.hand.append(u.c); s.ev(d, "WRECKER"); s.say(wr.c.name, "recovers", u.c.name, "from the Ash Heap into", s.who(d) + "'s hand.")
    def jury_rig(s, d, x, n):   # JURY RIG: when one of your cards or Bases would be destroyed or devastated: prevent all damage from that hit, then RECOVER 1 damage on it
        r = next((c for c in d.hand if "E_REPAIR" in c.keys and d.sup() >= c.cost and d.isr >= c.isr), None)
        if r is None: return False
        jam = s.one_jam() if s.tr("sust_onereact") else 0; no = (s.one_block(d) or ("ISR for JAM" if d.isr < r.isr + jam else None)) if s.tr("sust_onereact") else None   # Sprint 4: JURY RIG is the one Reaction too
        if no: s.ev(d, "UNANSWERED:%s:JURY RIG" % no); return False
        nm = ("the Base " + x.name) if isinstance(x, Base) else x.c.name
        if not s.sust_choice(d, "JURY RIG", "%s would be %s. Play %s (%s): prevent all damage from that hit, then RECOVER 1 damage on it?%s" % (nm, "devastated" if isinstance(x, Base) else "destroyed", r.name, r.cost_text(), " Reacting costs %d ISR (jammed)." % jam if jam else ""), [("Yes, play %s" % r.name, r)], about=x): return False   # 3b: about= tells the bot's rule which card or Base
        if s.tr("sust_onereact"): s.one_use(d); d.isr -= jam; s.stats["reactions"] += 1   # Sprint 4: the one Reaction, with JAM's ISR
        s.pay(d, r.cost); d.isr -= r.isr; d.hand.remove(r); d.discard.append(r); x.dmg = max(0, x.dmg - 1); s.ev(d, "JURY RIG"); s.stats["effects"] += 1
        s.say(s.who(d), "plays", r.name + ":", nm, "takes no damage from the hit and recovers 1 (damage %d)." % x.dmg); return True
    def fs_left(s, p, r0):   # RED BALL · FORWARD SUPPORT n (n+1 in your Frontline): face up and Ready at the start of Sustainment; different cards add their n
        return sum(u.k("ROM") + (1 if u.row == "F" else 0) for u in p.units if u.k("ROM") and u.uid in r0)
    def upgrade_for(s, p, c): return bool(c.cap and s.up_hosts(p, c))   # a card that can upgrade a revealed card of yours in play
    def rail_transfer(s, p):   # RAILHEAD · RAIL TRANSFER n: while your Staging Base has no damage, it restocks n more (does not stack; up to its Stockpile)
        n = max([u.k("RAIL") for u in p.units] + [0]); b = next((x for x in p.bases if x.kind == "Staging Base" and not x.dmg and not x.dev), None)
        if n and b: t = min(n, max(0, b.stock() - b.sup)); b.sup += t; s.say(s.who(p) + "'s", "RAIL TRANSFER: %s restocks %d more." % (b.name, t)); s.ev(p, "RAIL TRANSFER %d" % t)
    def sust_lines(s, p):   # the trial cards' SUSTAINMENT lines, at the engine's place for them (beside ADVANTAGE, before readying)
        n = s.tr("sust_repair")
        for u in ([u for u in p.units if u.k("PREDICT_FIX")] if n else []):   # LATHE, FORGEWORKS · PREDICTIVE MAINTENANCE: RECOVER n damage on 1 of your other cards
            pool = [x for x in p.units if x is not u and x.dmg and not x.hidden]
            if not pool: continue
            if s.is_human(p) and len(pool) > 1: x = s.decide(p, "target", "%s · PREDICTIVE MAINTENANCE: RECOVER %d damage on which of your other cards?" % (u.c.name, n), [(x.dmg, "%s (damage %d of %d)" % (x.c.name, x.dmg, x.c.dur), x) for x in pool])
            else: x = s.pm_target(p, pool, n)   # the bot's target: pm_target() (plain default, or bot_sust rule 4)
            r = min(n, x.dmg); x.dmg -= r; s.ev(p, "PREDICTIVE MAINTENANCE %d" % r); s.say(s.who(p) + "'s", u.c.name, "· PREDICTIVE MAINTENANCE:", x.c.name, "recovers %d damage." % r)
        for u in ([u for u in p.units if u.k("AIRLIFT")] if s.tr("sust_airlift") else []):   # VITTLES · AIRLIFT n: n Supply onto your Bases, or 3 if one of your Bases is damaged or devastated
            m = 3 if any(b.dmg or b.dev for b in p.bases) else u.k("AIRLIFT"); s.add_supply(p, m); s.ev(p, "AIRLIFT %d" % m); s.say(s.who(p) + "'s", u.c.name, "· AIRLIFT: puts %d Supply onto the Bases." % m)
    # Trial table limit and withdraw (draft entry AW, 19 Nov 2026; switches table_cap, withdraw, withdraw_refund; all 0 = the game as it was)
    def table_room(s, p):   # how many more cards p may put on the table (99 while the limit is off)
        n = s.R.get("table_cap", 0); return 99 if not n else n - len(p.units)
    def refund(s, u):   # a share of the Supply actually paid for this card on the table (rules audit B1): nothing for a card deployed face down
        sp = getattr(u, "spent", 0); return {1: min(1, sp), 2: sp // 2, 3: max(0, sp - u.dmg)}.get(s.R.get("withdraw_refund", 0), 0)
    def relief(s, u):   # withdraw_refund 4, relief in place: half of what was paid, less 1 per damage point (nothing for a face-down card)
        return 0 if s.R.get("withdraw_refund", 0) != 4 or u.hidden else max(0, getattr(u, "spent", 0) // 2 - u.dmg)
    def wd_blocked(s, p, c):   # a card withdrawn this round can't come back onto the table this round (copies by name)
        w = getattr(p, "wd_round", None)
        return bool(w) and sum(1 for x in p.hand if x.name == c.name) <= w.count(c.name)
    def wd_discard(s, u):   # where a withdrawn card goes: withdraw 2 the discard pile; 3 the discard pile if face up, hand if face down (a decoy kept for its effect); 1 hand
        w = s.R.get("withdraw", 0); return w == 2 or (w == 3 and not u.hidden)
    def withdraw(s, p, u):
        """u leaves the table to its owner's hand (withdraw 1; withdraw 3 for a face-down card) or discard pile (withdraw 2; 3 for a face-up card). Not destruction: no Homefront loss, no
        on-destroy effects; its damage is gone. To hand, a face-down card is not named; the discard pile is open, so there it is."""
        p.units.remove(u); disc = s.wd_discard(u); (p.discard if disc else p.hand).append(u.c)
        rf = s.refund(u); rl = s.relief(u)
        if rf: s.add_supply(p, rf)
        if rl: p.relief = max(getattr(p, "relief", 0), rl)   # two withdrawals before a deploy: the larger discount applies
        if getattr(p, "wd_round", None) is not None: p.wd_round.append(u.c.name)
        s.stats["withdrawn"] = s.stats.get("withdrawn", 0) + 1; s.ev(p, "WITHDRAW")
        what = ("a face-down card (%s)" % u.c.name if disc else "a face-down card") if u.hidden else u.c.name
        s.say(s.who(p), "withdraws", what, "to the discard pile" if disc else "to hand", "(1 Lift%s%s; no Homefront loss)." % ((", %d Supply back" % rf) if rf and (disc or not u.hidden) else (", Supply back" if rf else ""), ("; relief in place: the next card deployed this Command costs %d less" % rl) if rl else ""))
    def withdraw_options(s, p):   # Command step 3 (withdraw 1 or 2): Ready cards, not a Frontline card in Contact, not a PINNED card; 1 Lift each
        us = [u for u in p.units if not u.ex and not u.pin and not (u.row == "F" and (s.contact() or (s.R.get("withdraw_fix", 0) and s.fixed(p))))]   # withdraw_fix 1: an enemy FIX in force holds the Frontline too
        lab = lambda u: "Withdraw %s to %s (1 Lift%s%s)" % (("your face-down " + u.c.name) if u.hidden else u.c.name, "the discard pile" if s.wd_discard(u) else "your hand", (", %d Supply back" % s.refund(u)) if s.refund(u) else "", (", next deploy %d less" % s.relief(u)) if s.relief(u) else "")
        if s.is_human(p): return [(0, lab(u), ("wd", u)) for u in us]
        us = [u for u in us if not (u.row == "F" and len(p.front()) == 1)]   # the bot never withdraws its last Frontline card
        sav = [u for u in us if u.dmg and u.dmg >= u.c.dur - 1 and u.c.hf >= 2]   # (b) save a card one hit from destruction
        if sav: u = max(sav, key=lambda u: s.unit_value(u)); return [(4.0, lab(u), ("wd", u))]
        if us and s.table_room(p) <= 0 and p.lift >= 2:   # (a) make room for a better card it can afford
            u = min(us, key=lambda u: (u.row == "F", s.card_worth(u.c))); best = max([s.card_worth(c) for c in p.hand if c.cap and not c.keys.get("UPGRADE_ONLY") and p.sup() >= c.cost and c.name != u.c.name] + [-1])
            if best > s.card_worth(u.c): return [(3.5, lab(u), ("wd", u))]
        return []
    # ------------------------------------------------------------ damage and loss
    def destroy(s, d, u, why="destroyed"):
        if u not in d.units: return
        d.units.remove(u)
        if u.hidden or not u.c.cap: d.discard.append(u.c); return
        cv = next((x for x in d.units if x.k("R_CASEVAC") and not x.ex), None)
        if cv and d.sup() >= 1 and s.may_react(d) and s.decide(d, "reaction", "%s is destroyed. Use %s (pay 1 Supply, return it to your hand, no Homefront loss)?" % (u.c.name, cv.c.name) + s.jam_words(d), [(1, "Yes, evacuate it", 1), (0, "No", 0)]):
            cv.ex = True; s.pay(d, 1); d.hand.append(u.c); s.the_one_reaction(d); s.say(s.who(d) + "'s", u.c.name, "is destroyed but evacuated to hand by", cv.c.name + "."); return
        if s.tr("sust_evac") or s.tr("sust_wrecker"): return s.sust_destroy(d, u, why)   # trial: WRECKER (WRENCH, LATHE) and EVACUATE (DUSTOFF) answer one destruction together
        d.ash.append(u.c); s.stats["kills"] += 1; s.say(s.who(d) + "'s", u.c.name, "is", why + "."); s.lose_hf(d, u.c.hf, u.c.name + " lost")
    def hit_unit(s, d, u, n, src="", note=None):   # note: the attack's damage line, said after JURY RIG is decided (trial)
        if n <= 0 or u not in d.units: return False
        if u.hidden: s.reveal(d, u, forced=True)
        if u not in d.units: return False
        if u.dmg + n >= u.c.dur and s.tr("sust_jr") and s.jury_rig(d, u, n): return False   # trial JURY RIG on a card: the hit does no damage, then RECOVER 1
        if note: s.say(note)   # trial: no JURY RIG, so the damage stands
        u.dmg += n
        if u.dmg >= u.c.dur:
            r = next((c for c in d.hand if "E_REPAIR" in c.keys and d.sup() >= c.cost), None)
            if r and not s.R.get("sust_trial", 0) and s.may_react(d) and s.decide(d, "reaction", "%s would be destroyed. Play FIELD REPAIR (%s)?" % (u.c.name, r.cost_text()) + s.jam_words(d), [(2, "Yes, play FIELD REPAIR", 1), (0, "No", 0)]):
                s.pay(d, r.cost); d.hand.remove(r); d.discard.append(r); u.dmg = max(0, u.dmg - n - 2); s.the_one_reaction(d); u.ex = False; s.add_supply(d, 2); s.say(s.who(d), "plays FIELD REPAIR:", u.c.name, "survives."); return False
            s.destroy(d, u); return True
        return False
    def hit_base(s, d, b, n):
        if n <= 0 or b.dev: return
        if b.dmg + n >= b.t()["dur"] and s.tr("sust_jr_base") and s.jury_rig(d, b, n): return   # trial JURY RIG on a Base (a new hook): not devastated, the hit does no damage, then RECOVER 1
        b.dmg += n; s.say(s.who(d) + "'s", b.name, "takes %d damage (%d of %d)." % (n, min(b.dmg, b.t()["dur"]), b.t()["dur"]))
        if b.dmg >= b.t()["dur"]:
            s.stats["base_dev"] = s.stats.get("base_dev", 0) + 1
            b.dev = True; o = next((x for x in d.bases if x is not b), None); extra = max(0, b.sup - b.stock()); b.sup = min(b.sup, b.stock())
            if o: o.sup = min(o.stock(), o.sup + extra)
            s.say(s.who(d) + "'s", b.name, "is devastated and falls back to degraded operations."); s.gain_isr(d, 3)
            x = next((u for u in d.units if u.ex and not u.hidden), None)
            if x: x.ex = False
            s.say(s.who(d), "gets an emergency surge: +3 ISR%s." % (" and readies " + x.c.name if x else ""))
            s.lose_hf(d, s.R["base_hf"], b.name + " devastated")
            if all(x.dev for x in d.bases): s.end(s.opp(d), "Devastation: both Bases destroyed")
    def raid(s, p, n, src):
        """Damage to an enemy Base that ignores Survivability (SABOTAGE, CYBER, EXPLOIT): the Staging Base first, then the Hub."""
        o = s.opp(p); bs = [b for b in o.bases if not b.dev]
        if s.cond(o, "E_DCO"):
            n -= 2; s.say("%s: the damage is reduced by 2." % s.track_card_name(o, "E_DCO"))
            if s.R.get("dco_isr", 0) and p.isr: s.gain_isr(p, -s.R["dco_isr"]); s.say(s.track_card_name(o, "E_DCO"), "traces the attack:", s.who(p), "loses %d ISR." % s.R["dco_isr"])
        if not bs or n <= 0: return
        b = next((x for x in bs if x.kind == "Staging Base"), bs[0])
        if b.kind == "Hub" and s.R.get("raid_hub", 9) < n:  # sabotage and cyber bite less on the Hub (raid_hub = most damage; 0 = costs 1 Homefront instead)
            n = s.R["raid_hub"]
            if n <= 0: s.lose_hf(o, 1, src); return
            if s.R.get("raid_hub_hf"): s.lose_hf(o, s.R["raid_hub_hf"], src)
        s.say("%s: %s's %s is hit." % (src, s.who(o), b.name)); s.stats["raids"] = s.stats.get("raids", 0) + 1; s.hit_base(o, b, n)
    def reveal(s, p, u, forced=False):
        u.hidden = False; s.info += 1
        if not u.c.cap:
            p.units.remove(u); p.discard.append(u.c); s.say(s.who(p) + "'s", "Hidden card was a decoy (%s). It is discarded." % u.c.name); return False
        u.ex = forced; s.say(s.who(p) + "'s", "Hidden card is revealed:", u.c.name + "."); return True
    # ------------------------------------------------------------ attacks
    def reach(s, c, extra=0):
        return {"Close": s.dist() <= s.R["close_reach"] + c.keys.get("REACH", 0), "Tactical": s.dist() <= s.R["tac_reach"], "Theater": True}.get(c.range, False)
    def targets(s, p, u):
        """Legal targets for unit u: list of (kind, obj) where kind is 'u' or 'b'."""
        o = s.opp(p); c = u.c; out = []
        if not (c.atk or s.hijack_atk(p, u)) or not s.reach(c): return out
        screen = bool(o.front()); deep = (u.k("DEEP") and not s.contact()) or (u.k("FLANK") and s.contact()) or not screen
        for t in o.units:
            if not t.hidden and t.c.cap and c.targets != "ANY" and (t.c.air != (c.targets == "AIR")): continue
            if t.row == "F" or deep or t.spot or (s.exposed(t) and not s.contact()): out.append(("u", t))   # trial EXPOSED: attacks on it gain DEEP FIRES (out of Contact only)
        if s.R.get("draw_fire", 0): out = s.bound_by_draw_fire(o, out, p, u)
        if c.targets != "AIR" and deep:
            for b in o.bases:
                if b.dev: continue
                if b.kind == "Staging Base" and (c.range != "Close" or s.contact()): out.append(("b", b))
                if b.kind == "Hub" and (c.range == "Theater" or (u.k("FLANK") and s.contact())): out.append(("b", b))
        return out
    def hijack_pool(s, p): return [x for x in s.opp(p).units if not x.hidden and x.c.cap and (x.c.tags & {"DRONE", "ROBOT"}) and x.c.atk]   # exhausted ones count (RD-153 (3))
    def acls(s, p, u):   # the Class of the attacking unit: for HIJACK, the hijacked enemy unit's Class (its supporters join it)
        if u.k("HIJACK_ATK") and s.hijack_pool(p):
            if getattr(u, "_hjc", None): return u._hjc
            return max(s.hijack_pool(p), key=lambda x: x.c.atk).c.cls
        return u.c.cls
    def hijack_atk(s, p, u):
        if not u.k("HIJACK_ATK"): return 0
        if getattr(u, "_hja", None) is not None: return u._hja
        return max([x.c.atk for x in s.hijack_pool(p)] + [0])
    SUPPORT_KEYS = ("FS", "CUE", "JAM", "SUSTAIN", "SUSTAINR", "MEDEVAC")
    def has_support_line(s, unit): return any(unit.k(key) for key in s.SUPPORT_KEYS)
    def sitrep_pool(s, player, acting):
        """The cards SITREP may ready: your other Exhausted face-up cards; with rule sitrep_support 1, only those with a SUPPORT line
        ("Ready 1 of your other cards that has a SUPPORT line"; fault F19, RD-203 item 7)."""
        pool = [unit for unit in player.units if unit.ex and unit is not acting and not unit.hidden]
        if s.R.get("sitrep_support", 0): pool = [unit for unit in pool if s.has_support_line(unit)]
        return pool
    def sitrep_words(s):   # what SITREP's option says it may ready (rule sitrep_support 1: as the card prints it)
        return "ready 1 of your other cards that has a SUPPORT line" if s.R.get("sitrep_support", 0) else "ready 1 other card"
    def sitrep_worth_it(s, player, acting):   # the bot: is there a card for SITREP to ready? (as released: any Exhausted card of yours)
        if s.R.get("sitrep_support", 0): return bool(s.sitrep_pool(player, acting))
        return any(unit.ex for unit in player.units)
    def support_sets(s, p, u):
        """Every legal set of supporters for an attack by u (digital game, for a person): ready, face-up Capabilities with a SUPPORT
        ability, each of a different Class from the attacker and each other, at most Span of Control of them. Includes the empty set."""
        import itertools
        cand = [x for x in p.units if x is not u and not x.ex and not x.hidden and x.c.cap and any(x.k(k) for k in s.SUPPORT_KEYS) and x.c.cls != s.acls(p, u)]
        out = [()]
        for n in range(1, min(s.span(p), len(cand)) + 1):
            for combo in itertools.combinations(cand, n):
                if len({x.c.cls for x in combo}) == n: out.append(combo)
        return out[:40]
    def supporters(s, p, u, isr_cost, hits_needed):
        """The bot's (and the helper's) choice of supporters for an attack: returns list of units."""
        used = {s.acls(p, u)}; out = []; left = s.span(p); fs = 0
        cand = [x for x in p.units if x is not u and not x.ex and not x.hidden and x.c.cap and x.c.cls not in used]
        def take(x): out.append(x); used.add(x.c.cls)
        o = s.opp(p); guard = any(x.c.cap and not x.ex and not x.hidden and any(k.startswith("R_") and not (s.R.get("bot_sust", 0) and k in ("R_EVAC", "R_WRECKER")) for k in x.c.keys) for x in o.units)   # bot_sust rule 12: the "destroyed" reactions are not guards worth JAMming
        sets = (("FS", lambda x: hits_needed > 0), ("CUE", lambda x: isr_cost > 0), ("SUSTAINR", lambda x: True), ("MEDEVAC", lambda x: u.dmg > 0))
        if s.R.get("support_fix", 1): sets += (("JAM", lambda x: guard), ("SUSTAIN", lambda x: True))   # balance fix 14 Nov: JAM and SUSTAIN supporters act for bots too
        for key, ok in sets:
            for x in sorted(cand, key=lambda x: -x.k(key)):
                if len(out) >= left or x.c.cls in used or not x.k(key) or not ok(x): continue
                if key == "FS":
                    if fs >= hits_needed: continue
                    fs += x.k("FS")
                take(x)
                if key != "FS": break
        return out
    def atk_value(s, p, u, kind, t):
        c = u.c; o = s.opp(p); a = c.atk + p.fl.get("atk", 0) + (1 if p.ben == "SPEARHEAD" and s.contact() and (c.tags & {"ARMOR", "ROBOT"}) else 0) + max(s.R["ambush"] if u.fresh else 0, 1 if getattr(u, "boost", False) else 0)   # trial REARM AND REFUEL, JUMP POINT: a fixed +1 (u.boost), not the ambush rule; the two do not stack
        if u.k("HIJACK_ATK"): a += s.hijack_atk(p, u)   # PUPPETEER: attacks with the ATK of the enemy DRONE or ROBOT it hijacks
        if u.row == "F": a += p.fl.get("fatk", 0)
        if p.fl.get("shock") and c.cls == "M2": a += p.fl["shock"]
        if u.k("SWARM"): a += sum(1 for x in p.units if x is not u and not x.hidden and (x.c.tags & {"ROBOT", "DRONE"}))
        if kind == "u" and not t.hidden: a += sum(n for tag, n in c.kill.items() if tag in t.c.tags)
        if kind == "b": a += u.k("SIEGE")
        return a
    def attack_options(s, p):
        o = s.opp(p); opts = []
        for u in p.units:
            if u.ex or not u.c.cap or not (u.c.atk or s.hijack_atk(p, u)): continue
            if s.grounded(u): continue   # Sprint 10, card key E_DUSTWALL: "AIR cards cannot attack"
            rev = u.hidden
            if rev and (p.sup() < u.c.cost or s.phase != "Operations"): continue
            c = u.c
            if rev: u.hidden = False; u.fresh = True  # work the option out as if it were already face up
            tg = s.targets(p, u)
            if rev: u.hidden = True; u.fresh = False
            for kind, t in tg:
                if rev: u.hidden = False; u.fresh = True
                a = s.atk_value(p, u, kind, t); prec = u.k("PREC")
                if kind == "b":
                    isr = t.t()["conc"]; sv = max(0, s.tsurv(o, t, True) - prec); need = t.t()["dur"] - t.dmg; name = "the Base " + t.name
                elif t.hidden: isr = s.R["hidden_isr"]; sv = 0; need = 3; name = "a Hidden card in the %s" % ("Frontline" if t.row == "F" else "Rear Area")
                else: isr = s.tconc(p, o, t); sv = max(0, s.tsurv(o, t) - prec); need = t.c.dur - t.dmg; name = t.c.name + (" (Rear Area)" if t.row == "R" else "")
                if c.range != "Close": isr += s.R["ranged_isr"]  # a long shot needs targeting data
                if c.cls == "FIRES": isr = max(0, isr - max([x.k("SHOOTER") for x in p.units if not x.hidden] + [0]))   # KILL WEB: SENSOR-TO-SHOOTER
                if kind == "u" and s.free_to_attack(o, t): isr = 0   # rule draw_fire 1: "Attacking it costs no ISR."
                sup = s.supporters(p, u, isr, need + sv - a); fs = sum(x.k("FS") for x in sup); cue = sum(x.k("CUE") for x in sup)
                kc = p.ben == "KILL CHAIN" and not p.fl.get("kc") and c.cls == "FIRES" and any(x.c.cls == "INTEL" for x in sup)
                cost = 0 if kc else max(0, isr - cue)
                if cost > p.isr:
                    if rev: u.hidden = True; u.fresh = False
                    continue
                hits = max(0, a + fs - max(0, sv - (1 if kc else 0)))
                if kind == "b": last = all(x.dev for x in o.bases if x is not t); v = hits * (1.6 if last else 0.9) + ((60 if last else 7) if hits >= need else 0)
                elif t.hidden: v = 0.6 + (0.5 if t.row == "F" else 0)
                else: v = hits * 0.7 + ((1.5 + s.unit_value(t)) if hits >= need else 0) + (0.6 if u.k("SUPPRESS") and not t.ex else 0)
                v -= 0.3 * cost + 0.35 * len(sup) + (0.4 if c.ready > 1 else 0)
                if rev: u.hidden = True; u.fresh = False
                lab = "%sttack %s with %s (ATK %d%s, costs %d ISR%s)" % ("Reveal %s for %d Supply and a" % (c.name, c.cost) if rev else "A", name, c.name, a + fs, " with support from " + " and ".join(x.c.name for x in sup) if sup else "", cost, ", should do %d damage" % hits if not (kind == "u" and t.hidden) else "")
                lab += s.draw_fire_words(p, u, kind, t)   # a person only: why the other Frontline cards are not offered
                opts.append((v + (0.3 if rev else 0), lab, ("attack", u, kind, t, sup, cost, kc, rev)))
                if s.is_human(p):   # digital game: every legal set of supporters (different Classes, up to Span of Control), and alone
                    for alt in s.support_sets(p, u):
                        if set(alt) == set(sup): continue
                        fs2 = sum(x.k("FS") for x in alt); cue2 = sum(x.k("CUE") for x in alt); cost2 = max(0, isr - cue2)
                        if cost2 > p.isr: continue
                        h2 = max(0, a + fs2 - sv)
                        opts.append((0, "%sttack %s with %s %s(ATK %d, costs %d ISR%s)" % ("Reveal %s for %d Supply and a" % (c.name, c.cost) if rev else "A", name, c.name, ("with support from " + " and ".join(x.c.name for x in alt) + " ") if alt else "alone ", a + fs2, cost2, ", should do %d damage" % h2 if not (kind == "u" and t.hidden) else "") + s.draw_fire_words(p, u, kind, t), ("attack", u, kind, t, list(alt), cost2, False, rev)))
        return opts
    def react(s, p, d, ctx):
        """One reaction by defender d to an action by p. ctx: dict(kind='attack'|'effect', unit=attacker, target=..., tkind, air=bool, ranged=bool, jam=n).
        Returns dict(cancel=bool, cover=n)."""
        res = dict(cancel=False, cover=0); jam = ctx.get("jam", 0)
        if d.isr < jam or ctx.get("noreact") or not s.may_react(d): return res
        opts = [(s.later_reaction_value(d, ctx), "Do not react", None)]; u = ctx.get("unit"); t = ctx.get("target"); atk = ctx["kind"] == "attack"
        threat = ctx.get("threat", 1.0)
        for x in d.units:
            if x.ex or x.hidden or not x.c.cap or (x is t and not s.covers_itself(x)): continue
            front = isinstance(t, Unit) and t.row == "F"; rearish = t is not None and not front; noint = ctx.get("noint")
            n = x.k("R_COVER") or s.shield_n(x, t) or (x.k("R_ESCORT") if front else 0) or (x.k("R_GUARD") if rearish else 0) or (x.k("R_SCREEN") if rearish else 0)
            if x.k("R_SCREEN") and rearish and not noint and atk and u is not None and (u.c.tags & {"DRONE", "ROBOT"}): opts.append((threat + 0.5, "%s: intercept and cancel it" % x.c.name, ("cancel", x)))
            if n and t is not None and ctx.get("hits", 0) > 0: opts.append((min(n, ctx["hits"]) * 0.6 + (2.0 if ctx.get("kill") and ctx["hits"] - n < ctx.get("need", 99) else -0.3), "%s: give the target +%d Survivability" % (x.c.name, n), ("cover", x, n)))
            if not noint and ((x.k("R_SHIELD") and ctx.get("air")) or (x.k("R_ESCORT") and ctx.get("air") and front) or (x.k("R_GUARD") and (ctx.get("air") or ctx.get("rocket")) and rearish)): opts.append((threat + 0.5, "%s: intercept and cancel it" % x.c.name, ("cancel", x)))
            if x.k("R_GLIDE") and not noint and (not atk or ctx.get("ranged")): opts.append((threat + 1.0, "%s: cancel it%s" % (x.c.name, " and deal 2 damage to the attacker" if u else ""), ("glide", x)))
        for c in d.hand:
            if not s.reacts_from_hand(c) or d.sup() < c.cost or d.isr < c.isr + jam or not s.req_ok(d, c): continue
            if "E_HARDKILL" in c.keys and (ctx.get("hits", 0) > 0 or not atk): opts.append((threat + 0.2, "Play HARD KILL (%s): cancel it and ready the protected card" % c.cost_text(), ("card", c)))
            if "E_JAMSWEEP" in c.keys and (not atk or ctx.get("ranged")): opts.append((threat * 0.8 + 0.4, "Play %s (%s): cancel it unless the enemy pays 3 ISR; the enemy loses 2 ISR" % (s.jamming_name(c), c.cost_text()), ("card", c)))
            if "E_WITHDRAW" in c.keys and atk and s.contact() and s.pos[d.i] != (1 if d.i == 0 else s.Z) and s.withdrawal_answers(t): opts.append((0.3 if ctx.get("hits", 0) > 1 else -1, "Play TACTICAL WITHDRAWAL (%s): %s" % (c.cost_text(), s.withdrawal_words()), ("card", c)))
            if "E_UNMASK" in c.keys and any(x.hidden for x in p.units): opts.append((1.3, "Play UNMASK (%s): reveal up to 2 enemy Hidden cards and draw 1" % c.cost_text(), ("card", c)))
            if "E_OODA" in c.keys: opts.append((0.9, "Play OODA LOOP (%s): take one attack of your own first" % c.cost_text(), ("card", c)))
        if atk and ctx.get("kill") and s.tr("sust_onereact") and s.R.get("bot_sust", 0) and not s.is_human(d) and s.hold_for(d, t, jam):   # bot_sust rule 15: hold the one Reaction for the wreck
            n0 = len(opts); opts = [o for o in opts if s.stops_kill(o[2], ctx)]
            if len(opts) < n0: s.ev(d, "BOT:HOLD REACTION:held")
        if len(opts) == 1: return res
        ch = s.decide(d, "reaction", "%s Do you react?%s" % (ctx["text"], " (reacting costs %d ISR: jammed)" % jam if jam else ""), opts)
        if not ch: return res
        d.isr -= jam; s.note_jam_paid(d, jam); s.stats["reactions"] += 1; s.one_use(d, "react"); s.one_rx(1)   # Sprint 4 sust_onereact: d has reacted; what the Reaction does is a Reaction's
        if ch[0] == "cover": ch[1].ex = True; res["cover"] = ch[2]; s.say(s.who(d) + "'s", ch[1].c.name, "covers the target: +%d Survivability." % ch[2])
        elif ch[0] == "cancel": ch[1].ex = True; res["cancel"] = True; s.say(s.who(d) + "'s", ch[1].c.name, "intercepts. The action is canceled.")
        elif ch[0] == "glide":
            ch[1].ex = True; res["cancel"] = True; s.say(s.who(d) + "'s", ch[1].c.name, "cancels the action" + (" and deals 2 damage to %s." % u.c.name if u is not None else "."))
            if u is not None and not s.R.get("glide_nodmg"): s.hit_unit(p, u, 2)
        else:
            c = ch[1]; s.pay(d, c.cost); d.isr -= c.isr; d.hand.remove(c); d.discard.append(c); s.say(s.who(d), "reacts with", c.name + "."); s.ev(d, next(iter(c.keys)))
            if "E_HARDKILL" in c.keys:
                res["cancel"] = True
                if isinstance(t, Unit): t.ex = False
                if u is not None and s.R.get("hk_dmg", 0) and u in p.units: s.say("HARD KILL strikes back:", u.c.name, "takes %d damage." % s.R["hk_dmg"]); s.hit_unit(p, u, s.R["hk_dmg"])
            elif "E_JAMSWEEP" in c.keys:
                if p.isr >= 3 and s.decide(p, "pay", "%s: pay 3 ISR to push your action through?" % s.jamming_name(c), [(1, "Pay 3 ISR", 1), (0, "Let it be canceled", 0)]): p.isr -= 3; s.say(s.who(p), "pays 3 ISR to push through the jamming.")
                else: res["cancel"] = True
                s.gain_isr(p, -2)
            elif "E_WITHDRAW" in c.keys: s.withdraw_in_reaction(d); res["wd"] = True
            elif "E_UNMASK" in c.keys:
                for x in [x for x in p.units if x.hidden][:2]:
                    if not s.reveal(p, x, forced=True): s.gain_isr(d, 3)
                s.draw(d, 1)
            elif "E_OODA" in c.keys:
                o2 = s.attack_options(d)
                if o2:
                    pick = s.decide(d, "action", "OODA LOOP: choose your attack.", o2)
                    if pick: s.do_attack(d, pick, noreact=True)
        s.one_rx(-1)
        return res
    def riposte_reaches(s, attacker):   # rule riposte_close 1: RIPOSTE answers "a Close attack on your Frontline" only (as released: any attack)
        return not s.R.get("riposte_close", 0) or attacker.range == "Close"
    def riposte_answers(s, attacking_side, attacker): return s.riposte_reaches(attacker) and not s.breach_quiets_riposte(attacking_side)
    def breach_quiets_riposte(s, attacking_side):   # rule break_riposte 1: "Ignore enemy OBSTACLE and RIPOSTE this round" (E_BREAK's flag, kept for the round)
        return bool(s.R.get("break_riposte", 0) and attacking_side.fl.get("noobs"))
    def isr_price(s, isr): return " (%d ISR)" % isr if isr else ""   # an ability's printed ISR in the option's label; nothing when it is free
    def covers_itself(s, protector):   # rule shield_self 1: ACTIVE PROTECTION (R_SHIELD) may protect "this card or another" (as released: another only)
        return bool(s.R.get("shield_self", 0) and protector.k("R_SHIELD"))
    def reacts_from_hand(s, card):   # a Reaction card; with rule tw_react 1 also the Order that prints a REACTION line (E_WITHDRAW)
        return card.sub == "Reaction" or bool(s.R.get("tw_react", 0) and "E_WITHDRAW" in card.keys)
    def shield_n(s, protector, target):   # R_SHIELD's +N; with rule shield_self 1 for a card only ("another targeted friendly card"), not a Base
        return 0 if s.R.get("shield_self", 0) and not isinstance(target, Unit) else protector.k("R_SHIELD")
    def withdrawal_answers(s, target):   # rule tw_react 1: "When an enemy attacks your Frontline in Contact" (as released: any attack in Contact)
        return not s.R.get("tw_react", 0) or (isinstance(target, Unit) and target.row == "F")
    def jamming_name(s, card):   # rule jam_card_name 1: the jamming Reaction is named as its card prints (F21; as released: an old name)
        return card.name if s.R.get("jam_card_name", 0) else "JAMMING SWEEP"
    def withdrawal_words(s):
        """The Reaction option's words: with rule tw_react 1, the whole effect it has (the Order's), the enemy's held advance included."""
        if not s.R.get("tw_react", 0): return "fall back 1 Zone, your Frontline gets +1 Survivability"
        held = ", and the enemy can't advance its Force Marker next round" if s.R.get("tw_hold", 0) else ""
        return "fall back 1 Zone, your Frontline gets +1 Survivability this round" + held
    def withdraw_in_reaction(s, player):
        """TACTICAL WITHDRAWAL played as a Reaction: fall back 1 Zone, Contact ends, the Frontline gets +1 Survivability this round. With rule
        tw_react 1, "play this instead, with the same effect": the enemy can't advance its Force Marker next round, as with the Order (F20)."""
        s.pos[player.i] += -1 if player.i == 0 else 1; player.fl["wd"] = 1; s.say(s.who(player), "falls back 1 Zone, breaking Contact.")
        if s.R.get("tw_react", 0) and s.R.get("tw_hold", 0):
            player.hold_off = s.round + 1; s.say(s.held_back_words(s.opp(player)))
    def do_attack(s, p, ch, noreact=False):
        _, u, kind, t, sup, cost, kc = ch[:7]; o = s.opp(p); c = u.c
        if u not in p.units or u.ex: return
        hj = None
        if u.k("HIJACK_ATK"):
            u._hja = None; u._hjc = None; pool = s.hijack_pool(p)
            if not pool: return
            hj = max(pool, key=lambda x: x.c.atk)
            ok = [x for x in pool if x.c.cls not in {y.c.cls for y in sup}] or pool; pool = ok; hj = max(pool, key=lambda x: x.c.atk)
            if s.is_human(p) and len(pool) > 1: hj = s.decide(p, "target", "HIJACK: take control of which enemy DRONE or ROBOT? It attacks with its ATK, then is exhausted.", [(x.c.atk, "%s (ATK %d%s)" % (x.c.name, x.c.atk, ", exhausted" if x.ex else ""), x) for x in pool])
            u._hja = hj.c.atk; u._hjc = hj.c.cls; s.say(s.who(p) + "'s", u.c.name, "hijacks", s.who(o) + "'s", hj.c.name + "."); s.ev(p, "HIJACK" + (" SUPPORTED" if sup else ""))
        if len(ch) > 7 and ch[7] and u.hidden: s.pay(p, 0 if getattr(u, "paid", False) else c.cost); u.hidden = False; u.fresh = True; s.mark("reveal", u); s.say(s.who(p), "reveals a Hidden card:", c.name + ".")
        s.mark("attack", u, t, sup)
        p.isr -= cost; u.ex = True; s.stats["attacks"] += 1
        for x in sup: x.ex = True
        if sup: s.stats["supported"] += 1
        if kc: p.fl["kc"] = 1
        name = ("the Base " + t.name) if kind == "b" else ("a Hidden card" if t.hidden else t.c.name)
        s.say(s.who(p) + "'s", c.name, "attacks", s.who(o) + "'s", name + (" with support from " + " and ".join(x.c.name for x in sup) if sup else "") + ".")
        if s.cond(o, "E_KILLBOX"): s.say("KILL BOX:", c.name, "takes 1 damage."); s.hit_unit(p, u, 1)
        if kind == "u" and t.hidden:
            if not s.reveal(o, t): return
            extra = 0 if s.free_to_attack(o, t) else s.tconc(p, o, t)   # rule draw_fire 1: revealed with DRAW FIRE, attacking it costs no ISR
            if extra > p.isr: s.say(s.who(p), "cannot pay %d more ISR to target it. The attack ends." % extra); return
            p.isr -= extra
        a = s.atk_value(p, u, kind, t) + sum(x.k("FS") for x in sup); prec = u.k("PREC") + (1 if kc else 0)
        if kind == "u" and u.k("SUPPRESS") and not t.ex: t.ex = True; s.say(t.c.name, "is suppressed (exhausted).")
        sv = s.tsurv(o, t, kind == "b"); hits = max(0, a - max(0, sv - prec)); need = (t.t()["dur"] if kind == "b" else t.c.dur) - t.dmg
        r = dict(cancel=False, cover=0)
        if not noreact and getattr(s, "act", None) is not None: s.act["jam"] = sum(x.k("JAM") for x in sup)   # Sprint 4 sust_onereact: JAM's ISR on every Reaction to this attack
        if not noreact:
            r = s.react(p, o, dict(kind="attack", unit=u, target=t, tkind=kind, air=c.air or bool(s.R["shield_rockets"] and "ROCKET" in c.tags), ranged=c.range != "Close", rocket="ROCKET" in c.tags, noint=bool(u.k("NOINT")), jam=sum(x.k("JAM") for x in sup), hits=hits, kill=hits >= need, need=need,
                                   threat=hits * 0.6 + (2.5 if hits >= need else 0), text="%s's %s attacks %s for %d damage." % (s.who(p), c.name, name if kind == "b" else t.c.name, hits)))
        if u.k("SELFDMG"): s.hit_unit(p, u, 1)
        if r.get("wd") and s.R.get("tw_react", 0): sv = s.tsurv(o, t, kind == "b")   # the withdrawal's +1 Survivability counts against this attack
        killed = False
        if r.get("wd") and c.range == "Close": s.say("Contact is broken. The Close attack does nothing.")
        elif not r["cancel"]:
            hits = max(0, a - max(0, sv + r["cover"] - prec))
            if kind == "b": s.hit_base(o, t, hits) if hits else s.say("The attack does no damage.")
            else:
                front = t.row == "F"
                if hits and not s.tr("sust_jr"): s.say(t.c.name, "takes %d damage (%d of %d)." % (hits, min(t.c.dur, t.dmg + hits), t.c.dur))
                elif not hits: s.say("The attack does no damage.")
                over = t.dmg + hits - t.c.dur; killed = s.hit_unit(o, t, hits, note="%s takes %d damage (%d of %d)." % (t.c.name, hits, min(t.c.dur, t.dmg + hits), t.c.dur) if hits and s.tr("sust_jr") else None)   # trial JURY RIG: the damage is logged once the save is decided
                if killed and u in p.units and ((front and u.k("OVERRUN") and not u.over) or u.k("RAMPAGE")): u.ex = False; u.over = True; s.say(c.name, "overruns and readies.")
                if killed and over > 0 and p.fl.get("spill"):
                    tg = [x for x in o.rear() if not x.hidden]
                    most_worth = lambda: max(tg, key=s.unit_value)
                    if tg: x = s.chosen_or(p, "Excess Hits spill to a Rear card: which one?", tg, most_worth); s.say("BREAKTHROUGH: %d damage spills onto %s." % (over, x.c.name)); s.hit_unit(o, x, over)
        if not r["cancel"] and c.cls == "FIRES" and u in p.units and u.ex and not getattr(u, "rt", False) and any(x.k("RETARGET") for x in p.units) and (killed or (kind == "b" and hits > 0)): u.ex = False; u.rt = True; s.say("KILL WEB: re-attack,", c.name, "readies.")
        if not r["cancel"] and c.cls == "FIRES" and s.cond(p, "E_DYNTGT") and (killed or (kind == "b" and hits > 0)): s.gain_isr(p, 2); s.say("DYNAMIC TARGETING: kill confirmed, +2 ISR.")
        if (r["cancel"] or hits == 0) and o.ben == "BULWARK" and kind == "u" and getattr(t, "row", "") == "F": s.gain_isr(o, 1); s.add_supply(o, 1)
        rip = max([x.k("RIPOSTE") for x in o.units if not x.hidden] + [0])
        if rip and kind == "u" and getattr(t, "row", "") == "F" and u in p.units and s.riposte_answers(p, c): s.say(s.who(o) + "'s RIPOSTE:", c.name, "takes %d damage." % rip); s.hit_unit(p, u, rip)
        if kind == "u" and getattr(t, "row", "") == "F" and u in p.units and not noreact:
            fp = next((x for x in o.hand if "E_FPF" in x.keys and o.sup() >= x.cost and o.isr >= x.isr + s.jam_to_react(o) and s.req_ok(o, x)), None)
            if fp and not s.one_sust_used(o) and s.may_react(o) and s.decide(o, "reaction", "%s attacked your Frontline. Play FINAL PROTECTIVE FIRES (3 damage to it)?" % c.name + s.jam_words(o), [(1.6, "Yes, fire FINAL PROTECTIVE FIRES", fp), (0, "No", 0)]):
                s.pay(o, fp.cost); o.isr -= fp.isr; o.hand.remove(fp); o.discard.append(fp); s.stats["reactions"] += 1; s.say(s.who(o), "fires FINAL PROTECTIVE FIRES:", c.name, "takes 3 damage."); s.pay_jam(o); s.one_use(o, "react"); s.one_rx(1); s.hit_unit(p, u, 3); s.one_rx(-1)
        if c.cls == "FIRES" and u in p.units:
            cf = next((x for x in o.units if x.k("R_COUNTERFIRE") and not x.ex), None)
            if cf and not noreact and not s.one_sust_used(o) and s.may_react(o) and s.decide(o, "reaction", "%s fired. Use %s to counterfire (2 damage to it)?" % (c.name, cf.c.name) + s.jam_words(o), [(1.5, "Yes, counterfire", 1), (0, "No", 0)]):
                cf.ex = True; s.say(s.who(o) + "'s", cf.c.name, "counterfires:", c.name, "takes %d damage." % s.R.get("cf_dmg", 2)); s.pay_jam(o); s.one_use(o, "react"); s.one_rx(1); s.hit_unit(p, u, s.R.get("cf_dmg", 2)); s.one_rx(-1)   # RD-163 (2)
        for x in sup:
            n = x.k("SUSTAIN") or x.k("SUSTAINR")
            if n: s.add_supply(p, n)
            if x.k("SUSTAINR") and u in p.units: u.ex = False
            if x.k("MEDEVAC") and u in p.units and u.dmg: u.dmg -= 1
        if u in p.units and u.ex and u.k("RELOAD") and not getattr(u, "rl", False) and p.sup() >= 1 and (not s.is_human(p) or s.decide(p, "reload", "RAPID RELOAD: pay 1 Supply to ready %s again? You have %d Supply." % (c.name, p.sup()), [(1, "Pay 1 Supply and ready %s" % c.name, u), (0, "Do not reload", 0)])): s.pay(p, 1); u.ex = False; u.rl = True; s.say(c.name, "reloads (1 Supply).")  # digital game: a choice for a person
        u.fresh = False; u.boost = False   # boost: the trial +1 is used by this attack
        if s.tr("sust_jump") and u in p.units and u.ex and s.cond(p, "E_ARM") and not p.fl.get("jump") and p.sup() >= 1 and s.sust_choice(p, "JUMP POINT", "JUMP POINT: pay 1 Supply to ready %s? Its next attack this round gets +1 ATK. You have %d Supply (once each round)." % (c.name, p.sup()), [("Pay 1 Supply and ready %s" % c.name, u)], "Do not ready it"):
            s.pay(p, 1); u.ex = False; u.boost = True; p.fl["jump"] = 1; s.ev(p, "JUMP POINT"); s.say("JUMP POINT:", c.name, "readies (1 Supply); its next attack this round gets +1 ATK.")   # trial JUMP POINT (once each round, for all your cards)
        if hj is not None:
            u._hja = None; u._hjc = None
            if hj in s.opp(p).units and not hj.ex: hj.ex = True; s.say(hj.c.name, "is exhausted.")
    # ------------------------------------------------------------ effects
    def req_ok(s, p, c):
        r = c.req
        if not r: return True
        if r[0] == "CONTACT": return s.contact()
        if r[0] == "CULMINATE": return s.contact() and sum(1 for u in s.opp(p).front() if u.ex) >= 2
        if r[0] == "UNIT": return bool(p.cls_units(*r[1:]))
        if r[0] == "UNITS2": return len(p.cls_units(*r[1:])) >= 2
        if r[0] == "PULSE": return any(not b.dev and not b.ex and (set(r[1:-1]) & s.pulse_access(b)) for b in p.bases)
        if r[0] == "TAG": return any(not unit.hidden and unit.c.cap and set(r[1:]) & unit.c.tags for unit in p.units)   # Sprint 10: "Friendly ARMOR unit"
        return True
    def best_enemy(s, p, n=1, pred=lambda u: True, rear_ok=True):
        o = s.opp(p); c = [u for u in o.units if not u.hidden and u.c.cap and pred(u) and (rear_ok or u.row == "F")]
        return sorted(c, key=lambda u: -(s.unit_value(u) + (1 if not u.ex else 0)))[:n]
    # Sprint 7: an Effect's targets. Rule hits_frontline 1: an Effect that deals Hits respects the Frontline (Rulebook 3.6.5, 9.1;
    # backlog F11). Rule person_targets 1: a person chooses its targets and its printed choices (3.6.5, 12; backlog F12).
    PASSES_THE_FRONTLINE = ("ignoring Frontline protection", "DEEP FIRES", "Rear card")   # a card's own line that says otherwise
    def deals_hits(s, card): return any(word in card.text() for word in ("DAMAGE", "ATK "))
    def frontline_protects(s, player, card):
        """3.6.5, 9.1: while the enemy has any Frontline cards, attacks and Effects that deal Hits must target one of them. It guards
        the enemy's cards only: a line that names a Base says where it lands ("cards that say so bypass protection"; 1.2, a card
        overrides the book), so the Base targets below never ask it (the Studio Lead's call, 25 Nov)."""
        if not s.R.get("hits_frontline", 0) or not s.deals_hits(card): return False
        if any(words in card.text() for words in s.PASSES_THE_FRONTLINE): return False
        return bool(s.opp(player).front())
    def person_targets(s, player):
        if s.is_human(player): return bool(s.R.get("person_targets", 0))
        return False
    def targets_for(s, card):   # what resolve() calls in place of best_enemy: the same order for the bot
        def targets(player, count=1, pred=lambda unit: True, rear_ok=True): return s.effect_targets(player, card, count, pred, rear_ok)
        return targets
    def legal_targets(s, player, card, pred, rear_ok=True):   # the enemy cards it may target, in the bot's order
        pool = s.best_enemy(player, len(s.opp(player).units), pred, rear_ok)
        if s.frontline_protects(player, card): pool = [unit for unit in pool if unit.row == "F"]
        return pool
    def effect_targets(s, player, card, count, pred, rear_ok):
        pool = s.legal_targets(player, card, pred, rear_ok)
        if s.person_targets(player): return s.person_picks(player, card, count, pool)
        return pool[:count]
    ONLY_HITS_A_CARD = {"E_FIREMISSION": lambda unit: not unit.c.air}   # an Order whose whole effect is Hits on 1 enemy card
    def no_legal_target(s, player, card):
        """An Order that would be paid for and then do nothing: its whole effect hits an enemy card, and none may be targeted
        (face-down cards cannot be targeted; while the Frontline protects, only Frontline cards may)."""
        key = next(iter(card.keys), None); pred = s.ONLY_HITS_A_CARD.get(key)
        return pred is not None and not s.legal_targets(player, card, pred)
    def target_label(s, target):
        if isinstance(target, Base): return "%s (Base, %d of %d damage)" % (target.name, target.dmg, target.t()["dur"])
        row = "Frontline" if target.row == "F" else "Rear Area"
        return "%s (%s, %d of %d damage)" % (target.c.name, row, target.dmg, target.c.dur)
    def person_picks(s, player, card, count, pool):
        """A person chooses up to count targets, one at a time; "Done" is offered only where the card says "up to"."""
        chosen = []; pool = list(pool); up_to = "up to" in card.text()
        while pool and len(chosen) < count:
            options = [(1, s.target_label(unit), unit) for unit in pool] + ([(0, "Done", None)] if up_to and chosen else [])
            of_how_many = " (%d of %s%d)" % (len(chosen) + 1, "up to " if up_to else "", count)
            prompt = "%s: choose its target%s." % (card.name, "" if count == 1 else of_how_many)
            unit = s.decide(player, "target", prompt, options)
            if unit is None: break
            chosen.append(unit); pool.remove(unit)
        return chosen
    def target_base(s, player, card):
        """The enemy Base an Effect's line names: a person chooses; the bot takes the nearest to falling. Never blocked by the Frontline."""
        standing = [base for base in sorted(s.opp(player).bases, key=lambda base: base.t()["dur"] - base.dmg) if not base.dev]
        if not standing: return None
        if not s.person_targets(player) or len(standing) == 1: return standing[0]
        options = [(1, s.target_label(base), base) for base in standing]
        return s.decide(player, "target", "%s: which enemy Base does it hit?" % card.name, options)
    def glide_as_chosen(s, player, card):
        """A person takes one of the card's two printed choices (its "OR"), then chooses the targets."""
        bases_open = any(not base.dev for base in s.opp(player).bases)
        button = lambda line: line.replace("OR ", "", 1).replace("At H-Hour: ", "", 1)
        options = ([(1, button(card.l[1]), "base")] if bases_open else []) + [(1, button(card.l[2]), "units")]
        if s.decide(player, "effect_choice", "%s: choose one of its two effects." % card.name, options) == "base":
            base = s.target_base(player, card); s.strike(player, 4, base, base=True, dmg=True); base.sup = max(0, base.sup - 2); return
        left = 5
        for unit in s.effect_targets(player, card, 3, lambda unit: True, True):
            hits = min(left, unit.c.dur - unit.dmg); left -= hits; s.strike(player, hits, unit, dmg=True)
    def strike_as_chosen(s, player, card, attack, prec=0):
        """One target, a Base or a LAND or MARITIME unit, as the card's line offers: a person chooses from all of them at once."""
        enemy = s.opp(player); pool = s.best_enemy(player, len(enemy.units), lambda unit: not unit.c.air)
        bases = [base for base in enemy.bases if not base.dev]
        if s.frontline_protects(player, card): pool = [unit for unit in pool if unit.row == "F"]
        options = [(1, s.target_label(target), target) for target in bases + pool]
        target = s.decide(player, "target", "%s: choose its target." % card.name, options)
        if target is None: return
        s.strike(player, attack, target, prec=prec, base=isinstance(target, Base))
        if isinstance(target, Base): target.sup = max(0, target.sup - 2)
    def chosen_or(s, player, prompt, pool, bot_pick):
        """One of pool: a person chooses (rule person_targets, behind is_human); the bot takes bot_pick(), as released."""
        if not s.person_targets(player) or len(pool) < 2: return bot_pick()
        return s.decide(player, "target", prompt, [(1, s.target_label(item), item) for item in pool])
    def degrade_chosen_base(s, player, source, amount):   # "DEGRADE n Base Supply": a person chooses the enemy Base
        bases = s.opp(player).bases; fullest = lambda: max(bases, key=lambda base: base.sup)
        base = s.chosen_or(player, "%s: which enemy Base loses %d Supply?" % (source, amount), bases, fullest)
        base.sup = max(0, base.sup - amount)
    def air_assault_by_a_person(s, player, card_played, pool, room):
        """Deploying from hand by an Effect: a person chooses up to room cards and, for each, the Frontline or the Rear Area."""
        chosen = []
        while len(chosen) < room:
            left = [card for card in dict.fromkeys(pool) if pool.count(card) > [pick for pick, _ in chosen].count(card)]
            if not left: break
            options = [(card.cost, "Air-assault %s" % card.name, card) for card in left] + [(0, "Done", None)]
            prompt = "%s: deploy up to %d more Generation I or II units from your hand." % (card_played.name, room - len(chosen))
            card = s.decide(player, "air_assault", prompt, options)
            if card is None: break
            rows = [(1, "Frontline", "F")] if len(player.front()) + sum(row == "F" for _, row in chosen) < s.R["front_limit"] else []
            row = s.decide(player, "air_assault", "%s: deploy it to which row?" % card.name, rows + [(0, "Rear Area", "R")])
            chosen.append((card, row))
        return chosen
    def mission_target(s, player, operator, pool):   # an Operator's mission target at H-Hour (backlog F12); the bot as released
        if not s.person_targets(player) and s.R.get("bot_fair", 0): return max(pool, key=lambda unit: s.worth_as_seen(player, unit) + unit.dmg)
        if not s.person_targets(player): return max(pool, key=lambda unit: s.unit_value(unit) + unit.dmg)
        enemy = s.opp(player)
        label = lambda unit: s.hidden_label(enemy, unit) if unit.hidden else s.target_label(unit)
        options = [(1, label(unit), unit) for unit in pool]
        return s.decide(player, "target", "%s: which enemy card does its mission strike?" % operator.name, options)
    # ------------------------------------------------------------ Sprint 12, rule strike_face_up_only (the lead's ruling C, drafts entry B; 0 as released)
    def may_strike_hidden(s, operator): return bool(operator.keys.get("STRIKE_HIDDEN", 0))   # "Its mission may strike a Hidden enemy card."
    def in_strike_domain(s, unit): return unit.c.cap and bool(s.R.get("op_anydomain", 1) or "LAND" in unit.c.tags)
    def may_be_struck(s, operator, unit):
        """A face-up enemy Capability may be struck; a face-down enemy card, real or decoy, only by an Operator whose card says STRIKE HIDDEN."""
        if unit.hidden: return s.may_strike_hidden(operator)
        return s.in_strike_domain(unit)
    def strike_as_ruled(s, player, operator, damage):
        """INFILTRATE: DIRECT ACTION at H-Hour, by rule C: a person and the bot are offered the same list (mission_target). A Hidden card
        struck is revealed first (Rulebook 3.6.5, 14): a revealed decoy is discarded and the strike is spent."""
        enemy = s.opp(player)
        targets = [unit for unit in enemy.units if s.may_be_struck(operator, unit)]
        if not targets: s.say(operator.name, "has no face-up enemy card to strike: the strike is spent."); return
        target = s.mission_target(player, operator, targets)
        if not target.hidden: s.say(operator.name, "strikes", target.c.name, "for %d damage." % damage); s.hit_unit(enemy, target, damage); return
        s.say(operator.name, "strikes a Hidden card.")
        if not s.reveal(enemy, target, forced=True): s.say("It was a decoy: the strike is spent."); return
        if not s.in_strike_domain(target): s.say(target.c.name, "is not a card this strike may hit: the strike is spent."); return
        s.say(target.c.name, "takes the strike: %d damage." % damage); s.hit_unit(enemy, target, damage)
    def effect_value(s, p, c, seen_by=None):   # seen_by: the other side, rating a card p has just played (rule bot_fair)
        o = s.opp(p); k = next(iter(c.keys)); E = lambda n=1, **kw: s.best_enemy(p, n, **kw); ready_e = [u for u in o.units if not u.ex and not u.hidden and u.c.cap]
        myex = [u for u in p.units if u.ex and not u.hidden]; v = {
            "E_AIRASSAULT": 1.2 if s.cannot_look(p, seen_by, p.hand) or sum(1 for x in p.hand if x.cap and x.gi < 3) >= 1 else -1, "E_BREAK": 2.2 if s.contact() and len(p.front()) >= 2 else -1,
            "E_FIREMISSION": 2.0 if (E(pred=lambda u: not u.c.air) and s.dist() <= s.R["tac_reach"]) else -1, "E_KILLBOX": 1.3 if o.units else 0.2,
            "E_GLIDE": 2.6, "E_DEPTH": 1.5 if s.dist() <= 2 else 0.4, "E_CLOAK": 1.0 if sum(u.dmg for u in p.units) >= 2 else -1, "E_FUSION": 1.0 if p.isr <= 6 else -1,
            "E_CODEBREAK": 1.8 if o.hand else 0.8, "E_PSYOP": 1.9, "E_GRID": 3.0, "E_FRAGO": 1.4 if myex else -1, "E_SYNC": 1.0 if p.mf else -1, "E_STOCKS": 1.3, "E_PREPO": 1.9 if s.cannot_look(p, seen_by, p.hand) or any(x.cap and x.cost >= 4 for x in p.hand) else 1.0,
            "E_DROP": 1.2 + 0.4 * len(myex), "E_SEAD": s.sead_value(p, E), "E_CRUISE": 2.4, "E_EYE": 1.4 + 0.7 * sum(1 for x in o.units if x.hidden) - (0.6 if p.isr >= 8 else 0), "E_DYNTGT": (2.0 if any(u.c.cls == "FIRES" for u in p.units if not u.hidden) else -1), "E_FASCAM": (2.1 if s.dist() <= 2 else 0.6), "E_BATTLEPOS": (1.9 if s.dist() <= 2 else 0.9), "E_DCO": 1.4, "E_COUNTERATK": (2.6 if s.req_ok(p, c) else -1), "E_INFOADV": 1.9, "E_NAVWAR": (2.2 if s.dist() >= 1 else 0.8), "E_NARR": 1.6, "E_MTC": (2.4 if s.dist() == 1 and any(not u.ex and not u.hidden and u.c.cls == "M2" and u.c.atk for u in p.units) else (1.0 if s.dist() >= 2 else -1)), "E_CONVERGE": 3.2,
            "E_COMMS": (1.7 if len(o.hand) >= 2 else (0.6 if o.hand else -1)), "E_OVERLOAD": (1.6 if len(o.mf) <= 8 or s.cond(p, "E_WEARY") else 1.0) if (o.mf or o.discard) and not o.ie else -1, "E_COUNTERMAND": (1.2 + 0.25 * len(o.hand)) if len(o.hand) >= 3 and not o.ie else -1,
            "E_WEARY": (2.2 if len(o.mf) <= 9 and not o.ie else 1.0),
            "E_COLLAPSE": s.collapse_value(p), "E_CASCADE": s.cascade_value(p),
            "E_WITHDRAW": ((1.8 if p.ben in ("KILL CHAIN", "SPECTRUM") or s.strength(p) < s.strength(o) else -1) if s.contact() and s.pos[p.i] != (1 if p.i == 0 else s.Z) else -1),
            "E_GRAYZONE": 1.0 + 0.6 * len(p.track)}.get(k, -1)   # Patch 15: TACTICAL WITHDRAWAL is an Order (RD-156 (2)); GRAY ZONE is worth more with more cards on your track (RD-160)
        if k == "E_BREACH" and s.R.get("breach_order", 0): return 2.2 if s.contact() and len(p.front()) >= 2 else -1   # as E_BREAK
        if k == "E_NOHALT": return s.no_halt_value(p)   # Sprint 10 card keys
        if k == "E_DUSTWALL": return s.dust_wall_value(p)
        if k == "E_FRAGO" and len(myex) and s.is_human(p): v = 1
        if k == "E_ARM" and s.tr("sust_jump"): v = (1.4 if p.sup() >= 3 else -1) if s.R.get("bot_sust", 0) else 1.2   # trial JUMP POINT: a plain rating; bot_sust rule 3, 1.4 with Supply 3 or more
        if k == "E_ARM" and s.tr("sust_jump") and not any(u.c.atk and not u.hidden for u in p.units): v = -1   # (both: never with no shooter face up on the table)
        if k == "E_URGENT" and s.tr("sust_urgent"): v = 1.0 if ((s.cannot_look(p, seen_by, p.mf) or any(s.upgrade_for(p, x) for x in p.mf)) if s.R.get("bot_sust", 0) else p.mf) else -1   # trial URGENT NEED: rated as JOINT SYNC is; bot_sust rule 7, only with a legal target
        return v
    def collapse_n(s, p):
        if s.R.get("collapse_track", 0): return s.collapse_by_track_cards(p)
        return max(0, min(s.R["collapse_cap"], p.isr - s.opp(p).isr))
    def collapse_value(s, p):   # the bot fires COLLAPSE OF WILL when it wins the game, at a gap of collapse_min or more, or late with a gap of 2 or more
        n = s.collapse_n(p); o = s.opp(p)
        if n <= 0: return -1
        if n >= o.hf - s.R["war_cost"]: return 9.0
        return 1.2 + 0.5 * n if (n >= min(s.R["collapse_cap"], s.R["collapse_min"]) or (n >= 2 and s.round >= s.R["last"] - 1)) else -1
    def grayzone(s, p, c):   # Patch 15 (RD-160): GRAY ZONE, while on your track, fires each time another of your track cards reaches H-Hour
        if not s.R.get("grayzone", 0) or s.winner is not None: return
        n = max([t["c"].keys.get("E_GRAYZONE", 0) for t in p.track if t["kind"] == "cond" and t["c"] is not c] + [0])
        if not n: return
        o = s.opp(p); bs = [b for b in o.bases if not b.dev]
        opts = [(1.0, "GRAY ZONE: the enemy loses %d Homefront" % n, "hf")]
        if bs:
            b = next((x for x in bs if x.kind == "Staging Base"), bs[0])
            opts.append((1.4 if b.t()["dur"] - b.dmg <= n + 2 else 0.8, "GRAY ZONE: deal %d damage to %s" % (n, b.name), "base"))
        ch = s.decide(p, "target", "%s reached H-Hour. GRAY ZONE: hit an enemy Base or its Homefront?" % c.name, opts); s.ev(p, "GRAY ZONE")
        if ch == "base": s.raid(p, n, "GRAY ZONE")
        else: s.lose_hf(o, n, "GRAY ZONE")
    def cascade_bases(s, p): return [b for b in s.opp(p).bases if not b.dev and b.sup <= s.R["cascade_sup"]]
    def cascade_value(s, p):
        bs = s.cascade_bases(p); o = s.opp(p); n = 0
        if not bs: return -1
        return 1.2 + 1.6 * len(bs) + (3 if any(b.t()["dur"] - b.dmg <= 3 for b in bs) else 0) - (2 if s.cond(o, "E_DCO") else 0)
    # ------------------------------------------------------------ Sprint 10, the night build: two card keys (E_NOHALT, E_DUSTWALL)
    # E_NOHALT prints: "Destroy 1 of your damaged Capabilities (you lose its Homefront Loss) OR pay 2 Supply. READY up to 2 friendly
    # ARMOR units. Your Frontline gets +2 Frontline Strength this round."
    def damaged_capabilities(s, player): return [unit for unit in player.units if unit.c.cap and not unit.hidden and unit.dmg > 0]
    def exhausted_armor(s, player): return [unit for unit in player.units if unit.ex and not unit.hidden and unit.c.cap and "ARMOR" in unit.c.tags]
    def can_keep_moving(s, player): return bool(s.damaged_capabilities(player)) or player.sup() >= 2
    def keep_moving(s, player, card):
        s.leave_a_card_or_pay(player, card)
        s.ready_armor(player, card, 2)
        player.fl["str"] = player.fl.get("str", 0) + 2
        s.say(s.who(player) + "'s", "Frontline gets +2 Frontline Strength this round (%s)." % card.name)
    def leave_a_card_or_pay(s, player, card):
        damaged = s.damaged_capabilities(player); can_pay = player.sup() >= 2
        if s.is_human(player):
            options = [(0, "Destroy your %s (%d damage; you lose %d Homefront)" % (unit.c.name, unit.dmg, unit.c.hf), unit) for unit in damaged]
            options += [(0, "Pay 2 Supply", "pay")] if can_pay else []
            choice = s.decide(player, "no_halt", "%s: destroy 1 of your damaged Capabilities, or pay 2 Supply." % card.name, options)
        else: choice = s.bot_leaves_or_pays(player, damaged, can_pay)
        if choice == "pay": s.pay(player, 2); s.say(s.who(player), "pays 2 Supply to keep moving (%s)." % card.name)
        elif choice is not None: s.leave_behind(player, choice, card)
    def bot_leaves_or_pays(s, player, damaged, can_pay):
        """The bot's rule: it leaves behind its cheapest damaged card that one more hit would destroy; failing that it pays 2 Supply;
        if it cannot pay, it leaves behind its cheapest damaged card."""
        cheapest_first = sorted(damaged, key=lambda unit: s.card_worth(unit.c))
        nearly_gone = [unit for unit in cheapest_first if unit.c.dur - unit.dmg <= 1]
        if nearly_gone: return nearly_gone[0]
        if can_pay: return "pay"
        return cheapest_first[0] if cheapest_first else None
    def leave_behind(s, player, unit, card):   # destroyed by its owner's own Order: it goes to the Ash Heap and costs its Homefront Loss
        player.units.remove(unit); player.ash.append(unit.c)
        s.say(s.who(player) + "'s", unit.c.name, "is destroyed and left behind (%s)." % card.name)
        s.lose_hf(player, unit.c.hf, unit.c.name + " lost")
    def ready_armor(s, player, card, most):
        pool = s.exhausted_armor(player)
        if s.is_human(player):
            prompt = "%s: ready up to %d of your exhausted ARMOR cards (%%d chosen)." % (card.name, most)
            chosen = s.pick_upto(player, "no_halt", most, prompt, pool, lambda unit: "Ready %s" % unit.c.name, "Ready none")
        else: chosen = sorted(pool, key=lambda unit: -unit.c.atk)[:most]   # the bot: the strongest attackers
        for unit in chosen: unit.ex = False; s.say("%s: %s readies." % (card.name, unit.c.name))
    def no_halt_value(s, player):   # the bot plays it with exhausted ARMOR to ready, or in Contact, where +2 Frontline Strength counts
        tired = min(2, len(s.exhausted_armor(player)))
        if not tired and not s.contact(): return -1
        return 0.8 + 0.8 * tired + (0.8 if s.contact() else 0)
    # E_DUSTWALL prints: "Mission Track (...): AIR cards cannot attack and no player may PULSE an AIR Base." and "Mission Track (...):
    # Each player gains 1 less ISR in Sustainment." It is read from either side's track and binds both players.
    def dust_walls(s): return sum(1 for player in s.P for waiting in player.track if waiting["kind"] == "cond" and "E_DUSTWALL" in waiting["c"].keys)
    def grounded(s, unit): return unit.c.air and s.dust_walls() > 0
    def pulse_access(s, base):   # the domains a Base may PULSE through: its printed access, less AIR while a wall of dust waits on a track
        access = set(base.t()["access"])
        return access - {"AIR"} if s.dust_walls() else access
    def dust_wall_value(s, player):   # the bot starts it when the enemy has more face-up AIR attackers than it has
        def air_attackers(side): return sum(1 for unit in side.units if not unit.hidden and unit.c.cap and unit.c.air and unit.c.atk)
        more = air_attackers(s.opp(player)) - air_attackers(player)
        return 1.0 + 0.7 * more if more > 0 else -1
    # ------------------------------------------------------------ Sprint 10, rule bot_fair: the bot judges only what its seat could see
    # (Rulebook 3.6.5, 14: a face-down card's "identity and values stay secret until it is revealed"; a hand is seen by its owner only,
    # and no one knows the order of a deck). Counts and everything face up stay true. Off (0) as released.
    def cannot_look(s, player, seen_by, cards):
        """With rule bot_fair, the other side rates a card player has just played without looking into player's hand or deck: it reads
        the card as played for a reason, so it takes the card to have what it wants while that hand or deck holds any card at all."""
        return seen_by is not None and seen_by is not player and bool(s.R.get("bot_fair", 0)) and bool(cards)
    def worth_as_seen(s, viewer, unit):   # a face-down enemy card is worth what an unknown card of that deck list is worth, on average
        if not unit.hidden or unit.spot or getattr(unit, "paid", False): return s.unit_value(unit)
        return s.unseen_worth(s.opp(viewer))
    def unseen_worth(s, side):
        everything = side.hand + side.ie + side.mf + side.discard + side.ash + [unit.c for unit in side.units] + [waiting["c"] for waiting in side.track]
        worths = [s.card_value_on_table(card) for card in everything if card.cap]
        return sum(worths) / float(len(worths)) if worths else 0.0
    def deal_the_unseen_again(s, seat, dice):
        """On a copy of the game only (the look-ahead): deal again, with dice of its own, every card the seat cannot see: the other side's
        hand, its face-down cards whose identity was never shown, and the pile it draws from; then shuffle every other draw pile. Each
        pool is put in order by name first, so two games that look the same from the seat give the same deal."""
        own, other = s.P[seat], s.P[1 - seat]
        unseen_units = [unit for unit in other.units if unit.hidden and not unit.spot and not getattr(unit, "paid", False)]
        pile_name = "ie" if other.ie else "mf"
        pool = sorted(other.hand + [unit.c for unit in unseen_units] + getattr(other, pile_name), key=lambda card: (card.name, card.id))
        dice.shuffle(pool); in_hand = len(other.hand)
        other.hand = pool[:in_hand]
        for place, unit in enumerate(unseen_units): unit.c = pool[in_hand + place]
        setattr(other, pile_name, pool[in_hand + len(unseen_units):])
        piles = [(other, "mf")] if pile_name == "ie" else []
        for side, name in piles + [(own, "ie"), (own, "mf")]:
            cards = sorted(getattr(side, name), key=lambda card: (card.name, card.id)); dice.shuffle(cards); setattr(side, name, cards)
    KEEP = {"E_COLLAPSE"}   # the bot holds its finisher until its moment instead of discarding it in Command
    def effect_options(s, p):
        opts = []
        for c in dict.fromkeys(p.hand):
            if c.cap or c.sub == "Reaction" or p.sup() < c.cost + (int(c.req[-1]) if c.req[:1] == ["PULSE"] else 0) * 0 or p.isr < c.isr or not s.req_ok(p, c): continue
            if s.one_copy_only(c) and any(t["c"].name == c.name for t in p.track): continue
            if s.person_targets(p) and s.no_legal_target(p, c): continue   # a person is never offered a card that would do nothing
            if "E_NOHALT" in c.keys and not s.can_keep_moving(p): continue   # Sprint 10: its first line must be done: a card to leave or 2 Supply
            v = s.effect_value(p, c)
            if v < 0 and not s.is_human(p): continue
            verb = "Play" if c.sub == "Order" else "Start"
            opts.append((v - 0.25 * c.cost - 0.2 * c.isr, "%s %s (%s%s): %s" % (verb, c.name, c.cost_text(), ", waits %d round%s" % (c.timer, "s" if c.timer > 1 else "") if c.sub == "Plan" else (", lasts %d rounds" % c.timer if c.sub == "Condition" else ""), c.l[0]), ("effect", c)))
        return opts
    def one_copy_only(s, card):
        """Only one copy of it may wait on your Mission Track. As released, a Plan or a Condition; with rule plan_copies 1, a
        Condition only (Rulebook 3.6.5, section 13; the lead, drafts entry J item 5; backlog F16)."""
        if card.sub == "Condition": return True
        return card.sub == "Plan" and not s.R.get("plan_copies", 0)
    def play_effect(s, p, c):
        o = s.opp(p); s.pay(p, c.cost); p.isr -= c.isr; p.hand.remove(c); s.stats["effects"] += 1
        if c.req[:1] == ["PULSE"]:
            b = next(b for b in p.bases if not b.dev and not b.ex and (set(c.req[1:-1]) & s.pulse_access(b))); b.ex = True; s.say(s.who(p), "fires a Joint Pulse from", b.name + ".")
        s.ev(p, next(iter(c.keys)))
        if (c.sub == "Plan" or c.req[:1] == ["PULSE"]) and s.spoof_orders(p, c): (p.ash if c.expend else p.discard).append(c); return
        if c.sub in ("Plan", "Condition") and s.as_printed() and s.react_to_play(p, c)["cancel"]:
            s.say(c.name, "is canceled."); (p.ash if c.expend else p.discard).append(c); return
        if c.sub in ("Plan", "Condition"):
            p.track.append(dict(c=c, t=c.timer, kind="op" if c.sub == "Plan" else "cond")); s.say(s.who(p), "puts", c.name, "on the Mission Track (%d round%s)." % (c.timer, "s" if c.timer > 1 else "")); return
        s.say(s.who(p), "plays", c.name + ".")
        r = s.react(p, o, dict(kind="effect", unit=None, target=None, air=bool(c.tags & {"AIR", "MISSILE", "DRONE"}), ranged=True, threat=s.effect_value(p, c, seen_by=o), text="%s plays %s: %s" % (s.who(p), c.name, c.l[0])))
        if r["cancel"]: s.say(c.name, "is canceled.")
        else: s.resolve(p, c)
        (p.ash if c.expend else p.discard).append(c)  # the card leaves play only after it has resolved, so it cannot be redrawn by its own effect
    def react_to_play(s, player, card):
        """As printed (RD-34, RD-106 item 3): the enemy may react once to a Plan or Condition as it is played; canceled, it never reaches
        the Mission Track. It has no target yet, so a Reaction that waits for one is not offered."""
        enemy = s.opp(player); s.say(s.who(player), "plays", card.name + ".")
        context = dict(kind="effect", unit=None, target=None, air=bool(card.tags & {"AIR", "MISSILE", "DRONE"}), ranged=True, threat=s.effect_value(player, card, seen_by=enemy))
        return s.react(player, enemy, dict(context, text="%s plays %s: %s" % (s.who(player), card.name, card.l[0])))
    def strike(s, p, a, t, prec=0, base=False, dmg=False):
        o = s.opp(p)
        if base:
            hits = a if dmg else max(0, a - max(0, s.tsurv(o, t, True) - prec)); s.hit_base(o, t, hits); return
        hits = a if dmg else max(0, a - max(0, s.tsurv(o, t) - prec)); s.say(t.c.name, "takes %d damage." % hits) if hits else s.say("No damage to", t.c.name + "."); s.hit_unit(o, t, hits)
    def resolve(s, p, c):
        o = s.opp(p); k = next(iter(c.keys)); E = s.targets_for(c)
        base = lambda: s.target_base(p, c)
        if k == "E_AIRASSAULT":
            pool = sorted([x for x in p.hand if x.cap and x.gi < 3 and not s.wd_blocked(p, x)], key=lambda x: -x.cost); room = min(2, max(0, s.table_room(p)))   # trial table_cap (AW): only into free places
            if s.R.get("table_cap", 0) and s.is_human(p) and not s.person_targets(p):   # trial (rules audit M1): a person picks which, up to the free places
                pick = []
                while len(pick) < room:
                    left = [x for x in pool if x not in pick or pool.count(x) > pick.count(x)]
                    if not left: break
                    x = s.decide(p, "air_assault", "AIR ASSAULT: deploy up to %d Generation I or II Capabilities from your hand (%d free place%s on the table)." % (room - len(pick), room - len(pick), "" if room - len(pick) == 1 else "s"), [(x.cost, "Air-assault %s" % x.name, x) for x in dict.fromkeys(left)] + [(0, "Done", None)])
                    if x is None: break
                    pick.append(x)
            else: pick = pool[:room]
            if s.R.get("table_cap", 0) and len(pool) > len(pick) and room < 2: s.say("The table is full: AIR ASSAULT deploys only %d." % len(pick))
            rows = None
            if s.person_targets(p): rows = s.air_assault_by_a_person(p, c, pool, room); pick = [card for card, _ in rows]
            for place, x in enumerate(pick):
                row = rows[place][1] if rows else ("F" if len(p.front()) < s.R["front_limit"] else "R")
                p.hand.remove(x); p.units.append(Unit(x, row)); s.say(s.who(p), "air-assaults", x.name, "into play.")
            if not s.contact(): s.pos[p.i] += 1 if p.i == 0 else -1
        elif k == "E_MTC":
            if s.dist() > 0: s.pos[p.i] += 1 if p.i == 0 else -1; s.say(s.who(p), "moves to contact: advances 1 Zone." + (" The forces are in Contact." if s.contact() else ""))
            s.gain_isr(p, s.R.get("mtc_isr", 2))
            if s.contact() and s.R.get("mtc_shock", 0): p.fl["shock"] = p.fl.get("shock", 0) + 1
        elif k == "E_BREAK": p.fl["fatk"] = p.fl.get("fatk", 0) + 1; p.fl["rout"] = 1; p.fl["spill"] = 1; p.fl["noobs"] = 1; p.fl["str"] = p.fl.get("str", 0) + s.R["break_str"]
        elif k == "E_BREACH" and s.R.get("breach_order", 0): p.fl["noobs"] = 1   # "Ignore enemy OBSTACLE and RIPOSTE this round"
        elif k == "E_NOHALT": s.keep_moving(p, c)   # Sprint 10
        elif k == "E_FIREMISSION":
            targets = E(p, 1, pred=lambda u: not u.c.air)
            if not targets and s.R.get("hits_frontline", 0): s.say("%s has no legal target." % c.name)
            for t in targets: s.strike(p, 5, t, prec=1 if p.cls_units("INTEL") else 0)
        elif k == "E_GLIDE" and s.person_targets(p): s.glide_as_chosen(p, c)
        elif k == "E_GLIDE":
            b = base(); tg = E(p, 3)
            if b and (len(tg) < 2 or b.t()["dur"] - b.dmg <= 4): s.strike(p, 4, b, base=True, dmg=True); b.sup = max(0, b.sup - 2)
            else:
                left = 5
                for t in tg:
                    n = min(left, t.c.dur - t.dmg); left -= n; s.strike(p, n, t, dmg=True)
        elif k == "E_CLOAK":
            left = 3
            for u in sorted(p.units, key=lambda u: -u.dmg):
                n = min(left, u.dmg); u.dmg -= n; left -= n
            p.fl["cloak"] = 1
        elif k == "E_FUSION":
            s.gain_isr(p, 3)
            if not p.ie: s.dig(p, 3)
        elif k == "E_CODEBREAK":
            if o.hand: x = max(o.hand, key=lambda x: x.cost + x.isr); o.hand.remove(x); o.discard.append(x); s.say(s.who(o), "must discard", x.name + ".")
            o.fl["zero_conc"] = 1; s.gain_isr(p, 4)
        elif k == "E_GRID":
            if s.person_targets(p): s.gain_isr(o, -4); s.degrade_chosen_base(p, c.name, 4)
            else: s.gain_isr(o, -4); b = max(o.bases, key=lambda b: b.sup); b.sup = max(0, b.sup - 4)
            for t in E(p, 2, pred=lambda u: not u.ex): s.say_exhausted(o, t); t.ex = True
            s.lose_hf(o, 2, c.name)
        elif k == "E_FRAGO":
            ex = [u for u in p.units if u.ex and not u.hidden]
            if ex: u = s.decide(p, "target", "FRAGO: ready which card?", [(s.unit_value(u) + u.c.atk, u.c.name, u) for u in ex]); u.ex = False; u.fresh = True
            s.draw(p, 1)
        elif k == "E_SYNC": s.dig(p, len(p.mf)); p.fl["sync"] = 1
        elif k == "E_STOCKS": s.add_supply(p, 3); p.fl_next = 2; s.draw(p, 1)
        elif k == "E_PREPO": s.add_supply(p, 3)
        elif k == "E_URGENT" and s.tr("sust_urgent"): s.urgent_need(p, c)   # trial URGENT NEED
        elif k == "E_NARR": s.lose_hf(o, 1, c.name)
        elif k == "E_EYE":
            h = [x for x in o.units if x.hidden]
            for x in h: s.reveal(o, x, forced=True)
            s.gain_isr(p, 3)
        elif k == "E_COUNTERATK":
            p.fl["str"] = p.fl.get("str", 0) + 2; p.fl["rout"] = 1
            pool = sorted([u for u in p.units if u.ex and not u.hidden and u.c.cls in ("M2", "FIRES")], key=lambda u: -u.c.atk)
            if not s.is_human(p): pick = pool[:2]
            else:   # digital game: a person chooses which cards to ready, up to 2, and may stop (the bot keeps the rules engine's pick)
                pick = []
                while pool and len(pick) < 2:
                    ch = s.decide(p, "counterattack", "COUNTERATTACK: ready up to 2 of your exhausted M2 or FIRES cards (%d chosen). Tap a card to ready it." % len(pick), [(1, "Ready %s" % u.c.name, u) for u in pool] + [(0, "Done" if pick else "Ready none", 0)])
                    if not ch: break
                    pick.append(ch); pool.remove(ch)
            for u in pick: u.ex = False; s.say("COUNTERATTACK:", u.c.name, "readies.")
        elif k in ("E_BATTLEPOS", "E_DCO", "E_DYNTGT"): pass
        elif k == "E_FASCAM":
            for t in list(o.front()):
                if not t.hidden: s.strike(p, 1, t, dmg=True)
        elif k in ("E_INFOADV", "E_NAVWAR"): pass
        elif k == "E_DROP":
            s.add_supply(p, 6)
            for u in p.units: u.ex = False if not u.hidden else u.ex
            for b in p.bases: b.dmg = max(0, b.dmg - 2) if not b.dev else b.dmg
            s.draw(p, 2)
        elif k == "E_SEAD":
            if s.R.get("sead_fires", 0): s.sead_strike(p, c)
            else:
                for t in E(p, 1, pred=s.air_defense_or_sensor): s.strike(p, 4, t, dmg=True)
            ready_bases = [base for base in o.bases if not base.ex]
            b = s.chosen_or(p, "%s: exhaust which enemy Base?" % c.name, ready_bases, lambda: next(iter(ready_bases), None))
            if b: b.ex = True
        elif k == "E_CRUISE" and s.person_targets(p): s.strike_as_chosen(p, c, 6, prec=2)
        elif k == "E_CRUISE":
            b = base(); tg = E(p, 1, pred=lambda u: not u.c.air)
            if b and (not tg or b.t()["dur"] - b.dmg <= 4 or b.kind == "Staging Base"): s.strike(p, 6, b, prec=2, base=True); b.sup = max(0, b.sup - 2)
            elif tg: s.strike(p, 6, tg[0], prec=2)
        elif k == "E_CONVERGE":
            s.gain_isr(o, -3)
            ce = s.R.get("conv_ex", 0)   # 0 = every enemy unit (printed through v0.12); n = up to n, strongest first
            ready_units = sorted([x for x in o.units if not x.ex and not x.hidden], key=lambda x: -x.c.atk)
            if ce and s.person_targets(p): ready_units = s.person_picks(p, c, ce, ready_units)
            for u in (o.units if not ce else ready_units[:ce]): s.say_exhausted(o, u); u.ex = True
            b = base()
            if b: s.strike(p, 4, b, base=True, dmg=True)
            s.lose_hf(o, 2, c.name)
        elif k == "E_KILLBOX":
            for t in E(p, 1, pred=lambda u: u.row == "R"): s.strike(p, 2, t, dmg=True)
        elif k == "E_PSYOP":
            for t in E(p, 2, pred=lambda u: not u.ex): s.say_exhausted(o, t); t.ex = True
        elif k == "E_WITHDRAW":   # Patch 15: an Order: fall back 1 Zone (Contact ends), the Frontline gets +1 Survivability this round, and the enemy can't advance next round
            if s.pos[p.i] != (1 if p.i == 0 else s.Z): s.pos[p.i] += -1 if p.i == 0 else 1
            p.fl["wd"] = 1; s.say(s.who(p), "falls back 1 Zone, breaking Contact. Its Frontline gets +1 Survivability this round.")
            if s.R.get("tw_hold", 0): p.hold_off = s.round + 1; s.say(s.held_back_words(o))
        elif k == "E_COMMS":   # COMPROMISED COMMS: the enemy reveals its hand; discard 1 Effect. ADVANTAGE: any 1 card instead, and draw 1
            a = s.adv(p); pool = [x for x in o.hand if a or not x.cap]; s.info += 1
            s.say(s.who(o), "reveals its hand:", (", ".join(x.name for x in o.hand) or "no cards") + ".")
            if pool:
                x = s.decide(p, "target", "%s: discard which card from the enemy's hand?" % c.name, [(s.card_worth(x), "%s (%s)" % (x.name, x.kind()), x) for x in dict.fromkeys(pool)])
                o.hand.remove(x); o.discard.append(x); s.say(s.who(o), "must discard", x.name + "."); s.ev(p, "STRIPPED")
            if a: s.draw(p, 1)
        elif k == "E_OVERLOAD":   # INFORMATION OVERLOAD: the enemy draws n, then discards n of its choice
            n = c.keys[k]; h0 = len(o.hand); s.draw(o, n); n = len(o.hand) - h0
            for _ in range(n):
                x = s.decide(o, "discard", "%s: discard a card (%d to go)." % (c.name, n), [(-s.card_worth(x) - (2 if x.cap else (1.5 if s.req_ok(o, x) else 0)), "Discard %s (%s)" % (x.name, x.kind()), x) for x in dict.fromkeys(o.hand)])
                o.hand.remove(x); o.discard.append(x); n -= 1
            s.say(s.who(o), "is overloaded: draws and discards.")
        elif k == "E_COUNTERMAND":   # ORDERS COUNTERMANDED: the enemy discards its hand and draws that many
            n = len(o.hand); o.discard += o.hand; o.hand = []; s.say(s.who(o), "discards its hand (%d) and draws that many." % n); s.draw(o, n)
        elif k == "E_WEARY": s.compromise(p, c.keys.get("COMP", 0), c.name)   # H-Hour
        elif k == "E_COLLAPSE":   # COLLAPSE OF WILL: Homefront loss equal to the ISR gap, up to the cap; then you lose all your ISR
            n = s.collapse_n(p); s.say(s.collapse_counted(p, c)); s.ev(p, "COLLAPSE %d" % n); p.isr = 0 if s.R["collapse_all"] else p.isr - n; s.lose_hf(o, n, c.name)
        elif k == "E_CASCADE":   # SYSTEMS CASCADE: n damage to each enemy Base that is out of Supply
            n = c.keys[k] - (2 if s.cond(o, "E_DCO") else 0)
            if s.cond(o, "E_DCO"): s.say("%s: the damage is reduced by 2." % s.track_card_name(o, "E_DCO"))
            for b in s.cascade_bases(p):
                if n > 0 and s.winner is None: s.say("%s: %s has no Supply left to keep its systems up." % (c.name, b.name)); s.ev(p, "CASCADE HIT"); s.hit_base(o, b, n)
    def dig(s, p, n):
        d = p.mf if p.mf else s.deck(p); top = d[-n:]; s.info += 1
        if not top: return
        x = s.decide(p, "target", "Choose 1 card to take.", [((c.cost + 2 if c.cap else 1.5), "%s (%s)" % (c.name, c.kind()), c) for c in dict.fromkeys(top)]); d.remove(x); p.hand.append(x)
        rest = [c for c in d[-(n - 1):]] if n > 1 else []
        if n < len(d) + 1 and n <= 3:
            for c in rest: d.remove(c); d.insert(0, c)
        else: s.rs("deck", p.i).shuffle(d)   # rng_split: the player's own shuffle dice
        s.say(s.who(p), "takes a card from the deck.")
    def new_equipment(s, p, n):   # trial FIELDING TEAM · NEW EQUIPMENT: look at the top n of your Main Force; you may take 1 that can upgrade a revealed card of yours in play; the rest to the bottom
        top = p.mf[-n:] if n > 0 else []; s.info += 1
        if not top: return
        ok = [x for x in dict.fromkeys(reversed(top)) if s.upgrade_for(p, x)]
        lab = lambda x: "Take %s (it can upgrade your %s)" % (x.name, ", ".join(u.c.name for u in s.up_hosts(p, x)))
        x = s.sust_choice(p, "NEW EQUIPMENT", "NEW EQUIPMENT: the top of your Main Force is %s. You may put 1 that can upgrade a revealed card of yours in play into your hand; the rest go to the bottom." % ", ".join(c.name for c in reversed(top)), [(lab(x), x) for x in (ok if s.is_human(p) else sorted(ok, key=lambda x: -x.cost))], "Take none") if ok else None
        del p.mf[-len(top):]
        if x is not None: top.reverse(); top.remove(x); top.reverse(); p.hand.append(x); s.ev(p, "NEW EQUIPMENT")   # the topmost copy is the one taken
        p.mf[0:0] = top
        s.say(s.who(p), "looks at the top %d of the Main Force%s; the rest go to the bottom." % (len(top) + (1 if x is not None else 0), (" and takes " + x.name) if x is not None else ", takes none"))
    def urgent_need(s, p, c):   # trial URGENT NEED: SEARCH your Main Force for a Capability that can upgrade a revealed card of yours in play; show it, put it into your hand, shuffle
        pool = [x for x in dict.fromkeys(p.mf) if s.upgrade_for(p, x)]
        if pool:
            if s.is_human(p): x = s.decide(p, "target", "%s: take which upgrade from your Main Force? It is shown to the enemy." % c.name, [(x.cost, "%s (it can upgrade your %s)" % (x.name, ", ".join(u.c.name for u in s.up_hosts(p, x))), x) for x in pool])
            else: x = s.sust_bot(p, "URGENT NEED", sorted(pool, key=lambda x: -x.cost))
            p.mf.remove(x); p.hand.append(x); s.ev(p, "URGENT NEED"); s.say(s.who(p), "searches the Main Force and shows", x.name + ".")
        else: s.say("%s: no card in the Main Force can upgrade a revealed card in play." % c.name)
        s.rs("deck", p.i).shuffle(p.mf)   # rng_split: the player's own shuffle dice
    # ------------------------------------------------------------ card actions
    def ability_options(s, p):
        o = s.opp(p); opts = []
        for u in p.units:
            if u.ex or not u.c.cap: continue
            rev = u.hidden
            if rev and p.sup() < u.c.cost: continue
            n0 = len(opts); u.hidden = False
            n = u.c.name; K = u.k
            if K("A_SCAN"): opts.append((0.9 + (0.8 if any(x.hidden for x in o.units) else 0) - (1 if p.isr >= 9 else 0), "Use %s: reveal 1 enemy Hidden card and gain 2 ISR" % n, ("ab", u, "A_SCAN")))
            if K("A_SPOTLIGHT"):
                tg = [x for x in o.units if not x.hidden and x.c.cap and not x.spot and (x.c.conc >= 2 or x.row == "R")]
                if tg: opts.append((1.1 if any(not y.ex and y.c.atk and y.c.range != "Close" for y in p.units) else -0.5, "Use %s: spotlight an enemy card (Concealment 0, can be hit in the Rear Area)" % n, ("ab", u, "A_SPOTLIGHT")))
            if K("A_SPOOF") and p.isr >= u.c.action_isr("SPOOF"): opts.append((1.0 + (0.5 if o.cls_units("INTEL", "C2") else 0) - (0.8 if o.isr == 0 else 0), "Use %s%s: the enemy loses 2 ISR; exhaust 1 enemy Intelligence or C2 card" % (n, s.isr_price(u.c.action_isr("SPOOF"))), ("ab", u, "A_SPOOF")))
            if K("A_INJECT") and p.isr >= 1: opts.append((1.0 + (0.5 if o.track or p.track else 0), "Use %s (1 ISR): move a Mission Track card 1 space; the enemy loses 2 ISR" % n, ("ab", u, "A_INJECT")))
            if K("A_HIJACK") and p.isr >= 1 and any(not x.hidden and (x.c.tags & {"DRONE", "ROBOT"}) and x.c.atk for x in o.units): opts.append((2.2, "Use %s (1 ISR): hijack an enemy DRONE or ROBOT to damage an enemy card" % n, ("ab", u, "A_HIJACK")))
            if K("A_MALWARE") and p.isr >= 1: opts.append((2.4, "Use %s (1 ISR): an enemy Base loses 2 Supply and %s" % (n, ("takes %d damage" % K("CYBER")) if K("CYBER") else ("the enemy loses %d Homefront" % K("A_MALWARE"))), ("ab", u, "A_MALWARE")))
            if K("A_FLIP"):
                fl = [x for x in p.units if x is not u and not x.hidden and x.c.cap and (s.is_human(p) or ((x.row == "R" or x.dmg > 0) and x.c.conc < s.R["hidden_isr"] + 1))]   # a person may flip any other face-up Capability (printed text)
                if fl: opts.append((0.9 + 0.5 * min(len(fl), K("A_FLIP")), "Use %s: flip up to %d of your other cards face down" % (n, K("A_FLIP")), ("ab", u, "A_FLIP")))
            if K("A_STRIKEPKG"):
                fx = [x for x in p.units if x.ex and not x.hidden and x.c.cls == "FIRES" and (x.c.atk or s.is_human(p))]
                if fx: opts.append((1.0 + 0.9 * min(len(fx), K("A_STRIKEPKG")), "Use %s: ready up to %d of your FIRES cards" % (n, K("A_STRIKEPKG")), ("ab", u, "A_STRIKEPKG")))
            if K("A_RIPOSTE"):
                tx = [x for x in o.front() if x.ex and not x.hidden and x.c.cap]
                if tx: opts.append((0.8 + 0.7 * len(tx) + 0.5 * sum(1 for x in tx if x.c.dur - x.dmg <= K("A_RIPOSTE")), "Use %s: deal %d damage to each Exhausted enemy Frontline card (%d)" % (n, K("A_RIPOSTE"), len(tx)), ("ab", u, "A_RIPOSTE")))
            if K("A_PARALYZE"):
                tg = [x for x in o.units if not x.ex and not x.hidden and x.c.cap]
                if tg: opts.append((1.2 + 0.5 * min(len(tg), K("A_PARALYZE")) + 0.15 * sum(sorted([x.c.atk for x in tg], reverse=True)[:K("A_PARALYZE")]), "Use %s: exhaust up to %d enemy cards" % (n, K("A_PARALYZE")), ("ab", u, "A_PARALYZE")))
            if K("A_SITREP"): opts.append((0.9 + (0.6 if s.sitrep_worth_it(p, u) else 0), "Use %s: draw 1 card and %s" % (n, s.sitrep_words()), ("ab", u, "A_SITREP")))
            if K("A_PIN") and p.isr >= s.R["pin_isr"]:
                tg = [x for x in o.front() if not x.hidden and x.c.cap and not x.pin]
                if tg: opts.append((0.9 + max(s.pin_value(x) for x in tg), "Use %s (%d ISR): PIN %d enemy Frontline card (exhausted; it does not ready at this Recovery)" % (n, s.R["pin_isr"], K("A_PIN")), ("ab", u, "A_PIN")))
            if K("A_COMPROMISE") and p.isr >= s.R["comp_isr"] and o.mf: opts.append((1.15 + (0.5 if len(o.mf) <= 8 else 0), "Use %s (%d ISR): COMPROMISE %d (look at the top of the enemy Main Force; discard any)" % (n, s.R["comp_isr"], K("A_COMPROMISE")), ("ab", u, "A_COMPROMISE")))
            if K("A_OVERWATCH") and sum(1 for x in o.units if not x.hidden) > sum(1 for x in p.units if not x.hidden): opts.append((0.9 + (0.7 if any(x.ex and x is not u and any(x.k(q) for q in s.SUPPORT_KEYS) for x in p.units) else 0) - (0.6 if p.isr >= 9 else 0), "Use %s: gain %d ISR and ready 1 of your Supporters" % (n, K("A_OVERWATCH")), ("ab", u, "A_OVERWATCH")))
            if K("A_REPAIR") and s.tr("sust_fm") and any(x.dmg and not x.hidden and x is not u for x in p.units): opts.append((0.9 + 0.3 * K("A_REPAIR"), "Use %s: RECOVER %d damage on 1 of your other cards" % (n, K("A_REPAIR")), ("ab", u, "A_REPAIR")))   # trial WRENCH · FIELD MAINTENANCE
            if K("A_BASEFIX") and s.tr("sust_basefix") and any(b.dmg and not b.dev for b in p.bases): opts.append((0.9 + 0.3 * K("A_BASEFIX"), "Use %s: RECOVER %d damage on 1 of your Bases" % (n, K("A_BASEFIX")), ("ab", u, "A_BASEFIX")))   # trial RAILHEAD · BASE REPAIR
            if K("A_REARM") and s.tr("sust_rearm") and any(x.ex and x is not u and not x.hidden and (x.c.atk or x.k("HIJACK_ATK")) for x in p.units): opts.append((s.rearm_value(p, u) if s.R.get("bot_sust", 0) else 1.3, "Use %s: ready up to %d of your Exhausted cards that have an ATTACK line; the next attack of each this round gets +1 ATK" % (n, K("A_REARM")), ("ab", u, "A_REARM")))   # trial ARMING STATION · REARM AND REFUEL (no ISR cost; bot_sust rule 2 rates it)
            if K("A_NEWEQ") and s.tr("sust_neweq") and p.mf and s.neweq_ok(p): opts.append((1.0, "Use %s: look at the top %d cards of your Main Force; you may take 1 that can upgrade a card of yours in play" % (n, K("A_NEWEQ")), ("ab", u, "A_NEWEQ")))   # trial FIELDING TEAM · NEW EQUIPMENT (bot_sust rule 6: the bot only while its Main Force holds an upgrade for a card in play)
            if K("A_PRINT") and s.tr("sust_rebuild") and p.sup() - (u.c.cost if rev and not getattr(u, "paid", False) else 0) >= 2 and u.dmg + 1 < u.c.dur and any(c.cap and c.gi < 3 and (not s.R.get("bot_sust", 0) or s.is_human(p) or s.rebuild_ok(p, c, u.c.cost if rev and not getattr(u, "paid", False) else 0)) for c in p.ash): opts.append((1.8, "Use %s (2 Supply, 1 damage on it): REBUILD a Generation I or II Capability from your Ash Heap into your hand" % n, ("ab", u, "A_PRINT")))   # trial FORGEWORKS · REBUILD (bot_sust rule 11)
            if K("A_REPAIR") and not s.tr("sust_fm") and (any(x.dmg and not x.hidden for x in p.units) or any(b.dmg and not b.dev for b in p.bases)): opts.append((0.9 + 0.3 * K("A_REPAIR"), "Use %s: remove %d damage from 1 of your cards or Bases" % (n, K("A_REPAIR")), ("ab", u, "A_REPAIR")))
            if K("A_BRIEF") and p.isr >= 1 and any(x.ex and x is not u and not x.hidden and x.c.atk for x in p.units): opts.append((1.3, "Use %s (1 ISR): ready 1 of your other cards; it gets +1 ATK this round" % n, ("ab", u, "A_BRIEF")))
            if K("A_RETRANS"): opts.append((0.6 + s.retransmit_worth(p), "Use %s: %s" % (n, s.retransmit_option_words()), ("ab", u, "A_RETRANS")))
            if K("A_UPLINK") and (p.mf or p.ie): opts.append((1.0, "Use %s: look at the top 3 cards of your deck and take 1" % n, ("ab", u, "A_UPLINK")))
            if K("A_PREDICT") and p.isr >= 1 and p.mf: opts.append((1.1, "Use %s (1 ISR): look at the top 3 Main Force cards and take 1" % n, ("ab", u, "A_PREDICT")))
            if K("A_PRINT") and not s.tr("sust_rebuild") and p.sup() >= 2 and s.table_room(p) > 0 and any(c.cap and c.gi < 3 for c in p.ash + p.discard): opts.append((1.8, "Use %s (2 Supply): return a destroyed Generation I or II card to your Rear Area" % n, ("ab", u, "A_PRINT")))
            for ik, what, val in (("INF_HIT", "deal %d damage to an enemy LAND card anywhere" % K("INF_HIT"), 1.6), ("INF_INTEL", "gain %d ISR and draw 1" % K("INF_INTEL"), 1.3), ("INF_REVEAL", "gain 2 ISR and reveal up to %d Hidden enemy cards" % K("INF_REVEAL"), 1.0 + 0.4 * sum(1 for x in o.units if x.hidden))):
                if K(ik) and p.isr >= 1 and (u.row == "F" or s.R.get("op_anyrow", 0)): opts.append((val + (s.track_threat(o) if K("DISRUPT") else 0), "Send %s to infiltrate (1 ISR): on the Mission Track for %d round(s), then %s%s" % (n, u.c.timer or 2, what, (" and cancel %d enemy Mission Track card" % K("DISRUPT")) if K("DISRUPT") else ""), ("ab", u, ik)))
            if K("INF_PSYOP") and p.isr >= 1 and u.row == "F": opts.append((1.7, "Send %s to infiltrate (1 ISR): on the Mission Track for 2 rounds, then %s" % (n, ("an enemy Base takes %d damage" % K("SABOT")) if K("SABOT") else ("the enemy loses %d Homefront" % K("INF_PSYOP"))), ("ab", u, "INF_PSYOP")))
            u.hidden = rev
            if rev: opts[n0:] = [(v, "Reveal %s for %d Supply, then: %s" % (n, u.c.cost, lab[0].lower() + lab[1:]), pl + (True,)) for v, lab, pl in opts[n0:]]
        return opts
    def do_ability(s, p, u, k, rev=False):
        o = s.opp(p); again = False
        if rev and u.hidden: s.pay(p, 0 if getattr(u, "paid", False) else u.c.cost); u.hidden = False; s.mark("reveal", u); s.say(s.who(p), "reveals a Hidden card:", u.c.name + ".")
        s.mark("ability", u); s.say(s.who(p), "uses", u.c.name + ".")
        s.ev(p, k)
        if not k.startswith("INF_"): u.ex = True
        if k == "A_FLIP" and s.is_human(p):   # digital game: the person chooses up to N (printed: "Flip up to 2 of your other Capabilities face down")
            pool = [x for x in p.units if x is not u and not x.hidden and x.c.cap]
            for x in s.pick_upto(p, "flip", u.k("A_FLIP"), "FALSE PICTURE: flip up to %d of your other Capabilities face down (%%d chosen). Revealing them again costs no Supply." % u.k("A_FLIP"), pool, lambda x: "Flip %s face down" % x.c.name, "Flip none"):
                x.hidden = True; x.paid = True; s.say(s.who(p), "flips", x.c.name, "face down (FALSE PICTURE).")
        elif k == "A_FLIP":
            fl = sorted([x for x in p.units if x is not u and not x.hidden and x.c.cap and (x.row == "R" or x.dmg > 0) and x.c.conc < s.R["hidden_isr"] + 1], key=lambda x: (-x.dmg, -x.c.cost))[:u.k("A_FLIP")]
            for x in fl: x.hidden = True; x.paid = True; s.say(s.who(p), "flips", x.c.name, "face down (FALSE PICTURE).")
        if k == "A_STRIKEPKG" and s.is_human(p):   # printed: "READY up to 2 friendly FIRES cards"
            pool = [x for x in p.units if x.ex and not x.hidden and x.c.cls == "FIRES"]
            for x in s.pick_upto(p, "strike", u.k("A_STRIKEPKG"), "STRIKE PACKAGE: ready up to %d of your exhausted FIRES cards (%%d chosen)." % u.k("A_STRIKEPKG"), pool, lambda x: "Ready %s" % x.c.name, "Ready none"):
                x.ex = False; s.say("STRIKE PACKAGE:", x.c.name, "readies.")
        elif k == "A_STRIKEPKG":
            for x in sorted([x for x in p.units if x.ex and not x.hidden and x.c.cls == "FIRES" and x.c.atk], key=lambda x: -x.c.atk)[:u.k("A_STRIKEPKG")]: x.ex = False; s.say("STRIKE PACKAGE:", x.c.name, "readies.")
        if k == "A_RIPOSTE":
            printed_name = u.c.action_name("to each Exhausted enemy Frontline", "RIPOSTE")   # BREAK THE ASSAULT on the trial card
            for x in [x for x in o.front() if x.ex and not x.hidden and x.c.cap]: s.say(printed_name + ":", x.c.name, "takes %d damage." % u.k("A_RIPOSTE")); s.hit_unit(o, x, u.k("A_RIPOSTE"))
        if k == "A_PARALYZE" and s.is_human(p):   # printed: "EXHAUST up to 2 enemy cards" (face-up, ready enemy Capabilities, as for the bot)
            pool = [x for x in o.units if not x.ex and not x.hidden and x.c.cap]
            for x in s.pick_upto(p, "paralyze", u.k("A_PARALYZE"), "PARALYSIS: exhaust up to %d enemy cards (%%d chosen)." % u.k("A_PARALYZE"), pool, lambda x: "Exhaust %s" % x.c.name, "Exhaust none"):
                x.ex = True; s.say(x.c.name, "is paralyzed (exhausted).")
        elif k == "A_PARALYZE":
            for x in sorted([x for x in o.units if not x.ex and not x.hidden and x.c.cap], key=lambda x: -(x.c.atk + s.unit_value(x)))[:u.k("A_PARALYZE")]: x.ex = True; s.say(x.c.name, "is paralyzed (exhausted).")
        if k == "A_PIN":
            p.isr -= s.R["pin_isr"]
            for _ in range(u.k("A_PIN")):
                tg = [x for x in o.front() if not x.hidden and x.c.cap and not x.pin]
                if not tg: break
                x = s.decide(p, "target", "PIN which enemy Frontline card?", [(s.pin_value(x), x.c.name, x) for x in tg])
                x.ex = True; x.pin = True; s.say(x.c.name, "is PINNED until the end of the round.")
        if k == "A_COMPROMISE": p.isr -= s.R["comp_isr"]; s.compromise(p, u.k("A_COMPROMISE"), u.c.name)
        if k == "A_OVERWATCH":
            s.gain_isr(p, u.k("A_OVERWATCH")); ex = [x for x in p.units if x.ex and x is not u and not x.hidden and any(x.k(q) for q in s.SUPPORT_KEYS)]
            if ex: x = s.decide(p, "target", "Ready which Supporter?", [(s.unit_value(x), x.c.name, x) for x in ex]); x.ex = False; s.say(x.c.name, "readies.")
        if k in ("A_REPAIR", "A_BASEFIX") and (k == "A_BASEFIX" or s.tr("sust_fm")):   # trial WRENCH · FIELD MAINTENANCE (your other cards) and RAILHEAD · BASE REPAIR (your Bases)
            n = u.k(k); pool = [(x.dmg + 0.2 * s.unit_value(x), x.c.name, x) for x in p.units if x.dmg and not x.hidden and x is not u] if k == "A_REPAIR" else [(b.dmg + 2.5, "the Base " + b.name, b) for b in p.bases if b.dmg and not b.dev]
            x = s.decide(p, "target", "RECOVER %d damage on which %s?" % (n, "of your other cards" if k == "A_REPAIR" else "of your Bases"), pool); x.dmg = max(0, x.dmg - n); s.say(s.who(p), "repairs", (x.name if isinstance(x, Base) else x.c.name) + ".")
        if k == "A_REARM":   # trial ARMING STATION · REARM AND REFUEL: ready up to n Exhausted cards with an ATTACK line; each one's next attack this round gets +1 ATK (does not stack)
            pool = [x for x in p.units if x.ex and x is not u and not x.hidden and (x.c.atk or x.k("HIJACK_ATK"))]
            pick = s.pick_upto(p, "rearm", u.k("A_REARM"), "REARM AND REFUEL: ready up to %d of your Exhausted cards that have an ATTACK line (%%d chosen)." % u.k("A_REARM"), pool, lambda x: "Ready %s" % x.c.name, "Ready none") if s.is_human(p) else s.rearm_pick(p, u, pool)   # the bot: rearm_pick() (bot_sust rule 2: cards with a target first)
            for x in pick: x.ex = False; x.boost = True; s.say("REARM AND REFUEL:", x.c.name, "readies; its next attack this round gets +1 ATK.")
        if k == "A_NEWEQ": s.new_equipment(p, u.k("A_NEWEQ"))   # trial FIELDING TEAM · NEW EQUIPMENT
        if k == "A_PRINT" and s.tr("sust_rebuild"):   # trial FORGEWORKS · REBUILD: choose first, then pay 2 Supply and put 1 damage on this card (never the damage that would destroy it)
            pool = [x for x in p.ash if x.cap and x.gi < 3 and (not s.R.get("bot_sust", 0) or s.is_human(p) or s.rebuild_ok(p, x))]; c = s.decide(p, "target", "REBUILD: put which Generation I or II Capability from your Ash Heap into your hand?", [(x.cost + x.atk, x.name, x) for x in dict.fromkeys(pool)])
            s.pay(p, 2); u.dmg += 1; p.ash.remove(c); p.hand.append(c); s.say(u.c.name, "rebuilds", c.name, "into", s.who(p) + "'s hand (2 Supply, 1 damage on %s)." % u.c.name)
        if k == "A_REPAIR" and not s.tr("sust_fm"):
            n = u.k("A_REPAIR"); pool = [(x.dmg + 0.2 * s.unit_value(x), x.c.name, x) for x in p.units if x.dmg and not x.hidden] + [(b.dmg + 2.5, "the Base " + b.name, b) for b in p.bases if b.dmg and not b.dev]
            x = s.decide(p, "target", "Remove %d damage from which card or Base?" % n, pool); x.dmg = max(0, x.dmg - n); s.say(s.who(p), "repairs", (x.name if isinstance(x, Base) else x.c.name) + ".")
        if k == "A_BRIEF":
            p.isr -= 1; ex = [x for x in p.units if x.ex and x is not u and not x.hidden and x.c.atk]
            x = s.decide(p, "target", "Ready which card? It gets +1 ATK this round.", [(s.unit_value(x) + x.c.atk, x.c.name, x) for x in ex]); x.ex = False; x.fresh = True; s.say(x.c.name, "readies with the commander's intent: +1 ATK.")
        if k == "A_SCAN":
            h = [x for x in o.units if x.hidden]
            if h and s.is_human(p) and len(h) > 1: h = [s.decide(p, "target", "SCAN: reveal which enemy Hidden card?", [(0, "Reveal " + s.hidden_label(o, x), x) for x in h])]   # printed: "REVEAL 1 enemy Hidden card"
            if h: s.reveal(o, h[0], forced=True)
            s.gain_isr(p, 2)
        elif k == "A_SPOTLIGHT":
            tg = [x for x in o.units if not x.hidden and x.c.cap and not x.spot]
            t = s.decide(p, "target", "Spotlight which enemy card?", [(s.unit_value(x) + x.c.conc + (1 if x.row == "R" else 0), x.c.name, x) for x in tg])
            if t: t.spot = True; s.say(t.c.name, "is spotlighted.")
            if u.k("SPOT_ISR"): s.gain_isr(p, u.k("SPOT_ISR"))   # HIGH WATCH (RD-153 (4))
        elif k == "A_SPOOF":
            p.isr -= u.c.action_isr("SPOOF"); s.gain_isr(o, -2); tg = [x for x in o.cls_units("INTEL", "C2") if not x.ex]
            if tg and s.is_human(p) and len(tg) > 1: tg = [s.decide(p, "target", "SPOOF: exhaust which enemy Intelligence or C2 card?", [(0, "Exhaust %s" % x.c.name, x) for x in tg])]   # printed: "EXHAUST 1 enemy INTEL or C2 card"
            if tg: tg[0].ex = True; s.say(tg[0].c.name, "is exhausted.")
        elif k == "A_INJECT":
            p.isr -= 1; s.gain_isr(o, -2); et = [t for t in o.track if t["t"] < 3]; mt = [t for t in p.track if t["kind"] == "op" and t["t"] > 1]
            if s.is_human(p):   # printed: "ADVANCE or DELAY 1 track card by 1": every legal card and direction, on either side
                ch = [(0, s.track_label(q, t, d, asked=p), (t, d)) for q in (o, p) for t in q.track for d in (-1, 1) if s.may_move(t, d)]
                if ch:
                    t, d = s.decide(p, "target", "INJECT: move which Mission Track card 1 round, and which way?", ch); t["t"] += d
                    s.say_track_move(o if t in o.track else p, t, d)
                    if t["t"] <= 0: s.advanced_to_h_hour(o if t in o.track else p, t)
            elif et: et[0]["t"] += 1; s.say_track_move(o, et[0], 1)
            elif mt: mt[0]["t"] -= 1; s.say_track_move(p, mt[0], -1, released_words="name")
        elif k == "A_HIJACK":
            drones = [x for x in o.units if not x.hidden and (x.c.tags & {"DRONE", "ROBOT"}) and x.c.atk]
            strongest = lambda: max(drones, key=lambda drone: drone.c.atk)
            p.isr -= 1; d = s.chosen_or(p, "%s: take control of which enemy DRONE or ROBOT?" % u.c.name, drones, strongest)
            tg = [x for x in o.units if x is not d and not x.hidden and x.c.cap] or [d]
            most_worth = lambda: max(tg, key=s.unit_value)
            t = s.chosen_or(p, "%s deals its ATK to which enemy card?" % d.c.name, tg, most_worth); s.say(d.c.name, "is hijacked and fires on", t.c.name + "."); d.ex = True; s.hit_unit(o, t, d.c.atk)
        elif k == "A_MALWARE":
            if s.person_targets(p): p.isr -= 1; s.degrade_chosen_base(p, u.c.name, 2)
            else: p.isr -= 1; b = max(o.bases, key=lambda b: b.sup); b.sup = max(0, b.sup - 2)
            if u.c.keys.get("CYBER"): s.raid(p, u.c.keys["CYBER"], u.c.name)
            else: s.lose_hf(o, u.c.keys["A_MALWARE"], u.c.name)
        elif k == "A_SITREP":
            s.draw(p, 1); ex = s.sitrep_pool(p, u)
            if ex: x = s.decide(p, "target", "Ready which card?", [(s.unit_value(x) + x.c.atk, x.c.name, x) for x in ex]); x.ex = False
        elif k == "A_RETRANS" and s.R.get("retransmit_hhour", 0) == 2: s.retransmit_choose_one(p)
        elif k == "A_RETRANS" and s.R.get("retransmit_hhour", 0):
            s.retransmit(p, may_decline=s.R["retransmit_hhour"] == 3); s.gain_isr(p, 1)
        elif k == "A_RETRANS":
            mt = [t for t in p.track if t["kind"] == "op" and t["t"] > 1]
            if s.is_human(p):   # printed: "ADVANCE 1 friendly Mission Track card by 1" (any kind; one already at 1 round has nowhere to go)
                mt = [t for t in p.track if t["t"] > 1]
                if len(mt) > 1: mt = [s.decide(p, "target", "RETRANSMIT: advance which of your Mission Track cards 1 round?", [(0, s.track_label(p, t, -1), t) for t in mt])]
            if mt: s.say_track_move(p, mt[0], -1, released_words="name" if s.is_human(p) else None); mt[0]["t"] -= 1
            s.gain_isr(p, 1)
        elif k == "A_UPLINK": s.dig(p, 3)
        elif k == "A_PREDICT": p.isr -= 1; s.dig(p, 3)
        elif k == "A_PRINT" and not s.tr("sust_rebuild"):
            s.pay(p, 2); pool = [c for c in p.ash + p.discard if c.cap and c.gi < 3]; c = s.decide(p, "target", "Return which card?", [(x.cost + x.atk, x.name, x) for x in dict.fromkeys(pool)])
            (p.ash if c in p.ash else p.discard).remove(c); u2 = Unit(c, "R"); u2.spent = 2; p.units.append(u2); s.say(c.name, "returns to the Rear Area.")
        elif k.startswith("INF_"):
            p.isr -= 1; p.units.remove(u); p.track.append(dict(c=u.c, t=(u.c.timer or 2), kind="inf", dmg=u.dmg, op=k, dis=u.c.keys.get("DISRUPT", 0), n=u.c.keys[k], sab=u.c.keys.get("SABOT", 0))); s.say(u.c.name, "slips onto the Mission Track.")
        if any(x.k("AITEMPO") for x in p.units) and not p.fl.get("tempo"): p.fl["tempo"] = 1; again = True
        return again
    def take_action(s, p):
        opts = s.attack_options(p) + s.ability_options(p) + s.effect_options(p)
        if not s.is_human(p): opts = [o for o in opts if o[0] > 0.15]
        opts.append((0.1, "Pass", None))
        ch = s.decide(p, "action", "Operations, round %d: choose an action. You have %d Supply and %d ISR." % (s.round, p.sup(), p.isr), opts)
        if ch is None: s.say(s.who(p), "passes."); return False
        s.one_act(p.i)   # Sprint 4 sust_onereact: this action, for the one-Reaction rule
        if ch[0] == "attack": s.do_attack(p, ch)
        elif ch[0] == "effect": s.play_effect(p, ch[1])
        elif ch[0] == "ab":
            if s.do_ability(p, ch[1], ch[2], len(ch) > 3 and ch[3]): s.one_end(); return s.take_action(p) or True
        s.one_end()
        return True
    # ------------------------------------------------------------ the round's printed steps, told beside the log
    def step_begins(s, number, player=None):
        """Tell the listener (on_event) that printed sub-step `number` of ROUND_STEPS begins, for `player` where each player plays it.
        An event beside the log, never a line in it; silent in the bot's look-ahead copies and when nobody listens."""
        s.step_ends()
        if not s.on_event or getattr(s, "_la", False): return
        step = ROUND_STEPS[number - 1]; who = "" if player is None else ", " + player.name
        event = dict(step, kind="step", round=s.round, player=None if player is None else player.i, player_name=None if player is None else player.name)
        s.open_step = dict(event, before=s.what_both_sides_see())
        s.on_event("Round %d. %s, step %d: %s%s." % (s.round, step["phase"], step["in_phase"], step["name"], who), event)
    def step_ends(s):
        """The step told last is over: tell its account, if it has one (STEP_ACCOUNTS), from what both sides can see."""
        step = getattr(s, "open_step", None); s.open_step = None
        if not step or not s.on_event or getattr(s, "_la", False) or step["number"] not in s.STEP_ACCOUNTS: return
        account = getattr(s, s.STEP_ACCOUNTS[step["number"]])
        s.tell_account(step, account(step, step["before"], s.what_both_sides_see()))
    def tell_account(s, step, text):
        """What the game did in one step, as a plain sentence beside the log. It may name only what both sides can see."""
        if not s.on_event or getattr(s, "_la", False): return
        event = dict((key, value) for key, value in step.items() if key != "before"); event.update(kind="step_account", text=text)
        s.on_event(text, event)
    def what_both_sides_see(s):
        """The open table, for the step accounts: each side's Homefront, ISR, Supply, rows and damage; a face-down card by its place only."""
        def label(unit): return "a Hidden card" if unit.hidden else unit.c.name
        return [dict(hf=side.hf, isr=side.isr, supply=side.sup(), rows=dict((unit.uid, (unit.row, label(unit))) for unit in side.units),
                     damage=dict((unit.uid, (unit.dmg, label(unit))) for unit in side.units if not unit.hidden)) for side in s.P]
    STEP_ACCOUNTS = {4: "arrange_account", 8: "replenish_account", 10: "recover_account", 13: "concepts_and_conditions_account"}   # step 1 tells its own (discard_and_draw)
    def names_or_none(s, names): return ", ".join(names) if names else "none"
    def arrange_account(s, step, before, after):
        side = s.P[step["player"]]; was, now = before[side.i]["rows"], after[side.i]["rows"]
        moved_up = [now[uid][1] for uid in now if now[uid][0] == "F" and was.get(uid, ("F",))[0] != "F"]
        moved_back = [now[uid][1] for uid in now if now[uid][0] == "R" and was.get(uid, ("R",))[0] != "R"]
        rows = "Frontline: %s. Rear Area: %s." % tuple(s.names_or_none([now[uid][1] for uid in now if now[uid][0] == row]) for row in ("F", "R"))
        if not moved_up and not moved_back: return "%s: rows unchanged. %s" % (side.name, rows)
        return "%s: moved up %s; moved back %s. %s" % (side.name, s.names_or_none(moved_up), s.names_or_none(moved_back), rows)
    def replenish_account(s, step, before, after):
        sides = ["%s: ISR %d to %d, Supply %d to %d" % (side.name, before[side.i]["isr"], after[side.i]["isr"], before[side.i]["supply"], after[side.i]["supply"]) for side in s.P]
        return "; ".join(sides) + ". Bases ready."
    def recover_account(s, step, before, after):
        side = s.P[step["player"]]; was, now = before[side.i]["damage"], after[side.i]["damage"]
        removed = ["%d from %s" % (was[uid][0] - now[uid][0], now[uid][1]) for uid in now if uid in was and was[uid][0] > now[uid][0]]
        if not removed: return "%s: no damage removed." % side.name
        return "%s: damage removed, %s, for %d Supply." % (side.name, ", ".join(removed), before[side.i]["supply"] - after[side.i]["supply"])
    def concepts_and_conditions_account(s, step, before, after):
        lost = ["%s: Homefront %d to %d" % (side.name, before[side.i]["hf"], after[side.i]["hf"]) for side in s.P if after[side.i]["hf"] != before[side.i]["hf"]]
        return "; ".join(lost) + "." if lost else "Nothing happened: no Concept or Condition worked at this Assessment."
    # ------------------------------------------------------------ the round
    def discard_and_draw(s, player):
        """Command, step 1: discard any cards you do not want, then draw up to the hand size. Its account gives counts only: a card
        discarded may be shuffled into a new Main Force in the same step, and what an enemy draws is never named."""
        s.step_begins(1, player); discarded = 0
        while player.hand:
            dis = [(0.6 if (not c.cap and c.sub != "Reaction" and not (s.KEEP & set(c.keys)) and (not s.req_ok(player, c) or s.effect_value(player, c) < 0) and len(player.hand) >= 4) or (c.cap and c.gi > 1 and s.keep_price(player, c) > player.sup()) else -1, "Discard %s (%s)" % (c.name, c.kind()), c) for c in dict.fromkeys(player.hand)]   # an upgrade card the bot cannot pay for goes (keep_price: bot_sust rule 8)
            x = s.decide(player, "discard", "Command, round %d: discard any cards you do not want before you draw back to %d." % (s.round, s.R["hand"]), dis + [(0, "Keep the rest and draw", None)])
            if x is None: break
            player.hand.remove(x); player.discard.append(x); discarded += 1
        for c in ([c for c in player.hand if c.cap and c.gi > 1 and c.cost > player.sup() >= s.keep_price(player, c)] if s.R.get("bot_sust", 0) and not s.is_human(player) else []): s.ev(player, "BOT:KEEP UPGRADE:" + c.name)   # rule 8: kept, where the old rule would discard it
        kept = len(player.hand); s.draw(player, max(0, s.R["hand"] + (1 if player.concept == "NEXUS" else 0) + s.start_card(player) - len(player.hand)))
        s.tell_account(s.open_step or {}, "%s: discarded %d; drew %d." % (player.name, discarded, len(player.hand) - kept))
    def draw_together(s, order):
        """Rule command_together 1 (the lead, drafts entries J item 3 and L (d)): both players draw, the Active Player first, before
        either does Force Posture; then each does Force Posture (reveal, deploy, upgrade), the Active Player first."""
        s.phase = "Command"
        for player in order: s.discard_and_draw(player); player.drew_in_round = s.round
    def command(s, p):
        R = s.R; o = s.opp(p); s.phase = "Command"
        if getattr(p, "drew_in_round", 0) != s.round: s.discard_and_draw(p)
        p.lift = sum(1 if b.dev else 2 for b in p.bases) + sum(u.k("LIFT") for u in p.units if not u.hidden) + (R["lift_round"] - 4 if R.get("lift_round", 0) else 0); fl = getattr(p, "fl_next", 0); p.fl_next = 0; used = [False]; pused = [False]   # Patch 15: LIFT (FARP's THROUGHPUT)
        def discount():  # FORWARD STOCKS (old), DELIVER on a card in play, PREPOSITIONED STOCKS on the Mission Track: the first deploy or upgrade of the phase
            if used[0]: return 0
            return fl + max([u.k("DELIVER") for u in p.units if not u.hidden] + [0]) + (2 if s.cond(p, "E_PREPO") and not s.tr("sust_prepo") else 0)
        s.step_begins(2, p)
        for u in [u for u in p.units if u.hidden and u.c.cap]:  # reveal for free timing in Command (still pays the cost)
            rc = 0 if getattr(u, "paid", False) else u.c.cost
            if getattr(u, "paid", False) and not s.is_human(p): continue   # a flipped card stays face down until it acts
            if p.sup() >= rc and s.decide(p, "deploy", "Reveal your Hidden %s now by paying %d Supply?" % (u.c.name, rc), [(1, "Reveal it", 1), (0, "Keep it Hidden", 0)]): s.pay(p, rc); u.hidden = False; u.spent = getattr(u, "spent", 0) + rc; s.say(s.who(p), "reveals", u.c.name + ".")
        s.step_begins(3, p)
        if s.R.get("withdraw", 0): p.wd_round = []; p.relief = 0   # trial withdraw (AW): names withdrawn this round; withdraw_refund 4's discount
        while p.lift > 0 or any(c.cap and c.keys.get("AIRDROP") for c in p.hand):
            pre = 2 if s.tr("sust_prepo") and not pused[0] and s.cond(p, "E_PREPO") else 0   # trial PREPOSITIONED STOCKS: your first deploy each Command phase costs 2 less (not upgrades)
            opts = []; disc = discount(); reserve = sum(u.c.ready for u in p.units if u.ex and not u.hidden) * 0.5
            for c in dict.fromkeys(p.hand):
                if s.R.get("withdraw", 0) and s.wd_blocked(p, c): continue   # trial withdraw (rules audit M2): not back onto the table this round
                if p.lift <= 0 and not (c.cap and c.keys.get("AIRDROP")): continue  # out of Lift: only an AIRDROP card can still deploy
                if c.cap and c.keys.get("FLAGSHIP") and any(u.c.name == c.name for u in p.units): continue   # FLAGSHIP: one in play per player
                if c.cap:
                    cost = max(0, c.cost - disc - pre)
                    host = s.up_hosts(p, c)
                    for u in (host if s.is_human(p) else (sorted(host, key=lambda u: (-u.c.cost, -u.dmg))[:1] if s.R.get("upgrade_fix", 1) else host[:1])):   # a person may upgrade any eligible card; the bot picks the host that makes the upgrade cheapest (fix 14 Nov)
                        d = max(0, c.cost - u.c.cost - disc - (s.R.get("maint", 0) if any(x.k("MAINT") for x in p.units if not x.hidden) else 0))   # Patch 15: WRENCH's MAINTENANCE
                        if s.tr("sust_fielding"): d = max(min(d, 1), d - sum(x.k("FIELDING") for x in p.units))   # trial FIELDING TEAM · FIELDING: upgrades cost 1 less (at least 1)
                        if p.sup() >= d: opts.append((3 + c.cost, "Upgrade %s to %s (pay %d Supply, %d Lift)" % (u.c.name, c.name, d, s.lift_need(("up", c))), ("up", c, u, d)))
                    if c.keys.get("UPGRADE_ONLY"): pass   # a flagship arrives only as an upgrade of a card already in play
                    elif getattr(p, "relief", 0) and p.sup() >= max(min(cost, 1), cost - p.relief):   # withdraw_refund 4: relief in place (never below 1 because of it)
                        cr = max(min(cost, 1), cost - p.relief); opts.append((2 + c.cost * 0.3 + (c.atk * 0.2) + (0.8 if c.keys.get("CONVOY") else 0) - (1.5 if p.sup() - cr < reserve else 0) - (0.6 if len(p.units) >= 8 else 0), "Deploy %s (%d Supply, %d less: relief, %d Lift): %s" % (c.name, cr, cost - cr, s.lift_need(("dep", c)), c.stats()), ("dep", c, cr)))
                    elif p.sup() >= cost: opts.append((2 + c.cost * 0.3 + (c.atk * 0.2) + (0.8 if c.keys.get("CONVOY") else 0) - (1.5 if p.sup() - cost < reserve else 0) - (0.6 if len(p.units) >= 8 else 0), "Deploy %s (%d Supply, %d Lift): %s" % (c.name, cost, s.lift_need(("dep", c)), c.stats()), ("dep", c, cost)))
                    elif not s.is_human(p) and len(p.units) < 7 and not c.keys.get("UPGRADE_ONLY"): opts.append((0.7, "", ("hide", c)))
                    if s.is_human(p) and not c.keys.get("UPGRADE_ONLY"): opts.append((0, "Deploy %s face down as a Hidden card (0 Supply, %d Lift)" % (c.name, s.lift_need(("hide", c))), ("hide", c)))
                elif s.is_human(p) or (not s.req_ok(p, c) and c.sub != "Reaction" and len(p.front()) < R["front_limit"] and s.dist() <= 2 and not any(u.hidden and not u.c.cap for u in p.units)):
                    opts.append((0.5, "Deploy %s face down as a decoy (0 Supply, 1 Lift)" % c.name, ("hide", c)))
            if p.lift <= 0: opts = [o for o in opts if o[2][0] == "dep"]
            if s.R.get("table_cap", 0) and s.table_room(p) <= 0: opts = [o for o in opts if o[2][0] not in ("dep", "hide")]   # trial table_cap (AW): at the limit no deployment (AIRDROP included); upgrades still
            if s.R.get("withdraw", 0) and p.lift > 0: opts += s.withdraw_options(p)   # trial withdraw (AW)
            if not opts: break
            if R.get("lift_tank", 0): opts = [o for o in opts if o[2][0] not in ("dep", "up", "hide") or s.lift_need(o[2]) <= p.lift]   # Sprint 4 lift_tank: only what the Lift left can carry (as the Lift harness filtered it)
            ch = s.decide(p, "deploy", "Command, round %d: deploy or upgrade. You have %d Supply, %d Lift left." % (s.round, p.sup(), p.lift), opts + [(0.6, "Done deploying", None)])
            if ch is None: break
            if ch[0] == "wd": p.lift -= 1; s.withdraw(p, ch[1]); continue
            c = ch[1]; p.hand.remove(c)
            p.lift -= s.lift_need(ch)   # 1 (0 for an AIRDROP deploy), or with lift_tank n, n for a tank card
            if ch[0] == "dep":
                s.pay(p, ch[2]); used[0] = used[0] or disc > 0; nu = Unit(c, "R"); nu.spent = ch[2]; p.units.append(nu); rl = max(0, c.cost - disc - pre) - ch[2] if getattr(p, "relief", 0) else 0
                pused[0] = pused[0] or pre > 0   # trial PREPOSITIONED STOCKS: used by the first face-up deploy
                if getattr(p, "relief", 0): p.relief = 0   # withdraw_refund 4: the next face-up deploy uses the discount up
                if rl > 0: s.say(s.who(p), "deploys", c.name, "(relief in place: %d Supply less)." % rl)
                else: s.say(s.who(p), "deploys", c.name + ".")
            elif ch[0] == "up":
                u = ch[2]; s.pay(p, ch[3]); used[0] = used[0] or disc > 0; p.discard.append(u.c); u.c = c; u.dmg = 0; u.spent = getattr(u, "spent", 0) + ch[3]; s.say(s.who(p), "upgrades to", c.name + ".")
            else: p.units.append(Unit(c, "R", hidden=True)); s.stats["hidden"] += 1; s.say(s.who(p), "deploys a card face down.")
    def lift_need(s, ch):   # Sprint 4: the Lift a deploy, upgrade or face-down card takes: 1 (an AIRDROP deploy 0), as released; rule lift_tank n: a tank card (LIFT_TANKS) takes n, by deploy, face down or upgrade
        if ch[0] == "dep" and ch[1].keys.get("AIRDROP"): return 0
        if ch[0] == "hide" and s.R.get("lift_tank_hidden", 0): return 1   # rule lift_tank_hidden 1 (drafts entry A): a card played face down takes 1 Lift, tank or not, so its Lift does not name it
        return s.R["lift_tank"] if s.R.get("lift_tank", 0) and ch[1].cap and ch[1].name in LIFT_TANKS else 1
    def up_hosts(s, p, c, hidden=False):
        """The cards in play that c can upgrade (its printed Upgrades From line). hidden=True lists the face-down ones instead (for the screen's reasons)."""
        if c.gi <= 1: return []
        return [u for u in p.units if u.hidden == hidden and u.c.cap and u.c.gi == c.gi - 1 and (((c.up_cls == "*" or u.c.cls == c.up_cls) and (not c.up_tags or bool(c.up_tags & u.c.tags))) if (c.up_cls and s.R.get("up_tag", 1)) else (u.c.cls == c.cls and (u.c.air == c.air or "HELO" in c.tags or c.cls in ("SUST", "INTEL", "C2", "M2"))))]
    def arrange(s, p):
        s.step_begins(4, p); lim = s.R["front_limit"]
        if s.is_human(p):
            while True:
                opts = [(0, "Move %s%s back to the Rear Area" % ("Hidden " if u.hidden else "", u.c.name), u) for u in p.front()] + ([(0, "Move %s%s up to the Frontline" % ("Hidden " if u.hidden else "", u.c.name), u) for u in p.rear()] if len(p.front()) < lim else [])
                u = s.decide(p, "arrange", "Arrange your rows. Frontline holds %d. Frontline Strength now %d." % (lim, s.strength(p)), opts + [(1, "Done arranging", None)])
                if u is None: return
                u.row = "R" if u.row == "F" else "F"
        def fv(u):
            if u.hidden: return 1.2 if not u.c.cap else 0.4
            c = u.c; return (u.k("HOLD") * 1.5 + (2 if c.range == "Close" and c.atk else 0) + u.k("ROUT") + u.k("OBSTACLE") * 2 + u.k("SEIZE") * 0.5 + u.k("FIX") * 2.5 + u.k("PURSUIT") + c.surv * 0.4 + c.dur * 0.2 + (1 if u.k("INF_PSYOP") else 0) - (2.5 if c.cls in ("SUST", "C2", "INTEL") else 0) - (1.5 if c.cls == "FIRES" else 0))
        r = sorted(p.units, key=fv, reverse=True)
        for i, u in enumerate(r): u.row = "F" if i < lim and (fv(u) > 0 or i < 1) else "R"
        for u in ([u for u in p.rear() if u.k("ROM")][:max(0, lim - len(p.front()))] if s.R.get("bot_sust", 0) and s.tr("sust_fs") else []):   # bot_sust rule 1: RED BALL forward into a place that would be empty,
            ok = not s.close_threat(p); u.row = "F" if ok else u.row; s.ev(p, "BOT:RED BALL ROW:%s" % ("forward" if ok else "back"))   # unless an enemy Close attacker can reach it this round
    def moves(s, p):
        d = s.dist(); o = s.opp(p); mx = 2 if any(u.k("SEIZE") and u.row == "F" for u in p.units) and not (s.obstacle(o) and not p.fl.get("noobs")) else 1
        out = [0] + [n for n in range(1, mx + 1) if n <= d]
        if s.cond(o, "E_FASCAM"): out = [0]  # SCATTERABLE MINES: the enemy cannot advance
        if getattr(o, "hold_off", 0) == s.round: out = [0]  # Patch 15: the enemy played TACTICAL WITHDRAWAL last round
        if s.cond(o, "E_NAVWAR") and p.isr < s.R.get("navwar", 1): out = [0]  # NAVIGATION WARFARE: advancing costs 2 ISR
        if s.pos[p.i] != (1 if p.i == 0 else s.Z) and not s.R["no_fallback"] and not s.fixed(p): out.append(-1)
        return out
    def fixed(s, p):
        """True if the enemy has a FIX card in its Frontline and the markers are 1 Zone apart or in Contact: p may not fall back."""
        return s.dist() <= 1 and any(u.k("FIX") and u.row == "F" for u in s.opp(p).units)
    def pursue(s, w, l):
        """After l's marker moved back: w follows 1 Zone if it has a PURSUIT card in its Frontline, is not yet in Contact, and l has no OBSTACLE."""
        if s.contact() or not any(u.k("PURSUIT") and u.row == "F" for u in w.units): return
        if s.obstacle(l) and not w.fl.get("noobs"): s.say(s.who(l) + "'s", "OBSTACLE stops the pursuit."); return
        nw = s.cond(l, "E_NAVWAR")
        if nw and w.isr < s.R.get("navwar", 1): return
        if s.is_human(w) and not s.decide(w, "maneuver", "The enemy has moved back. Pursue 1 Zone?" + (" The enemy's %s makes it cost %d ISR (you have %d)." % (s.track_card_name(l, "E_NAVWAR"), s.R.get("navwar", 1), w.isr) if nw else ""), [(1, "Pursue 1 Zone" + (" (pay 2 ISR)" if nw else ""), 1), (0, "Stay", 0)]): return
        if nw: w.isr -= s.R.get("navwar", 1); s.say(s.who(w), "pays %d ISR to pursue under %s." % (s.R.get("navwar", 1), s.track_card_name(l, "E_NAVWAR")))
        s.pos[w.i] += 1 if w.i == 0 else -1; s.say(s.who(w), "pursues 1 Zone." + (" The forces are in Contact." if s.contact() else ""))
    def maneuver(s, p):
        s.step_begins(5, p); mv = s.moves(p); lab = {0: "Hold position", 1: "Advance 1 Zone", 2: "Advance 2 Zones (SEIZE)", -1: "Fall back 1 Zone"}
        if s.cond(s.opp(p), "E_NAVWAR"): lab[1] += " (pay %d ISR)" % s.R.get("navwar", 1); lab[2] += " (pay %d ISR)" % s.R.get("navwar", 1)
        if s.is_human(p) or not s.R["lookahead"] or getattr(s, "_la", False): vals = {m: (0.3 * m if not s.is_human(p) else 0) for m in mv}
        else: base = s.rs("la").random(); vals = {m: s.look_ahead(p, m, base) for m in mv}   # rng_split: the look-ahead's own dice
        m = s.decide(p, "maneuver", "Move your Force Marker. The markers are %d Zone%s apart.%s" % (s.dist(), "" if s.dist() == 1 else "s", " An enemy FIX card stops you falling back." if s.fixed(p) and s.pos[p.i] != (1 if p.i == 0 else s.Z) else ""), [(vals[m], lab[m], m) for m in mv])
        if not m:
            p.fl["held"] = 1
            if s.cond(p, "E_BATTLEPOS"): s.say_hold_position(p)
        if m and m > 0 and s.cond(s.opp(p), "E_NAVWAR"):
            p.isr -= s.R.get("navwar", 1); s.say(s.who(p), "pays %d ISR to move under %s." % (s.R.get("navwar", 1), s.track_card_name(s.opp(p), "E_NAVWAR")))
        if m: s.pos[p.i] += m if p.i == 0 else -m; s.say(s.who(p), "advances %d Zone%s." % (m, "" if m == 1 else "s") if m > 0 else "falls back 1 Zone.")
        if m and s.contact(): s.say("The forces are in Contact.")
        if m < 0: s.pursue(s.opp(p), p)
    def score(s, p):
        o = s.opp(p)
        if s.winner is not None: return 60 if s.winner == p.i else -60
        f = lambda q: q.hf * 1.0 + 0.2 * sum(s.unit_value(u) for u in q.units if not u.hidden) + 0.08 * q.sup() + 0.1 * q.isr - 2.5 * sum(b.dev for b in q.bases) - 0.3 * sum(b.dmg for b in q.bases if not b.dev)
        return f(p) - f(o)
    def look_ahead(s, p, m, base=0.0):
        """Play the rest of the round a few times for one choice of move and score the result. Every choice is tried against the same dice."""
        tot = 0.0; n = s.R.get("la_samples", 2)
        for k in range(n):
            g = copy.deepcopy(s); g.human = None; g.log = None; g.on_event = None; g.on_decide = None; g._la = True; g.rng = random.Random(whole_number_seed(base + k)); q = g.P[p.i]
            if g.rngs: g.rngs = g.new_rngs(base + k)   # rng_split: each sampled future has its own dice, the same for every move tried
            if s.R.get("bot_fair", 0): g.deal_the_unseen_again(p.i, random.Random(whole_number_seed(base + k) + 1))   # Sprint 10, rule bot_fair
            g.pos[q.i] += m if q.i == 0 else -m
            try:
                if q.i == g.first: g.arrange(g.opp(q)); g.maneuver(g.opp(q))
                g.operations(); g.sustainment(); g.assessment()
            except Over: pass
            tot += g.score(q)
        return tot / float(n)
    def operations(s):
        s.phase = "Operations"; order = [s.P[s.first], s.P[1 - s.first]]
        s.step_begins(6)   # placed before BLACKOUT, which runs before the Mission Track today (provisional: where BLACKOUT belongs is a rules question)
        if not s.R.get("ops_start_after_track", 0): s.start_of_operations_abilities(order)
        s.one_act(None, hh=True)   # Sprint 4 sust_onereact: H-Hour, where no one may react
        for p in order:
            for t in list(p.track):
                t["t"] -= 1
                if t["t"] > 0: continue
                s.reach_h_hour(p, t)
        if s.R.get("ops_start_after_track", 0): s.start_of_operations_abilities(order)
        s.one_end()
        s.step_begins(7); passes = 0; i = 0; guard = 0
        while passes < 2 and guard < 80:
            guard += 1; p = order[i % 2]; i += 1
            passes = 0 if s.take_action(p) else passes + 1
    # Rule retransmit_hhour 1 (Sprint 9 round two; the lead's play of 28 Nov, drafts entry B (d)): RETRANSMIT, "ADVANCE 1 friendly
    # Mission Track card by 1", may advance any of your track cards, of any kind and on any space; from space 1 it goes to H-Hour.
    def retransmit(s, player, may_decline=False):
        """RETRANSMIT: advance 1 of your Mission Track cards 1 round. A person chooses among all of them; the bot by bot_retransmit_choice.
        Rule retransmit_hhour 3 (may_decline): "You may ADVANCE": a person is always asked, and may answer "Do not advance a card"."""
        cards = list(player.track)
        if s.is_human(player) and cards and (len(cards) > 1 or may_decline):
            options = [(0, s.track_label(player, entry, -1), entry) for entry in cards]
            if may_decline: options.append((0, "Do not advance a card", None))
            cards = [s.decide(player, "target", "RETRANSMIT: advance which of your Mission Track cards 1 round?", options)]
        elif not s.is_human(player): cards = s.bot_retransmit_choice(player)
        if not cards or cards[0] is None: return
        entry = cards[0]; entry["t"] -= 1; s.say_track_move(player, entry, -1, released_words="name")
        if entry["t"] <= 0: s.advanced_to_h_hour(player, entry)
    def bot_retransmit_choice(s, player):
        """The bot never advances a Condition (that ends it sooner); of its Plans and Operators it advances the one closest to
        H-Hour, and of two equally close the one that cost more. Returns [the card] or []."""
        plans_and_operators = [entry for entry in player.track if entry["kind"] != "cond"]
        if not plans_and_operators: return []
        return [min(plans_and_operators, key=lambda entry: (entry["t"], -entry["c"].cost))]
    def retransmit_worth(s, player):   # how much the bot wants RETRANSMIT beyond its 1 ISR: something it would advance
        if s.R.get("retransmit_hhour", 0) == 2: worth_advancing = bool(s.ready_for_h_hour(player))
        elif s.R.get("retransmit_hhour", 0): worth_advancing = bool(s.bot_retransmit_choice(player))
        else: worth_advancing = any(entry["kind"] == "op" and entry["t"] > 1 for entry in player.track)
        return 0.7 if worth_advancing else 0
    def retransmit_option_words(s):
        if s.R.get("retransmit_hhour", 0) == 2: return "gain 1 ISR, or advance 1 of your Mission Track cards"
        if s.R.get("retransmit_hhour", 0) == 3: return "gain 1 ISR, and you may advance 1 of your Mission Track cards"
        return "advance 1 of your Mission Track cards and gain 1 ISR"
    # Rule retransmit_hhour 2 (Sprint 9 round two, trial v0.10): RETRANSMIT as printed, "Choose one: GAIN ISR 1, or ADVANCE 1
    # friendly Mission Track card by 1 (from space 1 it reaches H-Hour and resolves now)."
    def ready_for_h_hour(s, player):   # the bot's pick under rule 2: its Plan or Operator on space 1, the costlier first; else none
        on_space_one = [entry for entry in s.bot_retransmit_choice(player) if entry["t"] == 1]
        return on_space_one
    def retransmit_choose_one(s, player):
        """A person is always asked: gain 1 ISR, or which track card to advance. The bot advances a Plan or Operator on space 1,
        else gains 1 ISR."""
        if s.is_human(player):
            options = [(0, "GAIN ISR 1", None)] + [(0, s.track_label(player, entry, -1), entry) for entry in player.track]
            question = "RETRANSMIT: Choose one: GAIN ISR 1, or ADVANCE 1 friendly Mission Track card by 1."
            entry = s.decide(player, "target", question, options)
        else: entry = next(iter(s.ready_for_h_hour(player)), None)
        if entry is None: return s.gain_isr(player, 1)
        entry["t"] -= 1; s.say_track_move(player, entry, -1, released_words="name")
        if entry["t"] <= 0: s.advanced_to_h_hour(player, entry)
    # Rule draw_fire 1 (Sprint 9 round two, trial v0.10): DRAW FIRE, "While this card is in your Frontline, enemy attacks on your
    # Frontline must target it. Attacking it costs no ISR." A face-down card has no lines, so it does not draw fire.
    def draws_fire(s, defender, unit):
        return bool(s.R.get("draw_fire", 0)) and unit in defender.units and unit.row == "F" and bool(unit.k("DRAW_FIRE"))
    def draw_fire_words(s, player, unit, kind, target):
        """For a person only (the bot's labels are untouched): the words after an attack option on a card whose DRAW FIRE binds this
        attack (under draw_fire 2, only while the attacker can pay its price, as bound_by_draw_fire decides)."""
        if not s.is_human(player) or kind != "u" or not s.draws_fire(s.opp(player), target): return ""
        if s.R.get("draw_fire", 0) == 2 and s.targeting_price(player, unit, target) > player.isr: return ""
        return ". DRAW FIRE: it must be the target."
    def free_to_attack(s, defender, unit): return s.R.get("draw_fire", 0) == 1 and s.draws_fire(defender, unit)
    def bound_by_draw_fire(s, defender, targets, attacker=None, unit=None):
        """An attack that may target a card with DRAW FIRE must target it (or another) instead of any other Frontline card; one that
        cannot target it is not bound. Rear Area cards and Bases are untouched. Rule draw_fire 2 ("must target it if able"): only
        while the attacker can pay the usual price to target it (targeting_price, before support); else it is not bound."""
        drawing = [target for kind, target in targets if kind == "u" and s.draws_fire(defender, target)]
        if s.R.get("draw_fire", 0) == 2: drawing = [target for target in drawing if s.targeting_price(attacker, unit, target) <= attacker.isr]
        if not drawing: return targets
        return [(kind, target) for kind, target in targets if kind == "b" or target.row != "F" or target in drawing]
    def targeting_price(s, player, unit, target):
        """The ISR this unit pays to target a face-up enemy card before any supporter's CUE: its Concealment (with what adds to it),
        +ranged_isr for a long shot, less SHOOTER for a Fires card (attack_options' own sum)."""
        price = s.tconc(player, s.opp(player), target) + (s.R["ranged_isr"] if unit.c.range != "Close" else 0)
        shooters = [own.k("SHOOTER") for own in player.units if not own.hidden]
        if unit.c.cls == "FIRES": price = max(0, price - max(shooters + [0]))
        return price
    # Rule sead_fires 1 (Sprint 9 round two, trial v0.10): SEAD STRIKE, "Deal DAMAGE 4 to 1 enemy AIR-DEFENSE or SENSOR Capability,
    # or DAMAGE 2 to 1 enemy FIRES Capability (ignoring Frontline protection)."
    def air_defense_or_sensor(s, unit): return unit.c.tags & {"DEFENSE", "AIR-DEFENSE", "SENSOR"}
    def sead_choices(s, player, card):
        heavy = [(4, target) for target in s.legal_targets(player, card, s.air_defense_or_sensor)]
        light = [(2, target) for target in s.legal_targets(player, card, lambda unit: unit.c.cls == "FIRES")]
        return heavy + light
    def sead_strike(s, player, card):
        """A person chooses among every legal target of either kind; the bot takes the first, an AIR-DEFENSE or SENSOR one if any."""
        choices = s.sead_choices(player, card)
        if not choices: return
        if s.is_human(player) and len(choices) > 1:
            question = "%s: Deal DAMAGE 4 to 1 enemy AIR-DEFENSE or SENSOR Capability, or DAMAGE 2 to 1 enemy FIRES Capability." % card.name
            options = [(amount, "Deal DAMAGE %d to %s" % (amount, s.target_label(target)), (amount, target)) for amount, target in choices]
            choices = [s.decide(player, "target", question, options)]
        amount, target = choices[0]; s.strike(player, amount, target, dmg=True)
    def sead_value(s, player, find_enemy):
        if find_enemy(pred=s.air_defense_or_sensor): return 2.0
        if s.R.get("sead_fires", 0) and find_enemy(pred=lambda unit: unit.c.cls == "FIRES"): return 1.4
        return -1
    # Rule collapse_track 1 (Sprint 9 round two, trial v0.10): COLLAPSE OF WILL, "If you have more ISR than the enemy, they lose 1
    # Homefront for each card on your Mission Track (at most 3)."
    COLLAPSE_TRACK_MOST = 3   # the card's "at most 3"
    def collapse_by_track_cards(s, player):
        if player.isr <= s.opp(player).isr: return 0
        return min(s.COLLAPSE_TRACK_MOST, len(player.track))
    def collapse_counted(s, player, card):
        if not s.R.get("collapse_track", 0): return "%s: the ISR gap is %d." % (card.name, player.isr - s.opp(player).isr)
        count = len(player.track); cards = "card" if count == 1 else "cards"
        return "%s: %d ISR against %d, and %d %s on the Mission Track." % (card.name, player.isr, s.opp(player).isr, count, cards)
    def advanced_to_h_hour(s, owner, card_on_track):
        """Rules inject_hhour 1 and retransmit_hhour 1: an ADVANCE moved a card from space 1 to H-Hour, where it resolves at once; no one
        may react at H-Hour."""
        action_in_hand = getattr(s, "act", None); s.one_act(None, hh=True)
        s.say("It reaches H-Hour now."); s.reach_h_hour(owner, card_on_track)
        s.act = action_in_hand   # the action that advanced it goes on
    def reach_h_hour(s, player, entry):
        """A Mission Track card reaches H-Hour: it leaves the track and resolves (an Operator completes its mission)."""
        player.track.remove(entry); c = entry["c"]
        if entry["kind"] == "inf":
            s.say("H-Hour:", s.who(player) + "'s", c.name, "completes its mission."); u = Unit(c, "R"); u.ex = True; u.dmg = entry.get("dmg", 0)
            if s.table_room(player) > 0: player.units.append(u)
            else: player.hand.append(c); s.say("The table is full (%d of %d):" % (len(player.units), s.R["table_cap"]), c.name, "returns to hand instead.")   # trial table_cap (rules audit B2)
            op = entry.get("op", "INF_PSYOP"); o = s.opp(player); s.ev(player, "H:" + op)
            if op == "INF_HIT" and s.R.get("strike_face_up_only", 0): s.strike_as_ruled(player, c, entry["n"])
            elif op == "INF_HIT":
                tg = [x for x in o.units if x.c.cap and (s.R.get("op_anydomain", 1) or "LAND" in x.c.tags)]
                if tg: x = s.mission_target(player, c, tg); s.say(c.name, "strikes", x.c.name if not x.hidden else "a Hidden card", "for %d damage." % entry["n"]); s.hit_unit(o, x, entry["n"])
            elif op == "INF_INTEL": s.gain_isr(player, entry["n"]); s.draw(player, 1); s.say(c.name, "reports in: +%d ISR and a card." % entry["n"])
            elif op == "INF_REVEAL":
                s.gain_isr(player, 2)
                for x in [x for x in o.units if x.hidden][:entry["n"]]: s.reveal(o, x, forced=True)
            elif entry.get("sab"): s.raid(player, entry["sab"], c.name)
            else: s.lose_hf(o, entry.get("n", 2), c.name)
            for _ in range(entry.get("dis", 0)): s.cancel_track(o, c.name)
            s.grayzone(player, c)
            ot = [x for x in s.opp(player).track if x["t"] < 3]
            if ot and entry.get("op", "INF_PSYOP") == "INF_PSYOP": s.delay_an_enemy_track_card(player, c, ot)
            return
        s.say("H-Hour:", s.who(player) + "'s", c.name, ("resolves." if entry["kind"] == "op" else "ends.")); s.ev(player, "H:" + next(iter(c.keys)))
        (player.ash if c.expend else player.discard).append(c); s.resolve(player, c); s.grayzone(player, c)
    def delay_an_enemy_track_card(s, player, operator, can_move):
        """The mission's "DELAY 1 enemy track card", among the enemy cards that can move (never past space 3). A person chooses the
        card when more than one can move (the lead, 13 Dec 2026, drafts entry Q); the bot takes the first, as released."""
        enemy = s.opp(player); chosen = can_move[0]
        if s.is_human(player) and len(can_move) > 1:
            choices = [(0, s.track_label(enemy, waiting, 1, asked=player), waiting) for waiting in can_move]
            chosen = s.decide(player, "target", "%s: delay which enemy Mission Track card 1 round?" % operator.name, choices)
        chosen["t"] += 1; s.say_track_move(enemy, chosen, 1, released_words=None)
    def start_of_operations_abilities(s, order):
        """BLACKOUT, "at the start of each Operations phase". As released, before the Mission Tracks move; with rule
        ops_start_after_track 1, after both tracks have moved (Rulebook 3.6.5, section 12; backlog F14)."""
        for player in order:
            blackout = max([unit.k("BLACKOUT") for unit in player.units if not unit.hidden] + [0])
            if not blackout: continue
            enemy = s.opp(player); enemy.isr = max(0, enemy.isr - blackout)
            s.say(s.who(player) + "'s BLACKOUT: the enemy loses %d ISR." % blackout)
    def sustainment(s):
        s.phase = "Sustainment"; R = s.R; fs = s.tr("sust_fs"); r0 = set(u.uid for q in s.P for u in q.units if not u.ex) if fs else ()   # trial FORWARD SUPPORT: who was Ready at the start of Sustainment
        s.step_begins(8)
        for p in s.P:
            o = s.opp(p); s.gain_isr(p, R["isr_income"] + (1 if sum(1 for u in o.units if not u.hidden) - sum(1 for u in p.units if not u.hidden) >= 2 else 0) - s.dust_walls())
            for u in p.units:
                if u.k("CONVOY"): s.add_supply(p, u.k("CONVOY"))
            for b in p.bases: b.sup = min(b.stock(), b.sup + b.restock()); b.ex = False
            if s.tr("sust_rail"): s.rail_transfer(p)   # trial RAILHEAD · RAIL TRANSFER, checked at restock
        for p in s.P:
            s.step_begins(9, p)
            free = 1 if s.own_half(p) else 0; m2 = p.ben == "SPEARHEAD"; reactor = p.has("REACTOR"); rom = sum(u.k("ROM") for u in p.units) if not fs else s.fs_left(p, r0)   # trial: RED BALL's FORWARD SUPPORT n (n+1 forward)
            if s.R.get("sust_trial", 0): s.sust_lines(p)   # trial: LATHE and FORGEWORKS · PREDICTIVE MAINTENANCE, VITTLES · AIRLIFT (beside the ADVANTAGE lines, before readying)
            ex = sorted([u for u in p.units if u.ex and not u.hidden and not u.pin], key=lambda u: -(s.unit_value(u) + u.c.atk)); paid = []; fb = {}   # a PINNED card does not ready at this Recovery
            for u in [u for u in p.units if not u.hidden and (u.k("ADV_DRAW") or u.k("ADV_SUPPLY"))]:
                if s.adv(p): s.say(s.who(p) + "'s", u.c.name + ": ADVANTAGE."); s.draw(p, u.k("ADV_DRAW")); s.add_supply(p, u.k("ADV_SUPPLY")); s.ev(p, "ADVANTAGE")
            rfon = s.tr("sust_refit"); rf = sum(x.k("REFIT") for x in p.units) if rfon else 0; rq = {}   # trial ARMING STATION · REFIT: face up, Ready or not; 1 card each
            for u in ex:
                cost = 0 if reactor and not u.k("REACTOR") else u.c.ready
                if cost and free and u.row == "F": cost = 0; free = 0
                elif cost and m2 and u.c.cls == "M2": cost = 0; m2 = False
                elif cost and rom > 0 and (fs or u.c.cls == "M2" or u.c.air) and not (fs and s.is_human(p)):   # trial FORWARD SUPPORT: any card (a person picks which, below)
                    cost -= 1; rom -= 1; farp = next((x.c.name for x in p.units if x.k("ROM")), "ARMING STATION")
                    if cost == 0: s.say(s.who(p) + "'s", farp, "readies", u.c.name, "for 1 less Supply (free).")
                rfx = 1 if cost and rf > 0 and (u.c.atk or u.k("HIJACK_ATK")) and not s.is_human(p) else 0   # trial REFIT (bot_sust rule 13): the first card in the readying order with an ATTACK line that still costs Supply
                if rfx: cost -= 1; rf -= 1
                if rfx and cost == 0: s.ev(p, "REFIT " + u.c.name); s.say(s.who(p) + "'s REFIT readies", u.c.name, "for 1 less Supply (free).")
                if cost == 0: u.ex = False; continue
                if (fs or rfon) and s.is_human(p): fb[u.uid] = cost   # trial FORWARD SUPPORT and REFIT: the price before them, for the person's picks below   # trial FORWARD SUPPORT: the price before it, for the person's picks below
                if s.is_human(p): paid.append([u, cost, cost < u.c.ready and not (reactor and not u.k("REACTOR"))]); continue   # digital game: asked below, all at once
                if p.sup() < cost:
                    if fs and cost + rfx < u.c.ready: rom += 1   # trial FORWARD SUPPORT: a discount on a card not readied is not used up
                    rf += rfx   # trial REFIT: nor is REFIT's
                    if u.c.air: p.units.remove(u); p.discard.append(u.c); s.say(s.who(p) + "'s", u.c.name, "returns to base (discarded, no Homefront loss).")
                    continue
                keep = 1 if (s.unit_value(u) + u.c.atk >= 3.5 or p.sup() - cost >= 4) else -1
                disc = cost < u.c.ready and not (reactor and not u.k("REACTOR"))
                if s.decide(p, "ready", "Sustainment: ready %s for %d Supply%s? You have %d Supply.%s" % (u.c.name, cost, " (%s: 1 less)" % next((x.c.name for x in p.units if x.k("ROM")), "ARMING STATION") if disc else "", p.sup(), " If you do not, this aircraft returns to base (discarded)." if u.c.air else ""), [(keep, "Pay %d and ready %s" % (cost, u.c.name), u), (0, "Leave it", 0)]): s.pay(p, cost); u.ex = False
                elif u.c.air: p.units.remove(u); p.discard.append(u.c); s.say(s.who(p) + "'s", u.c.name, "returns to base (discarded, no Homefront loss).")
                if fs and u.ex and cost + rfx < u.c.ready: rom += 1   # trial FORWARD SUPPORT: as above, for a card the bot leaves
                if rfx and u.ex: rf += 1   # trial REFIT: as above
                elif rfx: s.ev(p, "REFIT " + u.c.name)
            if paid:   # digital game: the person picks which cards to ready, in any order; aircraft not readied return to base
                fname = next((x.c.name for x in p.units if x.k("ROM")), "ARMING STATION"); air = [x[0].c.name for x in paid if x[0].c.air]
                while True:
                    for x in (paid if fs or rfon else ()):   # trial FORWARD SUPPORT: up to rom of the cards picked cost 1 less; REFIT: up to rf of those with an ATTACK line that still cost Supply, 1 less
                        c1 = fb[x[0].uid] - (1 if fs and rom > 0 else 0); rq[x[0].uid] = 1 if rf > 0 and c1 > 0 and (x[0].c.atk or x[0].k("HIJACK_ATK")) else 0; x[1] = c1 - rq[x[0].uid]
                        if fs: x[2] = rom > 0
                    can = [x for x in paid if p.sup() >= x[1]]
                    if not can: break
                    ch = s.decide(p, "ready_select", "Sustainment: pick the cards to ready. Each costs Supply (shown on the button); you have %d Supply.%s" % (p.sup(), (" Aircraft you do not ready return to base (discarded): %s." % ", ".join(air)) if air else ""),
                                  [(1, "Pay %d and ready %s%s%s" % (x[1], x[0].c.name, " (%s: 1 less)" % fname if x[2] else "", " (REFIT: 1 less)" if rq.get(x[0].uid) else ""), x[0]) for x in can] + [(0, "Done readying", 0)])
                    if not ch: break
                    x = next(y for y in paid if y[0] is ch); s.pay(p, x[1]); ch.ex = False; paid.remove(x)
                    if fs and x[2]: rom -= 1   # trial FORWARD SUPPORT
                    if rq.get(ch.uid): rf -= 1; s.ev(p, "REFIT " + ch.c.name)   # trial REFIT
                    if ch.c.name in air: air.remove(ch.c.name)
                for u, c0, d0 in paid:
                    if u.c.air: p.units.remove(u); p.discard.append(u.c); s.say(s.who(p) + "'s", u.c.name, "returns to base (discarded, no Homefront loss).")
            s.step_begins(10, p)
            rc = max(1, R["recover_cost"] - (R.get("maint", 0) if any(x.k("MAINT") for x in p.units if not x.hidden) else 0))   # Patch 15: WRENCH's MAINTENANCE makes repairs cheaper
            if s.is_human(p) and s.R.get("repair_list", 1):   # digital game (engine v0.17.2, draft entry AS item 5): the person picks from a list of every damaged card, in any order; one press removes 1 damage; same rule and cost (repair_list 0 = the old one-card-at-a-time prompt, for game records made before v0.17.2)
                order = sorted([u for u in p.units if u.dmg and not u.hidden], key=lambda u: -(u.dmg + s.unit_value(u)))
                while p.sup() >= rc:
                    can = [u for u in order if u.dmg and u in p.units and not u.hidden]
                    if not can: break
                    ch = s.decide(p, "ready", "Sustainment: repair your damaged cards. Each repair removes 1 damage for %d Supply (shown on the button); you have %d Supply." % (rc, p.sup()),
                                  [(1 if u.c.dur - u.dmg <= 2 else -1, "Pay %d and remove 1 damage from %s (%d of %d Durability left, %d after)" % (rc, u.c.name, u.c.dur - u.dmg, u.c.dur, u.c.dur - u.dmg + 1), u) for u in can] + [(0, "No more repairs", 0)])
                    if not ch: break
                    s.pay(p, rc); ch.dmg -= 1
            else:
                for u in sorted([u for u in p.units if u.dmg and not u.hidden], key=lambda u: -(u.dmg + s.unit_value(u))):
                    while u.dmg and p.sup() >= rc + (0 if s.is_human(p) else 4) and s.decide(p, "ready", "Recover 1 damage on %s for %d Supply? You have %d Supply." % (u.c.name, rc, p.sup()), [(1 if u.c.dur - u.dmg <= 2 else -1, "Pay and remove 1 damage", 1), (0, "No", 0)]): s.pay(p, rc); u.dmg -= 1
        for p in s.P:
            for u in p.units: u.spot = False; u.over = False; u.fresh = False; u.rl = False; u.rt = False; u.boost = False   # boost: the trial +1 ends with the round
    def assessment(s):
        s.phase = "Assessment"; a, b = s.P
        s.step_begins(11)
        s.stats["contact_rounds"] = s.stats.get("contact_rounds", 0) + (1 if s.contact() else 0)
        if s.contact():
            sa, sb = s.strength(a), s.strength(b)
            if sa == sb: sa += 0.1 * len({u.c.cls for u in a.front() if not u.hidden}); sb += 0.1 * len({u.c.cls for u in b.front() if not u.hidden})
            s.say_battle_position_counted()
            s.say("Frontline contest: %s %d, %s %d." % (s.who(a), s.strength(a), s.who(b), s.strength(b)))
            for h, e, vh, ve in ((a, b, sa, sb), (b, a, sb, sa)):  # count last stands: a contest fought with a marker in its own end Zone
                if s.pos[h.i] == (1 if h.i == 0 else s.Z):
                    bonus = s.R["home_bonus"] or sum(1 for x in h.bases if not x.dev); s.stats["home_contests"] = s.stats.get("home_contests", 0) + 1
                    if vh >= ve: s.stats["home_held"] = s.stats.get("home_held", 0) + 1
                    if vh >= ve and vh - bonus < ve: s.stats["home_saved"] = s.stats.get("home_saved", 0) + 1
            if sa != sb:
                w, l = (a, b) if sa > sb else (b, a); n = s.R["contest_retreat"]
                rt = max([u.k("ROUT") for u in w.units if u.row == "F" and not u.hidden] + [1 if w.fl.get("rout") else 0])
                if rt and (w.fl.get("noobs") or not s.obstacle(l)): n += rt
                if any(u.k("IMMOVABLE") and u.row == "F" and not u.hidden for u in l.units) and s.decide(l, "reaction", "BREAKWATER: NEVER RETREAT. Hold your ground instead of falling back %d Zone(s)?" % n, [(1, "Never retreat: hold", 1), (0, "Fall back", 0)]): n = 0; s.say(s.who(l), "holds the line: NEVER RETREAT.")
                home = 1 if l.i == 0 else s.Z; room = abs(s.pos[l.i] - home); halted = False
                cd = next((c for c in l.hand if "E_STALL" in c.keys and l.sup() >= c.cost and l.isr >= c.isr), None) if s.R.get("stall", 1) else None   # Patch 15 (RD-161, RD-162): STALL cancels the contest's result
                if cd and s.decide(l, "reaction", "%s wins the Frontline contest. Play STALL (%s): cancel the result, so you don't fall back or lose Homefront for it?" % (s.who(w), cd.cost_text()), [(3.0 if room == 0 else 1.2, "Play STALL", 1), (0, "No", 0)]):
                    s.pay(l, cd.cost); l.isr -= cd.isr; l.hand.remove(cd); l.discard.append(cd); s.ev(l, "E_STALL"); s.stats["reactions"] += 1; halted = True
                    s.say(s.who(l), "plays STALL: the enemy's win is cancelled, and it holds its ground.")
                if halted: pass
                elif s.pushed_off(room, n) and s.R["supremacy"]:
                    if room == 0: s.say(s.who(l), "is pushed off the home edge.")
                    s.end(w, "Supremacy: the enemy was driven off its home edge", not s.as_printed())
                if not halted:
                    wanted = n; n = min(n, room); s.pos[l.i] += -n if l.i == 0 else n
                    retreat = s.no_room_words(l) if s.as_printed() and room == 0 else "retreats %d Zone%s." % (n, "" if n == 1 else "s")
                    if 0 < room < wanted and s.R.get("push_off_edge", 0): retreat = s.driven_off_words(wanted, room)
                    s.say(s.who(w), "wins the contest.", s.who(l), retreat); s.lose_hf(l, s.R["contest_hf"], "lost the Frontline contest")
                else: n = 0
                if n: s.pursue(w, l)
                ex = max([u.k("EXPLOIT") for u in w.front() if not u.hidden] + [0])
                if ex and s.winner is None and not halted: s.raid(w, ex, "EXPLOITATION")   # RD-162: STALL cancels the whole result
        s.the_centre(); s.concepts_and_conditions()
        s.step_begins(14); wc = s.R["war_cost"] + (1 if s.R.get("escalate", 0) and s.round >= s.R["escalate"] else 0)   # ESCALATION: the cost of war rises late in the war
        for p in s.P: p.hf -= wc
        s.say("The cost of war: each side loses %d Homefront (%s %d, %s %d)." % (wc, a.name, a.hf, b.name, b.hf))
        for p in s.P: s.tick(p)
        s.step_begins(15)
        if s.as_printed(): s.check_for_the_end()
        else: s.check_for_the_end_as_released()
        s.endq = []
        for p in s.P:
            p.fl = {}
            for u in p.units: u.pin = False   # PIN ends with the round; the card is still exhausted, and readies at the next Recovery as usual
            if s.R["forced_discard"] and p.hand: p.discard += p.hand; p.hand = []
        if s.R["forced_discard"]: s.say("Both players discard their hands.")
    def driven_off_words(s, wanted, room):   # push_off_edge: the one line for a retreat longer than the Zones left
        return "must retreat %d Zone%s and has %d: it is driven off its home edge." % (wanted, "" if wanted == 1 else "s", room)
    def pushed_off(s, room, retreat):
        """The loser of the contest leaves the Terrain. As released, only from its own home Zone; with rule push_off_edge 1, also
        when it must retreat more Zones than it has left (Rulebook 3.6.5, section 10; the lead, drafts entry J item 4; backlog F15)."""
        return room == 0 or (bool(s.R.get("push_off_edge", 0)) and retreat > room)
    def check_for_the_end_as_released(s):
        """Assessment, step 5, as released (rule as_printed 0): a win met in steps 1 to 4 has already ended the game."""
        first, second = s.P; wins = {q[0].i for q in s.endq if q[1].startswith("Devastation")}
        for p in s.P:
            if all(x.dev for x in p.bases): wins.add(1 - p.i)
            if p.hf <= 0: wins.add(1 - p.i)
        if len(wins) == 1 and min(first.hf, second.hf) > 0: w = s.P[wins.pop()]; s.end(w, "Devastation: both Bases destroyed", True)
        if wins or s.round >= s.R["last"]:
            if first.hf == second.hf: s.end(None, "Both sides exhausted: a draw", True)
            how = "Homefront collapse" if min(first.hf, second.hf) <= 0 else ("Higher Homefront" if wins else "Higher Homefront after round %d" % s.round)
            s.end(first if first.hf > second.hf else second, how, True)
    WIN_CONDITIONS = (("Homefront collapse", "Homefront collapse"), ("Devastation", "Devastation: both Bases devastated"),
                      ("Supremacy", "Supremacy: the enemy was driven off its home edge"))   # section 1, in its order: the name, and the result's words
    def win_conditions_met(s, player):
        """Section 1, at the check for the end: the enemy's Homefront is 0 or less; both enemy Bases are devastated; the enemy lost the
        Frontline contest at its own end of the route in this Assessment."""
        enemy = s.opp(player); supremacy = any(entry[0] is player and entry[1].startswith("Supremacy") for entry in s.endq)
        true_now = (enemy.hf <= 0, all(base.dev for base in enemy.bases), supremacy)
        return [name for (name, _), met in zip(s.WIN_CONDITIONS, true_now) if met]
    def what_each_side_met(s, met):
        return "; ".join("%s met %s" % (player.name, " and ".join(met[player.i]) or "no win condition") for player in s.P)
    def check_for_the_end(s):
        """Assessment, step 5, as printed (section 1; rule as_printed 1): the only place the game is decided. If one side meets a win
        condition, it wins. If both do, more Homefront wins (a Pyrrhic victory); equal Homefront is a Stalemate, or a Protraction in
        the last round. After the last round with none met, more Homefront wins; equal is a Protraction. The step tells what was weighed."""
        met = [s.win_conditions_met(player) for player in s.P]; weighed = s.what_each_side_met(met)
        if not any(met) and s.round < s.R["last"]: return s.tell_the_check("No win condition met; play goes on.")
        winner, words = s.result_as_printed(met)
        s.tell_the_check("%s. %s. %s." % (weighed, s.spoken(winner, "win", "wins") if winner else "A draw", words))
        s.result = s.result_as_data(met, winner)
        s.end(winner, "%s (%s)" % (words, weighed), True)
    def result_as_printed(s, met):
        """Who wins at the check for the end, and the result's words (section 1, with the lead's names for equal Homefront)."""
        qualified = [player for player in s.P if met[player.i]]; last_round = s.round >= s.R["last"]
        if len(qualified) == 1: return qualified[0], s.decisive(dict(s.WIN_CONDITIONS)[met[qualified[0].i][0]])
        more, less = sorted(s.P, key=lambda player: -player.hf); score = "%d to %d" % (more.hf, less.hf)
        if more.hf != less.hf and qualified:
            return more, "Higher Homefront: a Pyrrhic victory; %s more Homefront, %s" % (s.spoken(more, "have", "has"), score)
        if more.hf != less.hf: return more, "Higher Homefront after round %d: %s more Homefront, %s" % (s.round, s.spoken(more, "have", "has"), score)
        if not qualified: return None, "Protraction: equal Homefront after round %d, %s" % (s.round, score)
        if s.side_that_met_more(met): return s.side_that_met_more(met), s.more_win_conditions_words(met, score)
        if last_round: return None, "Protraction: both sides qualify on equal Homefront, %s, in round %d" % (score, s.round)
        return None, "Stalemate: both sides qualify on equal Homefront, %s" % score
    # Sprint 7: the result as data, and in plain words from no side's point of view (the contract, section 2)
    MET_CODE = {"Homefront collapse": "homefront", "Devastation": "devastation", "Supremacy": "supremacy"}
    def result_as_data(s, met, winner):
        codes = [[s.MET_CODE[name] for name in met[player.i]] for player in s.P]; kind = s.result_kind(met)
        if kind in ("decisive", "pyrrhic"): reason = codes[winner.i][0]
        else: reason = "points" if kind == "points" or not any(met) else None
        names = s.neutral_names()
        return dict(kind=kind, winner=None if winner is None else winner.i, reason=reason, met=codes, round=s.round,
                    homefront=[player.hf for player in s.P], names=names, words=s.result_words(kind, winner, codes, names))
    def result_kind(s, met):
        qualified = [player for player in s.P if met[player.i]]; equal = s.P[0].hf == s.P[1].hf
        if len(qualified) == 1: return "decisive"
        if not equal: return "pyrrhic" if qualified else "points"
        if not qualified: return "protraction"
        if s.side_that_met_more(met): return "pyrrhic"   # the loser also met a win condition (RD-278; drafts entry C, reading (b))
        if s.round >= s.R["last"]: return "protraction"
        return "stalemate"
    def neutral_names(s):   # each side by its Concept; "(south)" and "(north)" when both play the same one, as the page names them
        concepts = [player.concept for player in s.P]
        if concepts[0] != concepts[1]: return concepts
        return [concepts[0] + " (south)", concepts[1] + " (north)"]
    def what_was_met(s, codes, names):
        """What each win condition met says about the other side: whose Homefront fell, whose Bases, who was driven off."""
        facts = []
        for seat in (0, 1):
            enemy = s.P[1 - seat]; enemy_name = names[1 - seat]
            if "homefront" in codes[seat]: facts.append(s.homefront_fell(enemy_name, enemy.hf))
            if "devastation" in codes[seat]: facts.append("both Bases of %s were devastated" % enemy_name)
            if "supremacy" in codes[seat]: facts.append("%s was driven off its home edge" % enemy_name)
        return "; ".join(facts)
    def homefront_fell(s, name, homefront):   # the real number, as the comparison and `homefront` give it
        if homefront < 0: return "%s's Homefront fell below 0 (to %d)" % (name, homefront)
        return "%s's Homefront fell to %d" % (name, homefront)
    def result_words(s, kind, winner, codes, names):
        homefront = [player.hf for player in s.P]; score = "%d to %d" % (max(homefront), min(homefront))
        facts = s.what_was_met(codes, names); facts = facts[0].upper() + facts[1:] + "." if facts else ""
        if kind == "decisive":
            loser = names[1 - winner.i]
            return "%s wins a decisive victory. %s %s met no win condition." % (names[winner.i], facts, loser)
        if kind == "pyrrhic" and homefront[0] == homefront[1]:   # rule more_conditions_win 1: equal Homefront, more win conditions
            counted = "%d to %d" % (len(codes[winner.i]), len(codes[1 - winner.i]))
            return "%s wins a Pyrrhic victory on more win conditions, %s. %s Both sides met a win condition on equal Homefront, %s." % (
                names[winner.i], counted, facts, score)
        if kind == "pyrrhic":
            return "%s wins a Pyrrhic victory. %s Both sides met a win condition; %s has more Homefront, %s." % (names[winner.i], facts, names[winner.i], score)
        if kind == "points":
            return "%s wins on Homefront after round %d. Neither side met a win condition; %s has more Homefront, %s." % (names[winner.i], s.round, names[winner.i], score)
        if kind == "stalemate": return "The game is a Stalemate. %s Both sides met a win condition on equal Homefront, %s." % (facts, score)
        if facts: return "The game is a Protraction. %s Both sides met a win condition on equal Homefront, %s, in round %d." % (facts, score, s.round)
        return "The game is a Protraction. Neither side met a win condition, and Homefront is equal, %s, after round %d." % (score, s.round)
    # Rule more_conditions_win 1 (Sprint 9 round two; ruled by the lead on 28 Nov 2026, drafts entry C, ruling 2; on for the trial, off as
    # released until his word for a publish): both sides met a win condition on equal Homefront, and one met more: a Pyrrhic victory.
    def side_that_met_more(s, met):
        """With rule more_conditions_win 1: the side that met more of the three win conditions when both met one; else None."""
        if not s.R.get("more_conditions_win", 0) or not all(met) or len(met[0]) == len(met[1]): return None
        return max(s.P, key=lambda player: len(met[player.i]))
    def more_win_conditions_words(s, met, score):
        winner = s.side_that_met_more(met); loser = s.opp(winner)
        return "More win conditions: a Pyrrhic victory; %s more win conditions, %d to %d, on equal Homefront, %s" % (
            s.spoken(winner, "meet", "meets"), len(met[winner.i]), len(met[loser.i]), score)
    def decisive(s, words):   # the lead (drafts entry E): a win by a win condition against a side that met none
        name, _, detail = words.partition(": ")
        return "%s: a decisive victory%s" % (name, "; " + detail if detail else "")
    # Sprint 10 (N15), rule log_words: the log says what happened, in the person's own words (off as released, whose log is unchanged)
    def say_exhausted(s, owner, unit):   # said before the card turns, so only a card that was Ready is named; a face-down card stays unnamed
        if not s.R.get("log_words", 0) or unit.ex: return
        whose = "your" if owner.name == "You" else owner.name + "'s"
        s.say("%s is exhausted." % (unit.c.name if not unit.hidden else "A Hidden card in %s %s" % (whose, "Frontline" if unit.row == "F" else "Rear Area")))
    def held_back_words(s, side):   # TACTICAL WITHDRAWAL: "the enemy can't advance its Force Marker next round"
        if s.R.get("log_words", 0): return s.spoken(side, "can't advance your Force Marker next round.", "can't advance its Force Marker next round.")
        return "%s can't advance its Force Marker next round." % s.who(side)
    def no_room_words(s, side):   # the loser of the Frontline contest at its own end of the route
        if s.R.get("log_words", 0) and side.name == "You": return "have no Zone left to retreat into."
        return "has no Zone left to retreat into."
    # Sprint 16 (package 26a, faults F35 and F36, drafts entry O), still behind log_words: the log says every DELAY and ADVANCE of
    # a Mission Track card, and says BATTLE POSITION's +2 at the Frontline contest that counts it, not at Maneuver.
    def say_track_move(s, owner, entry, rounds, released_words="whose"):
        """A card or a Concept benefit moved a Mission Track card 1 round (never the round's own countdown). With log_words: whose
        card, which card and which way, every time. As released: the line it had, with whose card ("whose"), without ("name"), or none."""
        way = "is %s 1 round." % ("delayed" if rounds > 0 else "advanced")
        if s.R.get("log_words", 0) and rounds > 0 and entry["kind"] == "cond": way = way[:-1] + ": it lasts 1 round longer."   # the lead: "when a delay extends a card"
        if s.R.get("log_words", 0) or released_words == "whose": s.say(s.who(owner) + "'s", entry["c"].name, way)
        elif released_words == "name": s.say(entry["c"].name, way)
    def battle_position_counts(s, side):   # "In a round your Force Marker does not move, your Frontline gets +2 Frontline Strength"
        return s.cond(side, "E_BATTLEPOS") and side.fl.get("held")
    def say_hold_position(s, side):   # at Maneuver: the card can still leave the track before the contest, so no +2 is promised
        if s.R.get("log_words", 0): return s.say(s.spoken(side, "hold position.", "holds position."))
        s.say(s.who(side), "holds position: BATTLE POSITION gives +2 Frontline Strength this round.")   # the released line, word for word
    def say_battle_position_counted(s):   # at the Frontline contest, for each side whose Strength counts the +2
        if not s.R.get("log_words", 0): return
        for side in [side for side in s.P if s.battle_position_counts(side)]:
            card = s.track_card_name(side, "E_BATTLEPOS")
            if side.name == "You": s.say("%s: your Frontline gets +2 Frontline Strength in this contest, as you held position this round." % card)
            else: s.say("%s: %s's Frontline gets +2 Frontline Strength in this contest, as it held position this round." % (card, side.name))
    def spoken(s, player, you_say, others_say): return "%s %s" % (player.name, you_say if player.name == "You" else others_say)   # "You win"
    def tell_the_check(s, text):   # the account of step 15, through the step-account event (as_printed only)
        step = getattr(s, "open_step", None)
        if step: s.tell_account(step, text)
    def the_centre(s):
        """Assessment, step 2: if only one marker has reached the centre Zone, the other player loses 1 Homefront."""
        s.step_begins(12)
        if s.R["centre"]:
            c = (s.Z + 1) / 2.0; ha, hb = s.pos[0] >= c, s.pos[1] <= c
            if ha != hb:
                w = s.P[0] if ha else s.P[1]
                if s.as_printed(): s.the_center_as_printed(w); return
                s.say(s.who(w), "holds the centre of the route.")
                if s.cond(s.opp(w), "E_NARR"): s.say("STRATEGIC NARRATIVE: no Homefront is lost for the centre.")
                else: s.lose_hf(s.opp(w), s.R["centre"], "the enemy holds the centre")
    def the_center_as_printed(s, holder):
        """Step 12's line with rule as_printed: who loses, and whose Force Marker alone has reached the center (American spelling)."""
        other = s.opp(holder); lost = s.R["centre"]
        if s.cond(other, "E_NARR"):
            narrative = next(entry["c"].name for entry in other.track if "E_NARR" in entry["c"].keys)
            return s.say("%s loses no Homefront for the center: its %s is in effect." % (s.who(other), narrative))
        told = "%s loses %d Homefront: only %s's Force Marker has reached the center." % (s.who(other), lost, s.who(holder))
        s.lose_hf(other, lost, "the enemy holds the centre", told=told)
    def concepts_and_conditions(s):
        """Assessment, step 3: the Concepts and Conditions that work at Assessment."""
        s.step_begins(13)
        for p in s.P:
            o = s.opp(p)
            if p.ben == "SPECTRUM" and p.isr >= o.isr + s.R.get("spec_gap", 3): s.lose_hf(o, 1 + (1 if s.R.get("spec_zero", 0) and o.isr <= 0 else 0), "DECISION ADVANTAGE")
            if s.cond(p, "E_PSYOP"): s.lose_hf(o, 1, "PSYOP CAMPAIGN")
            if s.cond(p, "E_INFOADV") and p.isr >= o.isr + s.R.get("infoadv_gap", 1): s.lose_hf(o, 1, "INFORMATION ADVANTAGE")
    def play(s):
        try:
            for p in s.P: s.draw(p, 0)
            while True:
                s.round += 1; s.say("--- Round %d. %s is the Active Player. ---" % (s.round, s.P[s.first].name)); order = [s.P[s.first], s.P[1 - s.first]]
                if s.R.get("command_together", 0): s.draw_together(order)
                for p in order: s.command(p)
                for p in order: s.phase = "Command"; s.arrange(p); s.maneuver(p)
                s.operations(); s.sustainment(); s.assessment(); s.first = 1 - s.first
        except Over: pass
        s.step_ends()
        s.say("Game over:", ("a draw" if s.winner == -1 else s.P[s.winner].name + " wins") + ".", s.how)
        return s.winner
    # ------------------------------------------------------------ what a player may see
    def track_card_face(s, waiting):   # Sprint 10 (N15): what the card reader needs to draw a Mission Track card as printed
        card = waiting["c"]
        return dict(timer=card.timer, card_type="Operator" if waiting["kind"] == "inf" else card.kind())
    def view(s, pid):
        def unit(u, own):
            if u.hidden and not own: return dict(uid=u.uid, name="Hidden card", cls="", gen="", atk="", dmg=0, dur=0, surv=0, conc=0, ex=False, hidden=True, lines=["A face-down card. Attacking it costs %d extra ISR." % s.R["hidden_isr"]])
            c = u.c; return dict(uid=u.uid, name=c.name, cls=c.cls, gen=c.gen, atk=("ATK %d %s" % (c.atk, c.range)) if c.atk else "", atkn=c.atk, range=c.range, dmg=u.dmg, dur=c.dur, surv=c.surv, conc=c.conc, ex=u.ex, hidden=u.hidden, spot=u.spot, pin=u.pin, cap=c.cap,
                             lines=c.lines() if c.cap else ["Decoy: " + c.name], id=c.id, ready=c.ready, cost=c.cost, hf=c.hf, tags=" ".join(sorted(c.tags)), sub=c.sub)
        def side(p, own):
            return dict(name=p.name, concept=p.concept, benefit=p.con["text"] if s.R["concepts"] else "Concept benefits are switched off for balancing.", hf=p.hf, sup=p.sup(), isr=p.isr, hand_count=len(p.hand), deck=len(p.mf), ie=len(p.ie), discard=len(p.discard), ash=len(p.ash), marker=s.pos[p.i], strength=s.strength(p), lift=p.lift, span=s.span(p),
                        bases=[dict(uid="b:" + b.name, name=b.name, kind=b.kind, conc=b.t()["conc"], restock=b.restock(), sup=b.sup, stock=b.stock(), dmg=b.dmg, dur=b.t()["dur"], surv=s.tsurv(p, b, True), dev=b.dev, ex=b.ex) for b in p.bases],
                        front=[unit(u, own) for u in p.front()], rear=[unit(u, own) for u in p.rear()],
                        track=[dict(name=t["c"].name, space=t["t"], text=t["c"].text(), kind=t["kind"], id=t["c"].id, cls=t["c"].cls, **s.track_card_face(t)) for t in p.track],
                        hand=[dict(name=c.name, kind=c.kind(), cls=c.cls, gen=c.gen, cost=c.cost_text(), stats=c.stats(), text=c.text(), id=c.id, cap=c.cap, lines=c.lines(), costn=c.cost, isrn=c.isr, atkn=c.atk, range=c.range, surv=c.surv, dur=c.dur, conc=c.conc, hf=c.hf, timer=c.timer, tags=" ".join(sorted(c.tags)), sub=c.sub, ready=c.ready) for c in p.hand] if own else [])
        me = s.P[pid]
        v = dict(round=s.round, last=s.R["last"], phase=s.phase, Z=s.Z, contact=s.contact(), limit=s.R["front_limit"], terrain=s.terrain, rule=TERRAIN[s.terrain]["text"], you=side(me, True), bot=side(s.opp(me), False), log=list(s.log or [])[-120:])
        if s.R.get("table_cap", 0) or s.R.get("withdraw", 0):   # trial (AW): the page's "Cards on the table 7 / 10" counter and Withdraw button
            v.update(table_cap=s.R.get("table_cap", 0), withdraw=s.R.get("withdraw", 0), withdraw_refund=s.R.get("withdraw_refund", 0), withdraw_fix=s.R.get("withdraw_fix", 0)); v["you"]["table"] = len(me.units); v["bot"]["table"] = len(s.opp(me).units)
        return v
