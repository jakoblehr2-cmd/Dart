(function () {
  var SRC = document.currentScript ? document.currentScript.textContent : "";
  // Ältere Safari-Versionen (vor iOS 14.5) ignorieren gap in Flex-Layouts: messen und dann auf Außenabstände ausweichen.
  (function () {
    var d = document.createElement("div"), ok = false;
    d.style.display = "flex"; d.style.flexDirection = "column"; d.style.rowGap = "1px"; d.style.position = "absolute";
    d.appendChild(document.createElement("div")); d.appendChild(document.createElement("div"));
    try { document.body.appendChild(d); ok = d.scrollHeight === 1; document.body.removeChild(d); } catch (e) {}
    if (!ok) document.documentElement.className += " no-flexgap";
  })();
  var KEY = "dart-turnier-v1", ME_KEY = "dart-turnier-ich", PHOTO_KEY = "dart-turnier-fotos";
  // Fotoalbum nach Namen, getrennt vom Turnier: bleibt für spätere Spiele auf diesem Gerät
  var book = {};
  try { book = JSON.parse(localStorage.getItem(PHOTO_KEY)) || {}; } catch (e) { book = {}; }
  function pkey(name) { return String(name || "").trim().toLowerCase(); }
  function photoFor(name) { return book[pkey(name)] || null; }
  function dropPhoto(name) {
    delete book[pkey(name)];
    try { localStorage.setItem(PHOTO_KEY, JSON.stringify(book)); } catch (e) {}
  }
  function keepPhoto(name, url) {
    if (!pkey(name)) return;
    book[pkey(name)] = url;
    try { localStorage.setItem(PHOTO_KEY, JSON.stringify(book)); } catch (e) {}
  }
  var ARTIFACT_URL = "https://claude.ai/artifact/4faMWk2BiWjz4nBSj8CyEi";
  // QR-Code für ARTIFACT_URL, vorab erzeugt (Fehlerkorrektur M), damit er ohne externe Bibliothek funktioniert
  var QR_SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 33 33\" shape-rendering=\"crispEdges\"><path fill=\"#000\" d=\"M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM8 0h1v1h-1zM13 0h1v1h-1zM14 0h1v1h-1zM15 0h1v1h-1zM16 0h1v1h-1zM18 0h1v1h-1zM21 0h1v1h-1zM23 0h1v1h-1zM26 0h1v1h-1zM27 0h1v1h-1zM28 0h1v1h-1zM29 0h1v1h-1zM30 0h1v1h-1zM31 0h1v1h-1zM32 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM10 1h1v1h-1zM13 1h1v1h-1zM14 1h1v1h-1zM18 1h1v1h-1zM19 1h1v1h-1zM20 1h1v1h-1zM24 1h1v1h-1zM26 1h1v1h-1zM32 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM9 2h1v1h-1zM14 2h1v1h-1zM17 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM23 2h1v1h-1zM24 2h1v1h-1zM26 2h1v1h-1zM28 2h1v1h-1zM29 2h1v1h-1zM30 2h1v1h-1zM32 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM15 3h1v1h-1zM16 3h1v1h-1zM17 3h1v1h-1zM21 3h1v1h-1zM23 3h1v1h-1zM24 3h1v1h-1zM26 3h1v1h-1zM28 3h1v1h-1zM29 3h1v1h-1zM30 3h1v1h-1zM32 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM11 4h1v1h-1zM12 4h1v1h-1zM13 4h1v1h-1zM16 4h1v1h-1zM17 4h1v1h-1zM19 4h1v1h-1zM23 4h1v1h-1zM24 4h1v1h-1zM26 4h1v1h-1zM28 4h1v1h-1zM29 4h1v1h-1zM30 4h1v1h-1zM32 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM9 5h1v1h-1zM10 5h1v1h-1zM11 5h1v1h-1zM13 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM18 5h1v1h-1zM20 5h1v1h-1zM22 5h1v1h-1zM24 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM27 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM30 6h1v1h-1zM31 6h1v1h-1zM32 6h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM14 7h1v1h-1zM17 7h1v1h-1zM18 7h1v1h-1zM19 7h1v1h-1zM20 7h1v1h-1zM21 7h1v1h-1zM0 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM11 8h1v1h-1zM12 8h1v1h-1zM13 8h1v1h-1zM15 8h1v1h-1zM17 8h1v1h-1zM21 8h1v1h-1zM23 8h1v1h-1zM24 8h1v1h-1zM25 8h1v1h-1zM26 8h1v1h-1zM27 8h1v1h-1zM28 8h1v1h-1zM29 8h1v1h-1zM32 8h1v1h-1zM0 9h1v1h-1zM1 9h1v1h-1zM2 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1zM14 9h1v1h-1zM15 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM23 9h1v1h-1zM25 9h1v1h-1zM29 9h1v1h-1zM30 9h1v1h-1zM0 10h1v1h-1zM1 10h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM10 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM14 10h1v1h-1zM15 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM22 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM29 10h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1zM12 11h1v1h-1zM13 11h1v1h-1zM15 11h1v1h-1zM19 11h1v1h-1zM21 11h1v1h-1zM23 11h1v1h-1zM24 11h1v1h-1zM26 11h1v1h-1zM31 11h1v1h-1zM32 11h1v1h-1zM6 12h1v1h-1zM7 12h1v1h-1zM8 12h1v1h-1zM11 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM16 12h1v1h-1zM19 12h1v1h-1zM21 12h1v1h-1zM22 12h1v1h-1zM24 12h1v1h-1zM25 12h1v1h-1zM26 12h1v1h-1zM27 12h1v1h-1zM28 12h1v1h-1zM29 12h1v1h-1zM31 12h1v1h-1zM0 13h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM7 13h1v1h-1zM8 13h1v1h-1zM13 13h1v1h-1zM14 13h1v1h-1zM18 13h1v1h-1zM19 13h1v1h-1zM20 13h1v1h-1zM21 13h1v1h-1zM22 13h1v1h-1zM23 13h1v1h-1zM27 13h1v1h-1zM30 13h1v1h-1zM2 14h1v1h-1zM4 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM13 14h1v1h-1zM15 14h1v1h-1zM18 14h1v1h-1zM20 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM25 14h1v1h-1zM26 14h1v1h-1zM27 14h1v1h-1zM29 14h1v1h-1zM30 14h1v1h-1zM31 14h1v1h-1zM0 15h1v1h-1zM3 15h1v1h-1zM5 15h1v1h-1zM8 15h1v1h-1zM10 15h1v1h-1zM11 15h1v1h-1zM13 15h1v1h-1zM15 15h1v1h-1zM16 15h1v1h-1zM17 15h1v1h-1zM21 15h1v1h-1zM22 15h1v1h-1zM25 15h1v1h-1zM26 15h1v1h-1zM27 15h1v1h-1zM0 16h1v1h-1zM1 16h1v1h-1zM2 16h1v1h-1zM3 16h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM8 16h1v1h-1zM10 16h1v1h-1zM13 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM19 16h1v1h-1zM21 16h1v1h-1zM22 16h1v1h-1zM26 16h1v1h-1zM28 16h1v1h-1zM30 16h1v1h-1zM31 16h1v1h-1zM1 17h1v1h-1zM3 17h1v1h-1zM4 17h1v1h-1zM5 17h1v1h-1zM8 17h1v1h-1zM9 17h1v1h-1zM10 17h1v1h-1zM11 17h1v1h-1zM15 17h1v1h-1zM18 17h1v1h-1zM21 17h1v1h-1zM23 17h1v1h-1zM25 17h1v1h-1zM29 17h1v1h-1zM30 17h1v1h-1zM31 17h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM7 18h1v1h-1zM13 18h1v1h-1zM15 18h1v1h-1zM17 18h1v1h-1zM20 18h1v1h-1zM21 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM24 18h1v1h-1zM25 18h1v1h-1zM27 18h1v1h-1zM29 18h1v1h-1zM31 18h1v1h-1zM3 19h1v1h-1zM9 19h1v1h-1zM10 19h1v1h-1zM11 19h1v1h-1zM13 19h1v1h-1zM17 19h1v1h-1zM18 19h1v1h-1zM21 19h1v1h-1zM23 19h1v1h-1zM27 19h1v1h-1zM31 19h1v1h-1zM32 19h1v1h-1zM2 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM9 20h1v1h-1zM13 20h1v1h-1zM14 20h1v1h-1zM15 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM22 20h1v1h-1zM26 20h1v1h-1zM28 20h1v1h-1zM29 20h1v1h-1zM32 20h1v1h-1zM0 21h1v1h-1zM2 21h1v1h-1zM4 21h1v1h-1zM7 21h1v1h-1zM8 21h1v1h-1zM9 21h1v1h-1zM10 21h1v1h-1zM14 21h1v1h-1zM16 21h1v1h-1zM19 21h1v1h-1zM25 21h1v1h-1zM27 21h1v1h-1zM30 21h1v1h-1zM31 21h1v1h-1zM3 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM7 22h1v1h-1zM13 22h1v1h-1zM16 22h1v1h-1zM17 22h1v1h-1zM19 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM23 22h1v1h-1zM29 22h1v1h-1zM30 22h1v1h-1zM31 22h1v1h-1zM4 23h1v1h-1zM7 23h1v1h-1zM11 23h1v1h-1zM13 23h1v1h-1zM14 23h1v1h-1zM17 23h1v1h-1zM18 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM25 23h1v1h-1zM26 23h1v1h-1zM28 23h1v1h-1zM31 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM3 24h1v1h-1zM6 24h1v1h-1zM7 24h1v1h-1zM9 24h1v1h-1zM10 24h1v1h-1zM11 24h1v1h-1zM12 24h1v1h-1zM15 24h1v1h-1zM17 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM22 24h1v1h-1zM24 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM31 24h1v1h-1zM32 24h1v1h-1zM8 25h1v1h-1zM9 25h1v1h-1zM11 25h1v1h-1zM13 25h1v1h-1zM15 25h1v1h-1zM17 25h1v1h-1zM18 25h1v1h-1zM24 25h1v1h-1zM28 25h1v1h-1zM30 25h1v1h-1zM32 25h1v1h-1zM0 26h1v1h-1zM1 26h1v1h-1zM2 26h1v1h-1zM3 26h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM8 26h1v1h-1zM9 26h1v1h-1zM13 26h1v1h-1zM15 26h1v1h-1zM16 26h1v1h-1zM18 26h1v1h-1zM20 26h1v1h-1zM21 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM29 26h1v1h-1zM31 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM12 27h1v1h-1zM13 27h1v1h-1zM14 27h1v1h-1zM15 27h1v1h-1zM19 27h1v1h-1zM20 27h1v1h-1zM21 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM31 27h1v1h-1zM0 28h1v1h-1zM2 28h1v1h-1zM3 28h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM8 28h1v1h-1zM10 28h1v1h-1zM11 28h1v1h-1zM12 28h1v1h-1zM13 28h1v1h-1zM16 28h1v1h-1zM20 28h1v1h-1zM21 28h1v1h-1zM22 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM27 28h1v1h-1zM28 28h1v1h-1zM29 28h1v1h-1zM0 29h1v1h-1zM2 29h1v1h-1zM3 29h1v1h-1zM4 29h1v1h-1zM6 29h1v1h-1zM9 29h1v1h-1zM10 29h1v1h-1zM13 29h1v1h-1zM18 29h1v1h-1zM19 29h1v1h-1zM20 29h1v1h-1zM21 29h1v1h-1zM24 29h1v1h-1zM26 29h1v1h-1zM27 29h1v1h-1zM28 29h1v1h-1zM0 30h1v1h-1zM2 30h1v1h-1zM3 30h1v1h-1zM4 30h1v1h-1zM6 30h1v1h-1zM9 30h1v1h-1zM10 30h1v1h-1zM11 30h1v1h-1zM12 30h1v1h-1zM13 30h1v1h-1zM14 30h1v1h-1zM15 30h1v1h-1zM20 30h1v1h-1zM21 30h1v1h-1zM22 30h1v1h-1zM24 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM0 31h1v1h-1zM6 31h1v1h-1zM10 31h1v1h-1zM11 31h1v1h-1zM15 31h1v1h-1zM16 31h1v1h-1zM17 31h1v1h-1zM18 31h1v1h-1zM21 31h1v1h-1zM23 31h1v1h-1zM25 31h1v1h-1zM26 31h1v1h-1zM0 32h1v1h-1zM1 32h1v1h-1zM2 32h1v1h-1zM3 32h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM8 32h1v1h-1zM10 32h1v1h-1zM13 32h1v1h-1zM14 32h1v1h-1zM16 32h1v1h-1zM17 32h1v1h-1zM20 32h1v1h-1zM21 32h1v1h-1zM23 32h1v1h-1zM24 32h1v1h-1zM25 32h1v1h-1zM29 32h1v1h-1zM30 32h1v1h-1zM32 32h1v1h-1z\"/></svg>";
  // Diese Felder sind der Turnierstand, den alle sehen; der Rest (Zähler, Entwürfe) bleibt auf dem Gerät.
  var SHARED = ["phase", "name", "mode", "firstTo", "full", "upto", "players", "slots", "results", "stats", "liveId", "updated"];
  // Gerüst, in das die Plattform die Seite einbettet; eine Selbst-Veröffentlichung muss genau so beginnen.
  var SKELETON = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' +
    ':root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}' +
    "</style></head><body>";
  var BYE = -1, TBD = null;
  var MODES = ["501 Double Out", "501 Single Out", "301 Double Out", "301 Single Out", "Cricket"];

  function blankState() {
    return { phase: "setup", name: "Dartabend", count: 8, names: [], mode: MODES[0], firstTo: 2, shuffle: true, full: false, upto: 8,
             players: [], slots: [], results: {}, confirm: false, live: null, liveId: null,
             screen: "start", single: { names: ["", ""], score: "501", out: "Double", firstTo: 2, starter: "0" }, slive: null };
  }
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || !S.phase) S = blankState();
  if (S.upto == null) S.upto = S.full === false ? 4 : 0;
  if (!S.screen) S.screen = "start";
  if (!S.single) S.single = blankState().single;
  S.confirm = false;
  if (!S.stats) S.stats = {};
  var note = null, showQR = false;

  var embedded = null;
  try { embedded = JSON.parse(document.getElementById("shared").textContent); } catch (e) {}
  function sharedOf(o) { var r = {}; SHARED.forEach(function (k) { r[k] = o[k] === undefined ? null : o[k]; }); return r; }
  function hashOf(o) { var c = sharedOf(o); delete c.updated; return JSON.stringify(c); }
  function applyShared(o) { SHARED.forEach(function (k) { if (o[k] != null) S[k] = o[k]; }); if (o.upto == null && o.full != null) S.upto = o.full ? 0 : 4; if (!o.liveId) S.liveId = null; }
  if (embedded && (embedded.updated || 0) > (S.updated || 0)) applyShared(embedded);
  var lastPub = embedded ? hashOf(embedded) : null, curHash = hashOf(S);

  // Rolle: "org" darf eintragen (Besitzer oder eigenständige Datei), "view" sieht nur zu.
  var role = window.claude && window.claude.use ? "pending" : "org", art = null;
  // Über den QR-Code der Anzeige geöffnet: dieses Handy ist nur Kamera und fasst den eigenen Spielstand nicht an
  var camKey = (location.hash.match(/^#kamera=([\w-]{22})$/) || [])[1];
  if (camKey) role = "cam";
  window.addEventListener("hashchange", function () { if (/^#kamera=/.test(location.hash)) location.reload(); });
  var pubTimer = null, pubState = "";
  if (role === "pending") {
    Promise.all([window.claude.use("artifact"), window.claude.use("user")]).then(function (r) {
      art = r[0];
      return r[1] ? r[1].canEdit() : false;
    }).then(function (ed) { setRole(ed && art ? "org" : "view"); }, function () { setRole("view"); });
  }
  function setRole(r) {
    role = r;
    if (r === "view") { S = blankState(); if (embedded) applyShared(embedded); }
    render();
  }
  function shouldShare() { return S.phase === "run" || (embedded && embedded.phase === "run"); }

  function save() {
    if (role === "view" || role === "cam") return;
    var h = hashOf(S);
    if (h !== curHash) { curHash = h; S.updated = Date.now(); }
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    if (art && role === "org" && h !== lastPub && shouldShare()) schedulePublish();
  }
  function schedulePublish() {
    clearTimeout(pubTimer); pubState = "saving"; renderStatus();
    pubTimer = setTimeout(doPublish, 1500);
  }
  function buildDoc(data) {
    var json = JSON.stringify(data).replace(/</g, "\\u003c");
    return SKELETON + "\n<title>Dart Turnierplan</title>\n" +
      '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap">\n' +
      '<style id="page-style">' + document.getElementById("page-style").textContent + "</style>\n\n" +
      '<div class="wrap" id="app"></div>\n\n' +
      '<script type="application/json" id="shared">' + json + "<\/script>\n" +
      "<script>" + SRC + "<\/script>\n\n</body></html>";
  }
  // Veröffentlicht die Seite mit dem aktuellen Stand; danach laden alle offenen Ansichten (auch diese) neu.
  function doPublish() {
    if (!art || !SRC) return;
    var data = sharedOf(S);
    art.publish(buildDoc(data)).then(function () { lastPub = hashOf(data); pubState = "ok"; renderStatus(); }, function (e) {
      var c = e && e.code;
      if (c === "conflict") return;
      if (c === "not_writer" || c === "not_granted" || c === "not_declared" || c === "consent_required") { art = null; pubState = "off"; }
      else pubState = "err";
      renderStatus();
    });
  }
  function statusHtml() {
    if (role !== "org" || !art) return "";
    var dirty = shouldShare() && hashOf(S) !== lastPub;
    if (pubState === "saving") return '<span>Wird für alle aktualisiert …</span>';
    if (pubState === "err") return '<span class="err">Teilen hat nicht geklappt.</span><button class="btn" id="share-now">Nochmal versuchen</button>';
    if (pubState === "off") return '<span class="err">Diese Ansicht darf den Plan nicht veröffentlichen.</span>';
    if (dirty) return '<span>Noch nicht für alle sichtbar.</span><button class="btn" id="share-now">Jetzt teilen</button>';
    return shouldShare() ? '<span class="ok">✓ Für alle sichtbar</span>' : "";
  }
  function renderStatus() { var el = document.getElementById("status"); if (el) el.innerHTML = statusHtml(); }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function legWord(n) { return n === 1 ? " Leg" : " Legs"; }
  function startScore() { return parseInt(S.mode, 10) || 0; }
  function hasCounter() { return startScore() > 0; }

  function uptoText() {
    if (!S.upto || S.upto >= S.count) return "mit Spielen um alle Plätze";
    return S.upto === 4 ? "mit Spiel um Platz 3" : "mit Spielen bis Platz " + S.upto + ", danach geteilte Plätze";
  }
  function roundName(players) {
    return players <= 2 ? "Finale" : players <= 4 ? "Halbfinale" : players <= 8 ? "Viertelfinale" : players <= 16 ? "Achtelfinale" : "Sechzehntelfinale";
  }

  function shuffled(a) {
    for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; }
    return a;
  }
  // Feste Paarungen aus dem Setup: [a, b] mit Namensplätzen; b = FREI heißt „bekommt das Freilos“.
  var FREI = -2;
  function cleanFixed() {
    var used = {}, out = [];
    (S.fixed || []).forEach(function (f) {
      var a = f[0], b = f[1];
      if (a >= S.count) a = -1;
      if (b >= S.count || (b === FREI && S.count % 2 === 0)) b = -1;
      if (a >= 0 && used[a]) a = -1;
      if (b >= 0 && (used[b] || b === a)) b = -1;
      if (a >= 0) used[a] = 1; if (b >= 0) used[b] = 1;
      out.push([a, b]);
    });
    // höchstens ein Freilos
    var frei = false;
    out.forEach(function (f) { if (f[1] === FREI) { if (frei) f[1] = -1; frei = true; } });
    S.fixed = out;
    return out;
  }
  // Erste Runde: feste Paarungen bleiben zusammen, der Rest wird ausgelost; das Freilos landet am Ende.
  function buildOrder(shuffle) {
    var used = {}, units = [], bye = null;
    cleanFixed().forEach(function (f) {
      if (f[0] < 0) return;
      if (f[1] === FREI) { bye = f[0]; used[f[0]] = 1; }
      else if (f[1] >= 0) { units.push([f[0], f[1]]); used[f[0]] = used[f[1]] = 1; }
    });
    var rest = [];
    for (var i = 0; i < S.count; i++) if (!used[i]) rest.push(i);
    if (shuffle) shuffled(rest);
    if (rest.length % 2) bye = rest.pop();
    for (var k = 0; k < rest.length; k += 2) units.push([rest[k], rest[k + 1]]);
    if (shuffle) shuffled(units);
    var order = [];
    units.forEach(function (u) { order.push(u[0], u[1]); });
    if (bye !== null) order.push(bye);
    return order;
  }
  function fixedHtml() {
    var fx = cleanFixed(), odd = S.count % 2 === 1;
    function sel(k, side, val) {
      var taken = {};
      fx.forEach(function (f, j) { [0, 1].forEach(function (q) { if ((j !== k || q !== side) && f[q] >= 0) taken[f[q]] = 1; }); });
      var o = '<option value="-1">' + (side ? "Gegner …" : "Spieler …") + "</option>";
      for (var i = 0; i < S.count; i++) if (!taken[i] || i === val) o += '<option value="' + i + '"' + (i === val ? " selected" : "") + ">" + esc(setupName(i)) + "</option>";
      if (side && odd) o += '<option value="' + FREI + '"' + (val === FREI ? " selected" : "") + ">Freilos</option>";
      return '<select data-fx="' + k + ":" + side + '" aria-label="' + (side ? "Gegner" : "Spieler") + " in Paarung " + (k + 1) + '">' + o + "</select>";
    }
    var h = '<div class="field"><span class="lbl">Feste Paarungen in Runde 1 <span class="opt">(optional)</span></span><div class="fixed">';
    fx.forEach(function (f, k) {
      h += '<div class="fxrow">' + sel(k, 0, f[0]) + '<span class="vs">gegen</span>' + sel(k, 1, f[1]) +
        '<button class="btn fxdel" data-fxdel="' + k + '" aria-label="Paarung ' + (k + 1) + ' entfernen">×</button></div>';
    });
    if (fx.length < Math.floor(S.count / 2) + (odd ? 1 : 0)) h += '<button class="btn" id="fx-add">+ Paarung festlegen</button>';
    return h + '</div><div class="hint">Wer hier nicht steht, wird wie gewohnt ausgelost.</div></div>';
  }
  function startTournament(reshuffle) {
    var players = [];
    for (var i = 0; i < S.count; i++) {
      var n = (S.names[i] || "").trim();
      players.push({ name: n || "Spieler " + (i + 1), photo: photoFor(n || "Spieler " + (i + 1)) });
    }
    var order = buildOrder(S.shuffle || reshuffle);
    S.players = players;
    // Kein Auffüllen auf 4/8/16: jede Runde paart alle, bei ungerader Zahl hat genau einer spielfrei.
    S.slots = order;
    S.results = {}; S.stats = {};
    S.live = null; S.liveId = null;
    S.phase = "run";
    S.confirm = false;
    save(); render();
  }

  // Ein Ergebnis gilt nur, solange dieselben zwei Spieler im Spiel stehen.
  function resolve(m) {
    var a = m.a, b = m.b;
    m.winner = TBD; m.loser = TBD; m.res = null;
    if (a === BYE && b === BYE) { m.winner = BYE; m.loser = BYE; }
    else if (a === BYE) { m.winner = b; m.loser = BYE; }
    else if (b === BYE) { m.winner = a; m.loser = BYE; }
    else if (a !== TBD && b !== TBD) {
      var r = S.results[m.id];
      if (r && r.a === a && r.b === b) {
        m.res = r;
        if (r.w === a || r.w === b) { m.winner = r.w; m.loser = r.w === a ? b : a; }
      }
    }
    m.bye = a === BYE || b === BYE;
    m.ready = a !== TBD && b !== TBD && !m.bye;
    m.playable = m.ready && m.winner === TBD;
    return m;
  }

  // Der Baum wird aus Setzung und Ergebnissen abgeleitet. Jede Runde teilt das Feld:
  // Sieger spielen um die vorderen Plätze weiter, Verlierer um die hinteren.
  function compute() {
    var all = [], places = [], groups = {}, range = {};
    function node(ent0, src0, p, depth, group) {
      // Freilose zählen nicht als Spieler; bei ungerader Zahl bekommt genau der Letzte eins.
      var ent = [], src = [];
      ent0.forEach(function (e, i) { if (e !== BYE) { ent.push(e); src.push(src0[i]); } });
      var r = ent.length;
      if (!r) return;
      ent.forEach(function (e) { if (e !== TBD) range[e] = { from: p, to: p + r - 1 }; });
      if (r === 1) {
        if (ent[0] !== TBD) places.push({ p: ent[0], from: p, label: p + "." });
        return;
      }
      if (group !== "main" && S.upto && p >= S.upto) {
        var label = p + ".–" + (p + r - 1) + ".";
        ent.filter(function (e) { return e !== TBD; }).forEach(function (e) { places.push({ p: e, from: p, label: label }); });
        return;
      }
      if (r % 2) { ent.push(BYE); src.push(null); }
      var n = ent.length, wn = n / 2, ln = r - wn;
      var title = r === 2 ? (p === 1 ? "Finale" : "Spiel um Platz " + p) : p === 1 ? roundName(r) : "Platz " + p + "–" + (p + r - 1);
      var ms = [];
      for (var i = 0; i < wn; i++) {
        var m = resolve({ id: "p" + p + "n" + n + "m" + i, a: ent[2 * i], b: ent[2 * i + 1], srcA: src[2 * i], srcB: src[2 * i + 1], p: p, depth: depth, group: group, title: title });
        ms.push(m); all.push(m);
        if (group !== "main") groups[group].matches.push(m);
      }
      // Wer spielfrei war, rückt nach vorn, damit er in der nächsten Runde nicht wieder frei hat.
      var wm = ms.slice(); if (r % 2) wm.unshift(wm.pop());
      node(wm.map(function (m) { return m.winner; }), wm.map(function (m) { return { m: m, w: true }; }), p, depth + 1, group);
      var lg = group;
      if (group === "main") {
        lg = "g" + (p + wn);
        groups[lg] = { from: p + wn, title: ln < 2 ? null : ln === 2 ? "Spiel um Platz " + (p + wn) : "Platz " + (p + wn) + "–" + (p + r - 1), matches: [] };
      }
      node(ms.map(function (m) { return m.loser; }), ms.map(function (m) { return { m: m, w: false }; }), p + wn, depth + 1, lg);
    }
    node(S.slots.slice(), [], 1, 0, "main");
    // Spielreihenfolge: Runde für Runde, Hauptrunde vor den Platzierungsspielen;
    // in der letzten Runde steigert es sich von den hinteren Plätzen bis zum Finale.
    var lastD = all.reduce(function (d, m) { return Math.max(d, m.depth); }, 0);
    all.sort(function (x, y) { return x.depth - y.depth || (x.depth === lastD ? y.p - x.p : x.p - y.p) || x.id.localeCompare(y.id); });
    var no = 1;
    all.forEach(function (m) { if (!m.bye) m.no = no++; });
    places.sort(function (x, y) { return x.from - y.from || S.players[x.p].name.localeCompare(S.players[y.p].name); });
    var gl = Object.keys(groups).map(function (k) { return groups[k]; })
      .filter(function (g) { return g.matches.some(function (m) { return !m.bye; }); })
      .sort(function (x, y) { return x.from - y.from; });
    return { all: all, places: places, range: range, groups: gl, final: all.filter(function (m) { return m.id === "p1n2m0"; })[0] };
  }

  // Runder Kopf: Foto, wenn vorhanden, sonst der Anfangsbuchstabe
  function av(p, cls) {
    if (p === BYE || p === TBD || !S.players[p]) return "";
    var pl = S.players[p];
    return '<span class="av' + (cls ? " " + cls : "") + '" aria-hidden="true">' + (pl.photo ? '<img src="' + pl.photo + '" alt="">' : esc(pl.name.charAt(0).toUpperCase())) + "</span>";
  }
  // Foto-Knopf: auf dem iPhone/iPad fragt das System „Foto aufnehmen“ oder „Mediathek“
  function camLabel(attr, i, photo, name) {
    return '<span class="camwrap"><label class="cam" title="Foto für ' + esc(name) + '">' + (photo ? '<img src="' + photo + '" alt="Foto von ' + esc(name) + '">' :
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-2.5h6L17 7h3v12H4z"/><circle cx="12" cy="13" r="3.6"/></svg><span class="sr">Foto für ' + esc(name) + "</span>") +
      '<input type="file" accept="image/*" ' + attr + '="' + i + '"></label>' +
      (photo ? '<button class="unphoto" data-unphoto="' + (attr === "data-photo" ? "s" : "p") + i + '" title="Foto löschen" aria-label="Foto von ' + esc(name) + ' löschen">×</button>' : "") + "</span>";
  }
  // Album als Datei sichern und wieder laden – für neue Versionen oder ein anderes Gerät
  function albumHtml() {
    var n = Object.keys(book).length;
    return '<div class="album">' + (n ? '<button class="btn" id="album-save">Fotos sichern (' + n + ")</button>" : "") +
      '<label class="btn">Fotos laden<input type="file" accept=".json,application/json,text/plain" id="album-load"></label></div>';
  }
  function saveAlbum() {
    var data = JSON.stringify({ app: "dart-turnier-fotos", v: 1, fotos: book });
    saveFile("dart-fotos.json", data, "Dart-Fotos");
  }
  // Datei teilen (iPhone) oder herunterladen
  function saveFile(name, data, title) {
    try {
      if (window.File && navigator.canShare && navigator.share) {
        var f = new File([data], name, { type: "application/json" });
        if (navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: title || name }).catch(function () {});
      }
    } catch (e) {}
    var a = document.createElement("a");
    try { a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); }
    catch (e) { a.href = "data:application/json;charset=utf-8," + encodeURIComponent(data); }
    a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }
  function loadAlbum(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var d; try { d = JSON.parse(fr.result); } catch (e) { d = null; }
      var f = d && (d.fotos || d);
      var n = 0;
      if (f && typeof f === "object") Object.keys(f).forEach(function (k) {
        if (typeof f[k] === "string" && f[k].indexOf("data:image/") === 0) { book[pkey(k)] = f[k]; n++; }
      });
      try { localStorage.setItem(PHOTO_KEY, JSON.stringify(book)); } catch (e) {}
      // Laufendes Turnier bekommt die Fotos gleich mit
      (S.players || []).forEach(function (p) { if (!p.photo && photoFor(p.name)) p.photo = photoFor(p.name); });
      window.alert(n ? n + (n === 1 ? " Foto" : " Fotos") + " geladen." : "In der Datei waren keine Fotos.");
      save(); render();
    };
    fr.readAsText(file);
  }
  function setupName(i) { return (S.names[i] || "").trim() || "Spieler " + (i + 1); }
  function loadPhoto(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var sz = 128, c = document.createElement("canvas"), k = Math.min(img.width, img.height);
        c.width = c.height = sz;
        c.getContext("2d").drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, sz, sz);
        cb(c.toDataURL("image/jpeg", 0.8));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function nameOf(p) { return p === BYE ? "Freilos" : p === TBD ? "offen" : S.players[p].name; }

  function myIndex() {
    var n; try { n = localStorage.getItem(ME_KEY); } catch (e) { n = null; }
    for (var i = 0; i < S.players.length; i++) if (S.players[i].name === n) return i;
    return -1;
  }
  function matchCard(m) {
    var ro = role !== "org", me = myIndex();
    var cls = "match" + (m.bye ? " bye" : "") + (m.playable ? " live" : "");
    var rows = ["a", "b"].map(function (side) {
      var p = m[side], real = p !== BYE && p !== TBD;
      var st = m.winner !== TBD && m.ready ? (m.winner === p ? " win" : " lose") : "";
      var legs = m.res && m.res["l" + side] != null ? m.res["l" + side] : "";
      return '<div class="mrow' + st + (real && p === me ? " me" : "") + '">' +
        '<button class="pick' + (real ? "" : " ph") + '" data-id="' + m.id + '" data-side="' + side + '"' + (real && m.ready && !ro ? "" : " disabled") +
        ' title="' + (real ? "Als Sieger markieren" : "") + '">' + av(p) + esc(nameOf(p)) + "</button>" +
        (m.bye ? "" : '<input class="legs" type="number" inputmode="numeric" min="0" max="' + S.firstTo + '" aria-label="Legs ' + esc(nameOf(p)) +
          '" data-id="' + m.id + '" data-side="' + side + '" value="' + legs + '" placeholder="–"' + (m.ready && !ro ? "" : " disabled") + ">") +
        "</div>";
    }).join("");
    var running = S.live && S.live.id === m.id;
    var tag = m.playable && ro ? '<span class="tag">' + (S.liveId === m.id ? "läuft gerade" : "an die Scheibe") + "</span>"
      : m.playable
      ? (hasCounter() ? '<button class="go" data-go="' + m.id + '">' + (running ? "▶ Weiter" : "▶ Spiel starten") + "</button>" : '<span class="tag">an die Scheibe</span>')
      : m.bye ? "<span>Freilos</span>" : m.winner !== TBD ? "<span>fertig</span>" : "<span>wartet</span>";
    return '<div class="' + cls + '"><div class="mhead"><span>' + (m.no ? "Spiel " + m.no : "") + "</span>" + tag + "</div>" + rows + "</div>";
  }
  function labelled(m) { return '<div class="lab"><span class="eyebrow">' + m.title + "</span>" + matchCard(m) + "</div>"; }

  function renderSetup() {
    if (role !== "org") {
      return '<header class="head"><div class="board">' + mini() + '<div><div class="eyebrow">Turnierplan</div><h1>' + esc(S.name || "Dartabend") + "</h1></div></div></header>" +
        '<div class="empty">' + (role === "pending" ? "Lädt …" : "Das Turnier hat noch nicht begonnen. Die Seite aktualisiert sich von selbst, sobald es losgeht.") + "</div>";
    }
    var h = '<header class="head"><div class="board">' + mini() + '<div><div class="eyebrow">Turnierplan</div><h1>Neues Dart-Turnier</h1></div></div><div class="actions">' + homeBtn() + "</div></header>";
    h += '<section class="panel">';
    h += '<div class="row">' +
      '<div class="field"><label for="tname">Turniername</label><input class="txt" id="tname" value="' + esc(S.name) + '"></div>' +
      '<div class="field"><span class="lbl">Anzahl Spieler</span><div class="row" style="gap:10px;align-items:center">' +
        '<div class="stepper"><button id="minus" aria-label="Weniger Spieler">−</button><output id="cnt">' + S.count + '</output><button id="plus" aria-label="Mehr Spieler">+</button></div>' +
        '<div class="quick">' + [4, 6, 8, 12, 16].map(function (n) { return '<button data-n="' + n + '" aria-pressed="' + (S.count === n) + '">' + n + "</button>"; }).join("") + "</div>" +
      "</div></div></div>";
    h += '<div class="field"><span class="lbl">Namen</span><div class="names">';
    for (var i = 0; i < S.count; i++) {
      h += '<div class="nm"><span>' + (i + 1) + '</span><input id="n' + i + '" data-i="' + i + '" placeholder="Spieler ' + (i + 1) + '" value="' + esc(S.names[i] || "") + '" autocomplete="off">' +
        camLabel("data-photo", i, photoFor(setupName(i)), setupName(i)) + "</div>";
    }
    h += '</div><div class="hint">Leere Felder heißen automatisch „Spieler 1“, „Spieler 2“ usw. Mit dem Kamera-Knopf ein Foto machen oder aus der Mediathek wählen. Namen und Fotos bleiben auf diesem Gerät gespeichert, beim nächsten Mal ist das Foto beim gleichen Namen wieder da.</div>' + albumHtml() + "</div>";
    h += fixedHtml();
    h += '<div class="row">' +
      '<div class="field"><label for="mode">Spielmodus</label><select id="mode">' + MODES.map(function (m) { return "<option" + (m === S.mode ? " selected" : "") + ">" + m + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label for="ft">Gewonnen bei</label><select id="ft">' + [1, 2, 3, 4, 5].map(function (n) { return '<option value="' + n + '"' + (n === S.firstTo ? " selected" : "") + ">First to " + n + legWord(n) + "</option>"; }).join("") + "</select></div>" +
      '<label class="check"><input type="checkbox" id="shuffle"' + (S.shuffle ? " checked" : "") + "> Paarungen auslosen</label>" +
      '<div class="field"><label for="upto">Platzierungen</label><select id="upto">' + [[4, "Bis Platz 4 (Spiel um Platz 3)"], [8, "Bis Platz 8"], [0, "Alle Plätze"]].map(function (o) {
        return '<option value="' + o[0] + '"' + (o[0] === S.upto ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>" +
      "</div>";
    var byes = 0; for (var c = S.count; c > 1; c = Math.ceil(c / 2)) if (c % 2) byes++;
    h += '<div class="row" style="justify-content:space-between;align-items:center"><div class="hint">' +
      S.count + " Spieler · K.-o. " + uptoText() +
      (byes ? " · " + byes + (byes === 1 ? " Freilos" : " Freilose") + " im Hauptfeld, je Runde höchstens eins" : "") +
      (hasCounter() ? " · Punktezähler " + startScore() : "") +
      '</div><button class="btn primary" id="start">Turnier starten</button></div>';
    h += "</section>";
    return h;
  }

  // labelExcept: in Platzierungsgruppen jede Karte beschriften, außer wenn der Titel schon über der Gruppe steht
  function columns(ms, labelExcept) {
    var by = {};
    ms.forEach(function (m) { (by[m.depth] = by[m.depth] || []).push(m); });
    return Object.keys(by).sort(function (a, b) { return a - b; }).map(function (d) {
      var col = by[d].sort(function (x, y) { return x.p - y.p || x.id.localeCompare(y.id); });
      return { title: col[0].title, html: col.map(function (m) { return labelExcept !== undefined && m.title !== labelExcept ? labelled(m) : matchCard(m); }).join("") };
    });
  }

  function renderRun() {
    var T = compute();
    var real = T.all.filter(function (m) { return !m.bye; });
    var done = real.filter(function (m) { return m.winner !== TBD; }).length;
    var fin = T.final;
    var h = '<header class="head"><div class="board">' + mini() + '<div><div class="eyebrow">' + esc(S.mode) + " · First to " + S.firstTo + legWord(S.firstTo) +
      "</div><h1>" + esc(S.name || "Dart-Turnier") + '</h1><div class="meta">' + S.players.length + " Spieler · " + done + " von " + real.length + " Spielen gespielt</div></div></div>";
    h += '<div class="actions">' + (role === "org" ? homeBtn() : "") + (window.claude ? '<button class="btn" id="qr">QR-Code</button>' : "") + (role !== "org" ? "" : S.confirm
      ? '<div class="confirm"><span>Alle Ergebnisse löschen?</span><button class="btn danger" id="reset-yes">Ja, neues Turnier</button><button class="btn" id="redraw">Gleiche Spieler neu auslosen</button><button class="btn" id="reset-no">Abbrechen</button></div>'
      : '<button class="btn" id="reset">Neues Turnier</button>') + "</div></header>";
    h += '<div class="status" id="status">' + (role === "org" ? statusHtml() : "Live-Ansicht · aktualisiert sich automatisch") + "</div>";
    h += '<div class="progress" aria-hidden="true"><i style="width:' + (real.length ? (done / real.length) * 100 : 0) + '%"></i></div>';

    h += '<div class="top"><section class="sec">' + meCard(T);
    if (fin && fin.winner !== TBD && fin.winner !== BYE) {
      h += '<div class="champ"><span class="eyebrow">Turniersieger</span><strong>' + av(fin.winner, "big") + esc(nameOf(fin.winner)) + "</strong>" +
        (fin.res && fin.res.la != null && fin.res.lb != null ? '<span class="meta">Finale ' + fin.res.la + ":" + fin.res.lb + " gegen " + esc(nameOf(fin.loser)) + "</span>" : "") + "</div>";
    }
    var next = T.all.filter(function (m) { return m.playable; });
    if (role !== "org") h += scheduleHtml(T);
    else {
    h += "<h2>Jetzt dran</h2>";
    h += next.length ? '<div class="next">' + next.map(labelled).join("") + "</div>"
      : '<div class="empty">' + (done === real.length ? "Alle Spiele sind gespielt." : "Warte auf Ergebnisse aus der vorigen Runde.") + "</div>";
    if (role === "org") h += '<p class="hint">' + (hasCounter() ? "„Spiel starten“ öffnet den Punktezähler. " : "") +
      "Ohne Zähler: auf einen Namen tippen, um den Sieger zu markieren, oder die Legs eintragen. Nochmal tippen hebt das Ergebnis auf.</p>";
    }
    h += "</section>";

    h += '<section class="sec"><h2>Platzierungen</h2><table class="table"><tbody>' + standings(T) + "</tbody></table>" + statsHtml(T) + "</section></div>";

    if (role === "org") h += '<section class="sec">' + scheduleHtml(T) + "</section>";
    h += '<section class="sec"><h2>Turnierbaum</h2><div class="bracket-wrap"><div class="bracket">';
    columns(T.all.filter(function (m) { return m.group === "main"; })).forEach(function (c) {
      h += '<div class="round"><h3>' + c.title + '</h3><div class="round-m">' + c.html + "</div></div>";
    });
    h += "</div></div></section>";

    if (T.groups.length) {
      h += '<section class="sec"><h2>Platzierungsspiele</h2><div class="groups">';
      T.groups.forEach(function (g) {
        h += '<div class="pgroup">' + (g.title ? "<h3>" + g.title + "</h3>" : "") + '<div class="bracket-wrap"><div class="pcols">';
        columns(g.matches.filter(function (m) { return !m.bye; }), g.title).forEach(function (c) { h += '<div class="pcol">' + c.html + "</div>"; });
        h += "</div></div></div>";
      });
      h += "</div></section>";
    }
    return h + (role === "org" ? renderCounter(T) : "") + renderQR();
  }

  // Alle Spieler, immer: feste Plätze und für alle, die noch spielen, der Bereich, der noch drin ist.
  function standings(T) {
    var rows = [], placed = {};
    T.places.forEach(function (x) { placed[x.p] = 1; rows.push({ p: x.p, from: x.from, label: x.label, open: false }); });
    S.players.forEach(function (_, i) {
      if (placed[i]) return;
      var r = T.range[i] || { from: 1, to: S.players.length };
      rows.push({ p: i, from: r.from, label: r.from === r.to ? r.from + "." : r.from + ".–" + r.to + ".", open: true });
    });
    rows.sort(function (x, y) { return x.from - y.from || x.open - y.open || nameOf(x.p).localeCompare(nameOf(y.p)); });
    var me = myIndex();
    return rows.map(function (x) {
      return '<tr class="' + (x.from === 1 && !x.open ? "p1" : "") + (x.open ? " live-row" : "") + (x.p === me ? " me" : "") + '"><td class="pl">' + x.label + "</td><td>" + (role === "org" ? camLabel("data-pphoto", x.p, S.players[x.p].photo, nameOf(x.p)) : av(x.p)) + esc(nameOf(x.p)) +
        (x.open ? ' <span class="still">spielt noch</span>' : "") + "</td></tr>";
    }).join("");
  }

  // Kleine Bestenliste aus dem Punktezähler plus ab und zu ein lustiger Fakt
  var SUM = ["pts", "visits", "n20", "t20", "bull", "miss", "busts", "n180", "tons", "n26"];
  function totals(T) {
    var tot = {}, any = false;
    T.all.forEach(function (m) {
      var e = S.stats && S.stats[m.id];
      if (!e || e.a !== m.a || e.b !== m.b) return;
      [m.a, m.b].forEach(function (p, i) {
        var s = e.s[i]; if (!s || !s.visits) return;
        var t = tot[p] = tot[p] || { hi: 0, co: 0, leg: 0 };
        SUM.forEach(function (k) { t[k] = (t[k] || 0) + (s[k] || 0); });
        t.hi = Math.max(t.hi, s.hi || 0); t.co = Math.max(t.co, s.co || 0);
        if (s.leg && (!t.leg || s.leg < t.leg)) t.leg = s.leg;
        any = true;
      });
    });
    return any ? tot : null;
  }
  // Nur wer etwas hat, was sonst keiner hat (oder klar vorne liegt), bekommt einen Fakt.
  function funFacts(T, tot) {
    var f = [];
    function solo(key, min, text) {
      if (!tot) return;
      var xs = Object.keys(tot).map(function (p) { return { p: +p, v: tot[p][key] || 0 }; }).filter(function (x) { return x.v > 0; })
        .sort(function (a, b) { return b.v - a.v; });
      if (!xs.length || xs[0].v < min || (xs[1] && xs[1].v === xs[0].v)) return;
      if (min <= 1 && xs.length > 1) return; // „als Einziger“-Fakten nur, wenn es wirklich nur einer hat
      f.push(text(esc(nameOf(xs[0].p)), xs[0].v));
    }
    solo("n180", 1, function (n, v) { return n + " hat " + (v > 1 ? v + "× " : "") + "die 180 geworfen. Sonst noch keiner!"; });
    solo("bull", 1, function (n, v) { return "Das Bull hat bisher nur " + n + " getroffen" + (v > 1 ? ", sogar " + v + "×" : "") + "."; });
    solo("t20", 1, function (n, v) { return "Triple 20? Hat bisher nur " + n + " geschafft" + (v > 1 ? " (" + v + "×)" : "") + "."; });
    solo("tons", 1, function (n) { return "100 oder mehr in einer Aufnahme? Hat bisher nur " + n + " geschafft."; });
    solo("n26", 2, function (n, v) { return n + " hat schon " + v + "× genau 26 geworfen. Der Klassiker!"; });
    solo("busts", 3, function (n, v) { return n + " hat sich schon " + v + "× überworfen. Kopfrechnen üben!"; });
    solo("miss", 6, function (n, v) { return n + " hat " + v + "× die Scheibe verfehlt. Die Wand freut sich."; });
    if (tot) {
      var co = Object.keys(tot).map(function (p) { return { p: +p, v: tot[p].co }; }).sort(function (a, b) { return b.v - a.v; });
      if (co[0] && co[0].v >= 60 && !(co[1] && co[1].v === co[0].v)) f.push("Höchstes Finish: " + esc(nameOf(co[0].p)) + " mit " + co[0].v + ".");
      var lg = Object.keys(tot).map(function (p) { return { p: +p, v: tot[p].leg }; }).filter(function (x) { return x.v; }).sort(function (a, b) { return a.v - b.v; });
      if (lg[0] && !(lg[1] && lg[1].v === lg[0].v)) f.push("Schnellstes Leg: " + esc(nameOf(lg[0].p)) + " mit " + lg[0].v + " Darts.");
    }
    // Aus dem Turnierbaum: Freilose und weiße Weste
    var byes = {}, rec = {};
    T.all.forEach(function (m) {
      if (m.bye && m.winner !== BYE && m.winner !== TBD) byes[m.winner] = (byes[m.winner] || 0) + 1;
      if (!m.bye && m.res && m.winner !== TBD) {
        [["a", "la"], ["b", "lb"]].forEach(function (x, i) {
          var p = m[x[0]], o = i ? m.res.la : m.res.lb, r = rec[p] = rec[p] || { w: 0, lost: 0, legsLost: 0 };
          if (m.winner === p) r.w++; else r.lost++;
          if (o != null) r.legsLost += o;
        });
      }
    });
    var bk = Object.keys(byes);
    if (bk.length === 1) f.push(esc(nameOf(+bk[0])) + " kam per Freilos weiter. Glück gehört dazu!");
    var clean = Object.keys(rec).filter(function (p) { return rec[p].w >= 2 && !rec[p].lost && !rec[p].legsLost; });
    if (clean.length === 1) f.push(esc(nameOf(+clean[0])) + " hat noch kein einziges Leg abgegeben.");
    return f;
  }
  function statsHtml(T) {
    var tot = totals(T), facts = funFacts(T, tot);
    if (!tot && !facts.length) return "";
    var h = '<div class="minis">';
    if (tot) {
      var top = function (val, fmt) {
        return Object.keys(tot).map(function (p) { return { p: +p, v: val(tot[p]) }; })
          .filter(function (x) { return x.v > 0; }).sort(function (x, y) { return y.v - x.v; }).slice(0, 3)
          .map(function (x, i) { return (i ? "" : "<b>") + esc(nameOf(x.p)) + " " + fmt(x.v) + (i ? "" : "</b>"); }).join(" · ") || "–";
      };
      var one = function (v) { return String(v); };
      h += '<span class="eyebrow">Statistik aus dem Zähler</span>' +
        "<div><span>Meiste 20er</span><span>" + top(function (t) { return t.n20; }, one) + "</span></div>" +
        "<div><span>Bester Schnitt</span><span>" + top(function (t) { return t.visits >= 3 ? t.pts / t.visits : 0; }, function (v) { return v.toFixed(1).replace(".", ","); }) + "</span></div>" +
        "<div><span>Höchste Aufnahme</span><span>" + top(function (t) { return t.hi; }, one) + "</span></div>";
    }
    // Immer nur ein Fakt, der alle 20 Sekunden beim nächsten Neuzeichnen wechselt
    if (facts.length) h += '<p class="fact">💡 ' + facts[Math.floor(Date.now() / 20000) % facts.length] + "</p>";
    return h + "</div>";
  }

  // ---------- Spielreihenfolge ----------
  // Ein Board: Spiele laufen nach Spielnummer. Was spielbereit ist, wird der Reihe nach aufgerufen.
  function sideName(m, side) {
    var p = m[side];
    return p === TBD ? '<span class="ph">' + srcLabel(side === "a" ? m.srcA : m.srcB) + "</span>" : esc(nameOf(p));
  }
  function scheduleHtml(T) {
    var me = myIndex();
    var real = T.all.filter(function (m) { return !m.bye; });
    var open = real.filter(function (m) { return m.winner === TBD; });
    var played = real.filter(function (m) { return m.winner !== TBD; });
    var liveOn = open.some(function (m) { return m.id === S.liveId; }), firstShown = false;
    var h = '<h2>Spielreihenfolge</h2>';
    if (!open.length) h += '<div class="empty">Alle Spiele sind gespielt.</div>';
    else h += '<ol class="sched">' + open.map(function (m, i) {
      var st, cls = "";
      if (m.id === S.liveId) { st = "läuft"; cls = " now"; }
      else if (m.playable && !firstShown) { firstShown = true; st = liveOn ? "als Nächstes" : "jetzt dran"; cls = liveOn ? " soon" : " now"; }
      else if (m.playable) st = "bereit";
      else st = "wartet";
      var mine = m.a === me || m.b === me;
      return '<li class="srow' + cls + (mine ? " mine" : "") + '"><span class="pos">' + (i + 1) + '.</span><span class="smain"><span class="eyebrow">Spiel ' + m.no + " · " + m.title + "</span>" +
        '<span class="vs">' + sideName(m, "a") + ' <span class="ph">vs</span> ' + sideName(m, "b") + '</span></span><span class="chip">' + st + "</span></li>";
    }).join("") + "</ol>";
    if (played.length) {
      h += '<details class="played"><summary>Gespielt (' + played.length + ")</summary><ol class=\"sched\">" + played.map(function (m) {
        var sc = m.res && m.res.la != null && m.res.lb != null ? m.res.la + ":" + m.res.lb : "";
        var nm = function (side) { var p = m[side]; return p === m.winner ? "<b>" + esc(nameOf(p)) + "</b>" : esc(nameOf(p)); };
        return '<li class="srow done' + (m.a === me || m.b === me ? " mine" : "") + '"><span class="pos">✓</span><span class="smain"><span class="eyebrow">Spiel ' + m.no + " · " + m.title + "</span>" +
          '<span class="vs">' + nm("a") + ' <span class="ph">' + (sc || "vs") + "</span> " + nm("b") + "</span></span></li>";
      }).join("") + "</ol></details>";
    }
    return h;
  }

  // ---------- Persönliche Karte ----------
  // Bei einem Freilos-Spiel rückt der Spieler einfach durch, also dessen Herkunft nennen.
  function srcLabel(s) {
    if (!s) return "offen";
    var m = s.m;
    if (m.bye) return s.w ? srcLabel(m.a === BYE ? m.srcB : m.srcA) : "offen";
    return (s.w ? "Sieger" : "Verlierer") + " aus Spiel " + m.no;
  }
  function meCard(T) {
    var me = myIndex();
    var opts = '<select id="me" aria-label="Wer bist du?"><option value="">Wer bist du? Namen wählen …</option>' +
      S.players.map(function (p, i) { return '<option value="' + esc(p.name) + '"' + (i === me ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join("") + "</select>";
    if (me < 0) return '<div class="mecard"><span class="eyebrow">Dein Turnier</span><span>Wähle deinen Namen, dann siehst du, wann du dran bist.</span>' + opts + "</div>";
    var mine = T.all.filter(function (m) { return !m.bye && (m.a === me || m.b === me); });
    var open = mine.filter(function (m) { return m.winner === TBD; })[0];
    var place = T.places.filter(function (x) { return x.p === me; })[0];
    var big, sub = "", turn = false;
    if (open) {
      var side = open.a === me ? "a" : "b", opp = open[side === "a" ? "b" : "a"];
      var oppName = opp === TBD ? srcLabel(side === "a" ? open.srcB : open.srcA) : nameOf(opp);
      if (open.playable) {
        var before = T.all.filter(function (m) { return m.playable && m.no < open.no; }).length;
        turn = before === 0;
        big = S.liveId === open.id ? "Du spielst gerade" : turn ? "Du bist dran!" : "Gleich dran";
        sub = "Spiel " + open.no + " · " + open.title + " gegen " + esc(oppName) + (before ? " · noch " + before + (before === 1 ? " Spiel" : " Spiele") + " vor dir" : "");
      } else {
        var waiting = T.all.filter(function (m) { return m.winner === TBD && !m.bye && m.no < open.no; }).length;
        big = "Kurz Pause";
        sub = "Nächstes Spiel: Spiel " + open.no + " · " + open.title + " gegen " + esc(oppName) + " · vorher noch " + waiting + (waiting === 1 ? " Spiel" : " Spiele");
      }
    } else if (place) {
      big = place.from === 1 ? "Turniersieger! 🏆" : "Platz " + place.label;
      sub = "Alle deine Spiele sind gespielt.";
    } else { big = "Warte auf dein nächstes Spiel"; }
    var hist = mine.filter(function (m) { return m.winner !== TBD; }).map(function (m) {
      var won = m.winner === me, opp = m.a === me ? m.b : m.a;
      var sc = m.res && m.res.la != null && m.res.lb != null ? " " + (m.a === me ? m.res.la + ":" + m.res.lb : m.res.lb + ":" + m.res.la) : "";
      return "<li>" + m.title + ": " + (won ? "Sieg" : "Niederlage") + " gegen " + esc(nameOf(opp)) + sc + "</li>";
    }).join("");
    return '<div class="mecard' + (turn ? " turn" : "") + '"><span class="eyebrow">' + esc(nameOf(me)) + (place ? "" : " · noch im Turnier") + '</span><span class="big">' + big + "</span>" +
      (sub ? "<span>" + sub + "</span>" : "") + (hist ? "<ul>" + hist + "</ul>" : "") + opts + "</div>";
  }

  // ---------- QR-Code ----------
  function shareUrl() { return ARTIFACT_URL; }
  function renderQR() {
    if (!showQR) return "";
    return '<div class="ov scroll" role="dialog" aria-modal="true" aria-label="QR-Code"><div class="sheet">' +
      '<div class="sheet-head"><h2>Turnierplan für alle</h2><button class="x" id="qr-close" aria-label="Schließen">✕</button></div>' +
      "<p>Mit der Handykamera scannen. Jeder wählt seinen Namen und sieht live, wann er dran ist.</p>" +
      '<div class="qrbox">' + QR_SVG + "</div>" +
      '<div class="url">' + esc(shareUrl()) + '</div><button class="btn" id="copy">Link kopieren</button>' +
      (role === "org" ? '<p class="hint">Damit Freunde den Plan ohne eigenes Konto öffnen können, stelle über „Teilen“ dieser Seite den Zugriff auf „Jeder mit dem Link“.</p>' : "") +
      "</div></div>";
  }

  // ---------- Punktezähler ----------
  // Jeder Dart wird einzeln erfasst ({m: 1|2|3, n: 0..20|25}); die Aufnahme summiert sich automatisch.
  function dVal(d) { return d.m * d.n; }
  function dLabel(d) { return d.n === 0 ? "0" : d.n === 25 ? (d.m === 2 ? "Bull" : "25") : (d.m === 3 ? "T" : d.m === 2 ? "D" : "") + d.n; }
  function range(a, b) { var o = []; for (var i = a; i >= b; i--) o.push(i); return o; }
  var FIN_D = [20, 16, 18, 12, 10, 8, 19, 17, 15, 14, 13, 11, 9, 7, 6, 5, 4, 3, 2, 1, 25].map(function (n) { return { m: 2, n: n }; });
  var ALL = range(20, 1).map(function (n) { return { m: 3, n: n }; }).concat([{ m: 2, n: 25 }, { m: 1, n: 25 }],
    range(20, 1).map(function (n) { return { m: 1, n: n }; }), range(20, 1).map(function (n) { return { m: 2, n: n }; }));
  var SETUP = ALL.filter(function (d) { return d.m !== 2 || d.n === 25; });
  function oneDart(v) {
    if (v <= 0) return null;
    if (v <= 20 || v === 25) return { m: 1, n: v };
    if (v % 3 === 0 && v / 3 <= 20) return { m: 3, n: v / 3 };
    if (v % 2 === 0 && (v / 2 <= 20 || v === 50)) return { m: 2, n: v / 2 };
    return null;
  }
  // Kürzester Checkout mit bevorzugten Doppeln (D20, D16, D18 …); bei Single Out darf jeder Dart beenden.
  function checkout(rest, left, dbl) {
    if (rest <= 0 || left <= 0 || (dbl && rest === 1)) return null;
    var fins = dbl ? FIN_D : ALL, i, j, v;
    for (i = 0; i < fins.length; i++) if (dVal(fins[i]) === rest) return [fins[i]];
    if (left >= 2) for (i = 0; i < fins.length; i++) { v = oneDart(rest - dVal(fins[i])); if (v) return [v, fins[i]]; }
    if (left >= 3) for (i = 0; i < fins.length; i++) for (j = 0; j < SETUP.length; j++) {
      v = oneDart(rest - dVal(fins[i]) - dVal(SETUP[j])); if (v) return [SETUP[j], v, fins[i]];
    }
    return null;
  }

  // Ein Zähler für beides: Turnierspiel (kind "match", schreibt ins Turnier) oder Einzelspiel (kind "single").
  // Modus, Legs und Namen stecken im Zählerstand selbst.
  function cur() { return S.screen === "single" ? S.slive : S.live; }
  function setCur(L) { if (S.screen === "single") S.slive = L; else S.live = L; }
  function lStart(L) { return parseInt(L.mode, 10) || 501; }
  function lDouble(L) { return /Double/.test(L.mode); }
  // Nur Spiele, die direkt einen Platz entscheiden: Finale und „Spiel um Platz …“
  function placeMatch(m) { return !!m && (m.title === "Finale" || /^Spiel um Platz/.test(m.title)); }
  function freshMatch(L) { return !L.done && !L.darts.length && !(L.hist && L.hist.length) && !L.legs[0] && !L.legs[1]; }
  function setMatchMode(L, score, out) {
    L.mode = score + " " + out + " Out";
    L.rest = [score, score];
  }
  function freshLive(base, starter) {
    var s = lStart(base);
    base.open = true; base.legs = base.legs || [0, 0]; base.rest = [s, s]; base.turn = starter; base.starter = starter; base.firstStarter = starter;
    base.darts = []; base.mod = 1; base.stats = [{ pts: 0, visits: 0 }, { pts: 0, visits: 0 }]; base.last = [null, null]; base.done = false; base.hist = [];
    return base;
  }
  function newLive(m) {
    var r = m.res || {};
    return freshLive({ kind: "match", id: m.id, a: m.a, b: m.b, mode: S.mode, firstTo: S.firstTo, names: [nameOf(m.a), nameOf(m.b)], legs: [r.la || 0, r.lb || 0] }, 0);
  }
  function openCounter(id) {
    var m = compute().all.filter(function (x) { return x.id === id; })[0];
    if (!m || !m.ready) return;
    if (!S.live || S.live.id !== id || S.live.a !== m.a || S.live.b !== m.b || !S.live.darts || !S.live.names) S.live = newLive(m);
    S.live.open = true; S.liveId = id; note = null; bump();
    save(); render();
  }
  function newSingle(starter) {
    var c = S.single, mode = c.score + " " + c.out + " Out";
    var names = [0, 1].map(function (i) { return (c.names[i] || "").trim() || "Spieler " + (i + 1); });
    if (starter == null) starter = c.starter === "rnd" ? Math.floor(Math.random() * 2) : +c.starter;
    S.slive = freshLive({ kind: "single", mode: mode, firstTo: c.firstTo, names: names }, starter);
    note = { t: names[starter] + " wirft an. Game on!", ok: true }; bump();
    save(); render();
  }
  function writeResult(L) {
    if (L.kind === "single") return;
    var r = S.results[L.id];
    if (!r || r.a !== L.a || r.b !== L.b) r = { a: L.a, b: L.b, w: null };
    r.la = L.legs[0]; r.lb = L.legs[1];
    r.w = L.done ? (L.legs[0] > L.legs[1] ? L.a : L.b) : null;
    S.results[L.id] = r;
  }
  function snapshot(L) { var s = JSON.parse(JSON.stringify(L)); delete s.hist; L.hist.push(s); if (L.hist.length > 80) L.hist.shift(); }
  // Ansage über die Sprachausgabe des Geräts
  var VOICE_KEY = "dart-turnier-ansage", canSpeak = !!(window.speechSynthesis && window.SpeechSynthesisUtterance), voice = false;
  try { voice = localStorage.getItem(VOICE_KEY) === "1"; } catch (e) {}
  // Je besser die Aufnahme, desto mehr geht der Ansager mit: [ab Punkten, Tonhöhe, Tempo, Lautstärke].
  // Ganz oben wird langsamer gesprochen, so wie echte Caller die 180 langziehen.
  var CALLER = [[180, 1.7, .7, 1], [140, 1.5, .85, 1], [100, 1.3, 1, 1], [60, 1.12, 1.05, .9], [0, 1, 1, .75]];
  // Fertige Aufnahmen je Ansager, nach Punkten ruhig bis schreiend, dazu Sprüche für schlechte Würfe.
  // Aufbau der Datei: 4 Byte Länge, dann JSON {name: [Anfang, Länge, Sekunden]}, dann die MP3s. Fehlt sie, spricht das Gerät selbst.
  var VOICES = [["lewis", "Lewis", "Englisch, tief"], ["george", "George", "Englisch, heller"], ["bruno", "Bruno", "Deutsch, tief"], ["karl", "Karl", "Deutsch, brummig"], ["", "Thorsten", "Deutsch, die bisherige Stimme"]];
  var WHO_KEY = "dart-turnier-stimme", FUN_KEY = "dart-turnier-sprueche", who = "lewis", fun = true, voicePanel = false, lastJoke = "";
  try { var w0 = localStorage.getItem(WHO_KEY); if (VOICES.some(function (v) { return v[0] === w0; })) who = w0; fun = localStorage.getItem(FUN_KEY) !== "0"; } catch (e) {}
  var AC = window.AudioContext || window.webkitAudioContext, actx = null, clips = null, loading = null, playing = [], turnNo = 0, late = null, retryAt = 0;
  var canTalk = canSpeak || !!AC;
  function noClips() { loading = null; retryAt = Date.now() + 60000; if (late) speak(late.text, late.pts); late = null; }
  function wakeAudio() {
    if (!voice || !AC || role === "cam") return;
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback"; // iPhone: auch bei Stummschalter hörbar
      actx = actx || new AC(); if (actx.state !== "running" && actx.resume) actx.resume();
    } catch (e) {}
    if (clips || loading || !window.Uint8Array || Date.now() < retryAt) return;
    try {
      var x = loading = new XMLHttpRequest(); x.open("GET", "stimme" + (who ? "-" + who : "") + ".bin"); x.responseType = "arraybuffer";
      x.onload = function () {
        if (x !== loading) return; loading = null; // inzwischen anderen Ansager gewählt
        try {
          var b = x.response, n = new DataView(b).getUint32(0), t = String.fromCharCode.apply(null, new Uint8Array(b, 4, 20)); if (t.charAt(0) !== "{") return noClips();
          var u = new Uint8Array(b, 4, n), j = ""; for (var i = 0; i < n; i++) j += String.fromCharCode(u[i]);
          clips = { data: b, at: 4 + n, idx: JSON.parse(j) };
          if (late && Date.now() - late.t < late.max) playClips(late.k); late = null;
        } catch (e) { noClips(); }
      };
      x.onerror = function () { if (x === loading) noClips(); }; x.send();
    } catch (e) { noClips(); }
  }
  function pickVoice(id) {
    who = id; voice = true; clips = loading = late = null; retryAt = 0;
    try { localStorage.setItem(WHO_KEY, id); localStorage.setItem(VOICE_KEY, "1"); } catch (e) {}
    wakeAudio(); say("Sechsundzwanzig. Einhundertachtzig!", 0, ["26", "180"]); if (late) late.max = 15000;
  }
  // Ein Spruch dazu, aber nicht jedes Mal und nie zweimal derselbe hintereinander
  function joke(pool, chance) {
    if (!fun || !clips || Math.random() >= chance) return [];
    var l = Object.keys(clips.idx).filter(function (k) { return pool.test(k) && (k !== lastJoke || pool === K26); });
    return l.length ? [lastJoke = l[Math.floor(Math.random() * l.length)]] : [];
  }
  var K26 = /^k26$/;
  function playClips(keys) {
    if (!clips || !actx || !keys || !keys.every(function (k) { return clips.idx[k]; })) return false;
    var my = ++turnNo, buf = [], left = keys.length;
    playing.forEach(function (p) { try { p.stop(); } catch (e) {} }); playing = [];
    if (actx.state !== "running" && actx.resume) actx.resume();
    keys.forEach(function (k, i) {
      var c = clips.idx[k]; actx.decodeAudioData(clips.data.slice(clips.at + c[0], clips.at + c[0] + c[1]), function (d) {
        buf[i] = d; if (--left || my !== turnNo) return;
        var t = actx.currentTime + .03;
        buf.forEach(function (d, i) { var q = actx.createBufferSource(); q.buffer = d; q.connect(actx.destination); q.start(t); t += clips.idx[keys[i]][2] + (/^[jkb]\d/.test(keys[i + 1]) ? .25 : 0); /* gesprochene Länge ohne Nachhall */ playing.push(q); });
      }, function () {});
    });
    return true;
  }
  function manVoice() {
    var v = []; try { v = window.speechSynthesis.getVoices().filter(function (x) { return /^de/i.test(x.lang); }); } catch (e) {}
    return v.filter(function (x) { return /martin|markus|viktor|yannick|conrad|stefan|hans|\bmale/i.test(x.name); })[0];
  }
  function say(text, pts, keys) {
    if (!voice || playClips(keys)) return;
    if (loading && keys) { late = { k: keys, t: Date.now(), text: text, pts: pts, max: 4000 }; return; }
    speak(text, pts);
  }
  // Ersatz ohne Internet: die Stimme des Geräts
  function speak(text, pts) {
    if (!canSpeak) return;
    var c = CALLER.filter(function (x) { return (pts || 0) >= x[0]; })[0], en = who === "george" || who === "lewis";
    if (en) text = String(text).replace(/^Überworfen$/, "Bust").replace(/^Bereit$/, "Ready").replace(/^Ansage an$/, "Caller on").replace(/Spiel gewonnen, .*/, "Game shot, and the match").replace(/Leg für .*/, "Game shot, and the leg").replace(/^Sechs.*!$/, "26. 180!");
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text + (c[0] >= 100 ? "!" : "")); u.lang = en ? "en-GB" : "de-DE";
      var man = !en && manVoice(); if (man) u.voice = man;
      u.pitch = c[1]; u.rate = c[2]; u.volume = c[3];
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function visitSum(L) { return L.darts.reduce(function (s, d) { return s + dVal(d); }, 0); }

  function addDart(n) {
    var L = cur();
    if (!L || L.done) return;
    var d = { m: n === 0 ? 1 : L.mod, n: n };
    if (n === 25 && d.m === 3) return;
    if (!L.darts.length) snapshot(L);
    L.darts.push(d); L.mod = 1; note = null;
    var v = verdict(L);
    if (v.end) return endVisit(v.bust);
    save(); render();
  }
  // Stand der laufenden Aufnahme: überworfen, gecheckt oder drei Darts voll?
  function verdict(L) {
    var d = L.darts[L.darts.length - 1], nr = L.rest[L.turn] - visitSum(L), dbl = lDouble(L);
    var bust = !!d && (nr < 0 || (dbl && nr === 1) || (nr === 0 && dbl && d.m !== 2));
    return { bust: bust, won: !!d && !bust && nr === 0, end: bust || (!!d && nr === 0) || L.darts.length === 3 };
  }
  function visitText(L, bust) {
    var t = L.turn, sum = visitSum(L), who = L.names[t];
    if (bust) return "Überworfen";
    if (L.rest[t] !== sum) return sum;
    return sum + (L.legs[t] + 1 >= L.firstTo ? ". Spiel gewonnen, " : ". Leg für ") + who;
  }
  // Leg- und Spielgewinn wird immer gefeiert, Überworfen immer nüchtern gesagt
  function sayVisit(L, bust) {
    var sum = visitSum(L), won = !bust && L.rest[L.turn] === sum;
    say(visitText(L, bust), bust ? 0 : won ? Math.max(sum, 140) : sum, bust ? ["bust"].concat(joke(/^b\d/, .5)) : won ? [sum, L.legs[L.turn] + 1 >= L.firstTo ? "win" : "leg"] : [sum].concat(sum === 26 ? joke(K26, .7) : sum < 26 && L.darts.length === 3 ? joke(/^j\d/, sum < 10 ? .8 : .5) : []));
  }
  function endVisit(bust, quiet) {
    var L = cur(), t = L.turn, sum = visitSum(L), who = L.names[t];
    if (!L.darts.length) snapshot(L);
    if (!quiet) sayVisit(L, bust);
    L.stats[t].visits++;
    var st = L.stats[t];
    function inc(k) { st[k] = (st[k] || 0) + 1; }
    L.darts.forEach(function (d) {
      if (d.n === 20) inc("n20");
      if (d.n === 20 && d.m === 3) inc("t20");
      if (d.n === 25 && d.m === 2) inc("bull");
      if (d.n === 0) inc("miss");
    });
    L.ld = L.ld || [0, 0]; L.ld[t] += L.darts.length;
    if (bust) inc("busts");
    else {
      if (sum > (st.hi || 0)) st.hi = sum;
      if (sum === 180) inc("n180");
      if (sum >= 100) inc("tons");
      if (sum === 26) inc("n26");
      if (L.rest[t] - sum === 0) {
        if (sum > (st.co || 0)) st.co = sum;
        if (!st.leg || L.ld[t] < st.leg) st.leg = L.ld[t];
        L.ld = [0, 0];
      }
    }
    var lbl = L.darts.map(dLabel).join(" ");
    if (bust) {
      L.last[t] = "Bust (" + lbl + ")";
      note = { t: "Überworfen! " + who + " bleibt auf " + L.rest[t] + "." + (lDouble(L) && L.rest[t] - sum === 0 ? " Der letzte Dart muss ein Doppel sein." : ""), ok: false };
      L.turn = 1 - t;
    } else {
      L.stats[t].pts += sum; L.rest[t] -= sum; L.last[t] = (lbl || "0") + " = " + sum;
      if (L.rest[t] === 0) {
        L.legs[t]++;
        if (L.legs[t] >= L.firstTo) { L.done = true; if (L.kind !== "single") S.liveId = null; note = { t: who + " checkt " + sum + " und gewinnt!", ok: true }; }
        else {
          L.starter = 1 - L.starter; L.turn = L.starter; L.rest = [lStart(L), lStart(L)]; L.last = [null, null];
          note = { t: who + " checkt " + sum + ". Leg " + L.legs[0] + ":" + L.legs[1] + ", " + L.names[L.starter] + " wirft an.", ok: true };
        }
        writeResult(L);
      } else L.turn = 1 - t;
    }
    L.darts = []; L.mod = 1;
    keepStats(L); bump();
    save(); render();
  }
  // Wurfstatistik pro Turnierspiel, damit sie über alle Spiele zusammengezählt werden kann
  function keepStats(L) {
    if (L.kind === "single" || !L.stats) return;
    S.stats = S.stats || {};
    S.stats[L.id] = { a: L.a, b: L.b, s: L.stats };
  }
  // ⌫: letzten Dart löschen; ist die Aufnahme leer, die vorige Aufnahme zurücknehmen.
  function back() {
    var L = cur(); if (!L) return;
    if (L.darts.length) {
      L.darts.pop(); byHand = true;
      if (!L.darts.length) L.hist.pop();
      note = null; save(); return render();
    }
    if (!L.hist.length) return;
    var h = L.hist, prev = h.pop(); prev.hist = h; prev.open = true; prev.darts = prev.darts || [];
    setCur(prev); writeResult(prev); keepStats(prev); note = { t: "Letzte Aufnahme zurückgenommen.", ok: true }; bump();
    save(); render();
  }

  var NET_KEY = "dart-turnier-verbindung", net = null, hub = null, far = null, board = null, boardQR = false, boardPick = -1, boardM = 1, boardN = 0, chips = "", beat = null, awake = null, byHand = false, bySeen = 0;
  // ---------- Kamera-Erkennung ----------
  // Die Kamera schreibt in dieselbe Aufnahme (L.darts) wie die Tasten. Abgeschlossen wird erst,
  // wenn die Darts gezogen sind, damit man falsch Erkanntes vorher korrigieren kann.
  var lastSum = 0, cam = DartCamera(role === "cam" ? farApi() : {
    esc: esc, label: dLabel, say: say, canSpeak: canTalk,
    voiceOn: function () { return voice; }, voice: toggleVoice,
    state: function () {
      var L = cur(); if (!L || !L.open) return null;
      var v = verdict(L); return { names: L.names, legs: L.legs, rest: L.rest, turn: L.turn, done: L.done, darts: L.darts, sum: visitSum(L), end: !L.done && v.end, bust: v.bust, won: v.won, note: note && note.t };
    },
    add: function (d) { var L = cur(); if (L.done || L.darts.length > 2) return; if (!L.darts.length) snapshot(L); L.darts.push(d); note = null; save(); render(); },
    set: function (i, d) { var L = cur(); if (L.done) return; if (!L.darts.length) snapshot(L); L.darts[i] = d; note = null; save(); render(); },
    remove: function (i) { var L = cur(); L.darts.splice(i, 1); if (!L.darts.length) L.hist.pop(); save(); render(); },
    announce: function () { var L = cur(); sayVisit(L, verdict(L).bust); },
    commit: function () { var L = cur(); lastSum = visitSum(L); endVisit(verdict(L).bust, true); },
    saySum: function () { say(lastSum, lastSum, [lastSum]); },
    back: back, closed: render,
    share: saveFile
  });
  // ---------- Mehrere Geräte ----------
  // Senden, sobald sich etwas ändert, und sonst alle 2 Sekunden: so darf eine Nachricht verloren gehen
  function beacon(make, key) {
    var last = "", at = 0;
    return setInterval(function () { if (!net) return; var k = key(), t = Date.now(); if (k !== last || t - at > 2000) { last = k; at = t; net.send(make()); } }, 150);
  }
  function keepAwake() { try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (w) { awake = w; })["catch"](function () {}); } catch (e) {} }
  function brief(L) { var v = verdict(L); return { names: L.names, legs: L.legs, rest: L.rest, turn: L.turn, done: L.done, darts: L.darts.map(function (d) { return { m: d.m, n: d.n }; }), sum: visitSum(L), end: !L.done && v.end, bust: v.bust, won: v.won, note: note && note.t }; }

  // Anzeige: hält den Spielstand, zeigt alles groß und wertet die Meldungen der Kameras aus
  function openBoard() {
    if (board) return;
    var k = null; try { k = localStorage.getItem(NET_KEY); } catch (e) {}
    if (!/^[\w-]{22}$/.test(k || "")) { k = DartNet.newKey(); try { localStorage.setItem(NET_KEY, k); } catch (e) {} }
    board = k; boardQR = false; boardPick = -1; byHand = cur().darts.length > 0; bySeen = 0; // schon Getipptes behalten
    hub = DartHub({
      state: function () { var L = cur(); return L && L.open ? brief(L) : null; },
      show: showDarts, announce: function () { var L = cur(); sayVisit(L, verdict(L).bust); },
      commit: function (said) { endVisit(verdict(cur()).bust, said); },
      ready: function () { say("Bereit", 0, ["ready"]); note = { t: "Bereit. Wirf!", ok: true }; render(); }, changed: boardCams
    });
    net = DartNet(k, "h", function (m) { if (m.t === "c") hub.receive(m); }, boardCams);
    function msg() { var L = cur(); return { t: "h", v: hub.visit(), s: L && L.open ? brief(L) : null }; }
    beat = beacon(msg, function () { return JSON.stringify(msg()); }); keepAwake(); render();
  }
  function closeBoard() {
    if (!board) return;
    clearInterval(beat); hub.stop(); net.close(); hub = net = null; board = null; chips = ""; flights = []; leaving = null; if (awake) try { awake.release(); } catch (e) {} awake = null;
  }
  function bump() { byHand = false; bySeen = 0; boardPick = -1; if (hub) hub.next(); }
  // Gemeldete Darts übernehmen. Nach einer Korrektur von Hand kommen nur noch neue dazu.
  function showDarts(list) {
    var L = cur(); if (!L || L.done) return;
    var had = L.darts.length, from = byHand ? bySeen : 0;
    if (!had && list.length > from) snapshot(L);
    if (!byHand) L.darts = [];
    for (var i = from; i < list.length && !verdict(L).end; i++) L.darts.push(list[i]);
    if (had && !L.darts.length) L.hist.pop();
    bySeen = Math.max(bySeen, list.length); if (L.darts.length) note = null; save(); render();
  }
  function camUrl() { return location.href.split("#")[0] + "#kamera=" + board; }
  function camChips() {
    var l = hub.cams();
    return (net.up() ? "" : '<span class="chip bad">Verbinde …</span>') + l.map(function (c, i) {
      return '<span class="chip' + (c.run && !c.warn ? c.ready ? " ok" : "" : " bad") + '">📷 ' + (i + 1) + " " + (c.run ? c.warn ? esc(c.msg) : c.ready ? "bereit" : "läuft" : "wird ausgerichtet") + "</span>";
    }).join("");
  }
  // Nur die Kamera-Anzeige tauschen: ein ganzer Neuaufbau würde einen Fingertipp mitten drin verschlucken
  function boardCams() {
    if (!hub || !net) return;
    var n = hub.cams().length, h = camChips(); if (n !== boardN) { if (n > boardN) boardQR = false; boardN = n; chips = h; return render(); }
    if (h !== chips) { chips = h; var el = document.getElementById("bd-cams"); if (el) el.innerHTML = h; }
  }
  // Wohin auf der Scheibe (SVG-Einheiten, Doppelring außen = 100)? Von Hand Eingetipptes hat keine Stelle: Mitte des Feldes.
  function dartSpot(d, i) {
    var x, y, r, a;
    if (d.x != null) {
      x = d.x / 1.7; y = d.y / 1.7; r = Math.sqrt(x * x + y * y);
      if (r > 116) { x *= 116 / r; y *= 116 / r; }
      return [x, y];
    }
    r = d.n === 0 ? 113 : d.n === 25 ? (d.m === 2 ? 0 : 6.5) : d.m === 3 ? 60.5 : d.m === 2 ? 97.5 : 79;
    // Mehrere im selben Feld nebeneinander statt übereinander
    a = (d.n && d.n < 25 ? BOARD_NUMS.indexOf(d.n) * 18 : d.n ? 0 : 27) + (d.n === 25 ? i * 120 : (i - 1) * 4); a *= Math.PI / 180;
    return [r * Math.sin(a) + (r ? 0 : (i - 1) * 1.2), -r * Math.cos(a)];
  }
  function dartField(d) {
    if (!d.n) return "";
    if (d.n === 25) return d.m === 2 ? '<circle r="3.7"' : '<circle r="9.4"';
    var a = BOARD_NUMS.indexOf(d.n) * 18 - 99, r = d.m === 3 ? [58, 63] : d.m === 2 ? [95, 100] : d.x != null && d.x * d.x + d.y * d.y < 99 * 99 ? [9.4, 58] : [63, 95];
    return '<path d="' + sector(r[0], r[1], a, a + 18) + '"';
  }
  // Darts fliegen in ihr Feld. render() baut alles neu auf, deshalb merkt sich „flights“, wann jeder Dart losflog;
  // die negative Verzögerung setzt die Animation genau dort fort, wo sie war.
  var flights = [], leaving = null;
  function flyDarts(L) {
    var now = Date.now(), glow = "", out = "";
    if (!L.darts.length && flights.length) leaving = { t: now, darts: flights.map(function (f) { return f.d; }) };
    flights.length = Math.min(flights.length, L.darts.length);
    L.darts.forEach(function (d, i) {
      var f = flights[i], k = d.m + "x" + d.n;
      // Neuer Dart oder später korrigiert: (nochmal) fliegen. Eine schnelle Korrektur der zweiten Kamera lenkt nur um.
      if (!f || (f.k !== k && now - f.t > 450)) f = flights[i] = { t: Math.max(now, i && flights[i - 1].t + 250) };
      f.k = k; f.d = d;
      var delay = ";-webkit-animation-delay:" + (f.t - now) + "ms;animation-delay:" + (f.t - now) + 'ms"', w = dartField(d);
      if (w) glow += w + ' class="fd-glow" style="' + delay.slice(1) + "/>";
      out += dartPic(d, i, "fd-fly", delay.slice(1));
    });
    if (L.darts.length || (leaving && now - leaving.t > 700)) leaving = null;
    if (leaving) leaving.darts.forEach(function (d, i) { out += dartPic(d, i, "fd-out", "animation-delay:" + (leaving.t - now) + 'ms"'); });
    return '<g class="fd">' + glow + out + "</g>";
  }
  // Pfeil mit der Spitze im Nullpunkt, Flight nach rechts unten
  function dartPic(d, i, cls, delay) {
    var p = dartSpot(d, i);
    return '<g transform="translate(' + p[0].toFixed(1) + " " + p[1].toFixed(1) + ')"><g class="fd-sh ' + cls + '-sh" style="' + delay + '><path d="M0 0L37 30" stroke="#000" stroke-width="4.5" stroke-linecap="round"/></g><g class="' + cls + '" style="' + delay + '><g transform="scale(1.25)"><g transform="rotate(56)">' +
      '<path d="M0 0L9 -.7V.7Z" fill="#e8e8e8"/><rect x="8" y="-2" width="15" height="4" rx="1.6" fill="#c9a24a" stroke="#4d3a10" stroke-width=".6"/><path d="M11 -2V2M14 -2V2M17 -2V2M20 -2V2" stroke="#4d3a10" stroke-width=".7"/><rect x="23" y="-1.1" width="10" height="2.2" fill="#222"/>' +
      '<path d="M30 0L36 -7H47L44 0L47 7H36Z" fill="#d0232f" stroke="#fff" stroke-width=".9"/></g>' +
      '<circle cx="22.4" cy="33.2" r="6" fill="' + (d.u ? "#ffc83c" : "#5aff96") + '" stroke="#000" stroke-width="1"/><text x="22.4" y="33.4" font-size="9" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="sans-serif">' + (i + 1) + "</text></g></g></g>";
  }
  function renderBoard(L, title, T) {
    var n = hub.cams().length, sum = visitSum(L), dbl = lDouble(L), h, i;
    h = '<div class="ov bd" role="dialog" aria-modal="true" aria-label="Anzeige"><div class="bd-in"><div class="bd-head"><div class="eyebrow">' + title + " · " + esc(L.mode) + " · First to " + L.firstTo + '</div><div class="bd-cams" id="bd-cams">' + (chips = camChips()) + "</div>" +
      '<button class="x snd" id="c-voice" aria-label="Ansager">' + (voice ? "🔊" : "🔇") + '</button><button class="x" id="bd-qr" aria-pressed="' + boardQR + '" aria-label="Kamera verbinden">📷</button><button class="x" id="bd-close" aria-label="Anzeige schließen">✕</button></div>';
    if (!n || boardQR) {
      var q = qrcode(0, "M"), u = camUrl(); q.addData(u); q.make();
      h += '<div class="bd-join"><div class="qrbox">' + q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }) + '</div><div class="bd-how"><h2>Kamera verbinden</h2><ol><li>Scanne den Code mit einem oder zwei Handys.</li><li>Tippe dort auf „Kamera starten“.</li><li>Stell ein Handy links und eins rechts von der Scheibe auf, jeweils schräg (etwa 30–45°).</li></ol><p>Dieses Gerät zeigt alles an und sagt die Punkte an.</p>' +
        '<button class="btn" id="bd-copy">Link kopieren</button> ' + (n ? '<button class="btn primary" id="bd-go">Fertig</button>' : "") + "</div></div>";
      return h + "</div></div>" + renderVoice();
    }
    h += '<div class="bd-main"><div class="bd-duel">' + [0, 1].map(function (i) {
      var st = L.stats[i], on = !L.done && L.turn === i, rest = L.rest[i] - (on && !verdict(L).bust ? sum : 0), co = L.done ? null : checkout(rest, on ? 3 - L.darts.length : 3, dbl), dots = "";
      for (var k = 0; k < L.firstTo; k++) dots += '<i class="' + (k < L.legs[i] ? "f" : "") + '"></i>';
      return '<div class="bd-pl' + (on ? " on" : "") + '"><div class="bd-who">' + (L.kind === "match" ? av(i ? L.b : L.a) : "") + '<span class="nm">' + esc(L.names[i]) + '</span><span class="dots" aria-label="' + L.legs[i] + legWord(L.legs[i]) + '">' + dots + '</span></div><div class="bd-rest">' + rest + '</div><div class="bd-co">' + (co ? co.map(function (d) { return d.m === 1 && d.n !== 25 ? "S" + d.n : dLabel(d); }).join(" ") : "&nbsp;") + '</div><div class="bd-sm">Ø ' + (st.visits ? (st.pts / st.visits).toFixed(1) : "–") + (L.last[i] ? " · " + esc(L.last[i]) : "") + "</div></div>";
    }).join("") + '</div><div class="bd-map">' + BOARD_SVG.replace("</svg>", flyDarts(L) + "</svg>") + "</div></div>";
    if (L.done) {
      var wi = L.legs[0] > L.legs[1] ? 0 : 1, nx = L.kind === "single" ? null : T.all.filter(function (x) { return x.playable; })[0];
      h += '<div class="wonbox"><span class="eyebrow">Sieger</span><strong>' + esc(L.names[wi]) + "</strong><span>" + L.legs[wi] + ":" + L.legs[1 - wi] + " gegen " + esc(L.names[1 - wi]) + '</span></div><div class="bd-foot"><button class="btn" id="c-back">Rückgängig</button>' +
        (L.kind === "single" ? '<button class="btn primary" id="s-rematch">▶ Revanche</button>' : nx ? '<button class="btn primary" data-next="' + nx.id + '">▶ Nächstes Spiel: ' + esc(nameOf(nx.a)) + " – " + esc(nameOf(nx.b)) + "</button>" : "") + '<button class="btn" id="c-done">' + (L.kind === "single" ? "Neues Spiel" : "Zum Turnierplan") + "</button></div>";
    } else if (boardPick >= 0) {
      h += '<div class="bd-pad"><div class="mods">' + [[1, "Single"], [2, "Double"], [3, "Triple"]].map(function (x) { return '<button data-bm="' + x[0] + '" aria-pressed="' + (boardM === x[0]) + '">' + x[1] + "</button>"; }).join("") + '</div><div class="pad">' +
        range(20, 1).map(function (n) { return '<button data-bn="' + n + '">' + (boardM === 3 ? "T" : boardM === 2 ? "D" : "") + n + "</button>"; }).join("") + '<button data-bn="25"' + (boardM === 3 ? " disabled" : "") + ">" + (boardM === 2 ? "Bull" : "25") + '</button><button data-bn="0">0</button><button id="bd-del"' + (L.darts[boardPick] ? "" : " disabled") + '>Löschen</button><button id="bd-no">Abbruch</button></div></div>';
    } else {
      var v = verdict(L);
      h += '<div class="bd-visit">' + [0, 1, 2].map(function (i) { var d = L.darts[i]; return '<button class="bd-slot' + (d ? " f" + (d.u ? " u" : "") : "") + '" data-bs="' + i + '" aria-label="Dart ' + (i + 1) + ' ändern">' + (d ? dLabel(d) + (d.u ? "<small>unsicher</small>" : "") : "Dart " + (i + 1)) + "</button>"; }).join("") + '<span class="bd-sum">' + (v.bust ? "Bust" : sum) + "</span></div>" +
        '<div class="msg' + (note && note.ok ? " ok" : "") + '" aria-live="polite">' + (v.end ? "Darts ziehen. Falsch erkannt? Feld antippen." : note ? esc(note.t) : "") + '</div><div class="bd-foot"><button class="btn" id="c-back"' + (L.darts.length || L.hist.length ? "" : " disabled") + '>Zurück</button><button class="btn primary" id="bd-ok">Fertig</button></div>';
    }
    return h + "</div></div>" + renderVoice();
  }
  function boardSet(d) {
    var L = cur(), i = Math.min(boardPick, L.darts.length); boardPick = -1; byHand = true;
    if (d) { if (!L.darts.length) snapshot(L); L.darts[i] = d; } else if (i < L.darts.length) { L.darts.splice(i, 1); if (!L.darts.length) L.hist.pop(); }
    hub.again(); note = null; save(); render();
  }

  // Kamera-Handy: zählt für sich und meldet seine Darts. „v“ ist die Nummer der Aufnahme.
  function farApi() {
    var R = far = { v: 0, mine: [], old: null, s: null, last: null, at: 0 };
    function same() { return R.last && R.last.v === R.v ? R.last.s : null; }
    function nothing() {}
    function pack(e, t) { return e && { v: e.v, d: e.d.map(function (d) { return { m: d.m, n: d.n, x: d.x, y: d.y, v: d.v, lead: d.lead, ux: d.ux, uy: d.uy, alt: d.alt, sure: d.sure, age: t - d.at }; }) }; }
    R.start = function () {
      cam.open(); if (net) return;
      function msg(bye) { var s = cam.status(), t = Date.now(); return { t: "c", cur: pack({ v: R.v, d: R.mine }, t), old: pack(R.old, t), run: s.run, ready: s.ready, msg: s.msg, warn: s.warn, bye: bye }; }
      net = DartNet(camKey, "c" + Math.random().toString(36).slice(2, 10), function (m) {
        if (m.t !== "h") return;
        R.at = Date.now(); R.s = m.s;
        if (m.v > R.v) { cam.sync(true); R.v = m.v; R.mine = []; }
        if (m.v === R.v) R.last = m;
        cam.sync(false);
      }, function () { cam.sync(false); });
      beat = beacon(msg, function () { var s = cam.status(); return JSON.stringify([R.v, R.mine.length, s]); });
      R.stop = function () { net.send(msg(true)); clearInterval(beat); var n = net; net = null; setTimeout(function () { n.close(); }, 600); };
    };
    return {
      remote: true, esc: esc, label: dLabel, say: nothing, canSpeak: false, voiceOn: nothing, voice: nothing, set: nothing, remove: nothing, announce: nothing, saySum: nothing, back: nothing, share: saveFile,
      closed: function () { if (R.stop) R.stop(); render(); },
      alert: function () { return !net || !net.up() ? "Keine Verbindung. Ist das Handy im Internet?" : Date.now() - R.at > 7000 ? "Warte auf die Anzeige. Ist sie dort noch offen?" : ""; },
      truth: function () { var s = same(); return s && s.darts.length ? { darts: s.darts, fixed: s.darts.map(dLabel).join() !== R.mine.map(dLabel).join() } : null; },
      state: function () {
        var s = R.s, now = same(); if (!s) return { names: ["Anzeige", "wird gesucht"], legs: ["", ""], rest: [0, 0], turn: 0, done: true, darts: R.mine, sum: 0, note: "Warte auf die Anzeige …" };
        return { names: s.names, legs: s.legs, rest: s.rest, turn: s.turn, done: s.done, darts: R.mine, sum: now ? now.sum : 0, end: !s.done && (R.mine.length > 2 || !!(now && now.end)), bust: !!(now && now.bust), won: !!(now && now.won), note: s.note };
      },
      add: function (d, f) { if (R.mine.length > 2) return; f.at = Date.now(); R.mine.push(f); },
      commit: function () { R.old = { v: R.v, d: R.mine }; R.v++; R.mine = []; }
    };
  }
  function renderCam() {
    if (!DartNet.supported()) return '<section class="panel"><h1>Kamera</h1><p>Dieser Browser ist zu alt für die Verbindung. Öffne den Link in Safari ab iOS 11 oder in Chrome.</p></section>';
    return '<section class="panel camstart">' + mini() + '<h1>Dieses Handy ist die Kamera</h1><p>Stell es schräg neben die Scheibe (etwa 30–45°), die ganze Scheibe im Bild, ohne Darts. Die Punkte siehst du auf dem anderen Gerät.</p><button class="btn primary big" id="far-start">Kamera starten</button></section>';
  }
  function toggleVoice() {
    voice = !voice; try { localStorage.setItem(VOICE_KEY, voice ? "1" : "0"); } catch (err) {}
    if (voice) { wakeAudio(); say("Ansage an", 0, ["on"]); } else hush();
  }
  function hush() { turnNo++; playing.forEach(function (p) { try { p.stop(); } catch (e) {} }); if (canSpeak) window.speechSynthesis.cancel(); }
  function renderVoice() {
    if (!voicePanel) return "";
    return '<div class="vp" role="dialog" aria-modal="true" aria-label="Ansager"><div class="vp-in"><div class="sheet-head"><h2>Ansager</h2><button class="x" id="v-close" aria-label="Schließen">✕</button></div>' +
      '<button class="vp-b" id="v-off" aria-pressed="' + !voice + '"><b>Aus</b><span>keine Ansage</span></button>' +
      VOICES.map(function (v) { return '<button class="vp-b" data-voice="' + v[0] + '" aria-pressed="' + (voice && who === v[0]) + '"><b>' + v[1] + "</b><span>" + v[2] + "</span></button>"; }).join("") +
      '<button class="vp-b" id="v-fun" aria-pressed="' + fun + '"><b>Lustige Sprüche ' + (fun ? "an" : "aus") + "</b><span>bei schlechten Würfen</span></button>" +
      '<p class="hint">Antippen spielt eine Probe.</p></div></div>';
  }

  var canLink = role === "org" && /^https?:$/.test(location.protocol) && DartNet.supported();
  function renderCounter(T) {
    var L = cur();
    if (!L || !L.open) return "";
    var title;
    if (L.kind === "single") title = "Einzelspiel";
    else {
      var m = T.all.filter(function (x) { return x.id === L.id; })[0];
      if (!m || m.a !== L.a || m.b !== L.b || !L.names) { S.live = null; return ""; }
      title = (m.no ? "Spiel " + m.no + " · " : "") + m.title;
    }
    if (board) return renderBoard(L, title, T);
    var sum = visitSum(L), dbl = lDouble(L);
    var h = '<div class="ov" role="dialog" aria-modal="true" aria-label="Punktezähler"><div class="sheet">';
    h += '<div class="sheet-head"><div class="eyebrow">' + title + " · " + esc(L.mode) + " · First to " + L.firstTo + "</div>" +
      (canTalk ? '<button class="x snd" id="c-voice" aria-pressed="' + voice + '" aria-label="Ansager wählen">' + (voice ? "🔊" : "🔇") + "</button>" : "") +
      (L.done ? "" : '<button class="x" id="c-cam" aria-label="Mit Kamera zählen">📷</button>') +
      (canLink ? '<button class="x" id="c-board" aria-label="Anzeige mit anderen Handys als Kamera">📺</button>' : "") +
      '<button class="x" id="c-close" aria-label="Zähler schließen">✕</button></div>';
    if (freshMatch(L)) {
      h += '<div class="cmode"><span>Ausgebullt – wer beginnt?</span>' + seg("data-first", [[0, esc(L.names[0])], [1, esc(L.names[1])]], L.turn) + "</div>";
    }
    // Vor dem ersten Dart lässt sich der Modus nur für dieses Spiel umstellen
    if (L.kind === "match" && freshMatch(L) && placeMatch(m)) {
      h += '<div class="cmode"><span>Dieses Spiel:</span>' + seg("data-cm", [[301, "301"], [501, "501"], [701, "701"]], lStart(L)) +
        seg("data-cout", [["Single", "Single Out"], ["Double", "Double Out"]], lDouble(L) ? "Double" : "Single") + "</div>";
    }
    h += '<div class="duel">' + [0, 1].map(function (i) {
      var st = L.stats[i], avg = st.visits ? (st.pts / st.visits).toFixed(1) : "–";
      var on = !L.done && L.turn === i, rest = L.rest[i] - (on ? sum : 0);
      var co = L.done ? null : checkout(rest, on ? 3 - L.darts.length : 3, dbl);
      var dots = ""; for (var k = 0; k < L.firstTo; k++) dots += '<i class="' + (k < L.legs[i] ? "f" : "") + '"></i>';
      return '<div class="pl-card' + (on ? " on" : "") + '"><div class="sm"><span class="who">' + (L.kind === "match" ? av(i ? L.b : L.a) : "") + esc(L.names[i]) + '</span><span class="dots" aria-label="' + L.legs[i] + legWord(L.legs[i]) + '">' + dots + "</span></div>" +
        '<div class="rest">' + rest + "</div>" +
        '<div class="co">' + (co ? co.map(function (d) { return d.m === 1 && d.n !== 25 ? "S" + d.n : dLabel(d); }).join(" ") : rest > 0 && rest <= 180 && !L.done ? '<span class="no">kein Finish</span>' : "&nbsp;") + "</div>" +
        '<div class="sm"><span>Ø ' + avg + "</span><span>" + (L.last[i] ? esc(L.last[i]) : "") + "</span></div></div>";
    }).join("") + "</div>";
    h += '<div class="msg' + (note && note.ok ? " ok" : "") + '" aria-live="polite">' + (note ? esc(note.t) : "") + "</div>";
    if (L.done) {
      var wi = L.legs[0] > L.legs[1] ? 0 : 1;
      h += '<div class="wonbox"><span class="eyebrow">Sieger</span><strong>' + esc(L.names[wi]) + "</strong><span>" + L.legs[wi] + ":" + L.legs[1 - wi] + " gegen " + esc(L.names[1 - wi]) + "</span></div>";
      if (L.kind === "single") {
        h += '<button class="btn primary big" id="s-rematch">▶ Revanche</button>';
        h += '<div class="sheet-foot"><button class="btn" id="c-back">Rückgängig</button><button class="btn" id="c-done">Neues Spiel</button><button class="btn" id="home">Start</button></div>';
      } else {
        var nx = T.all.filter(function (x) { return x.playable; })[0];
        if (nx) h += '<button class="btn primary big" data-next="' + nx.id + '">▶ Nächstes Spiel: ' + esc(nameOf(nx.a)) + " – " + esc(nameOf(nx.b)) + "</button>";
        h += '<div class="sheet-foot"><button class="btn" id="c-back">Rückgängig</button><button class="btn" id="c-done">Zum Turnierplan</button></div>';
      }
    } else {
      h += '<div class="visit">' + [0, 1, 2].map(function (i) { return '<span class="slot' + (L.darts[i] ? " f" : "") + '">' + (L.darts[i] ? dLabel(L.darts[i]) : "Dart " + (i + 1)) + "</span>"; }).join("") +
        '<span class="sum">= ' + sum + "</span></div>";
      h += '<div class="mods">' + [[1, "Single"], [2, "Double"], [3, "Triple"]].map(function (x) {
        return '<button data-mod="' + x[0] + '" aria-pressed="' + (L.mod === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>";
      h += '<div class="pad">' + range(20, 1).reverse().map(function (n) {
        return '<button data-dart="' + n + '">' + (L.mod > 1 ? (L.mod === 3 ? "T" : "D") : "") + n + (L.mod > 1 ? "<small>" + L.mod * n + "</small>" : "") + "</button>";
      }).join("") +
        '<button data-dart="25"' + (L.mod === 3 ? " disabled" : "") + ">" + (L.mod === 2 ? "Bull<small>50</small>" : "25") + "</button>" +
        '<button data-dart="0">0<small>Miss</small></button>' +
        '<button id="c-back" aria-label="Letzten Dart löschen"' + (L.darts.length || L.hist.length ? "" : " disabled") + ">⌫</button>" +
        '<button id="c-ok" class="ok">Fertig</button></div>';
    }
    return h + "</div></div>" + renderVoice();
  }

  // ---------- Dartscheibe ----------
  // Echte Segmentfolge im Uhrzeigersinn ab 20 oben; Radien im Verhältnis eines Turnierboards (Doppelring = 100).
  var BOARD_NUMS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  function sector(r1, r2, a0, a1) {
    function pt(r, a) { a = a * Math.PI / 180; return (r * Math.cos(a)).toFixed(2) + " " + (r * Math.sin(a)).toFixed(2); }
    return "M" + pt(r2, a0) + "A" + r2 + " " + r2 + " 0 0 1 " + pt(r2, a1) + "L" + pt(r1, a1) + "A" + r1 + " " + r1 + " 0 0 0 " + pt(r1, a0) + "Z";
  }
  var BOARD_SVG = (function () {
    var p = { dark: "", light: "", red: "", green: "" }, txt = "";
    BOARD_NUMS.forEach(function (n, i) {
      var a0 = i * 18 - 99, a1 = a0 + 18, even = i % 2 === 0;
      p[even ? "dark" : "light"] += sector(9.4, 58, a0, a1) + sector(63, 95, a0, a1);
      p[even ? "red" : "green"] += sector(58, 63, a0, a1) + sector(95, 100, a0, a1);
      var a = (i * 18 - 90) * Math.PI / 180;
      txt += '<text x="' + (110 * Math.cos(a)).toFixed(1) + '" y="' + (110 * Math.sin(a)).toFixed(1) + '">' + n + "</text>";
    });
    return '<svg viewBox="-121 -121 242 242" role="img" aria-label="Dartscheibe"><circle r="121" fill="#141414"/>' +
      '<path fill="#1c1c1c" d="' + p.dark + '"/><path fill="#efe4c6" d="' + p.light + '"/><path fill="#d0232f" d="' + p.red + '"/><path fill="#1d8a4b" d="' + p.green + '"/>' +
      '<circle r="9.4" fill="#1d8a4b"/><circle r="3.7" fill="#d0232f"/>' +
      '<g fill="#f4f4f4" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="13" text-anchor="middle" dominant-baseline="central">' + txt + "</g></svg>";
  })();
  function mini() { return '<span class="mini" aria-hidden="true">' + BOARD_SVG + "</span>"; }

  // ---------- Start & Einzelspiel ----------
  function homeBtn() { return '<button class="btn ghost" id="home">‹ Start</button>'; }
  function renderStart() {
    var tourCta = "Turnier einrichten →";
    if (S.phase === "run" && S.players.length) {
      var T = compute(), real = T.all.filter(function (m) { return !m.bye; });
      tourCta = "Turnier fortsetzen · " + real.filter(function (m) { return m.winner !== TBD; }).length + " von " + real.length + " gespielt →";
    }
    var sl = S.slive, singleCta = sl && !sl.done ? "Spiel fortsetzen · " + esc(sl.names[0]) + " " + sl.legs[0] + ":" + sl.legs[1] + " " + esc(sl.names[1]) + " →" : "Spiel einrichten →";
    return '<section class="hero"><div class="hero-board">' + BOARD_SVG + "</div>" +
      '<div class="hero-text"><div class="eyebrow">Dartabend</div><h1 class="display">Game on.</h1>' +
      "<p>Punkte zählen, Turnier spielen, Plätze ausspielen. Alles auf einem Handy.</p></div></section>" +
      '<div class="choices">' +
      '<button class="choice single" id="go-single"><span class="ico" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="3" class="fill"/></svg></span>' +
        '<span class="eyebrow">1 gegen 1</span><strong>Einzelspiel</strong><span class="desc">501 oder 301, Double oder Single Out. Mit Punktezähler und Checkout-Hilfe.</span><span class="cta">' + singleCta + "</span></button>" +
      '<button class="choice tour" id="go-tour"><span class="ico" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M4 8h12v8H4zM4 32h12v8H4zM16 12h6v24h-6M22 24h8M30 20h14v8H30z"/></svg></span>' +
        '<span class="eyebrow">2 bis 32 Spieler</span><strong>Turnier</strong><span class="desc">K.-o. mit Platzierungsspielen, Spielreihenfolge und Live-Ansicht für alle per QR-Code.</span><span class="cta">' + tourCta + "</span></button>" +
      "</div>";
  }
  function seg(attr, items, val) {
    return '<div class="seg">' + items.map(function (x) { return "<button " + attr + '="' + x[0] + '" aria-pressed="' + (String(x[0]) === String(val)) + '">' + x[1] + "</button>"; }).join("") + "</div>";
  }
  function renderSingle() {
    var c = S.single, sl = S.slive;
    var h = '<header class="head"><div class="board">' + mini() + '<div><div class="eyebrow">1 gegen 1</div><h1>Einzelspiel</h1></div></div><div class="actions">' + homeBtn() + "</div></header>";
    if (sl && !sl.done) h += '<div class="resume"><span>Laufendes Spiel: <b>' + esc(sl.names[0]) + " " + sl.legs[0] + ":" + sl.legs[1] + " " + esc(sl.names[1]) + "</b> · " + esc(sl.mode) + '</span><button class="btn primary" id="s-resume">Fortsetzen</button></div>';
    h += '<section class="panel">';
    h += '<div class="field"><span class="lbl">Spieler</span><div class="duo">' +
      '<input class="txt" id="s0" placeholder="Spieler 1" value="' + esc(c.names[0] || "") + '" autocomplete="off" aria-label="Spieler 1">' +
      '<span class="vsx">vs</span>' +
      '<input class="txt" id="s1" placeholder="Spieler 2" value="' + esc(c.names[1] || "") + '" autocomplete="off" aria-label="Spieler 2"></div></div>';
    h += '<div class="row">' +
      '<div class="field"><span class="lbl">Startpunkte</span>' + seg("data-sscore", [["501", "501"], ["301", "301"]], c.score) + "</div>" +
      '<div class="field"><span class="lbl">Checkout</span>' + seg("data-sout", [["Double", "Double Out"], ["Single", "Single Out"]], c.out) + "</div>" +
      '<div class="field"><span class="lbl">Gewonnen bei</span>' + seg("data-sft", [1, 2, 3, 4, 5].map(function (n) { return [n, n]; }), c.firstTo) + '<span class="hint">First to ' + c.firstTo + legWord(c.firstTo) + "</span></div>" +
      "</div>";
    var nm = [0, 1].map(function (i) { return esc((c.names[i] || "").trim() || "Spieler " + (i + 1)); });
    h += '<div class="field"><span class="lbl">Wer wirft an?</span>' + seg("data-sst", [["0", nm[0]], ["1", nm[1]], ["rnd", "Zufall"]], c.starter) + "</div>";
    h += '<div class="row" style="justify-content:space-between;align-items:center"><span class="hint">' + c.score + " " + c.out + " Out · First to " + c.firstTo + legWord(c.firstTo) +
      '</span><button class="btn primary big" id="s-start">Game on!</button></div>';
    h += "</section>";
    return h + renderCounter(null);
  }

  // ---------- Rendern & Events ----------
  var app = document.getElementById("app");
  // Auf raw.githack.com steckt die Version (Commit) in der Adresse. Gibt es eine neuere,
  // lässt sie sich in der App laden: gleiche Adresse-Herkunft, also bleiben Namen und Fotos erhalten.
  var newVersion = null;
  (function checkUpdate() {
    var m = location.hostname === "raw.githack.com" && location.pathname.match(/^\/([^\/]+)\/([^\/]+)\/([0-9a-f]{40})\/(.*)$/);
    if (!m || !window.XMLHttpRequest) return;
    var x = new XMLHttpRequest();
    x.open("GET", "https://api.github.com/repos/" + m[1] + "/" + m[2] + "/commits/claude/dart-tournament-planner-mnumqy");
    x.onload = function () {
      try {
        var sha = JSON.parse(x.responseText).sha;
        if (sha && sha !== m[3]) { newVersion = "/" + m[1] + "/" + m[2] + "/" + sha + "/" + m[4]; render(); }
      } catch (e) {}
    };
    x.send();
  })();
  function updateBar() {
    if (!newVersion || role !== "org") return "";
    return '<div class="upd"><span>Neue Version der App ist da.</span><button class="btn primary" id="do-update">Jetzt aktualisieren</button></div>';
  }
  function render() {
    var html;
    if (role === "pending") html = '<div class="loading">' + mini() + "<span>Lädt …</span></div>";
    else if (role === "cam") html = renderCam();
    else if (role !== "org") html = S.phase === "run" ? renderRun() : renderSetup();
    else if (S.screen === "single") html = renderSingle();
    else if (S.screen === "tournament") html = S.phase === "run" ? renderRun() : renderSetup();
    else html = renderStart();
    app.innerHTML = updateBar() + html;
    var L = cur(); if (board && !(L && L.open)) closeBoard();
    var ov = showQR || (role === "org" && L && L.open && (S.screen === "single" || (S.screen === "tournament" && S.phase === "run")));
    document.documentElement.style.overflow = ov ? "hidden" : "";
    if (cam.isOpen()) cam.draw();
  }
  function go(screen) { S.screen = screen; showQR = false; note = null; save(); render(); window.scrollTo(0, 0); }

  function setCount(n) {
    n = Math.max(2, Math.min(32, n));
    if (n === S.count) return;
    S.count = n; save(); render();
  }
  function findMatch(id) { return compute().all.filter(function (m) { return m.id === id; })[0]; }

  app.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t || t.disabled) return;
    if (t.id === "home") { if (S.slive && S.slive.done) S.slive = null; return go("start"); }
    if (t.id === "go-single") return go("single");
    if (t.id === "go-tour") return go("tournament");
    if (t.dataset.sscore) { S.single.score = t.dataset.sscore; save(); return render(); }
    if (t.dataset.sout) { S.single.out = t.dataset.sout; save(); return render(); }
    if (t.dataset.sft) { S.single.firstTo = +t.dataset.sft; save(); return render(); }
    if (t.dataset.sst) { S.single.starter = t.dataset.sst; save(); return render(); }
    if (t.id === "s-start") return newSingle();
    if (t.id === "s-resume") { S.slive.open = true; note = null; save(); return render(); }
    if (t.id === "s-rematch") { var fs = S.slive.firstStarter; return newSingle(1 - (fs || 0)); }
    if (t.id === "minus") return setCount(S.count - 1);
    if (t.id === "plus") return setCount(S.count + 1);
    if (t.dataset.n) return setCount(+t.dataset.n);
    if (t.id === "start") return startTournament(false);
    if (t.id === "reset") { S.confirm = true; return render(); }
    if (t.id === "reset-no") { S.confirm = false; return render(); }
    if (t.id === "reset-yes") { S.phase = "setup"; S.results = {}; S.stats = {}; S.live = null; S.liveId = null; S.confirm = false; save(); return render(); }
    if (t.id === "qr") { showQR = true; return render(); }
    if (t.id === "qr-close") { showQR = false; return render(); }
    if (t.id === "share-now") { clearTimeout(pubTimer); pubState = "saving"; renderStatus(); return doPublish(); }
    if (t.id === "copy") {
      var done = function () { t.textContent = "Kopiert ✓"; };
      var sel = function () { var u = document.querySelector(".url"); var r = document.createRange(); r.selectNodeContents(u); var w = getSelection(); w.removeAllRanges(); w.addRange(r); t.textContent = "Link markiert, jetzt kopieren"; };
      try { navigator.clipboard.writeText(shareUrl()).then(done, sel); } catch (err) { sel(); }
      return;
    }
    if (t.id === "redraw") return startTournament(true);
    if (t.id === "do-update" && newVersion) { save(); location.href = newVersion; return; }
    if (t.id === "album-save") return saveAlbum();
    if (t.id === "fx-add") { S.fixed = (S.fixed || []).concat([[-1, -1]]); save(); return render(); }
    if (t.dataset.fxdel) { S.fixed.splice(+t.dataset.fxdel, 1); save(); return render(); }
    if (t.dataset.go) return openCounter(t.dataset.go);
    if (t.dataset.dart) return addDart(+t.dataset.dart);
    if (t.dataset.mod && cur()) { var L = cur(); L.mod = L.mod === +t.dataset.mod ? 1 : +t.dataset.mod; save(); return render(); }
    if (t.id === "c-voice") { voicePanel = true; return render(); }
    if (t.id === "v-close") { voicePanel = false; return render(); }
    if (t.id === "v-off") { if (voice) toggleVoice(); return render(); }
    if (t.id === "v-fun") { fun = !fun; try { localStorage.setItem(FUN_KEY, fun ? "1" : "0"); } catch (err) {} return render(); }
    if (t.dataset.voice != null) { pickVoice(t.dataset.voice); return render(); }
    if (t.id === "far-start") return far.start();
    if (t.id === "c-board") { if (canTalk && !voice) toggleVoice(); return openBoard(); }
    if (board) {
      if (t.id === "bd-close") { closeBoard(); return render(); }
      if (t.id === "bd-qr") { boardQR = !boardQR; return render(); }
      if (t.id === "bd-go") { boardQR = false; return render(); }
      if (t.id === "bd-copy") { try { navigator.clipboard.writeText(camUrl()).then(function () { t.textContent = "Kopiert ✓"; }, function () { window.prompt("Link für die Kamera", camUrl()); }); } catch (err) { window.prompt("Link für die Kamera", camUrl()); } return; }
      if (t.id === "bd-ok") return hub.finish();
      if (t.dataset.bs) { boardPick = +t.dataset.bs; var bd = cur().darts[boardPick]; boardM = bd ? bd.m : 1; return render(); }
      if (t.dataset.bm) { boardM = +t.dataset.bm; return render(); }
      if (t.id === "bd-no") { boardPick = -1; return render(); }
      if (t.id === "bd-del") return boardSet(null);
      if (t.dataset.bn) { var bn = +t.dataset.bn; return boardSet({ m: bn === 0 ? 1 : bn === 25 ? Math.min(boardM, 2) : boardM, n: bn }); }
    }
    if (t.dataset.first && cur() && freshMatch(cur())) {
      var FL = cur(); FL.turn = FL.starter = FL.firstStarter = +t.dataset.first; note = null;
      save(); return render();
    }
    if (t.id === "c-back") return back();
    if ((t.dataset.cm || t.dataset.cout) && cur() && freshMatch(cur()) && placeMatch(findMatch(cur().id))) {
      var CL = cur();
      setMatchMode(CL, t.dataset.cm ? +t.dataset.cm : lStart(CL), t.dataset.cout || (lDouble(CL) ? "Double" : "Single"));
      save(); return render();
    }
    if (t.id === "c-cam") { if (canTalk && !voice) toggleVoice(); return cam.open(); }
    if (t.id === "c-ok") return endVisit(false);
    if (t.id === "c-close") { cur().open = false; if (cur().done) setCur(null); save(); return render(); }
    if (t.id === "c-done") { if (S.screen !== "single") S.liveId = null; setCur(null); note = null; save(); return render(); }
    if (t.dataset.next) { S.live = null; return openCounter(t.dataset.next); }
    if (t.dataset.unphoto) {
      var setup = t.dataset.unphoto.charAt(0) === "s", ui = +t.dataset.unphoto.slice(1);
      var nm = setup ? setupName(ui) : S.players[ui] && S.players[ui].name;
      if (!nm || !window.confirm("Foto von " + nm + " löschen?")) return;
      dropPhoto(nm);
      if (!setup) S.players[ui].photo = null;
      save(); return render();
    }
    if (t.classList.contains("pick")) {
      var m = findMatch(t.dataset.id); if (!m || !m.ready) return;
      var p = m[t.dataset.side];
      var r = m.res || { a: m.a, b: m.b, w: null };
      if (r.w === p) { delete S.results[m.id]; }
      else { r.w = p; S.results[m.id] = r; }
      save(); render();
    }
  });

  app.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "album-load" && t.files && t.files[0]) return loadAlbum(t.files[0]);
    if ((t.dataset.photo != null || t.dataset.pphoto != null) && t.files && t.files[0]) {
      var i = +(t.dataset.photo != null ? t.dataset.photo : t.dataset.pphoto), setup = t.dataset.photo != null;
      return loadPhoto(t.files[0], function (url) {
        if (setup) keepPhoto(setupName(i), url);
        else if (S.players[i]) { S.players[i].photo = url; keepPhoto(S.players[i].name, url); }
        save(); render();
      });
    }
    if (t.classList.contains("legs")) {
      var m = findMatch(t.dataset.id); if (!m || !m.ready) return;
      var r = m.res || { a: m.a, b: m.b, w: null };
      var v = t.value === "" ? null : Math.max(0, Math.min(S.firstTo, parseInt(t.value, 10) || 0));
      r["l" + t.dataset.side] = v;
      var la = r.la || 0, lb = r.lb || 0;
      if (la >= S.firstTo && la > lb) r.w = m.a;
      else if (lb >= S.firstTo && lb > la) r.w = m.b;
      S.results[m.id] = r;
      save(); render();
    }
    if (t.id === "me") { try { localStorage.setItem(ME_KEY, t.value); } catch (err) {} return render(); }
    if (t.id === "mode") { S.mode = t.value; save(); render(); }
    if (t.id === "ft") { S.firstTo = +t.value; save(); }
    if (t.id === "shuffle") { S.shuffle = t.checked; save(); }
    if (t.dataset.fx) { var q = t.dataset.fx.split(":"); cleanFixed()[+q[0]][+q[1]] = +t.value; save(); return render(); }
    if (t.id === "upto") { S.upto = +t.value; S.full = S.upto === 0; save(); render(); }
  });

  app.addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset.i != null) {
      var ni = +t.dataset.i; S.names[ni] = t.value; save();
      [].forEach.call(app.querySelectorAll('[data-fx] option[value="' + ni + '"]'), function (o) { o.textContent = setupName(ni); });
      // Foto passend zum Namen aus dem Album zeigen, ohne die Eingabe zu stören
      var old = t.parentNode.querySelector(".camwrap");
      if (old) { var tmp = document.createElement("div"); tmp.innerHTML = camLabel("data-photo", ni, photoFor(setupName(ni)), setupName(ni)); t.parentNode.replaceChild(tmp.firstChild, old); }
    }
    if (t.id === "tname") { S.name = t.value; save(); }
    if (t.id === "s0" || t.id === "s1") {
      var i = +t.id.slice(1), b = app.querySelector('[data-sst="' + i + '"]');
      S.single.names[i] = t.value; save();
      if (b) b.textContent = t.value.trim() || "Spieler " + (i + 1);
    }
  });
  document.addEventListener("keydown", function (e) {
    if (cam.isOpen()) { if (e.key === "Escape") cam.close(); return; }
    var L = role === "org" ? cur() : null;
    if (L && !showQR && L.open && !L.done && (S.screen === "single" || S.phase === "run")) {
      if (e.key === "Backspace") { e.preventDefault(); return back(); }
      if (e.key === "Enter") { e.preventDefault(); return endVisit(false); }
    }
    if (e.key === "Escape" && voicePanel) { voicePanel = false; return render(); }
    if (e.key === "Escape" && showQR) { showQR = false; return render(); }
    if (e.key === "Escape" && L && L.open) { L.open = false; save(); return render(); }
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.i != null) {
      var nx = document.getElementById("n" + (+e.target.dataset.i + 1));
      if (nx) nx.focus(); else document.getElementById("start").focus();
    }
  });

  // Ton darf erst nach einer Berührung starten
  document.addEventListener("visibilitychange", function () { if (board && !document.hidden) keepAwake(); });
  document.addEventListener("click", wakeAudio, true); document.addEventListener("touchend", wakeAudio, true);

  render();
})();
