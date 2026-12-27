# dreier.world – Terminal verhält sich wie eine echte Shell (Nachtrag)

Stand: 2026-12-28 · ergänzt `2026-12-27-dreier-world-site-design.md`, Abschnitt 2.1 (geht diesem vor, wo er abweicht)

## Warum

Thorben nach der Phase-1-Vorschau: „Das geht zu weit vom terminellen Ansatz weg … Das Design finde ich gut, aber das Verhalten ist einfach zu weit weg von einem Terminal und mehr an einer Website. Ich möchte wieder in Richtung Terminal zurückkehren.“ Auf die Frage zsh oder PowerShell: „verhalten wie zsh oder bash“.

## Was gilt jetzt

- **Nur ein Terminalfenster:** `/` und `/de/` zeigen ausschließlich das Terminal (volle Fläche, Look B mit Themes Fjord/Salbei/Tresor bleibt). Entfallen: Seitenleiste, Vorschlags-Chips, Karten, großer Lesemodus-Knopf, sonstige Website-Elemente.
- **Verhalten wie zsh/bash:** Boot + MOTD, p10k-Prompt mit Status-Segment (Exit-Code der letzten Eingabe), blinkender Cursor, Ausgabe als Text mit Terminalfarben. `ls` in Spalten (`ls -l`, `-a`), `cd`, `pwd`, `cat`, `tree`, `less` als Pager für Artikel (Leertaste/b/j/k/q, `/` suchen), `man <cmd>`, `history`, `clear`; Tab-Vervollständigung mit Kandidatenliste unter dem Prompt (zsh-Stil), ↑/↓-Verlauf, `Ctrl+R` Rückwärtssuche, `Ctrl+C`, `Ctrl+L`, `Ctrl+A/E/U/W`; Fehler wie in der Shell (`zsh: command not found: foo` + „meintest du …“). Einfache Pipes wie `| less` und `| grep` sind erwünscht, wo billig.
- **Links in Ausgaben** sind anklickbar (wie OSC-8-Hyperlinks moderner Terminals).
- **Recruiter-Hilfe, terminal-typisch:** eine MOTD-Zeile „Tipp: `help`, `cv`, oder `web` für die normale Website“; `web`/`read` öffnet den Lesemodus. Auf Touch-Geräten eine schmale **Extra-Tasten-Leiste** über der Bildschirmtastatur (wie Termux): Tab, ↑, ↓, Esc, Ctrl und 3–4 häufige Befehle (`help`, `cv`, `ls`, `web`). Tippen in die Fläche öffnet die Tastatur.
- **Crawler/ohne JS:** Der serverseitige Inhalt wird als vorgerenderte Terminal-Sitzung dargestellt (MOTD + Ausgabe von `whoami`, `ls`, Links), also im Terminal-Look und trotzdem indexierbar; JS übernimmt diese Sitzung nahtlos.
- **PowerShell-/cmd-Befehle** (`Get-ChildItem`, `cls`, `dir` …) als Easter Egg mit Augenzwinkern, Verhalten bleibt zsh/bash.
- **Lesemodus** bleibt unverändert als eigene Seite (Google, Teilen, Barrierefreiheit), nur nicht mehr im Vordergrund.
- Unverändert gelten: Themes und `theme`-Befehl, Easter-Egg-Plan Phase 1b, Barrierefreiheit (Tastatur, Screenreader-taugliche Ausgabe, reduced motion), Ladezeit < 2 s, keine externen Requests.

## Korrektur 2026-12-28 (nach Test der echten Seite)

Thorben: „Ich fand das ursprünglichste Design, wo wir ein gutes Terminal hatten, inklusive dieser klickbaren Buttons für eine schnellere Interaktion für Leute, die sich mit dem Terminal nicht so gut auskennen, ganz passend. Dies war ursprünglich in einer der ersten Vorschauen …, in der wir das Theme gewählt hatten.“ und „das Terminal [ist] jetzt auf die komplette Bildschirmhöhe und -breite gestreckt, was … deutlich zu groß ist … Wir müssen hier eine clevere Lösung finden … Vielleicht funktioniert es doch nur über Whitespace.“

Daraus gilt:
- **Klickbare Befehls-Buttons sind wieder Teil des Terminals**, wie in Konzept B (`concepts/phase1/b/`), *innerhalb* des Terminalfensters unter dem Prompt bzw. unter Ausgaben, nicht als Website-Elemente daneben. Weiterhin keine Seitenleiste, keine Karten.
- **Das zsh/bash-Verhalten aus dem Umbau bleibt** (Befehle, Pager, Completion, Tastenkürzel, Fehler, Exit-Code).
- **Desktop-Darstellung:** Terminal als begrenztes Fenster mit gestaltetem Weißraum statt voller Fläche. Drei Varianten werden als Vorschau gebaut (schwebendes Fenster; schmale volle Spalte; Fenster mit dezenter Desktop-Kulisse), Thorben wählt.
