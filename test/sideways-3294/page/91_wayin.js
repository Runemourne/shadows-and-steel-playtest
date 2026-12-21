// Sprint 13, the broad pass, U1 "the way in" (ui-frontend, number 91; marks section 10, W1 to W6; docs/plans/sprint13/every_screen.md rows
// 1 to 3, 5 to 8 and 10 to 14). Every screen on the way into a game wears the kit of look B (page/88_kit.css and .js): the kit's back
// plate and title, one lit way on, framed tiles and cards in place of lists of text, tabs in place of long pages. The styles are
// page/91_wayin.css. Nothing here renames or removes an id, a class or a data- name that the page, another add-on or an older proof uses:
// the screens are the page's and the add-ons' own, dressed after they are drawn (a watcher on the page, as page/88_kit.js and
// page/90_library.js do). The words are window.S91_WORDS (patches_91_wayin.py: menus_words.json's cut section, read by a second lane,
// and this lane's wayin_words.json); without them no word is changed and only the look is.
//   row 1  the opening: the look only (page/91_wayin.css)
//   row 2  the playtest notice: the kit's framed dialog; I UNDERSTAND lit; every word as the lead ruled it (nothing here touches them)
//   row 3  the Welcome: a framed card over the key art; GOT IT lit (the look only)
//   row 5  Notices: three tabs (WHAT'S NEW first, FROM THE DEV TEAM, WELCOME), each the page's own section; each notice a card whose title
//          opens its body (the three newest open; a notice that lists rules always open, whole); the welcome's line first, its paragraphs
//          one press away
//   row 6  PLAY: CAMPAIGN and SKIRMISH as two picture tiles with emblems, CAMPAIGN lit (laid out for two choices)
//   row 7  the operations: a tile for each, its emblem, its picture and a bar of missions won
//   row 8  an operation: its opening paragraphs folded under THE SITUATION; each mission a card with its number badge and picture; the
//          next mission lit and scrolled into view
//   row 10 the Skirmish set-up: the kit's header; forces as four picture tiles a side, each side's chosen force described once under its
//          row; the choices as the kit's switches; START THE GAME lit and pinned (rows styled by class, so a row another lane adds fits)
//   row 11 TRAINING: the two courses as framed cards side by side (stacked on a phone), each with its rank emblem; the six lessons in a fold;
//          the AIT's bar of drills done
//   row 12 the AIT: each drill a card with its number badge; a short line under each title, the whole idea under the next drill (and read
//          by a screen reader on every row); the opening and closing pages in the kit
//   row 13 ABOUT: three tabs, THE GAME, CREDITS and THIS BUILD; every credit and the lead's words kept; the welcome's paragraphs cut (they
//          are under the bell)
//   row 14 Provide Feedback: the kit's sheet; the answers as the kit's switches; Send feedback lit and pinned in view
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function WD() { return window.S91_WORDS || null; }
  function cut(path) { var w = WD(), o = w && w.cut; String(path).split(".").forEach(function (k) { o = o && o[k]; }); return typeof o === "string" ? o : ""; }
  function own(path) { var w = WD(), o = w && w.own; String(path).split(".").forEach(function (k) { o = o && o[k]; }); return typeof o === "string" ? o : ""; }
  function K() { return window.K88 || null; }
  function pc(n, cls) { return K() ? K().pc(n, cls) : ""; }
  var arr = function (x) { return Array.prototype.slice.call(x || []); };

  // our own drawings (currentColor), for the screens' emblems
  var S = function (body) { return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + body + "</svg>"; };
  var HEX = '<polygon points="50,4 92,28 92,72 50,96 8,72 8,28" fill="rgba(12,20,22,.85)" stroke="currentColor" stroke-width="4"/>';
  var EMB = {
    // CAMPAIGN: a route of three objectives on a hex plate
    campaign: S(HEX + '<path d="M26 70L44 50 58 60 76 32" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="26" cy="70" r="6" fill="currentColor"/><circle cx="58" cy="60" r="6" fill="currentColor"/><path d="M70 24h12v12z" fill="currentColor"/>'),
    // SKIRMISH: two arrows meeting (a meeting engagement) on a hex plate
    skirmish: S(HEX + '<path d="M22 64l22-14M78 64L56 50" stroke="currentColor" stroke-width="6"/><path d="M40 40l10 6-8 9zM60 40l-10 6 8 9z" fill="currentColor"/><path d="M34 74h32" stroke="currentColor" stroke-width="4"/>'),
    // an operation: a flag on a hex plate
    op: S(HEX + '<path d="M36 76V26M36 28h30l-7 9 7 9H36" fill="none" stroke="currentColor" stroke-width="5"/>')
  };
  function emb(k, cls) { return '<span class="w91em' + (cls ? " " + cls : "") + '" aria-hidden="true">' + (EMB[k] || "") + "</span>"; }
  // the game's own pictures for a ground (terrain/), as the Library's tiles use them
  function picOf(ground) { var g = String(ground || "").toUpperCase(); return /CITY|URBAN/.test(g) ? "terrain/urban.jpg" : /MOUNTAIN/.test(g) ? "terrain/mountain.jpg" : /DESERT/.test(g) ? "terrain/desert.jpg" : ""; }
  function setPic(el, rel) { if (!el || !rel) return; var u = 'url("' + new URL(rel, document.baseURI).href + '")'; if (el.style.getPropertyValue("--w91-pic") !== u) el.style.setProperty("--w91-pic", u); }

  // ================= row 2: the playtest notice (look only; its words are the lead's ruling) =================
  function notice() { var n = document.querySelector("#notice .nt"); if (n && !n.classList.contains("k88-frame")) n.classList.add("k88-frame"); }

  // ================= row 5: Notices =================
  var NOTICE_TAB = "news";
  function notices() { var el = $("notices"); if (!el || el.classList.contains("w91") || !K()) return; el.classList.add("w91");
    var pan = el.querySelector(".npanel"), body = el.querySelector(".nbody"); if (!pan || !body) return;
    pan.classList.add("k88-frame");
    var map = {}, tabs = [];
    arr(body.querySelectorAll(":scope > details")).forEach(function (d) { var s = d.querySelector("summary"), t = s ? s.textContent.trim() : "";
      var id = d.classList.contains("rm99") ? "road" : /WHAT/i.test(t) ? "news" : /DEV/i.test(t) ? "dev" : /WELCOME/i.test(t) ? "welcome" : null; if (!id || map[id]) return;
      d.open = true; d.classList.add("w91np"); map[id] = d; d.addEventListener("toggle", function () { if (!d.open) d.open = true; }); });
    ["news", "road", "dev", "welcome"].forEach(function (id) { var d = map[id]; if (d) tabs.push({ id: id, label: d.querySelector("summary").textContent.trim() }); });
    if (!tabs.length) return;
    // the welcome: its line first, its paragraphs one press away; Read the playtest notice stays in view
    var wl = map.welcome, line = cut("notices.first.welcome"), more = cut("notices.buttons.welcome_more");
    if (wl && line && more && !wl.querySelector(".w91wfull")) { var full = document.createElement("div"); full.className = "w91wfull"; full.id = "w91wfull"; full.hidden = true;
      arr(wl.children).forEach(function (c) { if (c.tagName !== "SUMMARY" && !c.querySelector("#wNotice")) full.appendChild(c); });
      var keep = wl.querySelector("#wNotice"); keep = keep && keep.closest("p");
      wl.insertAdjacentHTML("beforeend", '<p class="w91wl">' + esc(line) + '</p><p><button type="button" class="ghost w91wmore" aria-expanded="false" aria-controls="w91wfull">' + esc(more) + "</button></p>");
      wl.appendChild(full); if (keep) wl.appendChild(keep);
      wl.querySelector(".w91wmore").addEventListener("click", function (e) { e.stopPropagation(); var b = e.currentTarget, op = full.hidden; full.hidden = !op; b.setAttribute("aria-expanded", String(op)); }); }
    // each notice a card: its title opens its body; the three newest open; one that lists rules is always whole
    ["news", "dev"].forEach(function (k) { var d = map[k]; if (!d) return;
      arr(d.querySelectorAll(".nent")).forEach(function (n, i) { var t = n.querySelector("p.nt"), ps = arr(n.querySelectorAll(":scope > p")).filter(function (p) { return p !== t; });
        n.classList.add("w91card"); if (!t || !ps.length) return;
        var rules = ps.some(function (p) { return /(^|<br>)\s*1\.\s/.test(p.innerHTML) && /<br>\s*2\.\s/.test(p.innerHTML); });
        if (rules) { n.classList.add("w91rules"); return; }
        var id = "w91nb" + k + i, b = document.createElement("button"); b.type = "button"; b.className = "w91nt"; b.setAttribute("aria-controls", id);
        while (t.firstChild) b.appendChild(t.firstChild); b.insertAdjacentHTML("beforeend", '<i class="w91ntw" aria-hidden="true"></i>'); t.appendChild(b);
        var bd = document.createElement("div"); bd.className = "w91nb"; bd.id = id; ps.forEach(function (p) { bd.appendChild(p); }); n.appendChild(bd);
        var set = function (open) { bd.hidden = !open; b.setAttribute("aria-expanded", String(open)); b.querySelector(".w91ntw").textContent = open ? own("notices.less") || "−" : own("notices.more") || "+"; n.classList.toggle("w91open", open); };
        set(i < 3 || !!n.querySelector(".nnew")); b.addEventListener("click", function (e) { e.stopPropagation(); set(bd.hidden); }); }); });
    var host = document.createElement("div"); host.className = "w91tabs"; pan.insertBefore(host, body);
    K().tabs(host, { label: (el.querySelector("#nTitle") || {}).textContent || "", tabs: tabs, panel: function (id) { return map[id]; }, start: map.road && (el.querySelector(".rm99new") || (map.road.classList && map.road.classList.contains("rm99new"))) && !(map.news && map.news.querySelector(".nnew")) ? "road" : map[NOTICE_TAB] ? NOTICE_TAB : tabs[0].id, onChange: function (id) { NOTICE_TAB = id; body.scrollTop = 0; } });
    }   // patches_99_x_notices.py (C-8): the tab last opened is kept

  // ================= the header of the cover's screens (rows 10, 11, 13): the kit's back plate and the screen's name =================
  var MINE = { play: "setup.title", train: "training.title", about: "" };
  function coverUp() { var cv = $("cover"); return !!(cv && cv.style.display !== "none"); }
  function header() { var cv = $("cover"), h = cv && cv.querySelector(".su-h"); if (!h || !coverUp()) return; var sc = cv.dataset.screen || "", st = h.querySelector(".w91st");
    var want = (sc === "play" && window.S99Setup && window.S99Setup.isOpen()) ? window.S99Setup.title() : MINE[sc] ? own(MINE[sc]) : ""; if (!want) { if (st && st.textContent) st.textContent = ""; return; }
    if (!st) { st = document.createElement("h2"); st.className = "w91st k88-title"; var bk = $("suBack"); if (bk) bk.after(st); else h.appendChild(st); }
    if (st.textContent !== want) st.textContent = want; }

  // ================= row 10: the Skirmish set-up =================
  function setup() { var cv = $("cover"); if (!cv || cv.dataset.screen !== "play" || !coverUp()) return; var body = $("suBody"); if (!body) return;
    arr(body.querySelectorAll(".forces")).forEach(function (f) { var on = f.querySelector(".force.on, .force[aria-pressed=true]"), side = f.classList.contains("bot") ? "bot" : "you";
      var nx = f.nextElementSibling, p = nx && nx.classList.contains("w91fl") ? nx : null;
      var txt = on ? [(on.querySelector(".fx-t b") || {}).textContent || "", (on.querySelector(".fx-t small") || {}).textContent || "", (on.querySelector(".fx-t em") || {}).textContent || ""] : null;
      if (!txt) { if (p) p.remove(); return; }
      var html = '<b class="w91fl-' + side + '">' + esc(txt[0]) + "</b> " + (txt[1] ? '<span class="w91box">' + esc(txt[1]) + "</span> " : "") + esc(txt[2]);
      if (!p) { p = document.createElement("p"); p.className = "w91fl"; p.setAttribute("aria-live", "polite"); f.after(p); }
      if (p.innerHTML !== html) p.innerHTML = html; }); }

  // ================= row 11: TRAINING =================
  function training() { var cv = $("cover"); if (!cv || cv.dataset.screen !== "train" || !coverUp()) return;
    var bt = document.querySelector("#suBody section.step.train"); if (bt && !bt.querySelector(".w91rank")) bt.insertAdjacentHTML("afterbegin", '<span class="w91rank" aria-hidden="true">' + pc("chev1") + "</span>");
    var ait = $("s83In"); if (!ait) return;
    if (!ait.querySelector(".w91rank")) ait.insertAdjacentHTML("afterbegin", '<span class="w91rank" aria-hidden="true">' + pc("chev2") + "</span>");
    var l = ait.querySelector(".lead2"), w = cut("training.first.ait"); if (l && w && !l.dataset.w91) { l.dataset.w91 = "1"; l.textContent = w; }
    var c = $("s84Count"), m = c && /(\d+)\D+(\d+)/.exec(c.textContent || ""), pct = m && +m[2] ? Math.round(100 * m[1] / m[2]) : 0;
    var bar = ait.querySelector(".w91bar"); if (c && !bar) { c.insertAdjacentHTML("afterend", '<div class="w91bar k88-bar" aria-hidden="true"><i></i></div>'); bar = ait.querySelector(".w91bar"); }
    if (bar) { var i = bar.querySelector("i"), ws = pct + "%"; if (i.style.width !== ws) i.style.width = ws; } }

  // ================= row 13: ABOUT =================
  var ABOUT_TAB = "game";
  function about() { var a = document.querySelector("#suBody article.about2"); if (!a || a.classList.contains("w91") || !K()) return; a.classList.add("w91");
    var h2 = a.querySelector("h2.mh2"), kids = arr(a.children), secs = [], cur = null;
    kids.forEach(function (c) { if (c === h2) return; if (c.tagName === "H3") { cur = { name: c.textContent.trim(), nodes: [c] }; secs.push(cur); } else if (cur) cur.nodes.push(c); });
    var tabsW = { game: cut("about.tabs.game"), credits: cut("about.tabs.credits"), build: cut("about.tabs.build") }; if (!tabsW.game || !tabsW.credits || !tabsW.build) { a.classList.remove("w91"); return; }
    var P = {}; ["game", "credits", "build"].forEach(function (k) { P[k] = document.createElement("div"); P[k].className = "w91ap w91ap-" + k; });
    var notice = null;
    secs.forEach(function (s) { var to = /^THE GAME$|^THE FILM$|^FEEDBACK$|^ABOUT THIS GAME$/.test(s.name) ? "game" : /^CREDITS$/.test(s.name) ? "credits" : /^THIS BUILD$|^PLAYTEST NOTICE$/.test(s.name) ? "build" : /^WELCOME$/.test(s.name) ? "cut" : "game";
      if (to === "cut") { s.nodes.forEach(function (n) { var nb = n.querySelector && n.querySelector("#wNotice"); if (nb) notice = n; else n.remove(); }); return; }   // the welcome is under the bell (cut.about, _moved); Read the playtest notice is kept
      if (s.name === "THE GAME") { s.nodes[0].classList.add("w91hide"); var p = s.nodes[1], g = cut("about.first.game"); if (p && p.tagName === "P" && g) p.textContent = g; }
      if (s.name === "THE FILM") { var cp = s.nodes.filter(function (n) { return n.classList && n.classList.contains("cap") && !n.id; })[0], f = cut("about.first.film"); if (cp && f) cp.textContent = f; }
      s.nodes.forEach(function (n) { P[to].appendChild(n); }); });
    if (notice) P.build.appendChild(notice);
    var host = document.createElement("div"); host.className = "w91tabs";
    if (h2) h2.after(host); else a.prepend(host);
    host.after(P.game, P.credits, P.build);
    K().tabs(host, { label: h2 ? h2.textContent : "", tabs: [{ id: "game", label: tabsW.game }, { id: "credits", label: tabsW.credits }, { id: "build", label: tabsW.build }], panel: function (id) { return P[id]; }, start: ABOUT_TAB, onChange: function (id) { ABOUT_TAB = id; } }); }

  // ================= rows 6, 7, 8 and 12: the screens drawn in the operation screens' overlay (#s7ops) =================
  function opsScreen(el) { if (el.querySelector(".s89, .s7start, .s83end")) return "";   // the briefing (89) and a drill's end are not this lane's
    if (el.querySelector(".s7in.s7play")) return "play"; if (el.querySelector(".s80ops")) return "ops";
    if (el.querySelector(".s83ms")) return "ait"; if (el.querySelector(".s83open")) return "aitopen"; if (el.querySelector(".s83close")) return "aitclose";
    if (el.querySelector('.s7ms [data-s7="order"], .s7ms .s7m.locked')) return "op"; return ""; }
  var LAST_OP = null;
  function ops() { var el = $("s7ops"); if (!el) return; var sc = el.hidden ? "" : opsScreen(el);
    if ((el.dataset.w91 || "") !== sc) { if (sc) el.dataset.w91 = sc; else delete el.dataset.w91; }
    if (!sc) { LAST_OP = null; return; }
    var O = window.S7OPS;
    if (sc === "play") arr(el.querySelectorAll(".s7c[data-s7]")).forEach(function (b) { var k = b.dataset.s7; if (!b.querySelector(".w91em")) b.insertAdjacentHTML("afterbegin", emb(k === "campaign" ? "campaign" : "skirmish"));
      setPic(b, k === "campaign" ? "menu/keyart_wide_2560.webp" : "terrain/desert.jpg"); });
    if (sc === "ops") { var all = (O && O.ops && O.ops()) || [];
      arr(el.querySelectorAll('.s80ops [data-s7="useop"]')).forEach(function (b) { var op = all[+b.dataset.op], ms = (op && op.missions) || [];
        if (!b.querySelector(".w91em")) b.insertAdjacentHTML("afterbegin", emb("op"));
        setPic(b, picOf(ms[0] && ms[0].terrain));
        var won = b.querySelector(".s80won"), m = won && /(\d+)\D+(\d+)/.exec(won.textContent || ""), pct = m && +m[2] ? Math.round(100 * m[1] / m[2]) : 0;
        var bar = b.querySelector(".w91bar"); if (won && !bar) { won.insertAdjacentHTML("afterend", '<span class="w91bar k88-bar" aria-hidden="true"><i></i></span>'); bar = b.querySelector(".w91bar"); }
        if (bar) { var i = bar.querySelector("i"); if (i.style.width !== pct + "%") i.style.width = pct + "%"; } }); }
    if (sc === "op") { var inn = el.querySelector(".s7in"), sit = own("operation.situation");
      if (inn && sit && !inn.querySelector(".w91sit")) { var ps = arr(inn.querySelectorAll(":scope > p")).filter(function (p) { return !p.classList.contains("s7tag"); });
        if (ps.length) { var d = document.createElement("details"); d.className = "w91sit"; d.innerHTML = "<summary>" + esc(sit) + "</summary>"; ps[0].before(d); ps.forEach(function (p) { d.appendChild(p); }); } }
      arr(el.querySelectorAll(".s7ms .s7m")).forEach(function (b) { var m = b.dataset.m && O && O.byId ? O.byId(b.dataset.m) : null; if (m) setPic(b, picOf(m.terrain)); });
      inView(el, "op:" + ((el.querySelector("#s7h") || {}).textContent || "")); }
    if (sc === "ait") { var L = (WD() && WD().cut && WD().cut.ait && WD().cut.ait.list) || {};
      arr(el.querySelectorAll('.s83ms [data-s83="drill"]')).forEach(function (b) { var mb = b.querySelector(".s7mb"), idea = mb && mb.querySelector(":scope > span"), sh = L[b.dataset.d];
        if (!mb || !idea || !sh || mb.querySelector(".w91short")) return; idea.classList.add("w91idea"); idea.insertAdjacentHTML("afterend", '<span class="w91short" aria-hidden="true">' + esc(sh) + "</span>"); });
      inView(el, "ait"); }
    if (sc !== "op" && sc !== "ait") LAST_OP = null; }
  // the next mission or drill (the lit card) in view when its screen opens, without moving the list again under the player's finger
  function inView(el, key) { if (LAST_OP === key) return; LAST_OP = key; var r = el.querySelector(".s7m.ready"), sc = el.querySelector(".s7scroll"); if (!r || !sc) return;
    var a = r.getBoundingClientRect(), b = sc.getBoundingClientRect(); if (a.bottom > b.bottom - 6) sc.scrollTop += a.bottom - b.bottom + 12; }

  // ================= row 14: Provide Feedback (look; the words are patches_91_wayin.py's) =================
  function feedback() { var s = $("send"); if (!s || s.style.display === "none") return; var sb = s.querySelector(".sb"); if (sb && !sb.classList.contains("w91")) sb.classList.add("w91");
    var h = sb && sb.querySelector("h3.t"); if (h && !h.classList.contains("k88-title")) h.classList.add("k88-title"); }

  // ================= the watcher: each screen dressed after it is drawn; every step is a no-op once done (no loop with the others) =================
  var queued = false;
  function all() { queued = false; try { notice(); } catch (e) { } try { notices(); } catch (e) { } try { header(); } catch (e) { } try { setup(); } catch (e) { } try { training(); } catch (e) { }
    try { about(); } catch (e) { } try { ops(); } catch (e) { } try { feedback(); } catch (e) { } }
  function soon() { if (queued) return; queued = true; Promise.resolve().then(all); }
  function watch() { if (!window.MutationObserver) return; new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "data-screen", "aria-pressed"] }); all(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  window.S91Wayin = { dress: all, words: WD, screen: function () { var el = $("s7ops"); return el && !el.hidden ? opsScreen(el) : ""; } };
})();
