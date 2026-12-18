"""Land 4.2.1, the page enough to play (Sprint 17, package 7a): the game as the page sees it.

The page asks this file, and only this file, about the game. It plays a Land421Game (land421/land421_engine.py, not edited)
the way the released page plays its game (game/gamefiles/browser_play.py.txt): every time the person chooses, the game is
played again from the start with the same seed and every answer so far, and it stops at the next question. So nothing
needs a thread, and a saved list of answers is the whole game.

What the page shows is built here from the game object and its events (Game.evl, written by note), never from the say
lines. An enemy Hidden card leaves this file as a face-down card with no code, title, numbers or lines; events that name
one (HIDE, ARRANGE, ABILITY) are told without it. Later parts (attachments as one stack, the Mission Track) are added as
more fields of the view below. Python 3.8.

Used two ways:
  in the browser (Pyodide):  page_421.handle(path, json_body) -> json text (paths: /cards, /start, /choose, /view)
  from a shell, for the proofs:  python3 land421/page/page_421.py truth  (reads a JSON request on stdin)
"""
import csv
import json
import os
import random
import re
import sys

PAGE_DIR = os.path.dirname(os.path.abspath(__file__))
LAND421_DIR = os.path.dirname(PAGE_DIR)
if LAND421_DIR not in sys.path:
    sys.path.insert(0, LAND421_DIR)
import land421_engine as engine  # noqa: E402
import merged_engine  # noqa: E402  (put on the path by land421_engine)
import land421_bot  # noqa: E402  (package 4's bot, the page's default opponent from 7c)

VERSION = "0.3"   # 0.3 (7c): the bot, one-option choices answered by the page; 0.2 (7b): pairs, the Mission Track, copies
DESIGNS = engine.load_designs()
ROSTERS = engine.load_rosters(DESIGNS)
FORCES = sorted(ROSTERS)
# The opponents the engine offers today (Land421Game's chooser): the first legal option, or any legal option at random from
# the game's own dice. A better opponent is package 4.
BOT_CHOICES = (("bot", "The bot"), ("first", "Test opponent: plays the first legal choice"),
               ("random", "Test opponent: chooses at random among legal choices"))
BOTS = dict(BOT_CHOICES)

# The columns of Cards.csv a card prints, in the order the card reader shows them, with the words it puts before each.
# Left out: the art key and credit, the editor's columns (display_*, word counts, editor_flag, source_id, the colours,
# profile_variant), and card_id (the code is shown apart).
PRINTED = (
    ("title", ""), ("card_type", ""), ("layout", "Layout"), ("joint_class", "Class"), ("tags", "Tags"),
    ("generation", "Generation"), ("investment", "Investment"), ("deploy_or_supply", "Deploy / Supply"),
    ("ready", "Ready"), ("hf", "HF"), ("atk", "ATK"), ("range", "Range"), ("target", "Target"), ("dur", "DUR"),
    ("conc", "CONC"), ("timer", "Timer"), ("isr", "ISR"), ("mission_timer", "Mission timer"), ("stock", "Stock"),
    ("gain", "Gain"), ("lift", "Lift"), ("pulse_tag", "Pulse tag"), ("base_type", "Base type"),
    ("on_station", "ON STATION"), ("stamp", ""), ("cost_1", "Cost"), ("limit_1", "Limit"), ("body", ""),
    ("second", ""), ("cost_2", "Cost"), ("limit_2", "Limit"), ("more", ""), ("eligible", "Attaches to"),
    ("attach_supply", "Attach Supply"), ("attached_name", "Attached name"), ("atk_delta", "ATK when attached"),
    ("dur_delta", "DUR when attached"), ("conc_delta", "CONC when attached"), ("alt_atk", "Alternate ATK"),
    ("alt_range", "Alternate range"), ("alt_target", "Alternate target"), ("upgrade_from", "Upgrades from"),
)
EMPTY = ("", "-", "\u2013", "\u2014")


def card_rows(path=None):
    """Every row of Cards.csv as the lead sends it, keyed by card code: the printed columns only, as text."""
    with open(path or os.path.join(engine.DATA_DIR, "Cards.csv"), encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))
    return dict((row["card_id"].strip(), dict((column, (row.get(column) or "").strip()) for column, _ in PRINTED))
                for row in rows)


def catalog():
    """The 63 designs for the card reader, the printed columns' labels, and the four forces with their piles."""
    rosters = {}
    for name in FORCES:
        roster = ROSTERS[name]
        rosters[name] = dict((pile, [design.code for design in roster[pile]]) for pile in ("entry", "main", "bases"))
    return dict(version=VERSION, cards=card_rows(), printed=[list(pair) for pair in PRINTED], forces=FORCES,
                rosters=rosters, bots=[list(pair) for pair in BOT_CHOICES], rules=dict(homefront=engine.RULES_421["homefront"], zones=engine.RULES_421["zones"],
                                            last_round=engine.RULES_421["last_round"]))


class Pause(BaseException):
    """Raised at the person's next question, so the replay stops there (not an Exception: nothing in the engine catches it)."""


