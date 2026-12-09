/* Shadows & Steel: the notices behind the bell on the Main Menu (the welcome note, What's new, and From the dev team).
   Edit the text between the first { and the last }: it is plain JSON. Bold is **double asterisks**; paragraphs are separated by a blank
   line (\n\n). Newest first. Each entry has an id (never reuse one), a date (YYYY-MM-DD), a title (6 words or fewer) and a body
   (30 words or fewer; dev notes 40). A dev note may add "until": "YYYY-MM-DD" to hide it after that day. devNotes empty: the section is hidden.
   Source: docs/narrative/Notices_Content_Pack_v0.1.md, with What's new from docs/narrative/Notices_And_Lesson_Copy_Fixes_v0.1.md job 1. */
window.SS_NOTICES = {
  "welcome": {
    "short": "Welcome, and thank you for testing. New here? Start with **TRAINING**: Basic Training is a guided battle of about 15 minutes. After a game, tap **Provide Feedback**. Please do not share this page's address.",
    "full": "**Welcome, and thank you for testing.** This is a playtest build of Shadows & Steel 2045. Your games and your notes shape what it becomes.\n\n**Start with TRAINING.** Basic Training is a guided battle of about 15 minutes that teaches the game one step at a time. When you are ready, **PLAY** takes you into a battle against the bot.\n\n**Tell us what you think.** After a game, tap **✉ Provide Feedback**: a few quick questions, then your answers, your notes and the game's record go to the team. No sign-in is needed.\n\n**Keep notes as you play.** During a game, **✎ Add note** in the ☰ menu keeps a note. Your notes go to the team when you tap Provide Feedback.\n\n**Please do not share this page's address.** This is a private playtest."
  },
  "whatsNew": [
    {
      "id": "2026-12-05-v0-27-0-skirmish-setup",
      "date": "2026-12-05",
      "title": "New Skirmish set-up, and a roadmap",
      "body": "**Skirmish:** choose a match type and your deck, then **Start Match**. Opponent, map, difficulty and rules are under **Change Settings**.\n\n**Difficulty:** Beginner, Intermediate or Advanced.\n\n**Your opponent has a name:** the AI Opponent in a Skirmish, Red Cell in the Campaign, OPFOR in Training.\n\n**Roadmap:** the tab beside this one shows what is planned."
    },
    {
      "id": "2026-12-04-v0-26-0-token-table",
      "date": "2026-12-04",
      "title": "New in Settings: Token table",
      "body": "On a phone held upright, **Settings › Display › Token table** shows units as tokens on a bigger board. It is off until you turn it on."
    },
    {
      "id": "2026-11-30-v0-25-0-ait",
      "date": "2026-11-30",
      "title": "AIT, after Basic Training",
      "body": "**TRAINING** now holds **AIT**, Advanced Individual Training: eight short drills after Basic Training, each teaching one idea the campaign asks of you."
    },
    {
      "id": "2026-11-30-v0-22-0",
      "date": "2026-11-30",
      "title": "Campaign, difficulty and two rules",
      "body": "**Campaign:** PLAY now holds two operations, THUNDER GATE and DESERT ROAD, whose missions are won in order.\n\n**Difficulty:** choose EASY, MEDIUM or HARD before a mission or a Skirmish.\n\n**Table limit:** at most 10 cards on each side of the table.\n\n**Withdraw:** in Command, spend 1 Lift to withdraw a Ready card (not a PINNED card, and not a Frontline card while in Contact): a face-up card goes to your discard pile and you get back half the Supply you paid for it, rounded down, a face-down card returns to your hand, and a withdrawn card cannot come back this round.\n\n**Playtest cards:** every game but Basic Training plays the playtest cards and decks v0.12."
    },
    {
      "id": "2026-11-30-v0-22-0-rules",
      "date": "2026-11-30",
      "title": "Rules in this playtest build",
      "body": "1. At most 10 cards on your table, face-down cards included; Bases and the Mission Track don't count.\n2. Withdraw: in Command, 1 Lift, a Ready card (not PINNED, not Frontline in Contact). Face up: to the discard pile, half the Supply paid back, rounded down. Face down: to your hand. It can't return that round.\n3. The second player draws 1 extra card; the first player gets no extra ISR.\n4. Both players draw first, then set Force Posture in turn, the Active Player first.\n5. If both sides meet a win condition on equal Homefront, the one that met more wins; if still equal, a Stalemate (a Protraction in round 8).\n6. FIRE SUPPORT works at any range.\n7. ADVANCE from space 1 to H-Hour resolves the card at once.\n8. An Operator's H-Hour strike can't target a face-down decoy. An attack can.\n9. Some missions change your start by difficulty, or begin with a card on the Mission Track.\n10. DESERT CITY: each Frontline holds at most 3 cards, and each player gains 1 more ISR in Sustainment."
    },
    {
      "id": "2026-11-20-v0-21-1",
      "date": "2026-11-20",
      "title": "Easier to read, and clearer names",
      "body": "With large text on a small phone, every step's buttons now stay in view. Effect cards that wait on the Mission Track are now called Plans, and a Condition says CONDITION on the card. Four card pictures are updated."
    },
    {
      "id": "2026-11-19-ready-list",
      "date": "2026-11-19",
      "title": "Ready your cards in one go",
      "body": "When you ready cards, the panel lists each card with its cost. Tap one to ready it. Ready all appears when you can pay for every one."
    },
    {
      "id": "2026-11-19-tap-read-drag-play",
      "date": "2026-11-19",
      "title": "Tap to read, drag to play",
      "body": "Tapping a card opens it in full and never plays it. To play, drag it where it goes or use the reader's buttons. While setting rows, drag between them too."
    },
    {
      "id": "2026-11-19-attack-preview",
      "date": "2026-11-19",
      "title": "See an attack before you fire",
      "body": "Tap your card, then Attack…, then a ringed target. The preview shows what will happen. Tick the cards that support it, or tap Attack alone. Then FIRE."
    },
    {
      "id": "2026-11-19-hand-drawer",
      "date": "2026-11-19",
      "title": "Your hand, at the bottom edge",
      "body": "On phones your hand sits at the bottom edge with the card tops showing. It tucks away when your table cards can act, and opens when you need it."
    },
    {
      "id": "2026-11-19-camera",
      "date": "2026-11-19",
      "title": "A flatter view of the table",
      "body": "The camera now looks down on the table from higher up, on its own, so cards on the far side are easier to read."
    },
    {
      "id": "2026-11-19-menu-about",
      "date": "2026-11-19",
      "title": "New Main Menu, and the film",
      "body": "The Main Menu is down to what you need: PLAY and TRAINING come first. About holds the team credits and a short film about the game."
    },
    {
      "id": "2026-11-19-basic-training",
      "date": "2026-11-19",
      "title": "Basic Training, rewritten",
      "body": "Shorter pages that fit a phone, and each step names the buttons you see. \"Long shot\" is gone: an attack at Tactical or Theater range costs 1 more ISR."
    }
  ],
  "devNotes": []
};
