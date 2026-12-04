// Sprint 12, a game between two people on two devices (ui-frontend, number 86; mark N12): how the two browsers meet.
// This is the one small part that knows how the two halves of a connection are swapped. Each way ends the same: it hands
// page/86_two.js a channel (send(text), close(), and onmessage and onclose for the link to set), and nothing else. A store under
// an account, or another meeting point, would be one more way here; the game's messages and page/86_two.js would not change.
//   swap    the two-step swap: the host's half goes in the invite, the guest's half comes back in a reply. Nothing outside the two
//           devices is asked: no address-finder, no meeting point (a classroom, one Wi-Fi). Off a shared network it may not connect.
//   public  one tap: the public meeting point (volunteers' Nostr relays, through the kept library page/lib86/trystero-nostr-0.27.0.js)
//           and public address-finders. The room's name is fixed below and says nothing of the game; the password is random for each
//           game and travels in the invite, so the relays' keepers cannot read the handshake; two seats at most.
// Which ways are on is a setting (window.SS86_WAYS, set by the stage; both on for the test page, by the lead's word of 30 Nov 2026).
(function () {
  "use strict";
  var ROOM = "qzvhkrmwtpxdjcfa";   // the public way's room name: random letters, the same in every copy of this page, never the game's name
  var WAIT_GATHER = 2500;
  function ways() { var w = window.SS86_WAYS || { swap: true, public: true }; return { swap: w.swap !== false, public: w.public !== false }; }

  // ---- the two-step swap ----------------------------------------------------------------------------------------------------------
  function dataChannel(pc) { return pc.createDataChannel("ss86", { negotiated: true, id: 0, ordered: true }); }
  function gathered(pc) {   // the half is sent whole (no trickle), once the browser has found where it can be reached, or after a short wait
    return new Promise(function (ok) { if (pc.iceGatheringState === "complete") return ok();
      var t = setTimeout(ok, WAIT_GATHER); pc.addEventListener("icegatheringstatechange", function () { if (pc.iceGatheringState === "complete") { clearTimeout(t); ok(); } }); }); }
  function asChannel(pc, dc, onopen) {
    var ch = { send: function (t) { dc.send(t); }, close: function () { try { dc.close(); } catch (e) { } try { pc.close(); } catch (e) { } }, onmessage: null, onclose: null, way: "swap" };
    var closed = false, gone = function (why) { if (closed) return; closed = true; if (ch.onclose) ch.onclose(why); };
    dc.onmessage = function (e) { if (ch.onmessage) ch.onmessage(e.data); };
    dc.onopen = function () { onopen(ch); };
    dc.onclose = function () { gone("The link dropped."); };
    pc.addEventListener("connectionstatechange", function () { if (pc.connectionState === "failed" || pc.connectionState === "closed") gone("The link dropped."); });
    return ch;
  }
  // the host: makes its half; accept(code) takes the guest's reply; onopen(channel) when the link is up
  function swapHost(onopen) {
    var pc = new RTCPeerConnection({ iceServers: [] }), dc = dataChannel(pc), ch = asChannel(pc, dc, onopen);
    return pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return gathered(pc); }).then(function () {
      return { code: SS86Link.pack(pc.localDescription.sdp), channel: ch, close: ch.close,
        accept: function (code) { var sdp; try { sdp = SS86Link.unpack(code); } catch (e) { return Promise.reject(e); }
          if (pc.signalingState !== "have-local-offer") return Promise.reject(new Error("This invite has already taken a reply. Make a fresh invite for another."));
          return pc.setRemoteDescription({ type: "answer", sdp: sdp }); } }; });
  }
  // the guest: takes the host's half from the invite and makes its reply
  function swapGuest(offerCode, onopen) {
    var sdp = SS86Link.unpack(offerCode), pc = new RTCPeerConnection({ iceServers: [] }), dc = dataChannel(pc), ch = asChannel(pc, dc, onopen);
    return pc.setRemoteDescription({ type: "offer", sdp: sdp }).then(function () { return pc.createAnswer(); }).then(function (a) { return pc.setLocalDescription(a); })
      .then(function () { return gathered(pc); }).then(function () { return { code: SS86Link.pack(pc.localDescription.sdp), channel: ch, close: ch.close }; });
  }

  // ---- the public way -------------------------------------------------------------------------------------------------------------
  var LIB = null;
  function lib() {
    if (window.SS86Trystero) return Promise.resolve(window.SS86Trystero);
    if (!LIB) LIB = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "page/lib86/trystero-nostr-0.27.0.js";
      s.onload = function () { window.SS86Trystero ? ok(window.SS86Trystero) : no(new Error("The public way's library did not start.")); };
      s.onerror = function () { LIB = null; no(new Error("The public way's library could not be loaded.")); }; document.head.appendChild(s); });
    return LIB;
  }
  function roomOf(pw) { return "r" + SS86Link.tag("room " + pw); }   // the game's own room under the fixed name, made from its password
  // both sides: join the room; onopen(channel) when the other device has joined; onproblem(words) when the meeting point refuses
  function publicMeet(pw, onopen, onproblem) {
    var room = null, peer = null, ch = null, left = false;
    var meet = { close: function () { left = true; if (room) try { room.leave(); } catch (e) { } }, room: ROOM };
    lib().then(function (T) { if (left) return;
      room = T.joinRoom({ appId: ROOM, password: pw, maxUsers: 2, identity: "none" }, roomOf(pw));
      var act = room.makeAction("ss86");
      room.onPeerJoin(function (c) { if (peer || left) return; var me = peer = c.peerId;   // one other device at a time; after it leaves, the next (a rejoin)
        ch = meet.channel = { way: "public", onmessage: null, onclose: null, send: function (t) { act.send(String(t), { target: me }); }, close: function () { meet.close(); } };
        onopen(ch); });
      act.onMessage(function (data, c) { if (ch && c.peerId === peer && ch.onmessage) ch.onmessage(String(data)); });
      room.onPeerLeave(function (c) { if (ch && c.peerId === peer) { var was = ch; peer = null; ch = null; if (was.onclose) was.onclose("The other device left the meeting point."); } });
      room.onError(function (e) { if (e && e.code === "room-full") onproblem && onproblem("This game already has its players."); });
    }, function (e) { onproblem && onproblem(e.message); });
    return meet;
  }

  window.SS86Meet = { ways: ways, swapHost: swapHost, swapGuest: swapGuest, publicMeet: publicMeet, ROOM: ROOM, roomOf: roomOf };
})();
