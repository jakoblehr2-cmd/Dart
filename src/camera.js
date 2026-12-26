// Kamera-Modus: filmt die Scheibe, erkennt neue Darts und meldet sie an den Punktezähler.
// Liegt außerhalb von #app, weil render() dort alles ersetzt und das Video sonst abbräche.
// api: { get, add, set, remove, commit, back, state, say, esc, label, share }
function DartCamera(api) {
  "use strict";
  var KEY = "dart-turnier-kamera", MAX = 1280, TICK = 110;
  var root = null, video, canvas, ctx, overlay, octx, stream = null, timer = null, wake = null;
  var light = false, mode = "", vw = 0, vh = 0, pts = null, G = null, quality = 0, drag = -1;
  var small, sctx, lastSmall = null, calm = 0, busySince = 0;
  var stack = [], empty = null, prev = null, mine = null, dots = [], text = "", warn = false, pick = -1, pickM = 1, waiting = false, rounds = [], shots = [];
  var LABEL = ["20", "6", "3", "11"];

  function $(id) { return document.getElementById(id); }
  function supported() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.Float32Array); }

  // ---------- Start und Ende ----------
  function open() {
    if (root) return;
    root = document.createElement("div"); root.id = "cam"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Kamera-Erkennung");
    root.innerHTML = '<div class="cam-top" id="cam-top"></div><div class="cam-view" id="cam-view"><video id="cam-video" playsinline webkit-playsinline muted autoplay></video><canvas id="cam-over"></canvas></div><div class="cam-bot" id="cam-bot"></div>';
    document.body.appendChild(root);
    video = $("cam-video"); video.muted = true; overlay = $("cam-over"); octx = overlay.getContext("2d");
    canvas = document.createElement("canvas"); ctx = canvas.getContext("2d", { willReadFrequently: true });
    small = document.createElement("canvas"); sctx = small.getContext("2d", { willReadFrequently: true });
    root.addEventListener("click", click);
    overlay.addEventListener("touchstart", down, { passive: false }); overlay.addEventListener("touchmove", move, { passive: false }); overlay.addEventListener("touchend", up);
    overlay.addEventListener("mousedown", down); window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    window.addEventListener("resize", layout); document.addEventListener("visibilitychange", visible);
    mode = "wait"; text = "Kamera startet …"; warn = false; draw();
    if (!supported()) return fail("Dieses Gerät gibt der App keine Kamera. Öffne den Link direkt in Safari oder Chrome (iPhone: ab iOS 11, als Home-Bildschirm-App ab iOS 13.4).");
    start();
  }
  function start() {
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } }).then(function (s) {
      if (!root) return s.getTracks().forEach(function (t) { t.stop(); });
      stream = s; video.srcObject = s;
      s.getVideoTracks()[0].addEventListener("ended", function () { if (root && stream === s) fail("Die Kamera wurde beendet. Schließe die Ansicht und starte sie neu."); });
      var p = video.play(); if (p && p.catch) p.catch(function () {});
      lock(); ready();
    }).catch(function (e) {
      fail(e && (e.name === "NotAllowedError" || e.name === "SecurityError") ? "Die Kamera ist nicht erlaubt. Erlaube sie in den Einstellungen des Browsers für diese Seite und versuche es nochmal." :
        e && e.name === "NotFoundError" ? "Keine Kamera gefunden." : "Die Kamera lässt sich nicht starten. Ist sie gerade in einer anderen App offen?");
    });
  }
  function fail(t) { mode = "error"; text = t; warn = true; draw(); }
  function ready() {
    if (!root) return;
    if (!video.videoWidth) return setTimeout(ready, 100);
    size(); calibrate();
    if (!timer) timer = setInterval(tick, TICK);
  }
  function size() {
    var f = Math.min(1, MAX / Math.max(video.videoWidth, video.videoHeight));
    vw = canvas.width = Math.round(video.videoWidth * f); vh = canvas.height = Math.round(video.videoHeight * f); layout();
  }
  function close() {
    if (!root) return;
    if (waiting) commit();
    clearInterval(timer); timer = null;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; light = false;
    if (wake) { try { wake.release(); } catch (e) {} wake = null; }
    window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); window.removeEventListener("resize", layout); document.removeEventListener("visibilitychange", visible);
    document.body.removeChild(root); root = null; G = null; empty = prev = mine = null; dots = []; shots = []; rounds = []; stack = []; pick = -1; waiting = false; vw = 0;
    api.closed();
  }
  // Handylicht: nur anbieten, wenn der Browser es steuern kann (nicht jedes iPhone/iOS)
  function track() { return stream && stream.getVideoTracks()[0]; }
  function hasLight() { var t = track(); try { return !!(t && t.getCapabilities && t.getCapabilities().torch); } catch (e) { return false; } }
  function setLight(on) {
    var t = track(); if (!t) return;
    t.applyConstraints({ advanced: [{ torch: on }] }).then(function () { light = on; draw(); setTimeout(snap, 600); })
      .catch(function () { info("Das Licht lässt sich hier nicht einschalten.", true); });
  }
  function lock() { try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { wake = w; }).catch(function () {}); } catch (e) {} }
  function visible() { if (!root || document.hidden || !stream) return; lock(); var p = video.play(); if (p && p.catch) p.catch(function () {}); stack = []; calm = 0; }

  // ---------- Bild und Raster anzeigen ----------
  var box = { x: 0, y: 0, f: 1 };
  function layout() {
    if (!root || !vw) return;
    var v = $("cam-view"), w = v.clientWidth, h = v.clientHeight, r = Math.min(window.devicePixelRatio || 1, 2);
    var f = Math.min(w / vw, h / vh); box = { x: (w - vw * f) / 2, y: (h - vh * f) / 2, f: f };
    video.style.left = box.x + "px"; video.style.top = box.y + "px"; video.style.width = vw * f + "px"; video.style.height = vh * f + "px";
    overlay.width = w * r; overlay.height = h * r; overlay.style.width = w + "px"; overlay.style.height = h + "px";
    octx.setTransform(r, 0, 0, r, 0, 0); paint();
  }
  function sx(p) { return [box.x + p[0] * box.f, box.y + p[1] * box.f]; }
  function paint() {
    if (!root || !vw) return;
    octx.clearRect(0, 0, overlay.width, overlay.height);
    if (mode !== "calib" && mode !== "run") return;
    var H = G ? G.H : DartVision.homography(DartVision.ANCHORS, pts), i, k, a, p;
    if (H) {
      octx.lineWidth = mode === "calib" ? 1.5 : 1; octx.strokeStyle = mode === "calib" ? (quality >= GOOD ? "rgba(90,255,150,.95)" : "rgba(255,200,60,.95)") : "rgba(90,255,150,.35)";
      octx.beginPath();
      [6.35, 15.9, 99, 107, 162, 170].forEach(function (r) { for (k = 0; k <= 72; k++) { a = k * Math.PI / 36; p = sx(DartVision.apply(H, r * Math.sin(a), -r * Math.cos(a))); if (k) octx.lineTo(p[0], p[1]); else octx.moveTo(p[0], p[1]); } });
      for (i = 0; i < 20; i++) { a = (i * 18 + 9) * Math.PI / 180; p = sx(DartVision.apply(H, 15.9 * Math.sin(a), -15.9 * Math.cos(a))); octx.moveTo(p[0], p[1]); p = sx(DartVision.apply(H, 170 * Math.sin(a), -170 * Math.cos(a))); octx.lineTo(p[0], p[1]); }
      octx.stroke();
    }
    octx.textAlign = "center"; octx.textBaseline = "middle"; octx.font = "bold 14px sans-serif";
    if (mode === "calib") pts.forEach(function (q, j) {
      p = sx(q); octx.beginPath(); octx.arc(p[0], p[1], 20, 0, 7); octx.fillStyle = "rgba(193,29,44,.35)"; octx.fill(); octx.lineWidth = 2; octx.strokeStyle = "#fff"; octx.stroke();
      octx.beginPath(); octx.arc(p[0], p[1], 2.5, 0, 7); octx.fillStyle = "#fff"; octx.fill();
      // Beschriftung nach außen, damit der Finger das Ziel nicht verdeckt
      var o = [[0, -32], [34, 0], [0, 32], [-34, 0]][j]; octx.lineWidth = 4; octx.strokeStyle = "rgba(0,0,0,.7)"; octx.strokeText(LABEL[j], p[0] + o[0], p[1] + o[1]); octx.fillText(LABEL[j], p[0] + o[0], p[1] + o[1]);
    });
    else dots.forEach(function (d, j) {
      if (!d) return; p = sx([d.px, d.py]); octx.beginPath(); octx.arc(p[0], p[1], 7, 0, 7); octx.lineWidth = 3; octx.strokeStyle = d.sure ? "#5aff96" : "#ffc83c"; octx.stroke();
      octx.lineWidth = 4; octx.strokeStyle = "rgba(0,0,0,.7)"; octx.fillStyle = "#fff"; octx.strokeText(j + 1, p[0] + 14, p[1] - 10); octx.fillText(j + 1, p[0] + 14, p[1] - 10);
    });
  }

  // ---------- Ausrichten ----------
  var GOOD = .24;
  function calibrate() {
    mode = "calib"; G = null; quality = 0; pick = -1;
    var saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (saved && saved.p && Math.abs(saved.r - vw / vh) < .02) { pts = saved.p.map(function (q) { return [q[0] * vw, q[1] * vh]; }); setTimeout(snap, 400); }
    else { var r = Math.min(vw, vh) * .33; pts = [[vw / 2, vh / 2 - r], [vw / 2 + r, vh / 2], [vw / 2, vh / 2 + r], [vw / 2 - r, vh / 2]]; }
    text = "Leere Scheibe filmen. Zieh die 4 Punkte auf die Doppelfelder 20, 6, 3 und 11 – ungefähr reicht."; warn = false; draw(); paint();
  }
  function snap() {
    if (!root || mode !== "calib" || !vw) return;
    ctx.drawImage(video, 0, 0, vw, vh);
    var r = DartVision.refine(ctx.getImageData(0, 0, vw, vh), pts); quality = r.quality;
    if (quality >= GOOD) {
      pts = r.pts; G = DartVision.setup(r.H, vw, vh);
      var o = pts.some(function (p) { return p[0] < 4 || p[1] < 4 || p[0] > vw - 4 || p[1] > vh - 4; });
      warn = o || G.tilt < 22 || G.tilt > 58 || G.px < .9;
      text = o ? "Die Scheibe ist nicht ganz im Bild." : G.px < .9 ? "Raster sitzt, aber die Scheibe ist klein im Bild. Stell das Handy näher heran." :
        G.tilt < 22 ? "Raster sitzt, aber die Kamera schaut fast gerade drauf. Dann verdecken die Flights die Spitzen. Stell sie schräger (etwa 30–45° von der Seite)." :
        G.tilt > 58 ? "Raster sitzt, aber sehr schräg. Etwas mehr von vorn ist genauer." : "Raster sitzt. Winkel passt.";
    } else { G = null; warn = true; text = "Raster sitzt noch nicht. Zieh die 4 Punkte genauer auf Doppel 20, 6, 3 und 11. Hilft das nicht: mehr Licht."; }
    draw(); paint();
  }
  function point(e) { var t = e.touches && e.touches[0] || e, b = overlay.getBoundingClientRect(); return [(t.clientX - b.left - box.x) / box.f, (t.clientY - b.top - box.y) / box.f]; }
  function down(e) {
    if (mode !== "calib") return; e.preventDefault(); var q = point(e), best = 60 / box.f; drag = -1;
    pts.forEach(function (p, i) { var d = Math.sqrt(Math.pow(p[0] - q[0], 2) + Math.pow(p[1] - q[1], 2)); if (d < best) { best = d; drag = i; } });
    if (drag >= 0) { G = null; quality = 0; down.o = [pts[drag][0] - q[0], pts[drag][1] - q[1]]; paint(); }
  }
  function move(e) { if (drag < 0 || !root) return; e.preventDefault(); var q = point(e); pts[drag] = [Math.max(0, Math.min(vw, q[0] + down.o[0])), Math.max(0, Math.min(vh, q[1] + down.o[1]))]; paint(); }
  function up() { if (drag < 0) return; drag = -1; snap(); }
  function run() {
    if (!G) return;
    try { localStorage.setItem(KEY, JSON.stringify({ r: vw / vh, p: pts.map(function (q) { return [q[0] / vw, q[1] / vh]; }) })); } catch (e) {}
    mode = "run"; stack = []; calm = 0; empty = prev = mine = null; dots = []; shots = []; waiting = false; lastSmall = null; busySince = 0;
    small.width = Math.max(16, Math.round(G.box.w / 8)); small.height = Math.max(16, Math.round(G.box.h / 8));
    text = "Merke mir die leere Scheibe …"; warn = false; draw(); paint(); api.say("Kamera bereit");
  }

  // ---------- Laufende Erkennung ----------
  function tick() {
    if (!root || mode !== "run" || document.hidden || video.readyState < 2) return;
    if (Math.abs(video.videoWidth / video.videoHeight - vw / vh) > .01) { size(); return calibrate(); } // Handy gedreht
    ctx.drawImage(video, 0, 0, vw, vh);
    var b = G.box, i;
    sctx.drawImage(canvas, b.x, b.y, b.w, b.h, 0, 0, small.width, small.height);
    var s = sctx.getImageData(0, 0, small.width, small.height).data, n = s.length / 4, moved = 0;
    if (lastSmall) for (i = 0; i < n; i++) if (Math.abs(s[i * 4] - lastSmall[i * 4]) + Math.abs(s[i * 4 + 1] - lastSmall[i * 4 + 1]) + Math.abs(s[i * 4 + 2] - lastSmall[i * 4 + 2]) > 54) moved++;
    lastSmall = s;
    if (moved > Math.max(3, n * .0015)) { calm = 0; stack = []; return; }
    calm++; if (calm < 2) return;
    stack.push(ctx.getImageData(b.x, b.y, b.w, b.h).data);
    if (stack.length < 3) return;
    // Drei ruhige Bilder mitteln: weniger Rauschen
    var a = stack[0], c = stack[1], d = stack[2], m = new Uint8ClampedArray(a.length);
    for (i = 0; i < a.length; i++) m[i] = (a[i] + c[i] + d[i]) / 3;
    stack = []; settled(m);
  }
  function mm(a, b) { var D = DartVision.difference(a, b, G.box.w, G.box.h); return D.strong / (G.px * G.px); }
  function info(t, w) { if (text !== t) { text = t; warn = !!w; draw(); } }
  function settled(img) {
    var st = api.state();
    if (!st || st.done) return;
    if (!empty) { empty = prev = img; mine = null; shots = []; shot(img); dots = []; return info("Bereit. Wirf!"); }
    var change = mm(prev, img);
    if (change < 15) { busySince = 0; return; }
    var total = Math.PI * 170 * 170, fromEmpty = mm(empty, img), had = mine ? mm(empty, mine) : 0;
    // Darts gezogen: wieder (fast) wie leer. Ausgefranster Sisal darf sich dabei etwas bewegen.
    if (had && fromEmpty < Math.max(60, had * .22)) return pulled(img);
    if (change > total * .3) {
      if (!busySince) busySince = Date.now();
      if (Date.now() - busySince > 5000) info("Das Bild hat sich stark geändert. Handy verrutscht oder Licht anders? Dann neu ausrichten.", true);
      return;
    }
    busySince = 0;
    if (waiting) return; // Aufnahme ist voll, es wird nur noch aufs Ziehen gewartet
    if (had && fromEmpty < had * .8) { prev = mine = img; return info("Ein Dart ist herausgefallen? Tippe ihn an, falls er nicht zählt.", true); }
    var left = 3 - st.darts.length;
    if (change > 4500 * left) return; // zu groß für Darts: Hand oder Kopf im Bild
    var r = DartVision.detect(prev, img, G, left);
    if (!r.darts.length) {
      if (change < 120) { prev = img; return; }
      prev = mine = img; return info("Da war etwas, aber ich erkenne keinen Dart. Wenn doch: Feld antippen und eintragen.", true);
    }
    prev = mine = img; shot(img);
    r.darts.forEach(function (d) { if (waiting) return; dots[api.state().darts.length] = d; api.add({ m: d.m, n: d.n, u: d.sure ? 0 : 1 }); check(); });
    paint();
  }
  // Nach jeder Änderung: ist die Aufnahme zu Ende? Dann sofort ansagen, aber noch korrigierbar lassen
  function check(again) {
    var st = api.state(); if (!st) return;
    if (st.end) { if (!waiting || again) { waiting = true; api.announce(); } text = st.bust ? "Überworfen. Darts ziehen." : st.won ? "Gecheckt! Darts ziehen." : "Darts ziehen – falsch erkannt? Feld antippen."; warn = st.bust; }
    else { waiting = false; text = st.darts.length ? "Weiter werfen. Falsch erkannt? Feld antippen." : "Bereit. Wirf!"; warn = false; }
    draw();
  }
  function commit() { keep(); waiting = false; dots = []; api.commit(); }
  function pulled(img) {
    var st = api.state();
    if (st.darts.length) { var full = waiting; commit(); if (!full) api.saySum(); }
    dots = []; empty = prev = img; mine = null; shots = []; shot(img); waiting = false; pick = -1; info("Bereit. Wirf!"); paint();
  }
  // Letzte Runden als Bilder merken, damit man Fehler zum Verbessern weitergeben kann
  function keep() {
    var st = api.state(); if (!st || shots.length < 2) return;
    if (rounds.length > 7) rounds.shift();
    rounds.push({ box: G.box, H: G.H, w: vw, h: vh, imgs: shots, seen: dots.map(function (d) { return d && { m: d.m, n: d.n, x: d.x, y: d.y, v: d.v }; }), darts: st.darts.map(function (d) { return { m: d.m, n: d.n }; }) });
  }
  function shot(img) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), im; c.width = G.box.w; c.height = G.box.h;
    im = x.createImageData(c.width, c.height); im.data.set(img); x.putImageData(im, 0, 0); shots.push(c.toDataURL("image/jpeg", .85));
  }
  function share() { api.share("dart-testbilder.json", JSON.stringify({ v: 1, rounds: rounds })); }

  // ---------- Bedienung ----------
  function click(e) {
    var t = e.target; while (t && t !== root && t.tagName !== "BUTTON") t = t.parentNode;
    if (!t || t === root) return;
    var a = t.getAttribute("data-a"), st = api.state();
    if (a === "close") return close();
    if (a === "retry") { mode = "wait"; text = "Kamera startet …"; warn = false; draw(); return start(); }
    if (a === "snap") return snap();
    if (a === "light") return setLight(!light);
    if (a === "run") return run();
    if (a === "calib") { if (waiting) commit(); return calibrate(); }
    if (a === "share") return share();
    if (a === "voice") { api.voice(); return draw(); }
    if (a === "slot") { pick = +t.getAttribute("data-i"); pickM = st.darts[pick] ? st.darts[pick].m : 1; return draw(); }
    if (a === "mod") { pickM = +t.getAttribute("data-m"); return draw(); }
    if (a === "cancel") { pick = -1; return draw(); }
    if (a === "num") {
      var n = +t.getAttribute("data-n"), i = Math.min(pick, st.darts.length); pick = -1;
      api.set(i, { m: n === 0 ? 1 : n === 25 ? Math.min(pickM, 2) : pickM, n: n }); if (dots[i]) dots[i].sure = true; paint(); return check(true);
    }
    if (a === "del") { if (pick < st.darts.length) { api.remove(pick); dots.splice(pick, 1); } pick = -1; paint(); return check(true); }
    if (a === "next") {
      // Von Hand weiter: was jetzt steckt, gilt nach dem Ziehen wieder als leer
      var was = waiting; commit(); if (!was) api.saySum();
      empty = prev = mine = null; stack = []; calm = 0; shots = []; text = "Erst ziehen, dann merke ich mir die leere Scheibe …"; warn = false; paint(); return draw();
    }
    if (a === "back") { waiting = false; dots = []; api.back(); empty = prev = mine = null; stack = []; calm = 0; shots = []; text = "Zurückgenommen. Scheibe leer lassen …"; warn = false; paint(); return draw(); }
  }
  function btn(a, label, cls, extra) { return '<button class="' + (cls || "btn") + '" data-a="' + a + '"' + (extra || "") + ">" + label + "</button>"; }
  function draw() {
    if (!root) return;
    var st = api.state(), h = "", i;
    if (!st) return close();
    h = [0, 1].map(function (j) { var on = !st.done && st.turn === j; return '<div class="cam-pl' + (on ? " on" : "") + '"><span>' + api.esc(st.names[j]) + " · " + st.legs[j] + "</span><b>" + (st.rest[j] - (on && !st.bust ? st.sum : 0)) + "</b></div>"; }).join("");
    $("cam-top").innerHTML = h + (api.canSpeak ? btn("voice", api.voiceOn() ? "🔊" : "🔇", "x", ' aria-label="Punkte ansagen" aria-pressed="' + api.voiceOn() + '"') : "") + btn("close", "✕", "x", ' aria-label="Kamera schließen"');
    var m = '<div class="cam-msg' + (warn ? " warn" : "") + '" aria-live="polite">' + api.esc(st.done && mode === "run" ? st.note || "Spiel vorbei." : text) + "</div>";
    if (mode === "error") h = m + '<div class="cam-row">' + btn("retry", "Nochmal versuchen") + btn("close", "Von Hand zählen", "btn primary") + "</div>";
    else if (mode === "calib") h = m + '<div class="cam-row">' + btn("snap", "Einrasten") + (hasLight() ? btn("light", light ? "Licht aus" : "Licht an", "btn", ' aria-pressed="' + light + '"') : "") + btn("run", "Los geht's", "btn primary", G ? "" : " disabled") + "</div>";
    else if (mode === "run" && st.done) h = m + '<div class="cam-row">' + btn("back", "Rückgängig") + btn("close", "Weiter", "btn primary") + "</div>";
    else if (mode === "run" && pick >= 0) {
      h = '<div class="cam-mods">' + [[1, "Single"], [2, "Double"], [3, "Triple"]].map(function (x) { return btn("mod", x[1], "", ' data-m="' + x[0] + '" aria-pressed="' + (pickM === x[0]) + '"'); }).join("") + '</div><div class="cam-pad">';
      for (i = 20; i >= 1; i--) h += btn("num", (pickM === 3 ? "T" : pickM === 2 ? "D" : "") + i, "", ' data-n="' + i + '"');
      h += btn("num", pickM === 2 ? "Bull" : "25", "", ' data-n="25"' + (pickM === 3 ? " disabled" : "")) + btn("num", "0", "", ' data-n="0"') + btn("del", "Löschen", "wide", st.darts[pick] ? "" : " disabled") + btn("cancel", "Abbruch", "wide") + "</div>";
    } else if (mode === "run") {
      h = m + '<div class="cam-darts">';
      for (i = 0; i < 3; i++) { var d = st.darts[i]; h += btn("slot", d ? api.label(d) + (d.u ? "<small>unsicher</small>" : "") : "Dart " + (i + 1), "cam-slot" + (d ? " f" : "") + (d && d.u ? " u" : ""), ' data-i="' + i + '" aria-label="Dart ' + (i + 1) + ' ändern"'); }
      h += '<span class="sum">' + (st.bust ? "Bust" : st.sum) + '</span></div><div class="cam-row">' + btn("back", "Zurück") + btn("calib", "Ausrichten") + (rounds.length ? btn("share", "Testbilder") : "") + btn("next", "Fertig", "btn primary") + "</div>";
    } else h = m + '<div class="cam-row">' + btn("close", "Abbrechen") + "</div>";
    $("cam-bot").innerHTML = h; layout();
  }
  return { open: open, close: close, draw: draw, isOpen: function () { return !!root; }, debug: function () { return { mode: mode, quality: quality, G: G, text: text, dots: dots, waiting: waiting, empty: !!empty, pts: pts, vw: vw, vh: vh }; } };
}
