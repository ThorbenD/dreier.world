# dreier.world – 10 Design-System-Vorschauen

Stand: 2026-12-23 · Status: Entwurf zur Freigabe

## 1. Absicht und Warum

Thorben baut eine persönliche Website unter **dreier.world**. Vorbild für Aufbau und Funktionen ist steipete.me, das Design soll deutlich besser werden. Bevor die Seite gebaut wird, entstehen **10 klar unterschiedliche, klickbare Design-System-Vorschauen**, aus denen Thorben eines auswählt. Dieses Dokument beschreibt nur diese Vorschau-Phase; Entscheidungen für die spätere Seite stehen in Abschnitt 8 als Kontext.

**Für wen die Seite ist:** alle, die sich für Thorben oder seine Projekte interessieren, insbesondere Menschen aus Bewerbungsverfahren (Recruiter, Hiring Manager im Bankenumfeld und darüber hinaus).

**Was sie dort finden:** kurze Blogartikel über ihn, seine Arbeit, Projekte und Hobbys; eine Chronik seiner Entwicklung. Die Seite soll bei Bewerbungen helfen.

**Fachgebiet:** Bitcoin, Digital Assets, AI und Software Engineering, primär im Bankenumfeld.

**Gewünschter Eindruck nach 30 Sekunden:** kompetent und neugierig, sympathisch und nahbar, Experte in seinem Fach.

## 2. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele**
- 10 Richtungen, die sich in Typografie, Farbe, Layout-Prinzip und Charakter wirklich unterscheiden (nicht nur Farbwechsel), und die alle den gewünschten Eindruck tragen.
- Jede Vorschau ist so konkret, dass Thorben sie anklicken, im Dunkelmodus, auf dem Handy und in beiden Sprachen erleben kann.
- Fairer Vergleich: alle Vorschauen zeigen denselben Beispielinhalt.
- Eine Übersichtsseite, die alle 10 nebeneinander zeigt und zu jeder führt.

**Nicht-Ziele**
- Kein Astro-Projekt, kein Build-System, kein Deployment auf den Webspace in dieser Phase.
- Keine echten Artikel, kein echtes Impressum, keine finalen Texte.
- Keine vollständige Website: nur die unten genannten Ansichten.

**Anti-Ziele (wäre ein Fehlschlag, auch wenn es technisch funktioniert)**
- Krypto-Hype-Ästhetik: Neon, Raketen, „to the moon“, Glitch-Overkill, Matrix-Grün.
- Bank-Broschüren-Ästhetik: Stockfoto-Seriosität, kühles Corporate-Blau ohne Persönlichkeit.
- Erkennbares Template-Aussehen (AstroPaper-, Tailwind-UI- oder Generic-SaaS-Look).
- Fließtext komplett in Monospace (Schwäche von steipete.me).
- Kopien von steipete.me-Inhalten, -Namen oder -Branding.
- Zehn Varianten desselben Entwurfs.

## 3. Rahmenbedingungen

- **Spektrum:** Jede Richtung besetzt einen anderen Punkt auf der Skala „Bank (Vertrauen, Präzision) ↔ Tech (Tiefe, Experimentierfreude)“, ohne eines der Extreme (Anti-Ziele) zu bedienen.
- **Zweisprachig:** Englisch und Deutsch. Jede Vorschau hat einen funktionierenden DE/EN-Umschalter, der die Beispieltexte umschaltet.
- **Hell/Dunkel:** jede Vorschau unterstützt beide Modi (Umschalter + `prefers-color-scheme`), aus einer zusammenhängenden Token-Palette, nicht zwei verschiedene Identitäten.
- **Responsiv:** sauber bei 375 px, 768 px und 1440 px Breite.
- **Barrierearmut:** Kontrast WCAG AA, sichtbarer Tastaturfokus, semantisches HTML, `prefers-reduced-motion` respektiert.
- **Technik:** reines HTML/CSS, Vanilla-JS nur für Umschalter und kleine Interaktionen. Keine Frameworks, keine Build-Schritte, keine externen CDNs/Tracker. Schriften sind frei lizenziert (z. B. SIL OFL) und **lokal eingebunden** (woff2 im Repo), damit die Vorschau offline und in einer abgeschotteten Umgebung läuft und DSGVO-tauglich bleibt.
- **Bilder:** kein Stockfoto, keine Fremdbilder mit unklarer Lizenz. Porträt und Projektbilder als gestaltete Platzhalter (z. B. Fläche/Illustration/Initialen), sichtbar als Platzhalter erkennbar.
- **Inhalt:** Name „Thorben Dreier“. Alle anderen Texte sind realistische, aber klar als Beispiel gekennzeichnete Platzhalter aus seinen Themen (Kennzeichnung z. B. ein dezenter „Beispielinhalt / Sample content“-Hinweis pro Seite).

## 4. Ansätze (betrachtet und entschieden)

