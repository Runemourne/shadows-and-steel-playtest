/* Sprint 19, build package S1 (ui-frontend, number 99_zzzz_s19a): the saved test positions' loader, the page's half (mark S1-3).
   docs/plans/sprint19/build/test_positions.md, "How a position is made and loaded".

   Dormant unless the address carries ?pos=NAME (letters, digits, - and _), as ?factcheck and ?nofacts are in page/40_facts.js. With it,
   the page reads s19pos/NAME.json beside index.html: a folder no stage writes, put there only on a test copy by
   docs/plans/sprint19/build/positions/install.py. The next game's start request is then the saved one (the decks, the ground, the seed, who
   goes first, the rules settings) with its answers, and the session (session/99_zzzz_s19a_pos.py) plays them again to the saved question.
   Without ?pos= the start request is the page's own and carries no answers. */
(function () {
  "use strict";
  if (typeof window.S19_ON !== "number") window.S19_ON = 0;
  var m = /[?&]pos=([A-Za-z0-9_-]{1,40})(?:&|$)/.exec(location.search || "");
  var P = window.S19APOS = { name: m ? m[1] : null, data: null, used: 0, error: null };
  if (!P.name) return;
  window.S19_ON += 1;
  try {
    fetch("s19pos/" + P.name + ".json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) { if (!d || !d.start || !Array.isArray(d.answers)) throw new Error("not a position"); P.data = d; })
      .catch(function (e) { P.error = String(e && e.message || e); try { console.warn("S19 test position " + P.name + ": " + P.error); } catch (x) { } });
  } catch (e) { P.error = String(e); }
  if (window.SSHooks) SSHooks.on("start", function (d) {
    if (!P.data || !d || !d.request || d.request.tutorial) return;
    window.S19_ON += 1;
    var q = d.request, s = P.data.start;
    Object.keys(q).forEach(function (k) { delete q[k]; });
    Object.keys(s).forEach(function (k) { q[k] = JSON.parse(JSON.stringify(s[k])); });
    q.answers = P.data.answers.slice(); q.s19a_pos = P.name; P.used += 1;
  });
})();
