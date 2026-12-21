/* Sprint 15, package 3: the roadmap behind the bell (ui-frontend, number 99; marks docs/plans/sprint15/marks_package_3.md, M-1 to M-6).
   The lead's words (RD-326): "a public facing roadmap that we can nest inside the notifications area alongside the What's New and the
   Welcome message". Every word comes from window.SS_ROADMAP_DATA (page/99_roadmap_data.js, filled at stage time from
   docs/plans/sprint15/words/roadmap_words.json); this file writes none of its own.
   window.SS_ROADMAP_IDS()   [{id}] for the bell (battle.js noticeItems, by patches_99_roadmap.py), [] when there is no roadmap
   window.SS_ROADMAP_FOLD(seen)   the fold's markup: a <details> as WELCOME and WHAT'S NEW are, open while its id is unseen; "" when none
   A tap on the words of "_link" in the last line opens WHAT'S NEW (its tab when the notices are drawn as tabs, else its fold).
   Anything unusable in the data draws no fold and adds no id: the other notices never depend on it. */
(function () {
  "use strict";
  var str = function (x) { return typeof x === "string" && x.trim() ? x.trim() : ""; };
  var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };

  // the roadmap as shown: the chosen title and set of stages, each stage with its lines; null when anything needed is missing
  function road() {
    var D = window.SS_ROADMAP_DATA; if (!D || typeof D !== "object") return null;
    var id = str(D._roadmap_id), titles = D.titles || {}, sets = D.stages || {};
    var title = str(titles[str(D._show_title) || "A"]), set = sets[str(D._show_stages) || "A"], last = str(D.last_line);
    if (!id || !title || !Array.isArray(set)) return null;
    var stages = set.map(function (s) { if (!s || typeof s !== "object") return null; var n = str(s.name), ls = Array.isArray(s.lines) ? s.lines.map(str).filter(Boolean) : [];
      return n && ls.length ? { name: n, lines: ls, inGame: s.in_game === true } : null; }).filter(Boolean);
    if (!stages.length) return null;
    return { id: id, title: title, stages: stages, last: last, link: str(D._link) };
  }

  window.SS_ROADMAP_IDS = function () { try { var r = road(); return r ? [{ id: r.id }] : []; } catch (e) { return []; } };

  window.SS_ROADMAP_FOLD = function (seen) { try {
    var r = road(); if (!r) return "";
    var isNew = !(Array.isArray(seen) && seen.indexOf(r.id) >= 0);
    var h = '<details class="rm99' + (isNew ? ' rm99new" open' : '"') + "><summary>" + esc(r.title) + "</summary>";
    r.stages.forEach(function (s) {
      h += '<div class="rm99st' + (s.inGame ? " rm99in" : "") + '"><h3 class="rm99h">' + esc(s.name) + '</h3><ul class="rm99l">' +
        s.lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul></div>"; });
    if (r.last) { var at = r.link ? r.last.indexOf(r.link) : -1;
      h += '<p class="rm99last">' + (at < 0 ? esc(r.last) : esc(r.last.slice(0, at)) + '<button type="button" class="ghost rm99go" id="rm99go">' + esc(r.link) + "</button>" + esc(r.last.slice(at + r.link.length))) + "</p>"; }
    return h + "</details>";
  } catch (e) { return ""; } };

  // the last line's WHAT'S NEW: its tab when the notices are tabs (page/91_wayin.js), else its fold opened, scrolled to and focused
  function openNews() {
    var el = document.getElementById("notices"); if (!el) return;
    var tab = el.querySelector('[role="tab"][aria-controls$="_p_news"]');
    if (tab) { tab.click(); try { tab.focus({ preventScroll: true }); } catch (e) { } var b = el.querySelector(".nbody"); if (b) b.scrollTop = 0; return; }
    var d = Array.prototype.slice.call(el.querySelectorAll(".nbody > details")).filter(function (x) { return !x.classList.contains("rm99") && /WHAT/i.test((x.querySelector("summary") || {}).textContent || ""); })[0];
    if (!d) return; d.open = true; var s = d.querySelector("summary");
    try { d.scrollIntoView({ block: "start" }); } catch (e) { }
    try { if (s) s.focus({ preventScroll: true }); } catch (e) { } }
  document.addEventListener("click", function (e) { var b = e.target && e.target.closest ? e.target.closest("#notices .rm99go") : null; if (!b) return; e.preventDefault(); openNews(); });
})();
