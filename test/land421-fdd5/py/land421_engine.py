"""Land 4.2.1: the rules module (Sprint 17, packages 2a-1 to 3a: the loader, the fight, guards, Responses, the Bases, the
rest of the round: Hide, reveal, Withdraw, arranging and maneuver, the Frontline contest, ON STATION, Recover, Supremacy;
attachments and upgrades: an Enabler carried by a Capability or a Base, alternate profiles, Upgrade in Command; and the
Effects: the Mission Track and its countdown, the one Response outside an attack, Actions and activated Abilities; and
the remaining lines: Operators and their missions, Air Cover before removal, Homefront prevention, N15 moving your own marker back, the
attached and support lines, and attaching a card already in play).

A game of the lead's Land 4.2.1 trial, played from Rulebook 3.5 with "Rules for these lists" (Start_here.md) over it and
Trial_rules.md over both, and the authors' answers (answers/Land_421_Answers.md) over the studio's questions. The class
Land421Game inherits the released Game of merged_engine.py and adds the 4.2.1 rules beside it; the released file is not
edited, so the live game is the same game. Cards are named by card code (T01), never by title. Every rule read between the
sources is a named entry in RULES_421, so the other reading is a one-line change. Card lines not built yet are inert
(BUILT_KEYWORDS names the keywords that work). Python 3.8.
"""
import csv
import itertools
import os
import random
import re
import sys

LAND421_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_DIR = os.path.dirname(LAND421_DIR)
MERGED_DIR = os.path.join(REPO_DIR, "03. Beta 3.5 (Current Development)", "L. Merged Baseline (3.5 + Gemini)")
DATA_DIR = os.path.join(LAND421_DIR, "data")
if MERGED_DIR not in sys.path:
    sys.path.insert(0, MERGED_DIR)
import merged_engine  # noqa: E402  (the released engine; imported, never edited)

# The 4.2.1 rules table. The numbers are Rulebook 3.5's (page 1, 2, 6, 8); the readings carry their source.
RULES_421 = dict(
    homefront=20,                  # 3.5 p.1
    isr_start=4,                   # 3.5 p.1
    isr_cap=10,                    # 3.5 p.8 (the released name, read by the inherited gain_isr)
    hand_size=5,                   # 3.5 p.1, p.2
    second_player_extra_card=1,    # 3.5 p.1: "The second player draws one extra card at setup"
    zones=5,                       # 3.5 p.1, Open Plain
    front_limit=4,                 # 3.5 p.1, Open Plain
    field_limit=10,                # 3.5 p.3; authors' sheet Q4, Default A: the page 3 table is an example, no sub-limits
    terrain_isr=2,                # 3.5 p.1, Open Plain
    fewer_positions_isr=1,         # 3.5 p.8: plus 1 if you occupy at least two fewer field positions
    last_round=8,                  # 3.5 p.8
    tactical_reach=3,              # 3.5 p.6: Tactical is 0 to 3 Zones
    ranged_price_extra=1,          # 3.5 p.6: Tactical or Theater, Concealment plus 1
    fire_support_zones=3,          # P03, R05: "within 3 Zones"
    fire_support_needs_land=1,     # P03 "against Land", R05 "against a Land target"
    fire_support_only_if_it_adds=1,  # lane reading of "Use only SUPPORT lines that apply" (3.5 p.6): 0 lets it add nothing
    air_only_frontline_screens=0,  # 4.2.1 (T-4 to T-11); 1 is the 4.2 rule
    intelligence_support="int_supporter",  # authors' sheet Q3, Default A: a supporter of Class INT; "observer" is B
    midpoint_is_own_side=1,       # lane reading: "on your side of the midpoint" (3.5 p.8) includes the middle Zone
    bot_discards=0,                # lane reading: the first-legal bot keeps its hand in Command step 1
    war_cost=1,                    # 3.5 p.8
    objective_loss=1,              # 3.5 p.8
    reshuffle_hf=1,                # 3.5 p.2 (the released name, read by the inherited draw)
    instant_end=0,                 # the released name, read by the inherited end
    # package 2a-2: guards, the Response window, after the exchange, the Bases and victory
    guard_from_either_row=1,       # answers 2 (still with the lead): a guard in either row; 0: only from the target's row
    hub_needs_theater_or_flank=("T02",),  # 3.5 p.11 table, answers 1: the Hub needs Theater, or FLANK in Contact
    degraded_base_is_target=0,     # lane reading: a Degraded permanent Base has nothing left to lose (3.5 p.8, p.11)
    degrade_isr=3,                 # 3.5 p.8; answers 16
    degrade_free_ready=1,          # 3.5 p.8 "ready one card"; answers 16 "one surviving friendly field card"
    degraded_supply="cap",         # lane reading of "It holds 5 Supply" (3.5 p.8): Supply above 5 is lost; "set" puts it at 5
    forward_base_lift_next_command=1,  # answers Part 4 p: T04's Lift from the first Command after it is deployed
    next_attack_bonuses="add",     # answers 11 (still with the lead): bonuses to one next attack add up; "largest" keeps one
    cooperation_award="once_per_player_round",  # answers 10 (still with the lead); read when P13 is built (package 3)
    # package 2a-3: the rest of the round
    hide_lift=1,                   # 3.5 p.2: "Each choice costs 1 Lift"; Hide is "face down for 0 Supply"
    withdraw_lift=1,               # 3.5 p.2, the same table
    withdraw_any_state=1,          # lane reading: p.2 sets no limit of row, readiness or Contact on Withdraw; 0: ready only
    hidden_attack_isr=2,           # 3.5 p.6: "pay 2 extra ISR to turn it up"
    hidden_attack_supporters=0,    # lane reading: a Hidden target shows no type (answers d), so no SUPPORT line can be
                                   # checked against it at declaration; 1 lets the supporters whose lines need no target join
    ambush_atk=1,                  # 3.5 p.6: "add 1 ATK for the ambush"
    contest_home_bonus=3,          # 3.5 p.8: "Add 3 at your own home end"
    contest_loss=1,                # 3.5 p.8: "The loser loses 1 Homefront"
    rout_extra_zones=1,            # 3.5 p.8: "ROUT forces a second Zone"
    forward_base_in_contest=0,     # lane reading (2a-2's question): an FOB sits in the Base Area, not the Frontline, so it
                                   # adds no Strength and no Class to the contest (3.5 p.8, p.11); 1 counts it as a card there
    obstacle_from_either_row=1,    # lane reading: "the loser has OBSTACLE" (3.5 p.2, p.8) names no row; 0: Frontline only
    sustainment_card_class="SUST",  # lane reading of "a friendly Sustainment card" (M42): a card of Class SUST
    hidden_card_is_aircraft=0,     # lane reading: a Hidden card shows no tags (answers d) and owes no ON STATION
    recover_supply_per_damage=2,   # 3.5 p.8 step 4
    # package 2b: attachments and upgrades
    attach_lift=1,                 # 3.5 p.3: "Pay the Augment's Deploy cost and 1 Lift once"; p.11 the same for a Base
    carrier_layouts=("Capability",),  # lane reading: "a compatible Capability" (3.5 p.3); a standalone Enabler carries none
    attach_to_hidden=0,            # lane reading: a Hidden card shows no tags (answers d), so no eligibility can be checked
    withdraw_pairs=0,              # lane reading: Withdraw takes "a revealed standalone card" (3.5 p.2); a pair is not one
    pair_homefront="carrier_once",  # 3.5 p.3: "apply the Capability's Homefront loss once"; scope A5: "no more Homefront"
    upgrade_lift=1,                # Start_here: "For an upgrade spend 1 Lift and pay the positive difference in Deploy"
    unfit_attachment_on_upgrade="discard",  # lane reading: an attachment the successor cannot carry goes with the predecessor
    # package 3a: Effects and the Mission Track
    pulse_bases=dict(Space="T02", Maritime="T02", Cyber="T02", Air="T03", Land="T03"),  # 3.5 p.4; answers o
    delay_a_plan_at_three=0,       # answers k (a proposed reading) for N03; lane reading: the same for every DELAY of a Plan
    defended_means_final_defender=1,  # lane reading of "a friendly Capability that defended" (D40): the final defender in
                                      # an exchange; 0 also counts the target a guard stepped in for
    either_side_plays_r10=1,       # lane reading of R10: either player may play it; the Homefront loss only when you defend
                                   # with your marker in the middle Zone; 0: only the defending player may play it
    pointless_responses_offered=0,  # lane reading: a Response Effect whose printed "If" cannot hold now is not offered; 1
                                    # offers it anyway (it then does nothing)
    discount_covers_turn_up=0,     # lane reading of P12 "Your next attack this round costs 2 less ISR": off the price paid
                                   # at declaration; 1 lets what is left of it lower the Concealment paid on turning a card up
    # package 3b: the remaining lines
    paired_operator_may_infiltrate=0,  # lane reading: "Exhaust the Operator ... and place it face up at its timer" (3.5
                                       # p.7) names one card; no source says an attachment goes on the track with it, so a
                                       # paired Operator starts no mission; 1 sends the pair as one entry
    displacement_needs_a_step=1,   # lane reading of N15 "Unless FIX prevents it, move your marker back one Zone": like a
                                   # Response whose "If" cannot hold (pointless_responses_offered), it is offered only when
                                   # the step is possible at placement; 0 offers it anyway (it then does nothing)
    displacement_is_a_move=1,      # lane reading: N15's step is your marker moving this round, so N24's "HOLD 2 if your
                                   # marker has not moved this round" no longer holds; 0 counts only the Command move
    homefront_prevention_copies_add=1,  # lane reading of N16 "Each copy ... can prevent only remaining loss" (Trial_rules):
                                        # a second ready copy may prevent what the first left; 0 lets one copy act per loss
    attacker_prevention_always_applies=1,  # lane reading of R11's Support line under "Use only SUPPORT lines that apply"
                                           # (3.5 p.6): the return is not known at declaration (a guard may step in), so
                                           # it applies to any attack; 0 only when the target has a profile that may hit
    attached_cut_on_turn_up=1,     # lane reading: P02's attached "Reduce targeting ISR by 1" lowers the Concealment and
                                   # range paid at declaration and on turning a Hidden target up; never the 2 extra ISR
)

# Card words that work; every other printed keyword is inert until its package builds it.
BUILT_KEYWORDS = ("TARGET ACQUISITION", "FIRE SUPPORT", "CONTROL", "FLANK", "DEEP FIRES", "SUPPRESS", "GUARD",
                  "INTERCEPT", "JAM", "HOLD", "ROUT", "SEIZE", "FIX", "PURSUIT", "OBSTACLE", "REVEAL", "ON STATION",
                  "DELAY", "ADVANCE", "INFILTRATE")
KEYWORDS = BUILT_KEYWORDS + ("EXPEND",)
FIGHTING_LAYOUTS = ("Capability", "Enabler")
BASE_LAYOUTS = ("Permanent", "Forward")
BATTLE_RESPONSE = "Battle \u2022 Response"
AFTER_EXCHANGE = "Battle \u2022 After exchange"
COMMAND_START = "Command \u2022 Start"
SUSTAINMENT_READY = "Sustainment \u2022 Ready"
ONCE_A_ROUND = "Once per round"
# The printed words a built line is read by (Cards.csv as sent).
REPAIR_WORDS = re.compile(r"remove (\d+) damage from your surviving (\w+) attacker")
DRAW_WORDS = re.compile(r"both combatants take damage in the supported attack, draw (\d+) card")
ATTACKER_WORDS = re.compile(r"against an? (.+?) attacker")
BONUS_WORDS = re.compile(r"next attack this round gains \+(\d+) ATK")
EXTRA_LIFT_WORDS = re.compile(r"Gain (\d+) extra Lift")
TAKE_DAMAGE_WORDS = re.compile(r"Take (\d+) damage")
HOMEFRONT_WORDS = re.compile(r"your opponent loses (\d+) Homefront")
REMOVE_FROM_IT_WORDS = re.compile(r"remove (\d+) damage from it")
GAIN_ISR_WORDS = re.compile(r"Gain (\d+) ISR")
RETURN_HIDDEN_EFFECT = "Return a friendly Hidden Effect to hand"
OPERATIONS_ABILITY = "Operations \u2022 Ability"
EXHAUST_THIS_BASE = "Exhaust this Base"
ALTERNATE_ATTACK = "Battle \u2022 Alternate attack"
WHEN_DEFENDING = "When defending"
DISCARD_HIDDEN_EFFECT = "Discard a friendly Hidden Effect"
PREVENT_WORDS = re.compile(r"prevent the next (\d+) damage this battle")
DEFENDING_BONUS_WORDS = re.compile(r"Gain \+(\d+) ATK while defending")
GUARD_BONUS_WORDS = re.compile(r"Gain \+(\d+) ATK this battle")
ATTACKING_BONUS_WORDS = re.compile(r"Gain \+(\d+) ATK when attacking at (\w+) range")
# package 3a: the Effects' timing stamps and the printed words their rules read (Cards.csv as sent)
EFFECT_KINDS = ("Order", "Plan", "Condition", "Response")
PLACED_KINDS = ("Order", "Plan", "Condition")   # a turn's choice; a Response Effect is played in its own window
TRACK_KINDS = dict(Order="order", Plan="op", Condition="cond", Response="response")   # "cond" as the released draw reads it
OPERATIONS_RESPONSE = "Operations \u2022 Response"
OPERATIONS_ACTION = "Operations \u2022 Action"
REVEAL_AND_DISCARD_HIDDEN_EFFECT = "Reveal and discard a friendly Hidden Effect"
PAY_ISR_WORDS = re.compile(r"Pay (\d+) ISR")
ANY_GAIN_ISR_WORDS = re.compile(r"[Gg]ain (\d+) ISR")
THIS_BATTLE_WORDS = re.compile(r"gains \+(\d+) ATK this battle")
LOSES_HOMEFRONT_WORDS = re.compile(r"loses (\d+) Homefront")
DRAW_CARDS_WORDS = re.compile(r"[Dd]raw (\d+) card")
DISCARD_CARDS_WORDS = re.compile(r"discards? (\d+) card")
PRESS_WORDS = re.compile(r"lose (\d+) Homefront \((\d+) with an attachment\)")
CHOICE_WORDS = re.compile(r"chooses (\d+) Homefront loss or (\d+) damage")
LOSE_ISR_WORDS = re.compile(r"lose (\d+) ISR")
REMOVE_ISR_WORDS = re.compile(r"remove (\d+) enemy ISR")
LESS_ISR_WORDS = re.compile(r"costs (\d+) less ISR")
ADD_SUPPLY_WORDS = re.compile(r"Add (\d+) Supply")
TAKES_DAMAGE_WORDS = re.compile(r"takes (\d+) damage")
UP_TO_DAMAGE_WORDS = re.compile(r"[Rr]emove up to (\d+) damage")
MAY_REMOVE_WORDS = re.compile(r"You may remove (\d+) damage")
COOPERATION_WORDS = re.compile(r"After the first exchange each round where a friendly Capability takes damage and survives, "
                               r"gain (\d+) ISR")
INTELLIGENCE_READY_WORDS = re.compile(r"while you have a ready Intelligence Capability")
INTELLIGENCE_CLASS = "INT"   # "Intelligence" in the printed words is the Class INT (Cards.csv joint_class)
# package 3b: the printed words the remaining lines are read by (Cards.csv as sent)
BEFORE_REMOVAL = "Battle \u2022 Before removal"
WHEN_LOSING_HOMEFRONT = "When losing Homefront"
SUSTAINMENT_RECOVER = "Sustainment \u2022 Recover"
OPERATOR_TAG = "Operator"
PREVENT_HOMEFRONT_WORDS = re.compile(r"Prevent up to (\d+) Homefront loss from one enemy Action or Effect")
ATTACKER_PREVENT_WORDS = re.compile(r"Prevent the next (\d+) damage to the friendly attacker this battle")
TARGETING_CUT_WORDS = re.compile(r"Reduce targeting ISR by (\d+)")
SUSTAINMENT_BONUS_WORDS = re.compile(r"Gain \+(\d+) ATK if a Sustainment card supports this attack or is attached")
SUPPORTERS_BONUS_WORDS = re.compile(r"Gain \+(\d+) ATK with two or more supporters")
STILL_EXHAUSTED_WORDS = re.compile(r"If still exhausted, remove up to (\d+) damage from this card")
MISSION_WORDS = re.compile(r"At H, (.*)")
OPPONENT_ISR_WORDS = re.compile(r"your opponent loses (\d+) ISR")
MISSION_HOMEFRONT_WORDS = re.compile(r"and (\d+) Homefront")
MISSION_REVEAL = "REVEAL a Hidden enemy card if possible"
# Each of the 21 Effect designs, by card code: the rule that plays it, or why it is left out (E10). An Order names the
# method that lists its targets or modes at placement, then the one that resolves it; a Response Effect its side, the
# method that reads its printed "If", and the one that resolves it.
ORDERS = dict(N13=("hidden_enemy_targets", "reveal_then_gain_isr"), P11=("ready_enemy_capabilities", "exhaust_or_lose"),
              P15=("friendly_pairs", "return_the_attachment"), D40=("friendly_defenders", "ready_for_the_next_attack"),
              I40=("false_traffic_targets", "delay_or_exhaust_then_drain"), C41=("mission_update_targets", "advance_or_reveal"),
              N15=("displacement_targets", "move_your_marker_back"))
PLANS = dict(N37="draw_then_discard", P12="reveal_then_cheapen_the_next_attack", P14="offer_the_choice",
             I41="drain_with_a_hidden_effect", S41="restock_and_ready_a_land_capability")
EFFECT_CONDITIONS = dict(C40="control_from_conditions", P13="cooperation_after_the_exchange")   # read where they apply
RESPONSE_EFFECTS = dict(R06=("attacking", "attacks_a_land_capability", "add_atk_this_battle"),
                        R10=("either", "always_applies", "midpoint_homefront_and_draw"),
                        P08=("either", "enemy_combatant_is_paired", "ignore_the_enemy_attachment"),
                        P09=("defending", "always_applies", "intercept_with_another_capability"),
                        P10=("attacking", "attacker_is_land", "add_atk_this_battle"),
                        P16=("defending", "attacker_is_paired", "discard_or_lose_homefront"),
                        P17=("attacking", "attacker_is_paired", "assess_at_the_exchange"))
LEFT_OUT = dict()   # every Effect design now has a rule (package 3b built N15)
# Actions and activated Abilities of cards in play, by the code of the card that prints the line: targets, then resolution.
ACTIONS = dict(N14=("no_target", "gain_isr_and_reveal_a_frontline_card"),
               N22=("other_damaged_land_capabilities", "remove_damage_from_it"),
               P07=("other_damaged_land_capabilities", "remove_damage_from_it"),
               N36=("no_target", "gain_isr_and_cost_homefront"),
               P01=("other_damaged_land_capabilities", "ready_it_and_repair"),
               I42=("from_the_frontline", "start_a_mission"), I43=("from_the_frontline", "start_a_mission"))
ABILITIES = dict(R04=("other_exhausted_capabilities", "ready_another_capability"),
                 I43=("enemy_plans_to_delay", "delay_an_enemy_plan"), I44=("no_target", "gain_isr_by_the_line"))


