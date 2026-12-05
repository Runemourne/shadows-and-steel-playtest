// Sprint 13, the menus, package K (ui-frontend, number 88; marks section 6, K3 and K4): SETTINGS as five tabs in look B, with a Controls tab.
// The page draws its Settings as before (battle.js showSettings); patches_88_settings.py calls S88Settings.build(el) at the end of that
// drawing, and this file sorts the page's own rows into the tabs. No control is redrawn: every switch is the page's own group of buttons
// (data-pref, aria-pressed) and every slider and box is the page's own, so each setting works and is kept in this browser exactly as
// before (ss.settings, ss.sound). A setting with three or more choices shows a stepper (‹ value ›) whose arrows press the page's own
// button for the next choice, which stays in the page, hidden.
//   - The tabs: Display, Sound, Gameplay and Accessibility are the page's own four headings; Controls is new (his five, marks K3).
//   - The chosen row's words (its one line) show beside the list on a desktop and under the row on a phone. The line is the words file's
//     (docs/plans/sprint13/words/menus_words.json, settings.<setting>.line, put in at stage time as window.S88_WORDS) when it has one,
//     else the page's own small print under that setting.
//   - Controls (K4): the words file's controls.touch[], controls.mouse[] and controls.keyboard[] when they are in; until then a plain list
//     (PLACEHOLDER below), the actions the proposal read from the page's input code.
//   - The tab last opened is kept while the page is open (not across a reload).
(function () {
  "use strict";
  var LAST = { tab: null };
  // the five tabs; the first four take their names from the page's own headings (h4), Controls is this file's one new word
  var TABS = [{ id: "display", h: /^display$/i, icon: "display" }, { id: "sound", h: /^sound$/i, icon: "sound" }, { id: "gameplay", h: /^gameplay$/i, icon: "gameplay" },
    { id: "access", h: /^accessibility$/i, icon: "access" }, { id: "controls", label: "Controls", icon: "controls" }];
  // the page's controls that are not a group of choices: their keys in the words file
  var IDKEY = { sMute: "mute", sFx: "fx", sMus: "music", sVox: "voices", sTipsAgain: "tipsAgain" };
  // K4: until the words file is in, a plain list (the proposal's legend, read from game/battle.js and game/input.js)
  var PLACEHOLDER = {
    touch: ["Tap a card: read it, and what it can do", "Drag a card to where it goes", "Tap a glowing card: choose it as the target", "Drag your Force Marker along the route", "Two fingers: cancel a drag; nothing is played"],
    mouse: ["Left button: as a tap; hold and move to drag", "Right button: cancel a drag or a target; on a card, read it"],
    keyboard: [{ keys: ["Tab"], does: "Move between controls" }, { keys: ["Enter", "Space"], does: "Press; on a card in your hand, read it" }, { keys: ["Esc"], does: "Back one step: close or cancel" }, { keys: ["←", "→"], does: "The card before or after, in the reader" }]
  };
  var HEAD = { touch: ["TOUCH", "hand"], mouse: ["MOUSE", "mouse"], keyboard: ["KEYBOARD", "keyboard"] };
  var esc = function (t) { return window.K88 ? K88.esc(t) : String(t || ""); };
  function words() { var w = window.S88_WORDS; return w && typeof w === "object" ? w : null; }
  function slug(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""); }
  function camel(t) { return slug(t).replace(/_([a-z0-9])/g, function (m, c) { return c.toUpperCase(); }); }
  function lineOf(key, label) { var w = words(), s = w && w.settings; if (!s || typeof s !== "object") return "";
    var e = s[key] || s[slug(label)] || s[camel(label)] || s[String(label || "").toLowerCase()]; if (typeof e === "string") return e; return e && typeof e.line === "string" ? e.line : ""; }
  function legend(kind) { var w = words(), c = w && w.controls, a = c && Array.isArray(c[kind]) && c[kind].length ? c[kind] : null; return { items: a || PLACEHOLDER[kind], from: a ? "words" : "placeholder" }; }

  // one item of the legend: a string ("Esc: Back one step") or an object ({keys|key|gesture|input|button, does|action|text|line})
  function item(kind, x) { var keys = [], act = "";
    if (typeof x === "string") { var m = /^(.{1,24}?):\s+(.+)$/.exec(x); if (kind === "keyboard" && m) { keys = m[1].split(/\s*(?:\/|,| or | and |\+)\s*/); act = m[2]; } else act = x; }
    else if (x && typeof x === "object") { var k = x.how || x.keys || x.key || x.gesture || x.input || x.button || x.press || ""; keys = Array.isArray(k) ? k : k ? [String(k)] : []; act = x.does || x.action || x.text || x.line || x.what || ""; }
    var g = "", all = (keys.join(" ") + " " + act);
    if (kind === "touch") g = /two fingers|second finger/i.test(all) ? "two" : /drag|swipe|slide|pull/i.test(all) ? "drag" : "tap";
    if (kind === "mouse") g = /right/i.test(all) ? "mouseR" : /left|click/i.test(all) ? "mouseL" : "mouse";
    // the words file's rows ({how, does}) are shown as written: the keyboard's "how" in one key cap, word for word
    var lead = kind === "keyboard" ? keys.map(function (k) { return '<span class="k88-key' + (k.length > 6 ? " s88-wide" : "") + '">' + esc(k) + "</span>"; }).join("") :
      K88.pc(g, "k88-glyph") + (keys.length ? '<span class="s88-kname">' + esc(keys.join(", ")) + "</span>" : "");
    return '<p class="k88-lrow"><span class="k88-keys">' + lead + '</span><span class="k88-act">' + esc(act) + "</span></p>"; }

  function controlsPanel() { var sec = document.createElement("section"); sec.className = "s88-ctl"; var from = [];
    sec.innerHTML = ["touch", "mouse", "keyboard"].map(function (k) { var L = legend(k); from.push(k + ":" + L.from);
      var w = words(), hd = w && w.controls && w.controls.headings && typeof w.controls.headings[k] === "string" ? w.controls.headings[k] : HEAD[k][0];
      return '<div class="k88-panel k88-frame k88-legend" data-s88legend="' + k + '"><p class="k88-lgh">' + K88.pc(HEAD[k][1]) + esc(hd) + "</p>" + L.items.map(function (x) { return item(k, x); }).join("") + "</div>"; }).join("");
    sec.dataset.from = from.join(" "); return sec; }

  // ---- one row of the page's Settings, put in the kit's form ----
  function dress(row, n) { var lab = row.querySelector(":scope > span"), sm = lab && lab.querySelector("small"), small = sm ? sm.textContent : ""; if (sm) sm.remove();
    var label = lab ? lab.textContent.trim() : "", seg = row.querySelector(".seg2[data-pref]"), ctl = row.querySelector("input[id], button[id]");
    var key = seg ? seg.dataset.pref : (ctl && IDKEY[ctl.id]) || slug(label);
    row.classList.add("k88-row"); row.dataset.s88 = key; if (lab) lab.classList.add("k88-lab");
    var choices = [];
    if (seg) { var bs = Array.prototype.slice.call(seg.querySelectorAll("button[data-v]")); choices = bs.map(function (b) { return b.textContent; });
      seg.setAttribute("role", "group"); seg.setAttribute("aria-label", label);
      if (bs.length >= 3) { seg.classList.add("s88-hid");
        var st = K88.stepper({ label: label, values: bs.map(function (b) { return [JSON.parse(b.dataset.v), b.textContent]; }),
          get: function () { var on = seg.querySelector('button[aria-pressed="true"]') || bs[0]; return JSON.parse(on.dataset.v); },
          set: function (v) { var b = bs.filter(function (x) { return x.dataset.v === JSON.stringify(v); })[0]; if (b) b.click(); } });
        seg.after(st.el); row.s88refresh = st.refresh; }
      else seg.classList.add("k88-switch"); }
    if (ctl && ctl.id === "sTipsAgain") ctl.classList.add("k88-btn");
    var line = lineOf(key, label) || small, dl = document.createElement("p"); dl.className = "k88-dline"; dl.id = "s88d_" + n; dl.textContent = line; row.appendChild(dl);
    // the chosen option's own line (the words file's settings.<setting>.options), by the option's value, else by its place
    var opts = entryOf(key, label).options, ol = null, optLine = function () { if (!seg || !opts || typeof opts !== "object") return "";
      var bs = Array.prototype.slice.call(seg.querySelectorAll("button[data-v]")), on = seg.querySelector('button[aria-pressed="true"]'), i = bs.indexOf(on), v = on ? JSON.parse(on.dataset.v) : null, ks = Object.keys(opts);
      var o = typeof v === "string" && typeof opts[v] === "string" ? opts[v] : ks.length === bs.length && i >= 0 ? opts[ks[i]] : ""; return typeof o === "string" ? o : ""; };
    if (optLine() || (opts && seg)) { ol = document.createElement("p"); ol.className = "k88-dline s88-optl"; ol.id = "s88o_" + n; row.appendChild(ol); }
    var ids = dl.id + (ol ? " " + ol.id : "");
    Array.prototype.forEach.call(row.querySelectorAll("button, input"), function (c) { c.setAttribute("aria-describedby", ids); });
    var d = { row: row, key: key, label: label, line: line, choices: choices, optLine: optLine, from: lineOf(key, label) ? "words" : small ? "page" : "none" };
    d.refresh = function () { if (ol) ol.textContent = optLine(); };
    d.refresh(); return d; }
  function entryOf(key, label) { var w = words(), s = w && w.settings, e = s && (s[key] || s[slug(label)] || s[camel(label)]); return e && typeof e === "object" ? e : {}; }
  // the words file may name the tab a setting belongs on (settings.<setting>.tab); the page's own heading otherwise
  var TABOF = { display: "display", sound: "sound", gameplay: "gameplay", accessibility: "access", access: "access" };

  function build(el) { if (!el || !window.K88) return; var sb = el.querySelector(".sb"); if (!sb || sb.classList.contains("s88-sb")) return;
    el.classList.add("s88", "k88-scene"); sb.classList.add("s88-sb");
    var head = sb.querySelector(".shead"), x = head && head.querySelector("#setX"), h3 = sb.querySelector(":scope > h3"), hint = sb.querySelector(":scope > p.hint");
    if (x) x.classList.add("k88-back"); if (head && h3) { h3.classList.add("s88-h"); head.appendChild(h3); }
    // the page's rows, by their heading
    var groups = {}, cur = null, n = 0, info = {};
    Array.prototype.slice.call(sb.children).forEach(function (c) {
      if (c.tagName === "H4") { var t = TABS.filter(function (T) { return T.h && T.h.test(c.textContent.trim()); })[0]; cur = t ? t.id : null; if (t) { t.label = c.textContent.trim(); if (!groups[cur]) groups[cur] = []; } c.remove(); return; }
      if (cur && c.classList.contains("row")) { var d = dress(c, n++), to = TABOF[entryOf(d.key, d.label).tab] || cur; if (!groups[to]) groups[to] = []; groups[to].push(d); info[d.key] = d; } });
    // the tabs' names: the words file's (settings.tabs), else the page's own headings
    var WT = (words() && words().settings && words().settings.tabs) || {};
    TABS.forEach(function (T) { var w = WT[T.id === "access" ? "accessibility" : T.id]; if (typeof w === "string" && w) T.label = w; });
    var tabs = TABS.filter(function (T) { return T.id === "controls" || groups[T.id]; }), panels = {};
    var wrap = document.createElement("div"); wrap.className = "s88-wrap";
    tabs.forEach(function (T) { var sec;
      if (T.id === "controls") sec = controlsPanel();
      else { sec = document.createElement("section"); sec.className = "s88-body";
        var list = document.createElement("div"); list.className = "k88-panel k88-frame s88-list"; list.innerHTML = K88.pc("metre", "s88-metre");
        groups[T.id].forEach(function (d) { list.appendChild(d.row); });
        var pane = document.createElement("aside"); pane.className = "k88-panel k88-desc"; pane.setAttribute("aria-hidden", "true");   // the same words are each control's description (aria-describedby)
        pane.innerHTML = '<h2></h2><p class="s88-line"></p><p class="k88-choices"></p><p class="s88-opt"></p>';
        sec.appendChild(list); sec.appendChild(pane);
        var choose = function (d) { groups[T.id].forEach(function (e) { e.row.classList.toggle("k88-sel", e === d); }); pane.s88d = d;
          pane.querySelector("h2").textContent = d.label; pane.querySelector(".s88-line").textContent = d.line; pane.querySelector(".k88-choices").textContent = d.choices.join(" · "); pane.querySelector(".s88-opt").textContent = d.optLine(); };
        pane.s88choose = choose;
        // a row is chosen by a press once it has landed (click), or by the keyboard's focus; never on pointerdown, because choosing a row
        // opens its words under it on a phone and closes the last row's, which would move the button under a finger mid-tap
        groups[T.id].forEach(function (d) { d.row.addEventListener("click", function () { if (!d.row.classList.contains("k88-sel")) choose(d); });
          d.row.addEventListener("focusin", function (e) { var kb = false; try { kb = e.target.matches(":focus-visible"); } catch (x) { } if (kb && !d.row.classList.contains("k88-sel")) choose(d); }); });
        if (groups[T.id].length) choose(groups[T.id][0]); }
      panels[T.id] = sec; wrap.appendChild(sec); });
    var tb = document.createElement("div"); tb.className = "s88-tabhost"; sb.appendChild(tb); sb.appendChild(wrap); if (hint) sb.appendChild(hint);
    var t = K88.tabs(tb, { label: "Settings groups", tabs: tabs.map(function (T) { return { id: T.id, label: T.label || T.id, icon: T.icon }; }), panel: function (id) { return panels[id]; },
      start: LAST.tab, onChange: function (id) { LAST.tab = id; } });
    LAST.tab = t.current();
    // a stepper reads its value back after any press inside Settings (the page's own handler runs first)
    if (!el.s88click) { el.s88click = true; el.addEventListener("click", function () { Array.prototype.forEach.call(el.querySelectorAll(".k88-row"), function (r) { if (r.s88refresh) r.s88refresh(); });
      var L = S88.last; if (L) Object.keys(L.rows).forEach(function (k) { L.rows[k].refresh(); });
      Array.prototype.forEach.call(el.querySelectorAll(".k88-desc"), function (p) { if (p.s88d) p.s88choose(p.s88d); }); }); }
    S88.last = { tabs: tabs.map(function (T) { return T.id; }), rows: info, controls: (panels.controls && panels.controls.dataset.from) || "", api: t };
  }
  var S88 = { build: build, last: null, tab: function () { return LAST.tab; }, placeholder: PLACEHOLDER };
  window.S88Settings = S88;
})();
