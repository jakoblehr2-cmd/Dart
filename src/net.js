// Verbindung zwischen Anzeige und Kamera-Handys, ohne eigenen Server.
// Die Geräte treffen sich über öffentliche MQTT-Vermittler. Der Schlüssel steckt nur im QR-Code (hinter dem #,
// wird also nie an einen Server geschickt); alles wird damit verschlüsselt, der Vermittler sieht nur Zahlensalat.
// Beide Vermittler laufen gleichzeitig: fällt einer aus, kommt die Nachricht über den anderen.
// Jede Nachricht enthält den ganzen Stand, deshalb darf auch mal eine verloren gehen.
function DartNet(key, me, onMessage, onChange) {
  "use strict";
  var BROKERS = window.DART_BROKERS || ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
  var subtle = window.crypto && window.crypto.subtle, aes = null, topic = "", links = [], last = {}, seq = Date.now(), dead = false, queue = null;

  function bytes(s) { s = unescape(encodeURIComponent(s)); var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function string(a) { var s = ""; for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return decodeURIComponent(escape(s)); }
  function raw(k) { var s = atob(k.replace(/-/g, "+").replace(/_/g, "/")), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }

  // ---------- MQTT 3.1.1, nur das Nötigste (QoS 0) ----------
  function str(s) { var b = bytes(s); return [b.length >> 8, b.length & 255].concat([].slice.call(b)); }
  function packet(type, body) {
    var n = body.length, len = []; do { var d = n % 128; n = Math.floor(n / 128); len.push(n ? d | 128 : d); } while (n);
    var out = new Uint8Array(1 + len.length + body.length); out[0] = type; out.set(len, 1); out.set(body, 1 + len.length); return out;
  }
  function link(url) {
    var ws = null, buf = new Uint8Array(0), ping = null, wait = 1000, again = null, self = { up: false, send: send, close: close, open: open }, heard = 0;
    function open() {
      clearTimeout(again); if (dead || ws) return;
      try { ws = new WebSocket(url, "mqtt"); } catch (e) { ws = null; return retry(); }
      var w = ws; w.binaryType = "arraybuffer"; heard = Date.now(); clearInterval(ping);
      ping = setInterval(function () {
        if (Date.now() - heard > 25000) return drop(w); // nichts mehr gehört: neu verbinden
        if (self.up) try { w.send(new Uint8Array([0xc0, 0])); } catch (e) {}
      }, 10000);
      w.onopen = function () { w.send(packet(0x10, str("MQTT").concat([4, 2, 0, 30], str("d" + Math.random().toString(36).slice(2, 14))))); };
      w.onmessage = function (e) { if (w === ws) { heard = Date.now(); feed(new Uint8Array(e.data)); } };
      w.onclose = w.onerror = function () { drop(w); };
    }
    function drop(w) { if (w !== ws) return; ws = null; clearInterval(ping); buf = new Uint8Array(0); var was = self.up; self.up = false; try { w.close(); } catch (e) {} if (was) onChange(); retry(); }
    function retry() { if (dead) return; clearTimeout(again); again = setTimeout(open, wait); wait = Math.min(15000, wait * 2); }
    function close() { clearTimeout(again); clearInterval(ping); var w = ws; ws = null; self.up = false; if (w) try { w.close(); } catch (e) {} }
    function send(data) { if (self.up && ws) try { ws.send(data); } catch (e) {} }
    // Pakete können zerteilt oder zusammengeklebt ankommen
    function feed(a) {
      var b = new Uint8Array(buf.length + a.length), at, n, f, i; b.set(buf); b.set(a, buf.length); buf = b;
      for (;;) {
        n = 0; f = 1; i = 1;
        do { if (i >= buf.length) return; n += (buf[i] & 127) * f; f *= 128; } while (buf[i++] & 128 && i < 5);
        if (buf.length < i + n) return;
        at = buf.subarray(i, i + n); handle(buf[0], at); buf = buf.slice(i + n);
      }
    }
    function handle(type, b) {
      if (type >> 4 === 2) { if (b[1] !== 0) return ws && drop(ws); ws.send(packet(0x82, [0, 1].concat(str(topic), [0]))); }
      else if (type >> 4 === 9) { self.up = true; wait = 1000; onChange(); }
      else if (type >> 4 === 3) { var t = (b[0] << 8) + b[1] + 2 + (type & 6 ? 2 : 0); receive(b.slice(t)); }
    }
    return self;
  }

  // ---------- Verschlüsselte Nachrichten ----------
  function receive(b) {
    if (b.length < 29 || b.length > 60000) return;
    subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, aes, b.slice(12)).then(function (p) {
      if (dead) return;
      var m = JSON.parse(string(new Uint8Array(p)));
      if (m.id === me || (last[m.id] || 0) >= m.seq) return; // eigene, doppelte und veraltete
      last[m.id] = m.seq; onMessage(m);
    })["catch"](function () {});
  }
  function send(m) {
    if (!aes) { queue = m; return; }
    m.id = me; m.seq = ++seq;
    var iv = window.crypto.getRandomValues(new Uint8Array(12));
    subtle.encrypt({ name: "AES-GCM", iv: iv }, aes, bytes(JSON.stringify(m))).then(function (c) {
      var t = str(topic), p = new Uint8Array(t.length + 12 + c.byteLength); p.set(t); p.set(iv, t.length); p.set(new Uint8Array(c), t.length + 12);
      p = packet(0x30, p); links.forEach(function (l) { l.send(p); });
    });
  }
  subtle.digest("SHA-256", raw(key)).then(function (h) {
    h = new Uint8Array(h); topic = "dartabend/"; for (var i = 0; i < 16; i++) topic += (h[i] < 16 ? "0" : "") + h[i].toString(16);
    return subtle.importKey("raw", raw(key), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  }).then(function (k) {
    if (dead) return; aes = k; links = BROKERS.map(link); links.forEach(function (l) { l.open(); }); if (queue) send(queue); queue = null;
  });
  return {
    send: send, up: function () { return links.some(function (l) { return l.up; }); },
    close: function () { dead = true; links.forEach(function (l) { l.close(); }); }
  };
}
DartNet.supported = function () { return !!(window.WebSocket && window.Uint8Array && window.crypto && window.crypto.subtle && window.Promise); };
DartNet.newKey = function () {
  var a = window.crypto.getRandomValues(new Uint8Array(16)), s = ""; for (var i = 0; i < 16; i++) s += String.fromCharCode(a[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
};

// ---------- Anzeige: Meldungen von ein oder zwei Kameras zu einer Aufnahme zusammenführen ----------
// api: { state(), show(liste), commit(), announce(), ready(), changed() }
function DartHub(api) {
  "use strict";
  var LOST = 7000, cams = [], visit = Math.floor(Date.now() / 1000), announced = false, doneAt = 0, endAt = 0, greeted = false, shown = "", timer = setInterval(step, 300);

  function active() { var t = Date.now(); return cams.filter(function (c) { return t - c.at < LOST; }).slice(0, 2); }
  function of(c) { return c.cur.v === visit ? c.cur.d : c.old && c.old.v === visit ? c.old.d : []; }
  function receive(m) {
    var c = cams.filter(function (x) { return x.id === m.id; })[0], t = Date.now();
    if (!c) { cams = cams.filter(function (x) { return t - x.at < LOST; }); if (cams.length > 3) return; c = { id: m.id, cur: { v: 0, d: [] } }; cams.push(c); }
    function timed(e) { if (e) e.d.forEach(function (d) { d.at = t - d.age; }); return e; }
    c.at = t; c.run = m.run; c.ready = m.ready; c.msg = m.msg; c.warn = m.warn; c.cur = timed(m.cur); c.old = timed(m.old);
    if (m.bye) cams = cams.filter(function (x) { return x !== c; });
    step(); api.changed();
  }

  // Zwei Wurflisten in richtiger Reihenfolge zuordnen. Übersieht eine Kamera einen Dart, darf eine Lücke bleiben.
  function merge(a, b) {
    var best = null, pair = a.map(function (p) { return b.map(function (q) { var f = DartVision.fuse(p, q); f.at = Math.min(p.at, q.at); return f; }); });
    function go(i, j, cost, list) {
      if (best && cost >= best.cost) return;
      if (i === a.length && j === b.length) { best = { cost: cost, list: list }; return; }
      if (i < a.length && j < b.length) {
        var f = pair[i][j], dt = Math.abs(a[i].at - b[j].at);
        // Gleichzeitig gemeldet ist derselbe Dart, auch wenn die Kameras sich nicht einig sind
        go(i + 1, j + 1, cost + (dt > 4000 ? 9 : f.k <= 14 ? f.k / 14 : dt < 2500 ? 1.5 : 2.5), list.concat(f));
      }
      if (i < a.length) go(i + 1, j, cost + 1, list.concat(a[i]));
      if (j < b.length) go(i, j + 1, cost + 1, list.concat(b[j]));
    }
    go(0, 0, 0, []);
    var l = best.list.sort(function (x, y) { return x.at - y.at; });
    // Mehr als drei gibt es nicht: was nur eine Kamera sah und am undeutlichsten war, fällt weg
    while (l.length > 3) { var w = -1; l.forEach(function (d, i) { if (d.agree === undefined && (w < 0 || d.v < l[w].v)) w = i; }); l.splice(w < 0 ? 3 : w, 1); }
    return l;
  }
  function step() {
    var st = api.state(), t = Date.now(); if (!st) return;
    var on = active(), run = on.filter(function (c) { return c.run; }), src = cams.filter(function (c) { return of(c).length; }).slice(0, 2);
    var list = !src.length ? [] : src.length === 1 ? of(src[0]).slice(0, 3) : merge(of(src[0]), of(src[1]));
    list = list.map(function (d) {
      var alone = d.agree === undefined && run.length > 1 && t - d.at > 2500;
      return { m: +d.m || 1, n: +d.n || 0, u: d.sure && !alone ? 0 : 1, x: Math.round(d.x * 10) / 10, y: Math.round(d.y * 10) / 10 };
    });
    if (st.done) return;
    var s = JSON.stringify(list); if (s !== shown) { shown = s; api.show(list); st = api.state(); }
    // Aufnahme voll: kurz auf die zweite Kamera warten, dann ansagen
    if (st.end && !announced) {
      if (!endAt) endAt = t;
      if (t - endAt > 1500 || run.every(function (c) { return of(c).length >= list.length; })) { announced = true; api.announce(); }
    } else if (!st.end) { endAt = 0; announced = false; }
    // Gezogen: sofort, wenn alle Kameras es sehen, sonst spätestens nach 3,5 Sekunden
    var done = cams.filter(function (c) { return c.cur.v > visit && c.old && c.old.v === visit; });
    if (done.length) {
      if (!doneAt) doneAt = t;
      if (t - doneAt > 3500 || run.every(function (c) { return c.cur.v > visit || !of(c).length; })) return st.darts.length ? api.commit(announced) : next();
    }
    if (!greeted && run.length && run.every(function (c) { return c.ready && c.cur.v === visit; })) { greeted = true; api.ready(); }
  }
  // Neue Aufnahme: die Kameras merken sich danach die leere Scheibe neu
  function next() { visit++; announced = false; doneAt = endAt = 0; greeted = false; shown = "[]"; api.changed(); }
  return { receive: receive, next: next, cams: active, visit: function () { return visit; }, finish: function () { api.commit(announced); }, again: function () { announced = false; endAt = 1; }, stop: function () { clearInterval(timer); } };
}
