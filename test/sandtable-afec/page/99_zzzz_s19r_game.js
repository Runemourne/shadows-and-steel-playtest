/* Sprint 19, package E5 (tools-simulation, number 99_zzzz_s19r): the 4.5R game on the new table.
   docs/plans/four_point_zero/briefs/Brief_E5_Join_The_New_Engine_To_The_New_Table_v0.1.md.

   The switch: ?rules=45r in the address (with the sideways table and the new look, which it adds when they are missing). Without it this
   file does nothing at all. S45.on() is true only while the game on the table is a 4.5R game; every door the patches cut into the page asks it.
   What is here: the loading of the 4.5R engine, the question and its answers, the reader of a card, the confirm sheet, drags, the ways to win.
   The set-up and the end are in 99_zzzz_s19r_setup.js. Words this file shows are listed in the hand-back for a reader. */
(function () {
  "use strict";
  var WANTED = /[?&]rules=45r(?:&|$)/.test(location.search || "");
  if (WANTED && !(/[?&]sideways=1/.test(location.search) && /[?&]newlook=1/.test(location.search))) {
    var more = (/[?&]sideways=/.test(location.search) ? "" : "&sideways=1") + (/[?&]newlook=/.test(location.search) ? "" : "&newlook=1");
    if (more) location.replace(location.pathname + location.search + more + location.hash);
  }
  var S = window.S45 = { wanted: WANTED, data: null };
  var $ = function (id) { return document.getElementById(id); }, DE = document.documentElement;
  function IN() { return window.S45_IN; }
  function G() { return IN().G; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
  S.esc = esc;
  S.on = function () { var g = window.S45_IN && G(); return !!(g && g.info && g.info.rules === "45r"); };

  // ---------------------------------------------------------------- the 4.5R engine and its cards, fetched once
  var loading = null;
  S.load = function () {
    loading = loading || fetch("page/99_zzzz_s19r_files.txt").then(function (r) { return r.json(); })
      .then(function (files) { return IN().api("/play/45r_load", files); })
      .then(function () { return IN().api("/play/45r_set_up"); })
      .then(function (data) {
        S.data = data; S.byId = {};
        Object.keys(data.faces).forEach(function (name) { S.byId[data.faces[name].id] = data.faces[name]; });
        if (window.Face45 && !$("s45Defs")) { var d = document.createElement("div"); d.id = "s45Defs"; d.innerHTML = Face45.defs(); document.body.appendChild(d); }
        return data;
      });
    return loading;
  };
  /* the page keeps the faces of each build in G.builds; the 4.5R build is added to them when a 4.5R game starts */
  S.addBuild = function () {
    var g = G(); g.builds = (g.builds || []).filter(function (b) { return b.key !== "45r"; });
    g.builds.push({ key: "45r", faces: S.data.faces, meta: {}, glossary: g.gloss, decklists: {} });
  };

  // ---------------------------------------------------------------- short words
  /* a title with a bar ("ACR | Armored Cavalry Regiment") in a sentence, a question or on a plate: its acronym (the project lead, drafts entry FN). The session sends that short form with
     each face and writes it in its own sentences (page_45r.py, short_titles); the reader and the lists have the title whole */
  S.short = function (words) {
    var F = (S.data || {}).faces || {}, w = String(words == null ? "" : words); if (w.indexOf(" | ") < 0) return w;
    Object.keys(F).forEach(function (n) { if (F[n].short && F[n].short !== n) w = w.split(n).join(F[n].short).split(n.toUpperCase()).join(F[n].short.toUpperCase()); }); return w;
  };
  /* a long printed name on a small tile: the short form printed in its brackets, else without its size word; the reader has it whole */
  S.shortName = function (name, u) {
    var n = S.short(name), m = /\(([^)]+)\)/.exec(n), most = innerHeight >= 520 ? 22 : u && (u.ex || u.hidden || u.attached) ? 16 : 25, w; if (n.length <= Math.min(most, 24)) return n; if (m && m[1].length <= 12 && !/^T-/.test(m[1])) return m[1];
    w = n.replace(/\s*\([^)]*\)/, "").replace(/^(U\.S\.|Donovian|Arianan|Australian|Allied) /, "").replace(/ (Battalion|Brigade|Squadron|Regiment|Company|Detachment|Battery|Division|Element|Force)$/, "").split(" ");
    while (w.length > 1 && w.join(" ").length > most) w.pop(); return w.join(" ").replace(/ (&|of|and|the)$/, "");
  };
  S.baseKind = function (b) { return b.dev ? "DEGRADED" : b.temporary ? "Temporary" : "Permanent"; };
  /* a card with another tucked beneath it: ATTACHED on its plate, or +1 after its state */
  S.states = function (u, st) { if (u.attached) { if (st.length) st[st.length - 1] += " +1"; else st.push("ATTACHED"); } };
  /* a Base's plate: its acronym, or a short name of two words at most, then its Lift on the same line; a Temporary Base says so */
  var PHONE = { Cluster: "Cluster", Railhead: "Railhead", Node: "Node", Hub: "Cell Hub", Depot: "Depot" };
  S.basePlate = function (b) {
    var n = S.short(b.name), s = n !== String(b.name) ? n : n.replace(/^(Dispersed|Mobile|Forward|Littoral|Hidden) /, "").replace(/^(\S+(?: &)? \S+).*$/, "$1");
    if (innerHeight < 520) { var one = PHONE[n.split(" ").pop()]; if (b.temporary && one) s = one; }   /* one word of its title on a phone, whole at 14 px; TEMP or DEGRADED has a line of its own with the Lift */
    return esc(s) + ' <small class="s45lift' + (innerHeight < 520 && (b.temporary || b.dev) ? " two" : "") + '">' + (innerHeight >= 520 ? "" : b.temporary ? "TEMP \u00b7 " : b.dev ? "DEGRADED \u00b7 " : "") + "LIFT " + esc(b.lift) + (b.attached && innerHeight >= 520 ? " \u00b7 ATTACHED" : "") + "</small>";   // on a phone the plate's gold edge says it (99_zzzz_s20v_j.css): never a number beside the Lift
  };
  S.baseTip = function (b, side) {
    var row = function (k, v) { return "<dt>" + k + "</dt><dd>" + esc(v) + "</dd>"; };
    return "<b>" + esc(b.name) + "</b><em>" + esc((side === "own" ? "Your " : "Enemy ") + b.kind) + "</em><dl>" + row("Durability", Math.max(0, b.dur - b.dmg) + " of " + b.dur) +
      row("Concealment", b.conc) + row("Supply", b.sup + " of " + b.stock) + row("Restock", "+" + b.restock) + row("Lift", b.lift) + "</dl><p>Press to read the whole card.</p>";
  };
  var KIND = { action: "CHOOSE AN ACTION", deploy: "SPEND YOUR LIFT", arrange: "ARRANGE YOUR ROWS", maneuver: "MOVE FORCE MARKER", pay: "CHOOSE THE BASES", ready: "READY OR REPAIR", reaction: "DO YOU RESPOND?",
    effect_choice: "CHOOSE ONE", target: "CHOOSE A CARD", discard: "DISCARD" };
  /* a question of one kind that is about something else than most of its kind; last, shorter words for a phone's plate */
  var ASKED = [["action", /attack at once/, "ATTACK AT ONCE?"], ["deploy", /^Turn up or discard/, "TURN UP A HIDDEN CARD?", "TURN UP A CARD?"], ["reaction", /GUARD with which card/, "USE GUARD?"], ["ready", /: ready it or discard it\?$/, "READY IT OR DISCARD IT?", "READY OR DISCARD?"]];
  /* the questions the engine asks at one place only are known by a mark sent with them (page_45r.py, about), never by their words */
  var ABOUT = { support: ["WHO SUPPORTS IT?"], pursuit: ["PURSUE?"], toss: ["WHO GOES FIRST?"], name_target: ["NAME THE TARGET"], too_many: ["FRONTLINE OVER ITS LIMIT", "OVER THE LIMIT"], make_room: ["MAKE ROOM"], change_places: ["WHICH CHANGES PLACES?", "CHANGE PLACES"] };
  S.kindWord = function (p) { var w = ABOUT[p.about]; if (w) return innerHeight < 520 && w[1] || w[0]; var a = ASKED.filter(function (a) { return a[0] === p.kind && a[1].test(p.prompt); })[0]; return a ? innerHeight < 520 && a[3] || a[2] : KIND[p.kind]; };
  /* a question as he reads it, where the rules' own line asks it in a word of theirs */
  S.asked = function (p, alone) { var m = /^Spend 1 Lift \((\d+) left\)\?$/.exec(p.prompt); return m ? "Deploy, hide, attach, upgrade or withdraw a card: 1 Lift each, " + m[1] + " left" : p.prompt.replace(/: which\?$/, ": choose one.") + (alone ? "" : S.answers(p)); };
  /* M0-99: a question of a Response in use says what it answers, and each card that is aimed at with its slot (page_45r.py, what_it_answers). On a phone
     the names are the words on the pieces, so that the line is one row */
  S.answers = function (p) {
    var a = p.answers, name = function (n) { return innerHeight < 520 && n !== "a Hidden card" ? S45T.tileWord(n) : n; }; if (!a || !a.by) return "";
    var at = a.targets.map(function (t) { var w = window.S20P && S20P.on() && S20P.where(t.uid); return name(t.name) + (w ? " (" + w + ")" : ""); }).join(" and ");
    return at ? " " + name(a.name) + (a.use === "attack" ? " attacks " : " is aimed at ") + at + "." : " Your Response answers " + a.name + ".";
  };
  function spendsLift(p) { return p.kind === "deploy" && /^Spend \d* ?Lift/.test(p.prompt); }

  // ---------------------------------------------------------------- one sheet over the table: a question, a card, a confirm or the set-up
  var sheet = null, shown = null;   // shown: { kind, n } of what stands open
  function box() {
    if (sheet) return sheet;
    sheet = document.createElement("div"); sheet.id = "s45"; sheet.hidden = true; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true");
    sheet.innerHTML = '<div class="sc" data-s="shut"></div><section class="pn"><header><h2 tabindex="-1"></h2><button type="button" class="x" data-s="shut" aria-label="Close">\u2715</button></header><div class="bd"></div><footer></footer></section>';
    document.body.appendChild(sheet); sheet.addEventListener("click", pressed);
    ["pointerdown", "pointerup", "touchstart", "touchend", "wheel"].forEach(function (t) { sheet.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    return sheet;
  }
  /* open the sheet. acts: what each data-s="key|value" button does. shut: what the close button does, or null when it cannot be closed */
  S.show = function (o) {
    var b = box(), was = shown; shown = o; b.className = "k-" + o.kind; b.querySelector("h2").textContent = o.title; b.querySelector(".x").hidden = o.shut === null;
    b.querySelector(".x").textContent = o.back ? "\u2039 BACK" : "\u2715"; b.querySelector(".x").classList.toggle("back", !!o.back);
    b.querySelector(".bd").innerHTML = o.html; b.querySelector("footer").innerHTML = o.foot || ""; b.querySelector("footer").hidden = !o.foot;
    b.setAttribute("aria-label", o.title); b.hidden = false; if (!(was && was.kind === o.kind && o.keep)) b.querySelector(".bd").scrollTop = 0; DE.classList.add("s45open"); cue();
    if (!(was && o.keep)) try { b.querySelector("h2").focus({ preventScroll: true }); } catch (e) { }
  };
  S.hide = function () { if (!sheet || sheet.hidden) return; sheet.hidden = true; shown = null; DE.classList.remove("s45open"); };
  S.shown = function () { return shown && shown.kind; };
  function cue() { var b = sheet.querySelector(".bd"); b.onscroll = cue; sheet.classList.toggle("more", b.scrollHeight - b.clientHeight - b.scrollTop > 8); }
  function shut() { var o = shown; if (!o || o.shut === null) return; S.hide(); if (o.shut) o.shut(); }
  function pressed(e) {
    var b = e.target.closest("[data-s]"); if (!b || b.disabled) return; e.stopPropagation(); var a = b.dataset.s.split("|"), o = shown;
    if (a[0] === "shut") return shut();
    if (o && o.acts && o.acts[a[0]]) o.acts[a[0]](a.slice(1).join("|"), b);
  }
  addEventListener("keydown", function (e) { if (!sheet || sheet.hidden) return; if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); shut(); } if (e.key === "Tab") trap(e); }, true);
  function trap(e) {
    var f = Array.prototype.filter.call(sheet.querySelectorAll("button:not([disabled]):not([hidden])"), function (b) { return b.offsetWidth; }), first = f[0], last = f[f.length - 1]; if (!first) return;
    if (e.shiftKey && (document.activeElement === first || !sheet.contains(document.activeElement))) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // ---------------------------------------------------------------- the question on the table: the panel's few buttons
  /* no question opens a sheet by itself (M0-30q): each waits in the panel's line, with the cards that answer it lit; the list opens on a press of ALL CHOICES, CHOOSE or Hint */
  var asked = null;   // the question this file last showed
  function ending(p) { var last = -1; (p.meta || []).forEach(function (m, i) { if (!m.t && !m.mix && !m.sup && p.kind !== "effect_choice" && !/^Ready .* for \d+ Supply$/.test(p.options[i]) && !/^Discard it/.test(p.options[i])) last = i; }); return last; }

  /* a choice of two or three short answers that no card on the table gives: they stand at the foot themselves, as the Force Marker's do */
  function atFoot(p) { return p.kind === "maneuver" || p.about === "pursuit" || p.about === "toss" || p.kind === "effect_choice" && p.options.length < 4 && p.options.every(function (o) { return o.length < 27; }); }
  /* the Bases that answer the question are ringed, as the cards that answer it are lit */
  function ringBases(p) {
    var e = $("s45Lit"), v = G().view, M = p && /^(target|ready)$/.test(p.kind) ? IN().maps() : null, t = !M || !v ? "" : v.you.bases.concat(v.bot.bases).filter(function (b) { return M.src[b.uid]; }).map(function (b) { return 'html.s45g #s19qBases .qB[data-s19base="' + b.uid + '"]{outline:3px solid #ffd27a!important;outline-offset:2px}'; }).join("");
    if (!e) { if (!t) return; e = document.createElement("style"); e.id = "s45Lit"; document.head.appendChild(e); } if (e.textContent !== t) e.textContent = t;
  }

  /* the released page asks here to draw its panel; true: this file drew it */
  S.prompt = function () {
    if (window.S45V && S45V.passing && S45V.passing()) { S45V.hush(); return true; }   // the first of two moves that one drag asked for
    if (window.S20FAN && S20FAN.see()) return true;   // M0-71: the cards he picks among come to him; the small questions of one confirm are not drawn
    DE.classList.add("s45g"); var g = G(), p = g.pend, el = $("prompt"); ringBases(g.playing || g.busy || g.replay ? null : p); if (window.S45N && S45N.prompt(el)) return true;   /* M0-34p: the rings of what a card names; a game that cannot go on */
    if (g.err) return stoppedOn(el, g.err); if ($("s45Err")) $("s45Err").remove();
    if (g.busy || g.replay || !p || g.playing) { if (shown && /^(ask|confirm|pay)$/.test(shown.kind)) S.hide(); if (g.over && !g.playing && !g.queue.length) { over(el); return true; } return false; }
    if (asked !== p.n) { asked = p.n; S.hide(); }
    askUndo(p); var i = ending(p), h, hint = g.hint && g.hint.n === p.n;
    var own = window.S20FAN && S20FAN.foot(p, undoButton() + handButton()) || S45T.on() && S45T.foot(p, undoButton() + handButton());   // M0-51: marked discards, a marked guard, a lifted card
    if (own) h = own;
    else if (g.sel) h = '<p class="tgh" role="status">Choose the target for <b>' + esc(selName()) + "</b>: press a ringed card.</p>" + '<div class="btns"><button class="ghost" id="pCancel">Cancel</button><button data-s45="ask" class="ghost">TARGET LIST</button></div>';
    else if (atFoot(p)) h = '<p class="instr">' + esc(advanceAsked(p)) + "</p>" + '<div class="btns">' + undoButton() + handButton() + (p.kind === "effect_choice" && !p.about ? '<button data-s45="ask" class="ghost">READ THE CARD</button>' : "") + p.options.map(function (o, k) { return '<button data-i="' + k + '" class="' + (p.kind === "maneuver" ? "ghost s45move" : "") + (o.length > 32 ? " s45long" : "") + '">' + esc(o) + "</button>"; }).join("") + "</div>";
    else h = '<p class="instr">' + esc(S45T.on() && S45T.respondLine(p) || S.asked(p)) + '</p><div class="btns">' + undoButton() + handButton() + (p.rate && p.rate.length ? '<button class="ghost" id="pHint" aria-label="Hint"><span class="ic">?</span><span class="tx">Hint</span></button>' : "") +
      (rows(p).length ? S.listButton(rows(p).length, null, i < 0 ? "CHOOSE" : "") : "") + (i < 0 ? "" : '<button data-i="' + i + '" class="ghost' + (liftLeft(p) ? " s20lEnds" : "") + '">' + esc(endWord(p, i)) + (liftLeft(p) ? '<small class="s20lLeft">' + liftLeft(p) + " LIFT LEFT</small>" : "") + "</button>") + "</div>";
    h = sayWhy(p, h);
    if (window.S45F && S45F.asks(p) !== p.prompt) h = h.replace(esc(p.prompt), esc(S45F.asks(p)));   // M0-30s: the Terrain Card that asks for a discard
    IN().setPrompt(el, h, true); ground(); if (!(window.S45W && S45W.laying())) S45T.draw();   // a row laid while the lines are still told marks no card yet
    if (hint && S.hinted !== p.n) { S.hinted = p.n; S.ask(); }
    return true;
  };
  /* the words of this block: docs/plans/sprint20/words/redesign_mend_c_words.json */
  var MEND = { end: "END COMMAND", done: "DONE", broke: "The game stopped on an error. Please pass this text to Claude:",
    drawn: "Can\u2019t undo: a card was drawn.", hidden: "Can\u2019t undo: a Hidden card was turned up.", deck: "Can\u2019t undo: a deck was looked at.", hand: "Can\u2019t undo: a hand was shown.", other: "Can\u2019t undo: you saw something new." };
  /* the button that ends Command says what it ends while Lift is left; once the Lift is spent it is DONE */
  function liftLeft(p) { return spendsLift(p) && !(window.S45W && S45W.spent(p)) ? G().view.you.lift : 0; }   // M0-98: said on the button that would end Command
  function endWord(p, i) { return spendsLift(p) && /^Done$/i.test(p.options[i]) ? window.S45W && S45W.spent(p) ? MEND.done : MEND.end : p.options[i]; }
  /* Undo. Shut, it stands dull in its place and a press says why; with nothing to take back there is no button. The session's word on it comes with the
     question itself (G.told, kept by the door in patches_99_zzzz_s19r_table.py), so the row of buttons is laid once, with Undo in it */
  var LOCK = { n: null, why: "" }, TOLD = null, tell = 0;   // TOLD: the question at which he pressed the dull button
  function askUndo(p) {
    if (LOCK.n === p.n) return; LOCK = { n: p.n, why: "" }; unsay(); var t = G().told || {}, u = t.undo || {};
    if (!G().canUndo && !u.open) LOCK.why = MEND[u.lock] || (t.undo_new ? MEND.other : "");
  }
  if (window.SSHooks) SSHooks.on("start", function () { LOCK = { n: null, why: "" }; unsay(); if ($("s45Err")) $("s45Err").remove(); });
  function undoButton() {   /* b: the Supply he has laid on a Base is taken back first (99_zzzz_s21p_plates.js) */
    var b = window.S21P ? S21P.back() : "", w = G().canUndo || b ? "" : LOCK.why, a = b || "Undo" + (w ? ". " + w : ""); if (!G().canUndo && !w && !b) return ""; if (open57()) return S57.undo('aria-label="' + esc(a) + '"' + (w ? ' aria-disabled="true" data-s45="why"' : ""));
    return '<button class="ghost" id="pUndo" aria-label="' + esc(a) + '"' + (w ? ' aria-disabled="true" data-s45="why"' : "") + '><span class="ic">\u21b6</span><span class="tx"> Undo</span></button>';
  }
  /* the reason stands in the question's own line for a few seconds (on a wide screen, under it), then the question's words are there again */
  function unsay() { clearTimeout(tell); if (TOLD == null) return; TOLD = null; DE.classList.remove("s45why"); var e = $("s45Why"); if (e) e.remove(); var q = document.querySelector("#prompt .s45uw"); if (q) q.remove(); }
  function sayWhy(p, h) { return TOLD === p.n && SAYS && innerHeight >= 520 ? h.replace("</p>", '</p><p class="s45uw" role="status">' + esc(SAYS) + "</p>") : h; }
  function why() {
    say(LOCK.n === (G().pend || {}).n ? LOCK.why : "");
  }
  var SAYS = "";
  /* the same place says why an answer that would find nothing to do is not sent (99_zzzz_s20v_h.js, M0-89) */
  S.saysWhy = say;
  function say(words) {
    var p = G().pend; if (!p || !words) return; unsay(); TOLD = p.n; SAYS = words; tell = setTimeout(unsay, 5000); if (innerHeight >= 520) return S.prompt();
    var s = $("s19qSay"), e = document.createElement("div"); e.id = "s45Why"; e.setAttribute("role", "status"); e.style.cssText = "left:" + (s && s.style.left || "12px") + ";top:" + (s && s.style.top || "45px") + ";max-width:" + (s && s.style.maxWidth || "60vw"); e.textContent = SAYS; document.body.appendChild(e); DE.classList.add("s45why");
  }
  addEventListener("pointerdown", function (e) { if (TOLD != null && !(e.target.closest && e.target.closest("#pUndo"))) unsay(); }, true);
  /* a fault of the rules: its words stand whole at every size, the menu stays, and nothing is asked */
  function stoppedOn(el, err) {
    if (shown && /^(ask|confirm|pay)$/.test(shown.kind)) S.hide(); DE.classList.remove("s20wRest"); IN().setPrompt(el, '<p class="instr s45err">' + esc(MEND.broke) + "</p>", true);
    var e = $("s45Err"); if (!e) { e = document.createElement("div"); e.id = "s45Err"; e.setAttribute("role", "alert"); e.tabIndex = 0; document.body.appendChild(e); }
    var t = MEND.broke + "\n" + err; if (e.textContent !== t) e.textContent = t; return true;
  }
  /* a phone's line for the question: its words in a piece of their own, so that each row of a long one has its dark ground (the style) */
  function ground() {
    var e = $("s19qSay"); if (!e || e.s45 || !window.MutationObserver) return; e.s45 = true;
    var wrap = function () { var t = e.firstChild; if (!S.on() || !t || t.nodeType !== 3) return; var s = document.createElement("span"); e.replaceChild(s, t); s.appendChild(t); }; new MutationObserver(wrap).observe(e, { childList: true }); wrap();
  }
  /* M0-57: on the redesign's phone the hand lies open. There is no HAND; the list of all choices is a small square with its number, and so is Undo with a bent arrow */
  function open57() { return !!(window.S57 && S57.on()); }
  S.listButton = function (n, b, w) { return open57() ? S57.list(n) : b ? b('data-s45="ask"', "ALL CHOICES \u00b7 " + n, "ghost") : '<button data-s45="ask" class="ghost">' + (w || "ALL CHOICES") + " \u00b7 " + n + "</button>"; };
  /* a phone puts the answers in the hand's place when no card of the hand answers the question; this button raises the hand there */
  function handButton() {
    if (open57()) return ""; var held = (G().view && G().view.you.hand) || [], can = true; try { can = !window.S19C || S19C.info().playable.length > 0; } catch (e) { }
    return innerHeight >= 520 || can || !held.length ? "" : '<button data-s45="hand" class="ghost" aria-label="Raise your hand to read its ' + plural(held.length, "card") + '">HAND \u00b7 ' + held.length + "</button>";
  }
  function over(el) { IN().setPrompt(el, '<p class="instr" id="pNote">' + esc(S.howItEnded()) + '</p><div class="btns"><button class="ghost" data-s45="log">BATTLE LOG</button><button data-s45="end">RESULT</button></div>', true); }
  $("prompt").addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-s45]"); if (!b || !S.on()) return; e.stopImmediatePropagation(); var k = b.dataset.s45; if (k === "ask") S.ask(); else if (k === "why") why(); else if (k === "hand") $("s19cHand").click(); else if (k === "end") S.end(); else if (k === "log") IN().log(); else if (k === "new") S.setUp(); }, true);
  function selName() { var u = IN().unit(G().sel); if (u) return u.name; var c = handCard(G().sel); return c ? c.name : "this card"; }
  function handCard(id) { return ((G().view && G().view.you.hand) || []).filter(function (c) { return c.id === id; })[0]; }

  // ---------------------------------------------------------------- every answer in one list, always one press away
  /* one row for each answer, with its price and what it does: a press on it is the answer */
  function rows(p) {
    var out = [], sel = G().sel;
    p.options.forEach(function (words, i) {
      var m = p.meta[i] || {}, x = (p.x || [])[i] || {}; if (i === ending(p) || sel && !((m.src === sel || m.card === sel) && m.dst)) return;
      out.push(m.t === "attack" ? { i: i, m: m, x: x, group: "Attacks" } : { i: i, m: m, x: x, words: words, group: groupOf(p, m, words) });
    });
    return out;
  }
  function groupOf(p, m, words) {
    if (p.kind === "action") return m.t === "effect" ? "Effects from your hand" : "Actions of your cards";
    if (p.kind === "deploy") return m.t === "dep" || m.t === "hide" ? "Deploy from your hand" : m.t === "up" ? (m.use === "attach" ? "Attach to a card" : "Upgrade a card") : m.t === "wd" ? (decoy(m) ? "Take back to your hand" : "Withdraw to your Discard Pile") : m.t === "unit" ? "Your Hidden cards" : "Command cards and Actions";
    return "";
  }
  /* both come with the tag "wd": a card still face down goes back to the hand, a face-up card to the Discard Pile */
  function decoy(m) { return !!(IN().unit(m.src) || {}).hidden; }
  function nameOf(uid) { var u = IN().unit(uid); return !u ? "a card" : u.hidden && !u.cls ? "the Hidden card" : S.short(u.name); }
  function rowWords(p, r) {
    if (!r.words) { var a = IN().unit(r.m.src) || {}; return (a.hidden ? "Ambush: " : "") + nameOf(r.m.src) + " attacks " + nameOf(r.m.dst) + ((r.m.sup || []).length ? " with " + r.m.sup.map(nameOf).join(" and ") : ""); }
    return r.words;
  }
  function rowMore(p, r) {
    var out = [], w; if (r.m.t === "attack") { out.push(cost(r.x)); out.push(short(r.x)); out.push(S45VH.guardWords(r.x, short)); out.push(S45T.afterwards(r.m.src)); }
    if (r.m.t === "effect" && r.x.supply != null && !/Supply|ISR/.test(r.words)) out.push(cost(r.x));
    if (r.x.joined) out.push("a Supporter may join it");
    if (p.kind === "ready" && (w = r.x.supply != null ? r.x.supply : +(/ for (\d+) Supply$/.exec(r.words || "") || [])[1])) out.push("leaves " + (G().view.you.sup - w) + " Supply");
    if (r.x.ends) out.push("works at once, " + r.x.ends + (r.x.sooner ? ", or a round sooner with " + S.short(r.x.sooner.name) : "")); if (r.x.late) out.push(lateWords(r.x));
    w = [r.m.src, r.m.dst].map(function (u) { return u ? whereIs(u) : ""; }).filter(Boolean); if (w.length) out.push(w.join("; "));
    return out.filter(Boolean).join(" \u00b7 ");
  }
  /* which of two cards of one name: the row, the place from the left and its damage; and what state one of yours is in */
  function whereIs(uid) { var u = IN().unit(uid), w = IN().where(uid); if (w) w = w.replace(/^.*?: /, ""); if (u && window.S20P && S20P.on() && S20P.where(uid)) w = S20P.where(uid);   /* M0-04: the slot, counted from his left */ if (u && u.dmg && !/damage/.test(w || "")) w = (w ? w + ", " : "") + u.dmg + " damage"; return w || ""; }
  function cost(x) { var c = [x.supply ? x.supply + " Supply" : "", x.isr ? x.isr + " ISR" : ""].filter(Boolean); return c.length ? "Costs " + c.join(" and ") : "Costs no Supply or ISR"; }
  function lateWords(x) { return "enters Exhausted: the enemy\u2019s " + S.short(x.late); }
  function short(x) {
    if (x.unknown) return "ATK " + x.atk + "; a face-down card: its numbers are not known"; if (!x.hits) return "";
    return "deals " + x.hits.join(" and ") + (x.destroyed ? (x.degrades ? " (degrades it)" : " (destroys it)") : "") + ", takes " + x.back + (x.own_lost ? " (loses your card)" : "");
  }
  S.ask = function () {
    var g = G(), p = g.pend; if (!p || !IN().live()) return; if (p.fan && window.S20FAN) return S20FAN.open(); if (p.kind === "pay") return pay(p);
    var rs = rows(p), end = ending(p), best = g.hint && g.hint.n === p.n && p.rate && p.rate.length ? Math.max.apply(0, p.rate) : null, last = null, h = battle(p), card = cardAsked(p), first = /^The enemy /.test(p.prompt); if (first) h += card; if (p.about === "support") h += JOIN; else if (p.meta.some(function (m) { return m.sup; })) h += SUPPORT; h += purse(p);
    if (best != null) h += '<p class="nt">Marked HINT: what the bot would choose in your place. A suggestion only.</p>';
    h += '<div class="ls">'; rs.forEach(function (r) {
      if (r.group !== last) { last = r.group; if (r.group) h += "<h3>" + esc(r.group) + "</h3>"; }
      var more = rowMore(p, r), id = cardOf(r.m), hot = best != null && p.rate[r.i] === best;
      h += '<div class="rw' + (hot ? " hot" : "") + '"><button type="button" class="an' + S45VH.cls(r.i) + '"' + S45VH.aria(r.i) + ' data-s="pick|' + r.i + '"><b>' + (hot ? "<i>HINT</i> " : "") + esc(rowWords(p, r)) + "</b>" + S45VH.reason(r.i) + (more ? "<small>" + esc(more) + "</small>" : "") + "</button>" +
        (id ? '<button type="button" class="rd" data-s="read|' + esc(id) + '" aria-label="Read ' + esc((S.byId[id] || {}).name || "the card") + '">READ</button>' : "") + "</div>"; });
    h += "</div>" + (first ? "" : card);
    S.show({ kind: "ask", title: S.asked(p, p.whom), html: h, keep: true, shut: function () { }, foot: '<button type="button" class="gh" data-s="shut">LOOK AT THE TABLE</button>' + (end < 0 || g.sel ? "" : '<button type="button" class="' + (best != null && p.rate[end] === best ? "go" : "gh") + '" data-s="pick|' + end + '">' + esc(endWord(p, end)).toUpperCase() + "</button>"),
      acts: { pick: function (i) { if ((G().pend || {}).n === p.n) send(+i); }, read: function (id) { S.read(S.byId[id], { from: "ask" }); } } });
  };
  var SUPPORT = '<p class="nt">Each Supporter must differ in Class from the attacker and from every other Supporter.</p>';
  var JOIN = '<p class="nt">Each Supporter must differ in Class from every other Supporter. It becomes Exhausted.</p>';   // an Effect: its own Class bars nobody (FH, questions 11 to 15)
  function cardOf(m) { if (m.card) return m.card; var u = m.src && IN().unit(m.src), t = m.dst && IN().unit(m.dst); if (m.t === "attack") return t && t.id; return (u && u.id) || ""; }
  /* said in the question's line before the press: an enemy Condition will hit an Advance. The engine names the card and what it hits. Beside three
     enemy Bases the wide screen's line holds one sentence, and its heading asks for the move */
  function advanceAsked(p) {
    var a = (p.x || []).map(function (x) { return x && x.ambushed; }).filter(Boolean)[0]; if (!a) return S.asked(p); a = S.short(a.name) + " hits your Frontline as you advance.";
    return document.documentElement.classList.contains("s19qD") ? a : S.asked(p) + " The enemy\u2019s " + a;
  }
  function send(i) { S.hide(); IN().choose(i, true); }
  /* what the question is about: the battle with its numbers, what the player can pay with, and the card named in the question, whole */
  function battle(p) { return p.whom ? '<p class="nt">' + esc(battleWords(p.whom)) + "</p>" : ""; }
  function purse(p) { var y = G().view.you; return '<p class="hv">You have ' + y.sup + " Supply, " + y.isr + " ISR" + (spendsLift(p) ? ", " + y.lift + " Lift" : "") + ".</p>"; }
  function cardAsked(p) {
    var c = p.play ? S.byId[p.play.card] : !p.whom && (p.kind === "reaction" || p.kind === "effect_choice" || p.about === "support" || /at once|: ready it or discard it\?$/.test(p.prompt)) ? S.byId[p.card] : null;   // p.card: the session names the card a question is about
    return c ? '<div class="qc"><b>' + esc(c.name) + "</b>" + textOf(c.id) + "</div>" : "";
  }
  function battleWords(w) {
    var a = (w.mine ? "Your " : "The enemy\u2019s ") + S.short(w.attacker), t = w.target === "a Hidden card" ? "a Hidden card" : (w.mine ? "the enemy\u2019s " : "your ") + S.short(w.target); if (!w.hits) return a + " attacks " + t + ".";
    return a + " attacks " + t + ". As it stands: it deals " + w.hits.join(" and ") + " to " + S.short(w.target) + ", which has " + w.left + " Durability left" + (w.destroyed ? (w.degrades ? " and is Degraded" : " and is destroyed") : "") + ", and takes " + w.back + (w.own_lost ? ", which destroys it" : "") + "." + (w.prevented ? " The damage a Response prevents is already taken off." : "");
  }
  // ---------------------------------------------------------------- the released page's own press of an answer comes here first
  S.choose = function (i) {
    var p = G().pend; if (!p) return;
    if (IN().PREF.confirm && i === ending(p) && /action|deploy/.test(p.kind)) return S.show({ kind: "confirm", title: p.options[i] + "?", html: '<p class="nt">You asked to confirm moves that cannot be taken back.</p>', back: true, foot: '<button type="button" class="go" data-s="go">CONFIRM</button>', acts: { go: function () { send(i); } } });
    send(i);
  };

  // ---------------------------------------------------------------- which Bases pay
  function pay(p) {
    var bases = G().view.you.bases, mix = p.meta[0].mix.slice(), need = mix.reduce(function (a, b) { return a + b; }, 0), usual = p.meta[0].mix;
    var draw = function (keep) {
      var sum = mix.reduce(function (a, b) { return a + b; }, 0), i = p.meta.findIndex(function (m) { return String(m.mix) === String(mix); }), first = String(mix) === String(usual);
      var h = '<p class="nt">Filled in for you. A Base can\u2019t hold more than its Stock, so we take Supply first where most of the next Restock would be lost. You choose: change it with \u2212 and +.</p><div class="py">' + bases.map(function (b, k) {
        return '<div class="bs"><span><b>' + esc(S.short(b.name)) + "</b><small>" + esc(b.kind) + ": has " + b.sup + " of " + b.stock + ", restocks " + b.restock + '</small></span><button type="button" data-s="less|' + k + '"' + (mix[k] ? "" : " disabled") + ' aria-label="One less from ' + esc(b.name) + '">\u2212</button><output>' + mix[k] + '</output><button type="button" data-s="more|' + k + '"' + (mix[k] < b.sup && sum < need ? "" : " disabled") + ' aria-label="One more from ' + esc(b.name) + '">+</button></div>'; }).join("") + "</div>";
      S.show({ kind: "pay", keep: keep, title: p.prompt, html: h, shut: function () { }, foot: (first ? "" : '<button type="button" class="gh" data-s="usual">AS FILLED IN</button>') + '<button type="button" class="go" data-s="go"' + (i < 0 ? " disabled" : "") + ">" + (i < 0 ? sum + " OF " + need + " CHOSEN" : "PAY " + need) + "</button>",
        acts: { less: function (k) { mix[k]--; draw(true); }, more: function (k) { mix[k]++; draw(true); }, usual: function () { mix = usual.slice(); draw(true); }, go: function () { send(i); } } });
    };
    draw(false);
  }

  // ---------------------------------------------------------------- the reader: a card whole, and what it can do now
  function textOf(id) {
    var c = S.data.printed[id]; if (!c) return ""; var h = c.abilities.map(function (a) { return '<p class="tx' + (a.attached ? " at" : "") + '"><em>' + esc(a.timing || "Rules") + "</em>" + esc(a.text) + "</p>"; }).join("");
    if (c.attachTo) h += '<p class="tx at"><em>Attach to</em>' + esc(c.attachTo) + (c.attachBonus ? ". Bonus: " + esc(c.attachBonus) : "") + "</p>"; return h;
  }
  function numbers(c, u) {
    var chip = function (k, v) { return v == null || v === "" ? "" : "<span><i>" + k + "</i><b>" + esc(v) + "</b></span>"; }, now = u.uid && u.dur != null, left = now ? Math.max(0, u.dur - (u.dmg || 0)) + " of " + u.dur : c.dur;
    return '<div class="nu">' + chip("READY COST", c.ready) + chip("ATK", c.atk == null || /^none/i.test(c.range || "") ? null : now && u.atkn != null ? u.atkn : c.atk) + chip("DURABILITY", left) + chip("CONCEALMENT", now ? u.conc : c.conc) + chip("DEPLOY COST", c.deploy) + chip("SUPPLY COST", c.supply) + chip("ISR COST", c.isr) +
      chip("HOMEFRONT LOST", c.hf) + chip("TIMER", c.timer) + chip("INVESTMENT", c.inv) + (now && u.stock != null ? chip("SUPPLY", u.sup + " of " + u.stock) + chip("RESTOCK", u.restock) + chip("LIFT", u.lift) : chip("STOCK", c.stock) + chip("RESTOCK", c.restock) + chip("LIFT", c.lift)) + "</div>";
  }
  function keywordsOn(c) {
    var K = S.data.keywords, said = (" " + c.keywords.join(" ") + " " + c.abilities.map(function (a) { return a.timing + " " + a.text; }).join(" ") + " ").toUpperCase(), h = "";
    Object.keys(K).forEach(function (k) { if (k === String(c.type).toUpperCase() && k === "CONDITION EFFECT" || new RegExp("[^A-Z]" + k + "[^A-Z]").test(said) || (k === "HIDDEN" && c.keywords.indexOf("Hidden") >= 0)) h += '<p class="kw"><b>' + esc(k) + "</b> <em>" + esc(K[k][0]) + "</em> " + esc(K[k][1]) + "</p>"; });
    return h ? "<h3>Keywords</h3>" + h : "";
  }
  /* a card on a Mission Track, as the reader opens it from there (its caption says whose): how it stands */
  function waiting(u, o) { return u.uid == null && /^(Yours|The enemy's)\. /.test(o.caption || ""); }
  S.works = function (t) { return '<strong class="s45now">WORKS NOW</strong> ' + esc(t.ends.charAt(0).toUpperCase() + t.ends.slice(1)); };
  function onTheTrack(u, caption) {
    var own = /^Yours/.test(caption || ""), v = G().view, l = v ? (own ? v.you : v.bot).track.filter(function (t) { return t.id === u.id; }) : [], n = /(\d+) rounds? to H-Hour/.exec(caption || ""), t = l.filter(function (t) { return t.space === (n ? +n[1] : 0); })[0] || l[0]; if (!t) return "";   // two copies may stand there for two lines: the one that was pressed
    return '<p class="nt">' + (own ? "On your Mission Track" : "On the enemy\u2019s Mission Track") + " \u00b7 " + (t.condition ? S.works(t) : esc(t.space > 0 ? plural(t.space, "space") + " to H-Hour" : "H-Hour")) + "</p>" + (t.half ? '<p class="nt">Chosen: \u201c' + esc(t.half) + ".\u201d</p>" : "") + ((t.support || []).length ? '<p class="nt">Supported by ' + esc(S.short(t.support.join(" and "))) + ".</p>" : "");
  }
  /* M0-79: the small sign a piece wears on the table stands before the word that says the same, so that the opened card teaches the sign. h: the words, safe for the page */
  function signed(h, u) {
    var q = window.S20Y && S20Y.sign; if (!q) return h; if (u.ex && u.temporary == null) h = h.replace("Exhausted", function (w) { return q("lamp") + w; }); if (u.hidden) h = h.replace("Hidden: ", function (w) { return q("eye") + w; }); return h;
  }
  function stateOf(u) {
    var out = [], o = u.uid && IN().O()[u.uid]; if (!u.uid) return ""; out.push((o && o.side === "foe" ? "The enemy\u2019s" : "Yours")); if (u.temporary != null) out.push(u.kind);
    if (u.ex) out.push("Exhausted"); else if (u.temporary == null) out.push("Ready"); if (u.hidden) out.push("Hidden: face down, the enemy does not see what it is"); if (u.dmg) out.push(u.dmg + " damage"); if (u.dev) out.push("Degraded");
    (u.boosts || []).forEach(function (b) { out.push("+" + b[1] + " " + String(b[0]).toUpperCase() + (b[2] ? " (" + b[2] + ")" : "")); }); return '<p class="nt">' + signed(esc(out.join(" \u00b7 ")), u) + "</p>";
  }
  /* the counts open the numbers and both sides' public piles; the released sheet's words are the released rules' */
  S.piles = function (keep) {
    var v = G().view; if (!v) return;
    var list = function (names) { var n = {}; (names || []).forEach(function (x) { n[x] = (n[x] || 0) + 1; }); var k = Object.keys(n);
      return k.length ? '<div class="ls two">' + k.map(function (x) { return '<div class="rw"><button type="button" class="an" data-s="card|' + esc(x) + '"><b>' + (n[x] > 1 ? n[x] + " \u00d7 " : "") + esc(x) + "</b></button></div>"; }).join("") + "</div>" : '<p class="nt">Empty.</p>'; };
    var part = function (who, p) { var l = p.piles || {}; return "<h3>" + who + '</h3><p class="tx">Homefront ' + p.hf + ", Supply " + p.sup + ", ISR " + p.isr + "</p>" + '<p class="nt">Left to draw: Initial Entry ' + p.ie + ", Main Force " + p.deck + "</p>" +
      "<h3>" + who + ": Discard Pile \u00b7 " + (l.discard || []).length + "</h3>" + list(l.discard) + "<h3>" + who + ": Ash Heap \u00b7 " + (l.ash || []).length + "</h3>" + list(l.ash); };
    S.show({ kind: "piles", keep: keep === true, title: "Numbers and piles", html: part("You", v.you) + part("The enemy", v.bot), shut: function () { }, foot: "", acts: { card: function (x) { S.read({ name: x }, { look: true, back: function () { S.piles(true); } }); } } });
  };
  document.addEventListener("click", function (e) { if (!S.on() || !e.target.closest || !e.target.closest(".sbtn, #hudPiles, #hudPilesFoe")) return; e.stopImmediatePropagation(); S.piles(); }, true);
  S.read = function (u, o) {
    o = o || {}; if (!u) return; var back = o.back || (o.from === "ask" ? S.ask : null); if (!back && !o.look && !waiting(u, o)) return S45T.read(u, o);   // M0-51: a card of the table or the hand is read at the side
    var w = S.whole(u, o); S.show({ kind: "read", title: w.title, back: !!back, shut: back || function () { }, html: w.html });
  };
  /* what the reader shows of a card: its title, and its whole printed text with how it stands now */
  S.whole = function (u, o) {
    o = o || {}; var by = u.id && S.data.printed[u.id] ? u.id : (S.data.faces[u.name] || {}).id, c = S.data.printed[by];
    if (!c) { var K = S.data.keywords.HIDDEN, H = u.uid ? u : o.act && o.act.uid && IN().unit(o.act.uid) || {}; return { title: "A Hidden enemy card", html: '<p class="tx">A face-down card. You see what it is when it is turned up.</p>' + (H.dmg || H.ex ? '<p class="nt">' + signed(esc([H.ex ? "Exhausted" : "", H.dmg ? H.dmg + " damage" : ""].filter(Boolean).join(" \u00b7 ")), { ex: H.ex }) + "</p>" : "") + (K ? '<p class="kw"><b>HIDDEN</b> <em>' + esc(K[0]) + "</em> " + esc(K[1]) + "</p>" : "") }; }
    var pic = ""; try { pic = Face45.draw(Object.assign({}, c, { inv: c.inv }), { mark: false }).svg; } catch (e) { if (window.console) console.error(e); }
    var kind = [c.type, c.cls, c.domain].concat(c.tags).filter(Boolean).join(" \u00b7 ") + " \u00b7 Generation " + c.gen;
    var h = '<div class="cd"><div class="pc">' + pic + '</div><div class="wd"><p class="kd">' + esc(kind) + "</p>" + (waiting(u, o) ? onTheTrack(u, o.caption) : stateOf(u)) + (o.away ? '<p class="nt s45why">' + AWAY + "</p>" : o.look || o.back || o.from ? "" : whyNot(u, c)) + numbers(c, u) +
      (c.range ? '<p class="tx"><em>Attack</em>' + esc(c.range) + "</p>" : "") + textOf(by) + (c.keywords.length ? '<p class="tx"><em>Keywords printed</em>' + esc(c.keywords.join(", ")) + "</p>" : "") +
      (c.domains && c.domains.length ? '<p class="tx"><em>Access</em>' + esc(c.domains.join(", ")) + "</p>" : "") + (c.upgrade ? '<p class="tx"><em>Upgrade from</em>' + esc(c.upgrade) + "</p>" : "") +
      (u.attached ? '<h3>Attached: ' + esc(u.attached.name) + "</h3>" + textOf(u.attached.id) : "") + keywordsOn(c) + ((window.FACE45_CREDITS || {})[c.key] ? '<p class="nt s45by">Painted from a photograph by ' + esc(window.FACE45_CREDITS[c.key].replace(" \u2022 ", " (")) + ").</p>" : "") + "</div></div>";
    return { title: c.name, id: by, html: h };
  };
  var AWAY = "Away on its mission. Its token holds this Frontline slot. The card comes home Exhausted: to the Rear Area, or to this slot if the Rear Area is full.";
  /* why something is not offered: a full row or the Terrain Card (S45F.closed), while the card is in the hand at Deploy */
  function whyNot(u, c) {
    var g = G(), p = IN().live() && g.pend, v = g.view, out = []; if (!p) return "";
    if (!u.uid && p.kind === "deploy" && handCard(u.id)) out = S45F.closed(c, function (row) { return S.rowTaken(v.you, row); });
    return out.map(function (w) { return '<p class="nt s45why">' + esc(w) + "</p>"; }).join("");
  }
  function optionsFor(p, id) { var out = []; p.meta.forEach(function (m, i) { if (m.card === id && !m.src) out.push(i); }); return out; }

  // ---------------------------------------------------------------- the hand, in the lead's card template
  /* the released page draws a hand card with the released face, which knows no 4.5R words; the 4.5R face is laid over each, and its tab says what the card can do */
  S.verb = function (id) {
    var p = G().pend, t = {}; optionsFor(p, id).concat(IN().maps().card[id] || []).forEach(function (i) { var m = p.meta[i]; t[m.t === "up" && m.use === "attach" ? "attach" : m.t] = 1; });
    if (p.kind === "reaction" && t.card) return "RESPOND \u2022 " + S45T.answerPrice(id);   // one tap sends it: its price stands on it first
    return t.dep ? "DEPLOY" : t.attach ? "ATTACH" : t.up ? "UPGRADE" : t.effect ? "PLAY" : t.hide ? "HIDE" : p.kind === "discard" ? "DISCARD" : "CHOOSE";
  };
  function dressHand() {
    if (!S.on() || !window.Face45) return; dressFan(); var st = document.querySelector("#hand .strip"); if (!st) return;
    Array.prototype.forEach.call(st.querySelectorAll("img[data-card]"), function (im) {
      var c = S.data.printed[im.dataset.card], f = im.s45f; if (!c || !im.offsetWidth) return;
      if (!f || !f.isConnected) { f = im.s45f = document.createElement("span"); f.className = "s45face"; f.setAttribute("aria-hidden", "true"); try { f.innerHTML = Face45.draw(Object.assign({}, c), { mark: false }).svg; } catch (e) { return; } st.appendChild(f); }
      ["left", "top", "width", "height"].forEach(function (k, n) { var v = [im.offsetLeft, im.offsetTop, im.offsetWidth, im.offsetHeight][n] + "px"; if (f.style[k] !== v) f.style[k] = v; }); f.classList.toggle("no", im.classList.contains("cant"));
      var tab = st.querySelector('.rdy[data-ix="' + im.dataset.ix + '"]'), w = tab && IN().live() ? S.verb(im.dataset.card) : null; if (w && tab.textContent !== w) { tab.textContent = w; tab.classList.remove("full"); }
    });
  }
  /* a laptop shows the hand as a fan of whole cards; a phone's small cards are too small to need it */
  function dressFan() {
    Array.prototype.forEach.call(document.querySelectorAll("#s19cHand [data-s19c]"), function (r) {
      var im = r.querySelector("img"), c = S.data.printed[r.dataset.s19c]; if (!im || !c || im.offsetWidth < 70 || r.querySelector(".s45face")) return;
      var f = document.createElement("span"); f.className = "s45face"; f.setAttribute("aria-hidden", "true"); f.style.cssText = "left:0;top:0;width:100%;height:100%"; try { f.innerHTML = Face45.draw(Object.assign({}, c), { mark: false }).svg; } catch (e) { return; } r.appendChild(f);
    });
  }
  if (WANTED && window.MutationObserver) { var due = 0, look = function () { if (!due) due = requestAnimationFrame(function () { due = 0; dressHand(); }); }; [$("hand"), document.body].forEach(function (e, n) { if (e) new MutationObserver(function (list) { if (!n || list.some(function (m) { return m.target.closest && m.target.closest("#s19cHand"); })) look(); }).observe(e, { childList: true, subtree: true }); }); new MutationObserver(look).observe(DE, { attributes: true, attributeFilter: ["class"] }); addEventListener("resize", look); }

  // ---------------------------------------------------------------- drags
  S.rowOpts = function (uid) { var out = {}, p = G().pend; if (!p || p.kind !== "arrange") return out; (IN().maps().src[uid] || []).forEach(function (i) { var m = /to the (Frontline|Rear Area)(, in place of another card)?$/.exec(p.options[i]); if (m) { out[m[1] === "Frontline" ? "front" : "rear"] = i; if (m[2]) out.swap = m[2]; } }); return out; };
  /* what a drag says and does is 99_zzzz_s20t_touch.js (M0-51), which asks here for a few words and answers */
  S.dragTip = function (d, x, y, g, tip) { S45T.dragTip(d, x, y, g, tip); };
  S.drop = function (d, x, y) { S45T.drop(d, x, y); };
  S.ending = ending; S.atFoot = atFoot; S.optionsFor = optionsFor; S.nameOf = nameOf; S.send = send; S.decoy = decoy; S.plural = plural;

  /* a space of the small Mission Track: filled when a card stands in it, with how many when there are several; NOW for one card whose H-Hour it is, ON and the rounds left for a Condition at work.
     The space's number stays in the words, unseen: the table reads it to know which space was pressed */
  S.trackSpace = function (n, cards) { var now = cards.some(function (x) { return x.t.condition; }); return '<div class="ms' + (n ? "" : " hh") + (cards.length ? " s45t" : "") + (now ? " s45c" : "") + '" style="--k:' + n + '"><i>' + (now && cards.length < 2 ? "<s hidden>" + (n || "H") + "</s>ON" + (n ? " " + n : "") : !n && cards.length === 1 ? "NOW" : (n || "H") + (cards.length > 1 ? "\u00d7" + cards.length : "")) + "</i>"; };   /* NOW: at H-Hour. ON 2: a Condition at work, 2 rounds from it (M0-88b) */

  /* under the Contest's two strengths: what a Condition adds to them, already counted in */
  S.strengthFrom = function (v) {
    var from = function (p, who) { var f = p.strength_from || []; return f.length ? [who + " " + p.strength + " INCLUDES " + f.map(function (c) { return c[1] + " FROM " + esc(c[0]); }).join(" AND ")] : []; }, all = from(v.you, "YOUR").concat(from(v.bot, "ENEMY")); return all.length ? '<small class="s45from">' + all.join(" \u00b7 ") + "</small>" : "";
  };

  // ---------------------------------------------------------------- the ten slots: each row's count, and the token of a card that is away
  /* [slots taken, slots there are] in one row of one side: a token holds a Frontline slot; a card and what is tucked beneath it hold one */
  S.rowTaken = function (side, where) { return [(side[where] || []).length + (where === "front" ? (side.kept_slots || []).length : 0), where === "front" ? side.limit : side.rear_limit]; };
  S.rowCount = function (v, r) { var n = S.rowTaken(r.side === "own" ? v.you : v.bot, r.where); return n[1] ? n[0] + " OF " + n[1] + (n[0] > n[1] ? " OVER" : n[0] === n[1] ? " FULL" : "") : ""; };
  /* the words of a row stand left of its cards, however many there are: the room kept for them */
  S.rowRoom = function (L) { return L.phone ? 64 : 92 * L.u; };
  /* the tokens as the table's plan takes them: a place in the row, and no card (no uid the rules know) */
  S.tokens = function (v, side) { var p = side === "own" ? v.you : v.bot; return (p.kept_slots || []).map(function (k, i) { return { uid: "away|" + side + "|" + i, away: true, id: k.id, name: k.name, space: (p.track[k.track] || {}).space, side: side }; }); };
  S.drawTokens = function (P) {
    var e = $("s45Away"), h = P.units.filter(function (q) { return q.un.away; }).map(function (q) { var u = q.un, own = u.side === "own";
      return '<button type="button" class="' + u.side + '" data-away="' + esc(u.id) + '" style="left:' + Math.round(q.l) + "px;top:" + Math.round(q.t) + "px;width:" + q.w + "px;height:" + q.h + 'px" aria-label="' + esc(u.name + ", away on its mission. It holds a slot in " + (own ? "your" : "the enemy\u2019s") + " Frontline. Press to read.") + '"><b>' + esc(innerHeight < 520 && window.S45T && S45T.tileWord ? S45T.tileWord(u.name) : S.shortName(u.name, { attached: 1 })) + "</b><span>AWAY</span><small>" + (u.space > 0 ? esc(u.space) + " TO H-HOUR" : "AT H-HOUR") + "</small></button>"; }).join("");
    if (!e) { if (!h) return; e = document.createElement("div"); e.id = "s45Away"; document.body.appendChild(e); e.addEventListener("pointerdown", function (x) { x.stopPropagation(); });
      e.addEventListener("click", function (x) { var b = x.target.closest("[data-away]"); if (!b) return; x.stopPropagation(); S.read(S.byId[b.dataset.away], { look: true, away: true, caption: (b.className === "own" ? "Yours. " : "The enemy's. ") }); }); }
    if (e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; }
  };

  // ---------------------------------------------------------------- how each side can win, in the rulebook's words, and how it stands
  S.waysToWin = function (el, v) {
    var y = v.you, b = v.bot, deg = function (p) { return p.bases.filter(function (x) { return x.dev; }).length + " of " + p.bases.filter(function (x) { return !x.temporary; }).length; }, row = function (w, now) { return '<div class="wr"><small>' + esc(w) + "</small><p><b>Now</b> " + esc(now) + "</p></div>"; }, W = S.data.victory.map(function (w) { return w.replace(/ \(N-002 to N-004\)/, "").replace(/"/g, ""); }), zone = function (p) { return p.zone < 1 ? "off the map" : "in Zone " + p.zone; };
    el.innerHTML = "<h4>How each side can win</h4><small>" + esc(W[0]) + "</small>" + row(W[1], "yours " + y.hf + ", the enemy\u2019s " + b.hf + ".") + row(W[2], "degraded: yours " + deg(y) + ", the enemy\u2019s " + deg(b) + ".") +
      row(W[3], "you are " + zone(y) + ", the enemy is " + zone(b) + ", each counted from that side\u2019s own home edge.") + row(W[6], "round " + v.round + " of " + v.last + ".") + "<h4>Terrain Card: " + esc(v.terrain) + "</h4><p class=\"s45rule\">" + esc(v.rule) + "</p>" + row("Frontline Limit, by Zone", "where you are: " + y.limit + " cards. Where the enemy is: " + b.limit + " cards.");
  };

  // ---------------------------------------------------------------- what the enemy does, told as it happens: its card large, with its words
  /* each payment of yours, told beside your Bases as it is made: the engine's sentence (on a phone, where the question's line says it whole, only what each Base gave, by the name on its plate), and a ring round each Base that paid */
  function paid(d) {
    var fx = d.frame.fx || {}, f = fx.fact || {}, e = $("s45Paid"), was = G().view, now = d.frame.view, ring = $("s45Ring"), hide = function () { e.classList.remove("on"); e.innerHTML = ""; ring.textContent = ""; if (window.S20VB) S20VB.unpay(); };
    if (e && fx.kind === "undo") return hide(); if (f.kind !== "paid" || f.seat !== 0 || !f.supply || !was || !now) return;
    if (!e) { e = document.createElement("div"); e.id = "s45Paid"; e.setAttribute("role", "status"); document.body.appendChild(e); ring = document.createElement("style"); ring.id = "s45Ring"; document.head.appendChild(ring); }
    var had = function (b) { var a = was.you.bases.filter(function (a) { return a.uid === b.uid; })[0]; return a ? a.sup : 0; }, by = now.you.bases.filter(function (b) { return had(b) > b.sup; }), words = innerHeight >= 520 ? esc(d.frame.text) : "Paid " + f.supply + " Supply:<br>" + by.map(function (b) { return had(b) - b.sup + " from " + S.basePlate(b).split(" <small")[0]; }).join(",<br>") + ".", at = Array.prototype.map.call(document.querySelectorAll("#s19qBases .qB.own"), function (q) { return q.getBoundingClientRect(); });
    if (innerHeight < 520 && window.S20VB) return S20VB.paid(e, ring, by, had, words);   /* a phone: on each Base that paid (M0-88b) */
    e.classList.remove("s20vSr"); if (e.children.length > 1) e.removeChild(e.firstChild); e.insertAdjacentHTML("beforeend", "<p>" + words + "</p>"); e.classList.add("on");
    ring.textContent += by.map(function (b) { return 'html.s45g #s19qBases .qB.own[data-s19base="' + b.uid + '"]{outline:3px solid #ffd27a!important;outline-offset:2px}'; }).join("");
    if (at.length) { e.style.left = Math.round(Math.min.apply(0, at.map(function (r) { return r.left; }))) + "px"; e.style.bottom = Math.round(innerHeight - Math.min.apply(0, at.map(function (r) { return r.top; })) + 6) + "px"; }
    clearTimeout(S.paidT); S.paidT = setTimeout(hide, 3500 + e.textContent.length * 40);
  }
  if (window.SSHooks) SSHooks.on("frame", function (d) { if (S.on()) paid(d); });
  if (window.SSHooks) SSHooks.on("frame", function (d) {
    var f = (d.frame.fx || {}).fact || {}; if (!S.on() || d.skipping || f.kind !== "toss") return; var e = $("s45Loud"); if (!e) { e = document.createElement("div"); e.id = "s45Loud"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    e.innerHTML = '<b class="s45toss">' + esc(d.frame.text) + "</b>"; e.classList.add("on"); clearTimeout(S.loudT); d.wait(2.4); S.loudT = setTimeout(function () { e.classList.remove("on"); }, 2700);
  });
  var LOUD = { played: 1, track_put: 1, reaction_played: 1, reacted: 1, ability: 1, revealed: 1, upgraded: 1, cover: 1 };
  if (window.SSHooks) SSHooks.on("frame", function (d) {
    if (!S.on() || d.skipping || window.S45C && S45C.on()) return; var fx = d.frame.fx || {}, f = fx.fact || {}, c = f.card && S.byId[f.card]; if (f.seat !== 1 || !c || !LOUD[f.kind] || f.how === "named" || f.bonus) return;   /* once for each card: what it names is ringed on the table (99_zzzz_s20n_named.js), and a bonus it gives is told in the line */
    var e = $("s45Loud"); if (!e) { e = document.createElement("div"); e.id = "s45Loud"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    e.innerHTML = "<p><i>THE ENEMY</i>" + esc(String(d.frame.text).replace(/^The enemy/, "")) + "</p><b>" + esc(c.name) + "</b>" + textOf(c.id); e.classList.add("on"); clearTimeout(S.loudT); var words = e.textContent.length, long = Math.min(2.6, .9 + words / 160); d.wait(long); S.loudT = setTimeout(function () { e.classList.remove("on"); }, (long + .3) * 1000);
  });
})();
