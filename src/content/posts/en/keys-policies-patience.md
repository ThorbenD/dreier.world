---
title: "Keys, policies and patience: notes on Bitcoin custody in a bank"
description: "Holding Bitcoin for clients is less about clever cryptography and more about boring, testable rules. What I wish I had known on day one."
date: 2026-11-18
tags: ["Bitcoin","Banking"]
lang: en
featured: true
---

*Placeholder article: the text is invented sample content and will be replaced before go-live.*

When people hear that a bank wants to hold Bitcoin for its clients, they usually imagine a technical challenge: hardware security modules, multi-signature schemes, cold storage in a vault. Those things matter, but after working on this problem for a while, I think the hard part is somewhere else. The hard part is turning a vague sense of “we have to be careful” into rules that are precise enough to be tested, simple enough to be reviewed and strict enough to survive a bad day.

This post collects a few notes from that work. None of it is secret, and most of it applies to any system that moves value.

## Custody is a policy problem first

A private key is just a number. Whoever can use it can move the funds, and there is no helpdesk to call afterwards. So the real question is not where the key lives, but who is allowed to ask for a signature, under which conditions, and who has to agree. In a bank, those answers already exist in some form: in approval matrices, in four-eyes principles, in limits per desk and per client. They are just written for people, not for machines.

Our first step was therefore unglamorous. We sat down with operations, risk and compliance and wrote every rule as a sentence that a computer could check. “Large transfers need two approvals” became a rule with an exact threshold, an exact list of roles and an exact definition of what counts as one transfer. That last part took the longest.

## What a good rule looks like

Over time we noticed that the rules which caused the fewest arguments later had a few things in common:

- They name a single decision, not a whole process.
- They use numbers and roles, never adjectives like “large” or “senior”.
- They say what happens when the rule cannot be evaluated, for example because a price feed is missing.
- They have an owner outside the engineering team who signs off on changes.
- They come with examples that pass and examples that fail.

The last point turned out to be the most useful. Examples are where business people and engineers actually meet. Nobody wants to read a policy language, but everyone can look at a table of ten transfers and say which ones should go through.

> If a rule cannot be explained with three examples, it is not ready to be automated.

## Policies as code, reviewed like code

We ended up storing every policy as a small, plain file next to its examples. A change to a limit is a change to a file, which means it gets a review, a history and an automated test run, just like any other change. Here is a simplified version of what such a check can look like:

```typescript
type Transfer = { amountBtc: number; approvals: string[] };

const LARGE_TRANSFER_BTC = 5;

export function needsSecondApproval(t: Transfer): boolean {
  if (t.amountBtc < LARGE_TRANSFER_BTC) return false;
  const distinct = new Set(t.approvals);
  return distinct.size < 2;
}
```

The code itself is trivial, and that is the point. The interesting work is in the definition of the threshold, in the rule that approvals must come from different people, and in the tests that prove both. When an auditor asks why a transfer was blocked, we can point to the file, the version and the example that covers the case.

<figure class="figure-placeholder" role="img" aria-label="Diagram placeholder: a transfer request passes a policy check, collects two approvals and only then reaches the signing service."><figcaption>From request to signature: the policy check sits in front of the key, not behind it.</figcaption></figure>

## Patience is a feature

Bitcoin transactions are final. That makes speed less valuable than it looks. A short, deliberate waiting period before large withdrawals gives people time to notice a mistake or an attack, and it costs almost nothing in practice. We made delays part of the policy rather than an operational habit, so that they cannot be skipped quietly on a busy afternoon.

The same patience applies to rolling out changes. New rules first run in a shadow mode, where they are evaluated and logged but do not block anything. Only when their decisions match what the team expected over a few weeks do they become active.

## What I would do again

If I started again tomorrow, I would spend even more time on the examples and even less on the tooling. I would invite compliance colleagues to review pull requests from the first week. And I would write down, early and in plain language, what the system should do when it is unsure. In custody, the safe default is almost always to wait and ask a human, and saying that out loud makes every later decision easier.
