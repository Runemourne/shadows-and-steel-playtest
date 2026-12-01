// Sprint 12, a game between two people on two devices (ui-frontend, number 86; marks section 4, N1 to N16): the screens and the table.
// Built on the master and its seats (session/85_two_people.py; its messages: docs/plans/Sprint_12_Master_and_Seats_v0.1.md, T5),
// the link (page/86_link.js) and the ways the browsers meet (page/86_meet.js).
//   - The way in: the Play screen gets PLAY A FRIEND, with HOST A GAME and JOIN A GAME (N1).
//   - The host: name, deck, ground; then the invite (a link with COPY and SHARE, and its QR code) carrying both ways of meeting;
//     a box for the friend's reply, a reply link opened in this browser, or SCAN REPLY with the camera (N3, N5, N14).
//   - The guest: the invite opens the page at JOIN A GAME with the host's set-up; name and deck; JOIN. The public way is tried
//     first; if it does not answer in time, the guest's reply (link, COPY, SHARE, QR) is shown to send back (N4, N14).
//   - Both: the whole set-up and READY (N2). Then the table: the host's page runs the master (window.SS86_PY's engine, /two/...);
//     the guest's page holds no game: its table is fed only what the master sends its seat, over the link (N7, N8).
//   - The table: who is choosing (WAITING FOR OPPONENT) apart from the link's health (LINK ACTIVE), N6; no Hint, no Undo (N10).
// The page's own table code (battle.js) is not changed here: patches_86_two.py adds the few calls it needs (the engine's route,
// the winner from a seat's side, the form's choice "Game against a person").
(function () {
  "use strict";
  var W = {   // every word of these screens that a player reads
    friend: "PLAY A FRIEND", host: "HOST A GAME", join: "JOIN A GAME",
    friendLine: "Two people, each on their own device. No account.",
    hostLine: "You make an invite; your friend opens it.", joinLine: "Open the invite your friend sent you.",
    back: "‹ Play", yourName: "Your name", yourDeck: "Your deck", ground: "Ground", random: "Random",
    make: "MAKE THE INVITE", making: "Making the invite…",
    inviteHead: "Your invite", copy: "COPY LINK", copied: "Copied", share: "SHARE",
    waitFriend: "Waiting for your friend to open it. Keep this page open.",
    publicLine: "One tap uses a public meeting point run by others: it sees this device's internet address, nothing of the game.",
    swapOnly: "USE THE TWO-STEP WAY ONLY", swapOnlyLine: "The two-step way uses nothing outside the two devices; best on one Wi-Fi. Your friend sends you a reply.",
    replyHead: "Your friend's reply", replyPaste: "Paste the reply here", useReply: "USE THE REPLY", scan: "SCAN REPLY", scanStop: "STOP THE CAMERA",
    noReply: "That is not a reply from this page. Copy the whole reply link and paste it here.",
    pasteInvite: "Paste the invite here", openInvite: "OPEN THE INVITE", noInvite: "That is not an invite from this page.",
    hostSetup: "Your friend's game", joinBtn: "JOIN", joining: "Connecting…",
    tryPublic: "Connecting through the public meeting point…",
    replyNow: "Send this reply to {host}, then keep this page open.", replyWhy: "The one-tap way did not answer, so this is the two-step way.",
    replyOnly: "Send this reply to {host}, then keep this page open.",
    setup: "The game", you: "You", them: "Your friend", first: "Who goes first", firstLine: "the game's own draw",
    rules: "Skirmish on the playtest cards, with the campaign's rules. No Hint and no Undo.",
    ready: "READY", readyWait: "Waiting for {name} to press READY.", leave: "LEAVE",
    starting: "Starting the game…",
    linkActive: "LINK ACTIVE", linkQuiet: "CHECKING THE LINK", linkLost: "LINK LOST",
    waiting: "WAITING FOR OPPONENT", yourTurn: "YOUR DECISION",
    lost: "The link to {name} dropped.", fresh: "MAKE A FRESH INVITE", freshLine: "Send it to {name}: the game goes on where it stopped.",
    sending: "Sending your move…", notSent: "LINK LOST: your move was not sent. It waits until the link is back.",
    otherLeft: "{name} left the game.",
    viaSwap: "Connected the two-step way.", viaPublic: "Connected through the public meeting point.",
    tookReply: "The reply went to your waiting game. Go back to that page.",
    noTaker: "No game in this browser is waiting for this reply. Copy it and paste it into the page that made the invite:",
    otherBuild: "Your page is another build than your friend's. Reload this page, then open the invite again. If this shows again, ask your friend for a fresh invite.",
    nameRule: "A name is 1 to 24 letters, digits or spaces, and not You.", sameName: "Your friend is called {name} too: choose another name.",
    noDecks: "This page has no playtest cards, so it cannot host a game between two people.",
    full: "This game already has its players.", rejoin: "Rejoining your game…"
  };
  var RX_NAME = /^[A-Za-z0-9 .'_-]{1,24}$/, PUBLIC_WAIT = 15000, KEEP = "ss86.seat", NAME = "ss86.name";
  var T = { role: "", table: false, link: null, meets: [], seat: 0, n: 1, mirror: null, record: null, health: "", turn: "", note: "",
            me: {}, them: {}, ground: "", ready: [false, false], wire: [], toGuest: [], started: false, inv: null, sending: false };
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

  // ---- the overlay ---------------------------------------------------------------------------------------------------------------
  function layer() { var el = $("s86"); if (!el) { el = document.createElement("div"); el.id = "s86"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.hidden = true; document.body.appendChild(el); el.addEventListener("click", onClick); } return el; }
  function show(h, label, focus) { var el = layer(); el.innerHTML = '<div class="s86scroll"><div class="s86in">' + h + "</div></div>"; el.setAttribute("aria-label", label || W.friend); el.hidden = false;
    try { (el.querySelector(focus || "button") || el).focus({ preventScroll: true }); } catch (e) { } }
  function hide() { var el = $("s86"); if (el) { el.hidden = true; el.innerHTML = ""; } }
  function head(title, back) { return '<div class="s86h"><button class="ghost s86back" data-s86="' + (back || "friend") + '">' + esc(W.back) + '</button><h2 class="s86t">' + esc(title) + "</h2></div>"; }
  function picks(name, list, on, extra) { return '<div class="s86pick" role="group" data-pick="' + name + '">' + (extra ? '<button class="ghost" data-v="" aria-pressed="' + (!on) + '">' + esc(extra) + "</button>" : "") +
    list.map(function (x) { return '<button class="ghost" data-v="' + esc(x) + '" aria-pressed="' + (x === on) + '">' + esc(x) + "</button>"; }).join("") + "</div>"; }
  function say(id, t, bad) { var e = $(id); if (e) { e.textContent = t || ""; e.classList.toggle("bad", !!bad); } }

  // ---- the way in: PLAY A FRIEND on the Play screen ------------------------------------------------------------------------------
  function addEntry() {
    // the PLAY screen of the operations (page/30_ops.js: CAMPAIGN or SKIRMISH) gets a third choice, in its own look
    var list = document.querySelector("#s7ops .s7play ul.s7ms");
    if (list && !$("s86Choice") && hasTrial()) { var li = document.createElement("li");
      li.innerHTML = '<button class="s7m s7c" id="s86Choice" aria-labelledby="s86c_t" aria-describedby="s86c_l"><span class="s7mb"><b id="s86c_t">' + esc(W.friend) + '</b><span id="s86c_l">' + esc(W.friendLine) + '</span></span><i class="s7go" aria-hidden="true">→</i></button>';
      li.firstChild.addEventListener("click", function (e) { e.stopPropagation(); friend(); }); list.appendChild(li); }
    if (window.S7OPS) return;   // a page without the operations: the section on its own Play screen
    var body = $("suBody"); if (!body || $("s86Friend") || !body.querySelector("#pgo") || !body.querySelector("[data-you]") || !hasTrial()) return;
    var sec = document.createElement("section"); sec.className = "step s86entry"; sec.id = "s86Friend";
    sec.innerHTML = '<h2>' + esc(W.friend) + '</h2><p class="hint">' + esc(W.friendLine) + '</p><div class="s86two"><button class="big" data-s86="host">' + esc(W.host) + '</button><button class="big" data-s86="join">' + esc(W.join) + "</button></div>";
    sec.addEventListener("click", onClick); body.insertBefore(sec, body.firstChild);
  }

  function friend() { show('<div class="s86h"><button class="ghost s86back" data-s86="play">' + esc(W.back) + '</button><h2 class="s86t">' + esc(W.friend) + '</h2></div><p class="s86line">' + esc(W.friendLine) + "</p>" +
    '<div class="s86two"><button class="big" data-s86="host">' + esc(W.host) + '</button><button class="big" data-s86="join">' + esc(W.join) + "</button></div>", W.friend, '[data-s86="host"]'); }

  // ---- the host -------------------------------------------------------------------------------------------------------------------
  function hostForm(msg) {
    if (!hasTrial()) return show(head(W.host) + "<p>" + esc(W.noDecks) + "</p>");
    var cs = concepts(); T.me = { name: T.me.name || keep(NAME) || "", deck: T.me.deck || cs[0] }; T.ground = T.ground || "";
    show(head(W.host) + '<p class="s86line">' + esc(W.hostLine) + '</p><label class="s86l" for="s86name">' + esc(W.yourName) + '</label><input id="s86name" maxlength="24" autocomplete="nickname" value="' + esc(T.me.name) + '">' +
      '<p class="s86l">' + esc(W.yourDeck) + "</p>" + picks("deck", cs, T.me.deck) + '<p class="s86l">' + esc(W.ground) + "</p>" + picks("ground", grounds(), T.ground, W.random) +
      '<p class="s86msg" id="s86msg" role="status"></p><div class="s86go"><button class="big" data-s86="make">' + esc(W.make) + "</button></div>", W.host, "#s86name");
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
  function hostInvite() {
    show('<div class="s86h"><button class="ghost s86back" data-s86="hostback">' + esc(W.back) + '</button><h2 class="s86t">' + esc(W.inviteHead) + "</h2></div>" +
      '<div class="s86inv"><canvas id="s86qr" class="s86qr" role="img" aria-label="QR code of the invite link"></canvas><div class="s86invr">' +
      '<div class="s86two"><button class="big" data-s86="copy" data-of="s86link">' + esc(W.copy) + "</button>" + (navigator.share ? '<button class="big" data-s86="share" data-of="s86link">' + esc(W.share) + "</button>" : "") + "</div>" +
      '<p class="s86link" id="s86link">' + esc(T.invite) + '</p><p class="s86msg" id="s86msg" role="status">' + esc(W.waitFriend) + "</p></div></div>" +
      (T.publicOn ? '<p class="s86line">' + esc(W.publicLine) + '</p><p><button class="ghost" data-s86="swaponly">' + esc(W.swapOnly) + "</button></p>" : "") +
      (T.swap ? '<p class="s86line">' + esc(W.swapOnlyLine) + '</p><h3 class="s86l">' + esc(W.replyHead) + '</h3><textarea id="s86reply" rows="2" placeholder="' + esc(W.replyPaste) + '"></textarea>' +
        '<div class="s86two"><button data-s86="usereply">' + esc(W.useReply) + '</button><button class="ghost" data-s86="scan">' + esc(W.scan) + '</button></div><video id="s86cam" hidden playsinline muted></video><p class="s86msg" id="s86rmsg" role="status"></p>' : ""), W.inviteHead, '[data-s86="copy"]');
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
    setTimeout(function () { if (TOOK.done) return; say("s86msg", W.noTaker); var el = $("s86msg"); if (el) el.insertAdjacentHTML("afterend", '<p class="s86link" id="s86link">' + esc(location.href) + '</p><div class="s86two"><button class="big" data-s86="copy" data-of="s86link">' + esc(W.copy) + "</button></div>"); }, 1800);
  }

  // ---- the guest ------------------------------------------------------------------------------------------------------------------
  function joinPaste(msg) { show(head(W.join) + '<p class="s86line">' + esc(W.joinLine) + '</p><textarea id="s86paste" rows="3" placeholder="' + esc(W.pasteInvite) + '"></textarea><p class="s86msg" id="s86msg" role="status"></p><div class="s86go"><button class="big" data-s86="openinv">' + esc(W.openInvite) + "</button></div>", W.join, "#s86paste");
    if (msg) say("s86msg", msg, true); }
  function joinForm(inv, msg) {
    T.inv = inv; T.role = "guest"; var cs = concepts();
    if (inv.bad) return show(head(W.join) + '<p class="s86msg bad">' + esc(inv.bad) + "</p>", W.join);
    if (SS86Link.tag(build()) !== inv.build) return show(head(W.join) + '<p class="s86msg bad">' + esc(W.otherBuild) + "</p>", W.join);
    var kept = skeep(KEEP); if (kept && kept.pw && kept.pw === inv.pw) return rejoin(kept);
    T.them = { name: inv.name, deck: inv.deck }; T.me = { name: T.me.name || keep(NAME) || "", deck: T.me.deck || cs[0] };
    show(head(W.join) + '<h3 class="s86l">' + esc(W.hostSetup) + '</h3><p class="s86set"><b>' + esc(inv.name) + "</b> · " + esc(inv.deck) + " · " + esc(inv.ground || W.random) + "</p>" +
      '<label class="s86l" for="s86name">' + esc(W.yourName) + '</label><input id="s86name" maxlength="24" autocomplete="nickname" value="' + esc(T.me.name) + '">' +
      '<p class="s86l">' + esc(W.yourDeck) + "</p>" + picks("deck", cs, T.me.deck) + '<p class="s86msg" id="s86msg" role="status"></p><div class="s86go"><button class="big" data-s86="dojoin">' + esc(W.joinBtn) + "</button></div>", W.join, "#s86name");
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
    el.innerHTML = (late ? '<p class="s86line">' + esc(W.replyWhy) + "</p>" : "") + '<p class="s86msg">' + esc(fill(late ? W.replyNow : W.replyOnly, { host: T.inv.name })) + '</p><div class="s86inv"><canvas id="s86qr" class="s86qr" role="img" aria-label="QR code of the reply link"></canvas><div class="s86invr"><div class="s86two"><button class="big" data-s86="copy" data-of="s86link">' + esc(W.copy) + "</button>" +
      (navigator.share ? '<button class="big" data-s86="share" data-of="s86link">' + esc(W.share) + "</button>" : "") + '</div><p class="s86link" id="s86link">' + esc(r) + "</p></div></div>";
    drawQR($("s86qr"), r);
  }
  function rejoin(kept) { T.rejoin = kept; T.me = { name: kept.name }; T.them = { name: kept.host }; connectGuest(true); }

  // ---- the link: one per game, whichever way connected first ----------------------------------------------------------------------
  function closeMeets(but) { T.meets = T.meets.filter(function (m) { if (but && m.channel === but) return true; try { m.close(); } catch (e) { } return false; }); }
  function attach(ch) {
    if (T.link && T.link.state !== "closed") { if (T.role === "host") { var spare = new SS86Link.Link(ch, { noBeat: true }); spare.send(JSON.stringify({ t: "refused", reason: W.full })); setTimeout(function () { spare.close(""); }, 1500); } else try { ch.close(); } catch (e) { } return; }
    T.way = ch.way; T.link = new SS86Link.Link(ch, { onmessage: T.role === "host" ? hostHears : guestHears, onstate: onState });
    if (T.role === "guest") { setTimeout(function () { closeMeets(ch); }, 0);
      say("s86msg", ch.way === "public" ? W.viaPublic : W.viaSwap);
      if (T.rejoin) sendRaw({ t: "hello", rejoin: true, build: T.build, name: T.me.name });
      else sendRaw({ t: "hello", build: T.build, name: T.me.name, deck: T.me.deck }); }
    else say("s86msg", ch.way === "public" ? W.viaPublic : W.viaSwap);
  }
  function sendRaw(o) { var t = JSON.stringify(o); if (T.role === "host") { T.toGuest.push(t.length); if (window.S86_PROBE) try { window.S86_PROBE(t); } catch (e) { } } return T.link && T.link.send(t); }
  function onState(s, why) { T.health = s; bar(); if (s === "closed") lostLink(why); }

  // ---- the lobby: the whole set-up and READY (N2) ---------------------------------------------------------------------------------
  function lobby() {
    var host = T.role === "host", me = T.me, th = T.them, g = T.ground || W.random, rd = T.ready, mine = rd[host ? 0 : 1], theirs = rd[host ? 1 : 0];
    show('<div class="s86h"><button class="ghost s86back" data-s86="leave">' + esc(W.leave) + '</button><h2 class="s86t">' + esc(W.setup) + "</h2></div>" +
      '<dl class="s86dl"><dt>' + esc(W.you) + "</dt><dd><b>" + esc(me.name) + "</b> · " + esc(me.deck) + "</dd><dt>" + esc(W.them) + "</dt><dd><b>" + esc(th.name) + "</b> · " + esc(th.deck) + "</dd>" +
      "<dt>" + esc(W.ground) + "</dt><dd>" + esc(g) + "</dd><dt>" + esc(W.first) + "</dt><dd>" + esc(W.firstLine) + "</dd></dl><p class=\"s86line\">" + esc(W.rules) + "</p>" +
      '<p class="s86msg" id="s86msg" role="status">' + (mine && !theirs ? esc(fill(W.readyWait, { name: th.name })) : "") + "</p>" +
      '<div class="s86go"><button class="big" data-s86="ready"' + (mine ? " disabled" : "") + ">" + esc(W.ready) + "</button></div>", W.setup, '[data-s86="ready"]');
    bar();
  }
  function pressReady() { var host = T.role === "host"; T.ready[host ? 0 : 1] = true; sendRaw({ t: "ready" }); if (host) maybeStart(); if (!T.started) lobby(); }   // once started, the table (the set-up drawn again here covered the host's table: E1)
  function maybeStart() {
    if (!(T.ready[0] && T.ready[1]) || T.started) return; T.started = true;
    var out = py("/two/start", { decks: [T.me.deck, T.them.deck], names: [T.me.name, T.them.name], terrain: T.ground || undefined });
    if (!out.ok) { T.started = false; return say("s86msg", out.error || "?", true); }
    T.guestSeat = null; sendRaw({ t: "go" }); toTable();
  }
  function toTable() { T.table = true; hide();
    // the PLAY screen (page/30_ops.js) it was started from closes, as a Skirmish's start closes it (it lay over the host's table)
    var po = $("s7ops"); if (po && !po.hidden) { po.hidden = true; po.innerHTML = ""; } document.body.classList.add("s86on"); var S = window.SS; if (S && S.G) { S.G.overShown = false; } if (S && S.resume) S.resume(); bar(); }

  // ---- the host hears the guest ---------------------------------------------------------------------------------------------------
  function hostHears(text) {
    var m; try { m = JSON.parse(text); } catch (e) { m = {}; }
    if (m.t === "hello") {
      if (m.build !== T.build) return turnAway("This game was made on another build of the page (the host's is " + T.build + "; yours is " + m.build + "). Open the invite on the same page as the host.");
      if (T.started) { if (m.rejoin) return sendRaw({ t: "go" }); return turnAway(W.full); }
      if (!nameOk(String(m.name || "")) || String(m.name).toLowerCase() === T.me.name.toLowerCase()) return turnAway(fill(W.sameName, { name: T.me.name }));
      if (concepts().indexOf(m.deck) < 0) return turnAway("Choose your deck from the list.");
      T.them = { name: m.name, deck: m.deck }; T.ready = [false, false];
      sendRaw({ t: "lobby", host: { name: T.me.name, deck: T.me.deck }, ground: T.ground }); closeMeets(T.link.ch); return lobby();
    }
    if (m.t === "ready") { T.ready[1] = true; maybeStart(); if (!T.started) lobby(); return; }
    if (m.t === "bye") return otherLeft();
    if (!T.started) return;
    var out = py("/two/message", { from_seat: T.guestSeat == null ? null : T.guestSeat, text: text }), r = out.reply || {};
    if (r.t === "welcome") T.guestSeat = r.seat;
    sendRaw(r);
    if (r.t === "reply" && r.call === "choose" && r.body && r.body.ok) repoll();
  }
  function turnAway(reason) {   // a page the host will not play: told why, then its link is let go, so the right guest can still come
    sendRaw({ t: "refused", reason: reason }); var l = T.link; T.link = null; setTimeout(function () { l.close(""); }, 1500); }
  function hostMoved() { if (!T.link || T.link.state === "closed" || T.guestSeat == null) return; var st = py("/two/state", { seat: 0, since: 1e9 }); sendRaw({ t: "moved", last: st.last, waiting: !!(st.pending || st.waiting), over: !!st.over }); }
  function repoll() { var S = window.SS; if (S && S.poll && T.table) S.poll(); bar(); }

  // ---- the guest hears the host ---------------------------------------------------------------------------------------------------
  function call(o) { o.t = "call"; o.n = ++T.n; o.seat = T.seat; return sendRaw(o); }
  function guestHears(text) {
    T.wire.push(text); var m; try { m = JSON.parse(text); } catch (e) { return; }
    if (m.t === "refused" && !T.table && m.n == null) { closeMeets(); return show(head(W.join) + '<p class="s86msg bad">' + esc(m.reason) + "</p>", W.join); }
    if (m.t === "lobby") { T.them = m.host; T.ground = m.ground; T.ready = [false, false]; return lobby(); }
    if (m.t === "ready") { T.ready[0] = true; return lobby(); }
    if (m.t === "bye") return otherLeft();
    if (m.t === "go") { T.n = 1; return sendRaw(T.rejoin ? { t: "rejoin", n: 1, seat: T.rejoin.seat, key: T.rejoin.key, build: T.build } : { t: "join", n: 1, build: T.build }); }
    if (m.t === "welcome") { T.seat = m.seat; T.n = 1; T.setup = m.setup; T.mirror = Object.assign({}, m.state, { frames: [] }); T.mirror.last = m.state.last;
      skeep(KEEP, { pw: T.inv.pw || T.inv.offer.slice(0, 16), seat: m.seat, key: m.key, name: T.me.name, host: (m.setup.seats[0] || {}).name }); T.rejoin = null; T.started = true; return toTable(); }
    if (m.t === "refused") { T.note = m.reason; T.sending = false; bar(); return call({ call: "state", since: T.mirror ? T.mirror.last : 0 }); }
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

  // ---- the engine's route: the table asks /play/...; a game between two people answers from the master (host) or the link (guest) --
  function adapt(st, seat) {
    if (!st || !st.info) return st; var o = Object.assign({}, st), i = Object.assign({}, st.info), g = G();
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
      if (path === "/play/state") { var st = py("/two/state", { seat: 0, since: body.since || 0 }); setTimeout(bar, 0); return JSON.stringify({ game: adapt(st, 0) }); }
      if (path === "/play/choose") { var r = py("/two/choose", { seat: 0, i: body.i, n: body.n }); if (r.ok) setTimeout(hostMoved, 0); return JSON.stringify(r); }
      if (path === "/play/record") return JSON.stringify(py("/two/record", { seat: 0 }));
    } else {
      if (path === "/play/state") { var mm = T.mirror || {}, fs = mm.frames || [], since = +body.since || 0, top = fs.length ? fs[fs.length - 1].n : 0;
        var out = Object.assign({}, mm, { frames: fs.filter(function (f) { return f.n > since; }).slice(0, 300), last: Math.max(since, Math.min(mm.last || 0, top)) });   // the table waits only for events this page holds (a join is not sent the past)
        if (T.sending && out.pending) out.pending = null; setTimeout(bar, 0); return JSON.stringify({ game: mm.info ? adapt(out, T.seat) : null }); }
      if (path === "/play/choose") { var q = T.mirror && T.mirror.pending;
        if (!T.link || !T.link.active()) { T.note = W.notSent; setTimeout(bar, 0); return JSON.stringify({ ok: true }); }   // never sent on a lost link; the question stays
        if (q) { T.sending = true; T.note = ""; call({ call: "choose", i: body.i, q: q.n }); T.mirror = Object.assign({}, T.mirror, { pending: null }); }
        setTimeout(bar, 0); return JSON.stringify({ ok: true }); }
      if (path === "/play/record") return JSON.stringify(T.record || { mode: "Game against a person", two_people: true, note: "The game record is given when the game is over." });
    }
    if (path === "/play/undo") return JSON.stringify({ ok: false });
    if (path === "/play/replay") return JSON.stringify({ error: "A game between two people is not kept as a replay in this version." });
    return handle(p, b);
  }

  // ---- what the link's state says (N6): its health, and apart from it, whose decision it is ------------------------------------
  function bar() {
    var el = $("s86bar"); if (!T.table && !T.link) { if (el) el.hidden = true; return; }
    if (!el) { el = document.createElement("div"); el.id = "s86bar"; el.setAttribute("role", "status"); document.body.appendChild(el); el.addEventListener("click", onClick); }
    var h = T.health === "active" ? W.linkActive : T.health === "closed" ? W.linkLost : W.linkQuiet, g = G();
    var over = g && g.over, mine = T.table && g && g.latestPend && !over, theirs = T.table && !over && !mine && T.waiting;
    var who = mine ? W.yourTurn : theirs ? W.waiting : T.sending ? W.sending : "";
    el.className = "s86bar " + (T.health || "quiet"); el.hidden = false;
    el.innerHTML = '<span class="s86hl"><i aria-hidden="true"></i>' + esc(h) + "</span>" + (who ? '<span class="s86who">' + esc(who) + "</span>" : "") +
      (T.note ? '<span class="s86note">' + esc(T.note) + "</span>" : "") + (T.role === "host" && T.health === "closed" && T.table && !over ? '<button class="ghost" data-s86="fresh">' + esc(W.fresh) + "</button>" : "");
  }
  function waitBox() {   // the table's panel while the other player chooses (patches_86_two.py puts it where the caption would be)
    var g = G(); if (!T.table || !g || g.pend || g.over || g.playing) return "";
    if (T.sending) return '<p class="h s86wait">' + esc(W.sending) + "</p>";
    if (!T.waiting) return "";
    return '<p class="s86wait"><b>' + esc(W.waiting) + "</b></p><p class=\"h\">" + esc(T.waiting.line || "") + "</p>";
  }
  function lostLink(why) {
    if (!T.table) { if (T.role === "guest" && T.link) { T.link = null; say("s86msg", why || W.linkLost, true); } return; }
    T.note = fill(W.lost, { name: T.them.name || (T.setup && T.setup.seats && T.setup.seats[0].name) || "" }); bar();
  }
  function fresh() {   // the host's fresh invite after a drop: the same room password, a new direct half
    T.link = null; closeMeets(); var w = SS86Meet.ways();
    var made = w.swap ? SS86Meet.swapHost(attach).then(function (s) { T.swap = s; T.meets.push(s); return s.code; }) : Promise.resolve("");
    made.then(function (offer) { if (T.pw && T.publicOn) T.meets.push(SS86Meet.publicMeet(T.pw, attach, function () { }));
      T.invite = SS86Link.invite({ base: location.href, build: T.build, pw: T.pw, pub: T.publicOn, offer: offer, name: T.me.name, deck: T.me.deck, ground: T.ground });
      hostInvite(); say("s86msg", fill(W.freshLine, { name: T.them.name })); var bk = document.querySelector('#s86 [data-s86="hostback"]'); if (bk) bk.dataset.s86 = "close"; });
  }
  function otherLeft() { T.note = fill(W.otherLeft, { name: T.them.name || "" }); if (T.link) T.link.close("", false); bar(); }
  function leave(quiet) { if (T.link && T.link.state !== "closed") { try { sendRaw({ t: "bye" }); } catch (e) { } var l = T.link; setTimeout(function () { l.close(""); }, 300); }
    closeMeets(); T.table = false; T.link = null; T.started = false; T.role = ""; T.mirror = null; T.record = null; T.ready = [false, false]; T.note = ""; T.health = "";
    document.body.classList.remove("s86on"); var el = $("s86bar"); if (el) el.hidden = true; if (!quiet) { hide(); } }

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
      Array.prototype.forEach.call(pk.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", String(x === b)); }); return; }
    var a = b.dataset.s86; if (!a) return; e.stopPropagation();
    if (a === "host") return hostForm(); if (a === "join") return joinPaste();
    if (a === "play") { stopScan(); return hide(); }
    if (a === "friend") { stopScan(); closeMeets(); return friend(); }
    if (a === "hostback") { stopScan(); closeMeets(); T.link = null; T.role = ""; return hostForm(); }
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
  }
  function selectText(id) { var el = $(id); if (!el) return; try { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { } }

  // ---- start: watch for the Play screen; open an invite or a reply the page was opened with ------------------------------------
  // A friend's first visit (E4): the Welcome is not left under JOIN A GAME. It is taken off this screen without being marked as seen,
  // so the friend meets it on their first visit to the Main Menu, where it belongs (it tells a new player where to start).
  function setAside() { ["wNote", "welcome"].forEach(function (id) { var e = $(id); if (e && e.parentNode) e.parentNode.removeChild(e); }); }
  function boot() {
    new MutationObserver(addEntry).observe(document.body, { childList: true, subtree: true });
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
      invite: T.invite || "", reply: T.replyCode ? SS86Link.reply(location.href, T.replyCode) : "", note: T.note, turn: T.turn, waiting: T.waiting, record: T.record }; },
    wire: function () { return T.wire.slice(); }, link: function () { return T.link; },
    boards: function () { if (T.role !== "host" || !T.started) return null; return [0, 1].map(function (s) { var st = py("/two/state", { seat: s, since: 1e9 }); return st.view && st.view.board; }); } };   // the host's page holds the whole game (C1); for a proof's reading
})();
