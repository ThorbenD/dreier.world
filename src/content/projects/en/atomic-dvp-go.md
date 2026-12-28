---
title: "atomic-dvp-go"
summary: "An open-source Go library for atomic delivery-versus-payment on Bitcoin: HTLCs, Taproot Assets and the Lightning Network, with compliance-triggered atomic aborts."
status: "Open source"
stack: ["Go","Bitcoin","Lightning","Taproot Assets"]
links:
  - label: "Code on GitHub"
    href: "https://github.com/ThorbenD/atomic-dvp-go"
featured: true
lang: en
---

Institutions that want to settle on Bitcoin need more than a node: they need predictable building blocks for the whole trade lifecycle. `atomic-dvp-go` is my attempt at those building blocks.

- **Atomic DvP state management:** both legs of a trade settle, or neither does.
- **Compliance-triggered aborts:** when an AML flag hits during an open trade, the library aborts atomically and the funds return to the sender; no orphaned trades.
- **Chain-agnostic settlement drivers:** LND and tapd sit behind one `settlement.Driver` interface, so orchestration logic does not depend on node internals.
- **Testable without a node:** a mock adapter lets you test the state machines without a live Lightning or Taproot Assets backend.

The proof of concept has run DvP settlements end to end on Bitcoin Signet using Taproot Asset channels. Background in [Europe's DLT Settlement Stack Is Taking Shape](/read/blog/europes-dlt-settlement-stack/).
