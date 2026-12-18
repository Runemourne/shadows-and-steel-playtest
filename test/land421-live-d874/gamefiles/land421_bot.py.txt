"""Land 4.2.1: a first bot (Sprint 17, package 4).

A sensible opponent for the lead's development team, not a strong one. Every choice the rules ask of a seat with no person
is rated by a short rule a player could say aloud, from the exchange as it will resolve: attack when the trade is good,
keep a guard or a Response for when it changes who survives, do not spend what next round needs, go for the way to win the
force is closest to and defend against the one the enemy is closest to.

The choosing part is a mixin, Land421Bot, so any game class of the rules module can take it:

    class BotGame(Land421Bot, engine.Land421Game)      # this file
    class PageBotGame(Land421Bot, page_421.PageGame)   # the page, in a later step

A person's seat is never rated or steered: the mixin hands every choice of a person's seat (and of a seat it does not play)
to the game's own first_legal_choice unchanged. A kind of choice with no rating falls back to the first legal option and is
counted by name in bot_kinds. The bot rolls no dice: equal ratings go to the option listed first, so a seeded game is the
same game each time. It reads only what its seat may see: a Hidden enemy card is rated by its place, never by its face.
Python 3.8.
"""
import os
import sys

LAND421_DIR = os.path.dirname(os.path.abspath(__file__))
if LAND421_DIR not in sys.path:
    sys.path.insert(0, LAND421_DIR)
import land421_engine as engine  # noqa: E402

# What one thing is worth, in Investment points (a force spends 100).
HOMEFRONT = 1.2          # one Homefront
HOMEFRONT_LATE = 2.5     # one Homefront once that force is at 6 or less
ISR = 0.4                # one ISR
SUPPLY = 0.35            # one Supply
WIN = 40.0               # a way to win reached
FIRST_DEGRADE = 8.0      # the first permanent Base Degraded: half of Devastation
LAST_SHIELD = 3.0        # the last Forward Operating Base gone: the permanent Bases open
READY_CARD = 0.6         # a ready card kept ready (for a guard, a Response or the next attack)
HIDDEN_ENEMY = 3.0       # an unseen enemy card, rated by its place
CARD_IN_HAND = 0.6       # an Effect kept in hand
SUPPLY_RESERVE = 2       # Supply kept for next round's Ready
TIE_STEP = 1e-6          # equal ratings: the option listed first

# Each kind of choice the rules ask, and the rating that answers it (a method of Land421Bot).
RATINGS = dict(
    deploy="rate_command_choice", reveal="rate_reveal_in_command", maneuver="rate_marker_step",
    arrange="rate_row_change", frontline_limit="rate_frontline_move", operations="rate_turn",
    ability="rate_ability", guard="rate_guard", response="rate_response", return_profile="rate_return_profile",
    play_response="rate_play_response", hidden_effect_cost="rate_hidden_effect_to_spend",
    degrade_ready="rate_free_ready", free_ready="rate_free_ready", convoy_ready="rate_free_ready",
    pursuit="rate_pursuit", on_station="rate_on_station", recover="rate_repair", fob_ready="rate_fob_ready",
    ready="rate_paid_ready", h_order="rate_order_at_h", reveal_target="rate_reveal_target",
    discard_card="rate_discard", press="rate_press", false_choice="rate_loss_choice", restock="rate_restock",
    counter_claim="rate_discard_or_homefront", may_repair="rate_may_repair", before_removal="rate_air_cover",
    prevent_homefront="rate_homefront_prevention",
)
# What an Effect placed as the turn's choice is worth before its costs, by card code (the targets add to it).
EFFECT_WORTH = dict(N13=1.0, P11=2.5, P15=-1.0, D40=1.5, I40=1.2, C41=1.2, N37=1.6, P12=1.0, P14=3.0, I41=2.5,
                    S41=2.0, C40=1.2, P13=1.5)
NEEDS_A_HIDDEN_EFFECT = ("P14", "I41")


