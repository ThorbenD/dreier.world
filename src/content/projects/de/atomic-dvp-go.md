---
title: "atomic-dvp-go"
summary: "Eine Open-Source-Go-Bibliothek für atomares Delivery-versus-Payment auf Bitcoin: HTLCs, Taproot Assets und das Lightning-Netzwerk, mit Compliance-gesteuertem atomarem Abbruch."
status: "Open Source"
stack: ["Go","Bitcoin","Lightning","Taproot Assets"]
links:
  - label: "Code auf GitHub"
    href: "https://github.com/ThorbenD/atomic-dvp-go"
featured: true
lang: de
---

Institute, die auf Bitcoin abwickeln wollen, brauchen mehr als einen Knoten: Sie brauchen verlässliche Bausteine für den ganzen Lebenszyklus eines Geschäfts. `atomic-dvp-go` ist mein Versuch, diese Bausteine zu liefern.

- **Atomares DvP-Zustandsmanagement:** Beide Seiten eines Geschäfts werden abgewickelt oder keine.
- **Compliance-gesteuerter Abbruch:** Schlägt während eines offenen Geschäfts eine AML-Prüfung an, bricht die Bibliothek atomar ab und die Mittel gehen an den Absender zurück; es bleiben keine verwaisten Geschäfte.
- **Kettenunabhängige Settlement-Treiber:** LND und tapd liegen hinter einer gemeinsamen `settlement.Driver`-Schnittstelle, die Orchestrierung hängt nicht an Knoten-Interna.
- **Testbar ohne Knoten:** Ein Mock-Adapter erlaubt Tests der Zustandsautomaten ohne laufendes Lightning- oder Taproot-Assets-Backend.

Der Proof of Concept hat DvP-Abwicklungen durchgängig auf dem Bitcoin-Signet mit Taproot-Asset-Kanälen durchlaufen. Hintergrund im Artikel [Europe's DLT Settlement Stack Is Taking Shape](/de/read/blog/europes-dlt-settlement-stack/) (auf Englisch).
