/* Sprint 19, E5: the lead's card template v8.3.3 as docs/plans/four_point_zero/card_faces/face45.js draws it, put in here when the page is
   staged (patches_99_zzzz_s19r_table.py), so there is one copy of it in the repository. It only defines window.Face45. */
/* face45.js: draws one card of the redesign from one row of data, as one SVG picture made of
   shapes and live text. The measures are the lead's Master Card Template & Style Guide v8.3.3;
   each constant names the guide's page. "Studio choice" marks a measure the guide does not give
   (each is listed in Guide_Gaps_v0.1.md). One unit is a tenth of a millimetre: 700 x 1200 is the
   70 x 120 mm trimmed card. Nothing here knows a card by its number: all of it comes from the row. */
(function (root) {
  "use strict";
  const PT = 3.5278;                       // one printer's point, in tenths of a millimetre

  const G = {
    W: 700, H: 1200, BLEED: 30,            // p2 Trim / Bleed
    SAFE: 25,                              // p2, p5 text at least 2.5 mm inside the trim
    RAIL_W: 125, RAIL_H: 220,              // p2 Top-Left Economy Rail
    SPINE_W: 55, CAP_Y: 235, BODY_Y: 275, FOOT_Y: 545, SPINE_END: 590, // p2 Left Spine
    META_H: 65,                            // p2 Top-Right Metadata Tab
    ACCESS_Y: 120, ACCESS_TAB: 58, ACCESS_GAP: 10,  // p2 Base Access Rail
    CREDIT_TOP: 380, CREDIT_END: 670,      // p2 Art-Zone Photo Credit
    STAT_X: 365, STAT_Y: 1090, STAT_COL: 111.6,     // p2 Bottom Stat Cluster
    TUCK_H: 250, FOLD: 12.5, SPINE_TUCK: 40,        // p2 Attached Tuck Strip
    ALONE_H: 65,                           // p4 Enabler: 6.5 mm STANDALONE stat strip
    PANEL: 670,                            // p1 "upper 55%+", p2 the credit's end: panel top at 67 mm
    PANEL_MIN: 600,                        // p5 check 2: never above half the card
    BODY_PT: 9.5, MICRO_PT: 6.5,           // p5 minimum sizes
    BODY_FLOOR_PT: 5,                      // studio choice: how far words shrink before they spill
    LEAD: 1.19,                            // studio choice: line spacing of the rules text
    DISPOSAL_H: 72,                        // studio choice, from the rulebook's p7 picture
    TUCK_STAT_H: 80,                       // studio choice, from the rulebook's p8 picture
    PAD: 28,                               // studio choice: side margin of the words
    PIPE_GAP: 16                           // studio choice
  };
  // p3 full-word phase tabs, longest names first so the reader below finds them whole
  const PHASES = {
    "MISSION TRACK": "#8E7CC3", "SUSTAINMENT": "#E8C26C", "OPERATIONS": "#B6CE7C", "ASSESSMENT": "#9EC8E6",
    "MANEUVER": "#A8C686", "COMMAND": "#F0B262", "BATTLE": "#E2746A", "PASSIVE": "#475569"
  };
  const PHASE_RE = /(mission track|sustainment|operations|assessment|maneuver|command|battle|passive)/i;
  // p4: longest word first. SPACE and CYBER are the same length: SPACE first (studio choice).
  const DOMAIN_ORDER = ["MARITIME", "SPACE", "CYBER", "LAND", "AIR"];
  // The stand-in for Oswald: capital height as a share of type size, and the squeeze.
  const DISPLAY = { cap: 0.70, squeeze: 0.80 };
  const MONO = { squeeze: 0.92 };

  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const r1 = n => Math.round(n * 10) / 10;

  /* ---- measuring words ------------------------------------------------ */
  let pen = null, families = null;
  function readFamilies() {
    const host = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    host.setAttribute("class", "f45"); host.setAttribute("style", "position:absolute;width:0;height:0");
    host.innerHTML = '<text class="d">x</text><text class="b">x</text><text class="m">x</text>';
    document.body.appendChild(host);
    const f = [...host.children].map(t => getComputedStyle(t).fontFamily);
    host.remove();
    return { d: f[0], b: f[1], m: f[2] };
  }
  const widths = new Map();
  function width(kind, weight, size, text) {          // in tenths of a millimetre
    const key = kind + weight + text;
    if (!widths.has(key)) {
      if (!pen) { pen = document.createElement("canvas").getContext("2d"); families = readFamilies(); }
      pen.font = weight + " 100px " + families[kind];
      widths.set(key, pen.measureText(text).width / 100);
    }
    return widths.get(key) * size;
  }
  const dispW = (text, cap) => width("d", 600, cap / DISPLAY.cap, text) * DISPLAY.squeeze;

  /* ---- small drawing helpers ------------------------------------------- */
  const poly = (pts, cls, extra) => `<polygon class="${cls || ""}" points="${pts.map(p => r1(p[0]) + "," + r1(p[1])).join(" ")}" ${extra || ""}/>`;
  const rect = (x, y, w, h, cls, extra) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" class="${cls || ""}" ${extra || ""}/>`;
  const box = b => b ? ` data-box="${b.map(r1).join(",")}"` : "";
  // Display words (the Oswald stand-in). cap = the height of a capital letter. x is the anchor.
  function disp(text, x, y, cap, o) {
    o = o || {};
    const size = cap / DISPLAY.cap, sq = o.squeeze || DISPLAY.squeeze;
    return `<text class="d ${o.cls || ""}" data-role="${o.role || "label"}"${box(o.box)} font-size="${r1(size)}" text-anchor="${o.anchor || "middle"}" ` +
      `transform="translate(${r1(x)} ${r1(y)})${o.turn ? " rotate(-90)" : ""} scale(${sq} 1)">${esc(text)}</text>`;
  }
  // Display words made smaller until they fit w; never below `least` (a capital's height).
  function fitCap(text, cap, w, least) {
    const now = dispW(text, cap);
    return now <= w ? cap : Math.max(least, cap * w / now);
  }

  /* ---- the domain pictures (p4): our own plain silhouettes, 100 x 60 --- */
  const ICONS = {
    LAND: '<path d="M4 40h12l6-12h20l4-10h24l5 10h13v3H76l3 9h15l4 7-10 11H14L2 47z"/><path d="M46 20H8v5h36z"/>',
    AIR: '<path d="M98 30 78 25 60 24 36 3h-9l12 21-18 1-10-11H4l6 16-6 16h7l10-11 18 1-12 21h9l24-21 18-1z"/>',
    MARITIME: '<path d="M2 38h96l-12 18H14z"/><path d="M22 36V26h14v-8h8V4h5v14h9v8h16v10z"/><path d="M76 36v-6h16v3H82v3z"/>',
    SPACE: '<path d="M2 16h30v28H2zM68 16h30v28H68z"/><path d="M38 14h24v32H38zM32 28h6v4h-6zM62 28h6v4h-6z"/><path d="M40 50a10 8 0 0 0 20 0z"/>',
    CYBER: '<circle cx="50" cy="30" r="9"/><g fill="none" stroke="currentColor" stroke-width="4"><path d="M50 30 22 10M50 30 78 10M50 30 22 50M50 30 78 50M50 30H12M50 30h38"/></g><circle cx="22" cy="10" r="6"/><circle cx="78" cy="10" r="6"/><circle cx="22" cy="50" r="6"/><circle cx="78" cy="50" r="6"/><circle cx="10" cy="30" r="6"/><circle cx="90" cy="30" r="6"/>'
  };
  const icon = (name, x, y, h, colour) => ICONS[name]
    ? `<g data-icon="${name}" transform="translate(${r1(x)} ${r1(y)}) scale(${r1(h) / 60})" fill="${colour}" style="color:${colour}">${ICONS[name]}</g>` : "";

  /* ---- shared shapes every card points to (put once in the page) ------- */
  function defs() {
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
      <linearGradient id="f45-metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9ADAF"/><stop offset=".22" stop-color="#6E7376"/><stop offset=".45" stop-color="#8F9497"/><stop offset=".7" stop-color="#565B5E"/><stop offset="1" stop-color="#7E8386"/></linearGradient>
      <linearGradient id="f45-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2C86C"/><stop offset=".45" stop-color="#F8DC9A"/><stop offset="1" stop-color="#E3B454"/></linearGradient>
      <linearGradient id="f45-c2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D45B12"/><stop offset="1" stop-color="#8C3808"/></linearGradient>
      <linearGradient id="f45-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9ECEE"/><stop offset=".5" stop-color="#7C8184"/><stop offset="1" stop-color="#C3C8CB"/></linearGradient>
      <linearGradient id="f45-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#000" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <pattern id="f45-brush" width="60" height="7" patternUnits="userSpaceOnUse"><path d="M0 1h60M0 4.4h60" stroke="#fff" stroke-opacity=".07" stroke-width=".8"/><path d="M0 2.7h60M0 6h60" stroke="#000" stroke-opacity=".09" stroke-width=".8"/></pattern>
      <pattern id="f45-grid" width="36" height="22" patternUnits="userSpaceOnUse"><path d="M36 0H0V22" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width="1.2"/></pattern>
      <clipPath id="f45-trim"><rect width="700" height="1200" rx="26"/></clipPath>
    </defs></svg>`;
  }
  const metal = (pts, extra) => poly(pts, "", 'fill="url(#f45-metal)" ' + (extra || "")) + poly(pts, "", 'fill="url(#f45-brush)"') +
    poly(pts, "", 'fill="none" stroke="url(#f45-edge)" stroke-width="3" stroke-linejoin="round"');

  /* ---- rules words: bold and gold runs, wrapped to a width ------------- */
  // Bold: the payment before the dash or colon, and the rulebook's named keywords.
  // Gold: a printed change to a number (+2 ATK), as on the guide's own MIB card (p1).
  const KEYWORDS = /(\bbreakthrough \d|\bguard(?:ing)?\b(?=[.,:]|$)|\bGUARD\b|\bROUT\b|\bfirst strike\b|\bsalvage \d|\brequisition \d|\bforecast \d|\breveal \d(?=\.)|\bIPOE \d|\binnovate \d|\bhold \d)/i;
  const GOLD = /([+][\dX]+ (?:ATK|DUR|CONC|ISR|Supply|Restock)\b)/;
  function runs(text, bold) {
    if (bold) return [{ t: text, c: "k" }];
    const out = [];
    const lead = /^((?:Exhaust|Pay|Salvage|SALVAGE|Discard)\b[^—:.]{0,60}?(?::| —))(?=\s)/.exec(text);
    let rest = text;
    if (lead) { out.push({ t: lead[1], c: "k" }); rest = text.slice(lead[1].length); }
    rest.split(GOLD).forEach((part, i) => {
      if (i % 2) { out.push({ t: part, c: "g" }); return; }
      part.split(KEYWORDS).forEach((p, j) => { if (p) out.push({ t: p, c: j % 2 ? "k" : "" }); });
    });
    return out;
  }
  function wrap(text, size, w, first, bold) {      // first = room taken at the start of line one
    const words = [];
    runs(text, bold).forEach(r => r.t.split(/(\s+)/).forEach(t => { if (t) words.push({ t: t, c: r.c, space: /^\s+$/.test(t) }); }));
    // Words glued without a space between two runs ("(" + "Guard" + ".") travel together.
    const clumps = [];
    words.forEach(k => {
      const last = clumps[clumps.length - 1];
      if (k.space) clumps.push({ space: true, bits: [k] });
      else if (last && !last.space) last.bits.push(k); else clumps.push({ bits: [k] });
    });
    const wOf = c => c.bits.reduce((n, b) => n + width("b", b.c ? 700 : 400, size, b.t), 0);
    const lines = [{ x: first || 0, bits: [] }];
    let at = first || 0, gap = null;
    clumps.forEach(c => {
      if (c.space) { gap = c; return; }
      const cw = wOf(c), gw = gap ? width("b", 400, size, " ") : 0;
      let line = lines[lines.length - 1];
      if (at + gw + cw > w && (line.bits.length || line.x)) { lines.push(line = { x: 0, bits: [] }); at = 0; }
      else if (gap && line.bits.length) { line.bits.push({ t: " ", c: "" }); at += gw; }
      line.bits.push(...c.bits); at += cw; gap = null;
    });
    return lines;
  }
  function drawLines(lines, x, y, size, b) {
    return lines.map((l, i) => l.bits.length ? `<text class="b body" data-role="body"${box(b)} x="${r1(x + l.x)}" y="${r1(y + i * size * G.LEAD)}" font-size="${r1(size)}">` +
      l.bits.map(k => k.c ? `<tspan class="${k.c}">${esc(k.t)}</tspan>` : esc(k.t)).join("") + "</text>" : "").join("");
  }

  /* ---- the timing line: phase tabs and the words beside them ----------- */
  function timingBits(tim) {                  // "Operations • Action" -> tab, word
    const bits = [];
    String(tim || "").split(PHASE_RE).forEach((p, i) => {
      if (i % 2) { bits.push({ tab: p.toUpperCase() }); return; }
      const t = p.replace(/^[\s•]+|[\s•]+$/g, "");
      if (t) bits.push({ word: t });
    });
    return bits;
  }
  const TAB_CAP = 19, TAB_H = 33;             // studio choice: tab letters and tab height
  function drawTiming(bits, x, y, right) {    // y = the tab's top; returns svg and where it ends
    let s = "";
    bits.forEach(b => {
      if (b.tab) {
        const w = dispW(b.tab, TAB_CAP) + 20, c = PHASES[b.tab];
        s += poly([[x, y], [x + w, y], [x + w, y + TAB_H - 9], [x + w - 9, y + TAB_H], [x, y + TAB_H]], "", `fill="${c}" data-tab="${b.tab}"`);
        s += disp(b.tab, x + w / 2 - 1, y + (TAB_H + TAB_CAP) / 2, TAB_CAP, { cls: b.tab === "PASSIVE" ? "" : "dk", role: "tab", box: [x, y, w, TAB_H] });
        x += w + 9;
      } else {
        const t = b.word.toUpperCase(), w = dispW(t, TAB_CAP);
        s += disp(t, x, y + (TAB_H + TAB_CAP) / 2, TAB_CAP, { anchor: "start", role: "timing", box: [x, y, right - x, TAB_H] });
        x += w + 11;
      }
    });
    return { svg: s, end: x };
  }

  /* ---- a stack of abilities, laid out at one type size ----------------- */
  function layAbilities(list, x, w, size, inline) {
    let y = 0, out = [];
    const pitch = size * G.LEAD;
    list.forEach((a, i) => {
      if (i) y += pitch * 0.3;
      const bits = a.bits, t0 = y;
      if (inline && bits.length) {
        const end = drawTiming(bits, 0, 0, w).end;
        const lines = wrap(a.text, size, w, end > w * 0.75 ? w : end + 3);
        const rowH = Math.max(pitch, TAB_H + 4);
        out.push(ox => (oy, b) => drawTiming(bits, ox, oy + t0 + (rowH - TAB_H) / 2 - 1, ox + w).svg +
          drawLines(lines.slice(0, 1), ox, oy + t0 + rowH / 2 + size * 0.355, size, b) +
          drawLines(lines.slice(1), ox, oy + t0 + rowH + size * 0.92, size, b));
        y += rowH + (lines.length - 1) * pitch;
      } else {
        const lines = wrap(a.text, size, w, 0, a.bold);
        const head = bits.length ? TAB_H + 7 : 0;
        out.push(ox => (oy, b) => (head ? drawTiming(bits, ox, oy + t0, ox + w).svg : "") +
          drawLines(lines, ox, oy + t0 + head + size * 0.92, size, b));
        y += head + (a.text ? lines.length * pitch : 0);
      }
    });
    return { h: y, draw: (oy, b) => out.map(f => f(x)(oy, b)).join("") };
  }
  // The guide's minimum first; smaller only when the box is full, and the size is reported.
  function fitAbilities(list, x, w, room, inline) {
    let pt = G.BODY_PT, lay;
    for (;;) {
      lay = layAbilities(list, x, w, pt * PT, inline);
      if (lay.h <= room + 0.5 || pt <= G.BODY_FLOOR_PT) break;
      pt = Math.round((pt - 0.1) * 10) / 10;
    }
    return { lay: lay, pt: pt, spill: lay.h > room + 0.5, need: layAbilities(list, x, w, G.BODY_PT * PT, inline).h };
  }

  /* ---- the tiles -------------------------------------------------------- */
  function tile(x, y, w, h, label, value, o) {
    const cut = 14;
    let s = poly([[x, y], [x + w, y], [x + w, y + h - cut], [x + w - cut, y + h], [x, y + h]], "", `fill="${o.fill}" stroke="url(#f45-edge)" stroke-width="4" data-tile="${label}"`);
    const left = Math.max(x, G.SAFE), top = Math.max(y + 13, G.SAFE), cx = (left + x + w - 4) / 2, b = [x, y, w, h];
    const lc = 17, foot = o.foot;
    if (value === null) return s + disp(label, cx, (top + y + h) / 2 + 11, fitCap(label, 22, w - 14, 17), { cls: o.cls, role: "cost", box: b });
    const vc = foot ? 38 : 46, gap = foot ? 6 : 10;
    s += disp(label, cx, top + lc, fitCap(label, lc, x + w - 6 - left, 14), { cls: o.cls, role: "cost", box: b });
    s += disp(value, cx, top + lc + gap + vc, vc, { cls: o.valueCls || o.cls, role: "cost", box: b, squeeze: 0.88 });
    if (foot) s += disp(foot, cx, y + h - 9, fitCap(foot, 17, x + w - 6 - left, 14), { cls: o.cls, role: "cost", box: b });
    return s;
  }
  function statTile(i, y, h, label, value, o) {
    const x = G.STAT_X + i * G.STAT_COL, dead = value === "—";
    const fill = dead ? "var(--null)" : i === 0 ? "url(#f45-gold)" : i === 1 ? "var(--dur)" : "var(--conc)";
    const ink = dead ? "var(--null-ink)" : i === 0 ? "var(--gold-ink)" : i === 1 ? "var(--dur-ink)" : "var(--conc-ink)";
    const lab = dead ? ink : i === 2 ? "var(--conc-label)" : ink;
    const b = [x, y, G.STAT_COL, h], cx = x + G.STAT_COL / 2, lc = 17;
    const last = Math.min(y + h - 6, G.H - G.SAFE - 2), top = y + (h > 90 ? 13 : 6), vc = Math.min(44, last - top - lc - 6);
    const st = c => `style="fill:${c}"`;
    return rect(x, y, G.STAT_COL, h, "", `fill="${fill}" stroke="url(#f45-edge)" stroke-width="4" data-stat="${label}" data-strip="${o}"`) +
      disp(label, cx, top + lc, lc, { role: "stat", box: b }).replace("<text ", `<text ${st(lab)} `) +
      disp(value, cx, last, vc, { role: "stat", box: b, squeeze: 0.88 }).replace("<text ", `<text ${st(ink)} `);
  }
  const statRow = (y, h, v, name) => ["ATK", "DUR", "CONC"].map((l, i) => statTile(i, y, h, l, v[i], name)).join("");

  /* ---- what a row means on the face ------------------------------------- */
  const KIND = t => /attachment/i.test(t) && /effect/i.test(t) ? "HYBRID" : /base/i.test(t) ? "BASE" : /enabler/i.test(t) ? "ENABLER" : /effect/i.test(t) ? "EFFECT" : "CAPABILITY";
  const noAttack = c => !c.range || /^none$/i.test(c.range);
  const shown = v => v === null || v === undefined || v === "" ? "—" : String(v);
  function subtype(c) {                       // p4 ORDER, RESPONSE, MISSION, PULSE
    const t = c.abilities.map(a => a.timing).join(" | ");
    if (/pulse/i.test(t) || (c.keywords || []).some(k => /pulse/i.test(k))) return "PULSE";
    if (/mission track/i.test(t) || (c.timer && !/^H$/i.test(c.timer))) return "MISSION";
    const r = t.search(/response/i), a = t.search(/action|order/i);   // the half printed first names the card
    if (r < 0 && a < 0) return /^response/i.test(c.subtype || "") ? "RESPONSE" : "ORDER";
    return r >= 0 && (a < 0 || r < a) ? "RESPONSE" : "ORDER";
  }
  function lockup(name) {                     // p5 ACRONYM | FULL NAME; the bar of the title is drawn, never written
    let m = /^(.+?) \| (.+)$/.exec(name);
    if (m) return [m[1], m[2]];
    m = /^(.*\S)\s+\(([A-Z][A-Z0-9-]*)\)$/.exec(name);
    if (m) {
      const initials = m[1].split(/[\s-]+/).map(w => w[0]).join("").toUpperCase();
      if (initials.indexOf(m[2]) === 0) return [m[2], m[1]];
    }
    m = /^([A-Z]{2,}(?: \/ [A-Z]{2,})+)\s+(.+)$/.exec(name);
    return m ? [m[1], m[2]] : [null, name];
  }
  function pulseDomains(c) {
    const m = /exhaust an? ([a-z]+)(?: or ([a-z]+))? base/i.exec(c.abilities.map(a => a.text).join(" "));
    const list = m ? [m[1], m[2]].filter(Boolean) : [c.domain];
    return list.map(d => String(d).toUpperCase()).filter(d => ICONS[d]);
  }
  // Words of a timing line the guide places elsewhere on the same card (p4, p5): they are moved, not lost.
  function facedTiming(c, kind, a) {
    let t = a.timing;
    if (kind === "ENABLER") t = t.replace(/^Enabler\s*•\s*/i, "").replace(/^Attached \(Free Ready\)\s*•?\s*/i, "");
    if (kind === "HYBRID" && a.attached) t = t.replace(/\s*•\s*Attach \(Free Ready\).*$/i, "");
    if (kind === "HYBRID" && !a.attached) t = t.replace(/\s*•\s*Effect$/i, "");
    if (kind === "EFFECT") t = t.replace(/\s*•\s*(Pulse|Timer \d+|EXPEND)\b/gi, "");
    return t;
  }

  /* ---- one card ---------------------------------------------------------- */
  function plan(c, o) {
    o = o || {};
    const kind = KIND(c.type), permanent = kind === "BASE" && /permanent/i.test(c.type), degraded = !!c.degraded;
    const cls = degraded ? "DEGRADED" : c.cls;
    const rep = { flags: [], notPrinted: [], pt: G.BODY_PT };
    const flag = (code, words) => rep.flags.push({ code: code, words: words });
    let s = "";

    // Sort the abilities to their boxes, and take a Base's stores out to its logistics bar (p4).
    const abilities = c.abilities.map(a => ({ attached: !!a.attached, text: a.text, bits: timingBits(facedTiming(c, kind, a)) }));
    let stores = null;
    if (kind === "BASE") abilities.forEach(a => {
      const m = /^Stock (\d+) \/ Restock (\d+) \/ Lift (\d+)(?: \((Starts at \d+ Supply)\))?\.\s*/.exec(a.text);
      if (m) { stores = { stock: m[1], restock: m[2], lift: m[3], start: m[4] }; a.text = a.text.slice(m[0].length); }
    });
    if (c.stock) stores = { stock: c.stock, restock: c.restock, lift: c.lift, control: c.control, start: c.start == null ? null : "Starts at " + c.start + " Supply" };
    const upper = abilities.filter(a => !a.attached), lower = abilities.filter(a => a.attached);

    // A keyword the row prints and no ability says opens the rules box, as the rulebook's card anatomy has
    // it (p7, pin 4); on an Enabler, whose box holds two lines, it stands in the tag row. One an ability
    // already says is not repeated (p5, zero redundancy).
    const said = " " + c.abilities.map(a => a.timing + " " + a.text).join(" ").toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
    const loose = (c.keywords || []).filter(k => said.indexOf(" " + k.toLowerCase() + " ") < 0 && !(kind === "EFFECT" && /pulse|expend/i.test(k)));
    if (loose.length && kind !== "ENABLER") upper.unshift({ text: loose.join(" • "), bits: [], bold: true });

    const tuckY = G.H - G.TUCK_H, foldY = tuckY - G.FOLD, aloneY = foldY - G.ALONE_H;
    const floorY = kind === "ENABLER" ? aloneY : kind === "HYBRID" ? foldY : kind === "EFFECT" ? G.H - G.DISPOSAL_H : G.STAT_Y;
    const x0 = G.PAD, x1 = G.W - G.PAD, w = x1 - x0;
    const headTop = kind === "ENABLER" ? 140 : 146;                // an Enabler's words start a hair higher: its box is the smallest
    const headH = headTop + (c.upgrade ? 40 : 0) + (stores ? 46 : 0);   // title, tag row, hairline, sub-bars
    // The panel's top: 67 mm where the words fit there; higher, to 60 mm at the most, where they do not.
    let top = G.PANEL;
    const inline = kind === "ENABLER" || kind === "HYBRID";
    const need = layAbilities(upper, x0, w, G.BODY_PT * PT, inline).h;
    top = Math.max(G.PANEL_MIN, Math.min(G.PANEL, floorY - 12 - need - headH));
    const room = floorY - 12 - top - headH;
    const main = fitAbilities(upper, x0, w, room, inline);
    rep.panelTop = top; rep.pt = main.pt; rep.need = main.need; rep.room = room;
    if (main.pt < G.BODY_PT) flag("type", `rules words need ${main.pt} pt to fit (the guide's least is ${G.BODY_PT} pt)`);
    if (main.spill) flag("spill", "rules words run out of their box");

    // 1. Art plate, full bleed (p1, p5): a flat plate in the Class colour, no art.
    s += rect(-G.BLEED, -G.BLEED, G.W + 2 * G.BLEED, G.H + 2 * G.BLEED, "cdg", 'data-part="art"') +
      rect(-G.BLEED, -G.BLEED, G.W + 2 * G.BLEED, G.H + 2 * G.BLEED, "", 'fill="url(#f45-plate)"');
    const picture = (root.FACE45_PICTURES || {})[c.key];   // the card's own painting, where one is filed; its top square lies over the whole width of the card
    if (picture) s += `<image data-part="picture" href="${esc(picture)}" x="0" y="0" width="${G.W}" height="${r1(top + 22)}" preserveAspectRatio="xMidYMin slice"/>`;
    else if (root.FACE45_PLAIN) s += '<g data-part="plain" opacity=".2">' + icon(String(c.domain || "").toUpperCase(), 245, 300, 150, "#F4F8FA") + "</g>";   // the page's choice (99_zzzz_s20v_c.js); a print sheet names the missing painting
    else s += disp("ART PLATE", 370, 400, 20, { role: "plate" }).replace("<text ", '<text opacity=".7" ');

    // 2. The metal frame round the art window.
    const win = [[52, 24], [684, 24], [684, 300], [690, 308], [690, 560], [684, 568], [684, top + 20], [26, top + 20], [26, 640], [38, 626], [38, 200], [52, 186]];
    const ring = "M-30 -30H730V" + r1(top + 20) + "H-30Z M" + win.map(p => p[0] + " " + r1(p[1])).join("L") + "Z";
    s += `<path d="${ring}" fill-rule="evenodd" fill="url(#f45-metal)"/><path d="${ring}" fill-rule="evenodd" fill="url(#f45-brush)"/>`;
    s += poly(win, "", 'fill="none" stroke="#1B1F21" stroke-width="7"') + poly(win, "", 'fill="none" stroke="url(#f45-edge)" stroke-width="2.4"');

    // 3. The frosted rules panel with its Class-coloured circuit trace.
    const pan = [[-30, top + 22], [0, top + 22], [22, top], [678, top], [700, top + 22], [730, top + 22], [730, 1230], [-30, 1230]];
    s += poly(pan, "", 'fill="var(--glass)" fill-opacity=".86" data-part="panel"') + poly(pan, "cd", 'fill-opacity=".16"');
    const tr = [];
    for (let i = 0; i < 4; i++) {
      const y = floorY - 40 - i * 17, x = 470 + i * 34;
      tr.push(`M700 ${r1(y)}H${x + 60}l-16 -16H${x}`, `M0 ${r1(y + 6)}H${120 - i * 22}l14 -14h${30 + i * 9}`);
    }
    s += `<path class="trace" d="${tr.join("")}"/>` + [0, 1, 2, 3].map(i => `<circle class="trace" cx="${466 + i * 34}" cy="${r1(floorY - 56 - i * 17)}" r="4"/>`).join("");
    s += `<path d="M0 ${r1(top + 22)}L22 ${r1(top)}H678L700 ${r1(top + 22)}" fill="none" stroke="url(#f45-edge)" stroke-width="3"/>`;

    // 4. The left spine (p2): cap, fixed body, foot.
    const spine = kind === "EFFECT" ? "EFFECT • " + subtype(c) : kind === "HYBRID" ? "EFFECT / ENABLER" : kind;
    rep.spine = spine;
    s += poly([[0, G.CAP_Y], [G.SPINE_W - 8, G.CAP_Y], [G.SPINE_W, G.CAP_Y + 8], [G.SPINE_W, G.BODY_Y], [0, G.BODY_Y]], "cl", 'data-part="spine-cap"');
    s += `<path d="M14 ${G.CAP_Y + 21}l13.5 -11 13.5 11M14 ${G.CAP_Y + 33}l13.5 -11 13.5 11" fill="none" stroke="#081822" stroke-width="5"/>`;
    s += rect(0, G.BODY_Y, G.SPINE_W, G.FOOT_Y - G.BODY_Y, "cdg", 'data-part="spine-body"');
    s += poly([[0, G.FOOT_Y], [G.SPINE_W, G.FOOT_Y], [G.SPINE_W, G.SPINE_END - 40], [G.SPINE_W - 40, G.SPINE_END], [0, G.SPINE_END]], "cl", 'data-part="spine-foot"');
    s += [0, 1, 2].map(i => `<path d="M${12 + i * 10} ${G.FOOT_Y + 31}l13 -22" stroke="#081822" stroke-width="4.5"/>`).join("");
    s += `<path d="M${G.SPINE_W} ${G.CAP_Y + 8}V${G.SPINE_END - 40}L${G.SPINE_W - 40} ${G.SPINE_END}H0" fill="none" stroke="url(#f45-edge)" stroke-width="2.5"/>`;
    const sc = fitCap(spine, 23, G.FOOT_Y - G.BODY_Y - 14, 14);
    // The words keep 2.5 mm from the trim, so they sit in the spine's right part.
    s += disp(spine, 26.5 + sc + (23 - sc) / 2, (G.BODY_Y + G.FOOT_Y) / 2, sc, { turn: true, role: "spine", box: [0, G.BODY_Y, G.SPINE_W, G.FOOT_Y - G.BODY_Y] });

    // 5. The top-left economy rail (p2, p4).
    const half = G.RAIL_H / 2, dark = { fill: "var(--cd)", cls: "" }, light = { fill: "var(--cl)", cls: "dk" };
    const inv = shown(permanent ? null : c.inv);
    s += tile(0, 0, G.RAIL_W, half, "INV", inv, inv === "—" ? { fill: "var(--null)", cls: "nul" } : { fill: "url(#f45-gold)", cls: "dk" });
    if (kind === "EFFECT" || kind === "HYBRID") {
      const isr = Number(c.isr) > 0 ? "/ ISR " + c.isr : null;
      s += tile(0, half, G.RAIL_W, half, "SUPPLY", shown(c.supply), Object.assign({ foot: isr }, dark));
    } else if (permanent) s += tile(0, half, G.RAIL_W, half, degraded ? "DEG" : "START", null, dark);
    else s += tile(0, half, G.RAIL_W, half, "DEPLOY", shown(c.deploy), light);
    let bx = G.RAIL_W + 6;
    if (kind === "EFFECT" && subtype(c) === "PULSE") {
      const ds = pulseDomains(c); rep.pulse = ds;
      const bw = 26 + Math.max(dispW("EXHAUST", 17), ...ds.map(d => dispW(d, 19) + 40)), bh = 52 + ds.length * 30 + (ds.length > 1 ? 21 : 0);
      s += poly([[bx, 0], [bx + bw, 0], [bx + bw, bh - 12], [bx + bw - 12, bh], [bx, bh]], "", 'fill="var(--dur)" stroke="url(#f45-edge)" stroke-width="4" data-part="pulse"');
      const pb = [bx, 0, bw, bh]; let y = 26;
      s += disp("EXHAUST", bx + bw / 2, y + 17, 17, { cls: "gd", role: "pulse", box: pb }); y += 25;
      ds.forEach((d, i) => {
        if (i) { s += disp("OR", bx + bw / 2, y + 15, 16, { cls: "qt", role: "pulse", box: pb }); y += 21; }
        s += icon(d, bx + 9, y + 1, 20, "#F4F8FA") + disp(d, bx + 49, y + 20, 19, { anchor: "start", role: "pulse", box: pb }); y += 30;
      });
      bx += bw + 6;
    }
    if (kind === "EFFECT" || kind === "HYBRID") {
      const t = !c.timer || /^H$/i.test(c.timer) ? "H" : "T" + c.timer;
      s += metal([[bx, 0], [bx + 84, 0], [bx + 84, 72], [bx + 68, 88], [bx, 88]], 'data-part="timer"') +
        disp(t, bx + 42, 71, 42, { cls: "dk", role: "timer", box: [bx, 0, 84, 88] });
    }

    // 6. The top-right tab (p2): the number and the Generation.
    const id = shown(c.id), idSize = 8 * PT, idW = width("m", 600, idSize, id) * MONO.squeeze;
    const gen = "G" + ({ I: 1, II: 2, III: 3 }[c.gen] || shown(c.gen)), gx = G.W - 72, idx = gx - 16 - idW;
    s += poly([[idx - 40, -30], [730, -30], [730, G.META_H], [idx - 12, G.META_H], [idx - 40, G.META_H - 28]], "", 'fill="#14191C" stroke="url(#f45-edge)" stroke-width="3" data-part="meta"');
    s += `<text class="m" data-role="id"${box([idx - 14, 0, idW + 20, G.META_H])} font-size="${r1(idSize)}" transform="translate(${r1(idx)} 53) scale(${MONO.squeeze} 1)">${esc(id)}</text>`;
    s += poly([[gx + 6, -30], [730, -30], [730, G.META_H - 2], [gx + 14, G.META_H - 2], [gx, G.META_H - 16], [gx, 10]], "", 'fill="url(#f45-gold)"') +
      disp(gen, gx + 27, 54, 24, { cls: "dk", role: "gen", box: [gx, 0, 72, G.META_H] });

    // 7. A Base's Domain Access tabs (p2, p4): longest word first.
    if (kind === "BASE" && !degraded && (c.domains || []).length) {
      const ds = c.domains.map(d => d.toUpperCase()).sort((a, b) => DOMAIN_ORDER.indexOf(a) - DOMAIN_ORDER.indexOf(b));
      rep.access = ds;
      ds.forEach((d, i) => {
        const y = G.ACCESS_Y + i * (G.ACCESS_TAB + G.ACCESS_GAP), dw = dispW(d, 25), x = 675 - 62 - 12 - dw - 22;
        s += poly([[x, y], [730, y], [730, y + G.ACCESS_TAB], [x + 12, y + G.ACCESS_TAB], [x, y + G.ACCESS_TAB - 12]], "", `fill="#0E161B" stroke="url(#f45-edge)" stroke-width="3" data-access="${d}"`);
        s += disp(d, x + 20, y + 41, 25, { anchor: "start", role: "access", box: [x, y, 700 - x, G.ACCESS_TAB] }) + icon(d, 675 - 60, y + 12, 34, "#F4F8FA");
      });
    }

    // 8. The credit's place (p2, p5): the photographer of a painting made from a photograph, narrowed where the panel leaves less than the guide's room; with no painting the name stands empty in brackets.
    const photo = picture && (root.FACE45_CREDITS || {})[c.key], credit = c.credit || "PHOTO: " + (photo || "[NAME] • DVIDS").toUpperCase(), cc = 16.5, cy = top - 14;
    if (!picture && !root.FACE45_PLAIN || c.credit || photo) s += disp(credit, 670, cy, cc, { turn: true, anchor: "start", role: "credit", squeeze: Math.min(0.72, (cy - G.CREDIT_TOP - 3) / width("d", 600, cc / DISPLAY.cap, credit)), box: [650, G.CREDIT_TOP, 25, cy - G.CREDIT_TOP] });
    rep.creditRoom = cy - G.CREDIT_TOP;

    // 9. Title and tag row.
    const lk = lockup(c.name), nameY = top + 66;
    if (lk[0]) {
      const a = lk[0].toUpperCase(), n = lk[1].toUpperCase();
      // both grow smaller together to the name's least size, then the acronym alone; the longest titles are then set narrower, never under .70
      let ac = 47, nc = 35, sq = DISPLAY.squeeze; const wide = (t, cap) => dispW(t, cap) * sq / DISPLAY.squeeze, whole = () => wide(a, ac) + wide(n, nc) + 2 * G.PIPE_GAP + 4;
      while (whole() > w && nc > 24) { ac -= 0.5; nc = Math.max(24, nc - 0.4); }
      while (whole() > w && ac > 28) ac -= 0.5;
      while (whole() > w && sq > 0.70) sq -= 0.005;
      let x = x0; s += disp(a, x, nameY, ac, { anchor: "start", role: "title", squeeze: sq, box: [x0, top, w, 80] });
      x += wide(a, ac) + G.PIPE_GAP; s += rect(x, nameY - ac - 3, 4, ac + 9, "gd", 'data-part="pipe"'); x += 4 + G.PIPE_GAP;
      s += disp(n, x, nameY - (ac - nc) / 2, nc, { anchor: "start", role: "title", squeeze: sq, box: [x0, top, w, 80] });
      rep.titleCap = nc; rep.titleSqueeze = sq; if (whole() > w + 1) flag("title", "the title does not fit on one line");
    } else {
      const n = c.name.toUpperCase(), nc = fitCap(n, 42, w, 24); rep.titleCap = nc;
      s += disp(n, x0, nameY - (42 - nc) / 2, nc, { anchor: "start", role: "title", box: [x0, top, w, 80] });
      if (dispW(n, nc) > w + 1) flag("title", "the title does not fit on one line");
    }
    const ty = top + 84, pillW = Math.max(96, dispW(c.cls, 22) + 34);
    s += poly([[x0 + 9, ty], [x0 + pillW - 9, ty], [x0 + pillW, ty + 9], [x0 + pillW, ty + 29], [x0 + pillW - 9, ty + 38], [x0 + 9, ty + 38], [x0, ty + 29], [x0, ty + 9]], "cl", 'data-part="pill"') +
      disp(c.cls, x0 + pillW / 2, ty + 30, 22, { cls: "dk", role: "pill", box: [x0, ty, pillW, 38] });
    const tags = [c.domain].concat(c.tags || []);
    if (kind === "BASE") tags.splice(1, tags.length, permanent ? "Permanent" : "Temporary");
    rep.loose = loose;
    const hf = kind === "HYBRID" ? null : c.hf === null || c.hf === undefined || c.hf === "" ? null : "HF " + c.hf;
    const hfW = hf ? dispW(hf, 25) + 14 : 0, tagLine = (kind === "ENABLER" ? tags.concat(loose) : tags).join(" • ");
    let tagPt = 9.5; const tagRoom = w - pillW - 16 - hfW;
    while (width("b", 600, tagPt * PT, tagLine) > tagRoom && tagPt > G.MICRO_PT) tagPt -= 0.1;
    rep.tagPt = Math.round(tagPt * 10) / 10;
    s += `<text class="b tag" data-role="tag"${box([x0 + pillW + 14, ty, tagRoom + 4, 38])} x="${r1(x0 + pillW + 16)}" y="${r1(ty + 19 + tagPt * PT * 0.36)}" font-size="${r1(tagPt * PT)}">${esc(tagLine)}</text>`;
    if (width("b", 600, tagPt * PT, tagLine) > tagRoom + 1) flag("tag", "the tag row does not fit");
    if (hf) s += disp(hf, x1, ty + 31, 25, { anchor: "end", cls: "gd", role: "hf", box: [x1 - hfW, ty, hfW + 1, 38] });
    s += rect(x0, ty + 47, w, 2, "cl", 'data-part="hairline"') + poly([[x0, ty + 45], [x0 + 88, ty + 45], [x0 + 94, ty + 48], [x0 + 88, ty + 51], [x0, ty + 51]], "cl") + poly([[x1, ty + 45], [x1 - 88, ty + 45], [x1 - 94, ty + 48], [x1 - 88, ty + 51], [x1, ty + 51]], "cl");
    let by = top + headTop;
    if (c.upgrade) {                           // p4, p5 UPGRADE FROM: sub-bar
      const u = "UPGRADE FROM: " + c.upgrade.toUpperCase();
      s += rect(x0, by, w, 33, "cl", 'fill-opacity=".22" data-part="upgrade"') + disp(u, x0 + 10, by + 26, fitCap(u, 19, w - 20, 16), { anchor: "start", role: "upgrade", box: [x0, by, w, 33] });
      by += 40;
    }
    if (stores) {                              // p4 Logistics bar
      const parts = ["STOCK " + stores.stock, "RESTOCK " + stores.restock, "LIFT " + stores.lift];
      let x = x0; const bw = parts.reduce((n, p) => n + dispW(p, 21) + 26, 0);
      s += rect(x0, by, bw, 37, "", 'fill="#26333B" stroke="#8FA2AD" stroke-width="2" data-part="stores"');
      parts.forEach((p, i) => { const pw = dispW(p, 21) + 26; if (i) s += rect(x, by + 6, 2, 25, "", 'fill="#8FA2AD"'); s += disp(p, x + pw / 2, by + 29, 21, { role: "stores", box: [x, by, pw, 37] }); x += pw; });
      const right = stores.control ? "CONTROL " + stores.control : stores.start ? stores.start.toUpperCase() : null;
      if (right) s += disp(right, x1, by + 28, fitCap(right, 19, x1 - x - 12, 15), { anchor: "end", cls: stores.control ? "gd" : "", role: "stores", box: [x + 8, by, x1 - x - 7, 37] });
      by += 46;
    }
    s += main.lay.draw(by, [x0, by, w, floorY - 6 - by]);

    // 10. The bottom zone, by card type (p4).
    if (kind === "CAPABILITY" || kind === "BASE") {
      s += rect(-30, G.STAT_Y, G.STAT_X + 30, 140, "", 'fill="#0A1014" fill-opacity=".75"') + rect(0, G.STAT_Y, G.STAT_X, 110, "", 'fill="url(#f45-grid)"') + rect(0, G.STAT_Y - 2, G.STAT_X, 4, "", 'fill="url(#f45-edge)"') + rect(110, G.STAT_Y - 2, 150, 4, "cl");
      const b = [0, G.STAT_Y, G.STAT_X, 110], L = (t, y, cap, cls) => disp(t, x0, y, cap, { anchor: "start", cls: cls, role: "profile", box: b });
      if (kind === "BASE") s += L("REAR AREA", G.STAT_Y + 36, 18, "qt") + L(degraded ? "DEGRADED" : permanent ? "OPERATIONAL" : "TEMPORARY", G.STAT_Y + 74, 28, "");
      else if (noAttack(c)) s += L("NO ATTACK", G.STAT_Y + 62, 28, "");
      else {
        const m = /^(\S+)\s*\(([^)]+)\)\s*(vs .+)?$/i.exec(c.range);
        if (m) s += L("RANGE " + m[2], G.STAT_Y + 29, 17, "qt") + L(m[1].toUpperCase(), G.STAT_Y + 62, 27, "") + (m[3] ? L("vs " + m[3].slice(3).toUpperCase(), G.STAT_Y + 84, 17, "gd") : "");
        else s += L(c.range.toUpperCase(), G.STAT_Y + 62, 24, "");
      }
      const stats = degraded ? ["—", "—", "—"] : [kind === "BASE" || noAttack(c) ? "—" : shown(c.atk), shown(c.dur), shown(c.conc)];
      s += statRow(G.STAT_Y, 110, stats, "card"); rep.stats = stats;
    } else if (kind === "EFFECT") {
      const expend = /\bEXPEND\b/.test(c.abilities.map(a => a.timing).join(" ") + " " + (c.keywords || []).join(" "));
      s += rect(-30, floorY, 760, 140, "cdg", 'data-part="disposal"') + rect(-30, floorY, 760, 4, "", 'fill="url(#f45-edge)"') +
        disp(expend ? "EXPEND TO ASH HEAP" : "H-HOUR • DISCARD", 350, floorY + 42, 26, { role: "disposal", box: [0, floorY, 700, G.DISPOSAL_H] });
      rep.disposal = expend ? "EXPEND" : "DISCARD";
    }
    if (kind === "ENABLER") {
      const alone = "STANDALONE • " + (noAttack(c) ? "NO ATTACK" : c.range.toUpperCase());
      s += rect(-30, aloneY, G.STAT_X + 30, G.ALONE_H, "", 'fill="#0A1014" fill-opacity=".75" data-part="alone"') + disp(alone, x0, aloneY + 42, fitCap(alone, 20, G.STAT_X - x0 - 12, 17), { anchor: "start", cls: "", role: "alone", box: [0, aloneY, G.STAT_X, G.ALONE_H] });
      const stats = [noAttack(c) ? "—" : shown(c.atk), shown(c.dur), shown(c.conc)];
      s += statRow(aloneY, G.ALONE_H, stats, "alone"); rep.stats = stats;
    }
    if (kind === "ENABLER" || kind === "HYBRID") {
      const fold = `<path d="M0 ${foldY + G.FOLD / 2}H700" stroke="#F2C86C" stroke-width="2.5" stroke-dasharray="14 9" data-part="fold"/>`;
      s += rect(-30, foldY, 760, G.FOLD, "", 'fill="#05080A"') + fold;
      s += rect(-30, tuckY, 760, G.TUCK_H + 30, "", 'fill="var(--glass)" fill-opacity=".7" data-part="tuck"') + rect(-30, tuckY, G.STAT_X + 30, G.TUCK_STAT_H, "cd", 'fill-opacity=".75"');
      s += rect(-30, tuckY, 30 + G.SPINE_TUCK, G.TUCK_H + 30, "cl", 'data-part="tuck-spine"') + disp("ATTACHED", 36.5, tuckY + G.TUCK_H / 2, 17, { turn: true, cls: "dk", role: "tuck-spine", box: [0, tuckY, G.SPINE_TUCK, G.TUCK_H] });
      const tx = G.SPINE_TUCK + 14, cost = [];
      const to = "ATTACH TO: " + shown(c.attachTo).toUpperCase();
      lower.forEach((a, i) => { const src = c.abilities.filter(q => q.attached)[i].timing, m = /\(Free Ready\)(?:\s*•\s*(\d+ Lift \+ \d+ Supply))?/i.exec(src); if (m && !cost.length) cost.push((m[1] ? m[1].toUpperCase() + " • " : "") + "FREE READY"); });
      const maxW = G.STAT_X - tx - 10, lines = [];
      to.split(" ").forEach(word => { const n = lines.length - 1; if (n >= 0 && dispW(lines[n] + " " + word, 17) <= maxW) lines[n] += " " + word; else lines.push(word); });
      const all = lines.concat(cost); const step = Math.min(27, (G.TUCK_STAT_H - 8) / all.length);
      if (all.length > 3) flag("attach", "the attach line does not fit its box");
      all.forEach((t, i) => { s += disp(t, tx, tuckY + 6 + step * i + 19, fitCap(t, 17, maxW, 14), { anchor: "start", cls: i >= lines.length ? "gd" : "", role: "attach", box: [G.SPINE_TUCK, tuckY, G.STAT_X - G.SPINE_TUCK, G.TUCK_STAT_H] }); });
      const plus = v => { const n = String(v === undefined || v === null || v === "" ? "0" : v).replace(/^\+/, ""); return n === "0" ? "—" : "+" + n; };
      const bonus = [plus(c.attAtk), plus(c.attDur), plus(c.attConc)];
      s += statRow(tuckY, G.TUCK_STAT_H, bonus, "tuck"); rep.bonus = bonus;
      const ly = tuckY + G.TUCK_STAT_H + 8, lroom = G.H - G.SAFE - ly;
      const low = fitAbilities(lower, tx, x1 - tx, lroom, true);
      s += low.lay.draw(ly, [tx, ly, x1 - tx, lroom + 6]);
      rep.tuckPt = low.pt; rep.tuckNeed = low.need; rep.tuckRoom = lroom;
      if (low.pt < G.BODY_PT) flag("type", `attached words need ${low.pt} pt to fit (the guide's least is ${G.BODY_PT} pt)`);
      if (low.spill) flag("spill", "attached words run out of their box");
    }

    // 11. What the row holds and the guide gives no place for: named, never lost silently.
    if (c.ready) rep.notPrinted.push("Ready " + c.ready);
    if (kind === "HYBRID") { if (c.deploy) rep.notPrinted.push("Deploy " + c.deploy); if (c.range) rep.notPrinted.push("Attack profile " + c.range); }

    // 12. The visible mark on a card whose words do not fit.
    if (rep.flags.length && o.mark !== false) s += `<g data-part="mark">` + poly([[560, 74], [676, 74], [676, 108], [560, 108]], "flag") +
      disp("TOO LONG", 618, 100, 18, { cls: "flag-ink", role: "mark" }) + "</g>";

    const say = `${c.name.replace(" | ", ", ")}, ${c.type}, ${c.cls}. ` + c.abilities.map(a => a.timing + ": " + a.text).join(" ");
    const view = o.bleed ? "-30 -30 760 1260" : "0 0 700 1200";
    const svg = `<svg class="f45 c-${esc(cls)}" data-kind="${kind}" data-id="${esc(c.id)}" viewBox="${view}" role="img" aria-label="${esc(say)}" xmlns="http://www.w3.org/2000/svg">` +
      (o.bleed ? s : `<g clip-path="url(#f45-trim)">${s}</g>`) + "</svg>";
    return { svg: svg, report: Object.assign(rep, { kind: kind }) };
  }

  root.Face45 = { draw: plan, defs: defs, G: G, PHASES: PHASES, lockup: lockup, kind: KIND, ready: () => Promise.all([document.fonts.load('600 20px "Face Display"'), document.fonts.load('600 20px "Face Mono"')]) };
})(window);

