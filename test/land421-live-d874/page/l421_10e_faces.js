// Land 4.2.1 on the live page (Sprint 17, package 10e, the faces join). Staged only with stage.py --land421 (files named l421_*),
// so the released page never loads this file. It calls no private name of battle.js.
//  1. The 4.2.1 card faces come from the session (session/l421_live.py's _l421_face: package 9b's face, game/land421_faces.js).
//  2. Their art: the stager copies package 9b's proxy pictures (land421/faces/art/) to l421art/ beside the page. This file reads
//     the art key of each design from the build's own copy of the lead's Cards.csv (gamefiles/l421_Cards.csv.txt, read with
//     9b's Land421Faces.parseCSV), loads each picture once, and hands it to the card drawer by card code when a 4.2.1 face is
//     drawn (CardFace.draw's own pictures argument: the hand, the table, the reader and the Library all draw through it).
(function () {
  "use strict";
  if (!window.CardFace || !window.Land421Faces) return;
  var PICS = {}, draw = window.CardFace.draw;
  window.SS_L421_ART = PICS;
  fetch("gamefiles/l421_Cards.csv.txt").then(function (r) { return r.ok ? r.text() : ""; }).then(function (text) {
    var byArt = {};
    Land421Faces.parseCSV(text).forEach(function (row) {
      var id = String(row.card_id || "").trim(), key = String(row.art || "").trim();
      if (id && /^[A-Za-z0-9_-]+$/.test(key)) (byArt[key] = byArt[key] || []).push(id);
    });
    Object.keys(byArt).forEach(function (key) {
      var im = new Image();
      im.onload = function () { byArt[key].forEach(function (id) { PICS[id] = im; }); };
      im.src = "l421art/" + key + ".jpg";
    });
  }).catch(function () { });
  window.CardFace.draw = function (u, S, o, pictures) {
    if (u && u.land421 && u.id && PICS[u.id]) {
      pictures = pictures || window.CardFace.pictures || {};
      if (!pictures[u.id]) pictures[u.id] = PICS[u.id];
    }
    return draw.apply(this, [u, S, o, pictures]);
  };
})();
