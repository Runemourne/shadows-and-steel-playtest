/* Sprint 20, package M0-52b (ui-frontend): the face of a piece on the redesign's table.
   The painting is the piece, shown through a window set round its subject; a unit with no painting carries its map symbol on one plain
   ground. The three numbers stand in a column at the right, each with its own ground, sign and place; the name stands at the foot.
   Today's game never comes here: tile() asks S20F.draw only while a game of the redesign is on (patches_99_zzzz_s20f_faces.py).
   M0-79: a state is a sign, never a word over the painting. Exhausted: grey, lying flat, one small amber light. Hidden: a net, and the struck-out
   eye. A card tucked beneath: a gold edge and +1. Damage: the number left on cracked red. An enemy's Hidden card is a card lying face down, and
   back() draws it from its damage and its Exhausted alone, so its picture cannot tell one card from another.
   What is written down in this file, each in one place:
     BOX     where the subject of each painting is (left, top, right, bottom, in hundredths of the painting)
     SYMBOL  the map symbol of each unit ("kind+more"). Read against FM 1-02.2 (23 January 2025) by a doctrine check; missile, multidomain, the
             beam, short-range air defence and the wheeled reconnaissance are drawn as its pages 31, 32, 33, 43 and 48 draw them
     WORD    the one short word for the phone's piece; the project lead rules on them */
