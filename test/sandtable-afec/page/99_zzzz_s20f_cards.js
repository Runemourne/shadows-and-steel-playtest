/* Sprint 20, package M0-52b (ui-frontend): the redesign's own card face wherever the page asks for a picture of a card, and the box that
   shows a card at work. It shares window.S20F with 99_zzzz_s20f_faces.js, which loads after it; today's game never comes here (patches_99_zzzz_s20f_faces.py).
   1. S20F.card(): drawCard() in battle.js answers with it. The redesign's face is an SVG; a picture made from one is ready a moment later, and
      loads nothing from outside itself. So its paintings, type and colours are put inside it, and the pictures of the player's own deck are made
      while the loading screen stands (S20F.prepare). Where one is not ready the answer is a plain dark plate with the card's name, never the old card.
   2. S20F.moment(): ABILITY USED at the side of the table: the card's face, its name and number, and the printed line that was used, whole. */
(function () {
  "use strict";
  var S = window.S45, $ = function (id) { return document.getElementById(id); }; if (!S || !S.wanted) return; var F = window.S20F = window.S20F || {};
  var W = 336, H = 576, PIC = {}, WAIT = {}, HEAD = null, DATA = {};
  function b64(url) { return DATA[url] = DATA[url] || fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.blob(); }).then(function (b) { return new Promise(function (ok, no) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.onerror = no; f.readAsDataURL(b); }); }); }
  // the type, the colours and the shared fills, inside the picture
  function head() {
    return HEAD = HEAD || fetch("page/99_zzzz_s19r_face.css").then(function (r) { return r.text(); }).then(function (css) {
      var urls = []; css.replace(/url\("([^"]+)"\)/g, function (m, u) { urls.push(u); return m; });
      return Promise.all(urls.map(function (u) { return b64(u.replace(/^\.\.\//, "")).catch(function () { return ""; }); })).then(function (d) { urls.forEach(function (u, i) { css = css.split(u).join(d[i]); }); var m = /<defs>[\s\S]*<\/defs>/.exec(window.Face45.defs()); return (m ? m[0] : "") + "<style>" + css.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</style>"; });
    });
  }
  function make(id) {
    if (WAIT[id]) return WAIT[id]; var c = S.data && S.data.printed[id]; if (!c || !window.Face45) return Promise.resolve(null);
    var svg; try { svg = Face45.draw(Object.assign({}, c), { mark: false }).svg; } catch (e) { return Promise.resolve(null); }
    var pic = (/ href="(page\/cards45\/[^"]+)"/.exec(svg) || [])[1];
    return (WAIT[id] = Promise.all([head(), pic ? b64(pic).catch(function () { return ""; }) : ""]).then(function (a) {
      if (pic) svg = svg.replace(pic, a[1]); svg = svg.replace(/<svg ([^>]*)>/, function (m, q) { return '<svg width="' + W + '" height="' + H + '" ' + q + ">" + a[0]; });
      return new Promise(function (done) { var im = new Image(); im.onload = function () { var k = document.createElement("canvas"); k.width = W; k.height = H; try { k.getContext("2d").drawImage(im, 0, 0, W, H); PIC[id] = k; } catch (e) { } done(PIC[id]); }; im.onerror = function () { done(null); }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
    }).then(function (k) { if (k && LATE[id]) { delete LATE[id]; try { S45_IN.faces(); S45_IN.render(); } catch (e) { } } return k; }, function () { return null; }));
  }
  // your own deck's cards, before the table is seen. Nothing here depends on what the enemy holds
  F.prepare = function (deck, build) {
    var s = S.data.starters.filter(function (x) { return x.name === deck; })[0], L = s && s.lists[build], n = {}; if (!L) return Promise.resolve(); L.entry.concat(L.main).forEach(function (x) { var f = S.data.faces[x]; if (f) n[f.id] = 1; });
    return Object.keys(n).reduce(function (p, id) { return p.then(function () { return make(id); }).then(function () { return new Promise(function (r) { setTimeout(r, 0); }); }); }, Promise.resolve());
  };
  var LATE = {};
  F.card = function (u, k, o) {
    if (!u || !S.data) return null; var id = S.data.printed[u.id] ? u.id : (S.data.faces[u.name] || {}).id, c = id && S.data.printed[id]; if (!c) return null;
    k = Math.max(.2, k || 1); var cv = document.createElement("canvas"), g; cv.width = Math.round(280 * k); cv.height = Math.round(480 * k); g = cv.getContext("2d"); g.imageSmoothingQuality = "high";
    if (PIC[id]) { g.drawImage(PIC[id], 0, 0, cv.width, cv.height); return cv; }
    if (o && o.hand) LATE[id] = 1; make(id); g.scale(k, k); g.fillStyle = "#0B1318"; g.fillRect(0, 0, 280, 480); var im = F.images[c.key]; if (im) g.drawImage(im, 0, 0, 280, 280); g.fillStyle = "#16303E"; g.fillRect(0, 280, 280, 200); g.strokeStyle = "#8F9497"; g.lineWidth = 6; g.strokeRect(3, 3, 274, 474);
    g.fillStyle = "#F4F8FA"; g.font = "700 26px Rajdhani, sans-serif"; g.textAlign = "center"; var row = "", y = 330; String(c.name).split(" ").concat("").forEach(function (w, i, a) { var t = row ? row + " " + w : w; if (row && (i === a.length - 1 || g.measureText(t).width > 250)) { g.fillText(row, 140, y); y += 30; row = w; } else row = t; }); return cv;
  };

  // ---------------------------------------------------------------- a card at work
  /* the card a "uses" line is about. The page took the name of the piece the line points at, and a card tucked under another has no piece
     of its own, so its host answered (Infantry Battalion for the P550 beneath it); the line's own fact holds the card's number and its words */
  F.used = function (f, owner) { var q = (f.fx || {}).fact || {}, c = S.data && S.data.printed[q.card]; return c ? { kind: "ability", name: c.name, ability: "", owner: owner, line45: String(q.line || ""), id45: q.card, unit45: q.unit } : null; };
  var ACTS = null;   // the piece that acts: its number, or the number and name of its card
  F.moment = function (c) {
    var P = $("ssm"), id = c.id45 || (S.data.faces[c.name] || {}).id, d = id && S.data.printed[id], face = $("s20fFace"); if (!P) return; if (!d) { delete P.dataset.s20f; return; }
    if (!face) { face = document.createElement("div"); face.id = "s20fFace"; face.setAttribute("aria-hidden", "true"); P.insertBefore(face, P.firstChild); }
    if (face.dataset.id !== id) { try { face.innerHTML = Face45.draw(Object.assign({}, d), { mark: false }).svg; face.dataset.id = id; } catch (e) { face.innerHTML = ""; } }
    P.dataset.s20f = "1"; $("ssmName").innerHTML = S.esc(d.name) + "<small>" + S.esc(id) + "</small>"; if (c.kind === "ability") $("ssmLab").textContent = "Ability used"; if (c.label45) $("ssmLab").textContent = c.label45; ACTS = { uid: c.unit45, id: id, name: d.name }; place(); watch(P); P.style.visibility = "hidden"; setTimeout(function () { if (!P.hidden && P.dataset.s20f) place(); P.style.visibility = ""; }, 60);   // the line of this moment is written just after: the box is seen once it has its place, never at one side and then at the other
    if (c.kind === "ability" || c.label45) { var once = function () { var e = $("s45Loud"); if (e && !e.querySelector(".s45toss")) e.classList.remove("on"); }; once(); setTimeout(once, 0); requestAnimationFrame(once); }   // the same card is not told a second time in the box behind
  };
  /* at the left or the right edge of the field, high or low, wherever it covers the least of any piece and nothing of the piece that acts; never wider than a third of the screen */
  function place() {
    var P = $("ssm"), fe = $("s19bField"), f = fe && fe.getBoundingClientRect(); if (!P || !P.dataset.s20f || !f || !f.width) return; P.style.removeProperty("--ts"); P.style.removeProperty("--tn"); var ph = innerHeight < 520, was = P.hidden; P.hidden = false; var ts = (parseFloat(getComputedStyle($("ssmLn")).fontSize) || 15) / (ph ? 15 : 18), big = Math.max(1, ts * .8),   // the text setting, read from the line itself: --ts is a sum of two others and reads back as words
       wide = Math.round(Math.min(innerWidth * .32, 268)), wd, top, end;
    var put = function (k, v) { P.style.setProperty(k, v); }, t0 = Math.max(4, f.top + 4), e0 = Math.min(innerHeight - 4, f.bottom - 4), h;
    // the narrowest box that holds the whole line: a phone's 204 px stands beside a row of four; a long line takes a third of the width, then the height
    // of the screen, and only then goes without the picture of the card. Nothing of a printed line is ever cut
    var tries = ph ? [[Math.min(wide, Math.round(204 * big)), t0, e0], [wide, t0, Math.min(e0, innerHeight - (window.S20H ? S20H.pad().b : 0))], [wide, 4, innerHeight - Math.max(4, window.S20H ? S20H.pad().b : 0)], [wide, 4, innerHeight - Math.max(4, window.S20H ? S20H.pad().b : 0), 1]] : [[Math.round(Math.min(innerWidth * .325, 420)), t0, e0], [Math.round(Math.min(innerWidth * .325, 420)), 4, innerHeight - 4], [Math.round(Math.min(innerWidth * .325, 420)), 4, innerHeight - 4, 1]];
    var whole = function () { h = P.offsetHeight; return P.scrollHeight <= P.clientHeight + 1 && P.scrollWidth <= P.clientWidth + 1 && h <= end - top + 1; };
    var fits = tries.some(function (q) { wd = q[0]; top = q[1]; end = q[2]; put("--fw", wd + "px"); put("--fm", Math.round(end - top) + "px"); P.classList.toggle("noface", !!q[3]); return whole(); });
    // a large text setting on a small screen: the words step down until the line stands whole, the name first (to the size of the line), then all of
    // them together, never under the shipped size, which is 14 px or more
    var tn = ts, low = ts * (ph ? .84 : .75); while (!fits && tn > low + .01) { tn = Math.max(low, tn - .1); put("--tn", tn.toFixed(2)); fits = whole(); }
    while (!fits && ts > 1) { ts = Math.max(1, ts - .05); put("--ts", ts.toFixed(2)); put("--tn", Math.max(1, ts * (ph ? .84 : .75)).toFixed(2)); fits = whole(); } P.hidden = was;
    var R = [], FT = window.S45F && S45F.at ? S45F.at() || {} : {}, inFight = function (u) { return u != null && (u === FT.src || u === FT.dst); }; try { R = S19B.info().filter(function (t) { return t.r; }).map(function (t) { var u = (S45_IN.O()[t.uid] || {}).u || {}, a = u.attached || {}, A = ACTS || {}; return { l: t.r.l, t: t.r.t, r: t.r.r, b: t.r.b, light: /^b:/.test(t.uid), acts: inFight(t.uid) || (A.uid ? t.uid === A.uid : !!A.id && (u.id === A.id || u.name === A.name || a.id === A.id || a.name === A.name)) }; }); } catch (e) { } Array.prototype.forEach.call(document.querySelectorAll("#s19qBases [data-s19base], #prompt button"), function (e) { var r = e.getBoundingClientRect(); if (r.width) R.push({ l: r.left, t: r.top, r: r.right, b: r.bottom, light: 1, acts: inFight(e.dataset.s19base) }); });
    if (window.S45C) R = R.concat(S45C.rects()); ["#s19qSay span", "#s20tSay", "#s81end", "#prompt .instr"].forEach(function (q) { var e = document.querySelector(q); if (e && e.textContent && getComputedStyle(e).visibility !== "hidden") Array.prototype.forEach.call(e.getClientRects(), function (r) { if (r.width) R.push({ l: r.left, t: r.top, r: r.right, b: r.bottom, acts: true }); }); });   // M0-88c: row by row, so a long line's short second row is kept clear too
    var rd = $("s20tRead"), rr = rd && !rd.hidden && rd.getBoundingClientRect(); if (rr && rr.width) R.push({ l: rr.left - 4, t: rr.top, r: rr.right + 4, b: rr.bottom, acts: true });   // M0-78b: a card he has open to read counts as the piece that acts does: the box never stands on it while there is another place
    var best = null; (ph ? [4, innerWidth - 4 - wd] : [Math.max(6, f.left + 4), Math.min(innerWidth - 6, f.right - 4) - wd]).forEach(function (x, i) { var ys = [top, Math.max(top, (top + end - h) / 2), Math.max(top, end - h)]; for (var y0 = top + 6; y0 < end - h; y0 += 6) ys.push(y0); ys.forEach(function (y, j) { var n = 0; R.forEach(function (r) { var a = Math.max(0, Math.min(x + wd, r.r) - Math.max(x, r.l)) * Math.max(0, Math.min(y + h, r.b) - Math.max(y, r.t)); n += r.acts ? a * 1000 : r.light ? a * .02 : a; }); n += j * .01 + i * .001; if (!best || n < best[0]) best = [n, x, y]; }); });
    put("--fx", Math.round(best[1]) + "px"); put("--fy", Math.round(best[2]) + "px"); F.lastBox = { covers: Math.round(best[0]), x: Math.round(best[1]), y: Math.round(best[2]), w: wd, h: h };
  }
  addEventListener("resize", function () { var P = $("ssm"); if (P && !P.hidden) place(); });
  /* the box can grow a little after it was placed (a word wraps once the box is shown): it is placed again before that frame is drawn */
  var eyes = null, again = 0;
  function watch(P) { again = 0; if (eyes || !window.ResizeObserver) return; eyes = new ResizeObserver(function () { if (P.hidden || !P.dataset.s20f || !F.lastBox) return; if (Math.abs(P.offsetHeight - F.lastBox.h) > .5 && again++ < 4) place(); }); eyes.observe(P); }
})();