def effect_rule_of(code):
    """("built", the rule's methods) or ("left out", the reason), for one Effect design by card code (E10)."""
    for table in (ORDERS, PLANS, EFFECT_CONDITIONS, RESPONSE_EFFECTS):
        if code in table:
            return "built", table[code]
    return "left out", LEFT_OUT.get(code, "no rule and no reason given")
# The conditions printed after HOLD, ROUT, SEIZE, FIX and PURSUIT (Cards.csv as sent), each read by a method of the game.
CONDITIONS = (
    (re.compile(r"this card and a friendly (\w+) are on your Frontline"), "with_a_friendly_tag_beside_it"),
    (re.compile(r"while a friendly (.+?) is on your Frontline"), "with_a_friendly_title_on_the_frontline"),
    (re.compile(r"if your marker has not (moved) this round"), "with_the_marker_unmoved"),
    (re.compile(r"while another friendly Frontline card is (Hidden)"), "with_another_hidden_frontline_card"),
    (re.compile(r"if a friendly (Sustainment) card is attached to this unit or on your Frontline"),
     "with_a_sustainment_card_on_the_frontline"),
    (re.compile(r"\bon your (Frontline)"), "on_the_frontline"),
)
CONDITION_WORDS = re.compile(r"\b(while|if|unless|when|on your)\b")
EMPTY_MARKS = ("", "-", "\u2013", "\u2014")
BANDS = ("Close", "Tactical", "Theater")


def number(text):
    """A number as the lead's file prints it; a dash or a blank is 0."""
    text = (text or "").strip()
    return 0 if text in EMPTY_MARKS else int(float(text))


def words_of(text, separator):
    return [word.strip() for word in (text or "").split(separator) if word.strip()]


def keys_of(lines):
    found = {}
    for line in lines:
        found.update(line.keys)
    return found


class Profile:
    """One printed attack: its ATK, its range band, the target types it may hit, and the keywords printed for it alone
    (an Enabler's "Battle \u2022 Alternate attack" line works only with its alternate profile)."""
    def __init__(s, atk, band, targets, keys=None):
        s.atk, s.band, s.targets, s.keys = atk, band, set(targets), dict(keys or {})

    def describe(s):
        return "%d ATK %s against %s" % (s.atk, s.band, " or ".join(sorted(s.targets)))


class Line:
    """One printed line of a card: its timing stamp, its words, its cost and its limit."""
    def __init__(s, stamp, body, cost, limit):
        s.stamp, s.body, s.cost, s.limit = (stamp or "").strip(), (body or "").strip(), cost or "", limit or ""
        s.keys = {}
        for word in KEYWORDS:
            found = re.search(r"\b" + word + r"\b(?: (\d+))?", s.body)
            if found:
                s.keys[word] = int(found.group(1)) if found.group(1) else 1

    def is_support(s):
        return "Support" in s.stamp

    def while_ready(s):
        return s.stamp == "While ready"

    def once_a_round(s):
        return ONCE_A_ROUND in s.limit

    def costs(s):
        """The printed cost parts, as "Exhaust" and "Take 1 damage" in "Exhaust \u2022 Take 1 damage"."""
        return words_of(s.cost, "\u2022")


class Design:
    """One row of the lead's Cards.csv, read by his column names and keyed by card_id."""
    def __init__(s, row):
        s.code, s.title, s.layout = row["card_id"].strip(), row["title"].strip(), row["layout"].strip()
        s.cls, s.tags, s.generation = row["joint_class"].strip(), words_of(row["tags"], "\u2022"), row["generation"]
        s.investment, s.deploy, s.ready = number(row["investment"]), number(row["deploy_or_supply"]), number(row["ready"])
        s.hf, s.dur, s.conc, s.atk = number(row["hf"]), number(row["dur"]), number(row["conc"]), number(row["atk"])
        s.stock, s.gain, s.lift = number(row["stock"]), number(row["gain"]), number(row["lift"])
        s.base_type, s.on_station = row["base_type"].strip(), number(row["on_station"])
        s.header_isr, s.timer, s.pulse = number(row["isr"]), row["timer"].strip(), row["pulse_tag"].strip()
        s.pulse = "" if s.pulse in EMPTY_MARKS else s.pulse
        s.effect_kind = next((tag for tag in s.tags if tag in EFFECT_KINDS), "") if s.layout == "Effect" else ""
        s.domain = next((tag for tag in s.tags if tag in ("Air", "Land")), "")
        s.profile = None
        if s.atk and row["range"].strip() not in EMPTY_MARKS:
            s.profile = Profile(s.atk, row["range"].split()[0], words_of(row["target"], " or "))
        s.printed_lines = [Line(row["stamp"], row["body"], row["cost_1"], row["limit_1"]),
                           Line(row["second"], row["more"], row["cost_2"], row["limit_2"])]
        s.printed_lines = [line for line in s.printed_lines if line.stamp or line.body]
        s.active_lines = s.printed_lines[:1] if s.layout == "Enabler" else list(s.printed_lines)
        s.cap = s.layout in FIGHTING_LAYOUTS   # the released Unit reads .cap and .keys
        s.keys = keys_of(s.active_lines)
        s.read_the_attached_strip(row)

    def read_the_attached_strip(s, row):
        """An Enabler's lower half: where it may ride (eligible), its bonus row, its alternate profile and its attached text
        (3.5 p.15); and any card's upgrade_from, a card ID."""
        s.attachment, s.upgrade_from, s.carried_lines = None, row["upgrade_from"].strip(), []
        s.eligible = words_of(row["eligible"], " or ") if s.layout == "Enabler" else []
        s.atk_delta, s.dur_delta = number(row["atk_delta"]), number(row["dur_delta"])
        s.conc_delta = number(row["conc_delta"])
        strip = s.printed_lines[1:] if s.layout == "Enabler" else []
        s.attached_strip = [line for line in strip if line.stamp != ALTERNATE_ATTACK]
        s.alternate_profile = None
        if number(row["alt_atk"]) and row["alt_range"].strip() not in EMPTY_MARKS:
            alternate_keys = keys_of([line for line in strip if line.stamp == ALTERNATE_ATTACK])
            s.alternate_profile = Profile(number(row["alt_atk"]), row["alt_range"].split()[0],
                                          words_of(row["alt_target"], " or "), alternate_keys)

    def cards(s):
        """The printed cards this card in play is made of: itself (a pair is two)."""
        return [s]

    def support_keys(s):
        found = {}
        for line in s.active_lines:
            if line.is_support():
                found.update(line.keys)
        return found

    def while_ready_keys(s):
        found = {}
        for line in s.active_lines:
            if line.while_ready():
                found.update(line.keys)
        return found

    def profiles(s):
        """The printed attack profile of a card alone (a pair adds the Enabler's alternate profile: Pair.profiles)."""
        return [s.profile] if s.profile else []

    def is_base(s):
        return s.layout in BASE_LAYOUTS

    def is_forward_base(s):
        return s.layout == "Forward"

    def is_decoy(s):
        """"A face-down Effect is a decoy" (3.5 p.2)."""
        return s.layout == "Effect"

    def is_aircraft(s):
        return "Aircraft" in s.tags

    def lines_stamped(s, stamp):
        return [line for line in s.active_lines if line.stamp == stamp]


class Pair(Design):
    """A carrier (a Capability or a Base) with one Enabler under it, read as one card: "Use only the visible bonuses,
    additional profile and text. ... A paired card keeps the recipient's class and tags." (Start_here). The carrier's
    numbers with the bonus row added, its profile with the ATK bonus, the Enabler's alternate profile at its own ATK, and
    the carrier's lines with the attached text. "A bonus alone cannot create an attack profile." (3.5 p.15)"""
    def __init__(s, carrier, attachment):   # overridden whole: built from two cards, not from a row
        s.__dict__.update(carrier.__dict__)
        s.carrier, s.attachment = carrier, attachment
        s.dur, s.conc = carrier.dur + attachment.dur_delta, carrier.conc + attachment.conc_delta
        s.atk = carrier.atk + attachment.atk_delta if carrier.profile else carrier.atk
        s.profile = None
        if carrier.profile:
            s.profile = Profile(s.atk, carrier.profile.band, carrier.profile.targets, carrier.profile.keys)
        s.alternate_profile = attachment.alternate_profile
        s.carried_lines = list(attachment.attached_strip)
        s.active_lines = carrier.active_lines + s.carried_lines
        s.keys = keys_of(s.active_lines)

    def profiles(s):
        """"Choose one profile per exchange." Both are offered; the attacker or the final defender picks one."""
        return [profile for profile in (s.profile, s.alternate_profile) if profile]

    def cards(s):
        return [s.carrier, s.attachment]


def load_designs(path=None):
    """The 63 designs, keyed by card code, from Cards.csv as the lead sends it."""
    with open(path or os.path.join(DATA_DIR, "Cards.csv"), encoding="utf-8-sig", newline="") as handle:
        return {design.code: design for design in map(Design, csv.DictReader(handle))}


