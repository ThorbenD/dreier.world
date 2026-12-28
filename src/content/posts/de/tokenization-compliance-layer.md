---
title: "Tokenisierung macht den Intermediär nicht überflüssig"
description: "Sie verlagert ihn nur: Was beim Settlement tokenisierter Wertpapiere verschwindet, ist der alte, manuelle Intermediär. An seine Stelle tritt die Compliance-Orchestrierung."
date: 2026-05-20
tags: ["Tokenisierung","Compliance","Digital Assets"]
lang: de
featured: true
---

Tokenisierung macht den Intermediär nicht überflüssig. Sie verlagert ihn nur in die Compliance-Schicht.

In einem Fachinterview wurde kürzlich argumentiert, dass Tokenisierung den klassischen Intermediär überflüssig macht und Zentralverwahrer wie Clearstream oder Euroclear durch die Blockchain ersetzt werden.

Das ist aus meiner Sicht nur teilweise richtig.

Was verschwindet, ist nicht der Intermediär an sich, sondern der alte, manuelle Intermediär. An seine Stelle tritt eine neue Funktion: die Compliance-Orchestrierung.

## Der entscheidende Punkt liegt im Settlement-Prozess

In einem kryptografischen Settlement-System (SWIAT, Pontes oder vergleichbar) gibt es einen Moment, ab dem keine nachträgliche Intervention mehr möglich ist. Sobald das Commitment geöffnet ist, bewegt sich das Asset. Ein nachträglicher OFAC-Check kommt dann zu spät.

MiCAR, eWpG und DORA verlangen jedoch Screening vor der Übertragung. Technisch bedeutet das: vor dem Commitment. Die Compliance-Schicht muss also upstream sitzen und nicht als nachgelagertes Kontrollsystem.

## Was noch fehlt

Europa baut derzeit massiv am Settlement-Layer (RL1, Pontes, neue Emittenten). Was aus meiner Sicht noch fehlt, ist die standardisierte Schicht darüber: eine regulierbare, updatebare Compliance-Orchestrierung mit belastbarem Audit-Trail.

Der alte Intermediär wird obsolet. Aber das Intermediär-Problem löst sich nicht auf, es wandert nur auf eine andere Schicht.

Wird die RL1/Pontes-Architektur diese Compliance-Schicht standardisieren, oder bleibt es weiterhin jedem Institut überlassen, sie selbst zu bauen? Ausführlicher habe ich das in [Europe's DLT Settlement Stack Is Taking Shape](/read/blog/europes-dlt-settlement-stack/) aufgeschrieben (auf Englisch).

*Zuerst erschienen als Kommentar auf [LinkedIn](https://www.linkedin.com/in/thorben-dreier).*