class PageGame(engine.Land421Game):
    """The engine's game with three things kept for the page: the payloads of the person's options (to mark the cards a
    choice concerns), the attack that is open (for the exchange panel), and a stable name for each Forward Operating Base.
    No rule is changed: each method calls the engine's own and returns what it returns."""

    def decide(s, p, kind, prompt, opts):
        if opts and s.is_human(p):
            s.page_payloads = [option[2] for option in opts]
            if kind == "before_removal" and s.page_battle is not None:
                # package 7c: Air Cover's options carry True or False; the page marks the pair they are about
                pair = next((card for card in (s.page_battle["attacker"], s.page_battle["target"])
                             if " your %s " % card.c.code in opts[0][1] + " "), None)
                s.page_payloads = [pair for _option in opts]
        return engine.Land421Game.decide(s, p, kind, prompt, opts)

    def note(s, player, kind, **facts):
        if kind == "DEPLOY" and facts.get("row") == "Base" and player.fobs:
            s.page_fob_count = getattr(s, "page_fob_count", 0) + 1
            player.fobs[-1].page_id = "fob%d" % s.page_fob_count
        before = len(s.evl)
        engine.Land421Game.note(s, player, kind, **facts)
        if len(s.evl) > before:
            # the codes of the second seat's face-down cards as this event happened: its words never name one of them
            if not hasattr(s, "page_masks"):
                s.page_masks = {}
            s.page_masks[before] = frozenset(unit.c.code for unit in s.P[1].units if unit.hidden)

    def open_battle(s, player, plan):
        battle = engine.Land421Game.open_battle(s, player, plan)
        s.page_battle, s.page_battle_start = battle, len(s.evl)
        return battle

    def exchange(s, player, battle):
        engine.Land421Game.exchange(s, player, battle)
        s.page_last = dict(battle=battle, events=s.evl[s.page_battle_start:], marked=dict(battle.get("marked") or {}))
        s.page_battle = None



class PageBotGame(land421_bot.Land421Bot, PageGame):
    """The page's game with the bot in seat 1 (land421_bot.py: "class PageBotGame(Land421Bot, page_421.PageGame)")."""
    bot_seats = (1,)


class Session:
    """One game: the two forces, the seed, who goes first, and the person's answers so far. The person is seat 0."""

    def __init__(s, mine, theirs, seed, first, answers=None, bot="first", auto=True):
        if mine not in ROSTERS or theirs not in ROSTERS:
            raise ValueError("Unknown force: %s or %s" % (mine, theirs))
        if bot not in BOTS:
            raise ValueError("Unknown opponent: %s" % bot)
        s.mine, s.theirs, s.seed, s.first, s.bot = mine, theirs, int(seed), int(first), bot
        s.auto = auto   # False: every choice waits for an answer, one-option ones too (the engine alone, for the proof)
        s.answers = list(answers or [])
        s.game, s.pending = None, None
        s.run()

    def run(s):
        merged_engine.Unit.N[0] = 0   # the released Unit numbers its cards from a counter: start it again for each replay
        if s.bot == "bot":   # package 7c: the bot (land421_bot.py) plays seat 1; the person's seat is never rated or steered
            game = PageBotGame(ROSTERS[s.mine], ROSTERS[s.theirs], DESIGNS, seed=s.seed, first=s.first, log=True)
        else:
            game = PageGame(ROSTERS[s.mine], ROSTERS[s.theirs], DESIGNS, seed=s.seed, first=s.first, log=True,
                            chooser=s.bot)
        game.page_battle = game.page_last = None
        game.page_payloads, game.page_auto = [], []
        used = [0]
        session = s

        def chooser(obj, player, kind, prompt, labels):
            if len(labels) == 1 and session.auto:
                # package 7c, item 4: a choice with one option asks nothing; the page answers it and the log says so. It is
                # not kept in the answers: a replay meets the same one-option choice and answers it the same way.
                obj.page_auto.append((len(obj.evl), obj.round, kind, labels[0]))
                return 0
            if used[0] < len(session.answers):
                answer = session.answers[used[0]]
                used[0] += 1
                if not 0 <= answer < len(labels):
                    raise ValueError("Answer %d has no option %d" % (used[0], answer))
                return answer
            session.pending = dict(kind=kind, prompt=prompt, labels=list(labels), payloads=list(obj.page_payloads))
            raise Pause()

        game.human, game.human_pid = chooser, 0
        s.pending = None
        try:
            game.play()
        except Pause:
            pass
        s.game = game

    def choose(s, index):
        if s.pending is None or not 0 <= index < len(s.pending["labels"]):
            raise ValueError("No such option")
        s.answers.append(index)
        s.run()

    def record(s):
        return dict(mine=s.mine, theirs=s.theirs, seed=s.seed, first=s.first, bot=s.bot, answers=list(s.answers))


# ------------------------------------------------------------ the view: what the person may see
def unit_id(thing, owner_seat):
    if isinstance(thing, merged_engine.Unit):
        return thing.uid
    if isinstance(thing, engine.PermanentBase):
        return "s%d-%s" % (owner_seat, thing.c.code)
    if isinstance(thing, engine.ForwardBase):
        return "s%d-%s" % (owner_seat, getattr(thing, "page_id", "fob"))
    return None


def owner_seat(game, thing):
    for force in game.P:
        if game.is_in_play(force, thing):
            return force.i
    return 0


def shows_face(game, force, unit, viewer):
    return not getattr(unit, "hidden", False) or force.i == viewer


def card_view(game, force, unit, viewer=0):
    seen = shows_face(game, force, unit, viewer)
    view = dict(id=unit_id(unit, force.i), hidden=bool(getattr(unit, "hidden", False)), ex=bool(unit.ex),
                dmg=unit.dmg, row=unit.row)
    if seen:
        view.update(code=unit.c.code, title=unit.c.title, dur=unit.c.dur, atk=unit.c.atk)
        attached = getattr(unit.c, "attachment", None)
        if attached is not None:   # a pair: the carrier's card with its attachment, the numbers the pair plays with
            view["pair"] = dict(carrier=unit.c.carrier.code, carrier_title=unit.c.carrier.title, attachment=attached.code,
                                attachment_title=attached.title)
    if isinstance(unit, engine.PermanentBase):
        view.update(supply=unit.sup, stock=unit.stock(), degraded=bool(unit.dev), lift=unit.lift_given(),
                    gain=unit.restock())
    return view


