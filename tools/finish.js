// Rechnet die leichtesten Finish-Wege aus und schreibt src/finish.js:  node tools/finish.js
// Modell: Jeder Dart landet mit normalverteilter Streuung um den Zielpunkt (wie bei Tibshirani, Price und Taylor,
// „A Statistician Plays Darts“). Gesucht ist für jeden Rest das Ziel, mit dem man im Schnitt nach den wenigsten
// Aufnahmen fertig ist. Dabei zählt mit, was nach einem Fehlwurf übrig bleibt, und dass Überwerfen zurücksetzt.
var fs = require("fs"), path = require("path"), SIGMA = +process.argv[2] || 25; // mm; etwa ein Hobbyspieler
var V = require("../src/vision.js"), MAX = 180, CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
var T = []; // Ziele: Single 1-20, Double 1-20, Triple 1-20, 25, Bull
[1, 2, 3].forEach(function (m) { for (var n = 1; n <= 20; n++) T.push({ m: m, n: n, v: m * n }); });
T.push({ m: 1, n: 25, v: 25 }, { m: 2, n: 25, v: 50 });
T.forEach(function (t, i) {
  var a = V.ORDER.indexOf(t.n) * Math.PI / 10, r = t.n === 25 ? 0 : [0, 134, 166, 103][t.m], X = r * Math.sin(a), Y = -r * Math.cos(a), c = {}, sum = 0, h = 2;
  for (var x = -4 * SIGMA; x <= 4 * SIGMA; x += h) for (var y = -4 * SIGMA; y <= 4 * SIGMA; y += h) {
    var s = V.score(X + x, Y + y), k = s.m * s.n + (s.m === 2 ? 1000 : 0), p = Math.exp(-(x * x + y * y) / (2 * SIGMA * SIGMA)); c[k] = (c[k] || 0) + p; sum += p;
  }
  t.i = i; t.hit = (c[t.v + (t.m === 2 ? 1000 : 0)] || 0) / sum; t.p = Object.keys(c).map(function (k) { return [k % 1000, c[k] / sum, +k >= 1000]; });
});
function solve(dbl) {
  var E = [0], Q = [], r, k, it; // E[r]: erwartete Aufnahmen; Q[r][k][Ziel]: dasselbe mit k Darts in der Hand
  for (r = 1; r <= MAX; r++) {
    Q[r] = []; var e = r === 1 && dbl ? 1e6 : 12; E[r] = e; if (r === 1 && dbl) continue;
    for (it = 0; it < 400; it++) {
      for (k = 1; k <= 3; k++) Q[r][k] = T.map(function (t) {
        var s = 0; t.p.forEach(function (o) {
          var n = r - o[0], x;
          if (n === 0 && (!dbl || o[2])) x = 1;                        // geschafft
          else if (n < (dbl ? 2 : 1)) x = 1 + E[r];                     // überworfen
          else x = k === 1 ? 1 + E[n] : n === r ? Q[r].best[k - 1] : Q[n].best[k - 1];
          s += o[1] * x;
        }); return s;
      }), Q[r].best = (Q[r].best || []), Q[r].best[k] = Math.min.apply(null, Q[r][k]);
      if (Math.abs(Q[r].best[3] - E[r]) < 1e-7) break; E[r] = Q[r].best[3];
    }
  }
  // Wege, die bei Treffern wirklich aufgehen: je Anfangsziel der beste. „Leicht“ heißt: wenige Aufnahmen im Schnitt (q),
  // dazu ein kleiner Zuschlag, wenn der Weg selbst selten glatt durchgeht oder auf ein unbeliebtes Doppel endet
  // (beliebt sind D16 und D20, weil man nach einem Fehlwurf oft gleich wieder ein Doppel hat).
  var memo = {}, LIKE = { 16: 0, 20: 0, 8: .02, 18: .02, 12: .03, 10: .03, 4: .04, 14: .04, 6: .05 };
  function cost(q, d) {
    var l = d[d.length - 1], c = q; d.forEach(function (t) { c -= .03 * Math.log(t.hit); });
    return c + (!dbl ? 0 : l.n in LIKE ? LIKE[l.n] : .07);
  }
  function routes(r, k) {
    var id = r + "." + k; if (memo[id]) return memo[id]; var l = [];
    T.forEach(function (t) {
      var n = r - t.v;
      if (n === 0 && (!dbl || t.m === 2)) l.push({ q: Q[r][k][t.i], d: [t] });
      // Ein Doppel (außer Bull) wirft man nur zum Schluss
      else if (n > (dbl ? 1 : 0) && k > 1 && (t.m !== 2 || t.n === 25)) { var s = routes(n, k - 1); if (s.length) l.push({ q: Q[r][k][t.i], d: [t].concat(s[0].d) }); }
    });
    l.forEach(function (x) { x.c = cost(x.q, x.d); });
    return memo[id] = l.sort(function (a, b) { return a.c - b.c; });
  }
  return { E: E, Q: Q, routes: routes, single: !dbl };
}
function name(t) { return t.n === 25 ? (t.m === 2 ? "Bull" : "25") : ["", "", "D", "T"][t.m] + t.n; }
function pick(S, r, k) {
  var l = S.routes(r, k), out = [], seen = {};
  l.forEach(function (x) {
    var key = x.d.map(name).sort().join(); // gleiche Darts in anderer Reihenfolge nicht doppelt zeigen
    if (out.length < 3 && !seen[key] && (!out.length || (x.c < out[0].c + .35 && !(S.single && out[0].d.length === 1 && out[0].d[0].m === 1)))) { seen[key] = 1; out.push(x); }
  });
  return out;
}
module.exports = { solve: solve, pick: pick, name: name, T: T };
if (require.main === module && process.argv[3] !== "nur") {
  var txt = [true, false].map(function (dbl) {
    var S = solve(dbl); return [1, 2, 3].map(function (k) {
      var a = []; for (var r = 0; r <= MAX; r++) a.push(r < (dbl ? 2 : 1) ? "" : pick(S, r, k).map(function (x) { return x.d.map(function (t) { return CH.charAt(t.i); }).join(""); }).join("-"));
      return a.join(",");
    });
  });
  fs.writeFileSync(path.join(__dirname, "../src/finish.js"), "// Erzeugt von tools/finish.js, nicht von Hand ändern.\nvar DART_FINISH = " + JSON.stringify(txt) + ";\n");
}