| Ansatz | Vorteil | Nachteil |
|---|---|---|
| **A) 10 eigenständige HTML/CSS-Vorschauseiten + Übersicht** (gewählt) | Designs dürfen sich radikal unterscheiden; parallel baubar; schnell | Gewinner wird danach in Astro nachgebaut (ohnehin nächster Schritt) |
| B) Erst Astro-Grundgerüst, dann 10 Themes | Gewinner sofort einsatzbereit | Seitenaufbau festgelegt, bevor Design gewählt; Varianten werden sich ähnlich |
| C) Statische Bild-Entwürfe | am schnellsten | nichts klickbar, kein Dunkelmodus/Mobile erlebbar |

Thorben hat **A in zwei Stufen** gewählt.

## 5. Ablauf

### Stufe 1 – Richtungen und gemeinsamer Inhalt (ein Design-Lead-Worker)

Ergebnis:

1. **`previews/DIRECTIONS.md`** mit 10 Richtungen. Pro Richtung:
   - Name und Leitidee (ein Absatz, wie sie den Eindruck „kompetent, neugierig, nahbar, Experte“ erzeugt)
   - Position auf der Skala Bank ↔ Tech (1–10)
   - Typografie (konkrete freie Schriften für Headlines, Fließtext, Code/Meta)
   - Farbpalette hell und dunkel (konkrete Werte)
   - Layout-Prinzip (z. B. Raster, Spaltigkeit, Weißraum, Dichte)
   - ein charakteristisches Detail („Signature“), das sie unverwechselbar macht
   - Risiko: woran die Richtung kippen könnte (Richtung Anti-Ziel)
   - eine Übersichtstabelle, die zeigt, dass die 10 sich paarweise deutlich unterscheiden
2. **`previews/shared/content.json`** (oder gleichwertig): der gemeinsame Beispielinhalt in EN und DE, den alle Vorschauen verwenden:
   - Hero: Name, Rolle, 1–2 Sätze, Call-to-Actions (Projekte, Lebenslauf, Kontakt)
   - 3 Beispielprojekte (Titel, Kurzbeschreibung, Stack/Themen, Status, Links-Platzhalter) aus Bitcoin/Digital Assets, AI, Software Engineering
   - 5 Beispielartikel-Teaser (Titel, Datum, Lesezeit, Tags, Kurztext), Mischung aus Fach, Werdegang und Hobby
   - 1 vollständiger Beispielartikel (ca. 600–900 Wörter) mit Überschriften, Liste, Zitat, Codeblock, Bild-Platzhalter
   - kurzer „Über mich“-Text und ein „Gerade beschäftigt mich“-Abschnitt
   - Navigation und Footer-Texte (inkl. Platzhalter-Links Impressum/Datenschutz)

**Freigabe-Gate:** Thorben prüft die 10 Richtungen und streicht oder tauscht welche, bevor Stufe 2 beginnt. Der Design-Lead-Worker fragt ihn dafür direkt und arbeitet Änderungen ein.

### Stufe 2 – Vorschauen bauen (mehrere Builder-Worker parallel), dann Review

Pro Richtung ein Ordner **`previews/NN-<slug>/`** (NN = 01–10), jeder in sich abgeschlossen (eigenes CSS/JS, Schriften unter `previews/NN-<slug>/fonts/` oder gemeinsam unter `previews/shared/fonts/`). Ansichten pro Vorschau:

1. **Startseite:** Hero (wer, was, warum ansprechen), ausgewählte Projekte, neueste Artikel, Kontakt-CTA, Header mit Navigation, DE/EN- und Hell/Dunkel-Umschalter, Footer.
2. **Artikelansicht:** der vollständige Beispielartikel mit Datum, Lesezeit, Tags, Inhaltsverzeichnis, Codeblock, Zitat, Bild, Vor/Zurück-Navigation.
3. **Projektübersicht:** alle Beispielprojekte als Karten bzw. im Stil der Richtung.
4. **Design-System-Blatt:** Farbtokens (hell/dunkel), Typo-Skala, Abstände, Kernbausteine (Buttons, Links, Tags, Karten, Zitat, Code, Formularfeld) – das „Datenblatt“ der Richtung.

Die Ansichten dürfen als separate HTML-Dateien oder als Abschnitte einer Seite umgesetzt werden (Builder-Entscheidung), müssen aber alle erreichbar sein.

**Übersichtsseite `previews/index.html`:** alle 10 Richtungen als Karten mit Name, Leitidee in einem Satz, Skalen-Position, Vorschaubild oder Live-Ausschnitt, Link zur Vorschau. Optional ein Direktvergleich (z. B. gleiche Ansicht nebeneinander).

**Review-Worker:** prüft jede Vorschau gegen Abschnitt 2 und 3 (Anti-Ziele, Unterschiedlichkeit, Kontrast, Responsivität, Umschalter, Konsole fehlerfrei) mit Screenshots bei 375/1440 px in hell und dunkel, und meldet Mängel. Mängel gehen an den jeweiligen Builder zurück.

