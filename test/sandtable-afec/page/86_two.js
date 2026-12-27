// Sprint 12, a game between two people on two devices (ui-frontend, number 86; marks section 4, N1 to N16): the screens and the table.
// Built on the master and its seats (session/85_two_people.py; its messages: docs/plans/Sprint_12_Master_and_Seats_v0.1.md, T5),
// the link (page/86_link.js) and the ways the browsers meet (page/86_meet.js).
//   - The way in (Sprint 13, M1, T4): the Skirmish set-up's first row, OPPONENT: the bot or a friend; a friend offers HOST A GAME
//     and JOIN A GAME. The row is this add-on's own element (#s86Opp), built from the kit's classes (page/88_kit.css).
//   - The host: name, deck, ground; then the invite (a link with COPY and SHARE, and its QR code) carrying both ways of meeting;
//     a box for the friend's reply, a reply link opened in this browser, or SCAN REPLY with the camera (N3, N5, N14).
//   - The guest: the invite opens the page at JOIN A GAME with the host's set-up; name and deck; JOIN. The public way is tried
//     first; if it does not answer in time, the guest's reply (link, COPY, SHARE, QR) is shown to send back (N4, N14).
//   - Both: the whole set-up and READY (N2). Then the table: the host's page runs the master (window.SS86_PY's engine, /two/...);
//     the guest's page holds no game: its table is fed only what the master sends its seat, over the link (N7, N8).
//   - The table: each page draws the route from its own seat (T1: the guest's board is turned round, so its own marker is at the
//     bottom pointing up). The link's health is a small light in the tools row (T2: green circle, amber triangle, red square),
//     pressed for its words; whose decision it is stays in the panel (WAITING FOR OPPONENT, N6). No Hint, no Undo (N10).
//   - The end of a game one player leaves (T3): Abandon asks once, in words that say it ends the game for both; the other page is
//     told at once. The host may play on against the bot (Medium) or end; the guest may end, with Provide Feedback. A link lost and
//     not back (closed, or quiet for QUIET_LOST) is told the same way, and the guest's page stops waiting after LOST_WAIT.
// The page's own table code (battle.js) is not changed here: patches_86_two.py adds the few calls it needs (the engine's route,
// the winner from a seat's side, the form's choice "Game against a person").
(function () {
  "use strict";
  var W = {   // every word of these screens that a player reads
    opp: "OPPONENT", oppBot: "The bot", oppFriend: "Another player",
    friend: "PLAYER VS PLAYER", host: "HOST A MATCH", join: "JOIN A MATCH",
    friendLine: "Two people, each on their own device. No account.",
    hostLine: "Create an invite. The other player opens it.", joinLine: "Open the invite you were sent.",
    back: "BACK", yourName: "Your name", yourDeck: "Your deck", ground: "Map", random: "Random",
    make: "MAKE THE INVITE", making: "Making the invite…",
    inviteHead: "Your invite", copy: "COPY LINK", copied: "Copied", share: "SHARE",
    waitFriend: "Waiting for the other player to open the invite.",
    publicLine: "To connect by itself, the match uses a free internet service, run by others, that helps the two devices find each other. It sees each device's internet address and nothing of the match.",
    swapOnly: "CONNECT BY REPLY ONLY", swapOnlyLine: "Use this if the match has not started about 15 seconds after the other player presses JOIN. It works when both devices are on the same Wi-Fi.",
    replyHead: "The other player's reply", replyPaste: "Paste the reply here", useReply: "USE THE REPLY", scan: "SCAN REPLY", scanStop: "STOP THE CAMERA",
    noReply: "That is not a reply from this page. Copy the whole reply link and paste it here.",
    pasteInvite: "Paste the invite here", openInvite: "OPEN THE INVITE", noInvite: "That is not an invite from this page.",
    hostSetup: "The host's match", joinBtn: "JOIN", joining: "Connecting…",
    tryPublic: "Connecting over the internet\u2026",
    replyNow: "Show this code to {host}, who presses SCAN REPLY and points their camera at it. If you are not in the same room, press COPY LINK and send them the link.", replyStepB: "Keep this page open. The match then starts on both devices.", replyWhy: "The match has not started by itself yet. This page keeps trying to connect. If you and {host} are on the same Wi-Fi, you can connect now with this reply code.",
    replyOnly: "To connect, show this code to {host} to scan, or send them the link. Then keep this page open.",
    setup: "The match", you: "You", them: "Other player", first: "Who goes first", firstLine: "the game's own draw",
    rules: "Skirmish on the playtest cards, with the campaign's rules. No Hint and no Undo.",
    ready: "READY", readyWait: "Waiting for {name} to press READY.", leave: "LEAVE",
    starting: "Starting the match\u2026",
    linkActive: "LINK ACTIVE", linkQuiet: "CHECKING THE LINK", linkLost: "LINK LOST", light: "Link to {name}: {state}",
    waiting: "WAITING FOR OPPONENT", yourTurn: "YOUR DECISION",
    lost: "The link to {name} dropped.", fresh: "MAKE A FRESH INVITE", freshLine: "Send it to {name}: the game goes on where it stopped.",
    sending: "Sending your move…", notSent: "LINK LOST: your move was not sent. It waits until the link is back.",
    otherLeft: "{name} left the game.",
    viaSwap: "Connected by reply code.", viaPublic: "Connected over the internet.",
    tookReply: "The reply went to your waiting game. Go back to that page.",
    noTaker: "No game in this browser is waiting for this reply. Copy it and paste it into the page that made the invite:",
    otherBuild: "Your page is a different version of the game from the host's. Reload this page, then open the invite again. If this shows again, ask the host for a fresh invite.",
    nameRule: "A name is 1 to 24 letters, digits or spaces, and not You.", sameName: "The host is called {name} too: choose another name.",
    noDecks: "This page has no playtest cards, so it cannot host a game between two people.",
    full: "This game already has its players.", rejoin: "Rejoining your game…",
    // T3: a game one player leaves
    endAsk: "End the game?", endAskLine: "This ends the game for both of you.", endIt: "END THE GAME", keepOn: "KEEP PLAYING",
    hostEnded: "{name} ended the game.", lostHead: "The link to {name} is lost.",
    lostWait: "If it is not back within 2 minutes, the game ends.", lostOver: "The link did not come back. The game is over.",
    playBot: "PLAY ON AGAINST THE BOT", botLine: "The bot takes {name}'s side, at Intermediate.",
    feedback: "PROVIDE FEEDBACK", toMenu: "MAIN MENU"
  };
  var RX_NAME = /^[A-Za-z0-9 .'_-]{1,24}$/, PUBLIC_WAIT = 15000, KEEP = "ss86.seat", NAME = "ss86.name";
  var QUIET_LOST = 60000, LOST_WAIT = 120000;   // T3 (c): a link quiet this long is lost; the guest's page waits this long for it, then the game is over
  var T = { role: "", table: false, link: null, meets: [], seat: 0, n: 1, mirror: null, record: null, health: "", turn: "", note: "",
            me: {}, them: {}, ground: "", ready: [false, false], wire: [], toGuest: [], started: false, inv: null, sending: false, opp: "bot",
            ended: "", quietSince: 0, lostAt: 0, bot: false, quitting: false, byeWhy: "" };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fill = function (t, o) { return String(t).replace(/\{(\w+)\}/g, function (x, k) { return o[k] != null ? o[k] : ""; }); };
  function G() { return window.SS && window.SS.G; }
  function py(path, body) { return JSON.parse(T.handle(path, JSON.stringify(body || {}))); }
  function build() { try { return window.SS86_PY ? String(window.SS86_PY.build()) : ""; } catch (e) { return ""; } }
  function concepts() { var g = G(); return ((g && g.setupData && g.setupData.concepts) || []).map(function (c) { return c.name; }); }
  function grounds() { var g = G(); return ((g && g.setupData && g.setupData.terrain) || []).map(function (t) { return t.name; }); }
  function hasTrial() { var g = G(), b = ((g && g.builds) || [])[0]; return !!(b && b.trial); }
  function keep(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
  function skeep(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || "null"); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; }
  function themName() { return T.them.name || (T.setup && T.setup.seats && T.setup.seats[0] && T.setup.seats[0].name) || ""; }

  // ---- the overlay (T5: the kit's scene, Back plate, title and buttons) ---------------------------------------------------------
  function layer() { var el = $("s86"); if (!el) { el = document.createElement("div"); el.id = "s86"; el.className = "k88-scene"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.hidden = true; document.body.appendChild(el); el.addEventListener("click", onClick); } return el; }
  function show(h, label, focus) { var el = layer(); el.innerHTML = '<div class="s86scroll"><div class="s86in k88-panel">' + h + "</div></div>"; el.setAttribute("aria-label", label || W.friend); el.hidden = false;
    try { (el.querySelector(focus || "button") || el).focus({ preventScroll: true }); } catch (e) { } }
  function hide() { var el = $("s86"); if (el) { el.hidden = true; el.innerHTML = ""; } }
  function rule() { try { return window.K88 ? K88.pc("rule", "k88-rule s86rule") : ""; } catch (e) { return ""; } }
  function title(t) { return '<h2 class="s86t k88-title">' + esc(t) + "</h2>"; }
  function head(t, back, words) { return '<div class="s86h">' + (back === false ? "" : '<button class="k88-back s86back" data-s86="' + (back || "close") + '">' + esc(words || W.back) + "</button>") + title(t) + "</div>" + rule(); }
  function btn(a, words, primary, extra) { return '<button class="k88-btn' + (primary ? " k88-primary" : "") + '" data-s86="' + a + '"' + (extra || "") + ">" + esc(words) + "</button>"; }
  function picks(name, list, on, extra) { var b = function (v, words) { var p = v === (on || ""); return '<button class="k88-btn' + (p ? " k88-primary" : "") + '" data-v="' + esc(v) + '" aria-pressed="' + p + '"><span>' + esc(words) + "</span></button>"; };
    return '<div class="s86pick" role="group" data-pick="' + name + '">' + (extra ? b("", extra) : "") + list.map(function (x) { return b(x, x); }).join("") + "</div>"; }
  function say(id, t, bad) { var e = $(id); if (e) { e.textContent = t || ""; e.classList.toggle("bad", !!bad); } }

  // ---- the way in (T4): OPPONENT, the first row of the Skirmish set-up -----------------------------------------------------------
  function oppRow() {
    var body = $("suBody"); if (!body) return;
    var setup = body.querySelector("#pgo") && body.querySelector("[data-you]") && hasTrial(), row = $("s86Opp");
    if (!setup) { if (body.classList.contains("s86friend")) body.classList.remove("s86friend"); return; }
    if (row && row.parentNode === body && body.firstChild === row) return;
    if (!row) { row = document.createElement("section"); row.id = "s86Opp"; row.className = "step s86opp"; row.addEventListener("click", onClick); }   // the set-up's own row form (U1's page/91_wayin.css styles rows by class)
    drawOpp(row); body.insertBefore(row, body.firstChild);
  }
  function drawOpp(row) {
    var f = T.opp === "friend", body = $("suBody");
    row.innerHTML = '<h2 id="s86OppL">' + esc(W.opp) + '</h2><div class="seg2 s86seg" role="group" aria-labelledby="s86OppL">' +
      '<button data-s86="oppbot" aria-pressed="' + !f + '">' + esc(W.oppBot) + '</button><button data-s86="oppfriend" aria-pressed="' + f + '">' + esc(W.oppFriend) + "</button></div>" +
      (f ? '<p class="hint">' + esc(W.friendLine) + '</p><div class="s86two s86ways">' + btn("host", W.host, true) + btn("join", W.join) + "</div>" : "");
    if (body) body.classList.toggle("s86friend", f);   // the bot's own choices below are put away while a friend is the opponent
  }
  function setOpp(v) { T.opp = v; var row = $("s86Opp"); if (row) { drawOpp(row); try { var b = row.querySelector(v === "friend" ? '[data-s86="host"]' : '[data-s86="oppbot"]'); if (b) b.focus({ preventScroll: true }); } catch (e) { } } }

  // ---- the host -------------------------------------------------------------------------------------------------------------------
  function hostForm(msg) {
    if (!hasTrial()) return show(head(W.host) + "<p>" + esc(W.noDecks) + "</p>");
    var cs = concepts(); T.me = { name: T.me.name || keep(NAME) || "", deck: T.me.deck || cs[0] }; T.ground = T.ground || "";
    show(head(W.host) + '<p class="s86line">' + esc(W.hostLine) + '</p><label class="s86l" for="s86name">' + esc(W.yourName) + '</label><input id="s86name" maxlength="24" autocomplete="nickname" value="' + esc(T.me.name) + '">' +
      '<p class="s86l">' + esc(W.yourDeck) + "</p>" + picks("deck", cs, T.me.deck) + '<p class="s86l">' + esc(W.ground) + "</p>" + picks("ground", grounds(), T.ground, W.random) +
      '<p class="s86msg" id="s86msg" role="status"></p><div class="s86go">' + btn("make", W.make, true) + "</div>", W.host, "#s86name");
    if (window.X99Host && !window.X99H_OFF) try { window.X99Host.dress(T, W); } catch (e99h) { try { console.warn("99_x_host: the host's form", e99h); } catch (x) { } }   // patches_99_x_host.py
    if (msg) say("s86msg", msg, true);
  }
  function nameOk(n) { return RX_NAME.test(n) && n.toLowerCase() !== "you"; }
  function makeInvite(swapOnly) {
    var n = (($("s86name") || {}).value || T.me.name || "").replace(/\s+/g, " ").trim(); if (!nameOk(n)) return say("s86msg", W.nameRule, true);
    T.me.name = n; keep(NAME, n); T.role = "host"; T.build = build(); closeMeets();
    var w = SS86Meet.ways(), usePublic = w.public && !swapOnly; T.pw = SS86Link.randomCode(16);   // also the game's name for a rejoin
    var b = document.querySelector('#s86 [data-s86="make"]'); if (b) { b.disabled = true; b.textContent = W.making; }
    var made = w.swap ? SS86Meet.swapHost(attach).then(function (s) { T.swap = s; T.meets.push(s); return s.code; }) : Promise.resolve("");
    made.then(function (offer) {
      if (usePublic) T.meets.push(SS86Meet.publicMeet(T.pw, attach, function (w2) { say("s86msg", w2, true); }));
      T.invite = SS86Link.invite({ base: location.href, build: T.build, pw: T.pw, pub: usePublic, offer: offer, name: T.me.name, deck: T.me.deck, ground: T.ground });
      T.publicOn = usePublic; hostInvite();
    }, function (e) { hostForm(String(e && e.message || e)); });
  }
  function hostInvite(back) {
    show(head(W.inviteHead, back || "hostback") +
      '<div class="s86inv"><canvas id="s86qr" class="s86qr" role="img" aria-label="QR code of the invite link"></canvas><div class="s86invr">' +
      '<div class="s86two">' + btn("copy", W.copy, true, ' data-of="s86link"') + (navigator.share ? btn("share", W.share, false, ' data-of="s86link"') : "") + "</div>" +
      '<p class="s86link" id="s86link">' + esc(T.invite) + '</p><p class="s86msg" id="s86msg" role="status">' + esc(W.waitFriend) + "</p></div></div>" +
      (T.publicOn ? '<p class="s86line">' + esc(W.publicLine) + "</p><p>" + btn("swaponly", W.swapOnly) + "</p>" : "") +
      (T.swap ? '<p class="s86line">' + esc(W.swapOnlyLine) + '</p><h3 class="s86l">' + esc(W.replyHead) + '</h3><textarea id="s86reply" rows="2" placeholder="' + esc(W.replyPaste) + '"></textarea>' +
        '<div class="s86two">' + btn("usereply", W.useReply) + btn("scan", W.scan) + '</div><video id="s86cam" hidden playsinline muted></video><p class="s86msg" id="s86rmsg" role="status"></p>' : ""), W.inviteHead, '[data-s86="copy"]');
    if (window.X99Invite && !window.X99I_OFF) try { window.X99Invite.dress(T, W); } catch (e99i) { try { console.warn("99_x_invite: the invite", e99i); } catch (x) { } }   // patches_99_x_invite.py
    drawQR($("s86qr"), T.invite); listenReply();
  }
  function useReply(code) {
    code = SS86Link.readReply(code); if (!code) return say("s86rmsg", W.noReply, true);
    if (!T.swap) return; T.swap.accept(code).then(function () { say("s86rmsg", W.joining); }, function (e) { say("s86rmsg", String(e && e.message || e), true); });
  }
  // a reply link opened as a new page in this browser hands itself to the page that waits (N5: never leave the host stuck)
  function listenReply() { if (T.bc || !window.BroadcastChannel) return; T.bc = new BroadcastChannel("ss86");
    T.bc.onmessage = function (e) { var d = e.data || {}; if (d.t === "reply" && T.role === "host" && T.swap && !T.link) { T.bc.postMessage({ t: "took" }); var ta = $("s86reply"); if (ta) ta.value = d.reply; useReply(d.reply); } }; }
  // this page was opened from a reply link: it hands the reply over at once (handOver, from boot, before the opening or the notice),
  // and says what happened once the Main Menu is drawn
  var TOOK = { done: false, at: 0 };
  function handOver() { TOOK.at = Date.now(); if (!window.BroadcastChannel) return; var bc = new BroadcastChannel("ss86");
    bc.onmessage = function (e) { if ((e.data || {}).t === "took") { TOOK.done = true; say("s86msg", W.tookReply); } }; bc.postMessage({ t: "reply", reply: location.href }); }
  function replyPage() {
    show(head(W.join) + '<p class="s86msg" id="s86msg" role="status">' + (TOOK.done ? esc(W.tookReply) : "…") + "</p>", W.join);
    setTimeout(function () { if (TOOK.done) return; say("s86msg", W.noTaker); var el = $("s86msg"); if (el) el.insertAdjacentHTML("afterend", '<p class="s86link" id="s86link">' + esc(location.href) + '</p><div class="s86two">' + btn("copy", W.copy, true, ' data-of="s86link"') + "</div>"); }, 1800);
  }

  // ---- the guest ------------------------------------------------------------------------------------------------------------------
  function joinPaste(msg) { show(head(W.join) + '<p class="s86line">' + esc(W.joinLine) + '</p><textarea id="s86paste" rows="3" placeholder="' + esc(W.pasteInvite) + '"></textarea><p class="s86msg" id="s86msg" role="status"></p><div class="s86go">' + btn("openinv", W.openInvite, true) + "</div>", W.join, "#s86paste");
    if (msg) say("s86msg", msg, true); }
  function joinForm(inv, msg) {
    T.inv = inv; T.role = "guest"; var cs = concepts();
    if (inv.bad) return show(head(W.join) + '<p class="s86msg bad">' + esc(inv.bad) + "</p>", W.join);
    if (SS86Link.tag(build()) !== inv.build) return show(head(W.join) + '<p class="s86msg bad">' + esc(W.otherBuild) + "</p>", W.join);
    var kept = skeep(KEEP); if (kept && kept.pw && kept.pw === inv.pw) return rejoin(kept);
    T.them = { name: inv.name, deck: inv.deck }; T.me = { name: T.me.name || keep(NAME) || "", deck: T.me.deck || cs[0] };
    show(head(W.join) + '<h3 class="s86l">' + esc(W.hostSetup) + '</h3><p class="s86set"><b>' + esc(inv.name) + "</b> · " + esc(inv.deck) + " · " + esc(inv.ground || W.random) + "</p>" +
      '<label class="s86l" for="s86name">' + esc(W.yourName) + '</label><input id="s86name" maxlength="24" autocomplete="nickname" value="' + esc(T.me.name) + '">' +
      '<p class="s86l">' + esc(W.yourDeck) + "</p>" + picks("deck", cs, T.me.deck) + '<p class="s86msg" id="s86msg" role="status"></p><div class="s86go">' + btn("dojoin", W.joinBtn, true) + "</div>", W.join, "#s86name");
    if (msg) say("s86msg", msg, true);
  }
  function doJoin() {
    var n = (($("s86name") || {}).value || "").replace(/\s+/g, " ").trim(); if (!nameOk(n)) return say("s86msg", W.nameRule, true);
    if (n.toLowerCase() === String(T.inv.name).toLowerCase()) return say("s86msg", fill(W.sameName, { name: T.inv.name }), true);
    T.me.name = n; keep(NAME, n); connectGuest(false);
  }
  function connectGuest(re) {
    var inv = T.inv, w = SS86Meet.ways(), pub = !!(inv.pub && inv.pw && w.public); closeMeets(); T.build = build(); T.replyCode = "";
    show(head(W.join) + '<p class="s86msg" id="s86msg" role="status">' + esc(re ? W.rejoin : pub ? W.tryPublic : W.joining) + '</p><div id="s86rep"></div>', W.join);
    if (pub) T.meets.push(SS86Meet.publicMeet(inv.pw, attach, function (words) { if (words === W.full) say("s86msg", words, true); showReply(true); }));
    if (inv.offer && w.swap) SS86Meet.swapGuest(inv.offer, attach).then(function (s) { T.swap = s; T.meets.push(s); T.replyCode = s.code; if (!pub) showReply(); }, function (e) { if (!pub) say("s86msg", String(e && e.message || e), true); });
    if (pub) setTimeout(function () { if (!T.link) showReply(true); }, PUBLIC_WAIT);
  }
  function showReply(late) {
    var el = $("s86rep"); if (!el || T.link || !T.replyCode || el.dataset.on) { if (el && !T.replyCode && !T.link) setTimeout(function () { showReply(late); }, 500); return; }
    el.dataset.on = "1"; var r = SS86Link.reply(location.href, T.replyCode);
    el.innerHTML = (late ? '<p class="s86line">' + esc(fill(W.replyWhy, { host: T.inv.name })) + "</p>" : "") + (late && W.replyStepB ? '<ol class="x99isteps x99ijoin" type="A"><li>' + esc(fill(W.replyNow, { host: T.inv.name })) + '</li><li>' + esc(fill(W.replyStepB, { host: T.inv.name })) + '</li></ol>' : '<p class="s86msg">' + esc(fill(late ? W.replyNow : W.replyOnly, { host: T.inv.name })) + '</p>') + '<div class="s86inv"><canvas id="s86qr" class="s86qr" role="img" aria-label="QR code of the reply link"></canvas><div class="s86invr"><div class="s86two">' + btn("copy", W.copy, true, ' data-of="s86link"') +
      (navigator.share ? btn("share", W.share, false, ' data-of="s86link"') : "") + '</div><p class="s86link" id="s86link">' + esc(r) + "</p></div></div>";
    drawQR($("s86qr"), r);
  }
  function rejoin(kept) { T.rejoin = kept; T.me = { name: kept.name }; T.them = { name: kept.host }; connectGuest(true); }

  // ---- the link: one per game, whichever way connected first ----------------------------------------------------------------------
  function closeMeets(but) { T.meets = T.meets.filter(function (m) { if (but && m.channel === but) return true; try { m.close(); } catch (e) { } return false; }); }
  function attach(ch) {
    if (T.link && T.link.state !== "closed") { if (T.role === "host") { var spare = new SS86Link.Link(ch, { noBeat: true }); spare.send(JSON.stringify({ t: "refused", reason: W.full })); setTimeout(function () { spare.close(""); }, 1500); } else try { ch.close(); } catch (e) { } return; }
    if (T.bot || T.ended) { try { ch.close(); } catch (e) { } return; }   // the game was handed to the bot or ended: no one rejoins it
    T.way = ch.way; T.link = new SS86Link.Link(ch, { onmessage: T.role === "host" ? hostHears : guestHears, onstate: onState }); T.quietSince = 0;
    if (T.role === "guest") { setTimeout(function () { closeMeets(ch); }, 0);
      say("s86msg", ch.way === "public" ? W.viaPublic : W.viaSwap);
      if (T.rejoin) sendRaw({ t: "hello", rejoin: true, build: T.build, name: T.me.name });
      else sendRaw({ t: "hello", build: T.build, name: T.me.name, deck: T.me.deck }); }
    else say("s86msg", ch.way === "public" ? W.viaPublic : W.viaSwap);
  }
  function sendRaw(o) { var t = JSON.stringify(o); if (T.role === "host") { T.toGuest.push(t.length); if (window.S86_PROBE) try { window.S86_PROBE(t); } catch (e) { } } return T.link && T.link.send(t); }
  function onState(s, why) { T.health = s; T.quietSince = s === "quiet" ? (T.quietSince || Date.now()) : 0; light(); if (s === "closed") lostLink(why); }

  // ---- the lobby: the whole set-up and READY (N2) ---------------------------------------------------------------------------------
  function lobby() {
    var host = T.role === "host", me = T.me, th = T.them, g = T.ground || W.random, rd = T.ready, mine = rd[host ? 0 : 1], theirs = rd[host ? 1 : 0];
    show(head(W.setup, "leave", W.leave) +
      '<dl class="s86dl"><dt>' + esc(W.you) + "</dt><dd><b>" + esc(me.name) + "</b> · " + esc(me.deck) + "</dd><dt>" + esc(W.them) + "</dt><dd><b>" + esc(th.name) + "</b> · " + esc(th.deck) + "</dd>" +
      "<dt>" + esc(W.ground) + "</dt><dd>" + esc(g) + "</dd><dt>" + esc(W.first) + "</dt><dd>" + esc(W.firstLine) + "</dd></dl><p class=\"s86line\">" + esc(W.rules) + "</p>" +
      '<p class="s86msg" id="s86msg" role="status">' + (mine && !theirs ? esc(fill(W.readyWait, { name: th.name })) : T.note ? esc(T.note) : "") + "</p>" +
      '<div class="s86go">' + btn("ready", W.ready, true, mine ? " disabled" : "") + "</div>", W.setup, '[data-s86="ready"]');
    light();
  }
  function pressReady() { var host = T.role === "host"; T.ready[host ? 0 : 1] = true; sendRaw({ t: "ready" }); if (host) maybeStart(); if (!T.started) lobby(); }   // once started, the table (the set-up drawn again here covered the host's table: E1)
  function maybeStart() {
    if (!(T.ready[0] && T.ready[1]) || T.started) return; T.started = true;
    var out = py("/two/start", { decks: [T.me.deck, T.them.deck], names: [T.me.name, T.them.name], terrain: T.ground || undefined });
    if (!out.ok) { T.started = false; return say("s86msg", out.error || "?", true); }
    T.guestSeat = null; sendRaw({ t: "go" }); toTable();
  }
  function toTable() { T.table = true; T.ended = ""; T.bot = false; T.lostAt = 0; hide();
    // the PLAY screen (page/30_ops.js) it was started from closes, as a Skirmish's start closes it (it lay over the host's table)
    var po = $("s7ops"); if (po && !po.hidden) { po.hidden = true; po.innerHTML = ""; } document.body.classList.add("s86on"); var S = window.SS; if (S && S.G) { S.G.overShown = false; } if (S && S.resume) S.resume(); light(); }

  // ---- the host hears the guest ---------------------------------------------------------------------------------------------------
  function hostHears(text) {
    var m; try { m = JSON.parse(text); } catch (e) { m = {}; }
    if (m.t === "hello") {
      if (m.build !== T.build) return turnAway("This game was made on another build of the page (the host's is " + T.build + "; yours is " + m.build + "). Open the invite on the same page as the host.");
      if (T.started) { if (m.rejoin) { T.lostAt = 0; if (T.table) hide(); return sendRaw({ t: "go" }); } return turnAway(W.full); }   // a rejoin: the lost-link screen goes
      if (!nameOk(String(m.name || "")) || String(m.name).toLowerCase() === T.me.name.toLowerCase()) return turnAway(fill(W.sameName, { name: T.me.name }));
      if (concepts().indexOf(m.deck) < 0) return turnAway("Choose your deck from the list.");
      T.them = { name: m.name, deck: m.deck }; T.ready = [false, false]; T.note = "";
      sendRaw({ t: "lobby", host: { name: T.me.name, deck: T.me.deck }, ground: T.ground }); closeMeets(T.link.ch); return lobby();
    }
    if (m.t === "ready") { T.ready[1] = true; maybeStart(); if (!T.started) lobby(); return; }
    if (m.t === "bye") return otherLeft(m.why);
    if (!T.started) return;
    var out = py("/two/message", { from_seat: T.guestSeat == null ? null : T.guestSeat, text: text }), r = out.reply || {};
    if (r.t === "welcome") T.guestSeat = r.seat;
    sendRaw(r);
    if (r.t === "reply" && r.call === "choose" && r.body && r.body.ok) repoll();
  }
  function turnAway(reason) {   // a page the host will not play: told why, then its link is let go, so the right guest can still come
    sendRaw({ t: "refused", reason: reason }); var l = T.link; T.link = null; setTimeout(function () { l.close(""); }, 1500); }
  function hostMoved() { if (!T.link || T.link.state === "closed" || T.guestSeat == null) return; var st = py("/two/state", { seat: 0, since: 1e9 }); sendRaw({ t: "moved", last: st.last, waiting: !!(st.pending || st.waiting), over: !!st.over }); }
  function repoll() { var S = window.SS; if (S && S.poll && T.table) S.poll(); light(); }

  // ---- the guest hears the host ---------------------------------------------------------------------------------------------------
  function call(o) { o.t = "call"; o.n = ++T.n; o.seat = T.seat; return sendRaw(o); }
  function guestHears(text) {
    T.wire.push(text); var m; try { m = JSON.parse(text); } catch (e) { return; }
    if (m.t === "refused" && !T.table && m.n == null) { closeMeets(); return show(head(W.join) + '<p class="s86msg bad">' + esc(m.reason) + "</p>", W.join); }
    if (m.t === "lobby") { T.them = m.host; T.ground = m.ground; T.ready = [false, false]; T.note = ""; return lobby(); }
    if (m.t === "ready") { T.ready[0] = true; return lobby(); }
    if (m.t === "bye") return otherLeft(m.why);
    if (m.t === "go") { T.n = 1; return sendRaw(T.rejoin ? { t: "rejoin", n: 1, seat: T.rejoin.seat, key: T.rejoin.key, build: T.build } : { t: "join", n: 1, build: T.build }); }
    if (m.t === "welcome") { T.seat = m.seat; T.n = 1; T.setup = m.setup; T.mirror = Object.assign({}, m.state, { frames: [] }); T.mirror.last = m.state.last;
      skeep(KEEP, { pw: T.inv.pw || T.inv.offer.slice(0, 16), seat: m.seat, key: m.key, name: T.me.name, host: (m.setup.seats[0] || {}).name }); T.rejoin = null; T.started = true; return toTable(); }
    if (m.t === "refused") { T.note = m.reason; T.sending = false; light(); return call({ call: "state", since: T.mirror ? T.mirror.last : 0 }); }
    if (m.t === "moved") return call({ call: "state", since: T.mirror ? T.mirror.last : 0 });
    if (m.t === "reply") {
      var b = m.body || {};
      if (m.call === "state" && b.info) { var fr = T.mirror.frames.concat(b.frames || []), top = fr.length ? fr[fr.length - 1].n : 0, whole = !(b.frames || []).length || top >= b.last;
        T.mirror = Object.assign({}, b, { frames: fr.slice(-1000), last: whole ? b.last : top }); T.sending = false;   // a reply holds at most 300 events: ask for the rest
        if (!whole) call({ call: "state", since: top }); else if (b.over && !T.record) call({ call: "record" }); return repoll(); }
      if (m.call === "choose") { if (!b.ok) T.note = b.refused || ""; return call({ call: "state", since: T.mirror.last }); }
      if (m.call === "record" && b.seed != null) { T.record = b; return; }
    }
  }

  // ---- T1: each page draws the table from its own seat --------------------------------------------------------------------------
  // The engine numbers the route's Zones from seat 0's end (seat 0 starts in Zone 1, seat 1 in the last Zone). The table draws Zone 1
  // at the bottom, beside YOU, and moves "up the route toward the enemy". So for any other seat the board is turned round: each marker's
  // Zone is counted from that seat's own end. Nothing else in a board names a Zone by number (the log speaks of advancing and falling back).
  function turned(b) { if (!b || !b.you || !b.bot || !b.Z) return b; var Z = +b.Z, o = Object.assign({}, b);
    o.you = Object.assign({}, b.you, { marker: Z + 1 - b.you.marker }); o.bot = Object.assign({}, b.bot, { marker: Z + 1 - b.bot.marker }); return o; }
  function bySeat(st, seat) { if (!seat) return st; var o = Object.assign({}, st);
    if (st.view && st.view.board) o.view = Object.assign({}, st.view, { board: turned(st.view.board) });
    if (st.frames) o.frames = st.frames.map(function (f) { return f.view ? Object.assign({}, f, { view: turned(f.view) }) : f; }); return o; }

  // ---- the engine's route: the table asks /play/...; a game between two people answers from the master (host) or the link (guest) --
  function adapt(st, seat) {
    if (!st || !st.info) return st; var o = bySeat(st, seat), i = Object.assign({}, st.info), g = G();
    var b = ((g && g.builds) || []).filter(function (x) { return x.label === i.build_label; })[0] || ((g && g.builds) || [])[0];
    i.page_build = i.build; i.build = b ? b.key : i.build; o.info = i;
    if (st.over) { var hf = st.over.homefront || [], other = seat === 0 ? 1 : 0; o.over = Object.assign({}, st.over, { you_hf: hf[seat], bot_hf: hf[other] });
      // the engine's result lists the seats in their order (the host first); the page reads its first column as "you" (E2): seen from this seat
      var r = st.over.result; if (r && seat !== 0) { var flip = function (a) { return Array.isArray(a) ? [a[seat], a[other]] : a; };
        o.over.result = Object.assign({}, r, { names: flip(r.names), met: flip(r.met), homefront: flip(r.homefront), winner: r.winner == null ? r.winner : r.winner === seat ? 0 : 1 }); } }
    T.waiting = st.waiting || null; T.turn = st.over ? "" : st.pending ? "mine" : st.waiting ? "theirs" : ""; return o;
  }
  function route(p, b, handle) {
    T.handle = T.handle || handle; var path = String(p).replace("/api/merged", "");
    if (!T.table) return handle(p, b);
    var body = {}; try { body = JSON.parse(b || "{}") || {}; } catch (e) { }
    if (path === "/play/quit" || path === "/play/start") { leave(true); return handle(p, b); }   // leaving, or a new game from the Debrief: the game between two people ends here
    if (T.role === "host") {
      if (path === "/play/state") { var st = py("/two/state", { seat: 0, since: body.since || 0 }); setTimeout(light, 0); return JSON.stringify({ game: adapt(st, 0) }); }
      if (path === "/play/choose") { var r = py("/two/choose", { seat: 0, i: body.i, n: body.n }); if (r.ok) setTimeout(hostMoved, 0); return JSON.stringify(r); }
      if (path === "/play/record") return JSON.stringify(py("/two/record", { seat: 0 }));
    } else {
      if (path === "/play/state") { var mm = T.mirror || {}, fs = mm.frames || [], since = +body.since || 0, top = fs.length ? fs[fs.length - 1].n : 0;
        var out = Object.assign({}, mm, { frames: fs.filter(function (f) { return f.n > since; }).slice(0, 300), last: Math.max(since, Math.min(mm.last || 0, top)) });   // the table waits only for events this page holds (a join is not sent the past)
        if (T.sending && out.pending) out.pending = null; if (T.ended) out.pending = null; setTimeout(light, 0); return JSON.stringify({ game: mm.info ? adapt(out, T.seat) : null }); }
      if (path === "/play/choose") { var q = T.mirror && T.mirror.pending;
        if (!T.link || !T.link.active()) { T.note = W.notSent; setTimeout(light, 0); return JSON.stringify({ ok: true }); }   // never sent on a lost link; the question stays
        if (q) { T.sending = true; T.note = ""; call({ call: "choose", i: body.i, q: q.n }); T.mirror = Object.assign({}, T.mirror, { pending: null }); }
        setTimeout(light, 0); return JSON.stringify({ ok: true }); }
      if (path === "/play/record") return JSON.stringify(T.record || { mode: "Game against a person", two_people: true, note: "The game record is given when the game is over." });
    }
    if (path === "/play/undo") return JSON.stringify({ ok: false });
    if (path === "/play/replay") return JSON.stringify({ error: "A game between two people is not kept as a replay." });
    return handle(p, b);
  }

  // ---- T2: the link's light, in the table's tools row; pressed, it says what the strip said ---------------------------------------
  function light() {
    var el = $("s86light"), g = G(), on = T.table && !T.bot && !T.ended && (T.link || T.health);
    if (!on) { if (el) { el.hidden = true; var p0 = $("s86lp"); if (p0) p0.hidden = true; } return; }
    if (!el) { el = document.createElement("button"); el.id = "s86light"; el.className = "ghost"; el.setAttribute("aria-expanded", "false"); el.setAttribute("aria-controls", "s86lp"); el.dataset.s86 = "light";
      el.addEventListener("click", onClick); var tools = $("tools"); if (tools) tools.insertBefore(el, tools.firstChild); else document.body.appendChild(el); }
    else if (el.parentNode && el.parentNode.id !== "tools" && $("tools")) $("tools").insertBefore(el, $("tools").firstChild);
    var s = T.health === "active" ? "active" : T.health === "closed" ? "closed" : "quiet", words = s === "active" ? W.linkActive : s === "closed" ? W.linkLost : W.linkQuiet;
    el.hidden = false; el.className = "ghost s86light " + s; el.innerHTML = '<i aria-hidden="true"></i>'; el.setAttribute("aria-label", fill(W.light, { name: themName(), state: words })); el.title = words;
    var p = $("s86lp"); if (!p) { p = document.createElement("div"); p.id = "s86lp"; p.setAttribute("role", "status"); p.hidden = true; document.body.appendChild(p); p.addEventListener("click", onClick); }
    var over = g && g.over;
    p.innerHTML = '<p class="s86lh ' + s + '"><i aria-hidden="true"></i>' + esc(words) + "</p>" + (T.way ? "<p>" + esc(T.way === "public" ? W.viaPublic : W.viaSwap) + "</p>" : "") +
      (T.sending ? "<p>" + esc(W.sending) + "</p>" : "") + (T.note ? '<p class="s86note">' + esc(T.note) + "</p>" : "") +
      (T.role === "host" && s === "closed" && !over ? btn("fresh", W.fresh) : "");
  }
  function lightToggle() { var el = $("s86light"), p = $("s86lp"); if (!el || !p) return; light(); p.hidden = !p.hidden; el.setAttribute("aria-expanded", String(!p.hidden));
    if (!p.hidden) { var r = el.getBoundingClientRect(); p.style.top = Math.round(r.bottom + 6) + "px"; p.style.right = Math.max(8, Math.round(innerWidth - r.right)) + "px"; } }
  function waitBox() {   // the table's panel while the other player chooses (patches_86_two.py puts it where the caption would be)
    var g = G(); if (!T.table || !g || g.pend || g.over || g.playing) return "";
    if (T.sending) return '<p class="h s86wait">' + esc(W.sending) + "</p>";
    if (!T.waiting) return "";
    return '<p class="s86wait"><b>' + esc(W.waiting) + "</b></p><p class=\"h\">" + esc(T.waiting.line || "") + "</p>";
  }
  setInterval(function () {   // T3 (c): a link quiet this long is lost; the guest's page stops waiting after LOST_WAIT
    if (!T.table || T.ended) return;
    if (T.link && T.health === "quiet" && T.quietSince && Date.now() - T.quietSince > QUIET_LOST) T.link.close("The link went quiet.", false);
    if (T.role === "guest" && T.lostAt && Date.now() - T.lostAt > LOST_WAIT) { T.ended = "lost"; endScreen(); }
  }, 2000);

  // ---- T3: a game one player leaves ends cleanly ---------------------------------------------------------------------------------
  function overNow() { var g = G(); return !!(g && g.over); }
  function lostLink(why) {
    if (!T.table) { if (T.role === "guest" && T.link) { T.link = null; say("s86msg", why || W.linkLost, true); } return; }
    T.note = fill(W.lost, { name: themName() }); light();
    if (overNow() || T.ended || T.bot) return;
    T.lostAt = T.lostAt || Date.now(); endScreen();
  }
  function otherLeft(why) {
    T.note = fill(W.otherLeft, { name: T.them.name || "" }); var l = T.link; T.link = null; if (l) l.close("", false);
    if (!T.table) { if (T.role === "host") { T.ready = [false, false]; T.them = {}; return show(head(W.setup, "close") + '<p class="s86msg bad">' + esc(T.note) + "</p>", W.setup); }
      return show(head(W.join) + '<p class="s86msg bad">' + esc(T.note) + "</p>", W.join); }
    light(); if (overNow()) return;
    T.ended = T.role === "host" ? "left" : "ended"; endScreen();
  }
  // the screen over the table when the other player has gone: what happened, and the ways on
  function endScreen() {
    var host = T.role === "host", nm = themName(), lost = T.ended === "lost" || (!T.ended && T.lostAt), h, words;
    if (host) {   // the host holds the game: play on against the bot (Medium), or end it; after a lost link, a fresh invite too
      words = T.ended === "left" ? fill(W.otherLeft, { name: nm }) : fill(W.lostHead, { name: nm });
      h = head(words, false) + '<p class="s86line">' + esc(fill(W.botLine, { name: nm })) + '</p><div class="s86col">' + btn("playbot", W.playBot, true) +
        (T.ended !== "left" ? btn("fresh", W.fresh) : "") + btn("endgame", W.endIt) + "</div>";
    } else {   // the guest holds no game: the way out, with Provide Feedback; after a lost link, it waits LOST_WAIT and says so
      words = T.ended === "ended" ? fill(W.hostEnded, { name: nm }) : fill(W.lostHead, { name: nm });
      h = head(words, false) + (lost ? '<p class="s86line" id="s86wait">' + esc(T.ended === "lost" ? W.lostOver : W.lostWait) + "</p>" : "") +
        '<div class="s86col">' + ($("bSend") ? btn("feedback", W.feedback, true) : "") + btn("tomenu", W.toMenu, !$("bSend")) + "</div>";
    }
    show(h, words); var el = $("s86"); if (el) el.classList.add("s86end");
  }
  function endGame() { T.ended = T.ended || "ended"; T.quitting = true; var q = $("bQuit"); hide();
    if (q) { q.dataset.sure = "1"; q.click(); q.dataset.sure = ""; q.textContent = "Abandon game"; } else { var S = window.SS; leave(true); if (S && S.poll) S.poll(); } T.quitting = false; }
  function playBot() {   // T3 (b): the master's seat 1 is played by the bot from here, at Medium (session/85_two_people.py, hand_to_bot)
    var r = py("/two/bot", { seat: 1 }); if (!r.ok) return say("s86msg", r.error || r.refused || "?", true);
    T.bot = true; T.ended = ""; T.lostAt = 0; T.note = ""; closeMeets(); var l = T.link; T.link = null; if (l) l.close("", false); hide(); light(); repoll(); }
  // Abandon game (the table's menu, game/battle.js quit()): in a game between two people it is asked once, here, in words that say
  // it ends the game for both; the other page is told at once ("bye")
  function askEnd(e) {
    if (!T.table || T.quitting || T.bot || T.ended || overNow()) return;
    var b = e.target && e.target.closest && e.target.closest("#bQuit"); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault(); var mn = $("menu"); if (mn) mn.hidden = true;
    var go = function (v) { if (v !== "end") return; T.byeWhy = "ended"; endGame(); };
    if (window.K88 && K88.dialog) K88.dialog({ title: W.endAsk, text: W.endAskLine, buttons: [{ label: W.keepOn, value: "keep" }, { label: W.endIt, value: "end", primary: true }] }).then(go);
    else go("end");
  }
  function leave(quiet) { if (T.link && T.link.state !== "closed") { try { sendRaw({ t: "bye", why: T.byeWhy || "ended" }); } catch (e) { } var l = T.link; setTimeout(function () { l.close(""); }, 300); }
    closeMeets(); T.table = false; T.link = null; T.started = false; T.role = ""; T.mirror = null; T.record = null; T.ready = [false, false]; T.note = ""; T.health = "";
    T.ended = ""; T.bot = false; T.lostAt = 0; T.byeWhy = ""; T.quietSince = 0;
    document.body.classList.remove("s86on"); light(); if (!quiet) { hide(); } else { var el = $("s86"); if (el && el.classList.contains("s86end")) hide(); } }
  function fresh() {   // the host's fresh invite after a drop: the same room password, a new direct half
    T.link = null; closeMeets(); var w = SS86Meet.ways(), lp = $("s86lp"); if (lp) lp.hidden = true;
    var made = w.swap ? SS86Meet.swapHost(attach).then(function (s) { T.swap = s; T.meets.push(s); return s.code; }) : Promise.resolve("");
    made.then(function (offer) { if (T.pw && T.publicOn) T.meets.push(SS86Meet.publicMeet(T.pw, attach, function () { }));
      T.invite = SS86Link.invite({ base: location.href, build: T.build, pw: T.pw, pub: T.publicOn, offer: offer, name: T.me.name, deck: T.me.deck, ground: T.ground });
      hostInvite("lostback"); say("s86msg", fill(W.freshLine, { name: T.them.name })); });
  }

  // ---- the QR code: the page's own library, loaded when first needed; drawn on a canvas, crisp, with its quiet margin ----------
  var QRLIB = null;
  function qrLib() { if (window.qrcode) return Promise.resolve(window.qrcode); if (!QRLIB) QRLIB = load("page/lib86/qrcode-generator-2.0.4.js", "qrcode"); return QRLIB; }
  function load(src, name) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = function () { window[name] ? ok(window[name]) : no(new Error(src)); }; s.onerror = function () { no(new Error(src)); }; document.head.appendChild(s); }); }
  function drawQR(cv, text) {
    if (!cv) return; qrLib().then(function (qrcode) {
      var r = SS86Link.qr(qrcode, text), n = r.modules, quiet = 4, box = cv.parentNode.getBoundingClientRect(), room = Math.max(150, Math.min(innerWidth * 0.55, innerHeight - 130, 330));   // beside the buttons, whole on a small screen
      var cell = Math.max(2, Math.floor(room / (n + quiet * 2))), size = cell * (n + quiet * 2), x = cv.getContext("2d");
      cv.width = size; cv.height = size; cv.style.width = size + "px"; cv.style.height = size + "px"; x.fillStyle = "#fff"; x.fillRect(0, 0, size, size); x.fillStyle = "#000";
      for (var rr = 0; rr < n; rr++) for (var c = 0; c < n; c++) if (r.q.isDark(rr, c)) x.fillRect((c + quiet) * cell, (rr + quiet) * cell, cell, cell);
      cv.dataset.version = r.version; cv.dataset.modules = n; cv.dataset.level = r.level; cv.dataset.cell = cell; void box;
    }, function () { cv.hidden = true; });
  }
  // SCAN REPLY: the device's camera; the browser's own reader where it has one, else the page's kept reader (page/lib86/jsQR-1.4.0.js)
  function scan() {
    var v = $("s86cam"); if (!v) return; if (T.cam) return stopScan();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return say("s86rmsg", "This browser cannot use the camera here.", true);
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(function (s) { T.cam = s; v.srcObject = s; v.hidden = false; v.play(); var b = document.querySelector('#s86 [data-s86="scan"]'); if (b) b.textContent = W.scanStop;
      var det = window.BarcodeDetector ? new window.BarcodeDetector({ formats: ["qr_code"] }) : null, cv = document.createElement("canvas"), ready = det ? Promise.resolve() : load("page/lib86/jsQR-1.4.0.js", "jsQR");
      ready.then(function () { var tick = function () { if (!T.cam) return;
        var got = function (t) { if (t && SS86Link.readReply(t)) { stopScan(); var ta = $("s86reply"); if (ta) ta.value = t; useReply(t); } else setTimeout(tick, 250); };
        if (det) det.detect(v).then(function (c) { got(c[0] && c[0].rawValue); }, function () { setTimeout(tick, 400); });
        else { var w = v.videoWidth, h = v.videoHeight; if (!w) return setTimeout(tick, 250); cv.width = w; cv.height = h; var x = cv.getContext("2d"); x.drawImage(v, 0, 0, w, h); var c2 = window.jsQR(x.getImageData(0, 0, w, h).data, w, h); got(c2 && c2.data); } };
        tick(); }); }, function () { say("s86rmsg", "The camera was not allowed. Paste the reply instead.", true); });
  }
  function stopScan() { if (T.cam) T.cam.getTracks().forEach(function (t) { t.stop(); }); T.cam = null; var v = $("s86cam"); if (v) v.hidden = true; var b = document.querySelector('#s86 [data-s86="scan"]'); if (b) b.textContent = W.scan; }

  // ---- taps -----------------------------------------------------------------------------------------------------------------------
  function copyOf(b) { var el = $(b.dataset.of); return el ? el.textContent : ""; }
  function onClick(e) {
    var b = e.target.closest && e.target.closest("button"); if (!b) return;
    var pk = b.closest("[data-pick]"); if (pk && b.dataset.v != null) { var k = pk.dataset.pick; if (k === "deck") T.me.deck = b.dataset.v; else T.ground = b.dataset.v;
      Array.prototype.forEach.call(pk.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", String(x === b)); x.classList.toggle("k88-primary", x === b); }); return; }
    var a = b.dataset.s86; if (!a) return; e.stopPropagation();
    if (a === "oppbot") return setOpp("bot"); if (a === "oppfriend") return setOpp("friend");
    if (a === "host") return hostForm(); if (a === "join") return joinPaste();
    if (a === "hostback") { stopScan(); closeMeets(); T.link = null; T.role = ""; return hostForm(); }
    if (a === "lostback") { stopScan(); closeMeets(); return endScreen(); }   // back from a fresh invite: the lost-link screen, never the table with no one to answer
    if (a === "close") { stopScan(); return hide(); }
    if (a === "make") return makeInvite(false); if (a === "swaponly") return makeInvite(true);
    if (a === "copy") { var t = copyOf(b), done = function () { b.textContent = W.copied; setTimeout(function () { b.textContent = W.copy; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { selectText(b.dataset.of); }); else selectText(b.dataset.of); return; }
    if (a === "share") { try { navigator.share({ title: "Shadows & Steel", text: T.role === "host" ? W.friend : W.join, url: copyOf(b) }).catch(function () { }); } catch (x) { } return; }
    if (a === "usereply") return useReply(($("s86reply") || {}).value);
    if (a === "scan") return scan();
    if (a === "openinv") { var inv = SS86Link.readInvite((($("s86paste") || {}).value || "").trim()); return inv ? joinForm(inv) : joinPaste(W.noInvite); }
    if (a === "dojoin") return doJoin();
    if (a === "ready") return pressReady();
    if (a === "leave") { leave(false); return; }
    if (a === "fresh") return fresh();
    if (a === "light") return lightToggle();
    if (a === "playbot") return playBot();
    if (a === "endgame" || a === "tomenu") return endGame();
    if (a === "feedback") { var sb = $("bSend"); if (sb) sb.click(); return; }
  }
  function selectText(id) { var el = $(id); if (!el) return; try { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { } }

  // ---- start: watch for the Skirmish set-up; open an invite or a reply the page was opened with -----------------------------------
  // A friend's first visit (E4): the Welcome is not left under JOIN A GAME. It is taken off this screen without being marked as seen,
  // so the friend meets it on their first visit to the Main Menu, where it belongs (it tells a new player where to start).
  function setAside() { ["wNote", "welcome"].forEach(function (id) { var e = $(id); if (e && e.parentNode) e.parentNode.removeChild(e); }); }
  function boot() {
    new MutationObserver(oppRow).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", askEnd, true);
    // an invite or a reply opens once the Main Menu is drawn and the playtest notice, if the page shows one, has been acknowledged (E4):
    // the notice comes first and on top; JOIN A GAME after "I UNDERSTAND"
    var href = location.href, waitMenu = function (fn) { var k = 0, t = setInterval(function () { var g = G(); k++;
      if ((g && g.setupData && $("suBody") && !$("notice") && k > 2) || k > 2400) { clearInterval(t); fn(); } }, 250); };
    if (/#ss86=/.test(href)) waitMenu(function () { setAside(); joinForm(SS86Link.readInvite(href)); });
    else if (/#ss86r=/.test(href)) { handOver(); waitMenu(function () { replyPage(); }); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  window.S86Two = { route: route, waitBox: waitBox, on: function () { return T.table; }, W: W, open: function (w) { return w === "join" ? joinPaste() : hostForm(); },
    won: function (o) { var g = G(); if (!T.table || !o || !g || !g.info || o.winner_seat == null || o.winner_seat < 0) return null; return o.winner_seat === g.info.seat ? 1 : -1; },
    facts: function () { return { role: T.role, way: T.way, health: T.health, seat: T.seat, started: T.started, table: T.table, toGuest: T.toGuest.slice(), wire: T.wire.length, link: T.link ? T.link.stats : null,
      invite: T.invite || "", reply: T.replyCode ? SS86Link.reply(location.href, T.replyCode) : "", note: T.note, turn: T.turn, waiting: T.waiting, record: T.record, ended: T.ended, bot: T.bot, lostAt: T.lostAt }; },
    wire: function () { return T.wire.slice(); }, link: function () { return T.link; }, turn: bySeat,
    boards: function () { if (T.role !== "host" || !T.started) return null; return [0, 1].map(function (s) { var st = py("/two/state", { seat: s, since: 1e9 }); return st.view && st.view.board; }); } };   // the host's page holds the whole game (C1); for a proof's reading
})();
