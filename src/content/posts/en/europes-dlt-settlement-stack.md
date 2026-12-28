---
title: "Europe’s DLT Settlement Stack Is Taking Shape — And There’s a Compliance Layer Missing"
description: "KfW’s third blockchain bond, Pontes, and Regulated Layer One are converging in Q3 2026. Here’s what the stack can do — and what it still can’t."
date: 2026-04-24
tags: ["Digital Assets","Settlement","Compliance","Bitcoin"]
lang: en
featured: true
---

Three developments that belong in the same sentence. [KfW announced its third blockchain bond](https://www.kfw.de/About-KfW/Newsroom/Latest-News/Pressemitteilungen-Details_874112.html), the [ECB confirmed Pontes goes live in Q3 2026](https://www.ecb.europa.eu/press/pr/date/2025/html/ecb.pr250701~f4a98dd9dc.en.html), and ten European financial institutions — including DZ Bank, LBBW, and KfW itself — [formalized Regulated Layer One](https://www.kfw.de/About-KfW/Newsroom/Latest-News/News-Details_864832.html) as a shared DLT network. Europe’s institutional DLT stack is no longer theoretical. It’s being built, with names and dates attached.

There’s one piece missing. And it’s not the piece most people are talking about.

## Three Events, One Stack

On the surface, these three developments look like separate news items. They aren’t.

**KfW’s third blockchain bond (June 2026)** breaks new ground in three ways simultaneously. First, the crypto securities registrar is being replaced — from Cashlink to another German bank — during the lifetime of the bond. Second, the underlying infrastructure is migrating from Polygon to SWIAT’s Regulated Layer One. Third, and most importantly: the bond will use the Deutsche Bundesbank’s Trigger Solution at issuance, while coupon payments and redemption will run through Pontes, the Eurosystem’s new DLT settlement bridge, expected live in Q3 2026.

This isn’t a lab experiment. KfW is migrating production infrastructure on a live bond, with real investors, under real market conditions. Lead managers include Bankhaus Metzler, DZ Bank, and LBBW, among others.

**Pontes** is the ECB’s answer to the question that has hung over every DLT capital markets experiment for five years:

”Great — but can you settle in actual central bank money?”

It’s a bridge between DLT-based market platforms and the Eurosystem’s TARGET Services. In 2024 pilots, 64 participants settled over €1.6 billion in transactions using earlier ECB DLT experiments. Pontes operationalizes what those pilots demonstrated. Q3 2026 is the target.

**Regulated Layer One (RL1)** is a European cooperative launched in September 2025 by ten founding institutions, among them DZ Bank, LBBW, KfW, ABN AMRO, Natixis, NatWest, SC Ventures, Seturion, and V-Bank. It provides a shared, governed DLT network for tokenized asset issuance and settlement — European jurisdiction, bank-governed, no single private gatekeeper.

Three layers of the same stack, converging on the same timeline. A shared ledger (RL1), a real instrument (KfW bond), and a central bank money settlement bridge (Pontes). What does this stack actually enable?

*Europe’s emerging DLT settlement stack: the rails are forming, but the standardized compliance layer is still missing.*

## What the Stack Can Do

Let’s be precise about this, because the achievements are real.

**Settlement in central bank money** — the structural weakness of every previous DLT capital markets experiment — is being addressed. Stablecoins and commercial bank money are useful for many things, but they carry counterparty risk that central bank money does not. Pontes closes this gap: financial institutions will be able to settle tokenized assets against genuine central bank digital money, bridged through the Eurosystem’s existing TARGET infrastructure. This is a meaningful step forward.

**Regulated, sovereign infrastructure** — RL1 is not a US-based blockchain, a private consortium of opaque membership, or a protocol governed by anonymous validators. It is a European cooperative with named, regulated institution members operating under European law. For compliance and legal teams, this is the minimum necessary condition for serious participation. RL1 meets it.

**Interoperability without rebuilding core banking systems** — Pontes connects existing DLT platforms to TARGET Services through a bridge architecture. Banks don’t need to replace their core banking systems or build new RTGS connections. They connect their token platform to the bridge. This is a practical architectural choice that dramatically reduces adoption friction.

The infrastructure problem that has stalled institutional DLT for five years — “we can tokenize assets, but we can’t settle them in central bank money without a trusted intermediary who carries counterparty risk” — is being solved. But solving the settlement layer surfaces a different problem, one that receives far less attention.

## The Problem the Settlement Layer Doesn’t Solve

Here is what the KfW bond settlement, at its core, requires: the simultaneous exchange of two things — a tokenized bond and central bank money — such that either both legs complete, or neither does.

[The BIS defines Delivery versus Payment (DvP)](https://www.bis.org/cpmi/publ/d06.htm) precisely this way: the simultaneous exchange of assets and payment, with atomicity guaranteed. Both legs settle, or neither does. This isn’t optional in regulated markets; it is the definition of eliminating principal risk.

Pontes provides settlement in central bank money. RL1 provides the shared ledger. Neither of them is a DvP coordinator.

Consider what a DvP settlement in this stack actually looks like. There are two legs: Leg A delivers the tokenized bond from seller to buyer; Leg B transfers central bank money from buyer to seller. Leg A might run on RL1. Leg B might run through Pontes. Both must settle atomically — if Leg A completes but Leg B fails, the seller has delivered a bond without receiving payment. That is principal risk. That is what DvP exists to eliminate.

Who coordinates this? Who ensures that the instruction to release Leg A and the instruction to release Leg B are coupled — truly coupled, not just sequentially ordered — such that neither can complete without the other?

*DvP coordination is bilateral. Shared rails do not remove the need for institution-level compliance orchestration.*

This question is currently being answered differently by every institution running a pilot. In March 2026, DZ Bank ran an ERC-7573 DvP pilot (ISIN DE000SBC0DZ4) using a smart contract coordination layer. The pilot demonstrated the mechanics. What it did not include was a standardized compliance orchestration layer — the OFAC screening, the audit trail, the exception handling — sitting between the coordination mechanism and the settlement execution.

I built and tested an atomic DvP settlement engine on Bitcoin Lightning using Taproot Asset Channels — four end-to-end runs on Bitcoin Signet. The technical details are for a follow-up post, but one finding is directly relevant here:

Lightning’s asset invoice state machine has no intermediate ‘ACCEPTED’ state. Settlement moves directly from OPEN to SETTLED. Any coordination logic that waits for an explicit acceptance signal before revealing the preimage has to account for this — or you have a race condition at the exact moment you need atomicity most. A second constraint: in a two-leg system, the expiry of Leg B’s HTLC must exceed the expiry of Leg A’s — if Leg B expires first, Bank B can reclaim funds while Bank A’s asset is still locked, breaking atomicity. The margin has to survive block confirmation variance and coordinator latency.

## The Compliance Layer Is Not Infrastructure

Here is the question that the settlement stack doesn’t answer:

“When does the OFAC screening happen?”

This sounds like a procedural detail. It is not. In a system where settlement involves irreversible cryptographic commitments — whether an HTLC on Lightning or a smart contract on RL1 — the screening cannot happen after the commitment is made. Once a Hash Time-Locked Contract is opened, it is irrevocable. If a counterparty turns out to be on an OFAC sanctions list after the HTLC opens, the asset is already in flight. There is no recall mechanism.

The compliance check must happen before the commitment. Before the invoice is created. Before the contract is deployed. Before the instruction is sent to Pontes. The architecture of the system determines whether this is possible at all.

This is not a theoretical regulatory concern. MiCAR, eWpG, and DORA are aligned on the baseline: counterparty screening before transfer, immutable audit coverage of both legs, and documented exception handling when a hold is placed. These aren’t edge cases in the regulation — they’re the core obligations. And they require a component that understands the state of both legs simultaneously, not a post-hoc log.

A settlement layer handles the transport of value. A compliance layer handles the authorization, screening, and audit of that transport. These are distinct responsibilities. They require distinct implementations. And they need to be composed correctly — compliance before settlement, not after.

In every pilot running today, each participating institution is implementing this composition themselves, ad hoc, for their specific integration. There is no standardized compliance middleware layer sitting between the regulated institutions and the settlement infrastructure. Every bank is reinventing the same orchestration.

## The Pattern This Resembles

There is a useful analogy from a different infrastructure transition.

When card payment networks became technically capable of processing transactions globally, the infrastructure problem was solved. Visa and Mastercard provided the rails. But between the rails and the merchants sat a fragmented layer of fraud detection, compliance checks, currency handling, dispute resolution, and API integration — implemented differently by every payment processor, every bank, every commerce platform.

Stripe didn’t build a better payment network. They built a standardized compliance and orchestration layer on top of the existing rails. The infrastructure was already there; what was missing was a consistent, composable interface that handled authorization, fraud, compliance, and audit in a way that any merchant could integrate without rebuilding it from scratch.

The European DLT settlement stack in 2026 has the same structure. RL1 is the rail. Pontes is the bridge. The KfW bond is the first live instrument on these rails. What’s missing is the composable compliance orchestration layer — the piece that handles pre-settlement screening, DvP coordination, audit trail generation, and exception handling in a standardized way that every institution in the network can use.

Infrastructure and compliance middleware are different products. They require different expertise, different regulatory relationships, and different update cycles. Infrastructure changes slowly because consensus across many institutions is required. Compliance middleware must change quickly — when OFAC updates its SDN list, when MiCAR implementing acts change screening requirements, when a new asset class requires new validation logic.

This is why compliance middleware cannot live inside the settlement layer. The update cycles are incompatible.

## What Comes Next

Q3 2026 is when Pontes goes live and KfW’s bond enters its Pontes settlement phase. That is also when the coordination and compliance questions stop being theoretical and start being operationally necessary.

The institutions building RL1 — DZ Bank, LBBW and the other founders — are not building compliance middleware. They are building infrastructure. That is the correct division of labor. But the compliance layer needs to be designed now, in parallel, by people who understand both the cryptographic mechanics of atomic settlement and the regulatory requirements of supervised financial institutions.

In a follow-up post, I’ll go into the technical architecture of one approach to this problem: how a dual Hold Invoice system on Bitcoin Lightning can provide atomic settlement guarantees with pre-commitment compliance screening — and what the design constraints look like when you actually build it rather than describe it.

I write about the technical side of building financial infrastructure on Bitcoin — not the speculation, the theory, or the roadmaps. The actual mechanics, with the actual failure modes.

I’m building an atomic DvP settlement middleware for institutional digital asset markets. The proof of concept has run DvP settlements on Bitcoin Signet using Taproot Asset Channels. Follow the technical series on [Substack](https://thordre.substack.com).

**Next in the series:** Why DvP Is Finance’s Unsolved Problem — And What Hash-Preimage Settlement Proves

**For the technical deep dive:** Atomic DvP on Bitcoin — Architecture of a Dual Hold Invoice Settlement

*First published on [Substack](https://thordre.substack.com/p/europes-dlt-settlement-stack-is-taking).*