class Land421Bot(object):
    """The bot's side of is_human. bot_seats: the seats it plays (None: every seat with no person)."""
    bot_seats = None

    # ------------------------------------------------------------ the choosing part
    def first_legal_choice(s, player, kind, prompt, options):
        if s.is_human(player) or not s.bot_plays(player):
            return super(Land421Bot, s).first_legal_choice(player, kind, prompt, options)
        ranked = s.rated_options(player, kind, options)
        s.count_kind(kind, ranked is not None)
        if ranked is None:
            ranked = [(-place, label, payload) for place, (label, payload) in enumerate(options)]
        return s.decide(player, kind, prompt, ranked)

    def rated_options(s, player, kind, options):
        """Each option with its rating; None for a kind with no rating, or a payload its rating cannot read (that choice
        falls back to the first legal option and is counted as unrated, so no shape of payload stops a game)."""
        rating = RATINGS.get(kind)
        if rating is None:
            return None
        rate = getattr(s, rating)
        try:
            return [(rate(player, payload) - place * TIE_STEP, label, payload)
                    for place, (label, payload) in enumerate(options)]
        except (AttributeError, TypeError, KeyError, IndexError, ValueError, StopIteration):
            return None

    def bot_plays(s, player):
        return s.bot_seats is None or player.i in s.bot_seats

    def count_kind(s, kind, rated):
        if not hasattr(s, "bot_kinds"):
            s.bot_kinds = {}
        tally = s.bot_kinds.setdefault(kind, [0, 0])
        tally[0 if rated else 1] += 1

    def open_battle(s, player, plan):
        """Keeps the attack that is open, for the guard, the Response window and the return."""
        battle = super(Land421Bot, s).open_battle(player, plan)
        s.bot_battle = battle
        return battle

    # ------------------------------------------------------------ what things are worth
    def homefront_worth(s, force):
        return HOMEFRONT_LATE if force.hf <= 6 else HOMEFRONT

    def loss_if_it_falls(s, card):
        """What its owner loses if it falls: its cards and Homefront; a Base, the step toward Devastation."""
        owner = s.owner_of(card)
        if isinstance(card, engine.PermanentBase):
            other_degraded = any(base.dev for base in owner.bases if base is not card)
            return card.c.hf * s.homefront_worth(owner) + (WIN if other_degraded else FIRST_DEGRADE)
        if isinstance(card, engine.ForwardBase):
            shield = LAST_SHIELD if len(owner.fobs) == 1 else 0
            return card.c.investment + card.c.hf * s.homefront_worth(owner) + shield
        cards = sum(design.investment for design in s.cards_of(card))
        return cards + card.c.hf * s.homefront_worth(owner)

    def damage_worth(s, card, damage):
        """The whole loss if this damage destroys it; else a share of it for the damage that stays."""
        if damage <= 0:
            return 0.0
        left = card.c.dur - card.dmg
        if damage >= left:
            return s.loss_if_it_falls(card)
        share = 0.7 if card.row == "Base" else 0.5
        return s.loss_if_it_falls(card) * share * damage / float(max(1, card.c.dur))

    def readiness_worth(s, unit):
        """A ready card: it can attack, guard, respond or hold CONTROL this round."""
        profiles = [profile.atk for profile in unit.c.profiles()]
        return READY_CARD + 0.25 * max(profiles + [0]) + (0.5 if unit.c.keys.get("GUARD") else 0)

    def design_worth(s, design):
        return design.investment + 0.5 * design.hf

    # ------------------------------------------------------------ the exchange as it will resolve
    def exchange_forecast(s, battle):
        """(dealt, returned) if the exchange were now: the numbers as they stand, prevention taken off."""
        attacker, target, profile = battle["attacker"], battle["target"], battle["profile"]
        dealt = profile.atk + s.fire_support_bonus(battle["supporters"], profile, target) + battle["bonus"]
        answers = [one.atk for one in target.c.profiles() if s.may_hit(one, attacker.c)]
        returned = max(answers) + s.defending_bonus(battle, target) if answers else 0
        return max(0, dealt - battle["prevented"]), returned

    def trade(s, battle):
        """The attacker's gain less its cost: what falls or is damaged on each side."""
        dealt, returned = s.exchange_forecast(battle)
        target, attacker = battle["target"], battle["attacker"]
        gain = s.damage_worth(target, dealt)
        suppress = s.attack_keys(attacker, battle["profile"], battle).get("SUPPRESS")
        if suppress and 0 < dealt < target.c.dur - target.dmg and target.row != "Base" and not target.ex:
            gain += READY_CARD
        return gain - s.damage_worth(attacker, returned)

    def battle_of(s, player, plan):
        """The battle a plan would open, built without spending anything (open_battle spends the next-attack bonus)."""
        held = s.next_attack_bonus.get(plan["attacker"], (s.round, 0))
        bonus = (held[1] if held[0] == s.round else 0) + s.attacking_bonus(plan["attacker"], plan["profile"])
        bonus += s.R["ambush_atk"] if plan["attacker"].hidden else 0
        jam = sum(unit.c.support_keys().get("JAM", 0) for unit in plan["supporters"])
        return dict(plan, attacking=player, defending=s.opp(player), declared=plan["target"], prevented=0, jam=jam,
                    bonus=bonus, marked={}, guard_bonus=0, silenced=set())

    def worst_answer(s, battle):
        """The trade after the defender's best visible answer: a guard stepping in, or a Response on the field."""
        worst = s.trade(battle)
        for guard in s.eligible_guards(battle):
            bonus = s.guard_line_bonus(guard, battle["target"])
            worst = min(worst, s.trade(dict(battle, target=guard, guard_bonus=bonus)))
        shields = [offer["prevents"] for offer in s.field_responses(battle["defending"], battle)]
        if shields:
            worst = min(worst, s.trade(dict(battle, prevented=max(shields))))
        return worst

    # ------------------------------------------------------------ Operations: the turn's choice
    def rate_turn(s, player, plan):
        if plan is None:
            return 0.0
        if plan.get("play") == "effect":
            return s.rate_effect(player, plan)
        if plan.get("play") == "action":
            return s.rate_action(player, plan)
        return s.rate_attack(player, plan)

    def rate_attack(s, player, plan):
        """Attack when the trade is good: what falls on each side, less the ISR and the supporters spent."""
        spent = plan["price"] * ISR + len(plan["supporters"]) * READY_CARD
        if plan["attacker"].hidden:
            spent += plan["attacker"].c.deploy * SUPPLY
        if plan.get("hidden_target"):
            return s.hidden_target_worth(player, plan) - spent
        return s.worst_answer(s.battle_of(player, plan)) - spent

    def hidden_target_worth(s, player, plan):
        """An unseen card: it may be a decoy; a Frontline one screens the Rear Area. Its face is not read."""
        return 1.0 + (0.5 if plan["target"].row == "F" else 0) - s.damage_worth(plan["attacker"], 1) * 0.5

    def rate_effect(s, player, play):
        design, choice = play["card"], play["choice"]
        worth = EFFECT_WORTH.get(design.code, 0.5) + s.target_worth(player, design, choice)
        if design.code in NEEDS_A_HIDDEN_EFFECT and not s.friendly_hidden_effects(player):
            worth = -1.0
        if choice.get("mode") == "displace":
            worth = s.displacement_worth(player)
        return worth - design.deploy * SUPPLY - design.header_isr * ISR

    def target_worth(s, player, design, choice):
        """The target named at placement: a ready strong card to press, a waiting Plan near H to delay."""
        target, mode = choice.get("target"), choice.get("mode")
        if target is None:
            return 0.0
        if isinstance(target, dict):
            return 0.5 if target["t"] <= 2 else 0.0
        if mode == "press":
            return 0.2 * max([profile.atk for profile in target.c.profiles()] + [0])
        if mode == "ready":
            return s.readiness_worth(target) if target.ex else -1.0
        if mode == "return":
            return 1.5 if target.dmg >= target.c.dur - 1 else 0.0
        return 0.3 if target.row == "F" else 0.0

    def rate_action(s, player, play):
        code, target, body = play["code"], play["target"], play["line"].body
        if engine.ACTIONS.get(code, ("", ""))[1] == "start_a_mission":
            return s.mission_worth(player, play)
        worth = -READY_CARD
        gain = engine.ANY_GAIN_ISR_WORDS.search(body)
        worth += int(gain.group(1)) * ISR if gain else 0
        hurt = engine.LOSES_HOMEFRONT_WORDS.search(body)
        worth += int(hurt.group(1)) * s.homefront_worth(s.opp(player)) if hurt else 0
        if target is not None:
            worth += min(2, target.dmg) * s.loss_if_it_falls(target) * 0.5 / max(1, target.c.dur)
            worth += s.readiness_worth(target) if code == "P01" and target.ex else 0
        if code == "N14" and any(unit.hidden for unit in s.opp(player).front()):
            worth += 0.5
        return worth

    # ------------------------------------------------------------ Abilities
    def rate_ability(s, player, chosen):
        if chosen is None:
            return 0.0
        use, arguments = chosen
        if use.__name__ == "return_hidden_effect":
            return 2 * ISR - 0.6
        unit, code, line, target = arguments
        cost = sum(int(found.group(1)) for found in map(engine.PAY_ISR_WORDS.match, line.costs()) if found) * ISR
        if "Exhaust" in line.costs():
            cost += s.readiness_worth(unit)
        if code == "R04":
            return s.readiness_worth(target) + (ISR if "Unmanned" in target.c.tags else 0) - cost
        return 1.0 - cost   # I43: one enemy Plan a space further from H

    # ------------------------------------------------------------ the fight's choices: guard, Responses, return
    def rate_guard(s, player, guard):
        """Guard when the guard survives and the target would not, or the trade is better for it."""
        battle = getattr(s, "bot_battle", None)
        if guard is None or battle is None:
            return 0.0
        bonus = s.guard_line_bonus(guard, battle["target"])
        guarded = dict(battle, target=guard, guard_bonus=bonus)
        return s.trade(battle) - s.trade(guarded) - 0.4

    def rate_response(s, player, offer):
        """Play when it changes who survives; pass when it changes nothing."""
        battle = getattr(s, "bot_battle", None)
        if offer is None or battle is None:
            return 0.0
        if offer.get("from_hand"):
            return s.rate_response_effect(player, battle, offer)
        shielded = dict(battle, prevented=battle["prevented"] + offer["prevents"])
        worth = s.trade(battle) - s.trade(shielded)
        return worth - s.response_cost(player, battle, offer["card"], offer["line"])

    def response_cost(s, player, battle, card, line):
        cost = battle["jam"] * ISR if player is battle["defending"] else 0
        for part in line.costs():
            damage = engine.TAKE_DAMAGE_WORDS.match(part)
            if part == "Exhaust":
                cost += s.readiness_worth(card) * 0.5
            elif damage:
                cost += s.damage_worth(card, int(damage.group(1)))
            elif part == engine.DISCARD_HIDDEN_EFFECT:
                cost += 1.0
        return cost

    def rate_response_effect(s, player, battle, offer):
        design = offer["card"]
        jam = battle["jam"] if player is battle["defending"] else 0
        cost = design.deploy * SUPPLY + (design.header_isr + jam) * ISR + CARD_IN_HAND
        return s.response_effect_gain(player, battle, offer) - cost

    def response_effect_gain(s, player, battle, offer):
        code, sign = offer["card"].code, 1 if player is battle["attacking"] else -1
        if code in ("R06", "P10"):
            bonuses = [int(found) for found in engine.THIS_BATTLE_WORDS.findall(offer["card"].printed_lines[0].body)]
            stronger = dict(battle, bonus=battle["bonus"] + bonuses[0],
                            defender_bonus=battle.get("defender_bonus", 0) + sum(bonuses[1:]))
            return sign * (s.trade(stronger) - s.trade(battle))
        if code == "P09":
            shielded = dict(battle, prevented=battle["prevented"] + offer["card"].printed_lines[0].keys["INTERCEPT"])
            return s.trade(battle) - s.trade(shielded) - s.damage_worth(offer["extra"], 1) - READY_CARD
        if code == "P17":
            dealt = s.exchange_forecast(battle)[0]
            return 2 * ISR + CARD_IN_HAND if dealt >= battle["target"].c.dur - battle["target"].dmg else 0.0
        if code == "P16":
            return 2 * s.homefront_worth(s.opp(player)) * 0.6
        if code == "R10":
            at_midpoint = player is battle["defending"] and s.pos[player.i] == (s.Z + 1) // 2
            return CARD_IN_HAND + (s.homefront_worth(s.opp(player)) if at_midpoint else 0)
        return 0.3   # P08: the attached ability ignored; its numbers stay

    def rate_return_profile(s, player, profile):
        return float(profile.atk)

    # ------------------------------------------------------------ the one Response outside an attack
    def rate_play_response(s, player, chosen):
        """Answer a Plan that would resolve soon, or an Order aimed at a friendly card; each costs a ready card."""
        if chosen is None:
            return 0.0
        answer, unit = chosen[0].__name__, chosen[1]
        worth = dict(delay_the_new_plan=1.5, reveal_at_placement=1.0, cancel_the_order=2.5).get(answer, 0.5)
        return worth - s.readiness_worth(unit) * 0.5

    def rate_hidden_effect_to_spend(s, player, unit):
        return -s.design_worth(unit.c)

    # ------------------------------------------------------------ Command: deploy, hide, attach, upgrade, withdraw
    def rate_command_choice(s, player, choice):
        if choice is None:
            return 0.0
        kind, card, where = choice
        rating = dict(deploy_card=s.rate_deploy, hide_card=s.rate_hide, attach_card=s.rate_attach,
                      upgrade_card=s.rate_upgrade, withdraw_card=s.rate_withdraw)[kind]
        return rating(player, card, where)

    def supply_left_worth(s, player, cost):
        """Do not spend what next round needs: Supply below the reserve costs extra."""
        short = max(0, SUPPLY_RESERVE - (player.sup() - cost))
        return -cost * SUPPLY - short * SUPPLY

    def rate_deploy(s, player, design, row):
        worth = 0.6 * s.design_worth(design) + s.supply_left_worth(player, design.deploy)
        if row == "Base":
            return worth + (LAST_SHIELD if not player.fobs else 0.5)
        return worth + s.row_fit(player, design, row)

    def row_fit(s, player, design, row):
        """Close fighters and HOLD on the Frontline (it screens the Rear Area); ranged and Air cards behind it."""
        close = design.profile is not None and design.profile.band == "Close"
        front_card = close or bool(design.keys.get("HOLD")) or bool(design.keys.get("GUARD"))
        if design.domain == "Air":
            front_card = False
        fit = 0.8 if (row == "F") == front_card else 0.0
        if row == "F" and design.domain != "Air" and not s.revealed(player.front()):
            fit += 1.0
        return fit

    def rate_hide(s, player, design, row):
        """A decoy is worth most while few are down; a Response or an Order is worth more in hand."""
        if design.is_decoy():
            hidden = len(s.friendly_hidden_effects(player))
            worth = (1.2, 0.6)[hidden] if hidden < 2 else 0.1
            worth -= 0.8 if design.effect_kind == "Response" else 0.4
            return worth + (0.2 if row == "F" else 0)
        return 0.4 * s.design_worth(design) - 0.5 + (0.3 if row == "F" else 0)

    def rate_attach(s, player, design, carrier):
        """Attach when it gives the carrier a profile it lacks or keeps it alive; else it fights alone."""
        worth = 0.8 * (design.dur_delta + design.atk_delta) + 0.3 * len(design.attached_strip)
        bands = [profile.band for profile in carrier.c.profiles()]
        if design.alternate_profile is not None and design.alternate_profile.band not in bands:
            worth += 2.0
        return worth + s.supply_left_worth(player, design.deploy)

    def rate_upgrade(s, player, design, unit):
        gain = 0.8 * (design.investment - unit.c.investment) + 0.5 * unit.dmg
        return gain + s.supply_left_worth(player, s.upgrade_cost(unit, design))

    def rate_withdraw(s, player, unit, row):
        """Never a healthy card for no reason; a card one hit from falling may be saved."""
        if unit.dmg == 0 or unit.c.dur - unit.dmg > 1:
            return -3.0
        return 0.3 * s.loss_if_it_falls(unit) + (unit.c.deploy // 2) * SUPPLY - 1.0

    def rate_reveal_in_command(s, player, unit):
        """Turn a Hidden card up when it would count in a contest soon; else keep the ambush."""
        if unit is None:
            return 0.0
        contest_soon = unit.row == "F" and s.dist() <= 1
        return (1.0 if contest_soon else -0.5) + s.supply_left_worth(player, unit.c.deploy)

    # ------------------------------------------------------------ Maneuver: the marker, the rows, the pursuit
    def rate_marker_step(s, player, step):
        """Hold the objective; step into a contest only when it wins, the more when a win there records Supremacy."""
        mine = s.pos[player.i] + (step or 0)
        enemy = s.opp(player)
        distance = abs(mine - s.pos[enemy.i])
        middle = (s.Z + 1) / 2.0
        holds = mine >= middle if player.i == 0 else mine <= middle
        worth = s.homefront_worth(enemy) if holds else 0.0
        if distance == 0:
            worth += s.contest_outlook(player, mine)
        return worth + 0.3 * (s.reach_at(player, distance) - s.reach_at(enemy, distance))

    def contest_outlook(s, player, mine):
        enemy = s.opp(player)
        home = s.home(player)
        strength = sum(s.keyword_value(player, card, "HOLD") or 1 for card in s.contest_cards(player))
        strength += s.R["contest_home_bonus"] if mine == home else 0
        theirs = s.frontline_strength(enemy)
        if strength > theirs:
            return s.homefront_worth(enemy) + (WIN if s.at_home(enemy) else 0)
        if strength < theirs:
            return -s.homefront_worth(player) - (WIN if mine == home else 0)
        return 0.0

    def reach_at(s, force, distance):
        """How many of the force's ready cards have a profile that would reach at this distance."""
        bands = [profile.band for unit in s.revealed(force.units) if not unit.ex for profile in unit.c.profiles()]
        return sum(1 for band in bands if band == "Theater" or (band == "Tactical" and distance <= s.R["tactical_reach"])
                   or distance == 0)

    def rate_row_change(s, player, unit):
        if unit is None:
            return 0.0
        if isinstance(unit, tuple):
            return s.rate_join_in_play(player, *unit)
        to_front = unit.row == "R"
        fit = s.row_fit(player, unit.c, "F") - s.row_fit(player, unit.c, "R") if not unit.hidden else 0.0
        if unit.dmg and unit.c.dur - unit.dmg <= 1:
            fit -= 1.0 if to_front else -1.0
        return (fit if to_front else -fit) - 0.3

    def rate_join_in_play(s, player, enabler, carrier):
        """Join an Enabler already in play to a carrier when the pair gains what attaching gains, never when the added
        damage would destroy the pair; it gives up the Enabler's own action, and both sit in the Rear Area this round."""
        if enabler.dmg + carrier.dmg >= carrier.c.dur + enabler.c.dur_delta:
            return -s.loss_if_it_falls(carrier)
        return s.rate_attach(player, enabler.c, carrier) - s.readiness_worth(enabler) - (0.5 if carrier.row == "F" else 0)

    def rate_frontline_move(s, player, unit):
        return -(s.keyword_value(player, unit, "HOLD") or (0 if unit.hidden else 1))

    def rate_pursuit(s, player, follow):
        if not follow:
            return 0.0
        return 0.5 if s.frontline_strength(player) >= s.frontline_strength(s.opp(player)) else -0.5

    # ------------------------------------------------------------ Sustainment: ready, on station, repair
    def rate_free_ready(s, player, unit):
        return s.readiness_worth(unit) + 0.1 * s.design_worth(unit.c)

    def rate_paid_ready(s, player, unit):
        if unit is None:
            return 0.0
        return s.readiness_worth(unit) + s.supply_left_worth(player, unit.c.ready)

    def rate_on_station(s, player, keep):
        """Keep an aircraft on station when it is worth its Supply; a discard loses the card, not Homefront."""
        unit = next(unit for unit in s.exhausted_aircraft(player))
        if keep:
            return s.supply_left_worth(player, s.aircraft_ready_cost(unit))
        return -0.8 * s.design_worth(unit.c)

    def rate_repair(s, player, card):
        if card is None:
            return 0.0
        mended = s.loss_if_it_falls(card) * 0.5 / max(1, card.c.dur)
        return mended + s.supply_left_worth(player, s.R["recover_supply_per_damage"])

    def rate_fob_ready(s, player, unit):
        return 0.2 if unit is None else s.readiness_worth(unit)

    def rate_order_at_h(s, player, entry):
        return 0.0

    def rate_restock(s, player, base):
        return float(base.stock() - base.sup)

    def rate_may_repair(s, player, repair):
        return 1.0 if repair else 0.0

    # ------------------------------------------------------------ Effects: targets, discards, losses
    def rate_reveal_target(s, player, unit):
        return 0.5 if unit.row == "F" else 0.0

    def rate_discard(s, player, design):
        return -s.design_worth(design)

    def rate_press(s, player, exhaust):
        """Exhaust the card, or keep it ready and lose Homefront: the cheaper."""
        target = s.bot_pressed(player)
        if exhaust:
            return -s.readiness_worth(target) if target is not None else -READY_CARD
        loss = 3 if target is not None and s.attachment_of(target) is not None else 2
        return -loss * s.homefront_worth(player)

    def bot_pressed(s, player):
        """The ready card a pressing Order names: the newest Order on the enemy track aimed at one of ours."""
        for entry in reversed(s.opp(player).track):
            target = entry["choice"].get("target")
            if target is not None and not isinstance(target, dict) and target in player.units:
                return target
        return None

    def rate_loss_choice(s, player, base):
        """Homefront, or damage to an Operational Base: the cheaper."""
        if base is None:
            return -3 * s.homefront_worth(player)
        return -s.damage_worth(base, 2)

    def rate_discard_or_homefront(s, player, discard):
        if discard:
            return -min(s.design_worth(design) for design in player.hand) * 0.5
        return -2 * s.homefront_worth(player)

    # ------------------------------------------------------------ package 3b: Air Cover, Homefront prevention, missions
    def rate_air_cover(s, player, expend):
        """Spend the Air Cover when the card would otherwise fall: the cover goes to the Ash Heap with it either way."""
        return 1.0 if expend else 0.0

    def rate_homefront_prevention(s, player, chosen):
        """Prevent the loss when the Homefront saved is worth more than keeping the card ready."""
        if chosen is None:
            return 0.0
        unit, _line, most = chosen
        return most * s.homefront_worth(player) - s.readiness_worth(unit) * 0.5

    def mission_worth(s, player, play):
        """An Operator's mission: what the enemy loses at H, less the card's place on the field until it returns."""
        mission = engine.MISSION_WORDS.search(play["line"].body)
        words = mission.group(1) if mission else ""
        drain = engine.OPPONENT_ISR_WORDS.search(words)
        loss = engine.MISSION_HOMEFRONT_WORDS.search(words)
        worth = int(drain.group(1)) * ISR if drain else 0
        worth += int(loss.group(1)) * s.homefront_worth(s.opp(player)) if loss else 0
        worth += 0.5 if engine.MISSION_REVEAL in words and s.hidden_enemy_cards(player) else 0
        held = s.keyword_value(player, play["unit"], "HOLD") or 1
        return worth - s.readiness_worth(play["unit"]) - 0.5 * held

    def displacement_worth(s, player):
        """Step back by an Order only when the step back is worth more than staying where the marker is."""
        back = -s.step_toward_enemy(player)
        return s.rate_marker_step(player, back) - s.rate_marker_step(player, 0)


class BotGame(Land421Bot, engine.Land421Game):
    """A game of Land 4.2.1 with the bot in bot_seats (every seat with no person, if None); any other seat with no person
    plays by the game's own chooser ("first" or "random")."""

    def __init__(s, first_roster, second_roster, designs, bot_seats=None, **options):
        s.bot_seats = None if bot_seats is None else tuple(bot_seats)
        s.bot_kinds, s.bot_battle = {}, None
        engine.Land421Game.__init__(s, first_roster, second_roster, designs, **options)


def unrated_kinds(game):
    """The kinds of choice the bot was asked and answered by the first legal option, by name."""
    return sorted(kind for kind, (_, unrated) in getattr(game, "bot_kinds", {}).items() if unrated)
