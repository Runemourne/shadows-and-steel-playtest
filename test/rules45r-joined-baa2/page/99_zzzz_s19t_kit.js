/* Sprint 19, package MB1 (ui-frontend, number 99_zzzz_s19t): the new menus' shared kit. How to use it, on one page:
   docs/plans/sprint19/build/s19t_runs/Menu_Kit_How_To_v0.1.md. The look is menu batch 1 as the lead approved it (drafts entry CF), with the
   24 changes of docs/plans/sprint19/menu_flow/Menu_Batch_1_Reply_v0.1.md.

   The switch: ?newmenus=1 (?newmenus=0 turns it off; kept on the device as "ss.newmenus"). Off unless set, and then nothing here acts: no
   class, no element, no listener's effect. On, KM.on() is true only while the window is wider than it is high: an upright phone keeps today's menus
   (entry AS, 5). While it is true <html> carries km-on, km-ph (under 500 high: a phone sideways) and the sizes below.

   window.KM:
     on()              the switch is set and the window is wide
     wanted            the switch is set
     esc(text)         text made safe for HTML
     icon(name)        a line icon, 24 by 24: manual, bell, feedback, about, settings, quit
     btn(o)            a button's HTML: { label, kind: "gold" | "quiet", id, cls, data: { go: "train" }, off: true, desc: "id" }
     iconBtn(o)        an icon over its label, for the row at the top right: { icon, label, id, data, count, aria }
     tag(text, kind)   a small flag: kind "gold" or "blue"
     emblem(result)    the star emblem: "victory", "defeat", "draw", "laurel"
     card(o)           a card over the screen, with its focus kept inside: see its own note
     over(el)          true when something inside el does not fit it (words cut off, or taller than its box)
     change(fn)        fn(on) is called when the window turns or changes size (and when the text size changes)
     sfx()             the page's own press sound */