def side_view(game, force, viewer=0):
    mine = force.i == viewer
    view = dict(seat=force.i, force=force.name, you=mine, homefront=max(0, force.hf), isr=force.isr, lift=force.lift,
                supply=force.sup(), lift_next=game.lift_available(force), zone=game.pos[force.i],
                home=game.home(force), supremacy=force.i in game.supremacy,
                bases=[card_view(game, force, base, viewer) for base in force.bases],
                fobs=[card_view(game, force, fob, viewer) for fob in force.fobs],
                front=[card_view(game, force, unit, viewer) for unit in force.units if unit.row == "F"],
                rear=[card_view(game, force, unit, viewer) for unit in force.units if unit.row == "R"],
                hand_count=len(force.hand), entry_count=len(force.ie), main_count=len(force.mf),
                discard=[design.code for design in force.discard], ash=[design.code for design in force.ash],
                track=[track_view(force, entry, index, viewer) for index, entry in enumerate(force.track)])
    if mine:
        view["hand"] = [design.code for design in force.hand]
    return view


def track_id(force, index):
    return "s%d-track%d" % (force.i, index)


def track_view(force, entry, index, viewer=0):
    """One card on a Mission Track: its space as the game keeps it (0 is H), face up or face down. The engine places every
    Effect face up (3.5 p.4); a face-down entry, should the game keep one, shows its owner's opponent nothing but Hidden."""
    hidden = bool(entry.get("hidden"))
    view = dict(id=track_id(force, index), space=entry["t"], hidden=hidden)
    if not hidden or force.i == viewer:
        view.update(code=entry["c"].code, title=entry["c"].title, effect=entry["effect"])
    return view


def marks_and_codes(game, payload, viewer=0):
    """The cards an option is about: in play by id, in the hand by "hand:" and the code (the person's own hand only), on a
    Mission Track by its track id. Also the codes of those cards, None where the person may not know the code."""
    found = []

    def walk(thing, depth):
        if depth > 3 or thing is None:
            return
        if isinstance(thing, (merged_engine.Unit, engine.PermanentBase, engine.ForwardBase)):
            seat = owner_seat(game, thing)
            known = not (getattr(thing, "hidden", False) and seat != viewer)
            found.append((unit_id(thing, seat), thing.c.code if known else None))
        elif isinstance(thing, engine.Design):
            if thing in game.P[viewer].hand:
                found.append(("hand:" + thing.code, thing.code))
        elif isinstance(thing, dict):
            if "c" in thing and "t" in thing and thing.get("owner") is not None and thing in thing["owner"].track:
                owner = thing["owner"]
                known = not (thing.get("hidden") and owner.i != viewer)
                found.append((track_id(owner, owner.track.index(thing)), thing["c"].code if known else None))
                return
            for key in ("card", "attacker", "target", "supporters", "choice", "unit"):
                walk(thing.get(key), depth + 1)
        elif isinstance(thing, (list, tuple)):
            for part in thing:
                walk(part, depth + 1)
    walk(payload, 0)
    return [pair for pair in found if pair[0]]


def marks_of(game, payload, viewer=0):
    return [mark for mark, _code in marks_and_codes(game, payload, viewer)]


def choice_options(game, pending, viewer=0):
    """Every option of the person's choice, and item 4's fold: options with the same words that concern copies of one design
    (the same codes, different cards, or copies in the hand) show as one button that says how many; it sends the first.
    An option about a card the person may not see is never folded (folding would tell two face-down cards apart)."""
    options, first_of = [], {}
    for index, (label, payload) in enumerate(zip(pending["labels"], pending["payloads"])):
        found = marks_and_codes(game, payload, viewer)
        option = dict(index=index, label=label, marks=[mark for mark, _code in found])
        codes = tuple(code for _mark, code in found)
        if found and None not in codes:
            key = (label, codes)
            if key in first_of:
                first = options[first_of[key]]
                copies = first["marks"] != option["marks"] or any(mark.startswith("hand:") for mark in option["marks"])
                if copies:
                    first["copies"] = first.get("copies", 1) + 1
                    first.setdefault("folded", []).append(index)
                    option["folded_into"] = first["index"]
            else:
                first_of[key] = index
        options.append(option)
    return options


def hidden_only_codes(game, viewer=0):
    """Package 7d: the codes the person may not know, those of the opponent's face-down cards and Effects that no card the
    person can see shares."""
    hidden, seen = set(), set()
    for force in game.P:
        for unit in list(force.units) + list(getattr(force, "bases", [])) + list(getattr(force, "fobs", [])):
            codes = [design.code for design in unit.c.cards()] if hasattr(unit.c, "cards") else [unit.c.code]
            (hidden if getattr(unit, "hidden", False) and force.i != viewer else seen).update(codes)
        for entry in force.track:
            (hidden if entry.get("hidden") and force.i != viewer else seen).add(entry["c"].code)
    seen.update(design.code for design in game.P[viewer].hand)
    return hidden - seen


def in_titles(words, hidden, counts=None, keep_codes=False):
    """Package 7d: the engine's words with each card code the person may know read as its printed title (exactly as
    printed; with the code in brackets only where two options would otherwise read the same). A code of a card the person
    may not know reads "a Hidden card"; a code that is no card is left as it is and counted."""
    def one(found):
        code = found.group(0)
        if code in hidden:
            if counts is not None:
                counts["hidden"] = counts.get("hidden", 0) + 1
            return "a Hidden card"
        if code not in DESIGNS:
            if counts is not None:
                counts.setdefault("left", []).append(code)
            return code
        return "%s (%s)" % (DESIGNS[code].title, code) if keep_codes else DESIGNS[code].title
    return CODE_WORDS.sub(one, words)


def unit_of_mark(game, mark):
    for force in game.P:
        for unit in force.units:
            if unit_id(unit, force.i) == mark:
                return unit
    return None


