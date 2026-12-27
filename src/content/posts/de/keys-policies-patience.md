---
title: "Schlüssel, Regeln und Geduld: Notizen zur Bitcoin-Verwahrung in einer Bank"
description: "Bitcoin für Kundinnen und Kunden zu verwahren hat weniger mit cleverer Kryptografie zu tun als mit langweiligen, testbaren Regeln. Was ich am ersten Tag gern gewusst hätte."
date: 2026-11-18
tags: ["Bitcoin","Bankwesen"]
lang: de
featured: true
---

*Platzhalterartikel: Der Text ist erfundener Beispielinhalt und wird vor dem Go-live ersetzt.*

Wenn Menschen hören, dass eine Bank Bitcoin für ihre Kundschaft verwahren will, denken sie meist an eine technische Herausforderung: Hardware-Sicherheitsmodule, Multi-Signatur-Verfahren, Cold Storage im Tresor. Das alles ist wichtig, aber nach einiger Zeit an diesem Problem glaube ich, dass der schwierige Teil woanders liegt. Schwierig ist es, aus einem vagen „Wir müssen vorsichtig sein“ Regeln zu machen, die genau genug sind, um sie zu testen, einfach genug, um sie zu prüfen, und streng genug, um einen schlechten Tag zu überstehen.

Dieser Beitrag sammelt ein paar Notizen aus dieser Arbeit. Nichts davon ist geheim, und das meiste gilt für jedes System, das Werte bewegt.

## Verwahrung ist zuerst eine Regelfrage

Ein privater Schlüssel ist nur eine Zahl. Wer ihn benutzen kann, kann die Mittel bewegen, und hinterher gibt es keine Hotline, die man anrufen könnte. Die eigentliche Frage ist also nicht, wo der Schlüssel liegt, sondern wer eine Signatur anfordern darf, unter welchen Bedingungen und wer zustimmen muss. In einer Bank gibt es diese Antworten bereits in irgendeiner Form: in Freigabematrizen, im Vier-Augen-Prinzip, in Limits pro Handelstisch und pro Kunde. Sie sind nur für Menschen geschrieben, nicht für Maschinen.

Unser erster Schritt war deshalb wenig glamourös. Wir haben uns mit Betrieb, Risikomanagement und Compliance zusammengesetzt und jede Regel als Satz formuliert, den ein Computer prüfen kann. Aus „Große Überweisungen brauchen zwei Freigaben“ wurde eine Regel mit einem genauen Schwellenwert, einer genauen Liste von Rollen und einer genauen Definition dessen, was als eine Überweisung zählt. Der letzte Teil hat am längsten gedauert.

## Woran man eine gute Regel erkennt

Mit der Zeit haben wir gemerkt, dass die Regeln, über die später am wenigsten gestritten wurde, einiges gemeinsam hatten:

- Sie beschreiben eine einzige Entscheidung, nicht einen ganzen Prozess.
- Sie arbeiten mit Zahlen und Rollen, nie mit Adjektiven wie „groß“ oder „erfahren“.
- Sie legen fest, was passiert, wenn die Regel nicht ausgewertet werden kann, etwa weil ein Kurs fehlt.
- Sie haben eine verantwortliche Person außerhalb des Entwicklungsteams, die Änderungen freigibt.
- Sie kommen mit Beispielen, die durchgehen, und Beispielen, die scheitern.

Der letzte Punkt hat sich als der nützlichste erwiesen. In den Beispielen treffen sich Fachbereich und Entwicklung tatsächlich. Niemand will eine Regelsprache lesen, aber alle können sich eine Tabelle mit zehn Überweisungen ansehen und sagen, welche durchgehen sollen.

> Wenn sich eine Regel nicht mit drei Beispielen erklären lässt, ist sie noch nicht reif für die Automatisierung.

## Regeln als Code, geprüft wie Code

Am Ende haben wir jede Regel als kleine, schlichte Datei neben ihren Beispielen abgelegt. Eine Änderung an einem Limit ist eine Änderung an einer Datei. Sie bekommt also ein Review, eine Historie und einen automatischen Testlauf, wie jede andere Änderung auch. So kann eine vereinfachte Prüfung aussehen:

```typescript
type Transfer = { amountBtc: number; approvals: string[] };

const LARGE_TRANSFER_BTC = 5;

export function needsSecondApproval(t: Transfer): boolean {
  if (t.amountBtc < LARGE_TRANSFER_BTC) return false;
  const distinct = new Set(t.approvals);
  return distinct.size < 2;
}
```

Der Code selbst ist trivial, und genau darum geht es. Die eigentliche Arbeit steckt in der Festlegung des Schwellenwerts, in der Regel, dass Freigaben von verschiedenen Personen kommen müssen, und in den Tests, die beides belegen. Wenn eine Prüferin fragt, warum eine Überweisung gestoppt wurde, können wir auf die Datei, die Version und das Beispiel zeigen, das den Fall abdeckt.

<figure class="figure-placeholder" role="img" aria-label="Platzhalter für ein Diagramm: Eine Überweisungsanfrage durchläuft eine Regelprüfung, sammelt zwei Freigaben und erreicht erst dann den Signaturdienst."><figcaption>Von der Anfrage zur Signatur: Die Regelprüfung steht vor dem Schlüssel, nicht dahinter.</figcaption></figure>

## Geduld ist eine Funktion

Bitcoin-Transaktionen sind endgültig. Deshalb ist Geschwindigkeit weniger wert, als es scheint. Eine kurze, bewusste Wartezeit vor großen Auszahlungen gibt Menschen Zeit, einen Fehler oder einen Angriff zu bemerken, und kostet in der Praxis fast nichts. Wir haben solche Verzögerungen zum Teil der Regeln gemacht statt zu einer betrieblichen Gewohnheit, damit sie an einem hektischen Nachmittag nicht stillschweigend übersprungen werden können.

Dieselbe Geduld gilt für die Einführung von Änderungen. Neue Regeln laufen zuerst in einem Schattenmodus, in dem sie ausgewertet und protokolliert werden, aber nichts blockieren. Erst wenn ihre Entscheidungen über einige Wochen hinweg dem entsprechen, was das Team erwartet hat, werden sie scharf geschaltet.

## Was ich wieder so machen würde

Wenn ich morgen neu anfangen würde, würde ich noch mehr Zeit in die Beispiele stecken und noch weniger in die Werkzeuge. Ich würde Kolleginnen und Kollegen aus der Compliance schon in der ersten Woche einladen, Pull Requests zu prüfen. Und ich würde früh und in einfacher Sprache aufschreiben, was das System tun soll, wenn es unsicher ist. In der Verwahrung ist die sichere Voreinstellung fast immer, zu warten und einen Menschen zu fragen, und wer das laut ausspricht, macht jede spätere Entscheidung leichter.
