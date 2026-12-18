// Shadows & Steel: Land 4.2.1 card faces (Sprint 17, package 9b). Turns one row of the lead's 4.2.1 Cards.csv (land421/data/Cards.csv,
// read by his column names) into the face data cardface.js draws, in the live game's current card template, with no Survivability.
//   Land421Faces.face(row, byId)  -> face data for CardFace.draw (byId: every row by card_id, for an upgrade's "Upgrades from" title)
//   Land421Faces.meta(rows)       -> printed values by title (Investment, ISR), as CardFace's options.meta
//   Land421Faces.printed(row)     -> the printed words a face must carry (title, stamps, lines, costs, limits), for the check script
//   Land421Faces.parseCSV(text)   -> rows as objects (a small CSV reader; quotes and commas inside quotes)
// Every printed line goes on the face word for word: the stamp is the heading, then its limit and cost, then the line. Nothing is cut.
// The face sets fields only this file sets (nosurv, namesplit, typeword, bar, valuerow), so released cards draw exactly as before.
(function () {
"use strict";
var CLS = { M2: "M2", C2: "C2", Fires: "FIRES", FIRES: "FIRES", PROT: "PROT", SUST: "SUST", INT: "INTEL", INTEL: "INTEL", INFO: "INFO", JOINT: "JOINT" };
var EMPTY = { "": 1, "-": 1, "\u2013": 1, "\u2014": 1 };
function val(x) { x = String(x == null ? "" : x).trim(); return EMPTY[x] ? "" : x; }
function num(x) { x = val(x); return x === "" ? null : (isNaN(+x) ? x : +x); }
function words(x, sep) { return val(x) ? val(x).split(sep).map(function (w) { return w.trim(); }).filter(Boolean) : []; }
function line(stamp, body, cost, limit) {   // "Stamp: Limit · Cost: body", as printed (the card's own {ONCE_ROUND} badge reads "Once per round")
  stamp = val(stamp); body = val(body); cost = val(cost); limit = val(limit);
  if (!stamp && !body) return "";
  var pre = [limit, cost].filter(Boolean).join(" \u00b7 ");
  return (stamp || "Line") + ": " + (pre ? pre + ": " : "") + body;
}
function profile(atk, range, target, extra) {   // "ATTACK: ATK 3 · Close · Land": cardface puts the ATK at the right of the heading
  if (num(atk) == null || !val(range)) return "";
  return "ATTACK: ATK " + val(atk) + " \u00b7 " + val(range) + (val(target) ? " \u00b7 " + val(target) : "") + (extra ? " \u00b7 " + extra : "");
}
function typeWord(r) {
  var lay = val(r.layout), tags = words(r.tags, "\u2022");
  if (lay === "Effect") return "EFFECT \u00b7 " + String(tags[0] || "").toUpperCase();
  if (lay === "Permanent" || lay === "Forward") return "BASE \u00b7 " + (val(r.base_type) || lay).toUpperCase();
  var tw = lay === "Enabler" ? "ENABLER" : "CAPABILITY";
  return tw;
}
function face(r, byId) {
  var lay = val(r.layout), effect = lay === "Effect", base = lay === "Permanent" || lay === "Forward", cls = CLS[val(r.joint_class)] || "JOINT";
  var tags = words(r.tags, "\u2022"), lines = [], gen = val(r.generation);
  if (!effect) { var p = profile(r.atk, r.range, r.target, val(r.on_station) ? "ON STATION " + val(r.on_station) : ""); if (p) lines.push(p); }
  lines.push(line(r.stamp, r.body, r.cost_1, r.limit_1));
  var second = line(r.second, r.more, r.cost_2, r.limit_2);
  if (lay === "Enabler") {   // the attached strip (3.5 p.15): where it may ride, the bonus row, the alternate profile, then its attached line
    var bonus = [["atk_delta", "ATK"], ["dur_delta", "DUR"], ["conc_delta", "CONC"]].filter(function (b) { return val(r[b[0]]); }).map(function (b) { return val(r[b[0]]) + " " + b[1]; });
    var att = "Attached \u00b7 " + (val(r.attached_name) || val(r.title)) + ": To " + val(r.eligible) + "." + (bonus.length ? " Bonus " + bonus.join(", ") + "." : "");
    if (num(r.alt_atk) != null && val(r.alt_range)) att += " Alternate profile ATK " + val(r.alt_atk) + " \u00b7 " + val(r.alt_range) + (val(r.alt_target) ? " \u00b7 " + val(r.alt_target) : "") + ".";
    lines.push(att);
  }
  if (second) lines.push(second);
  if (num(r.stock) != null || num(r.gain) != null || num(r.lift) != null) lines.push("Base: Stock " + (val(r.stock) || "\u2013") + " \u2022 Gain " + (val(r.gain) || "\u2013") + " \u2022 Lift " + (val(r.lift) || "\u2013"));
  if (effect && val(r.pulse_tag)) lines.push("Pulse: " + val(r.pulse_tag));
  if (val(r.mission_timer)) lines.push("Mission timer: " + val(r.mission_timer));
  var up = val(r.upgrade_from), upRow = up && byId ? byId[up] : null;
  var vr = effect ? [["Supply Cost", num(r.deploy_or_supply)], ["ISR Cost", num(r.isr)], ["Investment", num(r.investment), 1]]
    : lay === "Permanent" ? [["Homefront Loss", num(r.hf)], ["Investment", num(r.investment), 1]]
    : lay === "Forward" ? [["Deploy Cost", num(r.deploy_or_supply)], ["Homefront Loss", num(r.hf)], ["Investment", num(r.investment), 1]]
    : [["Deploy Cost", num(r.deploy_or_supply)], ["Ready Cost", num(r.ready)], ["Homefront Loss", num(r.hf)], ["Investment", num(r.investment), 1]];
  return {
    name: val(r.title), id: val(r.card_id), cls: cls, gen: gen || (base ? "\u2013" : "I"), cap: !effect, nosurv: true, namefit: true, land421: true,
    namesplit: val(r.title).indexOf(" | ") > 0, typeword: typeWord(r), bar: val(r.joint_class) + " | " + tags.join(" \u00b7 "),
    sub: effect ? (tags[0] || "") : "", kind: effect ? "Effect" : lay, timer: effect ? (val(r.timer) === "H" ? 0 : num(r.timer)) : null,
    tags: tags.join(" "), lines: lines.filter(Boolean), conc: num(r.conc), dur: num(r.dur), hf: num(r.hf),
    atkn: num(r.atk), range: val(r.range).split(" ")[0], costn: num(r.deploy_or_supply), cost: val(r.deploy_or_supply), ready: num(r.ready),
    upfrom: upRow ? val(upRow.title) : up, valuerow: vr, art: val(r.art)
  };
}
function meta(rows) { var out = {}; rows.forEach(function (r) { out[val(r.title)] = { inv: num(r.investment), isr: num(r.isr), req: [] }; }); return out; }
function printed(r) {   // the printed words of a row, each of which must be on the face word for word
  return ["title", "stamp", "body", "second", "more", "cost_1", "limit_1", "cost_2", "limit_2", "eligible", "attached_name", "alt_range", "alt_target", "target", "base_type"]
    .map(function (k) { return [k, val(r[k])]; }).filter(function (kv) { return kv[1]; });
}
function parseCSV(text) {
  text = String(text).replace(/^\ufeff/, ""); var rows = [], row = [], cell = "", q = false;
  for (var i = 0; i < text.length; i++) { var c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c; }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  var head = rows.shift() || []; return rows.filter(function (r) { return r.length > 1; }).map(function (r) { var o = {}; head.forEach(function (h, j) { o[h.trim()] = r[j] == null ? "" : r[j]; }); return o; });
}
window.Land421Faces = { face: face, meta: meta, printed: printed, parseCSV: parseCSV };
})();