def tell_apart(game, options, hidden, counts, payloads=()):
    """Item 2 of 7d: two options that are not folded copies must not read the same. First the codes in brackets where the
    engine's words differ; then the row; then the damaged one; last, which of them in order."""
    groups = {}
    for option in options:
        if option.get("folded_into") is None:
            groups.setdefault(option["words"], []).append(option)
    for same in groups.values():
        if len(same) < 2:
            continue
        if len(set(option["label"] for option in same)) == len(same):
            for option in same:
                option["words"] = in_titles(option["label"], hidden, keep_codes=True)
            counts["code in brackets"] = counts.get("code in brackets", 0) + len(same)
            continue
        units = [unit_of_mark(game, option["marks"][0]) if option["marks"] else None for option in same]
        rows = [ROW_WORDS.get(unit.row, "") if unit is not None else "" for unit in units]
        hurt = [("damaged" if unit.dmg else "undamaged") if unit is not None else "" for unit in units]
        profiles = []
        for option in same:   # the same words for two attack profiles: one with a keyword the words leave out
            payload = payloads[option["index"]] if option["index"] < len(payloads) else None
            profile = payload.get("profile") if isinstance(payload, dict) else payload   # an attack, or a return's profile
            keys = getattr(profile, "keys", None) if isinstance(profile, engine.Profile) else None
            profiles.append(None if keys is None else (
                "with " + ", ".join("%s %d" % (key, value) for key, value in sorted(keys.items())) if keys else "no keyword"))
        if None not in profiles and len(set(profiles)) == len(same):
            extra, why = profiles, "profile"
        elif all(rows) and len(set(rows)) == len(same):
            extra, why = ["in " + row for row in rows], "row"
        elif all(hurt) and len(set(hurt)) == len(same):
            extra, why = ["the " + word + " one" for word in hurt], "damage"
        else:
            extra, why = ["card %d of %d" % (place + 1, len(same)) for place in range(len(same))], "order"
        for option, words in zip(same, extra):
            option["words"] += " (%s)" % words
        counts[why] = counts.get(why, 0) + len(same)


def guard_damage(game, battle):
    """Both sides' damage as the numbers stand now, by the engine's own sums (exchange): what the attacker deals, what is
    prevented, and the largest return the defender's printed profiles allow (the defender may be asked which)."""
    attacker, target, profile = battle["attacker"], battle["target"], battle["profile"]
    dealt = profile.atk + game.fire_support_bonus(battle["supporters"], profile, target) + game.attack_bonus_now(battle)
    prevented = min(dealt, battle["prevented"])
    answers = [one.atk for one in target.c.profiles() if game.may_hit(one, attacker.c)] if not target.hidden else []
    return dealt, prevented, (max(answers) if answers else 0)


def battle_view(game, viewer=0):
    battle = game.page_battle
    if battle is None:
        return None
    attacking, defending = battle["attacking"], battle["defending"]
    dealt, prevented, returned = guard_damage(game, battle)
    responses = [entry[2][1] for entry in game.evl[game.page_battle_start:] if entry[2][0] == "RESPONSE"]
    passes = []   # the passes in a row since the last Response (two close the window)
    for entry in game.evl[game.page_battle_start:]:
        if entry[2][0] == "RESPONSE":
            passes = []
        elif entry[2][0] == "RESPONSE_PASS":
            passes.append(entry)
    guard = battle["target"] is not battle["declared"]
    return dict(open=True, attacker=card_view(game, attacking, battle["attacker"], viewer),
                attacker_seat=attacking.i, defender_seat=defending.i,
                declared=card_view(game, defending, battle["declared"], viewer),
                defender=card_view(game, defending, battle["target"], viewer), guard=guard,
                band=battle["profile"].band, profile=battle["profile"].describe(), price=battle["price"],
                supporters=[unit.c.code for unit in battle["supporters"]], bonus=game.attack_bonus_now(battle), jam=battle["jam"],
                dealt=dealt, prevented=prevented, deals=dealt - prevented, returns=returned,
                responses=[dict(card=one["card"], intercept=one["intercept"], seat=None, from_hand=bool(one.get("from_hand")),
                                line=one.get("line", "") if one.get("from_hand") else "") for one in responses],
                passes=len(passes))


def pair_titles(card):
    """The attachment's title when the card is a pair (the last exchange names both cards); None otherwise."""
    attached = getattr(card.c, "attachment", None)
    return attached.title if attached is not None else None


def last_battle_view(game, viewer=0):
    last = game.page_last
    if not last:
        return None
    battle = last["battle"]
    marked = last["marked"]
    attacker, target = battle["attacker"], battle["target"]
    left = [entry[2][1]["unit"] for entry in last["events"] if entry[2][0] == "DESTROYED"]
    degraded = [entry[2][1]["base"] for entry in last["events"] if entry[2][0] == "DEGRADED"]
    damage = [entry[2][1] for entry in last["events"] if entry[2][0] == "DAMAGE"]
    return dict(open=False, attacker_seat=battle["attacking"].i, defender_seat=battle["defending"].i,
                attacker=dict(code=attacker.c.code, title=attacker.c.title, pair=pair_titles(attacker)),
                defender=dict(code=target.c.code, title=target.c.title, pair=pair_titles(target)),
                declared=dict(code=battle["declared"].c.code, title=battle["declared"].c.title),
                guard=target is not battle["declared"], deals=marked.get(target, 0), returns=marked.get(attacker, 0),
                prevented=damage[0].get("prevented", 0) if damage else 0, left=left, degraded=degraded,
                round=game.round)


