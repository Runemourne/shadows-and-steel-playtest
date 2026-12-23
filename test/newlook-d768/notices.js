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
      "id": "2026-12-12-clearer-game-log",
      "date": "2026-12-12",
      "title": "A clearer battle log, two fixes",
      "body": "**Battle log:** the log lists what happens in a match. It now says each Mission Track delay or advance, and BATTLE POSITION's +2 Frontline Strength only when it counts.\n\n**DELAY:** moves a Mission Track card 1 round farther from H-Hour, never past space 3. POLTERGEIST now keeps that limit; GHOSTVOICE lets you choose which enemy card it delays."
    },
    {
      "id": "2026-12-10-random-opponent-invites",
      "date": "2026-12-10",
      "title": "Random AI Opponent, clearer invites",
      "body": "**Random AI Opponent:** in a Skirmish, you can now face an AI Opponent chosen at random.\n\n**Invites:** Host a match now explains its invite in numbered steps.\n\n**Missions:** on a computer or tablet, each mission tab shows the map beside its words.\n\n**Training:** Basic Training now points to AIT, Advanced Individual Training, and AIT to a Skirmish or the Campaign."
    },
    {
      "id": "2026-12-09-v0-28-0-field-manual",
      "date": "2026-12-09",
      "title": "New Field Manual, and map pictures",
      "body": "**Field Manual:** the game's rules, in eight sections with a contents list and a search. Open it from the **Library**, **Training** or the ☰ menu in a game.\n\n**Maps:** in a Skirmish, each map shows a picture and its terrain effect before you choose.\n\n**Menus:** Training, Notices, Host a match and the ☰ menu have a new layout."
    },
    {
      "id": "2026-12-05-v0-27-0-skirmish-setup",
      "date": "2026-12-05",
      "title": "Simpler Skirmish set-up, and a roadmap",
      "body": "**Skirmish** is a single match. Choose a match type and your deck, then **Start Match**. Opponent, map, difficulty and rules are under **Change Settings**.\n\n**Difficulty:** Beginner, Intermediate or Advanced.\n\n**The game's opponent** is called the AI Opponent in a Skirmish, Red Cell in the Campaign and the OPFOR in Training.\n\n**Roadmap:** the tab beside this one shows what is planned."
    },
    {
      "id": "2026-12-04-v0-26-0-token-table",
      "date": "2026-12-04",
      "title": "Token table, for phones held upright",
      "body": "**Token table** shows each unit as a token on a bigger board, for a phone held upright. Turn it on in **Settings › Display › Token table**."
    },
    {
      "id": "2026-11-30-v0-25-0-ait",
      "date": "2026-11-30",
      "title": "AIT: eight drills after Basic Training",
      "body": "**AIT**, Advanced Individual Training: eight short drills in **TRAINING**, taken after Basic Training. Each teaches one idea the Campaign asks of you."
    },
    {
      "id": "2026-11-30-v0-22-0",
      "date": "2026-11-30",
      "title": "The Campaign, difficulty and two rules",
      "body": "**Campaign:** missions played and won in order. **PLAY** holds two operations, THUNDER GATE and DESERT ROAD.\n\n**Difficulty:** choose it before a mission or a Skirmish.\n\n**Table limit:** at most 10 cards on each side of the table.\n\n**Withdraw:** in Command, spend 1 Lift (from your Bases) to take back one of your Ready cards. A face-up card goes to your discard pile and you get back half the Supply you paid for it, rounded down. A face-down card returns to your hand. Either way it cannot come back this round. A PINNED card cannot withdraw, nor a Frontline card while in Contact.\n\n**Playtest cards:** every game but Basic Training plays the playtest cards and decks v0.12."
    },
    {
      "id": "2026-11-30-v0-22-0-rules",
      "date": "2026-11-30",
      "title": "Ten rules of this playtest",
      "body": "Ten rules this playtest plays by, one line each.\n\n1. At most 10 cards on your table, face-down cards included; Bases and the Mission Track don't count.\n2. Withdraw: in Command, 1 Lift, a Ready card (not PINNED, not Frontline in Contact). Face up: to the discard pile, half the Supply paid back, rounded down. Face down: to your hand. It can't return that round.\n3. The second player draws 1 extra card; the first player gets no extra ISR.\n4. Both players draw first, then set Force Posture in turn, the Active Player first.\n5. If both sides meet a win condition on equal Homefront, the one that met more wins; if still equal, a Stalemate (a Protraction in round 8).\n6. FIRE SUPPORT works at any range.\n7. ADVANCE from space 1 to H-Hour resolves the card at once.\n8. An Operator's H-Hour strike can't target a face-down decoy. An attack can.\n9. Some missions change your start by difficulty, or begin with a card on the Mission Track.\n10. DESERT CITY: each Frontline holds at most 3 cards, and each player gains 1 more ISR in Sustainment."
    },
    {
      "id": "2026-11-20-v0-21-1",
      "date": "2026-11-20",
      "title": "Large text, Plans and Conditions",
      "body": "With large text on a small phone, every step's buttons stay in view. An Effect card waiting on the Mission Track is a **Plan**, and a Condition says CONDITION on its card. Four card pictures are updated."
    },
    {
      "id": "2026-11-19-ready-list",
      "date": "2026-11-19",
      "title": "Ready cards from one list",
      "body": "When you ready cards, one panel lists each card with its cost. Tap one to ready it. **Ready all** shows when you can pay for all of them."
    },
    {
      "id": "2026-11-19-tap-read-drag-play",
      "date": "2026-11-19",
      "title": "Tap to read, drag to play",
      "body": "A tap opens a card in full and never plays it. To play a card, drag it where it goes, or use the buttons on the open card. While setting rows, drag between them too."
    },
    {
      "id": "2026-11-19-attack-preview",
      "date": "2026-11-19",
      "title": "See an attack before you fire",
      "body": "Before you fire, a preview shows what your attack will do. Tap your card, then **Attack…**, then a ringed target. Tick the cards that support it, or tap **Attack alone**. Then **FIRE**."
    },
    {
      "id": "2026-11-19-hand-drawer",
      "date": "2026-11-19",
      "title": "Your hand, at the bottom edge",
      "body": "On a phone, your hand sits at the bottom edge with the card tops showing. It tucks away while your cards on the table can act, and opens when you need it."
    },
    {
      "id": "2026-11-19-camera",
      "date": "2026-11-19",
      "title": "A higher view of the table",
      "body": "The camera looks down on the table from higher up, so cards on the far side are easier to read."
    },
    {
      "id": "2026-11-19-menu-about",
      "date": "2026-11-19",
      "title": "Shorter Main Menu, and a film",
      "body": "The Main Menu holds only what you need, with **PLAY** and **TRAINING** first. **About** holds the team's credits and a short film about the game."
    },
    {
      "id": "2026-11-19-basic-training",
      "date": "2026-11-19",
      "title": "Basic Training, shorter and clearer",
      "body": "**Basic Training** is a guided first battle. Its pages are short enough for a phone, and each step names the buttons you see. An attack at Tactical or Theater range costs 1 more ISR (intelligence)."
    }
  ],
  "devNotes": []
};
