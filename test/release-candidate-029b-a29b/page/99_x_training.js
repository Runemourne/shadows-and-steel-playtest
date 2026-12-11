// Sprint 16, package 6b, TRAINING with the AIT as one screen (ui-frontend, number 99_x; marks docs/plans/sprint16/build_marks.md, C-1 to
// C-9 and T-1 to T-9; sketch 1, docs/plans/sprint16/sketches/). Today a new player crosses three screens to reach a drill (TRAINING, the
// AIT's opening page, the AIT's list). Here TRAINING is one screen with two tabs, BASIC TRAINING and AIT, under the page's own back plate
// and title (page/91_wayin.js):
//   BASIC TRAINING  the page's own line, its status line, the six lessons as rows (a tick on each once it is finished on this device),
//                   Read the Field Manual, and the page's own Start Basic Training (#pgo) lit at the foot.
//   AIT             one line, "{done} of 8 done" with a bar, the eight drills in one column (number, name, its idea from campaign/ait.json,
//                   a tick on a drill that is done, Next on the next one), then the AIT's full name folded over its old opening page, and
//                   the way on to the campaign (page/83_ait.js's own section). A tap on a drill chooses it and shows its idea whole; the
//                   lit button at the foot starts the chosen drill (page/83_ait.js's own start, data-s83="drill"). With all eight done
//                   it opens the campaign's first mission as the AIT's closing page does (data-s83="campaign").
// The screen is the page's (battle.js trainBody, with page/83_ait.js's sections), laid out again after each drawing: every id, class and
// data- name the page, the add-ons and the older proofs use stays in the page (the sections are hidden, their buttons moved, never
// renamed). page/83_ait.js's AIT list now opens this screen on its AIT tab (patches_99_x_training.py), so every way back from a drill lands
// here. Which tab opens (T-5): BASIC TRAINING until Basic Training is finished on this device, then AIT; after that the tab last opened
// (ss.x99t.tab). A lesson of Basic Training left before its end (Abandon game) comes back to this screen on its tab (T-7).
(function () {
  "use strict";
  // ---- the words (menus_words.json, part "training", word for word; each drill's line is its idea in campaign/ait.json) ----
  var X = {
    tabs: { basic: "Basic Training", ait: "AIT" },
    line: "Eight short drills. Each teaches one idea.",
    count: "{done} of 8 done",
    next: "Next",
    go: "Start drill {n}",
    done: "Done",                                  // today's word on a done drill (page/83_ait.js), read by a screen reader
    full: "Advanced Individual Training",           // today's words under AIT; here the fold over the AIT's old opening page
    allDone: "Play Mission {n}: {title}",          // the lane's own (all eight done), for the second reader
    label: "Training",
    // each drill's line on the list: "today" is the line today's AIT list shows under each drill (docs/plans/sprint13/words/
    // menus_words.json, cut.ait.list, the sketch's lines), with the drill's whole idea (campaign/ait.json) on the chosen drill; "idea"
    // puts the whole idea on every row (it does not fit one screen: hand-back, T-3 and T-9)
    rowLine: "today"
  };
  var KEY = "ss.x99t.tab", TAB = null, CHOSEN = null, EXP = null, FROM = null, GONE = false, OVER = false, K = null, WANT = false;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function A() { return window.S83Ait || null; }
  function book() { var a = A(); return (a && a.book && a.book()) || null; }
  function drills() { var b = book(); return (b && b.drills) || []; }
  function doneList() { var a = A(); try { return (a && a.done && a.done()) || []; } catch (e) { return []; } }
  function trained() { try { return !!localStorage.getItem("ss.trained"); } catch (e) { return false; } }
  function nextIdx() { var dn = doneList(), ds = drills(); for (var i = 0; i < ds.length; i++) if (dn.indexOf(ds[i].id) < 0) return i; return -1; }
  function setText(e, t) { if (e && e.textContent !== t) e.textContent = t; }
  function setAttr(e, k, v) { if (e && e.getAttribute(k) !== v) e.setAttribute(k, v); }
  // a hyphened word ("H-Hour") drawn in a span that does not break, so it never splits at its hyphen; the words themselves are unchanged
  function nw(s) { return esc(s).replace(/[^\s<>]*\w-\w[^\s<>]*/g, function (w) { return '<span class="x99nw">' + w + "</span>"; }); }
  function frag(h) { var t = document.createElement("template"); t.innerHTML = h; return t.content.firstElementChild; }
  function short(d) { if (X.rowLine !== "today") return ""; var w = window.S91_WORDS, l = w && w.cut && w.cut.ait && w.cut.ait.list; return (l && typeof l[d.id] === "string") ? l[d.id] : ""; }

  // ---- T-5: which tab opens ----
  function stored() { try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && typeof v === "object" ? v : null; } catch (e) { return null; } }
  function keep(tab) { TAB = tab; try { localStorage.setItem(KEY, JSON.stringify({ tab: tab, trained: trained() })); } catch (e) { } }
  function pick() { var s = stored(), t = trained(); if (!s || (s.tab !== "basic" && s.tab !== "ait")) return t ? "ait" : "basic";
    if (t && !s.trained) return "ait";   // Basic Training was finished since: the AIT, once
    return s.tab; }

  // ---- the screen, built once per drawing of the page's Training screen ----
  function on() { var cv = $("cover"); return !!(cv && cv.dataset.screen === "train" && cv.style.display !== "none" && $("suBody") && document.querySelector("#suBody section.step.train") && book() && drills().length && $("s83In") && window.K88); }
  function build() { var body = $("suBody"), sec = body.querySelector("section.step.train");
    var lead = sec.querySelector(".lead2"), hint = sec.querySelector(".hint"), les = Array.prototype.map.call(sec.querySelectorAll("ol.tl > li"), function (li) { return li.textContent; });
    var box = frag('<div class="x99t" id="x99t" role="region" aria-label="' + esc(X.label) + '"><div class="x99tabs"></div>' +
      '<div class="x99p" id="x99pBasic"><div class="x99top"><p class="x99line">' + esc(lead ? lead.textContent : "") + '</p></div>' +
        '<p class="x99st" id="x99bSt">' + esc(hint ? hint.textContent : "") + '</p>' +
        '<ol class="x99rows x99les">' + les.map(function (t, i) { return '<li class="x99row"><span class="x99n" aria-hidden="true">' + (i + 1) + '</span><span class="x99b"><b>' + nw(t) + '</b></span><span class="x99tk" aria-hidden="true">✓</span><span class="x99sr"></span></li>'; }).join("") + "</ol>" +
        '<p class="x99fm"></p></div>' +
      '<div class="x99p" id="x99pAit"><div class="x99top"><p class="x99line">' + esc(X.line) + '</p><p class="x99cnt" id="x99Cnt"></p></div>' +
        '<div class="x99bar k88-bar" aria-hidden="true"><i></i></div>' +
        '<ol class="x99rows x99drills" aria-label="' + esc(X.tabs.ait) + '">' + drills().map(function (d, i) { var s = short(d);
          return '<li><button type="button" class="x99d" data-x99d="' + esc(d.id) + '" aria-pressed="false"><span class="x99n" aria-hidden="true">' + (i + 1) + '</span><span class="x99b"><b>' + esc(d.title) + "</b>" +
            (s ? '<span class="x99s" aria-hidden="true">' + esc(s) + "</span>" : "") + '<span class="x99i' + (s ? " x99hid" : "") + '">' + esc(d.idea) + '</span></span><span class="x99mk" aria-hidden="true"></span><span class="x99sr"></span></button></li>'; }).join("") + "</ol>" +
        '<div class="x99fold"><button type="button" class="x99fb" id="x99Fb" aria-expanded="false" aria-controls="x99Open">' + esc(X.full) + '<i aria-hidden="true"></i></button>' +
          '<div class="x99open" id="x99Open" hidden>' + (book().opening || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div></div></div>" +
      '<div class="x99foot"><span class="x99gB"></span><button type="button" class="big x99go" id="x99Go"></button></div></div>');
    // the page's own buttons, moved (never renamed): Start Basic Training to the foot, Read the Field Manual under the lessons
    var pg = $("pgo"), fm = $("tFM");
    if (pg) box.querySelector(".x99gB").replaceWith(pg); else box.querySelector(".x99gB").remove();
    if (fm) box.querySelector(".x99fm").appendChild(fm);
    // the way on to the campaign (page/83_ait.js's own section) after the fold
    var nx = $("s84Next"); if (nx) box.querySelector("#x99pAit").appendChild(nx);
    var pB = box.querySelector("#x99pBasic"), pA = box.querySelector("#x99pAit");   // the kit gives each panel its own id (K88.tabs)
    body.appendChild(box); body.classList.add("x99on"); K = null; TAB = pick();
    K = window.K88.tabs(box.querySelector(".x99tabs"), { label: X.label, tabs: [{ id: "basic", label: X.tabs.basic }, { id: "ait", label: X.tabs.ait }],
      panel: function (id) { return id === "basic" ? pB : pA; }, start: TAB, onChange: function (id) { keep(id); sync(); } });
    keep(K.current()); CHOSEN = null; EXP = null; }

  // ---- brought up to date (the count, the ticks, the chosen drill, the lit button); a no-op when nothing changed ----
  function sync() { var box = $("x99t"); if (!box) return;
    var ds = drills(), dn = doneList(), ni = nextIdx(), n = ds.filter(function (d) { return dn.indexOf(d.id) >= 0; }).length, tab = K ? K.current() : TAB;
    if (CHOSEN == null || !ds.some(function (d) { return d.id === CHOSEN; })) CHOSEN = ni >= 0 ? ds[ni].id : "";
    setText($("x99Cnt"), X.count.replace("{done}", n));
    var bar = box.querySelector(".x99bar > i"), w = Math.round(100 * n / (ds.length || 1)) + "%"; if (bar && bar.style.width !== w) bar.style.width = w;
    Array.prototype.forEach.call(box.querySelectorAll(".x99d"), function (b, i) { var id = b.dataset.x99d, d = dn.indexOf(id) >= 0, nxt = i === ni, ch = id === CHOSEN;
      b.classList.toggle("x99done", d); b.classList.toggle("x99next", nxt); b.classList.toggle("x99ch", ch); b.classList.toggle("x99x", id === EXP); setAttr(b, "aria-pressed", String(ch));
      setText(b.querySelector(".x99mk"), d ? "✓" : nxt ? X.next : ""); setText(b.querySelector(".x99sr"), d ? X.done : ""); });
    var tr = trained();
    Array.prototype.forEach.call(box.querySelectorAll(".x99les > li"), function (li) { li.classList.toggle("x99done", tr); setText(li.querySelector(".x99sr"), tr ? X.done : ""); });
    var go = $("x99Go"), pg = $("pgo"), ci = ds.map(function (d) { return d.id; }).indexOf(CHOSEN);
    if (go) { var b = window.S83Ait && S83Ait.berm && S83Ait.berm();
      if (ci >= 0) { setAttr(go, "data-s83", "drill"); setAttr(go, "data-d", CHOSEN); setText(go, X.go.replace("{n}", ci + 1)); }
      else if (b) { setAttr(go, "data-s83", "campaign"); go.removeAttribute("data-d"); setText(go, X.allDone.replace("{n}", b.m.number).replace("{title}", b.m.title)); }
      go.hidden = tab !== "ait"; }
    if (pg) { pg.hidden = tab !== "basic"; }
    if (box.dataset.x99tab !== (tab || "")) box.dataset.x99tab = tab || ""; }

  // FROM (a lesson started from the BASIC TRAINING tab) is spent once TRAINING is drawn again after the table was shown: the page itself
  // brings a lesson left by Abandon game back to TRAINING without drawing the Main Menu, and a FROM left standing then sent the next
  // "‹ Main Menu" back to TRAINING (Sprint 16 p6c, C-8)
  function dress() { var cv = $("cover"); if (FROM && cv && cv.style.display === "none") GONE = true;
    if (!on()) return; if (FROM && GONE) { FROM = null; GONE = false; } if (!$("x99t")) build(); sync(); if (WANT) landAit(); }

  // ---- the AIT's list, asked for by page/83_ait.js (the end of a drill, Abandon game, ‹ AIT list): this screen on its AIT tab ----
  function showAit() { var el = $("s7ops"); if (el) { el.hidden = true; el.innerHTML = ""; }
    var cv = $("cover"); if (!cv || cv.dataset.screen !== "train") { var host = $("suBody"); if (!host) return false;
      var t = document.createElement("button"); t.dataset.go = "train"; t.hidden = true; host.appendChild(t); t.click(); if (t.parentNode) t.remove(); }
    CHOSEN = null; EXP = null; keep("ait"); WANT = true; dress();
    // Sprint 16 (p6d): the page draws TRAINING at once, but page/83_ait.js adds its section (#s83In) to it a moment later, so the screen
    // may not be built yet. Then the call is still this screen's (it is finished in dress()): answering "no" here let page/83_ait.js draw
    // its old list in its overlay over TRAINING, and that list stayed on top after "AIT list" at a drill's end
    var cv2 = $("cover"); return !!$("x99t") || !!(cv2 && cv2.dataset.screen === "train" && book() && window.K88); }
  function landAit() { WANT = false; if (K) K.select("ait"); sync();
    var o = $("s7ops"); if (o && !o.hidden && o.querySelector(".s83ms, .s83open")) { o.hidden = true; o.innerHTML = ""; }   // page/83_ait.js's old list, never over this screen
    try { var c = $("cover"); if (c) c.scrollTop = 0; var f = $("x99Go"); if (f) f.focus({ preventScroll: true }); } catch (e) { } }

  // ---- presses: a drill chooses it; the fold opens and shuts ----
  document.addEventListener("click", function (e) { var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var d = t.closest(".x99d"); if (d && $("x99t") && $("x99t").contains(d)) { var id = d.dataset.x99d; EXP = (CHOSEN === id && EXP === id) ? null : id; CHOSEN = id; sync(); return; }
    var f = t.closest("#x99Fb"); if (f) { var p = $("x99Open"), o = p.hidden; p.hidden = !o; f.setAttribute("aria-expanded", String(o)); return; }
    // only a player's own press of Start Basic Training: page/83_ait.js starts every drill by a click of its own on #pgo (startDrill), and
    // that click once marked the drill as a lesson of Basic Training, so the drill's end ("AIT list") sent the player to the BASIC
    // TRAINING tab (Sprint 16 p6d)
    if (e.isTrusted && t.closest("#pgo") && $("x99t")) { FROM = "basic"; GONE = false; OVER = false; } });

  // ---- T-7: a lesson of Basic Training left before its end comes back to TRAINING on its tab; its end's own buttons say where they go ----
  if (window.SSHooks) {
    SSHooks.on("start", function (d) { var r = (d && d.request) || {}; if (!(FROM === "basic" && r.tutorial && !r.ait)) FROM = null; OVER = false; });
    SSHooks.on("over", function () { OVER = true; });
    SSHooks.on("menu", function () { var f = FROM; FROM = null; if (f !== "basic" || OVER) return;
      setTimeout(function () { var host = $("suBody"); if (!host) return; keep("basic"); var t = document.createElement("button"); t.dataset.go = "train"; t.hidden = true; host.appendChild(t); t.click(); if (t.parentNode) t.remove(); }, 0); });
  }

  var queued = false;
  function soon() { if (queued) return; queued = true; Promise.resolve().then(function () { queued = false; try { dress(); } catch (e) { } }); }
  function watch() { try { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); } catch (e) { } soon(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  window.X99Training = { showAit: showAit, tab: function () { return K ? K.current() : TAB; }, chosen: function () { return CHOSEN; }, from: function () { return FROM; }, words: X, pick: pick };
})();