def view(session, viewer=0):
    game = session.game
    pending = session.pending
    choice = None
    if pending is not None:
        choice = dict(kind=pending["kind"], prompt=pending["prompt"],
                      options=choice_options(game, pending, viewer))
        # package 7d: the words a person reads, in printed titles; label and prompt stay exactly the engine's
        hidden, counts = hidden_only_codes(game, viewer), {}
        for option in choice["options"]:
            option["words"] = in_titles(option["label"], hidden, counts)
        tell_apart(game, choice["options"], hidden, counts, pending["payloads"])
        choice["prompt_words"] = in_titles(pending["prompt"], hidden, counts)
        choice["told_apart"] = counts
        if pending["kind"] == "discard":
            # 7e (E1): the cards already chosen are set aside; the question says what the step is and what Done does
            pool = [design.code for design in pending["payloads"] if isinstance(design, engine.Design)]
            left = {}
            for code in pool:
                left[code] = left.get(code, 0) + 1
            aside = []
            for design in game.P[viewer].hand:
                if left.get(design.code, 0) > 0:
                    left[design.code] -= 1
                else:
                    aside.append(design.code)
            choice["set_aside"] = aside
            stop = pending["labels"][-1]
            choice["prompt_words"] = ("Start of Command: choose the cards to discard (%d chosen). Then press \"%s\" to draw back up "
                                      "to %d cards." % (len(aside), stop, game.R["hand_size"]))
        if pending["kind"] == "guard" and getattr(game, "page_battle", None) is not None:
            # 7e (E6): a guard and the card it guards that share a title are told by their rows
            target = game.page_battle["target"]
            for option in choice["options"]:
                unit = pending["payloads"][option["index"]]
                if isinstance(unit, merged_engine.Unit) and unit.c.title == target.c.title:
                    option["words"] = "Your %s (%s) guards your %s (%s)" % (
                        unit.c.title, ROW_WORDS.get(unit.row, "")[4:], target.c.title, ROW_WORDS.get(target.row, "")[4:])
    over = None
    if game.winner is not None:
        over = dict(winner=game.winner, how=game.how, you_won=game.winner == viewer)
    return dict(version=VERSION, record=session.record(), round=game.round, phase=game.phase,
                active=game.active, first=game.first, zones=game.Z, distance=game.dist(),
                sides=[side_view(game, force, viewer) for force in game.P],
                choice=choice, battle=battle_view(game, viewer), last_battle=last_battle_view(game, viewer),
                log=log_lines(game, viewer), over=over)


# ------------------------------------------------------------ the log, in plain words, from the events
def title_of(code):
    design = DESIGNS.get(code)
    return design.title if design else code


ROW_WORDS = {"F": "the Frontline", "R": "the Rear Area", "Base": "the Base Area"}


def words_for(game, seat, kind, facts, viewer, mask=frozenset()):
    """One event in plain words (package 7b: every kind the engine notes has one). Never names an enemy Hidden card: mask
    holds the codes of the opponent's face-down cards when the event happened, and a title of one of them reads as
    "a Hidden card" (REVEALED and DECOY_DISCARDED are told after the card is face up, so they are not masked)."""
    you = seat == viewer
    who = "You" if you else "The opponent"
    whose = "Your" if you else "The opponent's"

    def t(code):
        if code in mask and viewer == 0:
            return "a Hidden card"
        return title_of(code)
    f = facts
    words = words_for_7a(game, seat, kind, facts, viewer, t)
    if words is not None:
        return words
    if kind == "RESPONSE_PASS":
        return "%s passed in the Response window." % who
    if kind == "COMMAND_LIFT":
        return "%s %s %d Lift for Command." % (who, "have" if you else "has", f["lift"])
    if kind == "RESTOCK":
        return "%s %s restocked to %d Supply%s." % (whose, t(f["base"]), f["supply"], " (%s)" % t(f["why"]) if f.get("why") else "")
    if kind == "WINDOW_OPEN":
        return "The Response window opened: %s attacking %s." % (t(f["attacker"]), t(f["defender"]))
    if kind == "WINDOW_CLOSED":
        return "The Response window closed (%d prevented)." % f["prevented"]
    if kind == "CONTEST_SKIPPED":
        return "No Frontline contest: the markers are %d Zone%s apart." % (f["distance"], "" if f["distance"] == 1 else "s")
    if kind == "ATTACH":
        return "%s attached %s to %s in %s for %d Supply; the pair has DUR %d." % (
            who, t(f["card"]), t(f["carrier"]), ROW_WORDS.get(f["row"], f["row"]), f["supply"], f["durability"])
    if kind == "UPGRADE":
        kept = "; %s stays attached" % t(f["kept"]) if f.get("kept") else ""
        return "%s upgraded %s to %s for %d Supply%s." % (who, t(f["replaced"]), t(f["card"]), f["supply"], kept)
    if kind == "ATTACHMENT_LOST":
        return "%s %s went to the %s from %s (%s)." % (whose, t(f["card"]), f["to"], t(f["carrier"]), f["why"])
    if kind == "ATTACHMENT_RETURNED":
        return "%s %s returned to hand from %s (DUR now %d)." % (whose, t(f["card"]), t(f["carrier"]), f["durability"])
    if kind == "ATTACHED_ABILITY_IGNORED":
        return "The attached ability of %s on %s is ignored in this exchange." % (t(f["attachment"]), t(f["card"]))
    if kind == "COUNTDOWN":
        spaces = [part.split(" at ") for part in f["track"]]
        where = ", ".join("%s at %s" % (t(code), space) for code, space in spaces) if spaces else "nothing waiting"
        return "%s Mission Track counted down: %s." % (whose, where)
    if kind == "EFFECT_PLACED":
        target = f.get("target") or ""
        if target:
            head = target.split(" at ")
            target = " on " + (t(head[0]) + (" at " + head[1] if len(head) > 1 else "") if head[0] in DESIGNS else target)
        return "%s placed %s (%s) on the Mission Track at %s%s, paying %d Supply and %d ISR." % (
            who, t(f["card"]), f["effect"], f["space"], target, f["supply"], f["isr"])
    if kind == "EFFECT_RESOLVED":
        return "%s %s (%s) resolved." % (whose, t(f["card"]), f["effect"])
    if kind == "EFFECT_NO_EFFECT":
        return "%s %s (%s) resolved with no effect." % (whose, t(f["card"]), f["effect"])
    if kind == "EFFECT_CANCELLED":
        return "%s %s (%s) was cancelled." % (whose, t(f["card"]), f["effect"])
    if kind == "EFFECT_DISCARDED":
        return "%s %s left the Mission Track for the discard pile." % (whose, t(f["card"]))
    if kind == "EFFECT_PAID_OFF":
        return "%s %s is paid off." % (whose, t(f["card"]))
    if kind == "TRACK_MOVED":
        how = "delayed" if f["spaces"] > 0 else "advanced"
        return "%s %s was %s %d on the Mission Track, now at %s." % (whose, t(f["card"]), how, abs(f["spaces"]), f["space"])
    if kind == "RESPONSE_STEP_OPEN":
        return "%s may answer the %s %s with one Response." % (who, f["play"], t(f["card"]))
    if kind == "RESPONSE_STEP_CLOSED":
        if not f.get("responded"):
            return "%s made no Response." % who
        return "%s responded%s." % (who, " and cancelled it" if f.get("cancelled") else "")
    if kind == "PLAY_RESPONSE":
        what = {"REVEAL": "to reveal a card", "cancel": "to cancel it"}.get(f["line"], "(%s)" % f["line"])
        return "%s answered %s with %s %s." % (who, t(f["answered"]), t(f["card"]), what)
    if kind == "ACTION":
        return "%s took the Action of %s: %s" % (who, t(f["card"]), f["line"])
    if kind == "ACTION_RESOLVED":
        return "%s Action of %s resolved." % (whose, t(f["card"]))
    if kind == "ATK_THIS_BATTLE":
        return "%s: +%d ATK to the attacker and +%d to the defender in this exchange." % (t(f["card"]), f["attacker"], f["defender"])
    if kind == "ATTACK_DISCOUNT":
        return "%s next attack this round costs %d ISR less (%s)." % (whose, f["isr"], t(f["why"]))
    if kind == "ATTACK_DISCOUNT_USED":
        return "%s used %d ISR of the attack discount." % (who, f["isr"])
    if kind == "BASE_DAMAGED":
        return "%s %s took %d damage (%s)." % (whose, t(f["base"]), f["amount"], t(f["why"]))
    if kind == "DAMAGE_TAKEN":
        return "%s %s took %d damage (%s)." % (whose, t(f["card"]), f["amount"], t(f["why"]))
    if kind == "DISCARD":
        return "%s discarded %s (%s)." % (who, t(f["card"]), t(f["why"]))
    if kind == "HIDDEN_EFFECT_DISCARDED":
        return "%s discarded a Hidden Effect, %s (%s)." % (who, t(f["card"]), t(f["why"]))
    if kind == "EXHAUSTED":
        return "%s %s was exhausted (%s)." % (whose, t(f["card"]), t(f["why"]))
    if kind == "ISR_LOST":
        return "%s lost %d ISR (now %d; %s)." % (who, f["amount"], f["isr"], t(f["why"]))
    # package 3b's kinds (7c)
    if kind == "AIR_COVER_EXPENDED":
        return "%s expended %s: %s stays in play on %d Durability." % (who, t(f["card"]), t(f["carrier"]), f["durability_left"])
    if kind == "HOMEFRONT_PREVENTED":
        return "%s exhausted %s to prevent %d Homefront loss (%s)." % (who, t(f["card"]), f["amount"], t(f["why"]))
    if kind == "MISSION_STARTED":
        return "%s sent %s on a mission: it waits on the Mission Track at %s." % (who, t(f["card"]), f["space"])
    if kind == "MISSION_RESOLVED":
        return "%s %s finished its mission and returned, exhausted, to %s." % (whose, t(f["card"]), ROW_WORDS.get(f["row"], f["row"]))
    if kind == "DISPLACED":
        return "%s marker was moved back one Zone (now in Zone %d)." % (whose, f["zone"])
    if kind == "DISPLACEMENT_PREVENTED":
        return "%s marker could not be moved back (%s)." % (whose, f["why"])
    if kind == "JOINED":
        return "%s joined %s to %s in the Rear Area; the pair has %d damage%s." % (
            who, t(f["card"]), t(f["carrier"]), f["damage"], " and is exhausted" if f.get("exhausted") else "")
    if kind == "LINE_BONUS":
        return "%s gains +%d ATK from its printed line for this attack." % (t(f["card"]), f["atk"])
    if kind == "RECOVERED_BY_LINE":
        return "%s removed %d damage by its printed line (damage now %d)." % (t(f["card"]), f["removed"], f["damage"])
    return None


