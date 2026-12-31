// Wurferkennung: reine Bildrechnung ohne DOM, damit sie sich in Node testen lässt.
// Brettkoordinaten in mm: Ursprung = Bull, x nach rechts, y nach unten, 20 oben.
var DartVision = (function () {
  "use strict";
  var ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  // Genormte Steeldart-Maße (Radien der Drahtmitten)
  var R = { bull: 6.35, ring: 15.9, t0: 99, t1: 107, d0: 162, d1: 170 };
  // Punkte, die beim Ausrichten angetippt werden: Mitte von Doppel 20, 6, 3 und 11
  var ANCHORS = [[0, -166], [166, 0], [0, 166], [-166, 0]];

  function solve(A, b) {
    var n = b.length, i, j, k;
    for (i = 0; i < n; i++) {
      var p = i;
      for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      if (Math.abs(A[p][i]) < 1e-12) return null;
      var t = A[i]; A[i] = A[p]; A[p] = t; t = b[i]; b[i] = b[p]; b[p] = t;
      for (j = i + 1; j < n; j++) {
        var f = A[j][i] / A[i][i];
        for (k = i; k < n; k++) A[j][k] -= f * A[i][k];
        b[j] -= f * b[i];
      }
    }
    var x = [];
    for (i = n - 1; i >= 0; i--) { var s = b[i]; for (k = i + 1; k < n; k++) s -= A[i][k] * x[k]; x[i] = s / A[i][i]; }
    return x;
  }
  // Projektive Abbildung Brett -> Bild aus vier Punktpaaren
  function homography(src, dst) {
    var A = [], b = [];
    for (var i = 0; i < 4; i++) {
      var x = src[i][0] / 170, y = src[i][1] / 170, u = dst[i][0], v = dst[i][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    var h = solve(A, b);
    return h && [h[0] / 170, h[1] / 170, h[2], h[3] / 170, h[4] / 170, h[5], h[6] / 170, h[7] / 170, 1];
  }
  function apply(h, x, y) {
    var w = h[6] * x + h[7] * y + h[8];
    return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
  }
  function invert(m) {
    var a = m[4] * m[8] - m[5] * m[7], b = m[5] * m[6] - m[3] * m[8], c = m[3] * m[7] - m[4] * m[6];
    var d = m[0] * a + m[1] * b + m[2] * c;
    return [a / d, (m[2] * m[7] - m[1] * m[8]) / d, (m[1] * m[5] - m[2] * m[4]) / d,
            b / d, (m[0] * m[8] - m[2] * m[6]) / d, (m[2] * m[3] - m[0] * m[5]) / d,
            c / d, (m[1] * m[6] - m[0] * m[7]) / d, (m[0] * m[4] - m[1] * m[3]) / d];
  }

  // Feld an einer Brettposition; edge = Abstand in mm zum nächsten Draht (klein = unsicher)
  function score(x, y) {
    var r = Math.sqrt(x * x + y * y);
    if (r <= R.bull) return { m: 2, n: 25, edge: R.bull - r };
    if (r <= R.ring) return { m: 1, n: 25, edge: Math.min(r - R.bull, R.ring - r) };
    if (r > R.d1) return { m: 1, n: 0, edge: r - R.d1 };
    var a = Math.atan2(x, -y) * 180 / Math.PI + 369, k = Math.floor(a / 18) % 20, off = a % 18;
    var side = r * Math.sin(Math.min(off, 18 - off) * Math.PI / 180);
    var m = r > R.d0 ? 2 : r > R.t0 && r <= R.t1 ? 3 : 1;
    var edge = Math.min(side, Math.abs(r - R.ring), Math.abs(r - R.t0), Math.abs(r - R.t1), Math.abs(r - R.d0), Math.abs(r - R.d1));
    return { m: m, n: ORDER[k], edge: edge };
  }

  // ---------- Ausrichten ----------
  // Rot-Grün-Anteil, weichgezeichnet; die farbigen Ringe heben sich darin klar ab.
  function chroma(img, rad) {
    var w = img.width, h = img.height, d = img.data, n = w * h, c = new Float32Array(n), i;
    for (i = 0; i < n; i++) { var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; c[i] = (r - g) / (r + g + b + 60); }
    return blur(blur(c, w, h, rad), w, h, rad);
  }
  function blur(a, w, h, rad) {
    rad = Math.max(1, Math.round(rad));
    var t = new Float32Array(a.length), o = new Float32Array(a.length), x, y, s, k = 2 * rad + 1;
    for (y = 0; y < h; y++) {
      s = 0; for (x = -rad; x <= rad; x++) s += a[y * w + Math.max(0, Math.min(w - 1, x))];
      for (x = 0; x < w; x++) { t[y * w + x] = s / k; s += a[y * w + Math.min(w - 1, x + rad + 1)] - a[y * w + Math.max(0, x - rad)]; }
    }
    for (x = 0; x < w; x++) {
      s = 0; for (y = -rad; y <= rad; y++) s += t[Math.max(0, Math.min(h - 1, y)) * w + x];
      for (y = 0; y < h; y++) { o[y * w + x] = s / k; s += t[Math.min(h - 1, y + rad + 1) * w + x] - t[Math.max(0, y - rad) * w + x]; }
    }
    return o;
  }
  var SAMPLES = (function () {
    var s = [], k, j;
    for (k = 0; k < 20; k++) {
      var sign = k % 2 ? -1 : 1; // 20 ist schwarz mit roten Ringen, 1 hell mit grünen usw.
      [-6, -2, 2, 6].forEach(function (o) {
        var a = (k * 18 + o) * Math.PI / 180;
        [103, 166].forEach(function (r) { s.push([r * Math.sin(a), -r * Math.cos(a), sign]); });
        [93, 113, 156, 176].forEach(function (r) { s.push([r * Math.sin(a), -r * Math.cos(a), 0]); });
      });
    }
    for (j = 0; j < 8; j++) { var b = j * Math.PI / 4; s.push([11 * Math.sin(b), 11 * Math.cos(b), -1]); s.push([3 * Math.sin(b), 3 * Math.cos(b), 1]); }
    return s;
  })();
  // Wie gut passt das Raster? Hell/dunkel spielt keine Rolle, nur Rot gegen Grün an den Ringen.
  function fit(c, w, h, H) {
    var red = 0, nr = 0, green = 0, ng = 0, off = 0, no = 0, seen = 0;
    for (var i = 0; i < SAMPLES.length; i++) {
      var s = SAMPLES[i], z = H[6] * s[0] + H[7] * s[1] + H[8];
      var x = (H[0] * s[0] + H[1] * s[1] + H[2]) / z, y = (H[3] * s[0] + H[4] * s[1] + H[5]) / z;
      if (!(x >= 1 && y >= 1 && x < w - 2 && y < h - 2)) continue;
      var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, p = y0 * w + x0;
      var v = (c[p] * (1 - fx) + c[p + 1] * fx) * (1 - fy) + (c[p + w] * (1 - fx) + c[p + w + 1] * fx) * fy;
      seen++;
      if (s[2] > 0) { red += v; nr++; } else if (s[2] < 0) { green += v; ng++; } else { off += v; no++; }
    }
    if (nr < 20 || ng < 20 || no < 40) return -1;
    red /= nr; green /= ng; off /= no;
    // Beide Farben müssen sich von der Umgebung abheben, sonst gewinnt eine schiefe Lage
    return (Math.min(red - off, .35) + Math.min(off - green, .35)) * (.5 + .5 * seen / SAMPLES.length);
  }
  // Vier grob getippte Punkte auf das echte Raster einrasten
  function refine(img, pts) {
    var w = img.width, h = img.height, p = pts.map(function (q) { return q.slice(); });
    var size = Math.max(Math.abs(p[1][0] - p[3][0]) + Math.abs(p[1][1] - p[3][1]), Math.abs(p[2][1] - p[0][1]) + Math.abs(p[2][0] - p[0][0]));
    var best = -9, H = null;
    [[.02, .035], [.01, .015], [.005, .005]].forEach(function (lv) {
      var c = chroma(img, size * lv[0] / 2), step = size * lv[1], min = size * lv[1] / 12;
      function val(q) { var t = homography(ANCHORS, q); return t ? fit(c, w, h, t) : -9; }
      best = val(p);
      // Erst als Ganzes schieben/skalieren/drehen, dann jede Ecke einzeln
      var moves = [];
      function add(f) { moves.push(f); moves.push(function (q, s) { return f(q, -s); }); }
      add(function (q, s) { return q.map(function (a) { return [a[0] + s, a[1]]; }); });
      add(function (q, s) { return q.map(function (a) { return [a[0], a[1] + s]; }); });
      function mid(q) { return [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4]; }
      add(function (q, s) { var m = mid(q), f = 1 + 2 * s / size; return q.map(function (a) { return [m[0] + (a[0] - m[0]) * f, m[1] + (a[1] - m[1]) * f]; }); });
      add(function (q, s) { var m = mid(q), t = 2 * s / size; return q.map(function (a) { return [a[0] - (a[1] - m[1]) * t, a[1] + (a[0] - m[0]) * t]; }); });
      [0, 1, 2, 3].forEach(function (i) { [0, 1].forEach(function (ax) {
        add(function (q, s) { return q.map(function (a, j) { a = a.slice(); if (j === i) a[ax] += s; return a; }); });
      }); });
      for (var it = 0; it < 400 && step > min; it++) {
        var hit = false;
        for (var k = 0; k < moves.length; k++) {
          var q = moves[k](p, step), v = val(q);
          if (v > best + 1e-6) { best = v; p = q; hit = true; }
        }
        if (!hit) step /= 1.6;
      }
      H = homography(ANCHORS, p);
    });
    return { pts: p, H: H, quality: best };
  }

  // ---------- Scheibe selbst finden ----------
  // Grün gibt es an der Scheibe nur an den Ringen und am Bull. Die äußersten grünen Felder liegen auf
  // einer Ellipse (Doppelring). Mit ihr und der Lage des Bulls steht die Abbildung bis auf die Drehung fest.
  function shrink(img, max) {
    var f = Math.max(1, Math.max(img.width, img.height) / max), w = Math.round(img.width / f), h = Math.round(img.height / f), o = new Uint8ClampedArray(w * h * 4), d = img.data, W = img.width;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var x0 = Math.floor(x * f), x1 = Math.min(W, Math.max(x0 + 1, Math.floor((x + 1) * f))), y0 = Math.floor(y * f), y1 = Math.min(img.height, Math.max(y0 + 1, Math.floor((y + 1) * f))), r = 0, g = 0, b = 0, n = 0;
      for (var Y = y0; Y < y1; Y++) for (var X = x0; X < x1; X++) { var i = (Y * W + X) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      i = (y * w + x) * 4; o[i] = r / n; o[i + 1] = g / n; o[i + 2] = b / n; o[i + 3] = 255;
    }
    return { width: w, height: h, data: o, f: f };
  }
  // Ellipse durch Punkte: Ausgleich von a x² + b xy + c y² + d x + e y = 1 -> Mitte und Achsen
  function ellipse(p) {
    var i, j, k, mx = 0, my = 0, n = p.length, s = 0;
    for (i = 0; i < n; i++) { mx += p[i][0]; my += p[i][1]; } mx /= n; my /= n;
    for (i = 0; i < n; i++) s += Math.abs(p[i][0] - mx) + Math.abs(p[i][1] - my); s = s / n || 1;
    var A = [], b = [0, 0, 0, 0, 0]; for (i = 0; i < 5; i++) A.push([0, 0, 0, 0, 0]);
    for (i = 0; i < n; i++) {
      var x = (p[i][0] - mx) / s, y = (p[i][1] - my) / s, v = [x * x, x * y, y * y, x, y];
      for (j = 0; j < 5; j++) { b[j] += v[j]; for (k = 0; k < 5; k++) A[j][k] += v[j] * v[k]; }
    }
    var q = solve(A, b); if (!q) return null;
    var det = 4 * q[0] * q[2] - q[1] * q[1]; if (det <= 1e-9) return null;
    var cx = (q[1] * q[4] - 2 * q[2] * q[3]) / det, cy = (q[1] * q[3] - 2 * q[0] * q[4]) / det;
    var g = 1 + q[0] * cx * cx + q[1] * cx * cy + q[2] * cy * cy; if (g <= 0) return null;
    var th = .5 * Math.atan2(q[1], q[0] - q[2]), c = Math.cos(th), t = Math.sin(th);
    var l1 = (q[0] * c * c + q[1] * c * t + q[2] * t * t) / g, l2 = (q[0] * t * t - q[1] * c * t + q[2] * c * c) / g;
    if (l1 <= 0 || l2 <= 0) return null;
    return { x: cx * s + mx, y: cy * s + my, a: s / Math.sqrt(l1), b: s / Math.sqrt(l2), t: th };
  }
  function mul(a, b) { var o = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; }
  // Abbildung, bei der der Doppelring auf der Ellipse liegt und das Bull bei (px, py) in deren Einheitskreis
  function fromEllipse(e, px, py, rot) {
    var c = Math.cos(e.t), s = Math.sin(e.t), r = Math.sqrt(px * px + py * py), k = Math.sqrt(1 - r * r), w = Math.atan2(py, px), cw = Math.cos(w), sw = Math.sin(w);
    var A = [e.a * c, -e.b * s, e.x, e.a * s, e.b * c, e.y, 0, 0, 1];
    var T = [1, 0, r, 0, k, 0, r, 0, 1], R1 = [cw, -sw, 0, sw, cw, 0, 0, 0, 1], R2 = [cw, sw, 0, -sw, cw, 0, 0, 0, 1];
    var M = mul(A, mul(R1, mul(T, R2))), i = invert(M), c0 = apply(M, 0, 0);
    // Drehung: Feld 20 zeigt im Bild nach oben, rot dreht davon weg
    var u = apply(i, c0[0], c0[1] - .2 * Math.min(e.a, e.b)), al = Math.atan2(u[0], -u[1]) + rot, ca = Math.cos(al) / 166, sa = Math.sin(al) / 166;
    var H = mul(M, [ca, -sa, 0, sa, ca, 0, 0, 0, 1]); return H.map(function (v) { return v / H[8]; });
  }
  function locate(img) {
    var im = shrink(img, 480), w = im.width, h = im.height, c = chroma(im, 1), soft = chroma(im, 2), seed = 1, best = null, i, k;
    function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    [.035, .06, .1].forEach(function (thr) {
      var pts = [], x, y;
      for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) if (c[y * w + x] < -thr) pts.push([x, y]);
      if (pts.length < 60) return;
      // Schwerpunkt des Grüns, zweimal ohne die Ausreißer nachgezogen
      var cx = median(pts.map(function (p) { return p[0]; })), cy = median(pts.map(function (p) { return p[1]; }));
      var ds = median(pts.map(function (p) { return Math.sqrt(Math.pow(p[0] - cx, 2) + Math.pow(p[1] - cy, 2)); }));
      var near = pts.filter(function (p) { return Math.sqrt(Math.pow(p[0] - cx, 2) + Math.pow(p[1] - cy, 2)) < 3.2 * ds; }), rim = [];
      // Je Richtung die äußersten grünen Punkte
      var bins = []; for (i = 0; i < 90; i++) bins.push([]);
      near.forEach(function (p) { bins[Math.floor((Math.atan2(p[1] - cy, p[0] - cx) + Math.PI) / (2 * Math.PI) * 89.99)].push([Math.sqrt(Math.pow(p[0] - cx, 2) + Math.pow(p[1] - cy, 2)), p]); });
      bins.forEach(function (b) { b.sort(function (a, z) { return z[0] - a[0]; }); if (b.length > 2) rim.push(b[1][1]); });
      if (rim.length < 14) return;
      var found = [];
      for (var it = 0; it < 500; it++) {
        var s = []; for (k = 0; k < 5; k++) s.push(rim[Math.floor(rnd() * rim.length)]);
        var e = ellipse(s); if (!e || Math.min(e.a, e.b) < 18 || Math.max(e.a, e.b) > Math.max(w, h) * .75 || Math.max(e.a, e.b) > 3.2 * Math.min(e.a, e.b)) continue;
        var ct = Math.cos(e.t), st = Math.sin(e.t), inl = [], n = 0;
        for (k = 0; k < rim.length; k++) {
          var X = rim[k][0] - e.x, Y = rim[k][1] - e.y, d = Math.sqrt(Math.pow((X * ct + Y * st) / e.a, 2) + Math.pow((-X * st + Y * ct) / e.b, 2));
          if (Math.abs(d - 1) < .035) { inl.push(rim[k]); n++; }
        }
        found.push([n, inl]);
      }
      found.sort(function (a, b) { return b[0] - a[0]; });
      var used = [];
      for (i = 0; i < found.length && used.length < 5; i++) {
        var f = found[i][0] >= 10 && ellipse(found[i][1]); if (!f) continue;
        // Außenrand -> Ringmitte
        f.a *= .985; f.b *= .985;
        if (used.some(function (u) { return Math.abs(u.x - f.x) + Math.abs(u.y - f.y) + Math.abs(u.a - f.a) + Math.abs(u.b - f.b) < .04 * f.a; })) continue;
        used.push(f);
        var top = [];
        for (var px = -.32; px <= .321; px += .04) for (var py = -.32; py <= .321; py += .04) if (px * px + py * py < .11) for (var ro = -18; ro < 18; ro += 3) {
          var H = fromEllipse(f, px, py, ro * Math.PI / 180), v = fit(soft, w, h, H) - Math.abs(ro) * .0012; top.push([v, H]);
        }
        top.sort(function (a, b) { return b[0] - a[0]; });
        for (k = 0; k < 3; k++) if (!best || top[k][0] > best.v - .05) {
          var r = refine(im, ANCHORS.map(function (q) { return apply(top[k][1], q[0], q[1]); }));
          if (!best || r.quality > best.v) best = { v: r.quality, pts: r.pts };
        }
      }
    });
    if (!best || best.v < .16) return null;
    return refine(img, best.pts.map(function (q) { return [(q[0] + .5) * im.f - .5, (q[1] + .5) * im.f - .5]; }));
  }

  // ---------- Wackeln ausgleichen ----------
  // Rund 70 markante Stellen der Scheibe werden in jedem Bild wiedergefunden. Daraus folgt, wie sich das
  // Handy gegenüber dem ersten Bild bewegt hat; alles Weitere rechnet dann im ersten Bild.
  function gray(d, w, h, x, y) {
    if (x < 0) x = 0; else if (x > w - 1.01) x = w - 1.01; if (y < 0) y = 0; else if (y > h - 1.01) y = h - 1.01;
    var a = x | 0, b = y | 0, i = (b * w + a) * 4, fx = x - a, fy = y - b, j = i + w * 4;
    return ((d[i] + d[i + 1] + d[i + 2]) * (1 - fx) + (d[i + 4] + d[i + 5] + d[i + 6]) * fx) * (1 - fy) + ((d[j] + d[j + 1] + d[j + 2]) * (1 - fx) + (d[j + 4] + d[j + 5] + d[j + 6]) * fx) * fy;
  }
  var HALF = 4, SIDE = 9, STEPS = [4, 2];
  function patch(d, w, h, H, x, y, st) {
    var o = new Float32Array(SIDE * SIDE), i, j, s = 0, k = 0, e = st / 4, q, m;
    for (j = -HALF; j <= HALF; j++) for (i = -HALF; i <= HALF; i++) {
      q = x + i * st; m = y + j * st; var z = H[6] * q + H[7] * m + H[8], u = (H[0] * q + H[1] * m + H[2]) / z, v = (H[3] * q + H[4] * m + H[5]) / z;
      s += o[k++] = gray(d, w, h, u - e, v - e) + gray(d, w, h, u + e, v - e) + gray(d, w, h, u - e, v + e) + gray(d, w, h, u + e, v + e);
    }
    s /= k; q = 0; for (i = 0; i < k; i++) { o[i] -= s; q += o[i] * o[i]; }
    q = Math.sqrt(q) || 1; for (i = 0; i < k; i++) o[i] /= q; // Helligkeit und Kontrast spielen keine Rolle
    o.size = q; return o;
  }
  function anchor(d, w, h, x, y, st) {
    var I = [1, 0, 0, 0, 1, 0, 0, 0, 1], t = patch(d, w, h, I, x, y, st), r = patch(d, w, h, I, x + 1, y, st), l = patch(d, w, h, I, x - 1, y, st), b = patch(d, w, h, I, x, y + 1, st), a = patch(d, w, h, I, x, y - 1, st);
    var gx = new Float32Array(t.length), gy = new Float32Array(t.length), A = 0, B = 0, C = 0, i;
    for (i = 0; i < t.length; i++) { gx[i] = (r[i] - l[i]) / 2; gy[i] = (b[i] - a[i]) / 2; A += gx[i] * gx[i]; B += gx[i] * gy[i]; C += gy[i] * gy[i]; }
    var det = A * C - B * B, tr = (A + C) / 2;
    return { t: t, gx: gx, gy: gy, A: A, B: B, C: C, det: det, v: t.size > 300 ? (tr - Math.sqrt(Math.max(0, tr * tr - det))) * Math.min(t.size, 3000) : 0 };
  }
  // Abbildung aus vielen Punktpaaren, Ausreißer (Hand, Darts) verlieren ihr Gewicht
  function manyFit(P, Q, wt, cx, cy, s) {
    var w = wt.slice(), H = null, it, i, a, b;
    for (it = 0; it < 6; it++) {
      var A = [], B = [0, 0, 0, 0, 0, 0, 0, 0]; for (a = 0; a < 8; a++) A.push([0, 0, 0, 0, 0, 0, 0, 0]);
      for (i = 0; i < P.length; i++) if (w[i] > 0) {
        var x = (P[i][0] - cx) / s, y = (P[i][1] - cy) / s, u = (Q[i][0] - cx) / s, v = (Q[i][1] - cy) / s, r1 = [x, y, 1, 0, 0, 0, -u * x, -u * y], r2 = [0, 0, 0, x, y, 1, -v * x, -v * y];
        for (a = 0; a < 8; a++) { for (b = 0; b < 8; b++) A[a][b] += w[i] * (r1[a] * r1[b] + r2[a] * r2[b]); B[a] += w[i] * (r1[a] * u + r2[a] * v); }
      }
      var k = solve(A, B); if (!k) return null; k.push(1);
      H = mul(mul([s, 0, cx, 0, s, cy, 0, 0, 1], k), [1 / s, 0, -cx / s, 0, 1 / s, -cy / s, 0, 0, 1]);
      var e = P.map(function (p, j) { var q = apply(H, p[0], p[1]); return Math.sqrt(Math.pow(q[0] - Q[j][0], 2) + Math.pow(q[1] - Q[j][1], 2)); });
      var c = Math.max(.8, 4 * median(e.filter(function (z, j) { return wt[j] > 0; })));
      for (i = 0; i < w.length; i++) { var z = e[i] / c; w[i] = z < 1 ? wt[i] * Math.pow(1 - z * z, 2) : 0; }
    }
    return { H: H, w: w };
  }
  function tracker(img, G) {
    var w = img.width, h = img.height, d = img.data, b = G.box, cell = Math.max(b.w, b.h) / 10, best = {}, x, y, k, pts = [], cx = b.x + b.w / 2, cy = b.y + b.h / 2, s = Math.max(b.w, b.h) / 2;
    for (y = 20; y < h - 20; y += 6) for (x = 20; x < w - 20; x += 6) {
      var m = apply(G.inv, x, y); if (m[0] * m[0] + m[1] * m[1] > 215 * 215) continue;
      var a = anchor(d, w, h, x, y, STEPS[1]); k = Math.floor(x / cell) + "," + Math.floor(y / cell);
      if (a.v > 0 && (!best[k] || a.v > best[k].v)) best[k] = { v: a.v, p: [x, y], a: [null, a] };
    }
    for (k in best) { best[k].a[0] = anchor(d, w, h, best[k].p[0], best[k].p[1], STEPS[0]); if (best[k].a[0].det > 0 && best[k].a[1].det > 0) pts.push(best[k]); }
    var last = [1, 0, 0, 0, 1, 0, 0, 0, 1], thumb = coarse(img, last);
    // Grobe Helligkeitskarte der Scheibe für größere Sprünge
    function coarse(im, H) {
      var o = [], q, i, j; for (j = 0; j < 40; j++) for (i = 0; i < 40; i++) { q = apply(H, b.x + (i + .5) * b.w / 40, b.y + (j + .5) * b.h / 40); o.push(gray(im.data, w, h, q[0] - 3, q[1] - 3) + gray(im.data, w, h, q[0] + 3, q[1] - 3) + gray(im.data, w, h, q[0] - 3, q[1] + 3) + gray(im.data, w, h, q[0] + 3, q[1] + 3)); }
      return o;
    }
    function like(o) { var n = o.length, i, a = 0, c = 0, p = 0, q = 0, r = 0; for (i = 0; i < n; i++) { a += o[i]; c += thumb[i]; } a /= n; c /= n; for (i = 0; i < n; i++) { p += (o[i] - a) * (thumb[i] - c); q += Math.pow(o[i] - a, 2); r += Math.pow(thumb[i] - c, 2); } return p / Math.sqrt(q * r + 1); }
    function shifted(H, dx, dy) { return mul([1, 0, dx, 0, 1, dy, 0, 0, 1], H); }
    function jump(im, H) {
      var top = [-1, H], i, j, st = b.w / 40;
      [2 * st, st / 2].forEach(function (g, lv) { var base = top[1], n = lv ? 2 : 4; for (j = -n; j <= n; j++) for (i = -n; i <= n; i++) { var K = shifted(base, i * g, j * g), v = like(coarse(im, K)); if (v > top[0]) top = [v, K]; } });
      return top[1];
    }
    function lk(im, H) {
      var share = 0, r;
      for (var l = 0; l < 2; l++) {
        var P = [], Q = [], W = [], lim = STEPS[l] * 3;
        pts.forEach(function (o) {
          var a = o.a[l], dx = 0, dy = 0, it, i, c = 0;
          for (it = 0; it < 6; it++) {
            var t = patch(im.data, w, h, H, o.p[0] + dx, o.p[1] + dy, STEPS[l]), e = 0, f = 0; c = 0;
            for (i = 0; i < t.length; i++) { var g = t[i] - a.t[i]; e += g * a.gx[i]; f += g * a.gy[i]; c += t[i] * a.t[i]; }
            var ux = (a.C * e - a.B * f) / a.det, uy = (a.A * f - a.B * e) / a.det; dx -= ux; dy -= uy;
            if (Math.abs(dx) + Math.abs(dy) > lim * 2) { c = 0; break; }
            if (Math.abs(ux) + Math.abs(uy) < .02) break;
          }
          P.push(o.p); Q.push(apply(H, o.p[0] + dx, o.p[1] + dy)); W.push(c > .7 ? c : 0);
        });
        if (W.filter(function (v) { return v > 0; }).length < 10) return null;
        r = manyFit(P, Q, W, cx, cy, s); if (!r) return null; H = r.H;
        share = r.w.filter(function (v) { return v > 0; }).length / pts.length;
      }
      return { H: H, share: share };
    }
    return {
      n: pts.length,
      // H: Punkt im ersten Bild -> Punkt in diesem Bild; null = Scheibe gerade nicht verfolgbar
      follow: function (im) {
        if (pts.length < 14) return null;
        var r = lk(im, last); if (!r || r.share < .45) r = lk(im, jump(im, last));
        if (!r || r.share < .45) return null;
        last = r.H;
        // Auf dem Stativ: kleinste Schwankungen nicht nachrechnen, das hält das Bild scharf
        var far = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].reduce(function (m, p) { var q = apply(r.H, p[0], p[1]); return Math.max(m, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); }, 0);
        r.still = far < .3; return r;
      },
      reset: function (H) { last = H; }
    };
  }
  // Ausschnitt b so holen, als hätte sich das Handy nicht bewegt
  // fill: Bild, aus dem Stellen kommen, die gerade außerhalb der Aufnahme liegen
  function warp(img, H, b, fill) {
    var w = img.width, h = img.height, d = img.data, o = new Uint8ClampedArray(b.w * b.h * 4), x, y, k = 0;
    for (y = b.y; y < b.y + b.h; y++) for (x = b.x; x < b.x + b.w; x++, k += 4) {
      var z = 1 / (H[6] * x + H[7] * y + H[8]), u = (H[0] * x + H[1] * y + H[2]) * z, v = (H[3] * x + H[4] * y + H[5]) * z;
      if (fill && (u < 1 || v < 1 || u > w - 2 || v > h - 2)) { o[k] = fill[k]; o[k + 1] = fill[k + 1]; o[k + 2] = fill[k + 2]; o[k + 3] = 255; continue; }
      if (u < 0) u = 0; else if (u > w - 1.01) u = w - 1.01; if (v < 0) v = 0; else if (v > h - 1.01) v = h - 1.01;
      var a = u | 0, c = v | 0, i = (c * w + a) * 4, j = i + w * 4, fx = u - a, fy = v - c, A = (1 - fx) * (1 - fy), B = fx * (1 - fy), C = (1 - fx) * fy, D = fx * fy;
      o[k] = d[i] * A + d[i + 4] * B + d[j] * C + d[j + 4] * D; o[k + 1] = d[i + 1] * A + d[i + 5] * B + d[j + 1] * C + d[j + 5] * D; o[k + 2] = d[i + 2] * A + d[i + 6] * B + d[j + 2] * C + d[j + 6] * D; o[k + 3] = 255;
    }
    return o;
  }
  // Verkleinern durch echtes Mitteln: Bildrauschen verschwindet, Bewegung bleibt
  function tiles(d, w, h, f) {
    var W = Math.floor(w / f), H = Math.floor(h / f), o = new Float32Array(W * H * 3), x, y, i, c, n = f * f;
    for (y = 0; y < H * f; y++) for (x = 0; x < W * f; x++) { i = (y * w + x) * 4; c = ((y / f | 0) * W + (x / f | 0)) * 3; o[c] += d[i]; o[c + 1] += d[i + 1]; o[c + 2] += d[i + 2]; }
    for (i = 0; i < o.length; i++) o[i] /= n;
    return o;
  }

  // ---------- Kameralage ----------
  // Aus der Abbildung folgt, wohin ein senkrecht steckender Dart im Bild zeigt. Damit ist klar,
  // welches Ende des Flecks die Spitze ist.
  function pose(H, w, h) {
    var cx = w / 2, cy = h / 2, L = Math.max(w, h);
    var a = [H[0] - cx * H[6], H[3] - cy * H[6], H[6]], b = [H[1] - cx * H[7], H[4] - cy * H[7], H[7]];
    // Brennweite aus der Bedingung, dass die Brettachsen senkrecht und gleich lang sind
    var p1 = a[2] * b[2], q1 = -(a[0] * b[0] + a[1] * b[1]);
    var p2 = a[2] * a[2] - b[2] * b[2], q2 = -(a[0] * a[0] + a[1] * a[1] - b[0] * b[0] - b[1] * b[1]);
    var den = p1 * p1 + p2 * p2, g = den ? (p1 * q1 + p2 * q2) / den : 0; // g = f²
    var f = g > 0 ? Math.sqrt(g) : 0;
    if (!(f > .55 * L && f < 1.2 * L)) f = .77 * L;
    a = [a[0] / f, a[1] / f, a[2]]; b = [b[0] / f, b[1] / f, b[2]];
    var na = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), nb = Math.sqrt(b[0] * b[0] + b[1] * b[1] + b[2] * b[2]), n = (na + nb) / 2;
    var c = [(a[1] * b[2] - a[2] * b[1]) / n, (a[2] * b[0] - a[0] * b[2]) / n, (a[0] * b[1] - a[1] * b[0]) / n];
    if (c[2] > 0) c = [-c[0], -c[1], -c[2]];
    var z = [f * c[0] + cx * c[2], f * c[1] + cy * c[2], c[2]];
    // Blickwinkel zur Brettachse in Grad: 0 = genau von vorn
    var t = [(H[2] - cx) / f, (H[5] - cy) / f, 1], nt = Math.sqrt(t[0] * t[0] + t[1] * t[1] + 1);
    var tilt = Math.acos(Math.min(1, Math.abs(c[0] * t[0] + c[1] * t[1] + c[2]) / (n * nt))) * 180 / Math.PI;
    return { f: f, z: z, tilt: tilt };
  }
  // Bildpunkt zu einer Stelle z mm vor dem Brett
  function lift(H, P, x, y, z) {
    var w = H[6] * x + H[7] * y + H[8] + z * P.z[2];
    return [(H[0] * x + H[1] * y + H[2] + z * P.z[0]) / w, (H[3] * x + H[4] * y + H[5] + z * P.z[1]) / w];
  }

  // Alles, was sich während eines Spiels nicht ändert: Ausschnitt, Maßstab, Lage
  function setup(H, w, h) {
    var P = pose(H, w, h), x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (var k = 0; k < 24; k++) [[205, 0], [185, 150]].forEach(function (q) {
      var a = k * Math.PI / 12, p = lift(H, P, q[0] * Math.sin(a), q[0] * Math.cos(a), q[1]);
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    });
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(w, Math.ceil(x1)); y1 = Math.min(h, Math.ceil(y1));
    var l = apply(H, -170, 0), r = apply(H, 170, 0), t = apply(H, 0, -170), b = apply(H, 0, 170);
    var px = (Math.sqrt(Math.pow(r[0] - l[0], 2) + Math.pow(r[1] - l[1], 2)) + Math.sqrt(Math.pow(t[0] - b[0], 2) + Math.pow(t[1] - b[1], 2))) / 680;
    return { H: H, inv: invert(H), P: P, tilt: P.tilt, px: px, zoom: 1.2, box: { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) } };
  }

  // ---------- Darts finden ----------
  function median(a) { a.sort(function (x, y) { return x - y; }); return a.length ? a[a.length >> 1] : 0; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var W_SH = .5, W_LEN = 2, W_GAP = .03;
  // Was hat sich zwischen zwei Ausschnitten (RGBA) geändert? Gleicht vorher Helligkeit und kleines
  // Wackeln an. Ergebnis je Pixel: ev = Hinweis auf einen Dart (+1 klar verändert ... -1 klar unverändert).
  // Dunkler Dart auf schwarzem Feld ist kaum zu sehen, dort zählt "unverändert" deshalb fast nichts.
  function difference(ref, cur, w, h) {
    var n = w * h, i, c, x, y, g = [1, 1, 1], st = Math.max(1, Math.floor(n / 6000));
    for (c = 0; c < 3; c++) {
      var q = []; for (i = 0; i < n; i += st) if (ref[i * 4 + c] > 25 && ref[i * 4 + c] < 245) q.push(cur[i * 4 + c] / ref[i * 4 + c]);
      if (q.length > 50) g[c] = clamp(median(q), .6, 1.6);
    }
    // Restversatz in Bruchteilen eines Pixels schätzen (Grünkanal), Darts selbst als Ausreißer weglassen
    var sx = 0, sy = 0;
    for (var it = 0; it < 2; it++) {
      var a = 0, b = 0, d = 0, e = 0, f = 0;
      for (y = 3; y < h - 3; y += 2) for (x = 3 + (y >> 1 & 1); x < w - 3; x += 2) {
        i = (y * w + x) * 4 + 1;
        var gx = (ref[i + 4] - ref[i - 4]) / 2, gy = (ref[i + 4 * w] - ref[i - 4 * w]) / 2, m = gx * gx + gy * gy;
        if (m < 60) continue;
        var r = cur[i] / g[1] - ref[i] + sx * gx + sy * gy; if (r > 28 || r < -28) continue;
        a += gx * gx; b += gx * gy; d += gy * gy; e += gx * r; f += gy * r;
      }
      var det = a * d - b * b; if (det < 1) break;
      sx = clamp(sx - (d * e - b * f) / det, -1.5, 1.5); sy = clamp(sy - (a * f - b * e) / det, -1.5, 1.5);
    }
    // cur(x) ~ ref(x - s): Differenz je Kanal, dann 3x3 mitteln
    var dif = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], edge = new Float32Array(n);
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
      i = y * w + x; var j = i * 4, big = 0;
      for (c = 0; c < 3; c++) {
        var hx = (ref[j + 4 + c] - ref[j - 4 + c]) / 2, hy = (ref[j + 4 * w + c] - ref[j - 4 * w + c]) / 2;
        dif[c][i] = cur[j + c] / g[c] - ref[j + c] + sx * hx + sy * hy;
        hx = Math.abs(hx) + Math.abs(hy); if (hx > big) big = hx;
      }
      edge[i] = big;
    }
    for (c = 0; c < 3; c++) dif[c] = blur(dif[c], w, h, 1);
    edge = blur(edge, w, h, 1);
    var ab = new Float32Array(n), s = [];
    for (i = 0; i < n; i++) ab[i] = Math.max(Math.abs(dif[0][i]), Math.abs(dif[1][i]), Math.abs(dif[2][i]));
    for (i = 0; i < n; i += st) if (edge[i] < 12) s.push(ab[i]);
    var sig = Math.max(1.6, median(s) * 1.1), ev = new Float32Array(n), ax = new Float32Array(n), shade = new Uint8Array(n), strong = 0;
    for (y = 2; y < h - 2; y++) for (x = 2; x < w - 2; x++) {
      i = y * w + x; j = i * 4;
      var z = ab[i] / Math.sqrt(sig * sig + .03 * edge[i] * edge[i]);
      var l = (ref[j] + ref[j + 1] + ref[j + 2]) / 3;
      if (z < 2.5) { ax[i] = ev[i] = (z / 2.5 - 1) * clamp((l - 25) / 90, .06, 1); continue; }
      ax[i] = ev[i] = Math.min(1, (z - 2.5) / 5);
      // Schatten: alle Farben gleichmäßig dunkler
      var r1 = (ref[j] + dif[0][i] + 5) / (ref[j] + 5), r2 = (ref[j + 1] + dif[1][i] + 5) / (ref[j + 1] + 5), r3 = (ref[j + 2] + dif[2][i] + 5) / (ref[j + 2] + 5);
      var hi = Math.max(r1, r2, r3), lo = Math.min(r1, r2, r3);
      if (hi < 1 && lo > .3 && hi - lo < .17) { shade[i] = 1; ax[i] *= W_SH; ev[i] *= .12; } // auf der Dartachse kann es auch ein dunkler Schaft sein
      else if (ab[i] > 14 && z > 5) strong++;
    }
    return { ev: ev, ax: ax, shade: shade, strong: strong, sig: sig, shift: [sx, sy], w: w, h: h };
  }

  // Dartmodell: Spitze (x, y) auf dem Brett, Neigung (a, b) = seitlicher Versatz je mm Abstand,
  // L = Abstand Spitze - Flightmitte. Bewertet, wie gut das zu den geänderten Pixeln passt.
  var TILT = .15, LEN = 130, W_SIDE = 1, W_PAST = 2;
  function judge(D, G, x, y, a, b, L) {
    var ox = G.box.x, oy = G.box.y, w = D.w, h = D.h, ev = D.ev, i, k, p, q, s = 0;
    var t = lift(G.H, G.P, x, y, 0), u = lift(G.H, G.P, x + a * 100, y + b * 100, 100);
    var dx = u[0] - t[0], dy = u[1] - t[1], len = Math.sqrt(dx * dx + dy * dy) || 1; dx /= len; dy /= len;
    function val(X, Y, m) { X = Math.round(X - ox); Y = Math.round(Y - oy); return X < 2 || Y < 2 || X >= w - 2 || Y >= h - 2 ? 0 : (m || ev)[Y * w + X]; }
    // Schaft in 3-mm-Schritten; quer drei Proben, die beste zählt
    var o = Math.max(1, 1.1 * G.px), shaft = 0, side = 0, o2 = 6.5 * G.px * G.zoom;
    for (i = 1; i <= 35; i++) {
      p = lift(G.H, G.P, x + a * i * 3, y + b * i * 3, i * 3);
      q = val(p[0], p[1], D.ax); var q1 = val(p[0] - dy * o, p[1] + dx * o, D.ax), q2 = val(p[0] + dy * o, p[1] - dx * o, D.ax);
      shaft += i <= 9 ? Math.max(q, (q1 + q) / 2, (q2 + q) / 2) : (q + q1 + q2) / 3;
      // Der Schaft ist schmal: direkt daneben darf sich nichts geändert haben
      if (i <= 29) side += Math.max(0, val(p[0] - dy * o2, p[1] + dx * o2)) + Math.max(0, val(p[0] + dy * o2, p[1] - dx * o2));
    }
    // Flight als Scheibe um die Flightmitte
    p = lift(G.H, G.P, x + a * L, y + b * L, L);
    var R0 = 17 * G.px * G.zoom, fl = 0;
    for (i = 0; i < 24; i++) { k = i * 2.39996; q = R0 * Math.sqrt((i + .5) / 24); fl += Math.max(-.25, val(p[0] + q * Math.cos(k), p[1] + q * Math.sin(k))); }
    // Vor der Spitze darf nichts Unerklärtes mehr liegen
    var past = 0;
    for (i = 1; i <= 12; i++) past += Math.max(0, val(t[0] - dx * (i * 2 + 1) * G.px, t[1] - dy * (i * 2 + 1) * G.px));
    s = shaft + fl * .7 - past * W_PAST - side * W_SIDE;
    return s - 3 * ((a * a + b * b) / (2 * TILT * TILT)) - 2 * Math.pow((L - LEN) / 11, 2);
  }
  // Bild -> Ebene z mm vor dem Brett
  function plane(G, z) { var H = G.H, P = G.P.z; return invert([H[0], H[1], H[2] + z * P[0], H[3], H[4], H[5] + z * P[1], H[6], H[7], H[8] + z * P[2]]); }

  function findDart(D, G) {
    // Mögliche Flightmitten: Stellen, um die herum sich viel verändert hat
    var w = D.w, h = D.h, r = Math.max(3, Math.round(11 * G.px * G.zoom)), pos = new Float32Array(D.ev.length), i, k;
    for (i = 0; i < pos.length; i++) pos[i] = D.ev[i] > 0 ? D.ev[i] : 0;
    var m = blur(pos, w, h, r), step = Math.max(2, r >> 1), peaks = [];
    for (var y = 1; y < h; y += step) for (var x = 1; x < w; x += step) if (m[y * w + x] > .045) peaks.push([m[y * w + x], x, y]);
    peaks.sort(function (a, b) { return b[0] - a[0]; });
    var seeds = [];
    for (i = 0; i < peaks.length && seeds.length < 7; i++) {
      var ok = true; for (k = 0; k < seeds.length; k++) if (Math.abs(seeds[k][1] - peaks[i][1]) + Math.abs(seeds[k][2] - peaks[i][2]) < 1.5 * r) ok = false;
      if (ok) seeds.push(peaks[i]);
    }
    if (!seeds.length) return null;
    var cand = [], inv = { };
    // Der hellste Fleck kann Flight, Schaft oder Barrel sein: jede Höhe über dem Brett ausprobieren
    [50, 90, 118, 130, 142].forEach(function (z) { inv[z] = plane(G, z); });
    seeds.forEach(function (sd) {
      for (var z in inv) {
        z = +z; var c = apply(inv[z], sd[1] + G.box.x, sd[2] + G.box.y), L = z < 100 ? LEN : z;
        for (var a = -.42; a <= .421; a += .06) for (var b = -.42; b <= .421; b += .06) {
          if (a * a + b * b > .19) continue;
          cand.push([judge(D, G, c[0] - a * z, c[1] - b * z, a, b, L), c[0] - a * z, c[1] - b * z, a, b, L]);
        }
      }
    });
    cand.sort(function (a, b) { return b[0] - a[0]; });
    var top = [];
    for (i = 0; i < cand.length && top.length < 8; i++) {
      var far = top.every(function (t) { return Math.abs(t[1] - cand[i][1]) + Math.abs(t[2] - cand[i][2]) > 9; });
      if (far) top.push(cand[i]);
    }
    // Feinsuche: Spitze bei festem Flight verschieben, alles verschieben, Länge ändern
    top = top.map(function (c) {
      var s = 6;
      for (var it = 0; it < 60 && s > .25; it++) {
        var best = c;
        [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].forEach(function (d) {
          var X = c[1] + d[0] * s, Y = c[2] + d[1] * s;
          [[c[3] - d[0] * s / c[5], c[4] - d[1] * s / c[5]], [c[3], c[4]]].forEach(function (t) {
            var v = judge(D, G, X, Y, t[0], t[1], c[5]); if (v > best[0]) best = [v, X, Y, t[0], t[1], c[5]];
          });
        });
        [-1, 1].forEach(function (d) { var v = judge(D, G, c[1], c[2], c[3], c[4], c[5] + d * s); if (v > best[0]) best = [v, c[1], c[2], c[3], c[4], c[5] + d * s]; });
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var A = c[3] + d[0] * s / 100, B = c[4] + d[1] * s / 100, v = judge(D, G, c[1], c[2], A, B, c[5]); if (v > best[0]) best = [v, c[1], c[2], A, B, c[5]]; });
        if (best === c) s /= 1.7; else c = best;
      }
      return c;
    }).sort(function (a, b) { return b[0] - a[0]; });
    var win = top[0], second = null;
    for (i = 1; i < top.length && !second; i++) if (Math.abs(top[i][1] - win[1]) + Math.abs(top[i][2] - win[2]) > 8) second = top[i];
    return { x: win[1], y: win[2], a: win[3], b: win[4], L: win[5], v: win[0], lead: second ? win[0] - second[0] : 99,
      alt: top.filter(function (t) { return t !== win && t[0] > MINV && t[0] > win[0] * .4; }).slice(0, 5).map(function (t) { return { x: t[1], y: t[2], a: t[3], b: t[4], L: t[5], v: t[0], lead: 0 }; }) };
  }
  // Das Modell liegt grob richtig. Jetzt die Achse im Bild genau anlegen und darauf so weit nach
  // vorn laufen, wie es sich lohnt: veränderte Pixel zählen dafür, unveränderte dagegen.
  function sharpen(D, G, f) {
    var ox = G.box.x, oy = G.box.y, w = D.w, h = D.h, ev = D.ev, px = G.px;
    var t = lift(G.H, G.P, f.x, f.y, 0), u = lift(G.H, G.P, f.x + f.a * 85, f.y + f.b * 85, 85), dx = t[0] - u[0], dy = t[1] - u[1], len = Math.sqrt(dx * dx + dy * dy);
    if (len < 10 * px) return f; // Dart zeigt fast genau in die Kamera
    var base = Math.atan2(dy, dx), r1 = Math.max(1, 1.2 * px), r2 = 5 * px, max = len + 60 * px, best = null;
    function val(X, Y, m) { X = Math.round(X); Y = Math.round(Y); return X < 2 || Y < 2 || X >= w - 2 || Y >= h - 2 ? -1 : (m || ev)[Y * w + X]; }
    function tryLine(da, off) {
      var c = Math.cos(base + da), s = Math.sin(base + da), x0 = u[0] - ox - s * off, y0 = u[1] - oy + c * off, sum = 0, top = 0, end = 0;
      for (var k = 0; k <= max; k++) {
        var X = x0 + c * k, Y = y0 + s * k, m = val(X, Y, D.ax), a = val(X - s * r1, Y + c * r1, D.ax), b = val(X + s * r1, Y - c * r1, D.ax);
        // vorn (dünne Stahlspitze) zählt vor allem die Mitte
        var g = Math.max(-.6, .5 * m + .25 * (a + b)) - W_GAP;
        g -= .35 * (Math.max(0, val(X - s * r2, Y + c * r2)) + Math.max(0, val(X + s * r2, Y - c * r2)));
        // Schatten darf Lücken im Schaft füllen, aber nie das Ende sein: er läuft oft in Dartrichtung weiter
        sum += g; if (sum > top && Math.max(val(X, Y), (val(X - s * r1, Y + c * r1) + val(X + s * r1, Y - c * r1)) / 2) > .25) { top = sum; end = k; }
      }
      // Länge: Darts sind recht einheitlich, sehr kurz oder lang ist unwahrscheinlich
      var v = top - px * (W_LEN * Math.pow((end / len - 1) / .35, 2) + 5 * Math.pow(da / .15, 2));
      if (!best || v > best.v) best = { v: v, da: da, off: off, x: x0 + c * end, y: y0 + s * end, end: end };
    }
    var a, o;
    for (a = -.3; a <= .301; a += .03) for (o = -6; o <= 6; o += 1) tryLine(a, o * px);
    [[.01, .4], [.004, .2]].forEach(function (st) { var b = best; for (a = -3; a <= 3; a++) for (o = -3; o <= 3; o++) tryLine(b.da + a * st[0], b.off + o * st[1] * px); });
    if (best.end < 5 * px) return f;
    // Der weichgezeichnete Fleck ragt etwa einen Pixel über die Spitze hinaus
    var p = apply(G.inv, best.x + ox - Math.cos(base + best.da), best.y + oy - Math.sin(base + best.da));
    f.x = p[0]; f.y = p[1]; f.dir = [-Math.cos(base + best.da), -Math.sin(base + best.da)]; return f;
  }
  // Erklärte Pixel eines Darts streichen, damit ein zweiter Dart im selben Bild gefunden werden kann
  function erase(D, G, f) {
    for (var z = -4; z <= f.L + 24; z += 3) {
      var p = lift(G.H, G.P, f.x + f.a * z, f.y + f.b * z, Math.max(z, 0)), r = (z > f.L - 28 ? 30 : 7) * G.px * G.zoom, X = p[0] - G.box.x, Y = p[1] - G.box.y;
      for (var y = Math.max(0, Math.floor(Y - r)); y <= Math.min(D.h - 1, Y + r); y++) for (var x = Math.max(0, Math.floor(X - r)); x <= Math.min(D.w - 1, X + r); x++) if ((x - X) * (x - X) + (y - Y) * (y - Y) <= r * r) D.ev[y * D.w + x] = D.ax[y * D.w + x] = 0;
    }
  }
  // Ein zweiter Dart im selben Bild ist selten; Reste des ersten (Flight, Schatten) erreichen bis etwa 33
  var SECOND = 36;
  var MINV = 9; // so viel Übereinstimmung braucht es, damit etwas als Dart zählt
  // Spitze und Richtung, in der der Dart im Bild liegt, beides in der Brettebene
  function along(G, f) {
    var t = lift(G.H, G.P, f.x, f.y, 0), u = lift(G.H, G.P, f.x + f.a * 85, f.y + f.b * 85, 85), dx = u[0] - t[0], dy = u[1] - t[1];
    if (f.dir) { dx = f.dir[0]; dy = f.dir[1]; }
    var l = Math.sqrt(dx * dx + dy * dy) || 1, p = apply(G.inv, t[0] + dx / l, t[1] + dy / l); dx = p[0] - f.x; dy = p[1] - f.y; l = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: f.x, y: f.y, v: f.v, ux: dx / l, uy: dy / l };
  }
  // ref/cur: Ausschnitt G.box vor und nach dem Wurf; max = höchstens so viele neue Darts
  function detect(ref, cur, G, max) {
    var D = difference(ref, cur, G.box.w, G.box.h), out = [];
    while (out.length < (max || 1)) {
      var f = findDart(D, G); if (!f || f.v < (out.length ? SECOND : MINV)) { if (!out.length) D.best = f; break; }
      var alt = f.alt.map(function (q) { return sharpen(D, G, q); }).map(function (q) { return along(G, q); });
      f = sharpen(D, G, f); var dir = along(G, f);
      var sc = score(f.x, f.y), p = apply(G.H, f.x, f.y);
      out.push({ m: sc.m, n: sc.n, edge: sc.edge, x: f.x, y: f.y, px: p[0], py: p[1], a: f.a, b: f.b, L: f.L, v: f.v, lead: f.lead, alt: alt, ux: dir.ux, uy: dir.uy, sure: G.tilt > 15 && f.v > 16 && f.lead > 1.5 && sc.edge > 2 });
      if (out.length < (max || 1)) erase(D, G, f);
    }
    return { darts: out, changed: D.strong / (G.px * G.px), best: D.best };
  }

  // ---------- Zwei Kameras ----------
  // Jede Kamera nennt ihre besten Vermutungen (Brett-mm). Von der Seite ist oft unklar, welches Ende die Spitze
  // ist, aber nur an der echten Stelle treffen sich beide Blickwinkel.
  // Quer zum Dart misst eine Kamera auf etwa 1 mm genau, längs (wo hört die Spitze auf?) viel gröber.
  // Deshalb zählt vor allem, wo sich die beiden Dartlinien kreuzen.
  function cost(o, x, y) {
    var ex = x - o.x, ey = y - o.y, l = ex * o.ux + ey * o.uy, q = -ex * o.uy + ey * o.ux;
    return Math.min(14, q * q / 2.6) + 2 * Math.log(1 + l * l / 9);
  }
  function fuse(a, b) {
    var A = [a].concat(a.alt || []), B = [b].concat(b.alt || []), best = null;
    A.forEach(function (p) { B.forEach(function (q) {
      var c = [[p.x, p.y], [q.x, q.y], [(p.x + q.x) / 2, (p.y + q.y) / 2]], det = p.ux * q.uy - p.uy * q.ux, m = null;
      if (Math.abs(det) > .3) { var t = ((q.x - p.x) * q.uy - (q.y - p.y) * q.ux) / det; if (Math.abs(t) < 80) c.push([p.x + p.ux * t, p.y + p.uy * t]); }
      function test(x, y) { var k = cost(p, x, y) + cost(q, x, y); if (!m || k < m.k) { m = { k: k, x: x, y: y }; return true; } return false; }
      c.forEach(function (z) { test(z[0], z[1]); });
      for (var h = 2; h > .1;) { var X = m.x, Y = m.y; if (!(test(X + h, Y) | test(X - h, Y) | test(X, Y + h) | test(X, Y - h))) h /= 2; }
      var s = p.v / a.v + q.v / b.v - .06 * m.k;
      if (!best || s > best.s) best = { s: s, k: m.k, x: m.x, y: m.y };
    }); });
    if (best.k > 14) { var w = a.v * Math.min(3, 1 + a.lead) >= b.v * Math.min(3, 1 + b.lead) ? a : b; return result(w.x, w.y, false, best.k); }
    return result(best.x, best.y, best.k < 5, best.k);
  }
  function result(x, y, agree, k) { var s = score(x, y); return { x: x, y: y, m: s.m, n: s.n, edge: s.edge, sure: agree && s.edge > 1.2, agree: agree, k: k }; }

  return { ORDER: ORDER, R: R, ANCHORS: ANCHORS, homography: homography, apply: apply, invert: invert, score: score,
           refine: refine, locate: locate, mul: mul, tracker: tracker, warp: warp, tiles: tiles, chroma: chroma, fit: fit, blur: blur,
           pose: pose, lift: lift, setup: setup, difference: difference, judge: judge, detect: detect, fuse: fuse };
})();
if (typeof module !== "undefined") module.exports = DartVision;