(function () {
  "use strict";
  var BOX = {
    ARI01: [10, 39, 64, 68], ARI02: [2, 48, 84, 90], ARI08: [20, 50, 94, 88], ARI21: [2, 9, 98, 67], ARI22: [39, 27, 71, 49], AUS01: [22, 31, 70, 76], AUS02: [1, 22, 86, 60], AUS04: [2, 41, 78, 82],
    AUS05: [12, 41, 90, 84], AUS08: [16, 50, 84, 86], AUS10: [26, 45, 76, 90], AUS11: [26, 45, 74, 84], AUS21: [20, 50, 82, 84], AUS23: [16, 19, 84, 64], AUS25: [9, 31, 83, 69], AUS26: [36, 29, 58, 52],
    DON01: [8, 36, 88, 70], DON02: [2, 35, 70, 67], DON04: [8, 26, 94, 71], DON07: [12, 27, 88, 70], DON11: [6, 55, 60, 86], DON21: [44, 18, 94, 71], DON22: [8, 43, 74, 81], DON23: [26, 58, 52, 80],
    DON24: [14, 22, 90, 67], US01: [26, 46, 82, 82], US02: [2, 48, 84, 89], US03: [1, 38, 95, 77], US04: [10, 33, 82, 70], US05: [22, 19, 90, 64], US08: [44, 37, 86, 76], US09: [4, 38, 86, 68],
    US11: [60, 50, 92, 75], US12: [4, 27, 98, 70], US21: [7, 31, 80, 75], US23: [20, 57, 84, 93], US24: [2, 27, 98, 72],
    ARI03: [10, 28, 94, 76], ARI04: [31, 40, 97, 82], ARI05: [30, 34, 92, 86], ARI06: [22, 8, 84, 82], ARI07: [28, 34, 88, 90], ARI09: [20, 18, 88, 88], ARI11: [30, 26, 90, 84],
    ARI12: [22, 34, 88, 88], ARI23: [14, 40, 76, 84], AUS03: [8, 61, 44, 80], AUS07: [12, 40, 84, 86], AUS22: [8, 38, 68, 86], AUS24: [4, 42, 98, 80], DON03: [14, 40, 72, 72],
    DON05: [16, 26, 80, 94], DON06: [16, 40, 82, 94], DON08: [28, 52, 72, 82], DON10: [22, 22, 80, 88], DON12: [4, 44, 90, 98],
    ARI24: [21, 41, 80, 73], AUS06: [20, 20, 82, 61], US06: [9, 26, 90, 70], US07: [18, 23, 84, 65], US22: [14, 46, 47, 75], US25: [34, 39, 71, 70] };
  var SYMBOL = {
    ARI01: "inf", ARI02: "inf+decoy", ARI03: "uas+strike", ARI04: "sof", ARI05: "ew", ARI06: "rocket", ARI07: "cyb", ARI08: "cp", ARI09: "ew", ARI11: "eng", ARI12: "psy", ARI21: "uas+strike", ARI22: "ew", ARI23: "sof", ARI24: "cyb",
    AUS01: "inf", AUS02: "uas", AUS03: "eng", AUS04: "recon+wheel", AUS05: "arty+track", AUS06: "ad", AUS07: "armor", AUS08: "cp", AUS10: "ew", AUS11: "med", AUS21: "uas", AUS22: "ad+beam", AUS23: "missile", AUS24: "inf+track", AUS25: "maint", AUS26: "sig",
    DON01: "inf+motor", DON02: "uas", DON03: "uas+strike", DON04: "armor", DON05: "arty+track", DON06: "ad", DON07: "armor", DON08: "cp", DON10: "ew", DON11: "recon", DON12: "maint", DON21: "uas+strike", DON22: "armor", DON23: "maint", DON24: "rocket",
    US01: "inf", US02: "recon", US03: "uas+strike", US04: "arty+track", US05: "ad+shorad", US06: "armor", US07: "rocket", US08: "multi", US09: "uas", US11: "maint", US12: "pwr", US21: "inf+track", US22: "ad+beam", US23: "mi", US24: "uas", US25: "missile" };
  var WORD = {
    ARI01: "MILITIA", ARI02: "DECOY", ARI03: "SHAHED", ARI04: "RAIDERS", ARI05: "SIGINT", ARI06: "ROCKETS", ARI07: "CYBER", ARI08: "CELL-HQ", ARI09: "JAMMER", ARI11: "TUNNEL", ARI12: "PSYOP", ARI21: "DRONES", ARI22: "HIJACK", ARI23: "SLEEPER", ARI24: "INJECT",
    AUS01: "LT-INF", AUS02: "VECTOR", AUS03: "SAPPERS", AUS04: "CRV", AUS05: "AS9", AUS06: "NASAMS", AUS07: "ACR", AUS08: "BDE-HQ", AUS10: "EW-CUAS", AUS11: "SURGERY", AUS17: "SAG", AUS21: "GHOST", AUS22: "BEAM", AUS23: "NSM", AUS24: "UGV", AUS25: "D-FAB", AUS26: "PNT",
    DON01: "RIFLES", DON02: "ORLAN-10", DON03: "FPV", DON04: "T-90M", DON05: "MSTA-S", DON06: "PANTSIR", DON07: "T-14", DON08: "ARMY-HQ", DON10: "EW", DON11: "RECON", DON12: "UPFIT", DON21: "LANCET", DON22: "URAN-9", DON23: "LAB", DON24: "TOS-2",
    US01: "INFANTRY", US02: "CAVALRY", US03: "SWARM", US04: "PALADIN", US05: "M-SHORAD", US06: "ABCT", US07: "HIMARS", US08: "MDTF", US09: "LRR", US11: "EDGE-FAB", US12: "GRID", US21: "RCV", US22: "HPM", US23: "AI-C2", US24: "WING", US25: "PRSM" };
  /* the wide screen's name, on one line or two: it keeps the word that says what the card is, and the acronym of a title that has one, which the log and the
     questions say for it. The first line: cards that come to the table only Hidden, or as a Base with a plate of its own */
  var NAME = {
    US10: "TACP", US13: "EMCON DRILL", US17: "SEAD", US19: "FARP", DON13: "RF TRIANGULATION", DON20: "EW RELAY", AUS17: "SAG", AUS19: "FOB", ARI10: "ATGM AMBUSH CELL",
    ARI01: "PARAMILITARY MILITIA", ARI02: "GHOST ARMY DECOY", ARI03: "SHAHED-STYLE OWA SWARM", ARI04: "PROXY RAIDERS", ARI05: "SIGINT & SPOOFING", ARI06: "ROCKET ARTILLERY", ARI07: "CYBER-PROXY TASK FORCE", ARI08: "SHADOW-CELL HQ", ARI09: "JAMMING DETACHMENT", ARI11: "TUNNEL ELEMENT", ARI12: "PSYOP DETACHMENT", ARI21: "AI DRONE SWARM", ARI22: "DRONE-HIJACK", ARI23: "SABOTAGE CELL", ARI24: "DEEPFAKE DETACHMENT",
    AUS01: "LIGHT INFANTRY", AUS02: "VECTOR AI UAV", AUS03: "COMBAT ENGINEERS", AUS04: "CRV BRIGADE", AUS05: "AS9 ARTILLERY", AUS06: "NASAMS AIR DEFENSE", AUS07: "ACR ARMORED CAVALRY", AUS08: "BRIGADE MAVEN C2 HQ", AUS10: "BUSHMASTER EW", AUS11: "FORWARD SURGICAL", AUS21: "GHOST BAT WINGMAN", AUS22: "DIRECTED ENERGY", AUS23: "NSM BRIGADE", AUS24: "UGV BATTALION", AUS25: "SOVEREIGN DRONE-FAB", AUS26: "QUANTUM PNT",
    DON01: "MOTORIZED RIFLE", DON02: "ORLAN-10 UAV", DON03: "FIBER-OPTIC FPV SWARM", DON04: "T-90M TANK", DON05: "MSTA-S ARTILLERY", DON06: "PANTSIR-S1 AIR DEFENSE", DON07: "T-14 BREAKTHROUGH", DON08: "COMBINED ARMS ARMY HQ", DON10: "EW COMPANY", DON11: "DEEP RECON", DON12: "ARMOR-UPFIT", DON21: "LANCET-3M STRIKE", DON22: "URAN-9 ASSAULT", DON23: "OPFOR THREAT LAB", DON24: "TOS-2 THERMOBARIC",
    US01: "INFANTRY BRIGADE", US02: "CAVALRY RECON", US03: "OWA DRONE SWARM", US04: "PALADIN FIRES", US05: "M-SHORAD AIR DEFENSE", US06: "ABCT ARMORED BRIGADE", US07: "HIMARS FIRES", US08: "MDTF TASK FORCE", US09: "LRR UAS", US11: "EDGE FABRICATION", US12: "HYBRID MICROGRID", US21: "RCV BRIGADE", US22: "HPM BATTALION", US23: "PREDICTIVE AI C2", US24: "SWARM WING", US25: "PRSM BRIGADE" };
  var OWN = "#9fdcff", FOE = "#ff9f8a", INK = "#0C1215", RJ = "700 %px Rajdhani, sans-serif", UP = "#8ff2a6", DOWN = "#ff9a86";
  var MARK = { atk: "M4 20 19 5M11 4h9v9", dur: "M2 5h20v14H2zM5 12h4l2-4 3 8 2-4h3", conc: "M3 12c4-6 14-6 18 0-4 6-14 6-18 0zM4 20 20 4" };
  var NUM = { atk: ["#74410f", "#ffb868"], dur: ["#0c1518", "#d9e0dc"], conc: ["#134a34", "#92e2ba"] };
  function font(g, z) { g.font = RJ.replace("%", z); }

  /* M0-88f: an Effect or a Temporary Base has no measured window. When one of his lies Hidden (a decoy) it shows the middle of its painting, and on a phone one word of
     its title, "" where none that fits says which card it is; a wide screen has the whole title. AUS17 and ARI27 have no painting yet and stand on plain ground. The enemy's
     Hidden cards never come this way: back() draws them, and knows no card's name */
  var HID = { US10: "TACP", US13: "EMCON", US14: "RADAR", US15: "CORRIDOR", US16: "SATELLITE", US17: "SEAD", US18: "DOMAIN", US19: "FARP", US20: "CLUSTER", US26: "UAS", US27: "CONVOY", USC01: "KILL BOX",
    DON09: "ENGINEER", DON13: "RF", DON14: "SMOKE", DON15: "", DON16: "JAMMING", DON17: "BM-30", DON18: "ISKANDER", DON19: "RAILHEAD", DON20: "EW RELAY", DON25: "GLIDE", DON26: "GPS", DON27: "", DONC01: "AXIS",
    AUS09: "OBSTACLE", AUS12: "SOF", AUS13: "HARD-KILL", AUS14: "", AUS15: "PUNCH", AUS16: "RESUPPLY", AUS18: "OFFENSIVE", AUS19: "FOB", AUS20: "NODE", AUS27: "SURGE", AUSC01: "POSITION",
    ARI10: "ATGM", ARI13: "SPOOFED", ARI14: "URBAN", ARI15: "GRID", ARI16: "PIPELINE", ARI17: "NARRATIVE", ARI18: "BALLISTIC", ARI19: "CELL HUB", ARI20: "DEPOT", ARI25: "ZERO-DAY", ARI26: "MINE", ARIC01: "BLACKOUT" };
  Object.keys(HID).forEach(function (k) { if (!BOX[k]) BOX[k] = [14, 26, 86, 74]; if (HID[k] && !WORD[k]) WORD[k] = HID[k]; });

  // ---------------------------------------------------------------- the paintings: all are asked for at once, at the menu, whoever plays,
  // so nothing asked for in a match tells what a Hidden card is
  var IMG = {}, FAILED = {}, V = 0, asked = null;
  function load() {
    if (asked) return asked; var P = window.FACE45_PICTURES; if (!P) return Promise.resolve();
    return (asked = Promise.all(Object.keys(BOX).map(function (k) { return new Promise(function (done) { var im = new Image(); im.decoding = "async";
      im.onload = function () { var ready = function () { IMG[k] = im; V += 1; done(); }; if (im.decode) im.decode().then(ready, ready); else ready(); }; im.onerror = function () { FAILED[k] = 1; done(); }; im.src = P[k]; }); })).then(function () {
        try { if (window.S45 && S45.on() && window.S19Q_IN && S19Q_IN.G().view) S19Q_IN.sync(); } catch (e) { } }));   // came after the table did: the pieces are drawn again, once, together
  }

  // ---------------------------------------------------------------- one map symbol: a rectangle for yours, a diamond for the enemy. b: half its height. tight: it stands small, so its letters fill it
  function symbol(g, code, foe, cx, cy, b, ech, least, tight) {
    var c = code.split("+"), k = c[0], m = c[1] || "", a = foe ? b * (least ? 1.36 : 1) : b * 1.5, lw = Math.max(1.2, b * .1), e = foe ? .5 : 1, X = a * e, Y = b * e, fill = foe ? FOE : OWN, q = foe ? b * .5 : b * .62;
    var frame = function () { g.beginPath(); if (foe) { g.moveTo(0, -b); g.lineTo(a, 0); g.lineTo(0, b); g.lineTo(-a, 0); } else g.rect(-a, -b, 2 * a, 2 * b); g.closePath(); };
    var ln = function () { g.beginPath(); for (var i = 0; i < arguments.length; i += 4) { g.moveTo(arguments[i], arguments[i + 1]); g.lineTo(arguments[i + 2], arguments[i + 3]); } g.stroke(); };
    var oval = function (w, h) { g.beginPath(); g.moveTo(-w + h, -h); g.lineTo(w - h, -h); g.arc(w - h, 0, h, -Math.PI / 2, Math.PI / 2); g.lineTo(-w + h, h); g.arc(-w + h, 0, h, Math.PI / 2, Math.PI * 1.5); g.stroke(); };
    g.save(); g.translate(cx, cy); g.lineJoin = g.lineCap = "round"; frame(); g.fillStyle = fill; g.fill(); g.save(); frame(); g.clip(); g.strokeStyle = g.fillStyle = INK; g.lineWidth = lw; g.lineCap = "butt";
    if (k === "inf") ln(-X, -Y, X, Y, -X, Y, X, -Y);
    if (k === "recon") ln(-X, Y, X, -Y);
    if (k === "armor" || m === "track") oval(q * (foe ? 1.05 : 1.35), q * .62);
    if (k === "arty" || k === "rocket") { g.beginPath(); g.arc(0, k === "rocket" ? q * .5 : 0, q * .36, 0, 7); g.fill(); }
    if (k === "rocket") { g.beginPath(); [-.95, -.5].forEach(function (y) { g.moveTo(-q * .55, q * (y + .42)); g.lineTo(0, q * y); g.lineTo(q * .55, q * (y + .42)); }); g.stroke(); }
    // the manual's missile: a narrow arch with a round top, open at the foot, a third upright down its middle
    var missile = function (hw, top, foot) { g.beginPath(); g.moveTo(-hw, foot); g.lineTo(-hw, top + hw); g.arc(0, top + hw, hw, Math.PI, 0); g.lineTo(hw, foot); g.moveTo(0, top); g.lineTo(0, foot); g.stroke(); };
    // armoured and on wheels: a small oval at the top, three small circles at the bottom. Too fine for the phone, which leaves both out
    var wheels = function () { var y = b * (foe ? .57 : .72), r = b * (foe ? .07 : .15), s = b * (foe ? .2 : .46); g.save(); g.lineWidth = lw * (foe ? .55 : .75); g.translate(0, -y * (foe ? 1.1 : 1)); oval(b * (foe ? .21 : .44), b * (foe ? .1 : .17)); g.translate(0, y * (foe ? 1.1 : 1)); g.beginPath(); [-s, 0, s].forEach(function (x) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }); g.stroke(); g.restore(); };
    if (k === "missile") { if (foe && !least) missile(b * .23, -b * .54, b * .46); else missile(b * .3, -b * .66, b * .62); }
    if (k === "multi") { var oy = b * (foe ? .3 : .46), R = foe ? a * (least ? .62 : .66) : b * 1.1, hd = b * (foe && !least ? .15 : .2); [[-1, 0], [-.66, -.66], [0, -.92], [.66, -.66], [1, 0]].forEach(function (p) {   // five arrows from one point; the level pair makes the base, in the diamond a little shorter, clear of the frame
      if (foe && !p[1]) p = [p[0] * (least ? .86 : .8), 0];
      var n = Math.sqrt(p[0] * p[0] + p[1] * p[1]), dx = p[0] / n, dy = p[1] / n, tx = p[0] * R, ty = oy + p[1] * R; ln(0, oy, tx - dx * hd, ty - dy * hd); g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - dx * hd * 1.25 - dy * hd * .7, ty - dy * hd * 1.25 + dx * hd * .7); g.lineTo(tx - dx * hd * 1.25 + dy * hd * .7, ty - dy * hd * 1.25 - dx * hd * .7); g.closePath(); g.fill(); }); }
    if (m === "wheel" && !least) wheels();
    if (k === "ad" && m) { var dy = foe ? Y : b, dc = foe ? b * .04 : b * .19, dx = foe ? X : a, peak = dy - .75 * (dy - dc); g.beginPath(); g.moveTo(-dx, dy); g.bezierCurveTo(-dx * .8, dc, dx * .8, dc, dx, dy); g.stroke();   // the low dome, with room above it
      g.lineWidth = Math.max(1, lw * (foe && !least && m === "shorad" ? .6 : .8)); if (m === "shorad") { missile(b * (least ? .26 : foe ? .16 : .19), least ? -b * .66 : -b * (foe ? .43 : .42), peak - (least ? .5 : b * .04)); if (!least) wheels(); } }
    else if (k === "ad") { g.beginPath(); if (foe) { g.moveTo(-X, Y); g.bezierCurveTo(-X * .8, -b * .42, X * .8, -b * .42, X, Y); } else { g.moveTo(-a, b); g.bezierCurveTo(-a * .8, -b * .75, a * .8, -b * .75, a, b); } g.stroke(); }
    // the beam: a level wavy line with an arrowhead to the right, clear of the dome. One run of its peaks where the frame is small (the phone, the enemy's diamond), else both
    if (m === "beam") { var P = least || foe ? [[0, 1], [12, -1], [25, 1], [38, -1], [51, 1], [58, 0], [88, 0]] : [[0, 1], [15, -1], [28, 1], [38, -1], [50, 1], [62, 0], [87, 0], [93, -1], [106, 1], [117, -1], [129, 1], [141, 0], [197, 0]], pw = P[P.length - 1][0], bw = b * (foe ? (least ? 1.35 : 1) : 1.7), by = -b * (foe ? .24 : .2), bh = b * (foe ? .22 : .3), ah = b * .2, at = function (p) { return [(p[0] / pw - .5) * bw, by + p[1] * bh]; };
      g.beginPath(); P.forEach(function (p, n) { p = at(p); if (n) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.moveTo(bw / 2 - ah, by - ah); g.lineTo(bw / 2, by); g.lineTo(bw / 2 - ah, by + ah); g.stroke(); }
    if (k === "eng") { g.beginPath(); g.moveTo(-q, q * .55); g.lineTo(-q, -q * .5); g.lineTo(q, -q * .5); g.lineTo(q, q * .55); g.moveTo(0, -q * .5); g.lineTo(0, q * .55); g.stroke(); }
    if (k === "uas") { var w = q * (foe ? 1.05 : 1.45), y0 = m ? -q * .45 : -q * .1; g.beginPath(); g.moveTo(-w, y0 - q * .35); g.lineTo(0, y0 + q * .25); g.lineTo(w, y0 - q * .35); g.lineTo(w, y0 - q * .02); g.lineTo(0, y0 + q * .62); g.lineTo(-w, y0 - q * .02); g.closePath(); g.fill(); }
    if (m === "strike") { g.beginPath(); g.moveTo(-q * .34, q * .55); g.lineTo(q * .34, q * .55); g.lineTo(0, q * 1.12); g.closePath(); g.fill(); }
    if (k === "med") ln(0, -b, 0, b, -a, 0, a, 0);
    if (k === "maint") { var r = q * .38, d = q * .72; ln(-d, 0, d, 0); g.beginPath(); g.arc(-d - r, 0, r, -Math.PI / 2, Math.PI / 2); g.stroke(); g.beginPath(); g.arc(d + r, 0, r, Math.PI / 2, Math.PI * 1.5); g.stroke(); }
    if (k === "sig") { g.beginPath(); g.moveTo(-X, -Y); g.lineTo(X * .12, Y * .25); g.lineTo(-X * .12, -Y * .25); g.lineTo(X, Y); g.stroke(); }
    if (k === "psy") { g.beginPath(); g.moveTo(-q * .8, -q * .3); g.lineTo(-q * .1, -q * .3); g.lineTo(q * .35, -q * .7); g.lineTo(q * .35, q * .7); g.lineTo(-q * .1, q * .3); g.lineTo(-q * .8, q * .3); g.closePath(); g.fill(); ln(q * .55, -q * .35, q * .95, -q * .6, q * .6, 0, q * 1.05, 0, q * .55, q * .35, q * .95, q * .6); }
    if (m === "motor") ln(0, -b, 0, b);
    g.restore();
    var W = { ew: "EW", cyb: "CYB", mi: "MI", sof: "SOF", cp: "CP", pwr: "PWR" }[k], z = W ? Math.max(least || 0, tight ? b * (W.length > 2 ? (foe ? .68 : 1.13) : foe ? .87 : 1.26) : W.length > 2 ? q * (foe ? .95 : 1.2) : q * 1.42) : 0;
    if (W) { font(g, z); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText(W, 0, z * .06); }
    frame(); g.lineWidth = lw * 1.15; g.strokeStyle = INK; g.stroke(); g.lineWidth = Math.max(1, lw * .7);
    if (k === "cp") { g.strokeStyle = fill; g.lineWidth = lw * 1.4; ln(-a, foe ? 0 : b, -a, b * 1.45); }
    if (m === "decoy") { g.strokeStyle = fill; g.lineWidth = lw; g.setLineDash([b * .3, b * .2]); ln(-a, -b * 1.05, 0, -b * 1.6, 0, -b * 1.6, a, -b * 1.05); g.setLineDash([]); }
    else if (ech) { g.strokeStyle = g.fillStyle = "#E8EDE8"; g.lineWidth = Math.max(1.2, b * .09); var n = ech === "•••" ? 3 : ech.length, st = b * .26, y = -b * (foe ? 1.24 : 1.3), h2 = b * .17, i;
      for (i = 0; i < n; i++) { var x = (i - (n - 1) / 2) * st; if (ech === "X") ln(-h2, y - h2, h2, y + h2, -h2, y + h2, h2, y - h2); else if (ech === "•••") { g.beginPath(); g.arc(x, y, b * .075, 0, 7); g.fill(); } else ln(x, y - h2, x, y + h2); } }
    g.restore(); return z;
  }
  function size(n) { return /Brigade/.test(n) ? "X" : /Regiment/.test(n) ? "III" : /Battalion|Squadron/.test(n) ? "II" : /Company/.test(n) ? "I" : /Detachment|Element/.test(n) ? "•••" : ""; }

  /* the painting with its subject in the middle of the part that stays clear, filling the whole of the window; each window is kept, so a piece
     that changes a number is not painted afresh from the large file */
  var KEPT = {}, KN = 0;
  /* on a wide screen the unit's symbol stands over the top left of its painting: these two are shown a little lower there, so that it covers no one's face */
  var WIDE = { ARI04: [29, 18, 95, 74], ARI23: [10, 28, 78, 84] };
  function windowOf(id, w, h, cl, dpr, ph) {
    var key = [id, w, h, cl.x, cl.y, cl.w, cl.h, dpr, ph].join("|"), im = IMG[id], b = !ph && WIDE[id] || BOX[id]; if (KEPT[key]) return KEPT[key]; if (KN > 120) { KEPT = {}; KN = 0; }
    var S = im.naturalWidth, bw = (b[2] - b[0]) / 100 * S, bh = (b[3] - b[1]) / 100 * S, k = Math.max(w / S, h / S, Math.min(cl.w / bw, cl.h / bh));
    var ox = cl.x + cl.w / 2 - (b[0] + b[2]) / 200 * S * k, oy = cl.y + cl.h / 2 - (b[1] + b[3]) / 200 * S * k; ox = Math.min(0, Math.max(w - S * k, ox)); oy = Math.min(0, Math.max(h - S * k, oy));
    var c = document.createElement("canvas"), g; c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); g = c.getContext("2d"); g.scale(c.width / w, c.height / h); g.imageSmoothingQuality = "high"; g.drawImage(im, ox, oy, S * k, S * k); KN += 1; return (KEPT[key] = c);
  }
  function ground(g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#46544a"); gr.addColorStop(1, "#2e3a32"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  function mark(g, k, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = 2.8; g.lineJoin = g.lineCap = "round"; g.stroke(new Path2D(MARK[k])); g.restore(); }
  function lines(g, nm, av, hi, lo, most) {   // a name on as few lines as hold it whole, never cut: [lines, size]
    var ws = nm.split(" "), z, n; for (z = hi; z >= lo - .01; z -= .5) { font(g, z); for (n = 1; n <= most; n++) { var out = [], cur = ""; ws.forEach(function (w) { var t = cur ? cur + " " + w : w; if (cur && g.measureText(t).width > av) { out.push(cur); cur = w; } else cur = t; }); out.push(cur); if (out.length <= n && out.every(function (t) { return g.measureText(t).width <= av; })) return [out, z]; } } return null;
  }
  /* whose piece it is, as a shape: a square for yours, a diamond for the enemy */
  function sideSign(g, foe, cx, cy, s, grey) { g.save(); g.translate(cx, cy); if (foe) { g.rotate(Math.PI / 4); s *= .82; } g.fillStyle = "#05080a"; g.fillRect(-s / 2 - 1.4, -s / 2 - 1.4, s + 2.8, s + 2.8); g.fillStyle = grey ? "#c2cccd" : foe ? "#ff8a70" : "#8fd3f8"; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); }

  // ---------------------------------------------------------------- what every piece has: its shape, what it stands on, and its edge
  function outline(g, w, h, cut) { return function (d) { g.beginPath(); g.moveTo(d, d); g.lineTo(w - cut - d * .4, d); g.lineTo(w - d, cut + d * .4); g.lineTo(w - d, h - d); g.lineTo(cut + d * .4, h - d); g.lineTo(d, h - cut - d * .4); g.closePath(); }; }   // d inside the edge; two corners are cut
  /* its shadow, and its thickness in its side's dark color. An Exhausted piece has none: it lies flat, which tells it from a Ready one without any color */
  function body(g, path, side, ex, th, U, dpr) {
    g.save(); g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 9 * U * dpr; g.shadowOffsetY = 5 * U * dpr; path(0); g.fillStyle = "#05080a"; g.fill(); g.restore();
    if (!ex) { g.save(); g.translate(0, th); path(0); g.fillStyle = side; g.fill(); g.translate(0, -1); path(0); g.fillStyle = "#05080a"; g.fill(); g.restore(); }
  }
  /* a dark line round the piece, so that it stands off the ground, and its side's color within it */
  function rim(g, path, foe, ex, ph, U) { path(0); g.strokeStyle = "#05080a"; g.lineWidth = ph ? 2.4 : 4 * U; g.stroke(); path(ph ? 1.6 : 2.6 * U); g.strokeStyle = ex ? "#8d9a9e" : foe ? "#ff8a70" : "#8fd3f8"; g.lineWidth = ph ? 1.3 : 2 * U; g.stroke(); }

  // ---------------------------------------------------------------- the signs of a piece's state: each is told by its shape alone
  function lamp(g, x, y, d) {   // Exhausted: one small amber standby light in a dark ring
    g.save(); g.beginPath(); g.arc(x, y, d / 2 + 2, 0, 7); g.fillStyle = "#05080a"; g.fill(); g.shadowColor = "rgba(255,176,60,.95)"; g.shadowBlur = d * 1.5 * (window.devicePixelRatio || 1);
    var gr = g.createRadialGradient(x - d * .15, y - d * .15, d * .05, x, y, d / 2); gr.addColorStop(0, "#fff3cf"); gr.addColorStop(.45, "#ffc04a"); gr.addColorStop(1, "#c9770d"); g.beginPath(); g.arc(x, y, d / 2 - .4, 0, 7); g.fillStyle = gr; g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(x, y, d / 2 + 1.1, 0, 7); g.strokeStyle = "#8a6a2f"; g.lineWidth = 1.1; g.stroke(); g.restore();
  }
  function eye(g, x, y, s) {   // your own Hidden card: the struck-out eye
    g.save(); g.fillStyle = "rgba(6,10,12,.9)"; g.fillRect(x, y, s + 4, s); g.restore(); mark(g, "conc", x + 2, y, s, "#ffe2a0");
  }
  function tab(g, x, y, w, h, z) {   // the card tucked beneath: a small gold tab on the edge it looks out behind
    g.save(); g.fillStyle = "#05080a"; g.fillRect(x - 1.5, y, w + 3, h + 1.5); g.fillStyle = "#f2cd78"; g.fillRect(x, y, w, h); font(g, z); g.fillStyle = "#1a1408"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("+1", x + w / 2, y + h / 2 + .7); g.restore();
  }
  function cracked(g, x, y, w, h) {   // damage: the number that is left, on a cracked red ground
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); var gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, "#b3291b"); gr.addColorStop(1, "#7a1610"); g.fillStyle = gr; g.fillRect(x, y, w, h);
    var L1 = [[.0, .3, .16, .22, .24, .42, .4, .3], [.24, .42, .2, .72, .32, 1], [1, .2, .86, .34, .9, .55, .74, .7, .8, 1], [.9, .55, 1, .66], [.4, .3, .46, 0]], pass = function (col, dx, lw) { g.strokeStyle = col; g.lineWidth = lw; L1.forEach(function (q) { g.beginPath(); for (var i = 0; i < q.length; i += 2) g[i ? "lineTo" : "moveTo"](x + q[i] * w + dx, y + q[i + 1] * h + dx); g.stroke(); }); };
    pass("rgba(255,170,150,.35)", .8, 1); pass("rgba(20,2,2,.8)", 0, 1.2); g.restore();
  }
  function net(to, pw, h, ph, U) {   // your own Hidden card: a camouflage net drawn over its picture from the edges; the subject, the name and the numbers stay readable
    var s = ph ? 7.5 : 12 * U, n = 0, x, y, dp = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), cv = document.createElement("canvas"), g; cv.width = Math.ceil(pw * dp); cv.height = Math.ceil(h * dp); g = cv.getContext("2d"); g.scale(dp, dp); g.save(); g.beginPath(); g.rect(0, 0, pw, h); g.clip(); g.fillStyle = "rgba(12,18,12,.55)"; g.fillRect(0, 0, pw, h);
    g.strokeStyle = "rgba(14,20,12,.85)"; g.lineWidth = ph ? .9 : 1.2 * U; for (x = -h; x < pw + h; x += s) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.moveTo(x, 0); g.lineTo(x - h, h); g.stroke(); }
    var C = ["#4b5a35", "#6a6a40", "#37462c", "#7b7449"]; for (y = 0; y < h + s; y += s / 2) for (x = (Math.round(y / s * 2) % 2) * s / 2; x < pw + s; x += s) { n += 1; var r = (n * 7919 % 97) / 97, q = (n * 104729 % 89) / 89; if (r > .8) continue; g.save(); g.translate(x + (q - .5) * s * .5, y + (r - .3) * s * .4); g.rotate(q * 6.3); g.globalAlpha = .9; g.fillStyle = C[n * 31 % 4]; g.beginPath(); g.ellipse(0, 0, s * (.26 + q * .26), s * (.13 + r * .16), 0, 0, 7); g.fill(); g.restore(); }
    g.restore(); g.globalCompositeOperation = "destination-out"; g.translate(pw * .54, h * .5); g.scale(pw * (ph ? .5 : .56), h * (ph ? .66 : .56)); var hole = g.createRadialGradient(0, 0, .15, 0, 0, 1); hole.addColorStop(0, "rgba(0,0,0,.86)"); hole.addColorStop(.5, "rgba(0,0,0,.66)"); hole.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = hole; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); to.drawImage(cv, 0, 0, pw, h);
  }
  function sizeMark(g, cx, y, ech, U) {   // the size of the unit, over its symbol: large enough to be seen
    var n = ech === "•••" ? 3 : ech.length, st = (ech === "•••" ? 5.5 : 5) * U, h2 = 3.2 * U, i, one = function (col, lw) { g.strokeStyle = g.fillStyle = col; g.lineWidth = lw; for (i = 0; i < n; i++) { var x = cx + (i - (n - 1) / 2) * st; g.beginPath(); if (ech === "X") { g.moveTo(x - h2, y - h2); g.lineTo(x + h2, y + h2); g.moveTo(x - h2, y + h2); g.lineTo(x + h2, y - h2); g.stroke(); } else if (ech === "•••") { g.arc(x, y, lw * .9, 0, 7); g.fill(); } else { g.moveTo(x, y - h2); g.lineTo(x, y + h2); g.stroke(); } } };
    g.save(); g.lineCap = "round"; one("#05080a", 4.6 * U); one("#ffffff", 2 * U); g.restore();
  }
  function emblem(g, cx, cy, r, col) {   // the game's own mark, from its loading screen
    var i, a; g.save(); g.translate(cx, cy); g.strokeStyle = col; g.lineJoin = "miter"; g.lineWidth = r * .15; g.beginPath(); for (i = 0; i < 6; i++) { a = -Math.PI / 2 + i * Math.PI / 3; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke();
    [-.02, .32].forEach(function (d) { g.beginPath(); g.moveTo(-r * .44, r * (d + .18)); g.lineTo(0, r * (d - .2)); g.lineTo(r * .44, r * (d + .18)); g.lineWidth = r * .16; g.stroke(); }); g.restore();
  }
  /* the enemy's Hidden card: one drawn back, the same for every card. dmg and ex are all it is given: the game shows a player both, and nothing else of the card */
  function back(g, dmg, ex, w, h, L) {
    var ph = L.phone, U = L.u, dpr = window.devicePixelRatio || 1, i, s = ph ? 6 : 10 * U, path = outline(g, w, h, ph ? 6 : 10 * U), signs = [], chip = null; body(g, path, "#5c1f18", ex, ph ? 3 : 4 * U, U, dpr);
    g.save(); path(0); g.clip(); var gr = g.createLinearGradient(0, 0, w * .3, h); gr.addColorStop(0, "#2a2226"); gr.addColorStop(.5, "#1b1619"); gr.addColorStop(1, "#110d10"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(190,62,48,.17)"; g.lineWidth = ph ? .8 : 1; for (i = -h; i < w + h; i += s) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.moveTo(i, 0); g.lineTo(i - h, h); g.stroke(); }
    var m = ph ? 4.5 : 9 * U, glow = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, h * .8); glow.addColorStop(0, "rgba(150,40,30,.42)"); glow.addColorStop(1, "rgba(150,40,30,0)"); g.fillStyle = glow; g.fillRect(0, 0, w, h);
    path(m); g.strokeStyle = "#9c372c"; g.lineWidth = ph ? 1.2 : 1.8 * U; g.stroke(); if (!ph) { path(m + 4 * U); g.strokeStyle = "rgba(156,55,44,.45)"; g.lineWidth = 1; g.stroke(); }
    var r = h * (ph ? .3 : .27); g.fillStyle = "#171215"; g.beginPath(); g.arc(w / 2, h / 2, r * 1.32, 0, 7); g.fill(); emblem(g, w / 2, h / 2, r, "#e0604d");
    if (ex) { g.save(); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); g.restore(); }
    var ss = ph ? 9 : 14 * U, sx = ph ? 3 : 6 * U, ld = ph ? 8 : 12 * U, at = sx + ss / 2 + 1, z = ph ? 14 : Math.max(14, 20 * U); g.restore(); rim(g, path, true, ex, ph, U);
    sideSign(g, true, at, at, ss, ex); signs.push({ is: "side", x: 0, y: 0, w: at + ss / 2 + 2, h: at + ss / 2 + 2 }); if (ex) { var lx = sx + ss + (ph ? 8 : 14 * U); lamp(g, lx, at, ld); signs.push({ is: "exhausted", x: lx - ld / 2 - 2, y: at - ld / 2 - 2, w: ld + 4, h: ld + 4 }); }
    if (dmg) { font(g, z); var said = "−" + dmg, cw = Math.max(ph ? 22 : 40 * U, g.measureText(said).width + (ph ? 6 : 10 * U)), ch = ph ? 15 : Math.max(17, 26 * U); chip = { x: w - cw - m, y: h - ch - m, w: cw, h: ch, t: said }; g.save(); cracked(g, chip.x, chip.y, cw, ch); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(said, chip.x + cw / 2, chip.y + ch / 2 + .5); g.restore(); }   // the damage it has taken: how much it can take is not known
    return { chip: chip, bandText: null, nameH: -1, picH: h, numY: 0, w: w, h: h, name: "", nameFits: true, namePx: 0, fields: [], values: [], numPx: dmg ? z : 0, states: ex ? ["EXHAUSTED"] : [], dmg: dmg, left: 0, dur: 0, atk: false, form: "s19b", q: 1, f45: { key: "", art: false, code: "", word: "", px: 0, symbolPx: 0, pw: w, clear: { x: 0, y: 0, w: w, h: h }, head: 0, foot: 0, hid: null, down: true, signs: signs } };
  }

  // ---------------------------------------------------------------- the piece. In: the canvas, the unit, its side, its box; L: the table's sizes. Out: its measures
  function draw(g, u, e, w, h, L) {
    if (e.type === "contact") return back(g, +u.dmg || 0, !!u.ex, w, h, L);
    var I = window.S19Q_IN, foe = e.side === "foe", U = L.u, ph = L.phone, f = (I.G().faces || {})[u.name] || {}, id = f.key || u.key || u.id, art = !!IMG[id], code = SYMBOL[id] || "inf", dur = +u.dur || 0, dmg = +u.dmg || 0, left = Math.max(0, dur - dmg), ex = !!u.ex, hid = !!u.hidden, has = I.hasAtk(u), dpr = window.devicePixelRatio || 1;
    var col = ph ? (w < 74 ? 19 : 27) : 62 * U, pw = w - col, small = ph ? 14 : Math.max(14, L.lab), path = outline(g, w, h, ph ? 6 : 10 * U), signs = [], sign = function (is, x, y, a, b) { signs.push({ is: is, x: x, y: y, w: a, h: b }); };
    if (u.attached) { var o = ph ? 5 : 8 * U; g.save(); g.translate(o, -o); path(0); g.fillStyle = "#05080a"; g.fill(); path(ph ? .6 : 1); g.fillStyle = "#f2cd78"; g.fill(); g.restore(); path(-1); g.fillStyle = "#05080a"; g.fill(); }   // the card tucked beneath looks out behind it: a whole band of gold, so that the light of a choice does not swallow it
    body(g, path, foe ? "#7a2f22" : "#2c5f7c", ex, ph ? 3 : 4 * U, U, dpr);
    g.save(); path(0); g.clip(); g.fillStyle = INK; g.fillRect(0, 0, w, h);
    // the name: on the phone one word, whole at 14 px, or none; on a wide screen on up to two lines. A phone's word up to a tenth too wide is drawn that much narrower, never lower
    var nx = ph ? 5 : 9 * U, av = pw - nx - 2, full = NAME[id] || String(u.name || "").toUpperCase(), nm = ph ? WORD[id] || "" : full, T = nm ? lines(g, nm, ph ? av * 1.1 : av, ph ? 14 : L.nm * 1.12, ph ? 14 : Math.min(14, L.nm), ph ? 1 : 2) : null;
    if (!T && !ph) T = lines(g, full, av, 14, 11, 3); var z = T ? T[1] : small, nh = T ? T[0].length * z * .96 + (ph ? 3 : 7 * U) : 0;
    // the window: the painting, or the symbol on its plain ground; its clear part is above the name
    var st = []; if (ex) st.push("EXHAUSTED"); if (hid) st.push("HIDDEN"); if (u.attached) st.push("ATTACHED");   // its states, for those who read the answer: no word of them is drawn
    var ss = ph ? 9 : 14 * U, sx = ph ? 3 : 6 * U, cl = { x: 0, y: 0, w: pw, h: h - nh }, wordPx = 0;
    var wh = Math.min(h, h - nh + (T ? (ph ? 4 : 10 * U) : 0));   // the window ends just under the first line of the name, so the subject can stand above it
    if (art) { cl.h = Math.max(8, cl.h); g.drawImage(windowOf(id, pw, wh, cl, Math.min(3, Math.max(1, dpr)), ph), 0, 0, pw, wh); }
    else if (!SYMBOL[id]) ground(g, pw, h);   // an Effect with no painting yet, lying Hidden: it is no unit, so it wears no unit's symbol
    else { ground(g, pw, h); var m = code.split("+")[1], tall = m === "decoy" ? .33 : ph ? .45 : foe ? .4 : .34, b = Math.min(cl.h * tall, cl.w * (foe ? (ph ? .33 : .4) : .27)); wordPx = symbol(g, code, foe, cl.x + cl.w / 2 + (ph && ex && cl.w > 50 ? 8 : 0), cl.y + cl.h / 2 + (m === "decoy" ? b * .55 : ph ? .5 : b * .22), b, ph ? "" : size(u.name), ph ? 14 : 0); }
    // an Exhausted piece's painting is grey. On the phone a small dark painting went black under a shade: there it is a little lighter instead, and a Ready one with it, so that a card just made Ready is never the darker of the two
    if (ex) { g.save(); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, pw, h); g.restore(); if (!ph || !art) { g.fillStyle = "rgba(10,14,16,.34)"; g.fillRect(0, 0, pw, h); } }
    if (ph && art) { g.save(); g.globalCompositeOperation = "color-dodge"; g.fillStyle = ex ? "#343434" : "#3a3a3a"; g.fillRect(0, 0, pw, h); g.restore(); }
    if (hid) net(g, pw, h, ph, U);
    // the name's own shade over the foot of the window
    if (T) { var y1 = h - nh - (ph ? 7 : 16 * U), gr = g.createLinearGradient(0, y1, 0, h); gr.addColorStop(0, "rgba(6,10,12,0)"); gr.addColorStop(ph ? .36 : .3, "rgba(6,10,12,.82)"); gr.addColorStop(1, "rgba(6,10,12,.94)"); g.fillStyle = gr; g.fillRect(0, y1, pw, h - y1);
      font(g, z); g.fillStyle = "#fff"; g.textAlign = "left"; g.textBaseline = "middle"; T[0].forEach(function (t, n) { g.fillText(t, nx, h - nh + z * .54 + n * z * .96, ph ? av : pw); }); }
    // the three numbers, each always in its place
    var r3 = h / 3, vals = [], nz = ph ? 14 : Math.max(14, 23 * U), nar = ph && w < 74;
    ["atk", "dur", "conc"].forEach(function (k, n) {
      var v = k === "atk" ? (has ? String(+u.atkn || 0) : "–") : k === "dur" ? (ph || w < 150 * U ? String(left) : left + "/" + dur) : String(u.conc == null ? "–" : u.conc), now = k === "atk" ? (has ? +u.atkn : null) : +u[k], was = k === "atk" ? f.atkn : f[k], way = now == null || was == null || isNaN(now) || (k === "dur" && dmg) ? 0 : now > +was ? 1 : now < +was ? -1 : 0, none = k === "atk" && !has;
      var y = r3 * n, my = y + r3 / 2 + .5, zz = nz, tri = way ? zz * .42 : 0, ic = nar ? 0 : zz * .72, gap = ph ? 1.5 : 3 * U, tw;
      g.fillStyle = NUM[k][0]; g.fillRect(pw, y, col, r3 + .5); if (k === "dur" && dmg) cracked(g, pw, y, col, r3 + .5); g.fillStyle = "rgba(255,255,255,.2)"; if (n) g.fillRect(pw, y, col, 1); font(g, zz); tw = g.measureText(v).width; if (ic + gap + tw + (tri ? tri + 1 : 0) > col - 2) ic = 0; while (!ph && zz > 14 && tw + ic + gap + tri > col - 4) { zz -= .5; font(g, zz); tw = g.measureText(v).width; }
      var x = pw + (col - tw - (ic ? ic + gap : 0) - (tri ? tri + 1 : 0)) / 2 - (ph && !nar && !tri ? 2.8 : 0); if (ic) { mark(g, k, x, my - ic / 2 - .5, ic, none ? "#8f9a9c" : NUM[k][1]); x += ic + gap; }
      g.fillStyle = k === "dur" && dmg ? "#fff" : way < 0 ? DOWN : way > 0 ? UP : none ? "#c2cbcb" : "#fff"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(v, x, my); vals.push(k + ":" + v + (way > 0 ? "^" : way < 0 ? "v" : ""));
      if (tri) { x += tw + 1; g.beginPath(); if (way > 0) { g.moveTo(x, my + tri * .45); g.lineTo(x + tri / 2, my - tri * .5); g.lineTo(x + tri, my + tri * .45); } else { g.moveTo(x, my - tri * .45); g.lineTo(x + tri / 2, my + tri * .5); g.lineTo(x + tri, my - tri * .45); } g.closePath(); g.fill(); }   // raised or lowered: a triangle as well as the colour
    });
    g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(pw, 0, 1, h);
    // whose it is, by shape, at the top left: the square or the diamond on the phone, the unit's military symbol with its size above it on a wide screen. An Effect lying Hidden is no unit: it wears no
    // unit's symbol. A unit whose painting has not come stands as its large symbol, which says the same: it wears no second one
    var unit = !!SYMBOL[id], x2 = sx, mid = sx + ss / 2, hidden = null;
    if (!ph && unit && art) { var sb = foe ? 14.5 * U : 11.5 * U, sa = foe ? sb : sb * 1.5, ech = size(u.name), roof = /decoy/.test(code) ? .62 * sb : 0; mid = 7 * U + sb + (ech ? (foe ? 5 : 9) * U : 0) + roof;   /* a decoy's symbol has a dashed roof: its size stands above that */ g.save(); g.shadowColor = "rgba(0,0,0,.95)"; g.shadowBlur = 6 * dpr; symbol(g, code, foe, 7 * U + sa, mid, sb, "", 0, true); g.restore(); if (ech) sizeMark(g, 7 * U + sa, mid - sb - roof - (foe ? 4 : 5.5) * U, ech, U); if (ex) { g.save(); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, 2 * sa + 14 * U, mid + sb + 3 * U); g.restore(); } sign("side", 5 * U, 2 * U, 2 * sa + 4 * U, mid + sb); x2 = 7 * U + 2 * sa + 9 * U; }
    else if (art || !unit) { var s1 = ph ? ss : ss * 1.15; mid += ph ? 0 : 2 * U; sideSign(g, foe, sx + ss / 2, mid, s1, ex); sign("side", 0, 0, sx + s1 + 2, mid + s1 / 2 + 2); x2 = sx + s1 + (ph ? 4 : 9 * U); }
    // its states, beside it
    if (ex) { var ld = ph ? 8 : 12 * U; if (ph) x2 -= 2;   /* close to the square, so that an attack's numbers leave the light whole */ lamp(g, x2 + ld / 2 + 1, mid, ld); sign("exhausted", x2 - 1, mid - ld / 2 - 2, ld + 4, ld + 4); x2 += ld + (ph ? 7 : 10 * U); }
    if (hid) { var es = ph ? 14 : 19 * U; eye(g, x2, mid - es / 2, es); hidden = { x: x2, y: mid - es / 2, w: es + 4, h: es }; sign("hidden", hidden.x, hidden.y, hidden.w, hidden.h); }
    if (u.attached) { var tw1 = ph ? 17 : 25 * U, th1 = ph ? 13 : 17 * U, tx1 = pw - tw1 - (ph ? 2 : 4 * U), ty1 = ph ? 1.5 : 2.6 * U; tab(g, tx1, ty1, tw1, th1, ph ? 14 : Math.max(14, 16 * U)); sign("tucked", tx1, ty1, tw1, th1); }
    if (ex) { g.save(); g.shadowColor = "rgba(0,0,0,.95)"; g.shadowBlur = 9 * U * dpr; g.shadowOffsetY = 3 * U * dpr; g.strokeStyle = "rgba(0,0,0,.5)"; g.lineWidth = 5 * U; path(-1); g.stroke(); g.restore(); }
    g.restore(); rim(g, path, foe, ex, ph, U);
    return { chip: null, bandText: null, nameH: -1, picH: Math.max(8, h - nh), numY: 0, w: w, h: h, name: T ? T[0].join(" ") : "", nameFits: true, namePx: z, fields: ["atk", "dur", "conc"], values: vals, numPx: nz, states: st, dmg: dmg, left: left, dur: dur, atk: has, form: "s19b", q: 1,
      f45: { key: id, art: art, code: code, word: T ? nm : "", px: T ? z : 0, symbolPx: wordPx, pw: pw, clear: cl, head: 0, foot: nh, hid: hidden, signs: signs } };
  }

  /* the price to ready or repair, on the piece: over the middle of the window, under its signs, never on a number or the name (on two lines on a narrow piece) */
  function price(o, n) {
    var r = o.r, p = o.t.f45, k = (r.r - r.l) / o.t.w, ph = innerHeight < 500, u = ph ? 1 : window.S19Q.sizes().u, two = ph && p.pw < 60, w = p.pw * k, low = p.signs.reduce(function (m, s) { return s.is === "tucked" ? m : Math.max(m, s.y + s.h); }, 0) * k;
    return '<b class="s19gC s20fPrice" data-uid="' + o.uid + '" style="left:' + Math.round(r.l + (two ? w - 45 : 3 * u)) + "px;right:auto;top:" + Math.round(r.t + (ph ? 16 : low + 2 * u)) + "px;font-size:" + (ph ? 14 : Math.max(14, 16 * u)) + "px;line-height:" + (ph ? 14 : Math.max(16, 20 * u)) + 'px;padding:0 3px;letter-spacing:0;text-align:center">' + n + (two ? "<br>" : " ") + "SUPPLY</b>";
  }

  /* the pieces in words, for a page that is read aloud: the pieces are painted, so each has a line here with its full name, its numbers and its
     states. An enemy's Hidden card says that it is one, and the two things its back shows. */
  function sentence(u, foe, row) {
    var a = [foe ? "Enemy" : "Your"], where = window.S20P && S20P.on() && S20P.where(u.uid) || (row === "front" ? "Frontline" : "Rear Area"), d = +u.dmg || 0, of = +u.dur || 0;
    if (foe && u.hidden) return "Enemy Hidden card, " + where + "." + (d ? " Damaged, " + d + "." : "") + (u.ex ? " Exhausted." : "");
    a = (foe ? "Enemy " : "Your ") + u.name + ", " + where + ". " + (window.S19Q_IN.hasAtk(u) ? "ATK " + u.atkn : "No attack") + ", Durability " + Math.max(0, of - d) + " of " + of + ", Concealment " + (u.conc == null ? "none" : u.conc) + ".";
    if (d) a += " Damaged, " + d + "."; a += u.ex ? " Exhausted." : " Ready."; if (u.hidden) a += " Hidden."; if (u.attached) a += " Attached: " + (u.attached.name || "a card") + "."; return a;
  }
  var SAID = "";
  function say() {
    if (!(window.S45 && S45.on && S45.on()) || !window.S19Q_IN) return; var v = window.S19Q_IN.G().view; if (!v || !v.you) return; var h = "";
    [["you", false], ["bot", true]].forEach(function (s) { ["front", "rear"].forEach(function (r) { (v[s[0]] && v[s[0]][r] || []).forEach(function (u) { if (u && (u.name || u.hidden)) h += "<li>" + String(S45.short(sentence(u, s[1], r))).replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</li>"; }); }); });
    if (h === SAID) return; SAID = h; var e = document.getElementById("s20fSay"); if (!e) { e = document.createElement("ul"); e.id = "s20fSay"; e.setAttribute("aria-label", "Cards on the table"); e.style.cssText = "position:absolute;width:1px;height:1px;margin:0;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap"; document.body.appendChild(e); } e.innerHTML = h;
  }
  if (window.S45 && S45.wanted) setInterval(say, 600);

  // ---------------------------------------------------------------- M0-78b: the words beside the rows, and the question's line, clear of every piece (the doors on field() and place() of the table)
  /* a row's label ends before the row's first card: it keeps its place while there is room, moves left as the row fills, and at the last sets its letters closer.
     The Contest's plate stands at the right end of its line, so that the question beside it has the more room */
  var ROWS = "";
  function rows(P, L) {
    if (!L.phone) return; var el = document.getElementById("s19bField"), key = el.dataset.h + P.rows.map(function (r) { return r.strip ? "" : Math.round(r.l); }).join(), c = el.querySelector(".ct"), b = window.S20VB, big = b ? Math.min(20, Math.round(14 * b.ts())) : 14; key += "|" + big; if (key === ROWS && el.dataset.s20y) return; ROWS = key; el.dataset.s20y = "1";
    P.rows.forEach(function (r) {
      if (r.places) return;   /* M0-04: a row of the ten slots has room for its name, always the same */
      var e = !r.strip && r.cards.length && !r.more && el.querySelector(".row." + r.side + r.where + ":not(.band) em"); if (!e) return; e.classList.remove("s20yT"); e.style.left = ""; var room = r.l - r.x0 - 3, at, z = big; do { e.style.fontSize = z > 14 ? z + "px" : ""; z -= 1; } while (z >= 14 && (e.offsetWidth > room || e.offsetHeight > r.h)); at = e.offsetLeft;   /* the Text size setting, as far as the row leaves room (M0-88b) */
      if (at + e.offsetWidth <= room) return; if (e.offsetWidth > room) e.classList.add("s20yT"); e.style.left = Math.max(0, Math.floor(room - e.offsetWidth)) + "px"; });
    if (c) { if (b) b.contest(c); atEnd(c, L); }
  }
  function atEnd(c, L) { c.style.left = Math.round(L.r - document.getElementById("s19bField").getBoundingClientRect().left - c.offsetWidth / 2) + "px"; }
  /* the question's line on a phone: one row between the plates at the top and the first row of cards. What does not fit there runs up, not down: its
     first words take the free place between the Mission Track and the enemy's plate, one row or two, and the rest stands below them */
  var SAYS = "";
  function sayAt(e, P, L, l, r) {
    var c = document.querySelector("#s19bField .ct"), tr = document.getElementById("mtrack"), fo = document.getElementById("foe"), cr = c && c.getBoundingClientRect(), first = P.units.reduce(function (m, q) { return q.side === "foe" ? Math.min(m, q.t) : m; }, L.t + 61), b = window.S20VB, ROW = 16, top, W, k = 0, z = b ? Math.min(21, Math.round(14 * b.ts())) : 14, over = L.t + 44, wide = function () { cr = c && c.getBoundingClientRect(); W = Math.round((cr && cr.width && cr.top < first ? cr.left - 8 : r - 4) - l); }, end = function (x, s) { return x ? Math.round(x.getBoundingClientRect()[s]) : 0; };
    var key = [e.textContent, c ? c.textContent + (c.dataset.said || "") : "", Math.round(first), l, r, z, over, end(tr, "right"), end(fo, "left")].join("|"); if (key === SAYS && e.style.width && (e.dataset.up === "0" || e.querySelector("i"))) return;
    if (c && b) { c.dataset.said = "1"; c.classList.remove("short"); atEnd(c, L); } wide(); top = Math.floor(first) - 2 - ROW; SAYS = [e.textContent, c ? c.textContent + (c.dataset.said || "") : "", Math.round(first), l, r, z, over, end(tr, "right"), end(fo, "left")].join("|");
    var rowsNow = function () { var s = e.querySelector("span") || e, y = {}; Array.prototype.forEach.call(s.getClientRects(), function (q) { y[Math.round(q.top)] = 1; }); return Object.keys(y).length; }, tidy = function () { Array.prototype.forEach.call(e.querySelectorAll("i"), function (x) { e.removeChild(x); }); };
    tidy(); if (e.firstChild && e.firstChild.nodeType === 3) { var s0 = document.createElement("span"); s0.appendChild(e.firstChild); e.appendChild(s0); }   // as S45's ground() does, a moment later
    var n = 1, lay = function () { ROW = z + 2; top = Math.floor(first) - 2 - ROW; e.style.cssText = "left:" + l + "px;top:" + top + "px;width:" + W + "px;--b-say:" + z + "px"; n = rowsNow(); }; e.classList.remove("s20yT");
    /* M0-88b: as large as the setting asks while it stands on one line, or on two that both end above the first card and under the plates; the Contest's plate gives up its word first */
    for (var two = false; ; z--) { lay(); two = n > 1 && top - (n - 1) * ROW >= over && W > 0; if ((n === 1 && (top >= over || z <= 14)) || two || z <= 14) break; }
    if (n > 1 && !two && c && b) { c.classList.add("short"); atEnd(c, L); wide(); lay(); }
    if (n > 1 && !two) { e.classList.add("s20yT"); n = rowsNow(); if (n > 1) { e.classList.remove("s20yT"); n = rowsNow(); } }   /* a word too long: the letters a little closer, before any word goes up */
    if (two) e.style.top = top - (n - 1) * ROW + "px"; else if (n > 1 && tr && fo) { var a = tr.getBoundingClientRect().right + 6 - l, b = l + W - fo.getBoundingClientRect().left + 6;
      for (k = 1; k <= 2 && n > k; k++) { tidy(); [["left", a], ["right", b]].forEach(function (q) { var i = document.createElement("i"); i.style.cssText = "float:" + q[0] + ";width:" + Math.max(0, Math.round(q[1])) + "px;height:" + k * ROW + "px"; e.insertBefore(i, e.firstChild); }); e.style.top = top - k * ROW + "px"; n = rowsNow(); if (n <= k + 1) break; } k = Math.min(k, 2); if (n > k + 1) { e.classList.add("s20yT"); n = rowsNow(); } }
    e.dataset.up = String(k); e.dataset.rows = String(n);
  }

  window.S20F = Object.assign(window.S20F || {}, { say: say, rows: rows, sayAt: sayAt, price: price, draw: draw, load: load, ready: function () { return V; }, BOX: BOX, SYMBOL: SYMBOL, WORD: WORD, NAME: NAME, symbol: symbol, sideSign: sideSign, size: size, signs: { lamp: lamp, eye: eye, tab: tab }, failed: FAILED, images: IMG });
  if (window.S45 && S45.wanted) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load); else setTimeout(load, 0); }
})();
