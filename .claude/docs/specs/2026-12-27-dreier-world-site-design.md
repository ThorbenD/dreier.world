# dreier.world – Website: Terminal, Desktop, Spielwelt, Lesemodus

Stand: 2026-12-27 · Status: freigegeben von Thorben (2026-12-27)
Ersetzt die Vorschau-Runden (`2026-12-23-design-previews-design.md`, `2026-12-27-design-previews-round2-design.md`) als Grundlage für die weitere Arbeit. Die Vorschauen 01–10 und das Moodboard bleiben als Referenz.

## 1. Absicht und Warum

Thorben baut seine persönliche Website **dreier.world**. Zielgruppe: alle, die sich für ihn oder seine Projekte interessieren, besonders Menschen aus Bewerbungsverfahren. Inhalt: kurze Blogartikel über ihn, seine Arbeit, Projekte und Hobbys; eine Chronik seiner Entwicklung. Sie soll bei Bewerbungen helfen.

Fachgebiet: Bitcoin, Digital Assets, AI, Software Engineering, primär im Bankenumfeld. Gewünschter Eindruck: kompetent und neugierig, sympathisch und nahbar, Experte in seinem Fach.

Thorben liebt Spiele und möchte Inhalte spielerisch erleben lassen. Konservative Entwürfe (Runde 1) hat er abgelehnt. Seine Wunsch-Website (Zitate aus dem Gespräch 2026-12-27):
- „Ich will 38 und die Eastereggs“ – die Startseite als **Terminal**, „eher in Richtung zsh und p10k“.
- „diese witzigen Eastereggs … starwars übers terminal schauen …, doom spielen …, bilder und videos übers terminal ansehen“.
- „wenn man mit "/desktop" einen Befehl startet, welcher einen Windows oder Mac wie in 36 / 37 "nutzbar" macht … vom Terminal auf eine UI-Oberfläche, dort unterscheidbar zwischen Mac und Windows, und von dort wieder zurück zum Terminal“.
- „eine [Version] als richtiges Spiel analog zu 01“ – beide Versionen sollen **live** sein.