(function () {
  "use strict";
  var DE = document.documentElement, KEY = "ss.newmenus", HEAR = [], LAST = "";
  function read() { var m = /[?&]newmenus=([01])(?:&|$)/.exec(location.search || ""), w = m ? m[1] : null; try { if (w !== null) localStorage.setItem(KEY, w); else w = localStorage.getItem(KEY); } catch (e) { } return w === "1"; }
  var WANT = read();
  function wide() { return innerWidth > innerHeight; }
  function on() { return WANT && wide(); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sfx() { try { window.S45_IN.SFX.select(); } catch (e) { } }

  // ---- the sizes: --km-u scales a wide screen (1 at 1366 by 768); a phone is always 1. --km-w keeps the content within 2.1 times the height ----
  function size() {
    if (!WANT) return; var o = on(), ph = innerHeight < 500, u = ph ? 1 : Math.max(.8, Math.min(2.2, innerWidth / 1366, innerHeight / 768));
    DE.classList.toggle("km-on", o); DE.classList.toggle("km-ph", o && ph);
    if (o) { DE.style.setProperty("--km-u", u.toFixed(3)); DE.style.setProperty("--km-w", (ph ? innerWidth : Math.min(innerWidth, innerHeight * 2.1)).toFixed(0) + "px"); }
    var k = [o, innerWidth, innerHeight, DE.style.getPropertyValue("--tsz")].join(); if (k === LAST) return; LAST = k;
    HEAR.forEach(function (f) { try { f(o); } catch (e) { try { console.warn("KM.change", e); } catch (x) { } } });
  }
  function typing() { var a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(range|checkbox|radio|button)$/.test(a.type)); }   // a phone's keyboard makes an upright window look wide
  if (WANT) { size(); addEventListener("resize", function () { if (!typing()) size(); }); new MutationObserver(size).observe(DE, { attributes: true, attributeFilter: ["style"] }); }

  // ---- the pieces ----
  var P = function (d) { return '<svg class="km-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square">' + d + "</svg>"; };
  var ICON = {
    manual: P('<path d="M5 3h14v18H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12"/>'),
    bell: P('<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>'),
    feedback: P('<path d="M4 4h16v12H10l-5 4v-4H4z"/>'),
    about: P('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>'),
    settings: P('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'),
    quit: P('<path d="M12 3v9M7 6.2a8 8 0 1 0 10 0"/>')
  };
  function attrs(o) { var d = o.data || {}; return (o.id ? ' id="' + esc(o.id) + '"' : "") + Object.keys(d).map(function (k) { return " data-" + k + '="' + esc(d[k]) + '"'; }).join("") + (o.aria ? ' aria-label="' + esc(o.aria) + '"' : "") + (o.desc ? ' aria-describedby="' + esc(o.desc) + '"' : "") + (o.off ? " disabled" : ""); }
  function btn(o) { return '<button type="button" class="km-btn km-' + (o.kind || "quiet") + (o.cls ? " " + o.cls : "") + '"' + attrs(o) + "><span>" + esc(o.label) + "</span></button>"; }
  function iconBtn(o) { return '<button type="button" class="km-btn km-quiet km-icon' + (o.cls ? " " + o.cls : "") + '"' + attrs(o) + ">" + (ICON[o.icon] || "") + "<span>" + esc(o.label) + "</span>" + (o.count ? '<b class="km-count cnt" aria-hidden="true">' + esc(o.count) + "</b>" : "") + "</button>"; }
  function tag(t, kind) { return '<span class="km-tag km-' + (kind || "gold") + '">' + esc(t) + "</span>"; }
  function emblem(r) { return '<i class="km-emblem" data-r="' + esc(r) + '" aria-hidden="true"></i>'; }

  // does everything inside el fit? words cut at a side, or a part taller than its box (a part that scrolls on purpose carries data-km-scroll)
  function over(el) {
    if (!el) return false; var R = el.getBoundingClientRect(), bad = el.scrollWidth > el.clientWidth + 1;
    if (!bad) Array.prototype.some.call(el.querySelectorAll("*"), function (e) { if (e.closest("svg, .km-sr, .km-art") || !e.getClientRects().length) return false; var r = e.getBoundingClientRect(); if (e.closest("[data-km-scroll]")) return (bad = e.closest("[data-km-scroll]").scrollHeight > e.closest("[data-km-scroll]").clientHeight + 1);
      return (bad = r.left < R.left - 1 || r.right > R.right + 1 || r.top < R.top - 1 || r.bottom > R.bottom + 1 || (e.clientWidth && e.scrollWidth > e.clientWidth + 1)); });
    return bad; }

  // ---- a card over the screen: { id, titleId, title, html, buttons: [btn options, with act: function], host, under, esc: function, focus: "id" } ----
  // The last button is the main one, at the right. Escape does esc(), else nothing. Closing gives the focus back to where it was.
  // card.close() takes it away. A button without act is left to whoever listens for its id.
  function card(o) {
    var was = document.activeElement, w = document.createElement("div"), tid = o.titleId || (o.id || "km") + "T"; w.className = "km km-over"; if (o.id) w.id = o.id;
    w.innerHTML = '<div class="km-card km-glass" role="dialog" aria-modal="true" aria-labelledby="' + esc(tid) + '"><h2 class="km-h" id="' + esc(tid) + '">' + esc(o.title) + '</h2><div class="km-text" tabindex="0" data-km-scroll>' + (o.html || "") + '</div><div class="km-acts">' + (o.buttons || []).map(btn).join("") + "</div></div>";
    var bs = Array.prototype.slice.call(w.querySelectorAll(".km-acts button")), shut = function () { if (!w.parentNode) return; w.remove(); try { if (was && was.isConnected) was.focus({ preventScroll: true }); } catch (e) { } };
    bs.forEach(function (b, i) { var a = o.buttons[i].act; if (a) b.addEventListener("click", function (e) { e.stopPropagation(); sfx(); a(shut); }); });
    w.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (o.esc) o.esc(shut); return; }
      if (e.key !== "Tab") return; var f = [w.querySelector(".km-text")].concat(bs).filter(function (x) { return !x.disabled && (x.tagName === "BUTTON" || x.scrollHeight > x.clientHeight + 1 || x.querySelector("a, button")); }), i = f.indexOf(document.activeElement);
      e.preventDefault(); if (f.length) f[(i + (e.shiftKey ? f.length - 1 : 1) + (i < 0 && e.shiftKey ? 1 : 0)) % f.length].focus(); });
    (o.host || document.body).appendChild(w); var f0 = o.focus && document.getElementById(o.focus); try { (f0 || bs[bs.length - 1]).focus({ preventScroll: true }); } catch (e) { }
    w.close = shut; return w; }

  window.KM = { wanted: WANT, on: on, esc: esc, sfx: sfx, icon: function (n) { return ICON[n] || ""; }, btn: btn, iconBtn: iconBtn, tag: tag, emblem: emblem, over: over, card: card, change: function (f) { HEAR.push(f); } };
})();
