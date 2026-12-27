# dreier.world – Design-Vorschauen Runde 2 (Nachtrag)

Stand: 2026-12-27 · ergänzt `2026-12-23-design-previews-design.md`

## Warum eine zweite Runde

Thorbens Urteil zu Runde 1: fast alle Entwürfe gefallen ihm nicht; nur **08 Commit Graph** und **10 Node Map** sind akzeptabel, aber nicht perfekt. Er wünscht neue Entwürfe, die **mehr wagen**, und eine **Orientierung am Markt**: es gibt sehr schöne, auffällige Website-Designs, davon soll Runde 2 sich inspirieren lassen.

Lesart des Orchestrators (von Thorben zu bestätigen über das Moodboard): 08 und 10 sind die beiden technischsten Richtungen (Skala 8 und 10). Die papier- und bankseitigen Metaphern (Kontobuch, Briefbogen, Normblatt, Banknote, Museum, Preprint) treffen nicht. Runde 1 war zu vorsichtig.

## Was gleich bleibt

- Zweck, Zielgruppe, gewünschter Eindruck (kompetent, neugierig, sympathisch, nahbar, Experte), Fachgebiet und zweisprachiger Beispielinhalt aus Spec Runde 1, Abschnitt 1 und 3.
- Gemeinsamer Inhalt `previews/shared/content.js`, Ordner- und Prüfvertrag aus dem Plan (`.claude/docs/plans/2026-12-23-design-previews.md`), Prüfwerkzeug `npm run check:preview`.
- Ablauf: Richtungen → Freigabe durch Thorben → Builder → Review → Übersicht, privater Link, Claude-Design-Canvas.

## Was sich ändert

**Neu: Marktrecherche und Moodboard vor den Richtungen.** Ein Recherche-/Design-Lead-Worker sammelt ca. 25–30 herausragende aktuelle Referenzen (preisgekrönte Portfolios und persönliche Seiten, z. B. Awwwards, Godly, SiteInspire, Seiten bekannter Entwickler/Designer, gut gestaltete Fintech-, Krypto- und AI-Produktseiten), mit Screenshot, Link und was daran besonders ist. Er präsentiert sie als privates Moodboard (Claude-Artifact) und fragt Thorben direkt, was ihm gefällt und was nicht, sowie was an 08 und 10 funktioniert und was fehlt. Aus seinen Antworten leitet er 10 neue Richtungen ab.

**Gelockerte Leitplanken („mehr wagen“):**
- Erlaubt und erwünscht: dunkle bzw. Dark-first-Designs, sehr große/expressive Typografie, Scroll-getriebene Animationen, Mikrointeraktionen, Canvas/WebGL/3D, generative Grafik, ungewöhnliche Layouts und Navigation, kräftige Farben.
- Bibliotheken sind erlaubt, wenn sie **lokal im Vorschauordner** liegen (keine CDNs) und frei lizenziert sind (z. B. three.js, GSAP).
- Die Anti-Ziele „Bank-Broschüre“ und „Template-Look“ gelten weiter. „Krypto-Hype“ wird enger gefasst: nur noch Klischees (Raketen, „to the moon“, Münzbilder) sind ausgeschlossen, nicht Dunkelheit, Leuchtfarben oder Technik-Ästhetik an sich.
- Die Richtungen aus Runde 1 werden nicht wiederholt; 08 und 10 dürfen als Ausgangspunkt dienen und weitergetrieben werden.

**Was trotz „mehr wagen“ bleibt:**
- Artikel sind gut lesbar (proportionale Fließtextschrift, ruhige Lesespalte).
- `prefers-reduced-motion` schaltet Bewegung ab; ohne WebGL-Unterstützung gibt es einen statischen Fallback.
- Kontrast AA für Text, sichtbarer Fokus, Bedienbarkeit per Tastatur.
- Keine externen Requests, Lauffähigkeit unter `file://`, über einen Server und im Artifact.
- Keine 1:1-Kopie einer Referenz; Inspiration ja, Nachbau einer fremden Seite nein. Referenz-Screenshots nur im privaten Moodboard und unter `.claude/brainstorm/` (nicht versioniert, nicht in `previews/`).

## Nummerierung und Ablage

- Neue Vorschauen: `previews/11-<slug>/` bis `previews/20-<slug>/`. Runde 1 (01–10) bleibt zum Vergleich erhalten.
- Richtungen: `previews/DIRECTIONS-ROUND2.md`.
- Recherche: `.claude/brainstorm/2026-12-27-market-research.md` plus Screenshots (nicht versioniert); Moodboard als privates Artifact.
- Die Übersichtsseite zeigt Runde 2 zuerst, Runde 1 darunter.

## Abnahme

Wie Runde 1, plus: Moodboard mit Thorbens Bewertung liegt vor; jede Richtung nennt, auf welche Referenzen und welche seiner Vorlieben sie sich stützt; jede Vorschau hat einen funktionierenden Reduced-Motion- und (falls WebGL) einen statischen Fallback.
