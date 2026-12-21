// Sprint 16, package 16 (the invite lane): the host's invite of a match between two players, laid out as steps in plain words
// (ui-frontend, number 99_x; marks docs/plans/sprint16/build_marks.md, "Package 16", I-1 to I-8). The invite is page/86_two.js's own
// (hostInvite), drawn as before; this file lays it out again each time it is drawn (patches_99_x_invite.py calls X99Invite.dress at the
// end of hostInvite, before the code is drawn). From the top, under the page's own Back plate and title:
//   1. its heading and line; the code, COPY LINK, SHARE and the link (the page's own .s86inv, moved whole);
//   2. its heading and line; the waiting line as the screen's status (the page's own #s86msg, role="status");
//   the part for when it does not connect (on an invite by reply only: step 3): its heading and line; the box with its label, USE THE
//     REPLY and SCAN REPLY, the camera and the reply's status (the page's own #s86reply, buttons, #s86cam and #s86rmsg, moved);
//   last and smallest, About the connection: its line, the line about a reply code only, and the button (the page's own data-s86="swaponly";
//     not on an invite by reply only, as today).
// Every word is docs/plans/sprint16/words/invite_words.json's, put in at stage time (window.X99I_WORDS, by patches_99_x_invite.py).
// Nothing is removed or renamed: every id, class and data- name stays. Without the words, or with window.X99I_OFF set, the invite is as before.
(function () {
  "use strict";
  window.X99I_WORDS = {"both": {"friend": "PLAYER VS PLAYER", "opp_friend": "Another player", "them": "Other player", "via_public": "Connected over the internet.", "via_swap": "Connected by reply code."}, "host_form": {"line": "Create an invite. The other player opens it.", "name_hint": "The name the other player sees"}, "host_invite": {"about_head": "About the connection", "about_line": "To connect by itself, the match uses a free internet service, run by others, that helps the two devices find each other. It sees each device's internet address and nothing of the match.", "about_reply_only_line": "If you are both on the same Wi-Fi and would rather not use that service, press CONNECT BY REPLY ONLY. That invite uses nothing outside your two devices.", "copy": "COPY LINK", "reply_head": "If the match does not start: connect by reply", "reply_head_reply_only": "3. Enter the other player's reply", "reply_label": "The other player's reply", "reply_line": "Use this if the match has not started about 15 seconds after the other player presses JOIN. It works when both devices are on the same Wi-Fi.", "reply_line_reply_only": "Press SCAN REPLY and point your camera at the code on the other player's screen. Or ask them to send you their link, paste it in the box below and press USE THE REPLY.", "reply_only_button": "CONNECT BY REPLY ONLY", "reply_placeholder": "Paste the reply here", "reply_step_a": "The other player's screen shows a reply code.", "reply_step_b": "If you are in the same room, press SCAN REPLY and point your camera at their code. If not, ask them to send you their link, paste it in the box below and press USE THE REPLY.", "reply_step_c": "Keep both pages open. The match then starts on both devices.", "scan": "SCAN REPLY", "scan_stop": "STOP THE CAMERA", "share": "SHARE", "step1_head": "1. Send this invite to the other player", "step1_line": "They scan this code with their phone's camera, or you send them the link.", "step2_head": "2. Keep this page open", "step2_line": "When the other player opens the invite and presses JOIN, the match connects by itself over the internet.", "step2_line_reply_only": "When the other player opens the invite and presses JOIN, their screen shows a reply code.", "title": "Your invite", "use_reply": "USE THE REPLY", "waiting": "Waiting for the other player to open the invite."}, "join": {"connecting_public": "Connecting over the internet\u2026", "host_setup": "The host's match", "join_line": "Open the invite you were sent.", "other_build": "Your page is a different version of the game from the host's. Reload this page, then open the invite again. If this shows again, ask the host for a fresh invite.", "reply_now": "Show this code to {host}, who presses SCAN REPLY and points their camera at it. If you are not in the same room, press COPY LINK and send them the link.", "reply_only": "To connect, show this code to {host} to scan, or send them the link. Then keep this page open.", "reply_step_b": "Keep this page open. The match then starts on both devices.", "reply_why": "The match has not started by itself yet. This page keeps trying to connect. If you and {host} are on the same Wi-Fi, you can connect now with this reply code.", "same_name": "The host is called {name} too: choose another name."}};
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, id, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (id) e.id = id; if (text != null) e.textContent = text; return e; }
  // a lettered list (A, B, C: the list's own markers, so a screen reader says them too); none if a line is missing from the words
  function steps(lines, id) { if (!lines.every(function (t) { return typeof t === "string" && t; })) return null;
    var ol = el("ol", "x99isteps", id); ol.type = "A"; lines.forEach(function (t) { ol.appendChild(el("li", null, null, t)); }); return ol; }
  function part(id, head, cls) { var s = el("section", "x99ipart" + (cls ? " " + cls : ""), id), h = el("h3", "x99ih", id + "H", head); s.appendChild(h); s.setAttribute("aria-labelledby", h.id); return s; }

  // ---- the invite, laid out again (called by page/86_two.js's hostInvite after each drawing) ----
  function dress(T) {
    var D = window.X99I_WORDS, X = D && D.host_invite;
    if (window.X99I_OFF || !X) return false;
    var root = $("s86"), inn = root && root.querySelector(".s86in"), inv = inn && inn.querySelector(".s86inv"), msg = $("s86msg");
    if (!inn || !inv || !msg || inn.querySelector("#x99iOne")) return false;
    var replyOnly = !T.publicOn;
    inn.classList.add("x99i"); if (replyOnly) inn.classList.add("x99ionly");
    // the page's own pieces, found before they move
    var swap = inn.querySelector('[data-s86="swaponly"]'), swapP = swap && swap.parentNode, pubLine = swapP && swapP.previousElementSibling;
    var box = $("s86reply"), label = box && box.previousElementSibling, replyLine = label && label.previousElementSibling, btns = box && box.nextElementSibling;
    var cam = $("s86cam"), rmsg = $("s86rmsg");
    // 1. send the invite
    var one = part("x99iOne", X.step1_head);
    one.appendChild(el("p", "x99iline", null, X.step1_line)); inv.parentNode.insertBefore(one, inv); one.appendChild(inv);
    // 2. keep this page open; the waiting line is the screen's status
    var two = part("x99iTwo", X.step2_head);
    two.appendChild(el("p", "x99iline", null, replyOnly ? X.step2_line_reply_only : X.step2_line));
    msg.classList.add("x99iwait"); two.appendChild(msg); one.after(two);
    var last = two;
    // the reply: if it does not connect (step 3 on an invite by reply only)
    if (box) {
      var rep = part("x99iReply", replyOnly ? X.reply_head_reply_only : X.reply_head);
      if (replyLine && replyLine.matches("p.s86line")) { replyLine.textContent = replyOnly ? X.reply_line_reply_only : X.reply_line; replyLine.classList.add("x99iline"); rep.appendChild(replyLine); }
      else rep.appendChild(el("p", "s86line x99iline", null, replyOnly ? X.reply_line_reply_only : X.reply_line));
      // package 23 (B-4): the second way in short steps, lettered A to C so they are not read as the screen's steps 1 and 2; the box and
      // its two buttons follow, where step B points ("the box below"). An invite by reply only keeps its step 3 and its one line.
      if (!replyOnly) { var ol = steps([X.reply_step_a, X.reply_step_b, X.reply_step_c], "x99iSteps"); if (ol) rep.appendChild(ol); }
      var lab = el("label", "s86l x99ilabel", "x99iLabel", X.reply_label); lab.htmlFor = "s86reply";
      if (label && label.matches(".s86l")) label.remove();   // the page's heading over the box becomes the box's own label (same words)
      rep.appendChild(lab); rep.appendChild(box);
      [btns, cam, rmsg].forEach(function (e) { if (e) rep.appendChild(e); });
      last.after(rep); last = rep;
    }
    // last and smallest: about the connection (not on an invite by reply only)
    if (!replyOnly && swap) {
      var ab = part("x99iAbout", X.about_head, "x99iabout");
      if (pubLine && pubLine.matches("p.s86line")) { pubLine.textContent = X.about_line; ab.appendChild(pubLine); } else ab.appendChild(el("p", "s86line", null, X.about_line));
      ab.appendChild(el("p", "s86line", null, X.about_reply_only_line));
      swap.textContent = X.reply_only_button; swapP.classList.add("x99igo"); ab.appendChild(swapP);
      last.after(ab);
    }
    return true;
  }

  window.X99Invite = { dress: dress, words: function () { return window.X99I_WORDS; } };
})();