def words_for_7a(game, seat, kind, facts, viewer, t):
    """Package 7a's sentences, kept word for word (t names a card, masked as words_for says)."""
    you = seat == viewer
    who = "You" if you else "The opponent"
    f = facts
    if kind == "ABILITY" and "returned" not in f:   # a card's activated Ability (R04, I43), package 3a
        return "%s used the Ability of %s: %s (ISR now %d)." % (who, t(f["card"]), f["line"], f["isr"])
    if kind == "ROUND":
        return "Round %d begins." % f["number"]
    if kind == "OPENING_HAND":
        return "%s %s %d cards." % (who, "hold" if you else "holds", f["cards"])
    if kind == "DEPLOY":
        return "%s deployed %s to %s for %d Supply." % (who, t(f["card"]), ROW_WORDS.get(f["row"], f["row"]), f["supply"])
    if kind == "HIDE":
        if you:
            return "You hid %s face down in %s." % (t(f["card"]), ROW_WORDS[f["row"]])
        return "The opponent hid a card face down in %s." % ROW_WORDS[f["row"]]
    if kind == "WITHDRAW":
        return "%s withdrew %s to hand (%d Supply back)." % (who, t(f["card"]), f["supply_back"])
    if kind == "ARRANGE":
        name = "a Hidden card" if f.get("hidden") and not you else t(f["card"])
        return "%s moved %s to %s." % (who, name, ROW_WORDS[f["row"]])
    if kind == "MANEUVER":
        step = f["step"] if seat == 0 else -f["step"]
        moved = "held" if not step else ("advanced %d Zone%s" % (abs(step), "" if abs(step) == 1 else "s") if step > 0
                                         else "stepped back one Zone")
        return "%s %s (marker in Zone %d)." % (who, moved, f["zone"])
    if kind == "REVEALED":
        return "%s revealed %s (%s)." % (who, t(f["card"]), f.get("why", ""))
    if kind == "DECOY_DISCARDED":
        return "%s Hidden card was %s, a decoy: discarded." % ("Your" if you else "The opponent's", t(f["card"]))
    if kind == "REVEAL":
        return "%s paid %d ISR to reveal a card." % (who, f["isr"])
    if kind == "ATTACK":
        target = "a Hidden card" if f.get("hidden_target") else t(f["target"])
        return "%s attacked %s with %s (%s)." % (who, target, t(f["attacker"]), f["profile"])
    if kind == "SUPPORT":
        return "%s supported the attack." % t(f["supporter"])
    if kind == "PRICE":
        return "%s paid %d ISR to target (%d left)." % (who, f["isr"], f["isr_left"])
    if kind == "GUARD":
        return "%s stepped in to guard %s." % (t(f["guard"]), t(f["protected"]))
    if kind == "RESPONSE" and f.get("from_hand"):   # 7c: a Response Effect from the hand says what its line does
        return "%s played %s from hand: %s" % (who, t(f["card"]), f.get("line", ""))
    if kind == "RESPONSE":
        return "%s responded with %s: INTERCEPT %d." % (who, t(f["card"]), f["intercept"])
    if kind == "DAMAGE":
        extra = " (%d prevented)" % f["prevented"] if f.get("prevented") else ""
        return "%s dealt %d damage to %s%s." % (t(f["source"]), f["amount"], t(f["target"]), extra)
    if kind == "DESTROYED":
        return "%s %s was destroyed and went to the Ash Heap." % ("Your" if you else "The opponent's", t(f["unit"]))
    if kind == "SUPPRESSED":
        return "%s was suppressed (exhausted)." % t(f["unit"])
    if kind == "DEGRADED":
        return "%s %s is Degraded." % ("Your" if you else "The opponent's", t(f["base"]))
    if kind == "HOMEFRONT_LOST":
        return "%s lost %d Homefront (%s), now %d." % (who, f["amount"], f["why"], max(0, f["homefront"]))   # 7d: never below 0
    if kind == "ISR_GAINED":
        return "%s gained %d ISR (now %d)." % (who, f["amount"], f["isr"])
    if kind == "READY":
        how = "free" if not f.get("supply") else "for %d Supply" % f["supply"]
        return "%s readied %s %s." % (who, t(f["card"]), how)
    if kind == "RECOVER":
        return "%s repaired 1 damage on %s for %d Supply." % (who, t(f["card"]), f["supply"])
    if kind == "REPAIR":
        return "%s removed %d damage from %s." % (t(f["source"]), f["removed"], t(f["card"]))
    if kind == "DRAW":
        return "%s drew %d card%s (%s)." % (who, f["cards"], "" if f["cards"] == 1 else "s", t(f["source"]))
    if kind == "AFTER_EXCHANGE":
        return "%s: %s" % (t(f["card"]), f["line"])
    if kind == "NEXT_ATTACK_BONUS":
        return "%s gains +%d ATK on its next attack this round." % (t(f["card"]), f["atk"])
    if kind == "ABILITY":
        if you:
            return "You used %s: %s returned to hand (ISR now %d)." % (t(f["card"]), t(f["returned"]), f["isr"])
        return "The opponent used %s: a Hidden Effect returned to hand (ISR now %d)." % (t(f["card"]), f["isr"])
    if kind == "AIRCRAFT_DISCARDED":
        return "%s discarded %s (not kept on station)." % (who, t(f["card"]))
    if kind == "CONTEST":
        mine, theirs = f["strength"][viewer], f["strength"][1 - viewer]
        loser = f["loser"]
        result = "a tie: neither side loses" if loser < 0 else ("you lost" if loser == viewer else "the opponent lost")
        return "Frontline contest: your Strength %d, the opponent's %d; %s." % (mine, theirs, result)
    if kind == "RETREAT":
        return "%s retreated (marker in Zone %d)." % (who, f["zone"])
    if kind == "PURSUIT":
        return "%s followed the retreat (PURSUIT; marker in Zone %d)." % (who, f["zone"])
    if kind == "PURSUIT_STOPPED":
        return "%s could not pursue (%s)." % (who, f["why"])
    if kind == "SUPREMACY":
        return "%s earned Supremacy." % who
    if kind == "ATTACK_ENDED":
        return "The attack ended: %s." % f["why"]
    if kind == "PASS":
        return "%s passed." % who
    if kind == "VICTORY":
        winner = f["winner"]
        name = "Draw" if winner < 0 else ("You win" if winner == viewer else "The opponent wins")
        return "%s: %s." % (name, f["how"])
    return None   # the kinds package 7b added are told in words_for


