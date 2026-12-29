# Dart-Turnierplan

Kleine Web-App für den Dartabend. Auf dem Startbildschirm wählt man **Einzelspiel** (1 gegen 1 mit Punktezähler, 501/301, Double/Single Out, First to X, Anwurf, Revanche) oder **Turnier**.

- Automatischer Turnierbaum (2–32 Spieler); jede Runde paart alle, bei ungerader Zahl hat genau ein Spieler spielfrei (nie zweimal hintereinander)
- Paarungen werden optional ausgelost
- „Jetzt dran“ zeigt alle Spiele, die gerade gespielt werden können
- Sieger per Tippen oder über die Legs (First to X) eintragen
- Viertelfinale, Halbfinale, Finale und Platzierungsspiele (Platz 3, 5–8, 7 …) ergeben sich automatisch; wählbar: bis Platz 4, bis Platz 8 (Rest teilt sich z. B. Platz 9–15) oder alle Plätze
- Kleine Statistik unter den Platzierungen (aus dem Punktezähler): meiste 20er, bester Schnitt, höchste Aufnahme
- Ab und zu ein lustiger Fakt, wenn ein Spieler etwas hat, was sonst keiner hat (180, Bull, Triple 20, Freilos, weiße Weste, schnellstes Leg …)
- Fotos pro Spieler (Kamera oder Mediathek), werden nach Namen auf dem Gerät gespeichert und beim nächsten Turnier automatisch wieder genommen; mit × wieder löschbar
- Fotos als Datei sichern und wieder laden (für ein anderes Gerät oder zur Sicherheit)
- Auf raw.githack.com meldet die App selbst, wenn es eine neue Version gibt, und lädt sie mit einem Tipp – Namen, Fotos und Turnier bleiben erhalten
- Feste Paarungen für Runde 1 (optional, auch wer das Freilos bekommt); der Rest wird ausgelost
- Bei den Platzierungsspielen (Finale, Spiel um Platz …) im Zähler 301/501/701 und Single/Double Out wählbar, solange noch kein Dart geworfen ist
- Vor dem ersten Dart wählbar, wer nach dem Ausbullen beginnt; auf Wunsch sagt der Zähler jede Aufnahme laut an (Lautsprecher-Knopf), je höher die Punktzahl, desto lauter und aufgeregter (`stimme.bin`: Männerstimme, erzeugt mit Piper und den freien Thorsten-Voice-Modellen, CC0; ohne diese Datei spricht das Gerät selbst)
- Kamera-Erkennung (Beta, 📷 im Zähler): Handy schräg (30–45°) von der Seite vor die Scheibe stellen, die Scheibe wird von allein gefunden (4 Punkte zum Nachziehen als Notlösung). Darts werden erkannt, die Summe angesagt und eingetragen, sobald alle Darts gezogen sind; Darts per Tippen korrigierbar. Hände im Bild zählen nicht. Wackeln wird ausgeglichen (die Scheibe wird in jedem Bild verfolgt), das Handy darf also leicht bewegt oder angestoßen werden. Sobald die Scheibe gefunden ist, geht es von allein los. „Bereit“ wird angesagt, sobald geworfen werden darf. Alles läuft auf dem Gerät, Bilder verlassen es nur über „Testbilder“. Bisher nur mit künstlich eingezeichneten Darts gemessen
- Punktezähler für 501/301 (Double oder Single Out): Dart für Dart eingeben (Single/Double/Triple), Aufnahme wird automatisch summiert, Rest und Checkout-Vorschlag live, Überwerfen-Erkennung, Legs, Schnitt, Rückgängig; passt ohne Scrollen auf einen Handybildschirm
- Spielreihenfolge: alle offenen Spiele der Reihe nach (läuft / als Nächstes / bereit / wartet), gespielte Spiele aufklappbar
- QR-Code für alle: Freunde scannen ihn, wählen ihren Namen und sehen live, wann sie dran sind, gegen wen und wie weit sie sind
- Als claude.ai-Artifact veröffentlicht sich die Seite nach jeder Ergebnisänderung selbst neu (Capability `artifact`), alle offenen Ansichten laden automatisch nach; nur Bearbeiter dürfen eintragen, alle anderen sehen eine Live-Ansicht
- Zählerstand und Entwürfe bleiben im Browser des Organisators (localStorage)

Einfach `index.html` im Browser öffnen.

Quellcode liegt in `src/page.html` (Markup + CSS), `src/vision.js` (Bilderkennung), `src/camera.js` (Kamera-Ansicht) und `src/app.js`. `./build.sh` erzeugt daraus `index.html` und `dist/artifact.html`.
