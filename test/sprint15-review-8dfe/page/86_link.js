// Sprint 12, a game between two people on two devices (ui-frontend, number 86; marks section 4, N1 to N16): the link.
// This file holds no screen and touches no page: it is the part that node proves on its own (proof_86_link.js).
//   - Link: one message is any length of text. It goes over a channel (anything with send(text), and onmessage and onclose
//     set by the link) in pieces of at most PIECE characters, each piece numbered by its message and its place; the other side
//     puts the pieces together again in order. A piece that comes out of order is refused: the link closes and nothing is passed
//     on. A check message goes each BEAT; the link reads "active" only while something was heard in the last QUIET.
//   - The invite and the reply: the two halves of a direct connection (the browser's offer and answer) cut to what differs from
//     one connection to the next, so a link and its QR code stay small. pack() and unpack() turn a browser's description into a
//     short code and back.
// Nothing here knows the game: the game's messages are the master's (docs/plans/Sprint_12_Master_and_Seats_v0.1.md, T5).
(function (root) {
  "use strict";
  var PIECE = 16000, BEAT = 2000, QUIET = 6000, LARGEST = 4000000;

  // ---------------------------------------------------------------------------------------------------- the link
  function Link(channel, o) {
    o = o || {}; var self = this;
    this.ch = channel; this.now = o.now || function () { return Date.now(); };
    this.onmessage = o.onmessage || function () { }; this.onstate = o.onstate || function () { };
    this.piece = o.piece || PIECE; this.quiet = o.quiet || QUIET;
    this.out = 0; this.next = 1; this.parts = []; this.count = 0; this.size = 0;
    this.state = "open"; this.why = ""; this.heard = this.now(); this.shown = "";
    this.stats = { sent: 0, received: 0, pieces: 0, largestSent: 0, largestReceived: 0 };
    channel.onmessage = function (t) { self.take(t); };
    channel.onclose = function (why) { self.close(why || "The link dropped.", true); };
    if (!o.noBeat) this.timer = setInterval(function () { self.beat(); }, o.beat || BEAT);
    this.report();
  }
  Link.prototype.raw = function (t) { try { this.ch.send(t); return true; } catch (e) { this.close("The link could not send: " + (e && e.message || e), false); return false; } };
  Link.prototype.send = function (text) {
    if (this.state === "closed") return false;
    text = String(text); var m = ++this.out, n = Math.max(1, Math.ceil(text.length / this.piece));
    for (var i = 0; i < n; i++) { if (!this.raw("M" + m + "," + i + "," + n + "|" + text.slice(i * this.piece, (i + 1) * this.piece))) return false; this.stats.pieces++; }
    this.stats.sent++; this.stats.largestSent = Math.max(this.stats.largestSent, text.length); return true;
  };
  Link.prototype.take = function (t) {
    if (this.state === "closed") return;
    t = String(t); this.heard = this.now(); var k = t.charAt(0);
    if (k === "B") { this.raw("b" + t.slice(1)); return this.report(); }
    if (k === "b") return this.report();
    var bar = t.indexOf("|"), h = k === "M" && bar > 0 ? t.slice(1, bar).split(",") : [];
    if (h.length !== 3) return this.refuse("A piece of a message could not be read; the link is closed and nothing was changed.");
    var m = +h[0], i = +h[1], n = +h[2];
    if (m !== this.next || i !== this.parts.length || !(n >= 1) || (i > 0 && n !== this.count))
      return this.refuse("Piece " + (i + 1) + " of message " + m + " came when piece " + (this.parts.length + 1) + " of message " + this.next + " was expected; the link is closed and nothing was changed.");
    if (i === 0) { this.count = n; this.size = 0; }
    var d = t.slice(bar + 1); this.size += d.length;
    if (this.size > LARGEST) return this.refuse("A message longer than " + LARGEST + " characters was refused; the link is closed.");
    this.parts.push(d);
    if (this.parts.length < n) return this.report();
    var whole = this.parts.join(""); this.parts = []; this.count = 0; this.next++;
    this.stats.received++; this.stats.largestReceived = Math.max(this.stats.largestReceived, whole.length);
    this.report(); this.onmessage(whole);
  };
  Link.prototype.refuse = function (why) { this.refused = why; this.close(why, false); };
  Link.prototype.beat = function () { if (this.state === "closed") return; this.raw("B" + this.now()); this.report(); };
  Link.prototype.active = function () { return this.state !== "closed" && this.now() - this.heard < this.quiet; };
  Link.prototype.report = function () {
    var s = this.state === "closed" ? "closed" : this.active() ? "active" : "quiet";
    if (s !== this.shown) { this.shown = s; try { this.onstate(s, this.why); } catch (e) { } }
  };
  Link.prototype.close = function (why, fromChannel) {
    if (this.state === "closed") return; this.state = "closed"; this.why = why || "The link was closed.";
    if (this.timer) clearInterval(this.timer); this.timer = null;
    if (!fromChannel) try { this.ch.close(); } catch (e) { }
    this.report();
  };

  // ---------------------------------------------------------------------------------------------------- short codes
  var AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  function b64(bytes) { var s = "", i, n; for (i = 0; i < bytes.length; i += 3) { n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
    s += AB[(n >> 18) & 63] + AB[(n >> 12) & 63] + (i + 1 < bytes.length ? AB[(n >> 6) & 63] : "") + (i + 2 < bytes.length ? AB[n & 63] : ""); } return s; }
  function unb64(s) { var out = [], buf = 0, bits = 0; for (var i = 0; i < s.length; i++) { var v = AB.indexOf(s.charAt(i)); if (v < 0) throw new Error("bad code");
    buf = (buf << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); } } return out; }
  function utf8(s) { var out = [], t = unescape(encodeURIComponent(s)); for (var i = 0; i < t.length; i++) out.push(t.charCodeAt(i)); return out; }
  function unutf8(b) { var t = ""; for (var i = 0; i < b.length; i++) t += String.fromCharCode(b[i]); return decodeURIComponent(escape(t)); }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function tag(s) { return ("0000000" + fnv(String(s)).toString(36)).slice(-7); }
  function randomBytes(n) { var a = new Uint8Array(n); (root.crypto || globalThis.crypto).getRandomValues(a); return a; }
  function randomCode(n) { var b = randomBytes(n), s = ""; for (var i = 0; i < n; i++) s += AB[b[i] & 63]; return s; }
  function randomLetters(n) { var b = randomBytes(n), L = "abcdefghijklmnopqrstuvwxyz", s = ""; for (var i = 0; i < n; i++) s += L[b[i] % 26]; return s; }

  // ---------------------------------------------------------------------------------------------------- a connection's half
  // A browser's description of a connection for messages only is the same from one connection to the next but for: who answers
  // (setup), the two words that let the other side in (ufrag, pwd), the certificate's fingerprint, and where it can be reached
  // (candidates: a type, an address, a port). pack() keeps those, in bytes; unpack() writes the description again around them.
  var SETUP = ["actpass", "active", "passive"], TYPES = ["host", "srflx", "prflx", "relay"], PRIO = [2122260223, 1686052607, 1845501695, 41885439];
  function ip4(a) { var m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(a); return m ? [+m[1], +m[2], +m[3], +m[4]] : null; }
  function ip6(a) { if (!/^[0-9a-fA-F:]+$/.test(a) || a.indexOf(":") < 0) return null; var h = a.split("::"); if (h.length > 2) return null;
    var l = h[0] ? h[0].split(":") : [], r = h.length > 1 && h[1] ? h[1].split(":") : []; var fill = 8 - l.length - r.length; if (fill < 0 || (h.length === 1 && fill)) return null;
    var g = l.concat(new Array(fill + 1).join("0,").split(",").slice(0, fill)).concat(r), out = [];
    for (var i = 0; i < 8; i++) { var v = parseInt(g[i] || "0", 16); out.push(v >> 8, v & 255); } return out; }
  function uuid(a) { var m = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\.local$/.exec(a); if (!m) return null;
    var hx = m.slice(1).join(""), out = []; for (var i = 0; i < 32; i += 2) out.push(parseInt(hx.slice(i, i + 2), 16)); return out; }
  function hex(b, from, n) { var s = ""; for (var i = from; i < from + n; i++) s += ("0" + b[i].toString(16)).slice(-2); return s; }
  function pack(sdp) {
    sdp = String(sdp || ""); var get = function (re) { var m = re.exec(sdp); return m ? m[1] : ""; };
    var uf = get(/a=ice-ufrag:(\S+)/), pw = get(/a=ice-pwd:(\S+)/), fp = get(/a=fingerprint:sha-256 ([0-9A-Fa-f:]+)/i), st = SETUP.indexOf(get(/a=setup:(\w+)/));
    if (!uf || !pw || !fp || st < 0) throw new Error("This description has no ufrag, pwd, sha-256 fingerprint or setup.");
    var fb = fp.split(":").map(function (x) { return parseInt(x, 16); }); if (fb.length !== 32) throw new Error("The fingerprint is not sha-256.");
    var out = [0x10 | st, uf.length].concat(utf8(uf)); out.push(pw.length); out = out.concat(utf8(pw)).concat(fb);
    var seen = {}, cs = [], re = /a=candidate:\S+ (\d) udp \d+ (\S+) (\d+) typ (\w+)/gi, m;
    while ((m = re.exec(sdp)) && cs.length < 8) { if (m[1] !== "1" || TYPES.indexOf(m[4]) < 0 || seen[m[2] + " " + m[3]]) continue; seen[m[2] + " " + m[3]] = 1; cs.push(m); }
    out.push(cs.length);
    cs.forEach(function (c) { var t = TYPES.indexOf(c[4]), a = c[2], b, kind;
      if ((b = ip4(a))) kind = 0; else if ((b = uuid(a))) kind = 2; else if ((b = ip6(a))) kind = 1; else { kind = 3; b = utf8(a); b.unshift(b.length); }
      out.push((t << 2) | kind); out = out.concat(b); out.push((+c[3] >> 8) & 255, +c[3] & 255); });
    return b64(out);
  }
  function unpack(code) {
    var b = unb64(String(code || "").trim()), p = 0, take = function (n) { if (p + n > b.length) throw new Error("This code is cut short."); var s = b.slice(p, p + n); p += n; return s; };
    var h = take(1)[0]; if ((h >> 4) !== 1) throw new Error("This code is from another version of the page.");
    var uf = unutf8(take(take(1)[0])), pw = unutf8(take(take(1)[0])), fb = take(32), fp = [];
    for (var i = 0; i < 32; i++) fp.push(("0" + fb[i].toString(16).toUpperCase()).slice(-2));
    var n = take(1)[0], cl = [];
    for (var j = 0; j < n; j++) { var k = take(1)[0], t = k >> 2, kind = k & 3, a;
      if (kind === 0) a = take(4).join(".");
      else if (kind === 1) { var x = take(16), g = []; for (var q = 0; q < 16; q += 2) g.push(((x[q] << 8) | x[q + 1]).toString(16)); a = g.join(":"); }
      else if (kind === 2) { var y = take(16), s = hex(y, 0, 16); a = s.slice(0, 8) + "-" + s.slice(8, 12) + "-" + s.slice(12, 16) + "-" + s.slice(16, 20) + "-" + s.slice(20) + ".local"; }
      else a = unutf8(take(take(1)[0]));
      var pt = take(2), port = (pt[0] << 8) | pt[1], ty = TYPES[t] || "host";
      cl.push("a=candidate:" + (j + 1) + " 1 udp " + (PRIO[t] - j) + " " + a + " " + port + " typ " + ty + (ty === "host" ? "" : " raddr 0.0.0.0 rport 0")); }
    if (p !== b.length) throw new Error("This code has more in it than a connection's half.");
    return ["v=0", "o=- " + (fnv(uf + pw) % 1000000000) + " 2 IN IP4 127.0.0.1", "s=-", "t=0 0", "a=group:BUNDLE 0", "a=msid-semantic: WMS",
      "m=application 9 UDP/DTLS/SCTP webrtc-datachannel", "c=IN IP4 0.0.0.0", "a=ice-ufrag:" + uf, "a=ice-pwd:" + pw, "a=ice-options:trickle",
      "a=fingerprint:sha-256 " + fp.join(":"), "a=setup:" + SETUP[h & 3], "a=mid:0", "a=sctp-port:5000", "a=max-message-size:262144"].concat(cl).concat(["a=end-of-candidates", ""]).join("\r\n");
  }

  // ---------------------------------------------------------------------------------------------------- the invite and the reply
  // The invite: the page's address, then after # (which a browser never sends to the site): ss86=1.BUILD.PASSWORD.OFFER.SETUP
  //   BUILD    seven letters made from the host page's build: a guest on another build is told so before anything connects
  //   PASSWORD the public way's room password (16 random characters); it also names the game, for a rejoin. With "~" before it the
  //            public way is off for this invite (the two-step way only); "-" when there is none
  //   OFFER    the host's half of a direct connection (pack()); "-" when there is none
  //   SETUP    the host's name, deck and ground, so the guest's page can show them before it connects
  // The reply: the page's address, then #ss86r=1.ANSWER: the guest's half (pack()).
  //   and last, CHECK: three characters made from all the rest, so an invite cut short or mistyped is told apart from a good one
  function base(href) { return String(href || "").split("#")[0]; }
  function sum(s) { return tag(s).slice(-3); }
  function invite(o) {
    var setup = b64(utf8([o.name || "", o.deck || "", o.ground || ""].join("\n"))), pw = o.pw ? (o.pub === false ? "~" : "") + o.pw : "-";
    var f = ["1", tag(o.build), pw, o.offer || "-", setup].join(".");
    return base(o.base) + "#ss86=" + f + "." + sum(f);
  }
  var CUT = "This invite was cut short or changed on the way: ask your friend to send it again.";
  function readInvite(href) {
    var m = /#ss86=([^#\s]+)/.exec(String(href || "")); if (!m) return null;
    var f = m[1].split("."); if (f[0] !== "1") return { bad: "This invite is from another version of the page: ask your friend to send a new one." };
    if (f.length !== 6 || sum(f.slice(0, 5).join(".")) !== f[5]) return { bad: CUT };
    var s; try { s = unutf8(unb64(f[4])).split("\n"); } catch (e) { return { bad: CUT }; }
    return { build: f[1], pw: f[2] === "-" ? "" : f[2].replace(/^~/, ""), pub: f[2] !== "-" && f[2].charAt(0) !== "~", offer: f[3] === "-" ? "" : f[3], name: s[0] || "", deck: s[1] || "", ground: s[2] || "" };
  }
  function reply(href, answer) { return base(href) + "#ss86r=1." + answer + "." + sum(answer); }
  function readReply(text) {   // the whole reply link, or the code alone, as a person pastes it; "" if it is neither, or was cut short
    var t = String(text || "").trim(), m = /#ss86r=1\.([A-Za-z0-9_-]+)\.([0-9a-z]{3})/.exec(t);
    if (m) return sum(m[1]) === m[2] ? m[1] : "";
    return /^[A-Za-z0-9_-]{60,}$/.test(t) ? t : "";
  }
  // The QR code: error correction M (about 15% can be lost) while the code stays at version 12 or under, else L (7%, the research's
  // choice for screens). qrcode is the page's QR library (page/lib86/qrcode-generator-2.0.4.js), passed in.
  function qr(qrcode, text) {
    var q, level, levels = ["M", "L"];
    for (var i = 0; i < levels.length; i++) { level = levels[i]; q = qrcode(0, level); q.addData(text, "Byte"); q.make(); if ((q.getModuleCount() - 17) / 4 <= 12) break; }
    return { q: q, level: level, version: (q.getModuleCount() - 17) / 4, modules: q.getModuleCount() };
  }

  var API = { Link: Link, PIECE: PIECE, BEAT: BEAT, QUIET: QUIET, pack: pack, unpack: unpack, invite: invite, readInvite: readInvite, reply: reply, readReply: readReply, qr: qr,
    tag: tag, b64: b64, unb64: unb64, utf8: utf8, randomCode: randomCode, randomLetters: randomLetters, fnv: fnv };
  if (typeof module === "object" && module.exports) module.exports = API; else root.SS86Link = API;
})(typeof window !== "undefined" ? window : globalThis);