CARD_FACTS = ("card", "target", "unit", "source", "guard", "protected", "attacker", "supporter", "carrier", "returned",
              "defender", "answered", "replaced", "kept", "attachment", "base", "why")
# Events about a card that is face up when told (turned up, deployed, on a Mission Track, gone to a public pile): a copy of
# the same design lying face down elsewhere does not make these read "a Hidden card".
FACE_UP_KINDS = ("REVEALED", "DECOY_DISCARDED", "DEPLOY", "ATTACH", "UPGRADE", "EFFECT_PLACED", "EFFECT_RESOLVED",
                 "EFFECT_NO_EFFECT", "EFFECT_CANCELLED", "EFFECT_DISCARDED", "EFFECT_PAID_OFF", "TRACK_MOVED", "COUNTDOWN",
                 "DISCARD", "HIDDEN_EFFECT_DISCARDED", "DESTROYED", "AIR_COVER_EXPENDED", "MISSION_STARTED",
                 "MISSION_RESOLVED", "JOINED")


CODE_WORDS = re.compile(r"\b[A-Z]\d\d\b")


def auto_words(kind, label):
    """Item 4 of 7c: the log's line for a choice with one option, which the page answered itself."""
    words = CODE_WORDS.sub(lambda found: title_of(found.group(0)), label)
    if kind == "response" or label in ("Pass", "No Response", "No guard"):
        return "Nothing to answer with: the page chose \"%s\" for you." % words
    if label == "Done":
        return "Nothing more you can do here: the page chose \"Done\" for you."
    return "Only one choice (%s): the page chose it for you." % words