def load_rosters(designs, path=None):
    """The forces of Rosters.csv: Initial Entry (entry), Main Force (main) and the two permanent Bases (bases)."""
    rosters = {}
    with open(path or os.path.join(DATA_DIR, "Rosters.csv"), encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            roster = rosters.setdefault(row["concept"], dict(concept=row["concept"], entry=[], main=[], bases=[]))
            roster[row["pile"]] += [designs[row["card_id"].strip()]] * number(row["copies"])
    return rosters


def roster_investment(roster):
    every_card = roster["entry"] + roster["main"] + roster["bases"]
    return sum(design.investment for design in every_card), sum(design.investment for design in roster["bases"])


class PermanentBase(merged_engine.Base):
    """A permanent Base (T02, T03) from its card: Stock, Gain, Lift. Degraded numbers come from the released DEGRADED.
    As a target it reads like a field card: its card (c), its place (the Base Area), never Hidden."""
    row, hidden = "Base", False

    def __init__(s, design):   # overridden whole: the released Base is built from BASE_TYPES by kind
        s.design, s.c, s.name, s.kind = design, design, design.code, design.code
        s.dmg, s.dev, s.ex, s.sup = 0, False, False, design.stock

    def stock(s):   # overridden whole: the card's Stock in place of BASE_TYPES; Degraded as released (5)
        return merged_engine.DEGRADED["stock"] if s.dev else s.design.stock

    def restock(s):   # overridden whole: the card's Gain in place of BASE_TYPES; Degraded as released (1)
        return merged_engine.DEGRADED["restock"] if s.dev else s.design.gain

    def lift_given(s):
        return 1 if s.dev else s.design.lift


class ForwardBase:
    """A Forward Operating Base (T04, B01, B02, B03) in the Base Area: it takes no field position, stores no Supply, and
    leaves play for the Ash Heap when destroyed (3.5 p.11)."""
    row, hidden = "Base", False

    def __init__(s, design, deployed_round):
        s.c, s.name, s.dmg, s.ex, s.deployed_round = design, design.code, 0, False, deployed_round


class Force(merged_engine.Player):
    """A player of 4.2.1: two piles, two permanent Bases set up outside them, Homefront and ISR (3.5 p.1)."""
    def __init__(s, seat, roster, rules, dice):   # overridden whole: the released Player reads CONCEPTS and BASES
        s.i, s.name, s.concept, s.con, s.ben = seat, roster["concept"], roster["concept"], {}, ""
        s.ie, s.mf = list(roster["entry"]), list(roster["main"])
        dice.shuffle(s.ie)
        dice.shuffle(s.mf)
        s.hand, s.discard, s.ash, s.units, s.track = [], [], [], [], []
        s.bases = [PermanentBase(design) for design in roster["bases"]]   # no Concept bonuses (3.5 p.1)
        s.fobs = []   # Forward Operating Bases in play, outside s.bases (they store no Supply)
        s.hf, s.isr = rules["homefront"], rules["isr_start"]
        s.ticks, s.fl, s.lift, s.span_bonus = set(), {}, 0, 0


class Land421Game(merged_engine.Game):
    """A game of Land 4.2.1. Inherits the released helpers (decide, say, ev, draw, pay, gain_isr, dist, end)."""

    def __init__(s, first_roster, second_roster, designs, seed=0, first=None, rules=None, log=False, chooser="first"):
        # overridden whole: the released __init__ builds its players from CONCEPTS, its Bases from BASES, and a scenario
        # chooser: "first" takes the first legal option; "random" any legal option, from its own dice (test games only)
        s.chooser_dice = random.Random("%r chooser" % (seed,)) if chooser == "random" else None
        s.moved_this_round = set()    # seats whose marker moved in this round's Command (N24's HOLD)
        s.R = dict(RULES_421)
        s.R.update(rules or {})
        s.rng, s.rngs, s.seed_given, s.cards = random.Random(seed), None, seed, designs
        s.terrain, s.scenario = "OPEN PLAIN", {}
        s.P = [Force(0, first_roster, s.R, s.rng), Force(1, second_roster, s.R, s.rng)]
        s.Z, s.round = s.R["zones"], 0
        s.pos = [1, s.Z]
        s.first = s.rng.randrange(2) if first is None else first
        s.active = s.first
        s.log = [] if log else None
        s.why, s.info, s.meta, s.endq, s.evl = [{}, {}], 0, [], [], []
        s.on_event = s.on_decide = s.fx = s.human = s.human_pid = s.winner = s.result = None
        s.how, s.phase = "", "Set up"
        s.stats = dict(attacks=0, kills=0, supported=0)
        s.used_this_round = set()     # (round, card, line) for every ONCE / ROUND line used; readying never clears it
        s.next_attack_bonus = {}      # card -> (round, +ATK) for "its next attack this round"
        s.supremacy = set()           # seats that earned Supremacy (the contest is package 2a-3)
        s.advanced_this_round = set()  # seats whose marker went at least one Zone toward the enemy in this round's Command
        s.defended_this_round = set()  # the cards that defended in an exchange this round (D40)
        s.attack_discount = {}         # seat -> (round, ISR) off its next attack this round (P12)
        s.cooperation_awarded = set()  # (round, seat) once P13 has paid (drafts entry H)
        s.joined_this_round = set()    # pairs made in play this round: "Keep the pair in the Rear Area until the next round"
        s.deal_opening_hands()

    # ------------------------------------------------------------ events and small helpers
    def note(s, player, kind, **facts):
        """One step of play into the engine's event log (Game.ev): (round, seat, (kind, facts))."""
        s.ev(player, (kind, facts))

    def events(s, kind):
        return [entry[2][1] for entry in s.evl if entry[2][0] == kind]

    def first_legal_choice(s, player, kind, prompt, options):
        """options: (label, payload). A person picks; the bot takes the first legal option, or with the random chooser any
        one of them, each as likely as another (the test games' chooser, not a bot)."""
        if s.chooser_dice is not None and not s.is_human(player):
            ranked = [(s.chooser_dice.random(), label, payload) for label, payload in options]
        else:
            ranked = [(-place, label, payload) for place, (label, payload) in enumerate(options)]
        return s.decide(player, kind, prompt, ranked)

    def in_turn_order(s):
        return [s.P[s.active], s.P[1 - s.active]]

    def owner_of(s, card):
        return next(force for force in s.P if s.is_in_play(force, card))

    def is_in_play(s, force, card):
        return card in force.units or card in force.fobs or card in force.bases

    def field_positions(s, force):
        return len(force.units)

    def home(s, force):
        return 1 if force.i == 0 else s.Z

    def at_home(s, force):
        return s.pos[force.i] == s.home(force)

    def revealed(s, units):
        return [unit for unit in units if not unit.hidden]

    # ------------------------------------------------------------ pairs (3.5 p.3, p.11, p.15; Start_here)
    def attachment_of(s, card):
        return card.c.attachment

    def cards_of(s, card):
        return card.c.cards()

    def lines_now(s, card, stamp, battle=None):
        """The card's lines of this timing; in a battle where its attached ability is ignored (P08), its carrier's only."""
        silenced = battle is not None and card in battle.get("silenced", ())
        return [line for line in card.c.lines_stamped(stamp) if not (silenced and line in card.c.carried_lines)]

    # ------------------------------------------------------------ printed conditions on HOLD, ROUT, SEIZE, FIX, PURSUIT
    def keyword_value(s, force, unit, word):
        """The value of a keyword on a revealed card of this force, when the condition printed with it holds; else 0."""
        if unit.hidden or unit not in force.units:
            return 0
        for line in unit.c.active_lines:
            if line.keys.get(word) and s.condition_holds(force, unit, line.body):
                return line.keys[word]
        return 0

    def has_keyword(s, force, word, rows=("F", "R")):
        return any(s.keyword_value(force, unit, word) for unit in force.units if unit.row in rows)

    def condition_holds(s, force, unit, body):
        """The first printed condition that matches is read; a line with none holds; a condition not built is inert."""
        for words, reader in CONDITIONS:
            found = words.search(body)
            if found:
                return getattr(s, reader)(force, unit, found.group(1))
        return not CONDITION_WORDS.search(body)

    def other_revealed_frontline(s, force, unit):
        return [other for other in force.front() if other is not unit and not other.hidden]

    def with_a_friendly_tag_beside_it(s, force, unit, tag):
        beside = s.other_revealed_frontline(force, unit)
        return unit.row == "F" and any(tag in other.c.tags for other in beside)

    def with_a_friendly_title_on_the_frontline(s, force, unit, title):
        return any(other.c.title == title for other in s.other_revealed_frontline(force, unit))

    def with_the_marker_unmoved(s, force, unit, _words):
        return force.i not in s.moved_this_round

    def with_another_hidden_frontline_card(s, force, unit, _words):
        return any(other.hidden for other in force.front() if other is not unit)

    def with_a_sustainment_card_on_the_frontline(s, force, unit, _words):
        """"M42 checks for a Sustainment attachment on itself or a revealed Sustainment card on the Frontline." (Start_here)"""
        wanted, attached = s.R["sustainment_card_class"], s.attachment_of(unit)
        if attached is not None and attached.cls == wanted:
            return True
        return any(other.c.cls == wanted for other in s.other_revealed_frontline(force, unit))

    def on_the_frontline(s, force, unit, _words):
        return unit.row == "F"

    def has_obstacle(s, force):
        rows = ("F", "R") if s.R["obstacle_from_either_row"] else ("F",)
        return s.has_keyword(force, "OBSTACLE", rows)

    # ------------------------------------------------------------ set-up (3.5 p.1)
    def deal_opening_hands(s):
        for force in s.P:
            s.draw(force, s.R["hand_size"])
        s.draw(s.P[1 - s.first], s.R["second_player_extra_card"])
        for force in s.P:
            s.note(force, "OPENING_HAND", cards=len(force.hand))

    def lose_hf(s, player, amount, why="", told=None):
        # overridden whole: 4.2.1 has no mobilization steps and no E_DCO; victory is checked only in Assessment (3.5 p.8)
        if amount <= 0:
            return
        player.hf -= amount
        s.note(player, "HOMEFRONT_LOST", amount=amount, why=why, homefront=player.hf)
        s.say(told or "%s loses %d Homefront (%s), now %d." % (s.who(player), amount, why, player.hf))

    # ------------------------------------------------------------ range, type, screening and price (3.5 p.6)
    def reaches(s, band):
        distance = s.dist()
        if band == "Close":
            return distance == 0
        if band == "Tactical":
            return distance <= s.R["tactical_reach"]
        return band == "Theater"

    def type_of(s, design):
        """A card's type is its Air or Land tag (authors' sheet part 4 (l)); a pair's is the recipient's (Pair keeps its tags).
        A Base is its own type (answers, Part 4 l), whatever its Pulse tags print."""
        return "Base" if design.is_base() else design.domain

    def may_hit(s, profile, target_design):
        return s.reaches(profile.band) and s.type_of(target_design) in profile.targets

    # ------------------------------------------------------------ Base targets (3.5 p.11; answers 1)
    def base_targets(s, defender):
        """While any FOB remains, only FOBs; then the permanent Bases (answers 1: screening, then FOBs, then the Base)."""
        if defender.fobs:
            return list(defender.fobs)
        return [base for base in defender.bases if not base.dev or s.R["degraded_base_is_target"]]

    def targets_of(s, defender):
        return defender.units + s.base_targets(defender)

    def base_allows(s, attacker, profile, target):
        """The Base's own restriction: the Hub needs Theater or FLANK in Contact; an FOB and the ISB take any reaching attack."""
        if target.row != "Base" or target.c.code not in s.R["hub_needs_theater_or_flank"]:
            return True
        return profile.band == "Theater" or (s.contact() and bool(s.attack_keys(attacker, profile).get("FLANK")))

    def attack_keys(s, attacker, profile, battle=None):
        """The attacker's keywords for this attack: its own lines, and the lines printed for the profile it uses; an
        alternate profile's line is attached text, ignored while P08 ignores the attacker's attached ability."""
        keys = dict(attacker.c.keys)
        if not (battle and attacker in battle.get("silenced", ())):
            keys.update(profile.keys)
        return keys

    def screens(s, defender):
        front = defender.front()
        if not front:
            return False
        if s.R["air_only_frontline_screens"]:
            return True
        return any(unit.hidden or unit.c.domain != "Air" for unit in front)

    def has_intelligence_support(s, supporters):
        if s.R["intelligence_support"] == "int_supporter":
            return any(unit.c.cls == "INT" for unit in supporters)
        return any(unit.c.support_keys().get("TARGET ACQUISITION") for unit in supporters)

    def bypasses_screen(s, attacker, profile, supporters):
        keys = s.attack_keys(attacker, profile)
        if s.contact():
            return bool(keys.get("FLANK"))
        return bool(keys.get("DEEP FIRES")) and s.has_intelligence_support(supporters)

    def screen_allows(s, player, attacker, profile, target, supporters):
        defender = s.opp(player)
        if target.row == "F" or not s.screens(defender):
            return True
        return s.bypasses_screen(attacker, profile, supporters)

    def targeting_price(s, profile, target, supporters):
        price = target.c.conc + (s.R["ranged_price_extra"] if profile.band != "Close" else 0)
        lowered = sum(unit.c.support_keys().get("TARGET ACQUISITION", 0) for unit in supporters)
        return max(0, price - lowered)

    # ------------------------------------------------------------ supporters (3.5 p.6; S-30 to S-38)
    def support_limit(s, player):
        """1 plus all active CONTROL, counted before any supporter (or the attacker) exhausts (S-30, S-31)."""
        cards = sum(unit.c.while_ready_keys().get("CONTROL", 0) for unit in player.units if s.gives_control(unit))
        return 1 + cards + s.control_from_conditions(player)

    def gives_control(s, unit):
        return not unit.ex and not unit.hidden

    def fire_support_applies(s, profile, target):
        """Never against a Base (S-38; brief 4); within 3 Zones; against Land."""
        if s.dist() > s.R["fire_support_zones"] or s.type_of(target.c) == "Base":
            return False
        return not s.R["fire_support_needs_land"] or s.type_of(target.c) == "Land"

    def support_lines(s, supporter):
        return [line for line in supporter.c.active_lines if line.is_support()]

    def repair_applies(s, supporter, attacker):
        found = [REPAIR_WORDS.search(line.body) for line in s.support_lines(supporter)]
        return any(words and words.group(2) == s.type_of(attacker.c) for words in found)

    def draws_after(s, supporter):
        return any(DRAW_WORDS.search(line.body) for line in s.support_lines(supporter))

    def support_applies(s, supporter, attacker, profile, target):
        keys = supporter.c.support_keys()
        if keys.get("TARGET ACQUISITION") or keys.get("JAM"):
            return True
        if s.repair_applies(supporter, attacker) or s.draws_after(supporter):
            return True
        if s.attacker_prevention_of(supporter):
            return s.R["attacker_prevention_always_applies"] or s.may_return_on(target, attacker)
        if not keys.get("FIRE SUPPORT"):
            return False
        return s.fire_support_applies(profile, target) or not s.R["fire_support_only_if_it_adds"]

    def eligible_supporters(s, player, attacker, profile, target):
        """Ready revealed friendly cards with a SUPPORT line that applies; any Class, the attacker's own included. An FOB
        with a SUPPORT line (B02) supports from the Base Area, taking one slot (scope M17); its Class (C2) is its own."""
        return [unit for unit in player.units + player.fobs if unit is not attacker and not unit.ex and not unit.hidden
                and s.support_applies(unit, attacker, profile, target)]

    def support_sets(s, player, attacker, profile, target):
        pool = s.eligible_supporters(player, attacker, profile, target)
        limit = s.support_limit(player)
        for size in range(0, min(limit, len(pool)) + 1):
            for chosen in itertools.combinations(pool, size):
                yield list(chosen)

    def fire_support_bonus(s, supporters, profile, target):
        if not s.fire_support_applies(profile, target):
            return 0
        return sum(unit.c.support_keys().get("FIRE SUPPORT", 0) for unit in supporters)

    # ------------------------------------------------------------ the attack (3.5 p.5)
    def ready_attackers(s, player):
        """Ready revealed cards with a profile; and your own Hidden Capability whose Deploy you can pay (the ambush, p.6)."""
        return [unit for unit in player.units if not unit.ex and unit.c.profiles()
                and (not unit.hidden or s.may_ambush(player, unit))]

    def may_ambush(s, player, unit):
        return unit.c.layout in FIGHTING_LAYOUTS and unit.c.deploy <= player.sup()

    def legal_attacks(s, player):
        """Every legal attack: attacker, profile, target and supporters, with the ISR price the player can pay."""
        plans = []
        for attacker in s.ready_attackers(player):
            for profile in attacker.c.profiles():
                plans += s.attacks_with(player, attacker, profile)
        return plans

    def attacks_with(s, player, attacker, profile):
        plans = []
        for target in s.targets_of(s.opp(player)):
            if target.hidden:
                plans += s.hidden_target_plans(player, attacker, profile, target)
                continue
            if not s.may_hit(profile, target.c) or not s.base_allows(attacker, profile, target):
                continue
            for supporters in s.support_sets(player, attacker, profile, target):
                price = s.discounted(player, s.attackers_price(attacker, profile, target, supporters))
                if price <= player.isr and s.screen_allows(player, attacker, profile, target, supporters):
                    plans.append(dict(attacker=attacker, profile=profile, target=target, supporters=supporters,
                                      price=price))
        return plans

    def hidden_target_plans(s, player, attacker, profile, target):
        """"If you lack a reveal effect, you may still attack a Hidden card in range. Commit the attack and pay 2 extra ISR
        to turn it up." (3.5 p.6). Its type is checked once it is face up; no supporters (hidden_attack_supporters)."""
        price = s.discounted(player, s.R["hidden_attack_isr"])
        if not s.reaches(profile.band) or price > player.isr or not s.screen_allows(player, attacker, profile, target, []):
            return []
        sets = s.support_sets(player, attacker, profile, target) if s.R["hidden_attack_supporters"] else [[]]
        left = s.discount_held(player) - (s.R["hidden_attack_isr"] - price) if s.R["discount_covers_turn_up"] else 0
        return [dict(attacker=attacker, profile=profile, target=target, supporters=list(chosen), price=price,
                     hidden_target=True, discount_left=max(0, left)) for chosen in sets]

    def attack_words(s, plan):
        helpers = ", with " + ", ".join(unit.c.code for unit in plan["supporters"]) if plan["supporters"] else ""
        target = s.hidden_label(s.opp(s.owner_of(plan["attacker"])), plan["target"]) if plan["target"].hidden \
            else plan["target"].c.code
        attacker = "your Hidden %s (ambush)" % plan["attacker"].c.code if plan["attacker"].hidden else plan["attacker"].c.code
        if s.attachment_of(plan["attacker"]) is not None:
            attacker += " with %s" % s.attachment_of(plan["attacker"]).code
        profile = plan["profile"].band if len(plan["attacker"].c.profiles()) < 2 else plan["profile"].describe()
        return "%s attacks %s (%s) for %d ISR%s" % (attacker, target, profile, plan["price"], helpers)

    def attack(s, player, plan):
        """Declare, commit supporters, exhaust, pay the targeting ISR (no Supply), then exchange damage together."""
        attacker, target, profile = plan["attacker"], plan["target"], plan["profile"]
        if attacker.hidden:
            s.reveal_to_ambush(player, attacker, plan)
        s.note(player, "ATTACK", attacker=attacker.c.code, target=target.c.code, band=profile.band,
               profile=profile.describe(), hidden_target=bool(plan.get("hidden_target")))
        attacker.ex = True
        for supporter in plan["supporters"]:
            supporter.ex = True
            s.note(player, "SUPPORT", supporter=supporter.c.code, attacker=attacker.c.code)
        player.isr -= plan["price"]
        s.note(player, "PRICE", isr=plan["price"], isr_left=player.isr, cut=s.attached_targeting_cut(attacker))
        s.spend_attack_discount(player, plan)
        s.stats["attacks"] += 1
        s.say(s.who(player), s.attack_words(plan) + ".")
        if plan.get("hidden_target") and not s.turn_up_the_target(player, plan):
            return
        battle = s.open_battle(player, plan)
        s.offer_guard(battle)
        s.response_window(battle)
        s.exchange(player, battle)

    def open_battle(s, player, plan):
        """The attack from here to removal: who attacks whom, what is prevented, and the +ATK the attacker carries in."""
        jam = sum(unit.c.support_keys().get("JAM", 0) for unit in plan["supporters"])
        ambush = s.R["ambush_atk"] if plan.get("ambush") else 0
        bonus = s.spend_next_attack_bonus(plan["attacker"]) + ambush + s.attacking_bonus(plan["attacker"], plan["profile"])
        bonus += s.supporters_bonus(player, plan["attacker"], plan["supporters"])
        shield = sum(s.attacker_prevention_of(unit) for unit in plan["supporters"])
        attached = s.attacking_bonus(plan["attacker"], plan["profile"], plan["attacker"].c.carried_lines)
        battle = dict(plan, attacking=player, defending=s.opp(player), declared=plan["target"], prevented=0, jam=jam,
                      bonus=bonus, marked={}, guard_bonus=0, silenced=set(), attacker_prevented=shield,
                      attached_bonus=attached)
        return battle

    def attacking_bonus(s, attacker, profile, lines=None):
        """"Gain +1 ATK when attacking at Close range." (the attached text of R01): when the profile used is that band."""
        found = [ATTACKING_BONUS_WORDS.search(line.body) for line in (attacker.c.active_lines if lines is None else lines)]
        return sum(int(words.group(1)) for words in found if words and words.group(2) == profile.band)

    def attack_bonus_now(s, battle):
        """The attacker's +ATK at the exchange (3.5 p.5, step 4). P08 names the attacker: "Ignore ... attached ability
        this battle. Keep that card's stats and attack profiles." The attached line's +ATK (R01) is left out; the bonus
        row is a stat and stays (the Studio Lead's reading, brief 5f)."""
        silenced = battle["attacker"] in battle["silenced"]
        return battle["bonus"] - (battle.get("attached_bonus", 0) if silenced else 0)

    def defending_bonus(s, battle, defender):
        """The final defender's "Gain +2 ATK while defending." (N24), and "Gain +1 ATK this battle." from the GUARD line it
        guarded with (P04 attached). "A bonus alone cannot create an attack profile." (3.5 p.15): added to a return only."""
        found = [DEFENDING_BONUS_WORDS.search(line.body) for line in defender.c.active_lines]
        bonus = sum(int(words.group(1)) for words in found if words)
        bonus += battle.get("defender_bonus", 0)   # "The defender gains +1 ATK this battle." (P10)
        return bonus + (battle["guard_bonus"] if defender is not battle["declared"] else 0)

    # ------------------------------------------------------------ Hidden cards (3.5 p.2, p.3, p.6)
    def turn_face_up(s, owner, unit, why):
        """Turn a Hidden card face up. A decoy is discarded without resolving it; a revealed Capability stays in its row."""
        unit.hidden = False
        if unit.c.is_decoy():
            owner.units.remove(unit)
            owner.discard.append(unit.c)
            s.note(owner, "DECOY_DISCARDED", card=unit.c.code, why=why)
            return False
        s.note(owner, "REVEALED", card=unit.c.code, row=unit.row, why=why)
        return True

    def reveal_by_effect(s, player, target, isr_cost):
        """A REVEAL instruction on a Capability or Effect: "Pay only its printed costs. Turn the selected card face up.
        Discard a decoy without resolving it." (3.5 p.6). Only a Hidden enemy card can be chosen."""
        owner = s.opp(player)
        if not target.hidden or target not in owner.units or isr_cost > player.isr:
            return None
        player.isr -= isr_cost
        s.note(player, "REVEAL", isr=isr_cost, isr_left=player.isr)
        return s.turn_face_up(owner, target, "REVEAL")

    def turn_up_the_target(s, player, plan):
        """After the 2 extra ISR: "A decoy ends the attack. Against a Capability, check the target type and pay its
        Concealment and any range cost. If you cannot, the attack ends. Costs stay paid." (3.5 p.6)"""
        target, profile, owner = plan["target"], plan["profile"], s.opp(player)
        if not s.turn_face_up(owner, target, "attacked"):
            s.note(player, "ATTACK_ENDED", why="the Hidden card was a decoy")
            return False
        price = s.targeting_price(profile, target, plan["supporters"])
        if s.R["attached_cut_on_turn_up"]:
            price = s.attackers_price(plan["attacker"], profile, target, plan["supporters"])
        price = max(0, price - plan.get("discount_left", 0))
        if s.type_of(target.c) not in profile.targets or price > player.isr:
            s.note(player, "ATTACK_ENDED", why="the revealed card's type or price does not allow the attack")
            return False
        player.isr -= price
        plan["price"] += price
        s.note(player, "PRICE", isr=price, isr_left=player.isr, why="the revealed card's Concealment and range")
        return True

    def reveal_to_ambush(s, player, attacker, plan):
        """"Your own Hidden Capability. Pay Deploy to reveal it when you use it. If you attack this way, add 1 ATK for the
        ambush." (3.5 p.6)"""
        s.pay(player, attacker.c.deploy)
        attacker.hidden = False
        plan["ambush"] = True
        s.note(player, "REVEALED", card=attacker.c.code, row=attacker.row, supply=attacker.c.deploy, why="ambush")

    # ------------------------------------------------------------ GUARD (3.5 p.5; answers 2)
    def guard_covers(s, line, guard, target):
        """"GUARD another friendly (Frontline) Capability": never a Base, never itself; the row as the line prints."""
        if target is guard or target.row == "Base" or target.c.layout not in FIGHTING_LAYOUTS:
            return False
        if "Frontline" in line.body and target.row != "F":
            return False
        return s.R["guard_from_either_row"] or guard.row == target.row

    def eligible_guards(s, battle):
        """Another ready revealed friendly card whose GUARD line covers the target, and which the declared profile may hit."""
        target, profile = battle["target"], battle["profile"]
        return [unit for unit in battle["defending"].units if not unit.ex and not unit.hidden
                and s.may_hit(profile, unit.c)
                and any(s.guard_covers(line, unit, target) for line in unit.c.active_lines if line.keys.get("GUARD"))]

    def offer_guard(s, battle):
        """One guard at most; it exhausts and becomes the defender. The price stands; screening is not reopened."""
        guards = s.eligible_guards(battle)
        if not guards:
            return
        options = [("%s guards %s" % (unit.c.code, battle["target"].c.code), unit) for unit in guards]
        guard = s.first_legal_choice(battle["defending"], "guard", "Guard with which card?", options + [("No guard", None)])
        if guard is None:
            return
        guard.ex = True
        battle["guard_bonus"] = s.guard_line_bonus(guard, battle["target"])
        s.note(battle["defending"], "GUARD", guard=guard.c.code, protected=battle["target"].c.code,
               attacker=battle["attacker"].c.code, atk_bonus=battle["guard_bonus"])
        battle["target"] = guard

    def guard_line_bonus(s, guard, target):
        """The "Gain +N ATK this battle." printed on a GUARD line that covers this target (P04's attached GUARD)."""
        found = [GUARD_BONUS_WORDS.search(line.body) for line in guard.c.active_lines
                 if line.keys.get("GUARD") and s.guard_covers(line, guard, target)]
        return max([int(words.group(1)) for words in found if words] + [0])

    # ------------------------------------------------------------ the Response window (3.5 p.5)
    def response_window(s, battle):
        """The defender first; the players alternate; each Response resolves in full; two passes in a row close it."""
        s.note(battle["defending"], "WINDOW_OPEN", attacker=battle["attacker"].c.code, defender=battle["target"].c.code)
        passes, force = 0, battle["defending"]
        while passes < 2:
            options = [(s.response_words(offer), offer) for offer in s.field_responses(force, battle)] + [("Pass", None)]
            options += [(s.response_words(offer), offer) for offer in s.hand_responses(force, battle)]
            offer = s.first_legal_choice(force, "response", "Respond, or pass?", options)
            if offer is None:
                passes += 1
                s.note(force, "RESPONSE_PASS", passes=passes)
            else:
                passes = 0
                s.use_response(force, battle, offer)
            force = s.opp(force)
        s.note(battle["defending"], "WINDOW_CLOSED", prevented=battle["prevented"])

    def responses_open(s, force, battle):
        return s.field_responses(force, battle) + s.hand_responses(force, battle)

    def hand_responses(s, force, battle):
        """Response Effects from the hand (3.5 p.4, p.5): the printed side ("your attacker", "you defend"), the printed "If"
        (pointless_responses_offered), and the header costs with JAM's extra ISR on hand. Listed after Pass, so the
        first-legal chooser never plays one (its games stay those of package 2b)."""
        offers = []
        for design in dict.fromkeys(force.hand):
            if design.code not in RESPONSE_EFFECTS or not s.response_effect_payable(force, design, battle):
                continue
            side, applies, _ = RESPONSE_EFFECTS[design.code]
            if not s.on_the_printed_side(force, battle, design.code, side):
                continue
            if getattr(s, applies)(force, battle) or s.R["pointless_responses_offered"]:
                offers += s.response_effect_offers(force, design, battle)
        return offers

    def field_responses(s, force, battle):
        """Each "Battle \u2022 Response" line on a card in play (a Base's attachment too) that may be used now: INTERCEPT, and
        "prevent the next N damage this battle" (R11 attached)."""
        offers = []
        for card in force.units + force.fobs + force.bases:
            for line in s.lines_now(card, BATTLE_RESPONSE, battle):
                prevents = line.keys.get("INTERCEPT") or s.prevention_of(line)
                if prevents and s.may_use_line(force, card, line, battle) and s.response_covers(card, line, battle):
                    offers.append(dict(card=card, line=line, prevents=prevents))
        return offers

    def prevention_of(s, line):
        found = PREVENT_WORDS.search(line.body)
        return int(found.group(1)) if found else 0

    def response_covers(s, card, line, battle):
        """"When defending, ..." (R11, P06 attached): only while this card is the final defender. Else INTERCEPT's words."""
        if WHEN_DEFENDING in line.body:
            return battle["target"] is card
        return bool(line.keys.get("INTERCEPT")) and s.intercept_covers(card, line, battle)

    def response_words(s, offer):
        if offer.get("from_hand"):
            spent = " exhausting your %s" % offer["extra"].c.code if offer.get("extra") else ""
            return "Play %s from your hand%s" % (offer["card"].code, spent)
        word = "INTERCEPT" if offer["line"].keys.get("INTERCEPT") else "prevent"
        return "%s: %s %d for %s" % (offer["card"].c.code, word, offer["prevents"], "your defender")

    def may_use_line(s, force, card, line, battle):
        """Revealed, its ONCE / ROUND unused, every printed cost payable, and JAM's extra ISR on hand."""
        if card.hidden or (line.once_a_round() and s.line_key(card, line) in s.used_this_round):
            return False
        if force is battle["defending"] and force.isr < battle["jam"]:
            return False
        return all(s.cost_payable(force, card, part) for part in line.costs())

    def cost_payable(s, force, card, part):
        if part == "Exhaust":
            return not card.ex
        damage = TAKE_DAMAGE_WORDS.match(part)
        if damage:   # S-53: not with only that much Durability left
            return card.c.dur - card.dmg > int(damage.group(1))
        if part in (DISCARD_HIDDEN_EFFECT, REVEAL_AND_DISCARD_HIDDEN_EFFECT):
            return bool(s.friendly_hidden_effects(force))
        paid_isr = PAY_ISR_WORDS.match(part)
        if paid_isr:
            return force.isr >= int(paid_isr.group(1))
        return False   # a cost not built (Expend: package 3b)

    def friendly_hidden_effects(s, force):
        return [unit for unit in force.units if unit.hidden and unit.c.is_decoy()]

    def discard_a_hidden_effect(s, force, why):
        """"Discard a friendly Hidden Effect": the owner picks which of its own; it goes to the discard pile unresolved."""
        options = [("Discard your Hidden %s" % unit.c.code, unit) for unit in s.friendly_hidden_effects(force)]
        unit = s.first_legal_choice(force, "hidden_effect_cost", "Discard which Hidden Effect?", options)
        force.units.remove(unit)
        force.discard.append(unit.c)
        s.note(force, "HIDDEN_EFFECT_DISCARDED", card=unit.c.code, why=why)

    def line_key(s, card, line):
        return (s.round, card, line.stamp, line.body)

    def intercept_covers(s, card, line, battle):
        """INTERCEPT for a friendly defender: "another" excludes the card itself; "Capability" alone excludes a Base;
        "against an Air or Fires attacker" reads the attacker's type and its Class (answers 8)."""
        defender = battle["target"]
        if not s.on_the_same_side(card, defender):
            return False
        if "another" in line.body and defender is card:
            return False
        if defender.row == "Base" and "Base" not in line.body:
            return False
        wanted = ATTACKER_WORDS.search(line.body)
        if not wanted:
            return True
        attacker = battle["attacker"]
        return any(word in (s.type_of(attacker.c), attacker.c.cls) for word in words_of(wanted.group(1), " or "))

    def on_the_same_side(s, card, defender):
        """"Friendly": the card with the line and the defender it protects belong to one force."""
        return s.owner_of(card) is s.owner_of(defender)

    def use_response(s, force, battle, offer):
        if offer.get("from_hand"):
            return s.play_response_effect(force, battle, offer)
        card, line = offer["card"], offer["line"]
        for part in line.costs():
            if part == "Exhaust":
                card.ex = True
            elif TAKE_DAMAGE_WORDS.match(part):
                card.dmg += int(TAKE_DAMAGE_WORDS.match(part).group(1))
            elif part == DISCARD_HIDDEN_EFFECT:
                s.discard_a_hidden_effect(force, "%s Response" % card.c.code)
        if force is battle["defending"] and battle["jam"]:
            force.isr -= battle["jam"]
        if line.once_a_round():
            s.used_this_round.add(s.line_key(card, line))
        battle["prevented"] += offer["prevents"]
        s.note(force, "RESPONSE", card=card.c.code, intercept=offer["prevents"], defender=battle["target"].c.code,
               jam_paid=battle["jam"] if force is battle["defending"] else 0, line=line.body)

    # ------------------------------------------------------------ the exchange (3.5 p.5)
    def return_profile(s, defender_force, defender, attacker):
        """The defender's profile that reaches the distance and may hit the attacker's type; exhausted or not."""
        qualifying = [profile for profile in defender.c.profiles() if s.may_hit(profile, attacker.c)]
        if len(qualifying) <= 1:
            return qualifying[0] if qualifying else None
        options = [(profile.describe(), profile) for profile in sorted(qualifying, key=lambda one: -one.atk)]
        return s.first_legal_choice(defender_force, "return_profile", "Return fire with which profile?", options)

    def exchange(s, player, battle):
        """The final defender; both sides' damage from the numbers as they stand, prevention before marking, applied at
        once; then losses removed together; then the lines that fire after the exchange."""
        attacker, target, profile = battle["attacker"], battle["target"], battle["profile"]
        defender_force = battle["defending"]
        if not s.is_in_play(player, attacker) or not s.is_in_play(defender_force, target):
            s.note(player, "ATTACK_ENDED", why="a participant left play")
            return
        dealt = profile.atk + s.fire_support_bonus(battle["supporters"], profile, target) + s.attack_bonus_now(battle)
        prevented = min(dealt, battle["prevented"])
        answer = s.return_profile(defender_force, target, attacker)
        returned = answer.atk + s.defending_bonus(battle, target) if answer else 0
        shielded = min(returned, battle.get("attacker_prevented", 0))   # R11's Support line: before marking
        returned -= shielded
        s.note(player, "DAMAGE", source=attacker.c.code, target=target.c.code, amount=dealt - prevented,
               prevented=prevented)
        s.note(defender_force, "DAMAGE", source=target.c.code, target=attacker.c.code, amount=returned,
               profile=answer.describe() if answer else "none qualifies", prevented=shielded)
        target.dmg += dealt - prevented
        attacker.dmg += returned
        battle["marked"] = {target: dealt - prevented, attacker: returned}
        s.say("Exchange: %s deals %d (%d prevented), %s returns %d." % (attacker.c.code, dealt - prevented, prevented,
                                                                       target.c.code, returned))
        s.before_removal(battle)
        survivors = s.remove_losses([attacker, target])
        s.effects_after_the_exchange(battle, survivors)
        suppress =s.attack_keys(attacker, profile, battle).get("SUPPRESS")
        if target in survivors and dealt - prevented > 0 and suppress and target.row != "Base":
            target.ex = True   # "A Base cannot be suppressed" (3.5 p.15)
            s.note(player, "SUPPRESSED", unit=target.c.code)
        s.after_exchange(battle, survivors)

    def remove_losses(s, combatants):
        """Every card at or above its Durability leaves together for the Ash Heap (an FOB too, and a pair's attachment with
        it); then each owner loses its printed HF, a pair's carrier's once (pair_homefront). A permanent Base at its
        Durability does not leave: it becomes Degraded, once (3.5 p.3, p.8, p.11)."""
        leaving = [(s.owner_of(card), card) for card in combatants
                   if card.dmg >= card.c.dur and not isinstance(card, PermanentBase)]
        degrading = [(s.owner_of(card), card) for card in combatants
                     if isinstance(card, PermanentBase) and not card.dev and card.dmg >= card.c.dur]
        for owner, card in leaving:
            (owner.fobs if card in owner.fobs else owner.units).remove(card)
            owner.ash.extend(s.cards_of(card))
            s.stats["kills"] += 1
            s.note(owner, "DESTROYED", unit=card.c.code, to="Ash Heap",
                   cards=[design.code for design in s.cards_of(card)])
        for owner, card in leaving:
            s.lose_hf(owner, card.c.hf, "%s destroyed" % card.c.code)
        for owner, base in degrading:
            s.degrade(owner, base)
        return [card for card in combatants if card not in [pair[1] for pair in leaving]]

    def degrade(s, owner, base):
        """Lose the printed Homefront (one payment with the "When degraded" text), gain 3 ISR, ready one surviving friendly
        field card; then it holds 5 Supply, gains 1, gives 1 Lift and pays for no Pulse (3.5 p.8; answers 16)."""
        base.dev = True
        s.note(owner, "DEGRADED", base=base.name)
        s.lose_hf(owner, base.c.hf, "%s degraded" % base.name)
        s.drop_attachment_to_ash(owner, base, "the Base degraded")
        s.gain_isr(owner, s.R["degrade_isr"])
        s.note(owner, "ISR_GAINED", amount=s.R["degrade_isr"], isr=owner.isr)
        if s.R["degraded_supply"] == "set" or base.sup > base.stock():
            base.sup = base.stock()
        s.note(owner, "RESTOCK", base=base.name, supply=base.sup)
        if s.R["degrade_free_ready"]:
            s.ready_one_free(owner, "degrade_ready", [unit for unit in owner.units if unit.ex])

    def drop_attachment_to_ash(s, owner, base, why):
        """"When the Base becomes Degraded or is destroyed, send its attachment to the Ash Heap with no additional Homefront
        loss." (3.5 p.11)"""
        attached = s.attachment_of(base)
        if attached is None:
            return
        base.c = base.c.carrier
        owner.ash.append(attached)
        s.note(owner, "ATTACHMENT_LOST", card=attached.code, carrier=base.name, to="Ash Heap", why=why)

    def ready_one_free(s, force, kind, tired):
        if not tired:
            return None
        options = [("Ready %s free" % unit.c.code, unit) for unit in tired]
        unit = s.first_legal_choice(force, kind, "Ready one card free", options)
        unit.ex = False
        s.note(force, "READY", card=unit.c.code, supply=0, why=kind)
        return unit

    # ------------------------------------------------------------ after the exchange (S-43; scope M22)
    def after_exchange(s, battle, survivors):
        """The supporters' lines that fire after the attack, then the combatants' "After exchange" lines, each checked
        after losses are removed: the Active Player's first (3.5 p.14)."""
        for supporter in battle["supporters"]:
            s.supporter_after_exchange(battle, supporter, survivors)
        order = [card for force in s.in_turn_order() for card in survivors if s.is_in_play(force, card)]
        for card in order:
            for line in s.lines_now(card, AFTER_EXCHANGE, battle):
                s.resolve_after_exchange(battle, card, line)

    def supporter_after_exchange(s, battle, supporter, survivors):
        attacker, player = battle["attacker"], battle["attacking"]
        for line in s.support_lines(supporter):
            repair = REPAIR_WORDS.search(line.body)
            if repair and attacker in survivors and repair.group(2) == s.type_of(attacker.c):
                s.remove_damage(player, attacker, int(repair.group(1)), supporter)
            draw = DRAW_WORDS.search(line.body)
            if draw and all(battle["marked"].get(card) for card in (attacker, battle["target"])):
                s.draw(player, int(draw.group(1)))
                s.note(player, "DRAW", cards=int(draw.group(1)), source=supporter.c.code)

    def remove_damage(s, force, card, amount, source):
        removed = min(amount, card.dmg)
        card.dmg -= removed
        s.note(force, "REPAIR", card=card.c.code, removed=removed, source=source.c.code)

    def after_exchange_applies(s, battle, card, line):
        """"If this attacker" / "If this defender" / "If this card defended"; "took damage"; ONCE / ROUND unused."""
        body = line.body
        if "this attacker" in body and card is not battle["attacker"]:
            return False
        if ("this defender" in body or "this card defended" in body) and card is not battle["target"]:
            return False
        if "took damage" in body and not battle["marked"].get(card):
            return False
        return not (line.once_a_round() and s.line_key(card, line) in s.used_this_round)

    def resolve_after_exchange(s, battle, card, line):
        if not s.after_exchange_applies(battle, card, line):
            return
        owner = s.owner_of(card)
        if line.once_a_round():
            s.used_this_round.add(s.line_key(card, line))
        s.note(owner, "AFTER_EXCHANGE", card=card.c.code, line=line.body)
        if "ready it" in line.body:
            card.ex = False
            s.note(owner, "READY", card=card.c.code, supply=0, why="after exchange")
        bonus = BONUS_WORDS.search(line.body)
        if bonus:
            s.add_next_attack_bonus(owner, card, int(bonus.group(1)))
        repair = REMOVE_FROM_IT_WORDS.search(line.body)
        if repair:
            s.remove_damage(owner, card, int(repair.group(1)), card)
        loss = HOMEFRONT_WORDS.search(line.body)
        if loss:
            s.lose_hf(s.opp(owner), int(loss.group(1)), "%s after the exchange" % card.c.code)

    # ------------------------------------------------------------ P15 and P08 (scope M29): what they do once played
    def return_attachment_to_hand(s, force, unit):
        """P15: "Return a friendly Capability's attachment to hand. Ready that Capability if it survives." and Start_here:
        "P15 returns the attachment to hand, checks the reduced DUR immediately and readies only a survivor." Playing the
        Order from the hand is package 3; this is its resolution, on your own pair only."""
        if unit not in force.units or s.attachment_of(unit) is None:
            return False
        attached = s.attachment_of(unit)
        unit.c = unit.c.carrier
        force.hand.append(attached)
        s.note(force, "ATTACHMENT_RETURNED", card=attached.code, carrier=unit.c.code, durability=unit.c.dur)
        if s.remove_losses([unit]):
            unit.ex = False
            s.note(force, "READY", card=unit.c.code, supply=0, why="its attachment returned to hand")
        return True

    def ignore_attached_ability(s, player, battle, card):
        """P08: "Ignore the enemy attacker's or defender's attached ability this battle. Keep that card's stats and attack
        profiles." Start_here: through the exchange and its after-exchange triggers; resolved bonuses stay; it cannot
        reverse GUARD. Its resolution, against an enemy combatant only; the Response from the hand is package 3."""
        enemy_combatant = card in (battle["attacker"], battle["target"]) and s.owner_of(card) is not player
        if not enemy_combatant or s.attachment_of(card) is None:
            return False
        battle["silenced"].add(card)
        s.note(player, "ATTACHED_ABILITY_IGNORED", card=card.c.code, attachment=s.attachment_of(card).code)
        return True

    def add_next_attack_bonus(s, owner, card, amount):
        held = s.next_attack_bonus.get(card, (s.round, 0))
        held = held[1] if held[0] == s.round else 0
        total = held + amount if s.R["next_attack_bonuses"] == "add" else max(held, amount)
        s.next_attack_bonus[card] = (s.round, total)
        s.note(owner, "NEXT_ATTACK_BONUS", card=card.c.code, atk=total)

    def spend_next_attack_bonus(s, attacker):
        held = s.next_attack_bonus.pop(attacker, (s.round, 0))
        return held[1] if held[0] == s.round else 0

    # ------------------------------------------------------------ the round (3.5 p.1 to p.8)
    def play(s):
        # overridden whole: the 4.2.1 round, on this class's own phases
        return s.play_rounds(s.R["last_round"])

    def play_rounds(s, rounds):
        try:
            for _ in range(rounds):
                s.play_a_round()
            if s.round >= s.R["last_round"]:
                s.decide_on_homefront("the last round")
        except merged_engine.Over:
            pass
        return s.winner

    def play_a_round(s):
        s.round += 1
        s.moved_this_round, s.advanced_this_round, s.defended_this_round = set(), set(), set()
        s.joined_this_round = set()
        s.note(s.P[s.active], "ROUND", number=s.round)
        s.command_phase()
        s.maneuver_phase()
        s.operations_phase()
        s.sustainment_phase()
        s.assessment_phase()

    # ------------------------------------------------------------ Command (3.5 p.2)
    def command_phase(s):
        s.phase = "Command"
        for force in s.in_turn_order():
            s.discard_unwanted(force)
            held = len(force.hand)
            s.draw(force, max(0, s.R["hand_size"] - held))
            if len(force.hand) > held:   # the cards that truly came: fewer than asked when the decks run dry
                s.note(force, "DRAW", cards=len(force.hand) - held, source="start of Command")
            s.reveal_in_command(force)
        for force in s.in_turn_order():
            s.deploy_forces(force)

    def reveal_in_command(s, force):
        """"You may reveal a Hidden Capability by paying its Deploy cost from your Bases. Revealing a deployed card uses no
        Lift." (3.5 p.2). Only your own; a decoy is never revealed this way."""
        while True:
            hidden = [unit for unit in force.units if unit.hidden and unit.c.layout in FIGHTING_LAYOUTS
                      and unit.c.deploy <= force.sup()]
            options = [("Reveal your Hidden %s for %d Supply" % (unit.c.code, unit.c.deploy), unit) for unit in hidden]
            unit = s.first_legal_choice(force, "reveal", "Reveal a Hidden card?", options + [("Keep them hidden", None)]) \
                if hidden else None
            if unit is None:
                return
            s.pay(force, unit.c.deploy)
            unit.hidden = False
            s.note(force, "REVEALED", card=unit.c.code, supply=unit.c.deploy, lift=0, why="Command")

    def discard_unwanted(s, force):
        if not s.is_human(force) and not s.R["bot_discards"]:
            return
        unwanted = s.pick_upto(force, "discard", len(force.hand), "Discard a card (%d so far)", force.hand,
                               lambda design: design.code, "Keep my hand")
        for design in unwanted:
            force.hand.remove(design)
            force.discard.append(design)
            s.note(force, "DISCARD", card=design.code, why="start of Command")

    def lift_available(s, force):
        return sum(base.lift_given() for base in force.bases) + s.forward_base_lift(force)

    def forward_base_lift(s, force):
        """"Command \u2022 Start: Gain 1 extra Lift." from an FOB already in play when this Command began (answers, Part 4 p)."""
        lift = 0
        for fob in force.fobs:
            if s.R["forward_base_lift_next_command"] and fob.deployed_round >= s.round:
                continue
            for line in fob.c.lines_stamped(COMMAND_START):
                extra = EXTRA_LIFT_WORDS.search(line.body)
                lift += int(extra.group(1)) if extra else 0
        return lift

    def deploy_options(s, force):
        """A fighting card to a row while the field has room; an FOB to the Base Area, taking no field position."""
        options = []
        for design in force.hand:
            if design.deploy > force.sup():
                continue
            if design.is_forward_base():
                options.append(("Deploy %s to the Base Area" % design.code, ("deploy_card", design, "Base")))
            elif design.layout in FIGHTING_LAYOUTS and s.field_has_room(force):
                options += s.row_options(force, design, "Deploy", "deploy_card")
        return options

    def field_has_room(s, force):
        """Ten positions; an Operator away on a mission keeps its position reserved for its return (3.5 p.7)."""
        return len(force.units) + len(s.operators_away(force)) < s.R["field_limit"]

    def row_options(s, force, design, verb, kind):
        options = []
        if len(force.front()) < s.R["front_limit"]:
            options.append(("%s %s to the Frontline" % (verb, design.code), (kind, design, "F")))
        options.append(("%s %s to the Rear Area" % (verb, design.code), (kind, design, "R")))
        return options

    def hide_options(s, force):
        """Hide: any card from hand but a Base, face down for 0 Supply, into an open position (3.5 p.2, p.3)."""
        if force.lift < s.R["hide_lift"] or not s.field_has_room(force):
            return []
        options = []
        for design in force.hand:
            if not design.is_base():
                options += s.row_options(force, design, "Hide face down:", "hide_card")
        return options

    def withdraw_options(s, force):
        """Withdraw: a revealed standalone card, never a pair (withdraw_pairs); an FOB cannot be withdrawn (3.5 p.2, p.11)."""
        if force.lift < s.R["withdraw_lift"]:
            return []
        return [("Withdraw %s to your hand (%d Supply back)" % (unit.c.code, unit.c.deploy // 2),
                 ("withdraw_card", unit, unit.row)) for unit in force.units
                if not unit.hidden and unit.c.layout in FIGHTING_LAYOUTS and (s.R["withdraw_any_state"] or not unit.ex)
                and (s.R["withdraw_pairs"] or s.attachment_of(unit) is None)]

    def command_choices(s, force):
        """The first legal option is a deploy, then Done: the first-legal chooser never attaches, upgrades, hides or
        withdraws (so its games are those of package 2a-3); the random chooser and a person may."""
        return s.deploy_options(force) + [("Done", None)] + s.attach_options(force) + s.upgrade_options(force) + \
            s.hide_options(force) + s.withdraw_options(force)

    # ------------------------------------------------------------ attaching from hand (3.5 p.3, p.11)
    def attach_options(s, force):
        """"Pay the Augment's Deploy cost and 1 Lift once. Choose how to place it." on a carrier the card prints; no field
        position is needed ("With ten positions full, you can still attach a card from hand", 3.5 p.3)."""
        if force.lift < s.R["attach_lift"]:
            return []
        options = []
        for design in force.hand:
            if design.eligible and design.deploy <= force.sup():
                options += [("Attach %s to %s" % (design.code, s.carrier_words(carrier)), ("attach_card", design, carrier))
                            for carrier in s.eligible_carriers(force, design)]
        return options

    def carrier_words(s, carrier):
        place = dict(F="Frontline", R="Rear Area", Base="Base Area")[carrier.row]
        return "your %s (%s)" % (carrier.c.code, place)

    def eligible_carriers(s, force, design):
        """Your own cards only: "Land Capability" is a revealed Capability with the Land tag; "Base" or "any Base" an
        Operational Base, an FOB included (answers n); none that already carries one ("Each can carry one attachment")."""
        carriers = []
        for wanted in design.eligible:
            if wanted.endswith("Capability"):
                carriers += [unit for unit in force.units if s.may_carry(unit, wanted.split()[0])]
            elif wanted.endswith("Base"):
                carriers += [base for base in force.fobs + force.bases
                             if not getattr(base, "dev", False) and s.attachment_of(base) is None]
        return carriers

    def may_carry(s, unit, tag):
        if s.attachment_of(unit) is not None or (unit.hidden and not s.R["attach_to_hidden"]):
            return False
        return unit.c.layout in s.R["carrier_layouts"] and tag in unit.c.tags

    def attach(s, force, design, carrier):
        """"Slide the Augment under it. Leave the Attached text and bonuses visible." The pair keeps the carrier's damage,
        row and readiness ("The pair moves, exhausts and readies together"; a Base: "Keep existing damage")."""
        s.pay(force, design.deploy)
        force.lift -= s.R["attach_lift"]
        force.hand.remove(design)
        carrier.c = Pair(carrier.c, design)
        s.note(force, "ATTACH", card=design.code, carrier=carrier.c.code, row=carrier.row, supply=design.deploy,
               lift_left=force.lift, durability=carrier.c.dur)

    # ------------------------------------------------------------ Upgrade (3.5 p.2; Start_here)
    def upgrade_options(s, force):
        """A card in hand whose upgrade_from names a revealed card of yours in play (by card ID, answers f), for 1 Lift and
        the positive difference in Deploy."""
        if force.lift < s.R["upgrade_lift"]:
            return []
        options = []
        for design in force.hand:
            for unit in s.predecessors(force, design):
                cost = s.upgrade_cost(unit, design)
                if cost <= force.sup():
                    options.append(("Upgrade your %s to %s for %d Supply" % (unit.c.code, design.code, cost),
                                    ("upgrade_card", design, unit)))
        return options

    def predecessors(s, force, design):
        if not design.upgrade_from:
            return []
        return [unit for unit in force.units if not unit.hidden and unit.c.code == design.upgrade_from]

    def upgrade_cost(s, unit, design):
        return max(0, design.deploy - unit.c.deploy)

    def still_fits(s, attached, design):
        """Would the successor be an eligible carrier of this attachment ("retain eligible attachments")?"""
        wanted = [word.split()[0] for word in attached.eligible if word.endswith("Capability")]
        return design.layout in s.R["carrier_layouts"] and any(tag in design.tags for tag in wanted)

    def upgrade(s, force, design, unit):
        """"Replace the shown predecessor, discard it, clear damage and preserve its row and readiness. For this trial
        retain eligible attachments, including their used limits." The card in play stays the same card in play, so a
        ONCE / ROUND line of its attachment already used this round stays used (line_key)."""
        cost, old = s.upgrade_cost(unit, design), unit.c
        s.pay(force, cost)
        force.lift -= s.R["upgrade_lift"]
        force.hand.remove(design)
        attached, predecessor = s.attachment_of(unit), getattr(old, "carrier", old)
        force.discard.append(predecessor)
        unit.c, unit.dmg = design, 0
        if attached is not None and s.still_fits(attached, design):
            unit.c = Pair(design, attached)
        elif attached is not None:
            (force.discard if s.R["unfit_attachment_on_upgrade"] == "discard" else force.hand).append(attached)
        s.note(force, "UPGRADE", card=design.code, replaced=predecessor.code, supply=cost, lift_left=force.lift,
               row=unit.row, exhausted=unit.ex, kept=attached.code if attached and unit.c.attachment else "")

    def deploy_forces(s, force):
        """Each choice costs 1 Lift: Deploy (the full printed Deploy, S-13; placed ready), Attach, Upgrade, Hide or Withdraw.
        Lift expires after."""
        force.lift = s.lift_available(force)
        s.note(force, "COMMAND_LIFT", lift=force.lift)
        while force.lift > 0:
            options = s.command_choices(force)
            if len(options) == 1:
                break
            choice = s.first_legal_choice(force, "deploy", "Deploy, hide or withdraw a card?", options)
            if choice is None:
                break
            kind, card, where = choice   # where: a row, a carrier (attach) or a predecessor (upgrade)
            if kind == "withdraw_card":
                s.withdraw_to_hand(force, card)
            else:
                dict(deploy_card=s.deploy, hide_card=s.hide, attach_card=s.attach, upgrade_card=s.upgrade)[kind](
                    force, card, where)
        force.lift = 0

    def hide(s, force, design, row):
        """"Place a card face down for 0 Supply. It occupies one field position. A face-down Effect is a decoy." (3.5 p.2)"""
        force.lift -= s.R["hide_lift"]
        force.hand.remove(design)
        force.units.append(merged_engine.Unit(design, row, hidden=True))
        s.note(force, "HIDE", card=design.code, row=row, supply=0, lift_left=force.lift)

    def withdraw_to_hand(s, force, unit):
        """"Return a revealed standalone card to your hand without Homefront loss. Recover half its printed Deploy cost,
        rounded down. Return the Supply to your Bases within their limits." (3.5 p.2); the released add_supply keeps the limits."""
        force.lift -= s.R["withdraw_lift"]
        force.units.remove(unit)
        force.hand.append(unit.c)
        before = force.sup()
        s.add_supply(force, unit.c.deploy // 2)
        s.note(force, "WITHDRAW", card=unit.c.code, supply_back=force.sup() - before, lift_left=force.lift)

    def deploy(s, force, design, row):
        s.pay(force, design.deploy)
        force.lift -= 1
        force.hand.remove(design)
        if row == "Base":
            force.fobs.append(ForwardBase(design, s.round))
        else:
            force.units.append(merged_engine.Unit(design, row))
        s.note(force, "DEPLOY", card=design.code, row=row, supply=design.deploy, lift_left=force.lift)

    # ------------------------------------------------------------ Maneuver (3.5 p.2, step 3)
    def step_toward_enemy(s, force):
        return 1 if force.i == 0 else -1

    def maneuver_options(s, force):
        """Hold, or one Zone forward or back; stop on reaching the opposing marker, never past it or off the Terrain.
        SEIZE: one extra Zone, stopping at Contact, unless the enemy has OBSTACLE. Enemy FIX: no voluntary step back at
        distance 0 or 1 (the released fixed() reads exactly that). 3.5 p.2."""
        forward = s.step_toward_enemy(force)
        options = []
        if s.dist() > 0:
            options.append(("Advance one Zone", forward))
        if s.may_seize(force):
            options.append(("Advance two Zones (SEIZE)", 2 * forward))
        options.append(("Hold", 0))
        if not s.at_home(force) and not s.fixed(force):
            options.append(("Step back one Zone", -forward))
        return options

    def may_seize(s, force):
        return s.dist() >= 2 and s.has_keyword(force, "SEIZE") and not s.has_obstacle(s.opp(force))

    def maneuver_phase(s):
        """The Active Player arranges and moves first, then the other player (3.5 p.2)."""
        s.phase = "Maneuver"
        for force in s.in_turn_order():
            s.arrange_rows(force)
            step = s.first_legal_choice(force, "maneuver", "Move your Force Marker?", s.maneuver_options(force))
            s.pos[force.i] += step or 0
            if step:
                s.moved_this_round.add(force.i)
            if step and step * s.step_toward_enemy(force) > 0:
                s.advanced_this_round.add(force.i)   # answers k: an actual Zone of advance, SEIZE included
            s.note(force, "MANEUVER", step=step or 0, zone=s.pos[force.i])

    def arrange_rows(s, force):
        """"Arrange your Frontline and Rear Area. Respect the Frontline limit." Each card moves at most once a step; keeping the
        rows is the first option, so the first-legal chooser keeps them."""
        moved = []
        while True:
            options = [("Move %s to the %s" % (s.card_words(force, unit), s.other_row_name(unit)), unit)
                       for unit in force.units if unit not in moved and s.may_change_row(force, unit)]
            options += s.join_options(force, moved)
            unit = s.first_legal_choice(force, "arrange", "Arrange your rows?",
                                        [("Keep the rows as they are", None)] + options) if options else None
            if unit is None:
                return
            if isinstance(unit, tuple):
                moved += s.join_in_play(force, *unit)
                continue
            unit.row = "R" if unit.row == "F" else "F"
            moved.append(unit)
            s.note(force, "ARRANGE", card=unit.c.code, row=unit.row, hidden=unit.hidden)

    def card_words(s, force, unit):
        return "your Hidden %s" % unit.c.code if unit.hidden else unit.c.code

    def other_row_name(s, unit):
        return "Rear Area" if unit.row == "F" else "Frontline"

    def may_change_row(s, force, unit):
        if unit in s.joined_this_round:
            return False   # "Keep the pair in the Rear Area until the next round" (3.5 p.3)
        return unit.row == "F" or len(force.front()) < s.R["front_limit"]

    def keep_frontline_limit(s, force):
        """"Move excess Frontline cards to the Rear Area if a new Zone has a lower limit" (one limit on Open Plain)."""
        while len(force.front()) > s.R["front_limit"]:
            options = [("Move %s to the Rear Area" % s.card_words(force, unit), unit) for unit in force.front()]
            unit = s.first_legal_choice(force, "frontline_limit", "Too many Frontline cards: move one back", options)
            unit.row = "R"
            s.note(force, "ARRANGE", card=unit.c.code, row="R", hidden=unit.hidden, why="Frontline limit")

    # ------------------------------------------------------------ Operations (3.5 p.4, p.5)
    def count_down_mission_tracks(s):
        """"The Active Player moves every waiting card one space toward H, then resolves cards at H in any order. The other
        player does the same." (3.5 p.4). "No one can respond to a countdown reaching H." The 21 print no "at the start of
        Operations" ability."""
        for force in s.in_turn_order():
            for waiting in force.track:
                waiting["t"] = max(0, waiting["t"] - 1)
            s.note(force, "COUNTDOWN", track=s.track_words(force))
            s.resolve_cards_at_h(force)

    def operations_phase(s):
        s.phase = "Operations"
        s.count_down_mission_tracks()
        passes, turn = 0, s.active
        while passes < 2:
            force = s.P[turn]
            s.activate_abilities(force)
            plan = s.first_legal_choice(force, "operations", "Your turn: attack, play an Effect, take an Action or pass?",
                                        s.turn_options(force))
            if plan is None:
                passes += 1
                s.note(force, "PASS")
            else:
                passes = 0
                s.take_the_turn(force, plan)
            turn = 1 - turn
        s.frontline_contest()

    def turn_options(s, force):
        """Attack, Pass, play an Effect, take an Action (3.5 p.4). The Effects and Actions are listed after Pass, so the
        first-legal chooser keeps the games of package 2b; the random chooser and a person choose among all of them."""
        attacks = [(s.attack_words(plan), plan) for plan in s.legal_attacks(force)]
        return attacks + [("Pass", None)] + s.effect_options(force) + s.action_options(force)

    def take_the_turn(s, force, plan):
        play = plan.get("play")
        if play == "effect":
            s.place_effect(force, plan)
        elif play == "action":
            s.take_action(force, plan)
        else:
            s.attack(force, plan)

    # ------------------------------------------------------------ activated Abilities (3.5 p.7)
    def activate_abilities(s, force):
        """Before the turn choice, one at a time, until the player stops ("Finish one Ability before starting another",
        3.5 p.7). An Ability opens no Response step. The card Abilities built in package 3a are listed after "No Ability",
        so the first-legal chooser uses only B03, as before."""
        while True:
            bases, cards = s.base_ability_options(force), s.card_ability_options(force)
            if not bases and not cards:
                return
            options = bases + [("No Ability", None)] + cards
            chosen = s.first_legal_choice(force, "ability", "Use an Ability?", options)
            if chosen is None:
                return
            use, arguments = chosen
            use(force, *arguments)

    def base_ability_options(s, force):
        """B03: "Exhaust this Base: Return a friendly Hidden Effect to hand. Gain 2 ISR." once a round; the Effect goes back
        unplayed. Only your own Hidden Effect can be chosen."""
        offers = [(fob, line, decoy) for fob in force.fobs for line in fob.c.lines_stamped(OPERATIONS_ABILITY)
                  if s.may_return_a_hidden_effect(fob, line) for decoy in force.units if decoy.hidden and decoy.c.is_decoy()]
        return [("%s: return your Hidden %s to hand, gain ISR" % (fob.name, decoy.c.code),
                 (s.return_hidden_effect, (fob, line, decoy))) for fob, line, decoy in offers]

    def may_return_a_hidden_effect(s, fob, line):
        if RETURN_HIDDEN_EFFECT not in line.body or fob.ex or EXHAUST_THIS_BASE not in line.costs():
            return False
        return not (line.once_a_round() and s.line_key(fob, line) in s.used_this_round)

    def return_hidden_effect(s, force, fob, line, decoy):
        fob.ex = True
        if line.once_a_round():
            s.used_this_round.add(s.line_key(fob, line))
        force.units.remove(decoy)
        force.hand.append(decoy.c)
        gain = GAIN_ISR_WORDS.search(line.body)
        s.gain_isr(force, int(gain.group(1)) if gain else 0)
        s.note(force, "ABILITY", card=fob.name, returned=decoy.c.code, isr=force.isr)

    # ------------------------------------------------------------ the Frontline contest (3.5 p.8)
    def contest_cards(s, force):
        """Each revealed Frontline Capability (a standalone Augment acts as one); FOBs by forward_base_in_contest."""
        cards = [unit for unit in s.revealed(force.front()) if unit.c.layout in FIGHTING_LAYOUTS]
        return cards + (list(force.fobs) if s.R["forward_base_in_contest"] else [])

    def frontline_strength(s, force):
        """"Count each revealed Frontline Capability once, including exhausted cards. Use its HOLD value instead of 1 if
        printed. Add 3 at your own home end." A Hidden card counts nothing."""
        total = sum(s.keyword_value(force, card, "HOLD") or 1 for card in s.contest_cards(force))
        return total + (s.R["contest_home_bonus"] if s.at_home(force) else 0)

    def frontline_classes(s, force):
        return len(set(card.c.cls for card in s.contest_cards(force)))

    def contest_loser(s):
        """The lower Strength loses; "More different Frontline Classes breaks a tie. If still tied, neither side loses.\""""
        first, second = s.P
        for measure in (s.frontline_strength, s.frontline_classes):
            if measure(first) != measure(second):
                return first if measure(first) < measure(second) else second
        return None

    def frontline_contest(s):
        """Only when the markers share a Zone. The loser loses 1 Homefront and retreats one Zone; ROUT forces a second unless
        the loser has OBSTACLE; then PURSUIT and the new Frontline limit."""
        if not s.contact():
            s.note(s.P[s.active], "CONTEST_SKIPPED", distance=s.dist())
            return
        loser = s.contest_loser()
        s.note(s.P[s.active], "CONTEST", strength=[s.frontline_strength(force) for force in s.P],
               classes=[s.frontline_classes(force) for force in s.P], loser=loser.i if loser else -1)
        if loser is None:
            return
        winner = s.opp(loser)
        s.lose_hf(loser, s.R["contest_loss"], "lost the Frontline contest")
        routed = s.has_keyword(winner, "ROUT") and not s.has_obstacle(loser)
        s.retreat(loser, winner, 1 + (s.R["rout_extra_zones"] if routed else 0))
        s.follow_the_retreat(winner, loser)
        for force in s.in_turn_order():
            s.keep_frontline_limit(force)

    def retreat(s, loser, winner, zones):
        """Each Zone back toward home; a step from the home end records Supremacy for the winner ("if the loser was already
        at home or the retreat pushes the marker past its home end"); the marker never leaves the Terrain."""
        for _ in range(zones):
            if s.at_home(loser):
                s.supremacy.add(winner.i)
                s.note(winner, "SUPREMACY", loser=loser.i, zone=s.pos[loser.i])
                return
            s.pos[loser.i] -= s.step_toward_enemy(loser)
            s.note(loser, "RETREAT", zone=s.pos[loser.i])

    def follow_the_retreat(s, winner, loser):
        """PURSUIT: "Follow the opposing marker by one Zone if permitted"; enemy OBSTACLE prevents it; never past it."""
        if s.dist() == 0 or not s.has_keyword(winner, "PURSUIT"):
            return
        if s.has_obstacle(loser):
            s.note(winner, "PURSUIT_STOPPED", why="enemy OBSTACLE")
            return
        follow = s.first_legal_choice(winner, "pursuit", "Follow the retreat one Zone?",
                                      [("Follow one Zone (PURSUIT)", 1), ("Stay", 0)])
        if follow:
            s.pos[winner.i] += s.step_toward_enemy(winner)
            s.note(winner, "PURSUIT", zone=s.pos[winner.i])

    # ------------------------------------------------------------ Sustainment (3.5 p.8, p.17)
    def sustainment_phase(s):
        s.phase = "Sustainment"
        for force in s.in_turn_order():
            s.gain_sustainment_isr(force)
            s.restock_bases(force)
        for force in s.in_turn_order():
            s.ready_cards(force)
        for force in s.in_turn_order():
            s.recover(force)

    def aircraft_ready_cost(s, unit):
        """"Pay its adjusted Ready cost plus ON STATION" (3.5 p.8, p.17); nothing lowers Ready in this package."""
        return unit.c.ready + unit.c.on_station

    def exhausted_aircraft(s, force):
        return [unit for unit in force.units if unit.ex and unit.c.is_aircraft()
                and (not unit.hidden or s.R["hidden_card_is_aircraft"])]

    def keep_aircraft_on_station(s, force):
        """Each aircraft still exhausted after the free Ready effects: pay, or discard it without Homefront loss."""
        for unit in s.exhausted_aircraft(force):
            cost = s.aircraft_ready_cost(unit)
            options = [("Ready %s for %d Supply (Ready %d + ON STATION %d)" % (unit.c.code, cost, unit.c.ready,
                                                                               unit.c.on_station), True)]
            options = (options if cost <= force.sup() else []) + [("Discard %s, no Homefront lost" % unit.c.code, False)]
            if s.first_legal_choice(force, "on_station", "Keep %s on station?" % unit.c.code, options):
                s.pay(force, cost)
                unit.ex = False
                s.note(force, "READY", card=unit.c.code, supply=cost, why="ON STATION")
            else:
                force.units.remove(unit)
                force.discard.extend(s.cards_of(unit))
                s.note(force, "AIRCRAFT_DISCARDED", card=unit.c.code, homefront=force.hf)

    def recover_options(s, force):
        """A damaged revealed Capability (a standalone Augment acts as one) or Operational permanent Base; never an FOB."""
        price = s.R["recover_supply_per_damage"]
        if force.sup() < price:
            return []
        cards = [unit for unit in s.revealed(force.units) if unit.dmg and unit.c.layout in FIGHTING_LAYOUTS]
        cards += [base for base in force.bases if base.dmg and not base.dev]
        return [("Remove 1 damage from %s for %d Supply" % (card.c.code, price), card) for card in cards]

    def recover(s, force):
        """"Spend 2 Supply per damage removed from a Capability or Operational permanent Base. You cannot repair a Forward
        Operating Base." (3.5 p.8 step 4). Leaving the damage is the first option. P07's attached line comes first."""
        s.recover_by_the_lines(force)
        while True:
            options = s.recover_options(force)
            card = s.first_legal_choice(force, "recover", "Repair damage?",
                                        [("Leave the damage", None)] + options) if options else None
            if card is None:
                return
            s.pay(force, s.R["recover_supply_per_damage"])
            card.dmg -= 1
            s.note(force, "RECOVER", card=card.c.code, supply=s.R["recover_supply_per_damage"], damage=card.dmg)

    def gain_sustainment_isr(s, force):
        gain = s.R["terrain_isr"]
        if s.field_positions(force) <= s.field_positions(s.opp(force)) - 2:
            gain += s.R["fewer_positions_isr"]
        s.gain_isr(force, gain)
        s.note(force, "ISR_GAINED", amount=gain, isr=force.isr)

    def restock_bases(s, force):
        for base in force.bases:
            base.ex = False
            base.sup = min(base.stock(), base.sup + base.restock())
            s.note(force, "RESTOCK", base=base.name, supply=base.sup)
        for fob in force.fobs:
            fob.ex = False
            s.note(force, "READY", card=fob.name, supply=0, why="Bases ready")

    def forward_base_readies(s, force):
        """B01, after Bases ready: "Exhaust this Base: Ready a damaged Frontline Capability for free." (S-82)."""
        for fob in force.fobs:
            if fob.ex or not fob.c.lines_stamped(SUSTAINMENT_READY):
                continue
            tired = [unit for unit in force.front() if unit.ex and unit.dmg > 0 and not unit.hidden
                     and unit.c.layout in FIGHTING_LAYOUTS]
            options = [("%s readies %s free" % (fob.name, unit.c.code), unit) for unit in tired]
            unit = s.first_legal_choice(force, "fob_ready", "Exhaust %s to ready a card?" % fob.name,
                                        options + [("Keep %s ready" % fob.name, None)]) if tired else None
            if unit is not None:
                fob.ex, unit.ex = True, False
                s.note(force, "READY", card=unit.c.code, supply=0, why=fob.name)

    def on_own_side(s, force):
        middle = (s.Z + 1) / 2.0
        here = s.pos[force.i]
        if s.R["midpoint_is_own_side"]:
            return here <= middle if force.i == 0 else here >= middle
        return here < middle if force.i == 0 else here > middle

    def ready_cards(s, force):
        """Free Ready effects first (B01); one Frontline card free on your own side of the midpoint; then pay READY."""
        s.forward_base_readies(force)
        if s.on_own_side(force):
            s.ready_one_free(force, "free_ready", [unit for unit in force.front() if unit.ex])
        s.keep_aircraft_on_station(force)
        while True:
            options = [("Ready %s for %d Supply" % (unit.c.code, unit.c.ready), unit) for unit in force.units
                       if unit.ex and unit.c.ready <= force.sup()]
            unit = s.first_legal_choice(force, "ready", "Pay to ready a card?", options + [("Done", None)])
            if unit is None:
                return
            s.pay(force, unit.c.ready)
            unit.ex = False
            s.note(force, "READY", card=unit.c.code, supply=unit.c.ready)

    # ------------------------------------------------------------ Assessment (3.5 p.8)
    def controls_objective(s, force):
        middle = (s.Z + 1) / 2.0
        return s.pos[force.i] >= middle if force.i == 0 else s.pos[force.i] <= middle

    def assessment_phase(s):
        s.phase = "Assessment"
        holders = [force for force in s.P if s.controls_objective(force)]
        if len(holders) == 1:
            s.lose_hf(s.opp(holders[0]), s.R["objective_loss"], "the enemy holds the objective")
        for force in s.in_turn_order():
            s.lose_hf(force, s.R["war_cost"], "war costs")
        s.check_victory()
        s.active = 1 - s.active

    # ------------------------------------------------------------ victory (3.5 p.8; answers 9)
    def devastated(s, force):
        """Both permanent Bases Degraded; FOBs never count (T04, B01 to B03, first line)."""
        return all(base.dev for base in force.bases)

    def conditions_met(s, force):
        enemy = s.opp(force)
        met = ["Homefront"] if enemy.hf <= 0 else []
        met += ["Devastation"] if s.devastated(enemy) else []
        return met + (["Supremacy"] if force.i in s.supremacy else [])

    def check_victory(s):
        """Checked at Assessment. Both qualifying: higher Homefront, then more conditions met, then a draw."""
        claims = {force.i: s.conditions_met(force) for force in s.P}
        qualifying = [force for force in s.P if claims[force.i]]
        if not qualifying:
            return
        winner = qualifying[0] if len(qualifying) == 1 else s.tie_order(claims)
        how = "+".join(claims[winner.i]) if winner else "both qualify, equal Homefront and conditions: a draw"
        s.note(s.P[s.active], "VICTORY", winner=winner.i if winner else -1, how=how)
        s.end(winner, how, now=True)

    def tie_order(s, claims):
        first, second = s.P
        if first.hf != second.hf:
            return first if first.hf > second.hf else second
        if len(claims[0]) != len(claims[1]):
            return first if len(claims[0]) > len(claims[1]) else second
        return None

    def decide_on_homefront(s, how):
        """"If nobody qualifies by round 8, higher Homefront wins"; equal is a draw (3.5 p.8)."""
        first, second = s.P
        if first.hf == second.hf:
            s.end(None, how + ": a draw", now=True)
        s.end(first if first.hf > second.hf else second, how, now=True)

    # ------------------------------------------------------------ package 3a: the Mission Track (3.5 p.4)
    def track_entry(s, force, design, space, choice=None):
        """A card on its owner's Mission Track: its space (0 is H), its kind, and the target or mode named at placement."""
        entry = dict(c=design, t=space, kind=TRACK_KINDS[design.effect_kind], effect=design.effect_kind, owner=force,
                     choice=choice or {})
        force.track.append(entry)
        return entry

    def track_words(s, force):
        return ["%s at %s" % (entry["c"].code, entry["t"] or "H") for entry in force.track]

    def resolve_cards_at_h(s, force):
        """"Resolves cards at H in any order": the owner picks; the first-legal chooser takes them as placed."""
        while True:
            at_h = [entry for entry in force.track if entry["t"] == 0]
            if not at_h:
                return
            options = [("Resolve your %s at H" % entry["c"].code, entry) for entry in at_h]
            s.reach_h(force, s.first_legal_choice(force, "h_order", "Resolve which card at H?", options))

    def reach_h(s, force, entry):
        """"Plan: Resolve at H." "Condition: At H, follow any final instruction and discard it." (3.5 p.4); C40 and P13
        print no final instruction. An Operator resolves its mission and returns to the field (3.5 p.7)."""
        if entry["effect"] == "Operator":
            return s.resolve_the_mission(force, entry)
        if entry["effect"] == "Plan":
            done = getattr(s, PLANS[entry["c"].code])(force, entry)
            s.note(force, "EFFECT_RESOLVED" if done else "EFFECT_NO_EFFECT", card=entry["c"].code, effect="Plan")
        s.spend_effect(force, entry)

    def spend_effect(s, force, entry):
        """"Discard spent Effects unless EXPEND sends them to the Ash Heap." None of the 21 prints EXPEND."""
        if entry in force.track:
            force.track.remove(entry)
            force.discard.append(entry["c"])
            s.note(force, "EFFECT_DISCARDED", card=entry["c"].code, effect=entry["effect"])

    def move_on_the_track(s, entry, spaces):
        """ADVANCE (spaces < 0) or DELAY (> 0): "between H and 3. Leave the printed timer unchanged." (3.5 p.4)"""
        entry["t"] = max(0, min(3, entry["t"] + spaces))
        s.note(entry["owner"], "TRACK_MOVED", card=entry["c"].code, space=entry["t"] or "H", spaces=spaces)

    def may_delay(s, entry):
        """A waiting Plan, not at H; at 3 only by delay_a_plan_at_three (answers k)."""
        return entry["effect"] == "Plan" and entry["t"] >= 1 and (entry["t"] < 3 or s.R["delay_a_plan_at_three"])

    # ------------------------------------------------------------ placing an Effect (3.5 p.4, p.5, p.14; Start_here)
    def effect_options(s, force):
        """Orders, Plans and Conditions from the hand as the turn's choice: "Name the chosen mode and targets before
        payment" (3.5 p.14; T-37); only what the player can pay; "Keep only one copy of each title on your track"."""
        options = []
        for design in dict.fromkeys(force.hand):
            if design.effect_kind not in PLACED_KINDS or effect_rule_of(design.code)[0] != "built":
                continue
            if not s.header_payable(force, design) or s.title_waiting(force, design):
                continue
            for label, choice in s.placements(force, design):
                options.append(("Place %s (%s)%s" % (design.code, design.effect_kind, label),
                                dict(play="effect", card=design, choice=choice)))
        return options

    def title_waiting(s, force, design):
        return design.effect_kind == "Condition" and any(entry["c"].title == design.title for entry in force.track)

    def placements(s, force, design):
        """An Order's targets or modes; "if possible" lets N13 be placed with none. A Plan or Condition names none."""
        if design.effect_kind != "Order":
            return [("", {})]
        found = getattr(s, ORDERS[design.code][0])(force)
        if not found and "if possible" in design.printed_lines[0].body:
            return [(" with no target", {})]
        return found

    def pulse_base(s, force, design):
        """"A Pulse also exhausts a matching ready Base. Pay its Supply from that Base." A Degraded Base pays for no Pulse."""
        wanted = s.R["pulse_bases"].get(design.pulse)
        return next((base for base in force.bases if base.c.code == wanted and not base.dev and not base.ex
                     and base.sup >= design.deploy), None)

    def header_payable(s, force, design, extra_isr=0):
        supply = s.pulse_base(force, design) is not None if design.pulse else design.deploy <= force.sup()
        return supply and design.header_isr + extra_isr <= force.isr

    def pay_header(s, force, design):
        """"Pay once, at placement." (3.5 p.4)"""
        if design.pulse:
            base = s.pulse_base(force, design)
            base.ex, base.sup = True, base.sup - design.deploy
        else:
            s.pay(force, design.deploy)
        force.isr -= design.header_isr
        force.hand.remove(design)

    def place_effect(s, force, play):
        """Pay, place (an Order at H, a Plan or Condition at its printed space), allow the one opposing Response, then
        finish the play if it remains legal; costs stay paid (3.5 p.4, p.5)."""
        design = play["card"]
        s.pay_header(force, design)
        space = 0 if design.effect_kind == "Order" else number(design.timer)
        entry = s.track_entry(force, design, space, play["choice"])
        s.note(force, "EFFECT_PLACED", card=design.code, effect=design.effect_kind, space=space or "H", supply=design.deploy,
               isr=design.header_isr, target=s.choice_words(force, entry["choice"]))
        cancelled = s.single_response(force, dict(kind=design.effect_kind, entry=entry, card=design))
        if design.effect_kind == "Order":
            s.finish_the_order(force, entry, cancelled)

    def finish_the_order(s, force, entry, cancelled):
        if cancelled:
            s.note(force, "EFFECT_CANCELLED", card=entry["c"].code, effect="Order")
        else:
            done = getattr(s, ORDERS[entry["c"].code][1])(force, entry)
            s.note(force, "EFFECT_RESOLVED" if done else "EFFECT_NO_EFFECT", card=entry["c"].code, effect="Order")
        s.spend_effect(force, entry)

    def choice_words(s, force, choice):
        target = choice.get("target")
        if target is None:
            return ""
        if isinstance(target, dict):
            return "%s at %s" % (target["c"].code, target["t"])
        return target.c.code if not target.hidden else "a Hidden card"

    def target_owner(s, choice):
        target = choice.get("target")
        if isinstance(target, dict):
            return target["owner"]
        return next((force for force in s.P if target is not None and s.is_in_play(force, target)), None)

    # ------------------------------------------------------------ the one Response outside an attack (3.5 p.5)
    def single_response(s, force, play):
        """"When you declare an Action or place an Order, Plan or Condition, your opponent may make one eligible Response.
        Resolve it first. ... Neither player may answer that Response." Returns True when it cancels the play (P06)."""
        opponent = s.opp(force)
        s.note(opponent, "RESPONSE_STEP_OPEN", play=play["kind"], card=play["card"].code)
        offers = s.play_responses(opponent, force, play)
        chosen = s.first_legal_choice(opponent, "play_response", "Respond to the %s?" % play["kind"],
                                      offers + [("No Response", None)]) if offers else None
        cancelled = bool(chosen) and chosen[0](opponent, force, play, *chosen[1:])
        s.note(opponent, "RESPONSE_STEP_CLOSED", responded=bool(chosen), cancelled=cancelled)
        return cancelled

    def play_responses(s, responder, player, play):
        """Each "Operations \u2022 Response" line on a ready revealed card of the responder (each costs Exhaust)."""
        offers = []
        for unit in responder.units:
            if unit.hidden or unit.ex:
                continue
            for code, line in s.lines_by_card(unit, OPERATIONS_RESPONSE):
                offers += s.response_line_offers(responder, player, play, unit, code, line)
        return offers

    def lines_by_card(s, unit, stamp):
        """(the code of the card that prints it, line) for each active line of this timing on a card in play."""
        return [(design.code, line) for design in s.cards_of(unit) for line in design.printed_lines
                if line.stamp == stamp and line in unit.c.active_lines]

    def response_line_offers(s, responder, player, play, unit, code, line):
        """N03 DELAY and N08 REVEAL answer a Plan's placement; standalone P06 cancels an Order targeting a friendly card."""
        if play["kind"] == "Plan" and line.keys.get("DELAY") and responder.i in s.advanced_this_round \
                and s.may_delay(play["entry"]):
            return [("%s: DELAY the new %s by %d" % (code, play["card"].code, line.keys["DELAY"]),
                     (s.delay_the_new_plan, unit, line))]
        if play["kind"] == "Plan" and line.keys.get("REVEAL"):
            return [("%s: REVEAL %s" % (code, s.hidden_label(player, card)), (s.reveal_at_placement, unit, card))
                    for card in player.units if card.hidden]
        if play["kind"] == "Order" and "Cancel an enemy Order" in line.body and \
                s.target_owner(play["entry"]["choice"]) is responder:
            return [("%s: cancel the %s" % (code, play["card"].code), (s.cancel_the_order, unit))]
        return []

    def delay_the_new_plan(s, responder, player, play, unit, line):
        unit.ex = True
        s.note(responder, "PLAY_RESPONSE", card=unit.c.code, answered=play["card"].code, line=line.body)
        s.move_on_the_track(play["entry"], line.keys["DELAY"])
        return False

    def reveal_at_placement(s, responder, player, play, unit, card):
        """N08: a revealed decoy goes to discard; the Plan stays on the track (T-19 to T-25)."""
        unit.ex = True
        s.note(responder, "PLAY_RESPONSE", card=unit.c.code, answered=play["card"].code, line="REVEAL")
        s.turn_face_up(player, card, "REVEAL")
        return False

    def cancel_the_order(s, responder, player, play, unit):
        """P06: "Cancel the whole Order, with costs spent." (T-35 to T-41)"""
        unit.ex = True
        s.note(responder, "PLAY_RESPONSE", card=unit.c.code, answered=play["card"].code, line="cancel")
        return True

    # ------------------------------------------------------------ Hidden enemy cards and Hidden Effects as a cost
    def hidden_enemy_cards(s, force):
        return [unit for unit in s.opp(force).units if unit.hidden]

    def reveal_one(s, force, why):
        """"REVEAL one Hidden enemy card if possible": the player picks which, by its place."""
        hidden = s.hidden_enemy_cards(force)
        if not hidden:
            return None
        options = [("REVEAL %s" % s.hidden_label(s.opp(force), unit), unit) for unit in hidden]
        unit = s.first_legal_choice(force, "reveal_target", "Reveal which Hidden card? (%s)" % why, options)
        return s.reveal_by_effect(force, unit, 0)

    def spend_a_hidden_effect(s, force, why):
        """P14, I41: "a separate friendly Hidden Effect on the field. Without one, the Plan has no effect." (S-63, S-64)"""
        if not s.friendly_hidden_effects(force):
            return False
        s.discard_a_hidden_effect(force, why)
        return True

    def discard_cards(s, force, count, why):
        """"Discard as many cards as possible if an effect forces a discard." (S-73); the discarding player picks."""
        for _ in range(min(count, len(force.hand))):
            options = [("Discard %s" % design.code, design) for design in force.hand]
            design = s.first_legal_choice(force, "discard_card", "Discard a card (%s)" % why, options)
            force.hand.remove(design)
            force.discard.append(design)
            s.note(force, "DISCARD", card=design.code, why=why)

    def lose_isr(s, force, amount, why):
        """"ISR never drops below zero." (S-72)"""
        lost = min(amount, force.isr)
        force.isr -= lost
        s.note(force, "ISR_LOST", amount=lost, isr=force.isr, why=why)

    def gain_isr_from(s, force, body, why):
        gain = ANY_GAIN_ISR_WORDS.search(body)
        if gain:
            s.gain_isr(force, int(gain.group(1)))
            s.note(force, "ISR_GAINED", amount=int(gain.group(1)), isr=force.isr, why=why)

    def draw_from(s, force, body, why):
        draw = DRAW_CARDS_WORDS.search(body)
        if draw:
            s.draw(force, int(draw.group(1)))
            s.note(force, "DRAW", cards=int(draw.group(1)), source=why)

    def is_capability(s, unit):
        return unit.c.layout in FIGHTING_LAYOUTS and not unit.hidden

    def body_of(s, entry):
        return entry["c"].printed_lines[0].body

    # ------------------------------------------------------------ the Orders: targets named at placement (T-37)
    def hidden_enemy_targets(s, force):
        return [(" revealing %s" % s.hidden_label(s.opp(force), unit), dict(mode="reveal", target=unit))
                for unit in s.hidden_enemy_cards(force)]

    def ready_enemy_capabilities(s, force):
        """P11: "a revealed ready enemy field Capability, including an independent Enabler or a paired Capability" (answers j)."""
        return [(" on %s" % unit.c.code, dict(mode="press", target=unit)) for unit in s.opp(force).units
                if s.is_capability(unit) and not unit.ex]

    def friendly_pairs(s, force):
        return [(" on your %s with %s" % (unit.c.code, s.attachment_of(unit).code), dict(mode="return", target=unit))
                for unit in force.units if s.attachment_of(unit) is not None]

    def friendly_defenders(s, force):
        """D40: "a surviving friendly defender from this round, even if already ready" (S-55)."""
        return [(" readying your %s" % unit.c.code, dict(mode="ready", target=unit)) for unit in force.units
                if unit in s.defended_this_round and s.is_capability(unit)]

    def enemy_supporters(s, force):
        """I40: "a ready revealed enemy card with a currently available SUPPORT line" (B02 included); text covered by an
        attachment is not an active line."""
        enemy = s.opp(force)
        return [card for card in enemy.units + enemy.fobs if not card.hidden and not card.ex and s.support_lines(card)]

    def false_traffic_targets(s, force):
        """I40: "DELAY 1 (enemy Plan or Operator) or exhaust an enemy supporter"."""
        plans = [(" delaying the enemy %s at %d" % (entry["c"].code, entry["t"]), dict(mode="delay", target=entry))
                 for entry in s.opp(force).track if s.may_delay(entry) or s.may_delay_an_operator(entry)]
        return plans + [(" exhausting %s" % card.c.code, dict(mode="exhaust", target=card))
                        for card in s.enemy_supporters(force)]

    def mission_update_targets(s, force):
        """C41: "ADVANCE a friendly Plan or Operator by 1, DELAY an enemy Operator by 1, or REVEAL a Hidden enemy card"."""
        plans = [(" advancing your %s at %d" % (entry["c"].code, entry["t"]), dict(mode="advance", target=entry))
                 for entry in force.track if entry["effect"] in ("Plan", "Operator") and entry["t"] >= 1]
        plans += [(" delaying the enemy %s at %d" % (entry["c"].code, entry["t"]), dict(mode="delay", target=entry))
                  for entry in s.opp(force).track if s.may_delay_an_operator(entry)]
        return plans + s.hidden_enemy_targets(force)

    # ------------------------------------------------------------ the Orders: resolution ("if possible", 3.5 p.14)
    def still_hidden_enemy(s, force, target):
        return target is not None and target.hidden and target in s.opp(force).units

    def reveal_then_gain_isr(s, force, entry):
        """N13: "REVEAL one Hidden enemy card if possible. Gain 2 ISR." A target gone: finish without that benefit."""
        target = entry["choice"].get("target")
        if s.still_hidden_enemy(force, target):
            s.reveal_by_effect(force, target, 0)
        s.gain_isr_from(force, s.body_of(entry), entry["c"].code)
        return True

    def exhaust_or_lose(s, force, entry):
        """P11: "Its owner must exhaust it or lose 2 Homefront (3 with an attachment)." The owner chooses (scope M48)."""
        target, enemy = entry["choice"]["target"], s.opp(force)
        if target not in enemy.units or target.ex or target.hidden:
            return False
        plain, paired_loss = map(int, PRESS_WORDS.search(s.body_of(entry)).groups())
        loss = paired_loss if s.attachment_of(target) is not None else plain
        options = [("Exhaust your %s" % target.c.code, True), ("Keep it ready and lose %d Homefront" % loss, False)]
        if s.first_legal_choice(enemy, "press", "%s: exhaust or lose Homefront?" % entry["c"].code, options):
            target.ex = True
            s.note(enemy, "EXHAUSTED", card=target.c.code, why=entry["c"].code)
        else:
            s.lose_hf_to_an_enemy_play(enemy, loss, "%s" % entry["c"].code)
        return True

    def return_the_attachment(s, force, entry):
        return s.return_attachment_to_hand(force, entry["choice"]["target"])

    def ready_for_the_next_attack(s, force, entry):
        """D40: "Ready a friendly Capability that defended this round. Its next attack this round gains +2 ATK." The
        bonuses add with no cap (drafts entry H, 3; next_attack_bonuses)."""
        target = entry["choice"]["target"]
        if target not in force.units or target not in s.defended_this_round:
            return False
        target.ex = False
        s.note(force, "READY", card=target.c.code, supply=0, why=entry["c"].code)
        s.add_next_attack_bonus(force, target, int(BONUS_WORDS.search(s.body_of(entry)).group(1)))
        return True

    def false_traffic_target_legal(s, force, choice):
        target = choice["target"]
        if choice["mode"] == "delay":
            return target in s.opp(force).track and (s.may_delay(target) or s.may_delay_an_operator(target))
        return target in s.enemy_supporters(force)

    def delay_or_exhaust_then_drain(s, force, entry):
        """I40: "An illegal target at resolution ends the whole Order." With any friendly Hidden card, the opponent loses 1
        ISR, to a minimum of zero (T-42 to T-51)."""
        choice = entry["choice"]
        if not s.false_traffic_target_legal(force, choice):
            return False
        if choice["mode"] == "delay":
            s.move_on_the_track(choice["target"], entry["c"].printed_lines[0].keys["DELAY"])
        else:
            choice["target"].ex = True
            s.note(s.opp(force), "EXHAUSTED", card=choice["target"].c.code, why=entry["c"].code)
        if any(unit.hidden for unit in force.units):
            s.lose_isr(s.opp(force), int(REMOVE_ISR_WORDS.search(s.body_of(entry)).group(1)), entry["c"].code)
        return True

    def advance_or_reveal(s, force, entry):
        """C41: ADVANCE moves a card toward H; "Stop at H and resolve or expire immediately" (3.5 p.13)."""
        choice = entry["choice"]
        if choice["mode"] == "reveal":
            if not s.still_hidden_enemy(force, choice["target"]):
                return False
            return s.reveal_by_effect(force, choice["target"], 0) is not None
        target = choice["target"]
        if choice["mode"] == "delay":
            return s.delay_an_enemy_operator(force, entry, target)
        if target not in force.track or target["t"] < 1:
            return False
        s.move_on_the_track(target, -entry["c"].printed_lines[0].keys["ADVANCE"])
        if target["t"] == 0:
            s.reach_h(force, target)
        return True

    # ------------------------------------------------------------ the Plans, at H
    def draw_then_discard(s, force, entry):
        """N37: "Draw 2 cards. Then discard 1 card.\""""
        s.draw_from(force, s.body_of(entry), entry["c"].code)
        s.discard_cards(force, int(DISCARD_CARDS_WORDS.search(s.body_of(entry)).group(1)), entry["c"].code)
        return True

    def reveal_then_cheapen_the_next_attack(s, force, entry):
        """P12: "REVEAL one Hidden enemy card if possible. Your next attack this round costs 2 less ISR, minimum 0.\""""
        s.reveal_one(force, entry["c"].code)
        s.attack_discount[force.i] = (s.round, int(LESS_ISR_WORDS.search(s.body_of(entry)).group(1)))
        s.note(force, "ATTACK_DISCOUNT", isr=s.attack_discount[force.i][1], why=entry["c"].code)
        return True

    def operational_bases(s, force):
        return list(force.fobs) + [base for base in force.bases if not base.dev]

    def offer_the_choice(s, force, entry):
        """P14: discard a friendly Hidden Effect, or nothing happens; "Opponent chooses 3 Homefront loss or 2 damage to one
        of their Operational Bases", an FOB or a permanent Base behind one, never a Degraded one; not an attack (answers 7)."""
        if not s.spend_a_hidden_effect(force, entry["c"].code):
            return False
        enemy = s.opp(force)
        loss, damage = map(int, CHOICE_WORDS.search(s.body_of(entry)).groups())
        options = [("Lose %d Homefront" % loss, None)] + [("Take %d damage on your %s" % (damage, base.name), base)
                                                          for base in s.operational_bases(enemy)]
        base = s.first_legal_choice(enemy, "false_choice", "%s: which loss?" % entry["c"].code, options)
        if base is None:
            s.lose_hf_to_an_enemy_play(enemy, loss, entry["c"].code)
            return True
        base.dmg += damage
        s.note(enemy, "BASE_DAMAGED", base=base.name, amount=damage, why=entry["c"].code)
        s.remove_losses([base])
        return True

    def drain_with_a_hidden_effect(s, force, entry):
        """I41: "Reveal and discard a friendly Hidden Effect to make your opponent lose 3 ISR and discard 1 card." The
        affected player picks the discard (answers g)."""
        if not s.spend_a_hidden_effect(force, entry["c"].code):
            return False
        enemy, body = s.opp(force), s.body_of(entry)
        s.lose_isr(enemy, int(LOSE_ISR_WORDS.search(body).group(1)), entry["c"].code)
        s.discard_cards(enemy, int(DISCARD_CARDS_WORDS.search(body).group(1)), entry["c"].code)
        return True

    def restock_and_ready_a_land_capability(s, force, entry):
        """S41: "Add 4 Supply to an Operational permanent Base. Ready one friendly Land Capability for free." Overflow is
        lost; the free Ready is separate (answers h)."""
        amount = int(ADD_SUPPLY_WORDS.search(s.body_of(entry)).group(1))
        bases = [("Add %d Supply to your %s" % (amount, base.name), base) for base in force.bases if not base.dev]
        base = s.first_legal_choice(force, "restock", "Which Base?", bases) if bases else None
        if base is not None:
            base.sup = min(base.stock(), base.sup + amount)
            s.note(force, "RESTOCK", base=base.name, supply=base.sup, why=entry["c"].code)
        tired = [unit for unit in force.units if unit.ex and s.is_capability(unit) and s.type_of(unit.c) == "Land"]
        s.ready_one_free(force, "convoy_ready", tired)
        return True

    # ------------------------------------------------------------ the Conditions, while they wait
    def control_from_conditions(s, force):
        """C40: "CONTROL 1 while you have a ready Intelligence Capability. Check before exhausting supporters.\""""
        total = 0
        for entry in force.track:
            line = entry["c"].printed_lines[0]
            if entry["effect"] == "Condition" and line.keys.get("CONTROL") and INTELLIGENCE_READY_WORDS.search(line.body):
                total += line.keys["CONTROL"] if s.has_ready_intelligence(force) else 0
        return total

    def has_ready_intelligence(s, force):
        return any(s.is_capability(unit) and not unit.ex and unit.c.cls == INTELLIGENCE_CLASS for unit in force.units)

    def cooperation_after_the_exchange(s, battle, survivors):
        """P13 while it waits: "After the first exchange each round where a friendly Capability takes damage and survives,
        gain 2 ISR." Actual exchange damage, survived; once a round for each player (drafts entry H, 2; answers 10)."""
        for force in s.in_turn_order():
            for entry in force.track:
                words = COOPERATION_WORDS.search(s.body_of(entry)) if entry["effect"] == "Condition" else None
                if words and (s.round, force.i) not in s.cooperation_awarded and s.cooperates(force, battle, survivors):
                    s.cooperation_awarded.add((s.round, force.i))
                    s.gain_isr(force, int(words.group(1)))
                    s.note(force, "ISR_GAINED", amount=int(words.group(1)), isr=force.isr, why=entry["c"].code)

    def cooperates(s, force, battle, survivors):
        return any(card in survivors and battle["marked"].get(card) and card in force.units and s.is_capability(card)
                   for card in (battle["attacker"], battle["target"]))

    # ------------------------------------------------------------ after the exchange: the Effects that wait for it
    def effects_after_the_exchange(s, battle, survivors):
        """Who defended (D40), P17's check of this exchange, and P13, after losses are removed."""
        s.defended_this_round.add(battle["target"])
        if not s.R["defended_means_final_defender"]:
            s.defended_this_round.add(battle["declared"])
        for force, design in battle.get("waiting_for_the_exchange", []):
            s.assess_the_destruction(force, design, battle, survivors)
        s.cooperation_after_the_exchange(battle, survivors)

    def assess_the_destruction(s, force, design, battle, survivors):
        """P17: "If your attacking pair destroys the defender in this exchange, gain 2 ISR and draw 1 card." The attacker
        still has its attachment at the exchange; the defender is destroyed; the attacker need not survive (S-44 to S-46)."""
        destroyed = battle["target"] not in survivors
        if destroyed and s.attachment_of(battle["attacker"]) is not None:
            body = design.printed_lines[0].body
            s.gain_isr_from(force, body, design.code)
            s.draw_from(force, body, design.code)
            s.note(force, "EFFECT_PAID_OFF", card=design.code)

    # ------------------------------------------------------------ Response Effects in a battle (3.5 p.4, p.5)
    def on_the_printed_side(s, force, battle, code, side):
        if code == "R10" and not s.R["either_side_plays_r10"]:
            side = "defending"
        return side == "either" or force is battle[side]

    def response_effect_payable(s, force, design, battle):
        jam = battle["jam"] if force is battle["defending"] else 0
        return s.header_payable(force, design, jam)

    def response_effect_offers(s, force, design, battle):
        """P09's cost names a card: one offer for each "another friendly Capability" ready to exhaust."""
        offer = dict(card=design, line=design.printed_lines[0], from_hand=True, extra=None)
        if design.code != "P09":
            return [offer]
        return [dict(offer, extra=unit) for unit in s.others_to_exhaust(force, battle)]

    def others_to_exhaust(s, force, battle):
        """P09: "a different ready friendly Capability from the defender" (S-40)."""
        return [unit for unit in force.units if s.is_capability(unit) and not unit.ex and unit is not battle["target"]]

    def play_response_effect(s, force, battle, offer):
        """"Play at H when the named event occurs. Resolve it immediately." Then it is spent."""
        design = offer["card"]
        jam = battle["jam"] if force is battle["defending"] else 0
        s.pay_header(force, design)
        force.isr -= jam
        if offer["extra"] is not None:
            offer["extra"].ex = True
        entry = s.track_entry(force, design, 0)
        s.note(force, "EFFECT_PLACED", card=design.code, effect="Response", space="H", supply=design.deploy,
               isr=design.header_isr)
        s.note(force, "RESPONSE", card=design.code, from_hand=True, intercept=0, defender=battle["target"].c.code,
               jam_paid=jam, line=design.printed_lines[0].body)
        getattr(s, RESPONSE_EFFECTS[design.code][2])(force, battle, offer)
        s.note(force, "EFFECT_RESOLVED", card=design.code, effect="Response")
        s.spend_effect(force, entry)

    def enemy_combatant(s, force, battle):
        return battle["attacker"] if force is battle["defending"] else battle["target"]

    def always_applies(s, force, battle):
        return True

    def attacks_a_land_capability(s, force, battle):
        target = battle["target"]
        return target.row != "Base" and s.is_capability(target) and s.type_of(target.c) == "Land"

    def attacker_is_land(s, force, battle):
        return s.type_of(battle["attacker"].c) == "Land"

    def attacker_is_paired(s, force, battle):
        return s.attachment_of(battle["attacker"]) is not None

    def enemy_combatant_is_paired(s, force, battle):
        card = s.enemy_combatant(force, battle)
        return s.attachment_of(card) is not None and card not in battle["silenced"]

    def add_atk_this_battle(s, force, battle, offer):
        """R06 "your attacker gains +2 ATK this battle"; P10 also "The defender gains +1 ATK this battle." (a bonus to a
        return only: 3.5 p.15)."""
        bonuses = [int(found) for found in THIS_BATTLE_WORDS.findall(offer["card"].printed_lines[0].body)]
        battle["bonus"] += bonuses[0]
        if len(bonuses) > 1:
            battle["defender_bonus"] = battle.get("defender_bonus", 0) + bonuses[1]
        s.note(force, "ATK_THIS_BATTLE", attacker=bonuses[0], defender=sum(bonuses[1:]), card=offer["card"].code)

    def midpoint_homefront_and_draw(s, force, battle, offer):
        """R10: "If defending at the midpoint, your opponent loses 1 Homefront. Draw 1 card." (either_side_plays_r10)"""
        body = offer["card"].printed_lines[0].body
        if force is battle["defending"] and s.pos[force.i] == (s.Z + 1) // 2:
            s.lose_hf_to_an_enemy_play(s.opp(force), int(LOSES_HOMEFRONT_WORDS.search(body).group(1)), offer["card"].code)
        s.draw_from(force, body, offer["card"].code)

    def ignore_the_enemy_attachment(s, force, battle, offer):
        s.ignore_attached_ability(force, battle, s.enemy_combatant(force, battle))

    def intercept_with_another_capability(s, force, battle, offer):
        """P09: "INTERCEPT 2 for your defender. The exhausted Capability takes 1 damage." on resolution, even if lethal,
        removed at once (S-40 to S-42)."""
        line, spent = offer["card"].printed_lines[0], offer["extra"]
        battle["prevented"] += line.keys["INTERCEPT"]
        spent.dmg += int(TAKES_DAMAGE_WORDS.search(line.body).group(1))
        s.note(force, "DAMAGE_TAKEN", card=spent.c.code, amount=spent.dmg, why=offer["card"].code)
        s.remove_losses([spent])

    def discard_or_lose_homefront(s, force, battle, offer):
        """P16: "its owner discards 1 card or loses 2 Homefront"; the attacking owner chooses and picks its own card; with no
        card to discard, the loss applies (answers g)."""
        owner, body = s.opp(force), offer["card"].printed_lines[0].body
        loss = int(LOSES_HOMEFRONT_WORDS.search(body).group(1))
        options = [("Discard a card", True)] if owner.hand else []
        if options and s.first_legal_choice(owner, "counter_claim", "Discard 1 card or lose %d Homefront?" % loss,
                                            options + [("Lose %d Homefront" % loss, False)]):
            s.discard_cards(owner, int(DISCARD_CARDS_WORDS.search(body).group(1)), offer["card"].code)
        else:
            s.lose_hf_to_an_enemy_play(owner, loss, offer["card"].code)

    def assess_at_the_exchange(s, force, battle, offer):
        battle.setdefault("waiting_for_the_exchange", []).append((force, offer["card"]))

    # ------------------------------------------------------------ P12's cheaper next attack
    def discount_held(s, force):
        held = s.attack_discount.get(force.i)
        return held[1] if held and held[0] == s.round else 0

    def discounted(s, force, price):
        return max(0, price - s.discount_held(force))

    def spend_attack_discount(s, force, plan):
        if s.discount_held(force):
            s.note(force, "ATTACK_DISCOUNT_USED", isr=s.discount_held(force))
        s.attack_discount.pop(force.i, None)

    # ------------------------------------------------------------ Actions (3.5 p.7)
    def action_options(s, force):
        """"Choose it as your turn. The card must be ready." Every printed cost payable; targets named first."""
        options = []
        for unit in force.units:
            if unit.hidden or unit.ex:
                continue
            for code, line in s.lines_by_card(unit, OPERATIONS_ACTION):
                if code not in ACTIONS or not all(s.cost_payable(force, unit, part) for part in line.costs()):
                    continue
                for label, target in getattr(s, ACTIONS[code][0])(force, unit):
                    options.append(("%s Action: %s%s" % (code, line.body.split(".")[0], label),
                                    dict(play="action", unit=unit, code=code, line=line, target=target)))
        return options

    def take_action(s, force, play):
        """It "always" exhausts and pays its costs at declaration (N36's discard before any Response, S-69); then the one
        opposing Response (none of the 63 answers an Action in this package); then it resolves if still legal."""
        unit, line = play["unit"], play["line"]
        unit.ex = True
        for part in line.costs():
            if part in (DISCARD_HIDDEN_EFFECT, REVEAL_AND_DISCARD_HIDDEN_EFFECT):
                s.discard_a_hidden_effect(force, "%s Action" % play["code"])
        s.note(force, "ACTION", card=play["code"], line=line.body)
        s.single_response(force, dict(kind="Action", card=unit.c))
        if unit in force.units:
            getattr(s, ACTIONS[play["code"]][1])(force, play)
            s.note(force, "ACTION_RESOLVED", card=play["code"])

    def no_target(s, force, unit):
        return [("", None)]

    def other_damaged_land_capabilities(s, force, unit):
        return [(" on your %s" % other.c.code, other) for other in force.units if other is not unit and other.dmg
                and s.is_capability(other) and s.type_of(other.c) == "Land"]

    def gain_isr_and_reveal_a_frontline_card(s, force, play):
        """N14: "Gain 2 ISR. If an enemy Frontline card is Hidden, REVEAL one.\""""
        s.gain_isr_from(force, play["line"].body, play["code"])
        front = [unit for unit in s.opp(force).front() if unit.hidden]
        if front:
            options = [("REVEAL %s" % s.hidden_label(s.opp(force), unit), unit) for unit in front]
            s.reveal_by_effect(force, s.first_legal_choice(force, "reveal_target", "Reveal which?", options), 0)

    def remove_damage_from_it(s, force, play):
        """N22, P07: "Remove up to 2 damage from another friendly Land Capability.\""""
        if play["target"] in force.units:
            s.remove_damage(force, play["target"], int(UP_TO_DAMAGE_WORDS.search(play["line"].body).group(1)), play["unit"])

    def gain_isr_and_cost_homefront(s, force, play):
        """N36: "Gain 2 ISR. Your opponent loses 2 Homefront.\""""
        s.gain_isr_from(force, play["line"].body, play["code"])
        s.lose_hf_to_an_enemy_play(s.opp(force), int(LOSES_HOMEFRONT_WORDS.search(play["line"].body).group(1)), play["code"])

    def ready_it_and_repair(s, force, play):
        """P01: "Ready another damaged friendly Land Capability. You may remove 1 damage from it.\""""
        target = play["target"]
        if target not in force.units:
            return
        target.ex = False
        s.note(force, "READY", card=target.c.code, supply=0, why=play["code"])
        amount = int(MAY_REMOVE_WORDS.search(play["line"].body).group(1))
        options = [("Remove %d damage from %s" % (amount, target.c.code), True), ("Leave it", False)]
        if s.first_legal_choice(force, "may_repair", "Remove damage?", options):
            s.remove_damage(force, target, amount, play["unit"])

    # ------------------------------------------------------------ activated Abilities of cards in play (3.5 p.7)
    def card_ability_options(s, force):
        """"Use each activated Ability once per round unless its text says otherwise ... it stays spent until the next
        Command phase, even if the card readies." Its printed costs payable. A Base's attachment (I44) gives its Ability."""
        options = []
        for unit in force.units + force.fobs + force.bases:
            if unit.hidden:
                continue
            for code, line in s.lines_by_card(unit, OPERATIONS_ABILITY):
                if code not in ABILITIES or s.line_key(unit, line) in s.used_this_round:
                    continue
                if all(s.cost_payable(force, unit, part) for part in line.costs()):
                    options += [("%s Ability: %s%s" % (code, line.body.split(".")[0], label),
                                 (s.use_card_ability, (unit, code, line, target)))
                                for label, target in getattr(s, ABILITIES[code][0])(force, unit)]
        return options

    def use_card_ability(s, force, unit, code, line, target):
        s.used_this_round.add(s.line_key(unit, line))
        for part in line.costs():
            if part == "Exhaust":
                unit.ex = True
            elif PAY_ISR_WORDS.match(part):
                force.isr -= int(PAY_ISR_WORDS.match(part).group(1))
            elif part == DISCARD_HIDDEN_EFFECT:
                s.discard_a_hidden_effect(force, "%s Ability" % code)
        s.note(force, "ABILITY", card=code, line=line.body, isr=force.isr)
        getattr(s, ABILITIES[code][1])(force, unit, line, target)

    def other_exhausted_capabilities(s, force, unit):
        return [(" on your %s" % other.c.code, other) for other in force.units
                if other is not unit and other.ex and s.is_capability(other)]

    def ready_another_capability(s, force, unit, line, target):
        """R04: "Ready another friendly Capability. If that Capability is Unmanned, gain 1 ISR.\""""
        target.ex = False
        s.note(force, "READY", card=target.c.code, supply=0, why=unit.c.code)
        if "Unmanned" in target.c.tags:
            s.gain_isr_from(force, line.body, unit.c.code)

    def enemy_plans_to_delay(s, force, unit):
        return [(" on the enemy %s at %d" % (entry["c"].code, entry["t"]), entry) for entry in s.opp(force).track
                if s.may_delay(entry)]

    def delay_an_enemy_plan(s, force, unit, line, target):
        """I43: "Move one enemy Plan 1 space away from H." A Plan reaching H at the countdown cannot be delayed (T-82 to
        T-87): it has resolved before any turn."""
        s.move_on_the_track(target, 1)

    def gain_isr_by_the_line(s, force, unit, line, target):
        """I44 attached: "Gain 2 ISR." (its cost, a friendly Hidden Effect discarded, is paid by use_card_ability)."""
        s.gain_isr_from(force, line.body, unit.c.code)

    # ------------------------------------------------------------ package 3b: the price, the supporters, the attack lines
    def attached_targeting_cut(s, attacker):
        """P02 attached: "Operations \u2022 Targeting: Reduce targeting ISR by 1, minimum 0." on the attacking pair."""
        found = [TARGETING_CUT_WORDS.search(line.body) for line in attacker.c.active_lines]
        return sum(int(words.group(1)) for words in found if words)

    def attackers_price(s, attacker, profile, target, supporters):
        return max(0, s.targeting_price(profile, target, supporters) - s.attached_targeting_cut(attacker))

    def attacker_prevention_of(s, supporter):
        """R11's Support line: "Prevent the next 1 damage to the friendly attacker this battle." (S-39: once, this battle)"""
        found = [ATTACKER_PREVENT_WORDS.search(line.body) for line in s.support_lines(supporter)]
        return sum(int(words.group(1)) for words in found if words)

    def may_return_on(s, target, attacker):
        return any(s.may_hit(profile, attacker.c) for profile in target.c.profiles())

    def supporters_bonus(s, player, attacker, supporters):
        """M43: "Gain +2 ATK if a Sustainment card supports this attack or is attached to this unit." (S-27); F43: "Gain +1
        ATK with two or more supporters." Read at declaration, once the supporters are committed."""
        bonus = 0
        for line in attacker.c.active_lines:
            sustainment = SUSTAINMENT_BONUS_WORDS.search(line.body)
            if sustainment and s.sustainment_card_helps(attacker, supporters):
                bonus += int(sustainment.group(1))
            many = SUPPORTERS_BONUS_WORDS.search(line.body)
            if many and len(supporters) >= 2:
                bonus += int(many.group(1))
        if bonus:
            s.note(player, "LINE_BONUS", card=attacker.c.code, atk=bonus)
        return bonus

    def sustainment_card_helps(s, attacker, supporters):
        wanted, attached = s.R["sustainment_card_class"], s.attachment_of(attacker)
        return (attached is not None and attached.cls == wanted) or any(unit.c.cls == wanted for unit in supporters)

    # ------------------------------------------------------------ package 3b: before removal (3.5 p.17; S-52)
    def would_fall(s, card):
        if isinstance(card, PermanentBase):
            return not card.dev and card.dmg >= card.c.dur
        return card.dmg >= card.c.dur

    def before_removal(s, battle):
        """X01 attached: "Battle \u2022 Before removal: Prevent destruction or degradation from battle damage. Leave 1 DUR."
        (cost "Expend Air Cover"). 3.5 p.17: "send Air Cover to the Ash Heap. Remove its bonuses, then set the recipient
        to 1 remaining Durability. Keep readiness unchanged. Both sides still deal damage." Its owner chooses; P08 ignores
        it as an attached ability."""
        for card in (battle["attacker"], battle["target"]):
            if not s.lines_now(card, BEFORE_REMOVAL, battle) or not s.would_fall(card):
                continue
            owner, cover = s.owner_of(card), s.attachment_of(card)
            options = [("Expend %s: keep your %s on 1 Durability" % (cover.code, card.c.code), True),
                       ("Let your %s fall" % card.c.code, False)]
            if s.first_legal_choice(owner, "before_removal", "Expend Air Cover before removal?", options):
                s.expend_air_cover(owner, card, cover)

    def expend_air_cover(s, owner, card, cover):
        card.c = card.c.carrier
        owner.ash.append(cover)
        card.dmg = card.c.dur - 1
        s.note(owner, "AIR_COVER_EXPENDED", card=cover.code, carrier=card.c.code, durability_left=card.c.dur - card.dmg)

    # ------------------------------------------------------------ package 3b: Homefront prevention (N16; Trial_rules)
    def lose_hf_to_an_enemy_play(s, force, amount, why):
        """N16: "When losing Homefront: Prevent up to 2 Homefront loss from one enemy Action or Effect." (Exhaust, once a
        round). "Apply after the choice and before subtracting Homefront. ... no extra Response window ... can prevent
        only remaining loss." Called only for a loss an enemy Action or Effect causes: war costs, contests, the objective,
        destroyed cards, Bases, Operator missions and attached abilities call lose_hf itself."""
        remaining = amount
        while remaining > 0:
            options = [("Exhaust your %s: prevent up to %d of %d Homefront loss" % (unit.c.code, most, remaining),
                        (unit, line, most)) for unit, line, most in s.homefront_guards(force)]
            chosen = s.first_legal_choice(force, "prevent_homefront", "Prevent Homefront loss (%s)?" % why,
                                          options + [("Take the loss", None)]) if options else None
            if chosen is None:
                break
            remaining -= s.prevent_homefront(force, chosen, remaining, why)
            if not s.R["homefront_prevention_copies_add"]:
                break
        s.lose_hf(force, remaining, why)

    def homefront_guards(s, force):
        """Your own ready revealed cards with a "When losing Homefront" line not used this round, its costs payable."""
        offers = []
        for unit in force.units:
            if unit.hidden or unit.ex:
                continue
            for line in unit.c.lines_stamped(WHEN_LOSING_HOMEFRONT):
                words = PREVENT_HOMEFRONT_WORDS.search(line.body)
                spent = line.once_a_round() and s.line_key(unit, line) in s.used_this_round
                if words and not spent and all(s.cost_payable(force, unit, part) for part in line.costs()):
                    offers.append((unit, line, int(words.group(1))))
        return offers

    def prevent_homefront(s, force, chosen, remaining, why):
        unit, line, most = chosen
        unit.ex = True
        s.used_this_round.add(s.line_key(unit, line))
        prevented = min(most, remaining)
        s.note(force, "HOMEFRONT_PREVENTED", card=unit.c.code, amount=prevented, why=why)
        return prevented

    # ------------------------------------------------------------ package 3b: Operators (3.5 p.7; Start_here; answers i)
    def operators_away(s, force):
        return [entry for entry in force.track if entry["effect"] == "Operator"]

    def from_the_frontline(s, force, unit):
        """"Use the INFILTRATE Action from the Frontline." A pair by paired_operator_may_infiltrate."""
        if unit.row != "F" or OPERATOR_TAG not in unit.c.tags:
            return []
        if s.attachment_of(unit) is not None and not s.R["paired_operator_may_infiltrate"]:
            return []
        return [(" from the Frontline", None)]

    def start_a_mission(s, force, play):
        """"Exhaust the Operator, pay its mission cost and place it face up at its timer. Reserve its field position for its
        return." INFILTRATE 1 starts at timer 1; neither Operator prints another mission cost (answers i)."""
        unit, line = play["unit"], play["line"]
        force.units.remove(unit)
        entry = dict(c=unit.c, t=line.keys["INFILTRATE"], kind="operator", effect="Operator", owner=force, choice={},
                     unit=unit, mission=line)
        force.track.append(entry)
        s.note(force, "MISSION_STARTED", card=unit.c.code, space=entry["t"])

    def resolve_the_mission(s, force, entry):
        """"At H, resolve the mission and return the Operator face up and exhausted to the Rear Area." N16 does not cover
        Operator missions (Trial_rules), so the mission's Homefront loss is lose_hf itself."""
        mission, enemy, code = MISSION_WORDS.search(entry["mission"].body).group(1), s.opp(force), entry["c"].code
        drain = OPPONENT_ISR_WORDS.search(mission)
        if drain:
            s.lose_isr(enemy, int(drain.group(1)), code)
        loss = MISSION_HOMEFRONT_WORDS.search(mission)
        if loss:
            s.lose_hf(enemy, int(loss.group(1)), "%s mission" % code)
        if MISSION_REVEAL in mission:
            s.reveal_one(force, code)
        force.track.remove(entry)
        unit = entry["unit"]
        unit.row, unit.ex, unit.hidden = "R", True, False
        force.units.append(unit)
        s.note(force, "MISSION_RESOLVED", card=code, row="R", exhausted=True)

    def may_delay_an_operator(s, entry):
        """"DELAY ... Operator" (I40, C41) moves an Operator on the track; "Stop at 3." (3.5 p.13)"""
        return entry["effect"] == "Operator" and 1 <= entry["t"] < 3

    def delay_an_enemy_operator(s, force, entry, target):
        if target not in s.opp(force).track or not s.may_delay_an_operator(target):
            return False
        s.move_on_the_track(target, entry["c"].printed_lines[0].keys["DELAY"])
        return True

    # ------------------------------------------------------------ package 3b: N15, your own marker back one Zone
    def may_step_back(s, force):
        """Never off the Terrain; enemy FIX prevents a voluntary step back at distance 0 or 1 (the released fixed())."""
        return not s.at_home(force) and not s.fixed(force)

    def displacement_targets(s, force):
        if s.R["displacement_needs_a_step"] and not s.may_step_back(force):
            return []
        return [(" moving your marker back one Zone", dict(mode="displace"))]

    def move_your_marker_back(s, force, entry):
        """N15: "Unless FIX prevents it, move your marker back one Zone. Your opponent may use PURSUIT.\""""
        if not s.may_step_back(force):
            s.note(force, "DISPLACEMENT_PREVENTED", why="FIX" if s.fixed(force) else "at home")
            return False
        s.pos[force.i] -= s.step_toward_enemy(force)
        if s.R["displacement_is_a_move"]:
            s.moved_this_round.add(force.i)
        s.note(force, "DISPLACED", zone=s.pos[force.i])
        s.follow_the_retreat(s.opp(force), force)
        return True

    # ------------------------------------------------------------ package 3b: Recover by a line; joining in play
    def recover_by_the_lines(s, force):
        """P07 attached: "Sustainment \u2022 Recover: If still exhausted, remove up to 2 damage from this card." Free; all it
        may remove is removed (more damage removed is never worse)."""
        for unit in list(force.units):
            for line in unit.c.lines_stamped(SUSTAINMENT_RECOVER):
                words = STILL_EXHAUSTED_WORDS.search(line.body)
                if words and unit.ex and unit.dmg:
                    removed = min(int(words.group(1)), unit.dmg)
                    unit.dmg -= removed
                    s.note(force, "RECOVERED_BY_LINE", card=unit.c.code, removed=removed, damage=unit.dmg)

    def join_options(s, force, moved):
        """"Attach an Augment already in play": a revealed standalone Enabler and an eligible Capability of yours, neither
        moved yet this step (3.5 p.3)."""
        options = []
        for enabler in force.units:
            if enabler in moved or enabler.hidden or enabler.c.layout != "Enabler":
                continue
            for carrier in s.eligible_carriers(force, enabler.c):
                if carrier in force.units and carrier not in moved:
                    options.append(("Attach your %s to your %s in the Rear Area" % (enabler.c.code, carrier.c.code),
                                    (enabler, carrier)))
        return options

    def join_in_play(s, force, enabler, carrier):
        """"Move both cards to the Rear Area. Slide the Augment under an eligible Capability there. Pay no additional Supply
        or Lift. Add the damage on both cards. Destroy the pair if it reaches its new Durability. If either card was
        exhausted, the pair remains exhausted. Keep the pair in the Rear Area until the next round." (3.5 p.3)"""
        force.units.remove(enabler)
        carrier.row, carrier.c = "R", Pair(carrier.c, enabler.c)
        carrier.dmg += enabler.dmg
        carrier.ex = carrier.ex or enabler.ex
        s.joined_this_round.add(carrier)
        s.note(force, "JOINED", card=enabler.c.code, carrier=carrier.c.code, damage=carrier.dmg, exhausted=carrier.ex)
        s.remove_losses([carrier])
        return [carrier]
