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

## Entscheidung Layout und Erweiterungen (2026-12-28)

Vorschau mit V1–V3 und der von Thorben vorgeschlagenen V4 (Artefakt „dreier.world Terminal-Layout“). Thorben zu V4: „Ja, finde ich gut. Vielleicht machen wir es doch wieder wie in der Vorschau … Indem wir das Terminal auf der linken Seite haben und auf der rechten Seite so eine kleine Shortcut-Liste beziehungsweise Erklärung, wie man das Terminal benutzt. Ich glaube, mir gefiel an dieser Vorschau die große Header-Sektion nicht“. Auf die drei Rückfragen (Layout V4, Handy-Tasten, „wie geschrieben“): „ja zu allen drei, V4 umsetzen“. Weitere Wünsche: „ein paar Features von Oh My Zsh nachbilden. Zum Beispiel Autovervollständigung und Auto Suggestions“, „ein bisschen an Claude oder Codex annähern … indem die Schrift nach wie geschrieben wirkt“, „man sollte das terminal aber auch einstellen können, z.b. schriftgröße usw.“

Daraus gilt:
- **Große Bildschirme (≥ 900 × 560 px):** Terminal als Fenster (eigene Titelleiste, weicher Schatten) links, rechts ein kompakter Spickzettel („So geht’s“: Befehle zum Anklicken, Tasten, Einstellungen). Kein Header. Fenster höchstens 860 px hoch, Breite in `ch` (wächst mit der Schriftgröße, höchstens 96 Zeichen + Rand), die Gruppe ist horizontal und vertikal zentriert. Die großen „Was führt dich her?“-Zeilen sind hier ausgeblendet, weil der Spickzettel sie wiederholen würde.
- **Handy:** volle Fläche wie bisher, ohne Spickzettel (`help` und `config list` ersetzen ihn). „Was führt dich her?“-Zeilen nach `whoami`, darunter die Kontext-Buttons unter dem Prompt, und eine schmale Tastenleiste nur mit Esc, Tab, ↑.
- **Befehls-Buttons:** Unter dem Prompt stehen Vorschläge, die zur letzten Ausgabe passen (nach `cv`: projects, contact, web; sonst help, ls, web). Ein Klick tippt den Befehl sichtbar in den Prompt und führt ihn aus; er landet im Verlauf.
- **Gestreamte Ausgabe:** Zeilen erscheinen nacheinander wie geschrieben, vor längeren Ausgaben kurz ein Spinner („arbeite…“), ein Lebenslauf ist in unter 1,5 s ganz da. Jede Taste oder ein Klick zeigt sofort alles, Ctrl+C bricht ab (Status INT). Bei „Bewegung reduzieren“, `config stream off` oder `?stream=0` erscheint alles sofort. Das Log ist währenddessen `aria-busy`, Screenreader hören die Ausgabe einmal.
- **Oh My Zsh:** graue Autosuggestions aus dem Verlauf, sonst aus der Vervollständigung (→/End übernimmt alles, Ctrl+→/Alt+F ein Wort); Menu-Select (Tab, Shift+Tab, Pfeile, Enter übernimmt) mit Beschreibungen bei Befehlen, Vervollständigung von Befehlen, Pfaden, Optionen, Themes und Einstellungen; Syntax-Highlighting (Befehl grün/rot, vorhandene Pfade unterstrichen, Strings farbig); Aliase `l`, `ll`, `la`, `..`, `...`, `md`, `alias`; auto_cd, `cd -`, `take`, `mkdir` (nur für die Sitzung); git-Plugin-Gag `gst`, `gl`, `gp`, `glog`.
- **Einstellungen:** `config list | reset | font-size 12–22 (+1/-1) | line-height compact|normal|relaxed | cursor block|bar|underline | blink on|off | stream off|fast|normal | suggestions on|off | theme …`, mit Tab-Vervollständigung; Ctrl/Cmd +, − und 0 ändern bzw. setzen die Schriftgröße zurück, solange das Terminal den Fokus hat. Gespeichert in localStorage unter `dw-term` (neben `dw-palette`/`dw-mode`), vor dem ersten Paint angewendet. Im Spickzettel: Schrift A−/A+, Theme, Modus, Cursor, Ausgabe, `config list`.

Abnahme (2026-12-28), Thorben: „sieht gut aus, das Design ist allerdings nicht 100% aus der Vorschau getroffen. Aber das ist aktzeptabel.“

## Standard-Schriftgröße 14 px (2026-12-28)

Thorben: „Lass uns Fontsize 14 als default hinterlegen.“

- Ohne gespeicherte Einstellung ist die Terminalschrift auf allen Bildschirmen 14 px (vorher fließend etwa 14–17 px): `--term-size: 14px` in `tokens.css`, `FONT_DEFAULT = 14` in `settings.ts`. `config list` zeigt `font-size 14 (default)`, `config reset`, Ctrl/Cmd 0 und A−/A+ gehen von 14 aus; der Bereich 12–22 bleibt.
- Eingabefelder (Prompt, Pager-Suche) behalten `font-size: max(16px, 1em)`: Ihr Text ist unsichtbar (Prompt) bzw. 16 px (Pager-Suche), so zoomt iOS beim Fokus nicht, und Zoomen bleibt erlaubt.
- Das Pre-Paint-Skript trägt keinen Standardwert, sein CSP-Hash ändert sich nicht.