Referenzen (Moodboard https://claude.ai/artifact/WmWHk2SbNWMUzrqwG7XHEL, Recherche `.claude/brainstorm/2026-12-27-market-research.md`, beides privat/unversioniert): **01** (Website als 3D-Spiel), **38** (Website als Terminal), **36/37** (Website als Desktop-Betriebssystem, 37 mit spielbarem Doom). 07 und 36 als Ganzes braucht er nicht.

## 2. Was entsteht: vier Ansichten auf einem Inhalt

| Ansicht | Ort | Rolle |
|---|---|---|
| **Terminal** | `dreier.world/` (Startseite) | Hauptauftritt: zsh mit Powerlevel10k-artigem Prompt, Befehle, Autovervollständigung, Easter Eggs |
| **Desktop** | aus dem Terminal per `desktop` (Alias `/desktop`), eigene URL `/desktop` | Fenster-Oberfläche im Mac- oder Windows-Stil, umschaltbar; Apps öffnen Inhalte; Rückweg ins Terminal |
| **Spielwelt** | `dreier.world/play`, aus dem Terminal per `play` | eigenes kleines 3D-Spiel, in dem man Projekte, Artikel und Kontakt entdeckt |
| **Lesemodus** | `dreier.world/read/…` (Arbeitsname, s. 7) | klassische, schnelle Website: Start, Artikel, Projekte, Über mich, Lebenslauf/Kontakt, Impressum, Datenschutz, RSS, Suche |

Alle vier lesen **denselben Inhalt** (Markdown im Repo, EN und DE). Ein Artikel wird einmal geschrieben und erscheint überall.

### 2.1 Terminal (Phase 1)
- Optik: modernes zsh mit segmentiertem Powerline-Prompt im p10k-Stil (Icons, Pfad-, Git- und Status-Segmente, rechter Prompt, Uhrzeit), Farbtheme(s), Nerd-Font-Icons (frei lizenziert, lokal). Kein Retro-Grün-auf-Schwarz.
- Bedienung: tippen mit Autosuggestions (grau vorgeschlagen), Tab-Completion, Verlauf (↑/↓), `Ctrl+L`, `Ctrl+C`. **Klickbare Befehlsvorschläge** unter dem Prompt und klickbare Ausgaben (Links, Dateinamen), damit Nicht-Techniker nie hängen bleiben. Auf dem Handy: Vorschlags-Chips statt Tastaturpflicht.
- Kernbefehle (Namen dem Builder überlassen, sinngemäß): `help`, `whoami`/`about`, `ls`/`cd`/`cat` über eine virtuelle Dateistruktur (`~/projects`, `~/blog`, `~/cv`, …), `projects`, `blog`/`read <artikel>`, `cv`, `contact`, `lang de|en`, `theme`, `clear`, `desktop`, `play`, `read` (öffnet Lesemodus).
- Begrüßung beim ersten Laden: kurzer „Boot“, Begrüßung mit Name, Rolle, 1–2 Sätzen, und gut sichtbar: **„Lesemodus“-Knopf** sowie 3–4 Startvorschläge.
- **Easter Eggs** (Auswahl, erweiterbar): versteckte Befehle mit Hinweissystem (`help --all`, Hinweise in Ausgaben, optional Achievements); **Bilder und Videos im Terminal** als ANSI/ASCII-Darstellung (z. B. `view`/`open <datei>`); **ein Film im Terminal** als *eigene* ASCII-Animation (z. B. Geschichte des Bitcoin-Genesis-Blocks oder eines AI-Agenten); Klassiker wie `sudo`, `rm -rf /`, `exit`, `vim` mit witzigen Antworten; mindestens ein eigenes Mini-Spiel im Terminal.
- Artikel im Terminal: `read <artikel>` zeigt den Artikel formatiert im Terminal **und** bietet den Link zur Lesemodus-Seite an.
- **Umfang zum Go-live (Phase 1a):** Terminal-Kern (alle Kernbefehle, Vorschläge, Completion, Verlauf, Lesemodus-Knopf), Hinweissystem und die klassischen Gags (`sudo`, `rm -rf /`, `exit`, `vim` …). **Nach dem Go-live in kleinen Releases (Phase 1b):** ANSI-Bild-/Videoanzeige, eigener ASCII-Film, Terminal-Mini-Spiel, Achievements. Die Terminal-Engine wird von Anfang an so gebaut, dass diese als Befehle/Plugins dazukommen.

### 2.2 Desktop (Phase 2)
- `desktop` startet eine Übergangsanimation in eine Fenster-Oberfläche. Zwei Stile, umschaltbar (z. B. `desktop mac` / `desktop win` und ein Schalter in der Oberfläche):
  - **Mac-artig:** Menüleiste oben, Dock unten, Fensterknöpfe links.
  - **Windows-artig:** Taskleiste unten mit Startmenü, Fensterknöpfe rechts.
- **Selbst gestaltet:** keine Apple-/Microsoft-Logos, keine Originalicons, keine Originalschriften (San Francisco, Segoe), keine exakte Nachbildung; erkennbar am Bedienmuster, nicht an kopierten Details. Eigene Namen (z. B. „dreierOS“).
- Apps: Dateibrowser über dieselbe virtuelle Dateistruktur, Textanzeige/Editor für Artikel, Bildbetrachter, Videoplayer, „Browser“ der Lesemodus-Seiten zeigt, **Terminal-App** (dieselbe Terminal-Engine im Fenster), Papierkorb/Einstellungen mit Gags, Spiele-Ordner mit eigenen Mini-Spielen.
- Rückweg: Terminal-App, Menüpunkt „Zum Terminal“/„Abmelden“, `Esc`-Kombination; Zustand (Sprache, Theme) bleibt erhalten.
- **Doom als App (Phase 2b, später entscheiden):** nur als existierende Open-Source-Engine (GPL) mit den freien **Freedoom**-Daten (BSD), lokal eingebunden, mit Lizenzhinweisen und Quellcode-Link; kein Doom-Nachbau, keine Original-Doom-Daten. Nachgeladen nur auf Klick (Dateigröße).

### 2.3 Spielwelt `/play` (Phase 3)
- Ein **eigenes** kleines 3D-Spiel nach dem Vorbild von 01 (Website als spielbare Welt), aber mit eigener Idee, eigener Grafik, eigenen Figuren/Fahrzeugen und Namen, verknüpft mit seinen Themen. Kein Nachbau von 01 oder einem anderen Spiel.
- Inhalte sind Orte/Objekte in der Welt (Projekte, Artikel, Über mich, Kontakt); Interaktion öffnet sie bzw. verlinkt in den Lesemodus.
- Steuerung per Tastatur, Gamepad optional, Touch auf dem Handy; jederzeit sichtbarer Ausgang ins Terminal und in den Lesemodus.
- Vor dem Bau legt ein Worker 2–3 Spielkonzepte vor, Thorben wählt.

### 2.4 Lesemodus (Phase 1)
- Klassische, schnelle, barrierearme Website mit allen Inhalten, gut für Recruiter, Suchmaschinen, Teilen von Links und RSS.
- Gestaltung visuell verwandt mit dem Terminal (gleiche Farbwelt, Nerd-/Mono-Akzente), aber **proportionale Fließtextschrift** und ruhige Lesespalte.
- Jede Terminal-, Desktop- und Spiel-Ausgabe zu einem Inhalt hat einen Link auf dessen Lesemodus-Seite; der Lesemodus hat einen Link zurück zum Terminal.

### 2.5 Inhaltsmodell (für alle Ansichten)
Typisierte Collections, EN/DE:
- **posts** – Blogartikel (Titel, Beschreibung, Datum, Aktualisiert, Tags, Entwurf, Featured, Sprache, Übersetzungsbezug).
- **projects** – Projekte (Titel, Kurzbeschreibung, Status, Zeitraum, Stack/Themen, Links, Bild, Featured, ausführlicher Text).
- **journey** – die „Chronik seiner Entwicklung“: Zeitleisten-Einträge (Datum/Zeitraum, Titel, Art: Beruf/Ausbildung/Projekt/Meilenstein/Hobby, Kurztext, optional Link auf Artikel/Projekt). Lesemodus-Seite `/read/journey`, Terminal-Befehl z. B. `history`/`journey`.
- **cv** – strukturierte Daten (Stationen, Kenntnisse, Sprachen, Zertifikate) als Quelle für `/read/cv`, den Terminal-Befehl `cv` und spätere Desktop-Apps. Optional eine von Thorben gelieferte CV-PDF zum Download (Phase 1, falls vorhanden; automatische PDF-Erzeugung später).
- **pages** – Über mich, „Gerade beschäftigt mich“ (Now), Impressum, Datenschutz.
- **site** – Name, Rolle, Kurz-Bio, Kontaktwege, Social-Links.
Beim Build entsteht daraus ein Inhaltsindex (JSON je Sprache), den Terminal, Desktop und Spiel lesen.

## 3. Ziele, Nicht-Ziele, Anti-Ziele

**Ziele:** unverwechselbarer, spielerischer Auftritt, der Thorbens Technik-Kompetenz zeigt; Recruiter finden in ≤ 1 Klick alle Infos; ein Inhalt, vier Ansichten; zweisprachig; statisch gehostet beim Webhoster; Phase 1 früh live.

**Nicht-Ziele:** kein CMS/Backend, keine Kommentare, kein Newsletter, keine Benutzerkonten, kein Tracking (vorerst), keine Original-Doom-Daten.

**Anti-Ziele:** Recruiter muss spielen oder Befehle kennen, um den Lebenslauf zu finden; Terminal, in dem Nicht-Techniker steckenbleiben; kopierte fremde Marken, Spiele oder Filme (Star Wars, Doom-Originaldaten, Apple/Microsoft-Optik 1:1); Krypto-Klischees (Raketen, „to the moon“, Münzbilder); langsame Startseite (das Terminal muss schnell da sein, schwere Teile werden nachgeladen).

## 4. Rahmenbedingungen

- **Technik:** Astro (statische Ausgabe) als Fundament; Inhalte als Content Collections (Markdown/MDX, typisiertes Frontmatter). Terminal, Desktop und Spiel als clientseitige Inseln/Seiten, die einen beim Build erzeugten Inhaltsindex (JSON) lesen. Spiel mit three.js (Physik-Bibliothek dem Builder überlassen). Alle Abhängigkeiten frei lizenziert, alles lokal ausgeliefert, keine CDNs, keine externen Requests.
- **URLs und Sprachen:** `/` = Terminal (EN), `/de/` = Terminal (DE). Lesemodus unter `/read/…` (EN) und `/de/read/…` (DE), z. B. `/read/blog/<slug>`, `/read/projects`, `/read/cv`, `/read/journey`. `/desktop` und `/play` (Phase 2/3) mit Sprachwahl über gespeicherte Einstellung bzw. `?lang=`. `lang de|en` im Terminal wechselt auf die jeweilige Start-URL. `hreflang`/`canonical` zwischen den Sprachversionen; Impressum/Datenschutz unter `/read/imprint` und `/read/privacy` (deutsch, beide Sprachen verlinken dorthin). Ein Artikel darf nur in einer Sprache existieren (dann Hinweis in der anderen).
- **Indexierbar und ohne JS nutzbar:** `/` und `/de/` liefern serverseitig gerendertes HTML mit echtem Inhalt (Name, Rolle, Kurz-Bio, Links zu Projekten, Artikeln, Lebenslauf, Kontakt, Lesemodus) samt Meta-/OG-Tags; das Terminal startet darüber („progressive enhancement“). Ohne JS bleibt diese Seite sichtbar und verlinkt in den Lesemodus.
- **Hosting:** Webspace, Build und Upload per GitHub Actions (SFTP/rsync), `.htaccess` für 404, Weiterleitungen, HTTPS, www→Apex, Caching. Push auf `main` deployt automatisch (Freigabe dieses Ablaufs durch Thorben vor dem ersten Deploy). Tarif laut Thorben: **the web host** (SSH/SFTP-Zugang, Domain-Zuordnung von dreier.world und Zugangsdaten prüft der Deploy-Worker mit ihm; Fallback: Upload per SFTP-Mirror ohne SSH-Shell).
- **Barrierefreiheit:** Lesemodus WCAG AA; Terminal mit Tastatur voll bedienbar, Ausgaben für Screenreader lesbar (`aria-live` maßvoll), klickbare Alternativen; `prefers-reduced-motion` schaltet Animationen ab; ohne WebGL leitet `/play` freundlich auf Terminal/Lesemodus um.
- **Leistung:** Startseite (Terminal) interaktiv in < 2 s auf mittlerem Handy; Desktop, Videos, Spiel und Doom werden erst bei Bedarf geladen.
- **Recht:** Impressum und Datenschutzerklärung (Pflicht, deutsch, vom Lesemodus und per `impressum`/`privacy` im Terminal erreichbar). Inhalte dafür liefert Thorben.
- **Inhalt:** Bis Thorben echte Inhalte liefert, gekennzeichnete Platzhalter (vorhandenes `previews/shared/content.js` als Quelle); vor dem Go-live ersetzt er sie (Bio, Projekte, Lebenslauf, erste Artikel, Foto, Impressumsangaben). Worker fragen ihn dafür direkt.
- **Git:** Arbeit auf Branches; `main` erst nach Freigabe. Commits mit Thorbens Identität, ohne KI-Zuschreibungen. steipete.me-Code (MIT) darf mit Lizenzhinweis für Einzelteile genutzt werden (OG-Bilder, Lesezeit, Theme-Skript), keine Inhalte/Branding.

## 5. Ansätze (betrachtet und entschieden)

| Ansatz | Vorteil | Nachteil |
|---|---|---|
| A) Ein Fundament, drei Ansichten, alles auf einmal | ein Inhalt überall, statisch | längster Weg bis live |
| **B) Wie A, in Phasen live** (gewählt) | früh online, Spiel blockiert nichts | Spielwelt kommt später |
| C) Getrennte Apps ohne gemeinsames Fundament | anfangs schnell | doppelte Inhaltspflege, kein SEO/Teilen |