**Präsentation an Thorben:** lokal über einen einfachen statischen Server (z. B. `python3 -m http.server` im Ordner `previews/`) und zusätzlich als private Claude-Artifact-Seite mit Link, damit er sie ohne Terminal ansehen kann.

## 6. Organisation (Orca)

- Basis-Branch: `design-previews`. Jeder Worker arbeitet in einem eigenen Child-Worktree mit eigenem Branch und committet nur dort; der Orchestrator führt die Branches nach Abnahme in `design-previews` zusammen.
- **Dateizuständigkeit:** Stufe 1 besitzt `previews/DIRECTIONS.md` und `previews/shared/`. Jeder Builder besitzt ausschließlich seine Ordner `previews/NN-<slug>/`; `previews/shared/` ist für Builder schreibgeschützt (Bedarf an Änderungen → Meldung). Die Übersichtsseite `previews/index.html` gehört dem Review-Worker (bzw. einem eigenen Galerie-Worker), der erst nach den Buildern startet.
- Builder: 5 Worker mit je 2 Richtungen, höchstens 4 gleichzeitig.
- Alle Worker dürfen Thorben aufgabenspezifische Fragen direkt stellen (Deutsch, knapp, mit Empfehlung) und arbeiten danach selbstständig weiter.
- Keine Pushes, keine außenwirksamen Schritte ohne Freigabe. Commits mit Thorbens Git-Identität, ohne KI-Zuschreibungen.

## 7. Abnahmekriterien

- `DIRECTIONS.md` mit 10 freigegebenen Richtungen und gemeinsamer Inhalt in EN/DE liegen vor.
- 10 Vorschauordner, jeder mit den 4 Ansichten, funktionierendem DE/EN- und Hell/Dunkel-Umschalter, lokal eingebundenen Schriften, ohne externe Requests und ohne Konsolenfehler.
- Kontrast AA und sichtbarer Fokus in beiden Modi; kein horizontales Scrollen bei 375 px.
- Übersichtsseite verlinkt alle 10.
- Review-Bericht mit Screenshots liegt vor, offene Mängel sind behoben oder begründet.
- Thorben hat einen Link zur Ansicht.

## 8. Kontext für die spätere Website (nicht Teil dieser Phase)

Entschieden bzw. vorgeschlagen, damit die Vorschauen dazu passen:
- **Technik:** Neuaufbau mit Astro (statische Ausgabe), ausgewählte MIT-lizenzierte Muster von steipete.me übernehmen (OG-Bilder, Lesezeit, Suche, Dunkelmodus-Skript, Markdown-Varianten), kein Fork. (Empfehlung aus der Analyse, Thorben hat nicht widersprochen.)
- **Sprachen:** EN unter `dreier.world/`, DE unter `dreier.world/de/`, Umschalter; ein Artikel darf nur in einer Sprache existieren. (Thorben: beide Sprachen; URL-Schema ist Orchestrator-Vorschlag.)
- **Bereiche:** Startseite (Hero mit Wer/Was/CTAs, ausgewählte Projekte, neueste Artikel), Blog, Projekte, Über mich, Werdegang/„Gerade beschäftigt mich“, Lebenslauf/Kontakt, Impressum und Datenschutz (Pflicht).
- **Hosting:** Webspace, Build und Upload per GitHub Actions (SFTP/rsync), `.htaccess` für 404, Weiterleitungen, HTTPS, Caching. Hosting-Tarif noch zu klären.
- Analysebericht: `.claude/brainstorm/2026-12-22-steipete-analysis.md` (nicht versioniert).

## 9. Dem Builder überlassen

- Konkrete Namen, Schriften, Farben und Signature-Details der 10 Richtungen (innerhalb der Rahmenbedingungen; Freigabe durch Thorben in Stufe 1).
- Dateistruktur innerhalb eines Vorschauordners, ein- oder mehrseitige Umsetzung der 4 Ansichten.
- Wie Platzhalterbilder gestaltet sind.
- Ob und welche kleinen Interaktionen/Animationen eine Richtung trägt.
- Format des gemeinsamen Inhalts (JSON oder gleichwertig), solange alle Builder ihn verwenden.

## Vom Orchestrator getroffene Entscheidungen (bitte prüfen)

- Platzhalterinhalte statt echter Projekte, sichtbar gekennzeichnet.
- URL-Schema EN-Root / `/de/`.
- Schriften lokal statt Google Fonts; keine externen Requests.
- 4 Ansichten pro Vorschau inkl. Design-System-Blatt.
- 5 Builder mit je 2 Richtungen; Übersichtsseite gehört dem Review-/Galerie-Worker.
- Präsentation lokal + private Claude-Artifact-Seite.