DESTROYED_WORDS = re.compile(r"\(([^()]+) destroyed\)")


def log_titles(words, mask):
    """7e (E3): a code left in a log line's reasons ("(N14 destroyed)", "(N36)") reads as the card's printed title; a code of
    an enemy card face down when the event happened reads "a Hidden card"."""
    words = CODE_WORDS.sub(lambda found: "a Hidden card" if found.group(0) in mask else title_of(found.group(0)), words)
    return DESTROYED_WORDS.sub(lambda found: "(%s was destroyed)" % found.group(1), words)


def log_lines(game, viewer=0):
    lines = []
    masks = getattr(game, "page_masks", {})
    autos = list(getattr(game, "page_auto", []))

    def answered_by_the_page(upto):
        while autos and autos[0][0] <= upto:
            _at, round_number, kind, label = autos.pop(0)
            lines.append(dict(round=round_number, seat=viewer, kind="PAGE_ANSWERED", choice=kind, text=auto_words(kind, label),
                              about_hidden=False))
    for index, (round_number, seat, key) in enumerate(game.evl):
        answered_by_the_page(index)
        if not isinstance(key, tuple):
            continue
        kind, facts = key
        mask = masks.get(index, frozenset()) if kind not in FACE_UP_KINDS else frozenset()
        words = words_for(game, seat, kind, facts, viewer, mask)
        masked = any(facts.get(name) in mask for name in CARD_FACTS if isinstance(facts.get(name), str)) or (
            kind == "COUNTDOWN" and any(part.split(" at ")[0] in mask for part in facts.get("track", ())))
        if words:
            words = log_titles(words, mask)
            # about_hidden: the line tells of an enemy card while it was face down (the proof checks it names none)
            about_hidden = masked or seat != viewer and (kind in ("HIDE", "ABILITY") or (kind == "ARRANGE" and bool(facts.get("hidden"))))
            if kind == "VICTORY" and facts.get("winner", -1) >= 0:
                seat = facts["winner"]   # 7d: the winner's line in the winner's colour
            lines.append(dict(round=round_number, seat=seat, kind=kind, text=words, about_hidden=about_hidden))
        else:
            lines.append(dict(round=round_number, seat=seat, kind=kind, text="", silent=True, about_hidden=False))
    answered_by_the_page(len(game.evl))
    if game.winner is not None and not any(line["kind"] == "VICTORY" for line in lines):
        name = "Draw" if game.winner < 0 else ("You win" if game.winner == viewer else "The opponent wins")
        lines.append(dict(round=game.round, seat=game.winner, kind="END", text="%s: %s." % (name, game.how)))
    return lines


# ------------------------------------------------------------ the truth, for the proofs (never sent to the page)
def truth(session):
    """The game's own state, both sides, every card face up: what U4 compares the page with."""
    game = session.game
    sides = []
    for force in game.P:
        def pair_of(unit):
            attached = getattr(unit.c, "attachment", None)
            return [unit.c.carrier.code, attached.code] if attached is not None else None

        def cards(units):
            return [dict(id=unit_id(unit, force.i), code=unit.c.code, hidden=bool(getattr(unit, "hidden", False)),
                         ex=bool(unit.ex), dmg=unit.dmg, pair=pair_of(unit), atk=unit.c.atk, dur=unit.c.dur)
                    for unit in units]
        sides.append(dict(homefront=force.hf, isr=force.isr, lift=force.lift, supply=force.sup(),
                          bases=[dict(code=base.c.code, supply=base.sup, dmg=base.dmg, degraded=bool(base.dev),
                                      ex=bool(base.ex), pair=pair_of(base), dur=base.c.dur) for base in force.bases],
                          track=[dict(code=entry["c"].code, space=entry["t"], effect=entry["effect"],
                                      hidden=bool(entry.get("hidden"))) for entry in force.track],
                          fobs=cards(force.fobs), front=cards(force.front()), rear=cards(force.rear()),
                          hand=[design.code for design in force.hand], zone=game.pos[force.i]))
    return dict(round=game.round, phase=game.phase, sides=sides, winner=game.winner, how=game.how)


# ------------------------------------------------------------ the page's door (Pyodide)
_SESSION = [None]


def handle(path, body="{}"):
    """One request from the page: a path and a JSON body; the answer is JSON text. Errors come back as {"error": ...}."""
    try:
        data = json.loads(body or "{}")
        if path == "/cards":
            return json.dumps(catalog())
        if path == "/start":
            seed = data.get("seed")
            seed = int(seed) if seed is not None else random.randrange(1, 10 ** 6)
            _SESSION[0] = Session(data["mine"], data["theirs"], seed, int(data.get("first", 0)), data.get("answers"),
                                  data.get("bot") or "first")
        elif path == "/choose":
            _SESSION[0].choose(int(data["index"]))
        elif path != "/view":
            return json.dumps(dict(error="Unknown request " + path))
        if _SESSION[0] is None:
            return json.dumps(dict(error="No game yet"))
        return json.dumps(view(_SESSION[0]))
    except Exception as problem:   # the page shows the words; the game is not lost (its answers are kept)
        import traceback
        return json.dumps(dict(error="%s: %s" % (type(problem).__name__, problem), trace=traceback.format_exc()))


def main(argv):
    """python3 page_421.py truth < request.json: replays {mine, theirs, seed, first, answers} and prints the truth and the view."""
    if len(argv) > 1 and argv[1] == "truth":
        data = json.loads(sys.stdin.read())
        session = Session(data["mine"], data["theirs"], data["seed"], data["first"], data["answers"],
                          data.get("bot") or "first")
        print(json.dumps(dict(truth=truth(session), view=view(session))))
        return 0
    print(__doc__)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