Thorben hat **B** gewählt. Phasen:
- **Phase 1 – live gehen:** Astro-Fundament, Inhaltsmodell, Lesemodus, Terminal mit Easter Eggs, Deployment auf den Webspace.
- **Phase 2 – Desktop:** `desktop` mit Mac-/Windows-Stil und Apps; 2b: Freedoom als App (Entscheidung zu Beginn von Phase 2).
- **Phase 3 – Spielwelt `/play`.**

## 6. Vorgehen je Phase (Orca)

**Phase 1 konkret:** Der Plan deckt jetzt nur Phase 1 ab. Zwei Stränge laufen parallel: (a) das look-unabhängige Fundament (Astro, Collections, Inhaltsindex, URLs/i18n, Lesemodus-Struktur, Terminal-Engine mit Befehlen, Deployment-Pipeline) und (b) ein Konzept-Worker mit 2–3 klickbaren Prototypen für Terminal-Look und Lesemodus-Look. Nach Thorbens Wahl wird der gewählte Look in das Fundament eingesetzt. Phasen 2 und 3 werden erst zu ihrem Beginn geplant.

Jede Phase: (1) Konzept-Worker legt 2–3 visuelle/inhaltliche Konzepte als klickbaren Prototyp oder Mockup vor, Thorben wählt (Phase 1: Terminal-Look + Lesemodus-Look; Phase 2: Desktop-Look beider Stile; Phase 3: Spielidee); (2) Plan; (3) Umsetzung durch Worker mit eigenen Worktrees und klarer Dateizuständigkeit; (4) Review-Worker (Funktion, Barrierefreiheit, Leistung, Lizenz/Marken) ; (5) Abnahme durch Thorben auf einer Vorschau, dann Deploy.

