// Sprint 10, second part (ui-frontend, number 81; marks section 37, Q1 to Q3): the page says how a game ends and who is ahead.
//   - Q1: at the start of every round of a mission or a Skirmish against the bot (not Basic Training, not a watched game), a short
//     panel under the top bar says when the game ends and how it is decided then, with both sides' Homefront and who leads. The page
//     holds that frame 3 seconds (the frame hook's wait); the panel goes after 6 seconds or a tap, and at once when a question is
//     shown under it (it never covers a question that waits for an answer).
//   - Q2: the round label ("R1/4", "ROUND 1 OF 4") opens the same words, and closes them again (touch, mouse, Enter or Space; Escape).
//   - Q3: opened that way, it also names the three ways a game ends sooner (the engine's check_for_the_end; Rulebook 3.6.5, How to Win).
// Every number comes from the engine's state as the page shows it (the frame's view, else SS.G.view): the round, the last round and
// both Homefronts. The words are this file's (E below), listed in the hand-back for the reader.
(function () {
  "use strict";
  var E = {
    ends: "Ends after round {last}: more Homefront wins; a tie draws.",
    last: "Last round: after it, more Homefront wins; a tie draws.",
    score: "You {you}, enemy {bot}: {lead}.",
    lead: { you: "you lead", bot: "the enemy leads", level: "level" },
    sooner: "It ends sooner, at the end of any round, when a side:",
    ways: ["has 0 or less Homefront (Homefront collapse);", "has every Base devastated (Devastation);", "has its Force Marker forced off its home edge (Supremacy)."],
    ways_end: "That side loses. Both at once: more Homefront wins; a tie draws.",
    close: "Tap to close."
  };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function G() { return window.SS && window.SS.G; }
  function playing() { var g = G(), i = g && g.info; return !!(i && !i.tutorial && !i.spectate && !g.over); }
  function words(v) { if (!v || !v.you || !v.bot) return null;
    var y = +v.you.hf, b = +v.bot.hf, last = +v.last, r = +v.round;
    return { ends: r >= last ? E.last : E.ends.replace("{last}", last),
      score: E.score.replace("{you}", y).replace("{bot}", b).replace("{lead}", y > b ? E.lead.you : y < b ? E.lead.bot : E.lead.level) }; }
  var P = null, timer = 0, open = false, shownRound = null;
  function panel() { if (P) return P; P = document.createElement("div"); P.id = "s81end"; P.setAttribute("role", "status"); P.setAttribute("aria-live", "polite"); P.hidden = true;
    // opened by hand it closes on a tap; shown by itself it lets every tap through to the table (page/81_end.css: pointer-events)
    P.addEventListener("click", function (e) { if (!open) return; e.stopPropagation(); hide(); }); document.body.appendChild(P); return P; }
  function place() {   // under the top bar's numbers: the enemy's, and yours too where they sit at the top (the phone), so both stay in view
    var y = 0; ["foe", "you", "phase"].forEach(function (id) { var e = $(id), r = e && e.offsetParent ? e.getBoundingClientRect() : null; if (r && r.height && r.top < innerHeight / 3) y = Math.max(y, r.bottom); });
    var p = panel(), f = $("foe"), right = 0; p.style.left = "";
    // a wide screen: beside the enemy's numbers in the top bar, so no card on the table is covered
    if (f && innerWidth >= 900) { Array.prototype.forEach.call(f.children, function (c) { var r = c.getBoundingClientRect(); if (r.width) right = Math.max(right, r.right); });
      var fr = f.getBoundingClientRect(); if (right && right + 16 + p.offsetWidth < innerWidth - 64) { p.style.left = Math.round(right + 16) + "px"; p.style.top = Math.max(4, Math.round(fr.top + fr.height / 2 - p.offsetHeight / 2)) + "px"; return; } }
    p.style.top = Math.round((y || 56) + 4) + "px"; }
  // F1 (marks section 47): at the "pending" hook the question's box is not yet where it settles (on a phone, Skirmish round 1: top 262
  // at the hook, top 137 some 600 ms later, under the panel at 112 to 166), so one look then was not enough: guard() below looks again.
  function covers() { var pr = $("prompt"); if (!P || P.hidden || !pr || !pr.getClientRects().length || getComputedStyle(pr).visibility === "hidden") return false;
    var a = P.getBoundingClientRect(), b = pr.getBoundingClientRect();
    return b.width > 0 && b.height > 0 && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  // while the panel shows by itself, it is placed again and gives way to a question as soon as one is shown under it (the panel is
  // placed after the top bar is drawn, which can be after the "pending" hook has run)
  var watch = 0;
  function guard() { clearInterval(watch); watch = setInterval(function () { if (!P || P.hidden || open) { clearInterval(watch); return; } place(); if (asked() && covers()) hide(); }, 100); }
  function asked() { var g = G(); return !!(g && g.pend && !g.playing && !(g.queue || []).length); }
  function show(v, full) { var w = words(v); if (!w) return; var p = panel(); clearTimeout(timer); open = !!full;
    p.className = full ? "full" : "";
    p.innerHTML = "<p><b>" + esc(w.ends) + "</b></p><p>" + esc(w.score) + "</p>" + (full ? "<p>" + esc(E.sooner) + "</p><ul>" + E.ways.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul><p>" + esc(E.ways_end) + '</p><p class="s81x">' + esc(E.close) + "</p>" : "");
    p.hidden = false; place(); label(); setTimeout(place, 60); setTimeout(place, 400);
    if (!full) { if (asked() && covers()) return hide(); timer = setTimeout(hide, 6000); guard(); } }
  function hide() { clearTimeout(timer); if (P) P.hidden = true; open = false; label(); }
  // the round label: a control that opens and closes the words
  function label() { var ph = $("phase"); if (!ph) return; if (ph.getAttribute("role") !== "button") { ph.setAttribute("role", "button"); ph.tabIndex = 0; ph.setAttribute("aria-controls", "s81end"); }
    ph.setAttribute("aria-expanded", String(!!(P && !P.hidden && open))); ph.classList.toggle("s81on", playing()); }
  function toggle() { if (!playing()) return; if (P && !P.hidden && open) return hide(); show(G().view, true); }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#phase")) { e.stopPropagation(); toggle(); } }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && P && !P.hidden) return hide();
    if ((e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.id === "phase") { e.preventDefault(); toggle(); } });
  if (window.SSHooks) {
    SSHooks.on("frame", function (d) { var v = d.frame && d.frame.view; if (P && !P.hidden) setTimeout(place, 0); if (!v || !playing()) return;
      if (v.round !== shownRound) { shownRound = v.round; if (!d.skipping) d.wait(3); show(v, false); } });
    // on a phone the question settles into the middle of the screen after this hook (see covers()), so there the panel shown by
    // itself goes at once; on a wide screen the question has its own column, and the panel goes only if it is over it
    SSHooks.on("pending", function () { if (P && !P.hidden && !open && (innerWidth < 900 || covers())) hide(); });
    SSHooks.on("start", function () { shownRound = null; hide(); });
    SSHooks.on("over", function () { hide(); });
  }
  try { new MutationObserver(function () { label(); }).observe(document.body, { childList: true, subtree: false }); } catch (e) { }
  window.S81End = { words: words, text: E, show: show, hide: hide, isOpen: function () { return !!(P && !P.hidden); } };
})();
