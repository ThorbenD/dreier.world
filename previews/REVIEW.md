# Review: 10 design previews

Stand: 2026-12-26 · Basis: `design-previews` @ 970b8b5, Nachprüfung nach Fixes @ f110249 · Prüfer: Review-/Galerie-Worker (Task 8)

Geprüft gegen Spec-Abschnitte 2 und 3 (`.claude/docs/specs/2026-12-23-design-previews-design.md`): Anti-Ziele, paarweise Unterschiedlichkeit, Kontrast, Responsivität, Umschalter, Konsole, Fokus, reduzierte Bewegung.

## Was gelaufen ist

| Prüfung | Wie | Ergebnis |
|---|---|---|
| `npm run check:preview` für alle 10 | Playwright über `file://` und lokalen Server: Konsole, externe Requests, Umschalter, Persistenz, `?lang/?theme`, `undefined`/`null`, Hinweis „Beispielinhalt“, 375 px DE ohne Querscrollen, axe `wcag2a/wcag2aa` hell und dunkel, Schriften + Lizenz | 10 × PASS vor den Fixes und erneut 10 × PASS nach den Fixes |
| 768 px | eigene Probe: alle 4 Seiten, DE, hell und dunkel, `scrollWidth > clientWidth` | 0 Befunde |
| Sichtbarer Tastaturfokus | eigene Probe: Tab durch alle fokussierbaren Elemente aller 40 Seiten, hell und dunkel; Outline oder Box-Shadow am fokussierten Element | 0 echte Befunde. 09 meldet Kacheln ohne eigene Outline: die Outline liegt per `.tile:focus-within` auf der Kachel und ist sichtbar (kein Mangel) |
| `prefers-reduced-motion` | eigene Probe: `document.getAnimations()` laufend nach Load mit `reducedMotion: reduce` | 0 laufende Animationen auf allen 40 Seiten |
| Sichtprüfung | Screenshots 1440 und 375 px, hell und dunkel (EN), dazu DE-Stichproben aller Seiten; Thumbnails in `assets/thumbs/` | siehe pro Vorschau |
| Übersichtsseite `index.html` | eigene Probe: `file://` und http, 375/768/1440, hell und dunkel, axe, externe Requests, 404, kaputte Bilder, Links, Umschalter | PASS |

Screenshots: `assets/thumbs/NN-<slug>-{desk|phone}-{light|dark}.jpg` (Startseite, 1440 bzw. 375 px, EN). Die 32 Checker-Screenshots je Vorschau liegen git-ignoriert in `tools/previews/out/`.

## Ergebnis pro Vorschau

**01 Ledger (Skala 1).** Ruhig, präzise, eindeutig Kontobuch: echte Tabellen, rote Doppellinie, „Balance“-Kasten im Hero. Kein Broschüren-Blau, die rote Tinte und die Ich-Form halten es warm. Keine Mängel.

**02 Correspondence (2).** Sehr luftig, eine Briefspalte mit „Re:“-Randspalte und Unterschrift; das blindgeprägte Monogramm ist subtil, aber erkennbar. Wirkt am stärksten „Private Banking“, ohne altmodisch zu kippen. Keine Mängel.

**03 Drawing Sheet (3).** Starke, eigenständige Signatur; die Blaupause im Dunkelmodus ist die überzeugendste Dunkelvariante der zehn. Mangel 1 (375 px, siehe unten).

**04 Intaglio (4).** Guilloché-Rosette und Mikroschrift-Rahmen wirken nach Sicherheitsdruck, nicht nach Coin-Kitsch; die Linien bleiben einfarbig und dünn. Die Headline liegt auf der Rosette und ist in beiden Modi gut lesbar. Rosette zeichnet sich einmal beim Laden (auch mit `?lang/?theme`), mit reduzierter Bewegung statisch. Keine Mängel.

**05 Collection (5).** Museumsschild mit Inventarnummer ist klar und unverwechselbar; Startseite gut. Mangel 2 (Projektseite, siehe unten).

**06 Working Paper (6).** Abstract, Abbildung und Randnotizen funktionieren; die Markierung einer Zeile ist ein guter, sparsamer Akzent. Kein LaTeX-Template-Look. Die vier vorschauspezifischen Randnotiz-Texte (EN/DE) außerhalb von `content.js`: **akzeptabel**. Der Kerninhalt (Hero, Projekte, Beiträge, Artikel) ist identisch; auch andere Vorschauen tragen eigene Rahmen-Mikrotexte („Dear reader“ in 02, „History“-Einleitung in 08, „Selected works“-Unterzeile in 05). Die Randnotizen sind die Signatur der Richtung und verschieben den Vergleich nicht.

**07 Whiteboard (7).** Sympathisch und erklärend, ohne Startup-Template; Annotationen sparsam (3–4 pro Seite). Strichanimation läuft einmal beim Laden, ist mit `?lang`/`?theme` und mit reduzierter Bewegung statisch (geprüft): **in Ordnung**. Mangel 3 (Kreis kreuzt Text).