## 7. Dem Builder überlassen

Genaue Befehlsnamen und Ausgaben, virtuelle Dateistruktur, Easter-Egg-Auswahl über die genannten hinaus, Terminal-Engine (eigene oder Bibliothek wie xterm.js), Implementierung der ANSI-Bilddarstellung, URL-Präfix des Lesemodus (`/read/…` oder Lesemodus unter den normalen Pfaden mit Terminal nur auf `/`), Physik-Bibliothek, Spielmechanik (nach Thorbens Konzeptwahl), Struktur des Inhaltsindex.

## 8. Vom Orchestrator getroffene Entscheidungen (bitte prüfen)

- Terminal ist die Startseite; Lesemodus ein Klick entfernt; Desktop und Spiel aus dem Terminal erreichbar.
- Reihenfolge Desktop vor Spielwelt (Phase 2 vor 3), weil Desktop auf der Terminal-Engine aufbaut.
- Mac-/Windows-Stil selbst gestaltet ohne Marken, Originalicons, Originalschriften.
- Star-Wars-Wunsch als eigener ASCII-Film umgesetzt; Doom nur als Freedoom auf Open-Source-Engine, Entscheidung in Phase 2.
- Kein Tracking zum Start.
- Platzhalterinhalte bis Thorben echte Inhalte liefert; Go-live erst mit echten Inhalten und Impressum.
