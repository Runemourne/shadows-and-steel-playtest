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
  /* a long printed name on a small tile: the short form printed in its brackets, else without its size word; the reader has it whole */
  S.shortName = function (name, u) {
    var n = String(name || ""), m = /\(([^)]+)\)/.exec(n), most = innerHeight >= 520 ? 22 : u && (u.ex || u.hidden || u.attached) ? 16 : 25, w; if (n.length <= Math.min(most, 24)) return n; if (m && m[1].length <= 12 && !/^T-/.test(m[1])) return m[1];
    w = n.replace(/\s*\([^)]*\)/, "").replace(/^(U\.S\.|Donovian|Arianan|Australian|Allied) /, "").replace(/ (Battalion|Brigade|Squadron|Regiment|Company|Detachment|Battery|Division|Element|Force)$/, "").split(" ");
    while (w.length > 1 && w.join(" ").length > most) w.pop(); return w.join(" ").replace(/ (&|of|and|the)$/, "");
  };
  S.baseKind = function (b) { return b.dev ? "DEGRADED" : b.temporary ? "Temporary" : "Permanent"; };
  /* a card with another tucked beneath it: ATTACHED on its plate, or +1 after its state */
  S.states = function (u, st) { if (u.attached) { if (st.length) st[st.length - 1] += " +1"; else st.push("ATTACHED"); } };
  /* a Base's plate: a short name of two words at most, then its Lift on the same line; a Temporary Base says so */
  S.basePlate = function (b) {
    var n = String(b.name), m = /\((\w+)\)$/.exec(n), s = m ? m[1] : /Theater Sustainment Base$/.test(n) ? "TSB" : /^Forward Arming/.test(n) ? "FARP" : /Forward Operating Base$/.test(n) ? "FOB" : /National Sustainment/.test(n) ? "TSB" : n.replace(/^(Dispersed|Mobile|Forward|Littoral|Hidden) /, "").replace(/^(\S+(?: &)? \S+).*$/, "$1");
    return esc(s) + ' <small class="s45lift">' + (innerHeight >= 520 ? "" : b.temporary ? "TEMP \u00b7 " : b.dev ? "DEGRADED \u00b7 " : "") + "LIFT " + esc(b.lift) + (b.attached ? innerHeight >= 520 ? " \u00b7 ATTACHED" : " +1" : "") + "</small>";
  };
  S.baseTip = function (b, side) {
    var row = function (k, v) { return "<dt>" + k + "</dt><dd>" + esc(v) + "</dd>"; };
    return "<b>" + esc(b.name) + "</b><em>" + esc((side === "own" ? "Your " : "Enemy ") + b.kind) + "</em><dl>" + row("Durability", Math.max(0, b.dur - b.dmg) + " of " + b.dur) +
      row("Concealment", b.conc) + row("Supply", b.sup + " of " + b.stock) + row("Restock", "+" + b.restock) + row("Lift", b.lift) + "</dl><p>Press to read the whole card.</p>";
  };
  var KIND = { action: "CHOOSE AN ACTION", deploy: "SPEND YOUR LIFT", arrange: "ARRANGE YOUR ROWS", maneuver: "MOVE FORCE MARKER", pay: "CHOOSE THE BASES", ready: "READY OR REPAIR", reaction: "DO YOU RESPOND?",
    effect_choice: "CHOOSE ONE", target: "CHOOSE A CARD", discard: "DISCARD" };
  /* a question of one kind that is about something else than most of its kind; last, shorter words for a phone's plate */
  var ASKED = [["action", /attack at once/, "ATTACK AT ONCE?"], ["deploy", /^Turn up or discard/, "TURN UP A HIDDEN CARD?", "TURN UP A CARD?"], ["reaction", /GUARD with which card/, "USE GUARD?"], ["ready", /^ON STATION/, "KEEP IT ON STATION?", "KEEP ON STATION?"]];
  /* the questions the engine asks at one place only are known by a mark sent with them (page_45r.py, about), never by their words */
  var ABOUT = { pursuit: ["PURSUE?"], toss: ["WHO GOES FIRST?"], too_many: ["TOO MANY IN FRONT"], make_room: ["MAKE ROOM"], change_places: ["WHICH CHANGES PLACES?", "CHANGE PLACES"] };
  S.kindWord = function (p) { var w = ABOUT[p.about]; if (w) return innerHeight < 520 && w[1] || w[0]; var a = ASKED.filter(function (a) { return a[0] === p.kind && a[1].test(p.prompt); })[0]; return a ? innerHeight < 520 && a[3] || a[2] : KIND[p.kind]; };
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
  function ending(p) { var last = -1; (p.meta || []).forEach(function (m, i) { if (!m.t && !m.mix && !m.sup && p.kind !== "effect_choice" && !/^Keep .* on station/.test(p.options[i]) && !/^Discard it/.test(p.options[i])) last = i; }); return last; }

  /* a choice of two or three short answers that no card on the table gives: they stand at the foot themselves, as the Force Marker's do */
  function atFoot(p) { return p.kind === "maneuver" || p.about === "pursuit" || p.about === "toss" || p.kind === "effect_choice" && p.options.length < 4 && p.options.every(function (o) { return o.length < 27; }); }
  /* the Bases that answer the question are ringed, as the cards that answer it are lit */
  function ringBases(p) {
    var e = $("s45Lit"), v = G().view, M = p && /^(target|ready)$/.test(p.kind) ? IN().maps() : null, t = !M || !v ? "" : v.you.bases.concat(v.bot.bases).filter(function (b) { return M.src[b.uid]; }).map(function (b) { return 'html.s45g #s19qBases .qB[data-s19base="' + b.uid + '"]{outline:3px solid #ffd27a!important;outline-offset:2px}'; }).join("");
    if (!e) { if (!t) return; e = document.createElement("style"); e.id = "s45Lit"; document.head.appendChild(e); } if (e.textContent !== t) e.textContent = t;
  }

  /* the released page asks here to draw its panel; true: this file drew it */
  S.prompt = function () {
    DE.classList.add("s45g"); var g = G(), p = g.pend, el = $("prompt"); ringBases(g.playing || g.busy || g.replay ? null : p);
    if (g.err || g.busy || g.replay || !p || g.playing) { if (shown && /^(ask|confirm|pay)$/.test(shown.kind)) S.hide(); if (g.over && !g.playing && !g.queue.length) { over(el); return true; } return false; }
    if (asked !== p.n) { asked = p.n; S.hide(); }
    var i = ending(p), h, hint = g.hint && g.hint.n === p.n;
    if (g.sel) h = '<p class="tgh" role="status">Choose the target for <b>' + esc(selName()) + "</b>: press a ringed card.</p>" + '<div class="btns"><button class="ghost" id="pCancel">Cancel</button><button data-s45="ask">TARGET LIST</button></div>';
    else if (atFoot(p)) h = '<p class="instr">' + esc(p.prompt) + "</p>" + '<div class="btns">' + undoButton() + handButton() + (p.kind === "effect_choice" && !p.about ? '<button data-s45="ask" class="ghost">READ</button>' : "") + p.options.map(function (o, k) { return '<button data-i="' + k + '" class="' + (k || p.kind !== "maneuver" ? "" : "ghost") + (o.length > 32 ? " s45long" : "") + '">' + esc(o) + "</button>"; }).join("") + "</div>";
    else h = '<p class="instr">' + esc(p.prompt) + '</p><div class="btns">' + undoButton() + handButton() + (p.rate && p.rate.length ? '<button class="ghost" id="pHint" aria-label="Hint"><span class="ic">?</span><span class="tx">Hint</span></button>' : "") +
      (rows(p).length ? '<button data-s45="ask" class="ghost">' + (i < 0 ? "CHOOSE" : "ALL CHOICES") + " \u00b7 " + rows(p).length + "</button>" : "") + (i < 0 ? "" : '<button data-i="' + i + '" class="ghost">' + esc(p.options[i]) + "</button>") + "</div>";
    IN().setPrompt(el, h, true); ground();
    if (hint && S.hinted !== p.n) { S.hinted = p.n; S.ask(); }
    return true;
  };
  function undoButton() { return G().canUndo ? '<button class="ghost" id="pUndo" aria-label="Undo"><span class="ic">\u21b6</span><span class="tx"> Undo</span></button>' : ""; }
  /* a phone's line for the question: its words in a piece of their own, so that each row of a long one has its dark ground (the style) */
  function ground() {
    var e = $("s19qSay"); if (!e || e.s45 || !window.MutationObserver) return; e.s45 = true;
    var wrap = function () { var t = e.firstChild; if (!S.on() || !t || t.nodeType !== 3) return; var s = document.createElement("span"); e.replaceChild(s, t); s.appendChild(t); }; new MutationObserver(wrap).observe(e, { childList: true }); wrap();
  }
  /* a phone puts the answers in the hand's place when no card of the hand answers the question; this button raises the hand there */
  function handButton() {
    var held = (G().view && G().view.you.hand) || [], can = true; try { can = !window.S19C || S19C.info().playable.length > 0; } catch (e) { }
    return innerHeight >= 520 || can || !held.length ? "" : '<button data-s45="hand" class="ghost" aria-label="Raise your hand to read its ' + plural(held.length, "card") + '">HAND \u00b7 ' + held.length + "</button>";
  }
  function over(el) { IN().setPrompt(el, '<p class="instr">' + esc(S.howItEnded()) + '</p><div class="btns"><button class="ghost" data-s45="log">BATTLE LOG</button><button data-s45="end">RESULT</button></div>', true); }
  $("prompt").addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-s45]"); if (!b || !S.on()) return; e.stopImmediatePropagation(); var k = b.dataset.s45; if (k === "ask") S.ask(); else if (k === "hand") $("s19cHand").click(); else if (k === "end") S.end(); else if (k === "log") IN().log(); }, true);
  function selName() { var u = IN().unit(G().sel); if (u) return u.name; var c = handCard(G().sel); return c ? c.name : "this card"; }
  function handCard(id) { return ((G().view && G().view.you.hand) || []).filter(function (c) { return c.id === id; })[0]; }

  // ---------------------------------------------------------------- every answer in one list, always one press away
  /* one row for each answer; the attacks of one card on one target (alone, or with Supporters) are one row that opens the confirm sheet */
  function rows(p) {
    var out = [], seen = {}, sel = G().sel;
    p.options.forEach(function (words, i) {
      var m = p.meta[i] || {}, x = (p.x || [])[i] || {}; if (i === ending(p) || sel && !((m.src === sel || m.card === sel) && m.dst)) return;
      if (m.t === "attack") { var key = m.src + ">" + m.dst; if (seen[key]) { seen[key].idx.push(i); return; } seen[key] = { idx: [i], m: m, x: x, group: "Attacks" }; out.push(seen[key]); return; }
      out.push({ idx: [i], m: m, x: x, words: words, group: groupOf(p, m, words) });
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
  function nameOf(uid) { var u = IN().unit(uid); return !u ? "a card" : u.hidden && !u.cls ? "the Hidden card" : u.name; }
  function rowWords(p, r) {
    if (!r.words) { var a = IN().unit(r.m.src) || {}; return (a.hidden ? "Ambush: " : "") + nameOf(r.m.src) + " attacks " + nameOf(r.m.dst); }
    return r.words;
  }
  function rowMore(p, r) {
    var out = [], w; if (r.m.t === "attack") { out.push(cost(r.x)); out.push(short(r.x)); if (r.idx.length > 1) out.push("alone or with Support"); }
    if (r.m.t === "effect" && r.x.supply != null && !/Supply|ISR/.test(r.words)) out.push(cost(r.x));
    if (r.x.ends) out.push("works at once, " + r.x.ends + (r.x.sooner ? ", or a round sooner with " + r.x.sooner.name : "")); if (r.x.late) out.push(lateWords(r.x));
    w = [r.m.src, r.m.dst].map(function (u) { return u ? whereIs(u) : ""; }).filter(Boolean); if (w.length) out.push(w.join("; "));
    return out.filter(Boolean).join(" \u00b7 ");
  }
  /* which of two cards of one name: the row, the place from the left and its damage; and what state one of yours is in */
  function whereIs(uid) { var u = IN().unit(uid), w = IN().where(uid); if (w) w = w.replace(/^.*?: /, ""); if (u && u.dmg && !/damage/.test(w || "")) w = (w ? w + ", " : "") + u.dmg + " damage"; return w || ""; }
  function cost(x) { var c = [x.supply ? x.supply + " Supply" : "", x.isr ? x.isr + " ISR" : ""].filter(Boolean); return c.length ? "Costs " + c.join(" and ") : "Costs no Supply or ISR"; }
  function lateWords(x) { return "enters Exhausted: the enemy\u2019s " + x.late; }
  function short(x) {
    if (x.unknown) return "a face-down card: its numbers are not known"; if (!x.hits) return "";
    return "deals " + x.hits.join(" and ") + (x.destroyed ? (x.degrades ? " (degrades it)" : " (destroys it)") : "") + ", takes " + x.back + (x.own_lost ? " (loses your card)" : "");
  }
  S.ask = function () {
    var g = G(), p = g.pend; if (!p || !IN().live()) return; if (p.kind === "pay") return pay(p);
    var rs = rows(p), end = ending(p), best = g.hint && g.hint.n === p.n && p.rate && p.rate.length ? Math.max.apply(0, p.rate) : null, last = null, h = battle(p), card = cardAsked(p), first = /^The enemy /.test(p.prompt); if (first) h += card; if (p.meta.some(function (m) { return m.sup; })) h += SUPPORT; h += purse(p);
    if (best != null) h += '<p class="nt">Marked HINT: what the bot would choose in your place. A suggestion only.</p>';
    h += '<div class="ls">'; rs.forEach(function (r) {
      if (r.group !== last) { last = r.group; if (r.group) h += "<h3>" + esc(r.group) + "</h3>"; }
      var more = rowMore(p, r), id = cardOf(r.m), hot = best != null && r.idx.some(function (i) { return p.rate[i] === best; });
      h += '<div class="rw' + (hot ? " hot" : "") + '"><button type="button" class="an" data-s="pick|' + r.idx.join(",") + '"><b>' + (hot ? "<i>HINT</i> " : "") + esc(rowWords(p, r)) + "</b>" + (more ? "<small>" + esc(more) + "</small>" : "") + "</button>" +
        (id ? '<button type="button" class="rd" data-s="read|' + esc(id) + '" aria-label="Read ' + esc((S.byId[id] || {}).name || "the card") + '">READ</button>' : "") + "</div>"; });
    h += "</div>" + (first ? "" : card);
    S.show({ kind: "ask", title: p.prompt, html: h, keep: true, shut: function () { }, foot: '<button type="button" class="gh" data-s="shut">LOOK AT THE TABLE</button>' + (end < 0 || g.sel ? "" : '<button type="button" class="' + (best != null && p.rate[end] === best ? "go" : "gh") + '" data-s="pick|' + end + '">' + esc(p.options[end]).toUpperCase() + "</button>"),
      acts: { pick: function (v) { var idx = v.split(",").map(Number); picked(p, idx); }, read: function (id) { S.read(S.byId[id], { from: "ask" }); } } });
  };
  var SUPPORT = '<p class="nt">Each Supporter must differ in Class from the attacker and from every other Supporter.</p>';
  function cardOf(m) { if (m.card) return m.card; var u = m.src && IN().unit(m.src), t = m.dst && IN().unit(m.dst); if (m.t === "attack") return t && t.id; return (u && u.id) || ""; }
  function picked(p, idx) { var m = p.meta[idx[0]] || {}; if (m.t === "attack" || m.t === "effect" || m.t === "ab") return S.confirm(idx, "ask"); if ((p.x[idx[0]] || {}).ambushed) return hitAsYouAdvance(p, idx[0]); send(idx[0]); }
  /* a warning before an Advance that an enemy Condition will hit; the engine names the card and what it hits */
  function hitAsYouAdvance(p, i) {
    var a = p.x[i].ambushed;
    S.show({ kind: "confirm", title: "Advance under " + a.name + "?", back: true, shut: function () { }, html: '<p class="hv">The enemy\u2019s ' + esc(a.name) + " is at work.</p>" + textOf(a.id) + "<h3>It hits " + plural(a.units.length, "card") + " of yours</h3><p>" +
      a.units.map(function (u) { return "<b>" + esc(u[0]) + "</b> (" + u[1] + " Durability left" + (u[2] > 0 ? ", " + u[2] + " after the hit" : ": <b>destroyed</b>") + ")"; }).join(", ") + ".</p>", foot: '<button type="button" class="go" data-s="go">ADVANCE</button>', acts: { go: function () { send(i); } } });
  }
  function send(i) { S.hide(); IN().choose(i, true); }
  /* what the question is about: the battle with its numbers, what the player can pay with, and the card named in the question, whole */
  function battle(p) { return p.whom ? '<p class="nt">' + esc(battleWords(p.whom)) + "</p>" : ""; }
  function purse(p) { var y = G().view.you; return '<p class="hv">You have ' + y.sup + " Supply, " + y.isr + " ISR" + (spendsLift(p) ? ", " + y.lift + " Lift" : "") + ".</p>"; }
  function cardAsked(p) {
    var c = !p.whom && (p.kind === "reaction" || p.kind === "effect_choice" || /at once|ON STATION/.test(p.prompt)) ? named(p.prompt) : null;
    return c ? '<div class="qc"><b>' + esc(c.name) + "</b>" + textOf(c.id) + "</div>" : "";
  }
  function battleWords(w) {
    var a = (w.mine ? "Your " : "The enemy\u2019s ") + w.attacker, t = w.target === "a Hidden card" ? "a Hidden card" : (w.mine ? "the enemy\u2019s " : "your ") + w.target; if (!w.hits) return a + " attacks " + t + ".";
    return a + " attacks " + t + ". As it stands: it deals " + w.hits.join(" and ") + " to " + w.target + ", which has " + w.left + " Durability left" + (w.destroyed ? (w.degrades ? " and is Degraded" : " and is destroyed") : "") + ", and takes " + w.back + (w.own_lost ? ", which destroys it" : "") + "." + (w.prevented ? " The damage a Response prevents is already taken off." : "");
  }
  function named(words) { var best = null; Object.keys(S.data.faces).forEach(function (n) { if (words.indexOf(n) >= 0 && (!best || n.length > best.length)) best = n; }); return best ? S.data.faces[best] : null; }

  // ---------------------------------------------------------------- confirm: the cost, the choice of Support and what the attack does, before it is sent
  S.confirm = function (idx, from) {
    var g = G(), p = g.pend, m = p.meta[idx[0]] || {}; if (m.t !== "attack") { if (m.t === "effect" || m.t === "ab") return confirmCard(idx[0], from); if (idx.length === 1) return send(idx[0]); return listOf(idx); }
    var at = 0, back = function () { if (from === "ask") S.ask(); else IN().cancel(); };
    var draw = function (keep) {
      var i = idx[at], x = p.x[i] || {}, a = IN().unit(m.src) || {}, t = IN().unit(m.dst) || {}, y = g.view.you, h = "";
      if (idx.length > 1) h += "<h3>Support</h3>" + SUPPORT + '<div class="ch">' + idx.map(function (k, n) { var sup = (p.meta[k].sup || []).map(nameOf); return '<button type="button" data-s="sup|' + n + '" class="' + (n === at ? "on" : "") + '" aria-pressed="' + (n === at) + '"><b>' + esc(sup.length ? "With " + sup.join(" and ") : "Alone") + "</b><small>ATK " + esc(p.x[k].atk) + " \u00b7 " + esc(cost(p.x[k])) + "</small></button>"; }).join("") + "</div>";
      h += '<table><tr><th>Cost</th><td>' + esc(cost(x).replace("Costs ", "")) + ". You have " + y.isr + " ISR and " + y.sup + " Supply.</td></tr>";
      if (x.ambush) h += "<tr><th>Ambush</th><td>Your card turns face up first" + (x.reveal ? " (" + x.reveal + " Supply of the cost)" : "") + ". It gets +" + x.ambush_atk + " ATK" + (x.ambush_keyword ? " and " + esc(x.ambush_keyword) : "") + " for this attack, counted below.</td></tr>";
      if (x.unknown) h += "<tr><th>Result</th><td><b>ATK " + esc(x.atk) + "</b>" + (x.atk_on_a_capability !== x.atk ? ", or " + esc(x.atk_on_a_capability) + " if it is a Capability" : "") + ". The target is face down. You see what it is after you pay. If this attack can\u2019t hit it, the attack ends and nothing is paid back. If it can, you may then add Supporters.</td></tr>";
      else h += "<tr><th>You deal</th><td><b>" + esc(x.hits.join(" and ")) + "</b> to " + esc(t.name) + ", which has " + x.left + " Durability left" + (x.destroyed ? ": <b>" + (x.degrades ? "Degraded" : "destroyed") + "</b>" : "") + ".</td></tr>" +
        "<tr><th>You take</th><td><b>" + x.back + "</b>" + (x.spared ? " (it is destroyed before it can return fire)" : " on " + esc(a.name) + ", which has " + x.own_left + " Durability left" + (x.own_lost ? ": <b>destroyed</b>" : "")) + ".</td></tr>";
      h += '</table><p class="nt">These numbers can change if the enemy uses GUARD or a Response. The attack exhausts your card and every Supporter you add.</p>';
      S.show({ kind: "confirm", keep: keep, title: (x.ambush ? "Ambush: " : "") + (a.name || "Your card") + " attacks " + nameOf(m.dst), html: h, back: true, shut: back,
        foot: '<button type="button" class="gh" data-s="rd|' + esc(m.src) + '">READ YOURS</button>' + (t.cls ? '<button type="button" class="gh" data-s="rd|' + esc(m.dst) + '">READ THE TARGET</button>' : "") + '<button type="button" class="go" data-s="go">ATTACK</button>',
        acts: { sup: function (n) { at = +n; draw(true); }, rd: function (uid) { S.read(IN().unit(uid), { back: function () { draw(false); } }); }, go: function () { send(idx[at]); } } });
    };
    draw(false);
  };
  function confirmCard(i, from) {
    var g = G(), p = g.pend, m = p.meta[i] || {}, x = p.x[i] || {}, u = m.src && IN().unit(m.src), id = m.card || (u && u.id), f = S.byId[id] || {}, y = g.view.you, eff = m.t === "effect";
    var h = '<table><tr><th>Cost</th><td>' + (eff ? esc(cost(x).replace("Costs ", "")) : "Printed on the card, below") + ". You have " + y.isr + " ISR and " + y.sup + " Supply.</td></tr>" + (eff ? alsoExhausts(x) : "") + (x.ends ? "<tr><th>Works</th><td>At once, from your Mission Track. It " + esc(x.ends) + "." + (x.sooner ? " If you exhaust " + esc(x.sooner.name) + " as you place it, it " + esc(x.sooner.ends) + "." : "") + "</td></tr>" : "") + "</table>" + textOf(id);
    S.show({ kind: "confirm", title: (x.ends ? "Place " : eff ? "Play " : "Use ") + f.name + (m.use === "attached" && u ? " (attached to " + u.name + ")" : ""), html: h, back: true, shut: function () { if (from === "ask") S.ask(); else IN().cancel(); },
      foot: '<button type="button" class="gh" data-s="rd">READ THE CARD</button><button type="button" class="go" data-s="go">' + (x.ends ? "PLACE IT" : eff ? "PLAY" : "USE") + "</button>",
      acts: { rd: function () { S.read(f, { back: function () { confirmCard(i, from); } }); }, go: function () { send(i); } } });
  }
  /* the Base a Pulse (or a price that says so) exhausts: the engine names the ones it may be */
  function alsoExhausts(x) {
    var b = x.exhausts || []; if (!b.length) return "";
    return "<tr><th>" + (x.pulse ? "Pulse" : "Base") + "</th><td>This also exhausts one of your Ready Operational Bases" + (x.pulse ? " with a matching Access Tag" : "") + ": " + esc(b.join(" or ")) + "." + (b.length > 1 ? " You choose which." : "") + "</td></tr>";
  }
  /* several ways to play one card: only those ways */
  function listOf(idx) {
    var p = G().pend; S.show({ kind: "ask", title: "Choose how", back: true, shut: function () { IN().cancel(); }, html: '<div class="ls">' + idx.map(function (i) { var more = rowMore(p, { idx: [i], m: p.meta[i] || {}, x: p.x[i] || {}, words: p.options[i] }); return '<div class="rw"><button type="button" class="an" data-s="pick|' + i + '"><b>' + esc(p.options[i]) + "</b>" + (more ? "<small>" + esc(more) + "</small>" : "") + "</button></div>"; }).join("") + "</div>",
      acts: { pick: function (i) { picked(p, [+i]); } } });
  }
  /* the released page's own press of an answer comes here first */
  S.choose = function (i) {
    var p = G().pend, m = p && p.meta[i] || {}; if (!p) return;
    if (m.t === "attack") return S.confirm(rows(p).filter(function (r) { return r.idx.indexOf(i) >= 0; })[0].idx);
    if (m.t === "effect" || m.t === "ab") return S.confirm([i]);
    if ((p.x[i] || {}).ambushed) return hitAsYouAdvance(p, i);
    if (IN().PREF.confirm && i === ending(p) && /action|deploy/.test(p.kind)) return S.show({ kind: "confirm", title: p.options[i] + "?", html: '<p class="nt">You asked to confirm moves that cannot be taken back.</p>', back: true, foot: '<button type="button" class="go" data-s="go">CONFIRM</button>', acts: { go: function () { send(i); } } });
    send(i);
  };

  // ---------------------------------------------------------------- which Bases pay
  function pay(p) {
    var bases = G().view.you.bases, mix = p.meta[0].mix.slice(), need = mix.reduce(function (a, b) { return a + b; }, 0), usual = p.meta[0].mix;
    var draw = function (keep) {
      var sum = mix.reduce(function (a, b) { return a + b; }, 0), i = p.meta.findIndex(function (m) { return String(m.mix) === String(mix); }), first = String(mix) === String(usual);
      var h = '<p class="nt">Filled in for you. A Base can\u2019t hold more than its Stock, so we take Supply first where most of the next Restock would be lost. You choose: change it with \u2212 and +.</p><div class="py">' + bases.map(function (b, k) {
        return '<div class="bs"><span><b>' + esc(b.name) + "</b><small>" + esc(b.kind) + ": has " + b.sup + " of " + b.stock + ", restocks " + b.restock + '</small></span><button type="button" data-s="less|' + k + '"' + (mix[k] ? "" : " disabled") + ' aria-label="One less from ' + esc(b.name) + '">\u2212</button><output>' + mix[k] + '</output><button type="button" data-s="more|' + k + '"' + (mix[k] < b.sup && sum < need ? "" : " disabled") + ' aria-label="One more from ' + esc(b.name) + '">+</button></div>'; }).join("") + "</div>";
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
    return '<div class="nu">' + chip("ATK", c.atk == null || /^none/i.test(c.range || "") ? null : now && u.atkn != null ? u.atkn : c.atk) + chip("DURABILITY", left) + chip("CONCEALMENT", now ? u.conc : c.conc) + chip("DEPLOY COST", c.deploy) + chip("SUPPLY COST", c.supply) + chip("ISR COST", c.isr) + chip("READY COST", c.ready) +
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
    var own = /^Yours/.test(caption || ""), v = G().view, t = v && (own ? v.you : v.bot).track.filter(function (t) { return t.id === u.id; })[0]; if (!t) return "";
    return '<p class="nt">' + (own ? "On your Mission Track" : "On the enemy\u2019s Mission Track") + " \u00b7 " + (t.condition ? S.works(t) : esc(t.space > 0 ? plural(t.space, "space") + " to H-Hour" : "H-Hour")) + "</p>";
  }
  function stateOf(u) {
    var out = [], o = u.uid && IN().O()[u.uid]; if (!u.uid) return ""; out.push((o && o.side === "foe" ? "The enemy\u2019s" : "Yours")); if (u.temporary != null) out.push(u.kind);
    if (u.ex) out.push("Exhausted"); else if (u.temporary == null) out.push("Ready"); if (u.hidden) out.push("Hidden: face down, the enemy does not see what it is"); if (u.dmg) out.push(u.dmg + " damage"); if (u.dev) out.push("Degraded");
    (u.boosts || []).forEach(function (b) { out.push("+" + b[1] + " " + String(b[0]).toUpperCase() + (b[2] ? " (" + b[2] + ")" : "")); }); return '<p class="nt">' + esc(out.join(" \u00b7 ")) + "</p>";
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
    o = o || {}; if (!u) return; var by = u.id && S.data.printed[u.id] ? u.id : (S.data.faces[u.name] || {}).id, c = S.data.printed[by], back = o.back || (o.from === "ask" ? S.ask : null);
    if (!c) { var K = S.data.keywords.HIDDEN, H = u.uid ? u : o.act && o.act.uid && IN().unit(o.act.uid) || {}, B = o.look || back || !H.uid ? [] : doNow(H); return S.show({ kind: "read", title: "A Hidden enemy card", foot: feet(B), acts: { "do": function (k) { B[+k].f(); } }, back: !!back, shut: back || function () { }, html: '<p class="tx">A face-down card. You see what it is when it is turned up.</p>' + (H.dmg ? '<p class="nt">' + H.dmg + " damage</p>" : "") + (K ? '<p class="kw"><b>HIDDEN</b> <em>' + esc(K[0]) + "</em> " + esc(K[1]) + "</p>" : "") }); }
    var pic = ""; try { pic = Face45.draw(Object.assign({}, c, { inv: c.inv }), { mark: false }).svg; } catch (e) { if (window.console) console.error(e); }
    var kind = [c.type, c.cls, c.domain].concat(c.tags).filter(Boolean).join(" \u00b7 ") + " \u00b7 Generation " + c.gen;
    var h = '<div class="cd"><div class="pc">' + pic + '</div><div class="wd"><p class="kd">' + esc(kind) + "</p>" + (waiting(u, o) ? onTheTrack(u, o.caption) : stateOf(u)) + (o.away ? '<p class="nt s45why">' + AWAY + "</p>" : o.look || back ? "" : whyNot(u, c)) + numbers(c, u) +
      (c.range ? '<p class="tx"><em>Attack</em>' + esc(c.range) + "</p>" : "") + textOf(by) + (c.keywords.length ? '<p class="tx"><em>Keywords printed</em>' + esc(c.keywords.join(", ")) + "</p>" : "") +
      (c.domains && c.domains.length ? '<p class="tx"><em>Access</em>' + esc(c.domains.join(", ")) + "</p>" : "") + (c.upgrade ? '<p class="tx"><em>Upgrade from</em>' + esc(c.upgrade) + "</p>" : "") +
      (u.attached ? '<h3>Attached: ' + esc(u.attached.name) + "</h3>" + textOf(u.attached.id) : "") + keywordsOn(c) + "</div></div>";
    var A = o.look || back || waiting(u, o) ? [] : doNow(u);
    S.show({ kind: "read", title: c.name, back: !!back, shut: back || function () { }, html: h, foot: feet(A),
      acts: { "do": function (k) { A[+k].f(); } } });
  };
  function feet(A) { return A.map(function (a, k) { return '<button type="button" class="' + (a.quiet ? "gh" : "go") + '" data-s="do|' + k + '"><b>' + esc(a.b) + "</b>" + (a.s ? "<small>" + esc(a.s) + "</small>" : "") + "</button>"; }).join(""); }
  var AWAY = "Away on its mission. Its token holds this Frontline slot. The card comes home Exhausted: to the Rear Area, or to this slot if the Rear Area is full.";
  /* why something is not offered: a full row, while the card is in the hand at Deploy; the reason the engine sends with the question, for a Base of the enemy's */
  function whyNot(u, c) {
    var g = G(), p = IN().live() && g.pend, v = g.view, out = []; if (!p) return "";
    if (!u.uid && p.kind === "deploy" && handCard(u.id)) [["front", "Frontline"], ["rear", "Rear Area"]].forEach(function (r) { var n = S.rowTaken(v.you, r[0]); if (n[1] && n[0] >= n[1]) out.push("Your " + r[1] + " is full: " + n[0] + " of " + n[1] + " slots."); });
    if (u.uid && v.bot.bases.some(function (b) { return b.uid === u.uid; })) (p.notes || []).forEach(function (n) { if (n.indexOf(u.name + ": ") === 0) out.push(n.slice(u.name.length + 2)); });
    return out.map(function (w) { return '<p class="nt s45why">' + esc(w) + "</p>"; }).join("");
  }
  /* the answers about this card, as buttons under it */
  function doNow(u) {
    if (!IN().live()) return []; var g = G(), p = g.pend, M = IN().maps(), key = u.uid || u.id, list = (u.uid ? M.src[u.uid] : M.card[u.id]) || (u.uid ? null : optionsFor(p, u.id)) || [], out = [], aims = {};
    if (g.sel && M.dsts[key]) { var d = M.dsts[key]; return [{ b: "CHOOSE THIS TARGET", s: d.length === 1 && p.meta[d[0]].t !== "attack" ? p.options[d[0]] : "", f: function () { S.hide(); S.confirm(d); } }]; }
    list.forEach(function (i) {
      var m = p.meta[i], w = p.options[i]; if (m.dst) { aims[m.t] = aims[m.t] || {}; aims[m.t][m.dst] = 1; return; }
      out.push({ b: buttonWords(p, m, w), s: buttonMore(p, i), f: function () { picked(p, [i]); } });
    });
    Object.keys(aims).forEach(function (t) { var n = Object.keys(aims[t]).length; out.unshift({ b: t === "attack" ? (u.hidden ? "AMBUSH: CHOOSE THE TARGET" : "ATTACK: CHOOSE THE TARGET") : "CHOOSE THE CARD IT GOES ON", s: plural(n, t === "attack" ? "target" : "card") + " can be chosen", f: function () { S.hide(); if (DE.classList.contains("s19cUp")) $("s19cHand").click();   /* the hand is lowered, so the cards to choose from are seen */
        g.sel = key; g.selT = t; IN().render(); } }); });
    return out;
  }
  function optionsFor(p, id) { var out = []; p.meta.forEach(function (m, i) { if (m.card === id && !m.src) out.push(i); }); return out; }
  function buttonWords(p, m, w) {
    if (m.t === "dep") return "DEPLOY: " + (m.row === "F" ? "FRONTLINE" : m.row === "R" ? "REAR AREA" : "AS A BASE"); if (m.t === "hide") return "DEPLOY HIDDEN: " + (m.row === "F" ? "FRONTLINE" : "REAR AREA");
    if (m.t === "ab") return m.use === "attached" ? "USE THE ATTACHED CARD" : "USE ITS ACTION"; if (m.t === "effect") return p.x[p.meta.indexOf(m)].ends ? "PLACE: WORKS AT ONCE" : "PLAY"; if (m.t === "wd") return decoy(m) ? "TAKE BACK TO YOUR HAND" : "WITHDRAW TO YOUR DISCARD PILE"; return String(w).replace(/ for \d+ Supply$/, "").toUpperCase();
  }
  function buttonMore(p, i) { var m = p.meta[i], w = p.options[i], c = (w.match(/for (\d+ Supply[^.]*)$/) || [])[1]; return m.t === "effect" ? cost(p.x[i]) : c ? "Costs " + c.replace(/ Supply$/, " Supply") + (m.t === "dep" ? " and 1 Lift" : "") + ((p.x[i] || {}).late ? "; " + lateWords(p.x[i]) : "") : m.t === "hide" ? "Costs 1 Lift" : m.t === "wd" ? decoy(m) ? "Costs 1 Lift. No Supply comes back." : "Costs 1 Lift. Half its Deploy cost, rounded down, goes back to one Base." : ""; }

  // ---------------------------------------------------------------- the hand, in the lead's card template
  /* the released page draws a hand card with the released face, which knows no 4.5R words; the 4.5R face is laid over each, and its tab says what the card can do */
  S.verb = function (id) {
    var p = G().pend, t = {}; optionsFor(p, id).concat(IN().maps().card[id] || []).forEach(function (i) { var m = p.meta[i]; t[m.t === "up" && m.use === "attach" ? "attach" : m.t] = 1; });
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
  /* what letting go here would do: {idx, t} or null */
  function landing(d, x, y) {
    var p = G().pend, M = IN().maps(), mine = (d.kind === "card" ? M.card[d.c.id] : M.src[d.uid]) || [], t = IN().targetAt(x, y, M.dsts), row = IN().rowAt(x, y), k; if (!mine.length) return { t: "This card cannot be played now" };
    if (t && M.dsts[t.uid]) { var on = M.dsts[t.uid].filter(function (i) { return mine.indexOf(i) >= 0; }); if (on.length) return { idx: on, t: (p.meta[on[0]].t === "attack" ? "Let go: attack " : "Let go: onto ") + nameOf(t.uid) }; }
    if (d.kind === "unit") { var ro = S.rowOpts(d.uid); k = ro[row]; return k != null ? { idx: [k], t: "Let go: " + (row === "front" ? "Frontline" : "Rear Area") + (ro.swap || "") } : { t: p.kind === "arrange" ? "" : "Drag it onto a target" }; }
    var whole = mine.filter(function (i) { return !p.meta[i].dst; }), here = whole.filter(function (i) { var r = p.meta[i].row; return !r || r === "Base" || (row && r === (row === "front" ? "F" : "R")); });
    if (here.length === 1) return { idx: here, t: "Let go: " + (p.meta[here[0]].t === "effect" ? (((S.byId[p.meta[here[0]].card] || {}).timer) ? "put it on your Mission Track" + (p.x[here[0]].ends ? ", where it works at once" : "") : "play it") : p.meta[here[0]].row === "Base" ? "deploy the Base" : "deploy to your " + (row === "front" ? "Frontline" : "Rear Area") + ((p.x[here[0]] || {}).late ? ", Exhausted" : "")) };
    if (here.length) return { idx: here, t: "Let go: choose how, in your " + (row === "front" ? "Frontline" : "Rear Area") }; return { t: whole.length ? "Drag it into one of your rows" : "Drag it onto a card" };
  }
  S.dragTip = function (d, x, y, g, tip) {
    var off = IN().dropOff(x, y, d), l = d.kind === "marker" ? {} : off ? { t: d.kind === "card" ? "Let go: back to your hand" : "Let go: cancel" } : landing(d, x, y); tip.textContent = l.t || ""; tip.style.display = l.t ? "" : "none"; g.classList.toggle("ok", !!l.idx);
    tip.style.marginLeft = "0px"; var r = tip.getBoundingClientRect(), sh = r.left < 6 ? 6 - r.left : r.right > innerWidth - 6 ? innerWidth - 6 - r.right : 0; if (sh) tip.style.marginLeft = Math.round(sh) + "px";
  };
  S.drop = function (d, x, y) {
    if (d.kind === "marker") return IN().render(); var l = landing(d, x, y), p = G().pend; if (!l.idx) return IN().cancel() || IN().render(); G().selT = null;
    if (l.idx.length === 1 && !/^(attack|effect|ab)$/.test(p.meta[l.idx[0]].t)) { G().sel = null; return send(l.idx[0]); } return S.confirm(l.idx);
  };

  /* a space of the small Mission Track: filled when a card stands in it, with how many when there are several; NOW when a Condition is at work there, alone.
     The space's number stays in the words, unseen: the table reads it to know which space was pressed */
  S.trackSpace = function (n, cards) { var now = cards.some(function (x) { return x.t.condition; }); return '<div class="ms' + (n ? "" : " hh") + (cards.length ? " s45t" : "") + (now ? " s45c" : "") + '"><i>' + (now && cards.length < 2 ? "<s hidden>" + (n || "H") + "</s>NOW" : (n || "H") + (cards.length > 1 ? "\u00d7" + cards.length : "")) + "</i>"; };

  /* under the Contest's two strengths: what a Condition adds to them, already counted in */
  S.strengthFrom = function (v) {
    var from = function (p, who) { var f = p.strength_from || []; return f.length ? [who + " " + p.strength + " INCLUDES " + f.map(function (c) { return c[1] + " FROM " + esc(c[0]); }).join(" AND ")] : []; }, all = from(v.you, "YOUR").concat(from(v.bot, "ENEMY")); return all.length ? '<small class="s45from">' + all.join(" \u00b7 ") + "</small>" : "";
  };

  // ---------------------------------------------------------------- the ten slots: each row's count, and the token of a card that is away
  /* [slots taken, slots there are] in one row of one side: a token holds a Frontline slot; a card and what is tucked beneath it hold one */
  S.rowTaken = function (side, where) { return [(side[where] || []).length + (where === "front" ? (side.kept_slots || []).length : 0), where === "front" ? side.limit : side.rear_limit]; };
  S.rowCount = function (v, r) { var n = S.rowTaken(r.side === "own" ? v.you : v.bot, r.where); return n[1] ? n[0] + " OF " + n[1] + (n[0] >= n[1] ? " FULL" : "") : ""; };
  /* the words of a row stand left of its cards, however many there are: the room kept for them */
  S.rowRoom = function (L) { return L.phone ? 64 : 92 * L.u; };
  /* the tokens as the table's plan takes them: a place in the row, and no card (no uid the rules know) */
  S.tokens = function (v, side) { var p = side === "own" ? v.you : v.bot; return (p.kept_slots || []).map(function (k, i) { return { uid: "away|" + side + "|" + i, away: true, id: k.id, name: k.name, space: (p.track[k.track] || {}).space, side: side }; }); };
  S.drawTokens = function (P) {
    var e = $("s45Away"), h = P.units.filter(function (q) { return q.un.away; }).map(function (q) { var u = q.un, own = u.side === "own";
      return '<button type="button" class="' + u.side + '" data-away="' + esc(u.id) + '" style="left:' + Math.round(q.l) + "px;top:" + Math.round(q.t) + "px;width:" + q.w + "px;height:" + q.h + 'px" aria-label="' + esc(u.name + ", away on its mission. It holds a slot in " + (own ? "your" : "the enemy\u2019s") + " Frontline. Press to read.") + '"><b>' + esc(S.shortName(u.name, { attached: 1 })) + "</b><span>AWAY</span><small>" + (u.space > 0 ? esc(u.space) + " TO H-HOUR" : "AT H-HOUR") + "</small></button>"; }).join("");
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
    var fx = d.frame.fx || {}, f = fx.fact || {}, e = $("s45Paid"), was = G().view, now = d.frame.view, ring = $("s45Ring"), hide = function () { e.classList.remove("on"); e.innerHTML = ""; ring.textContent = ""; };
    if (e && fx.kind === "undo") return hide(); if (f.kind !== "paid" || f.seat !== 0 || !f.supply || !was || !now) return;
    if (!e) { e = document.createElement("div"); e.id = "s45Paid"; e.setAttribute("role", "status"); document.body.appendChild(e); ring = document.createElement("style"); ring.id = "s45Ring"; document.head.appendChild(ring); }
    var had = function (b) { var a = was.you.bases.filter(function (a) { return a.uid === b.uid; })[0]; return a ? a.sup : 0; }, by = now.you.bases.filter(function (b) { return had(b) > b.sup; }), words = innerHeight >= 520 ? esc(d.frame.text) : "Paid " + f.supply + " Supply:<br>" + by.map(function (b) { return had(b) - b.sup + " from " + S.basePlate(b).split(" <small")[0]; }).join(",<br>") + ".", at = Array.prototype.map.call(document.querySelectorAll("#s19qBases .qB.own"), function (q) { return q.getBoundingClientRect(); });
    if (e.children.length > 1) e.removeChild(e.firstChild); e.insertAdjacentHTML("beforeend", "<p>" + words + "</p>"); e.classList.add("on");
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
    if (!S.on() || d.skipping) return; var fx = d.frame.fx || {}, f = fx.fact || {}, c = f.card && S.byId[f.card]; if (f.seat !== 1 || !c || !LOUD[f.kind]) return; var e = $("s45Loud"); if (!e) { e = document.createElement("div"); e.id = "s45Loud"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    e.innerHTML = "<p><i>THE ENEMY</i>" + esc(String(d.frame.text).replace(/^The enemy/, "")) + "</p><b>" + esc(c.name) + "</b>" + textOf(c.id); e.classList.add("on"); clearTimeout(S.loudT); var words = e.textContent.length, long = Math.min(2.6, .9 + words / 160); d.wait(long); S.loudT = setTimeout(function () { e.classList.remove("on"); }, (long + .3) * 1000);
  });
})();