**08 Commit Graph (8).** Commit-Rail mit HEAD-Knoten liest sich als Zeitleiste auch für Nicht-Entwickler; Literata als Fließtext verhindert den Hacker-Look. Keine GitHub-Farben. Keine Mängel.

**09 Hash Patterns (9).** Flache, geometrische Muster in vier ruhigen Farben, kein NFT-Eindruck; Seed bei Hover/Fokus. Fokus über `:focus-within` sichtbar. Keine Mängel.

**10 Node Map (10).** Themengraph mit Listenansicht, keine Glow-/Cyber-Optik. Digital Assets als Amber-Ring (Outline statt Fläche) und der unverschlagwortete Beitrag als gestrichelter, unverbundener Knoten: **akzeptabel**, beides ist eindeutig und in der Legende nachvollziehbar. Gedimmte Knoten unter AA im Auswahlzustand: **Mangel** (4), weil es weiterhin Links mit Text sind; die Ausnahme für inaktive Bedienelemente greift nicht.

## Paarweise Unterschiedlichkeit

Bestätigt. Die zehn Startseiten unterscheiden sich in Schriftgenre, Grundton, Layoutprinzip und Signatur; die nächsten Paare aus `DIRECTIONS.md` halten im Bild:

- 01 vs 02: dichte Tabellen in Caslon gegen eine luftige Briefspalte in Bodoni.
- 01 vs 03: Serifen-Kontobuch gegen Condensed-Sans im Zeichnungsrahmen.
- 06 vs 02: Randnotizen/Abbildungen gegen Bezugszeile/Unterschrift; in der Gesamtwirkung das ähnlichste Paar (beide textgetrieben, weiß), aber klar trennbar.
- 08 vs 10: lineare Zeitachse gegen räumliche Themenkarte.
- 09 vs 04: bunte flache Kacheln gegen feine einfarbige Linienkunst.

Kein Vorschlag kippt in ein Anti-Ziel: kein Neon/Matrix, kein Corporate-Blau, kein Fließtext in Monospace, kein erkennbares Template.

## Mängel

An den Orchestrator gemeldet am 2026-12-26 (Nachricht „Review defects“), dort an die Builder verteilt.

| # | Ordner | Mangel | Erwartete Behebung | Status |
|---|---|---|---|---|
| 1 | 03-drawing-sheet, alle Seiten, 375 px | Schriftfeld füllt den ersten Handy-Bildschirm (ca. 500 px), bevor der Name erscheint; Sheets-Liste und Seitennavigation doppelt | Schriftfeld unter ca. 600 px auf höchstens ca. 300 px verdichten (Subject-Zeile weg, Sprache/Modus/Set in eine Zeile, Navigation zusammenführen); Desktop unverändert | behoben (4e47b86): Schriftfeld ca. 265 px, Subject-Zeile und doppelte Seitennavigation auf dem Handy ausgeblendet |
| 2 | 05-collection/projects.html, 1440 px | Stücke 2 und 3 in sehr schmalen Spalten (Schild ca. 160–190 px), Silbentrennung fast jede Zeile, „Dokumenten / prüfung“ ohne Trennstrich, Stück 3 ragt über den rechten Inhaltsrand (1338 statt 1320 px) | Mindestbreite für Stücke und Schilder (ca. 260 px), alles innerhalb der Inhaltsbreite, keine Wortbrüche ohne Trennstrich | behoben (d1ee676): Stücke breiter, alle innerhalb der Inhaltsbreite, „Dokumentenprüfung“ ungebrochen |
| 3 | 07-whiteboard/index.html | Handgezeichneter Kreis um den aktuellen Fokus kreuzt die ersten Buchstaben („Writing“, „Testfälle“); Notiz „current focus“ sitzt auf der Trennlinie | Kreis aus der Textbox bemessen oder Padding, Strich kreuzt keine Glyphen; Notiz von der Linie nehmen | behoben (2244d24): Kreis umschließt den Text, Notiz unter der Linie |
| 4 | 10-node-map/index.html, Themenauswahl | Nicht passende Knoten inkl. Text mit `opacity: .28` (ca. 1,5:1), weiterhin Links in Tab-Reihenfolge → WCAG 1.4.3 | Nur Kanten und Knotenformen dimmen, Labels mindestens in `muted` (AA) | behoben (8247c09): Labels bleiben lesbar, nur Formen und Kanten gedimmt |

Nachfrage des Orchestrators zu 03: Auf dem Handy ist die doppelte Seitennavigation jetzt ausgeblendet; Über mich und Kontakt sind nur noch Abschnitte der Startseite. **Ausreichend**: die Blattliste (Start, Projekte, Artikel, Designsystem) und „Alle zehn Richtungen“ stehen auf allen vier Seiten im Schriftfeld, damit ist jede Seite mit einem Tipp erreichbar, und Über mich/Kontakt liegen eine Seite tiefer auf Start. Für die spätere Website sollte die Navigation Über mich/Kontakt direkt führen.

## Offene Punkte

Keine. Die Prüfungen wurden nach den Fixes vollständig wiederholt (Checker, 768 px, Fokus, reduzierte Bewegung, Sichtprüfung der vier betroffenen Stellen).
