# Work orders

**Status: approved by the owner on 2026-12-27, with [the architecture](../ARCHITECTURE.md).** Order changed the same day: **WO-04 (phone test) comes first, before WO-03 (back office)**, because it can change the engine. Its speed test needs neither the project skeleton nor a Play account; the test purchase waits for the account.

Each order is done on its own branch, one at a time unless marked "can run beside". An order is done only when every acceptance check passes **in a script or on the owner's phone**, the outside state was read back, and the handover note is updated. Sizes: S = one session, M = two or three, L = more. "Owner" lists what only the owner can do.

## Overview

| # | Work order | Plan stage | Size | Needs first |
|---|---|---|---|---|
| WO-01 | Knowledge base and first decisions | Trial (Jan 4 to 17) | S | Owner's approval of this architecture |
| WO-02 | Repository skeleton and checks | Trial | S | WO-01 |
| WO-03 | Back-office kit: policy, queue, ledger, reports | Trial | M | WO-02 |
| WO-04 | Engine trial on the phone | Trial | M | WO-02; Play account for the test purchase |
| WO-05 | Large numbers and data tables | 0.1 Taste (Jan 18 to Feb 14) | S | WO-04 passed |
| WO-06 | Rules core | 0.1 | M | WO-05 |
| WO-07 | Saves | 0.1 | M | WO-06 |
| WO-08 | Robot player in the checks | 0.1 | S | WO-06; can run beside WO-07 |
| WO-09 | Service interfaces and fakes | 0.1 | S | WO-02; can run beside WO-05 to WO-08 |
| WO-10 | Android shell and build pipeline | 0.1 | M | WO-04, WO-09; signing key |
| WO-11 | Crashes, statistics, error codes | 0.1 | S | WO-09, WO-10; Firebase projects |
| WO-12 | Remote settings and switches | 0.5 Kitchen (Feb 15 to Mar 28) | S | WO-09; Cloudflare account |
| WO-13 | The first ten minutes (version 0.1) | 0.1 | L | WO-06 to WO-11 |
| WO-14 | Kitchen content (version 0.5) | 0.5 | L | WO-13 |
| WO-15 | Ads, purchases, consent (version 0.8) | 0.8 Shop (Mar 29 to Apr 25) | L | WO-14; AdMob, RevenueCat |
| WO-16 | Feedback panel and sorting | 0.8 | M | WO-12 |
| WO-17 | Closed test and release process | 0.9 (Apr 26 to May 16) | M | WO-15, WO-16; 20 to 25 testers |
| WO-18 | Runbooks and the handover test | Before 1.0 (May 31) | S | WO-17 |
| WO-19+ | Online part (accounts, brigades, war, chat) | Only if gate 2 says go | — | Gate 2 on Sep 20, 2027 |

---

## WO-01 · Knowledge base and first decisions
**Done 2026-12-27:** [knowledge](../../knowledge/README.md), [decisions](../DECISIONS.md).

**Goal:** one place for verified facts and decisions, before any code.
**Deliverables**
- `knowledge/` with files per subject, seeded from research files 13 and 14 (verified rows only) and the owner's decisions.
- `docs/DECISIONS.md` with the decisions of the architecture (A-01 to A-10) the owner approved, and the plan's section 13 answers.
- A script that lists facts past their re-check date.
**Acceptance**
- Every row has a status, a source or "owner", a date and a re-check date; the script fails on a missing field.
- No fact appears in two files (script check on ids).
- The owner has answered the five decisions of the plan's section 13 and the assumptions of the architecture's section 18.
**Owner:** the decisions and confirmations.

## WO-02 · Repository skeleton and checks
**Done 2026-12-27.** The data, save and bot checks are first versions: WO-05, WO-07 and WO-08 complete them.

**Goal:** the empty packages of the architecture's section 3, with one command that runs every check.
**Deliverables**
- Workspace with `packages/num`, `data`, `rules`, `save`, `services`, `bot`, `apps/game`, `tools`; TypeScript strict, lint, test runner.
- `npm run check` (lint, types, tests, data schema, save guard, bot), `README.md` install and run steps, `docs/HANDOFF.md`.
- `CLAUDE.md` gets its command section; a check that `rules` imports no date, timer or random function.
**Acceptance**
- From a fresh clone, `npm install` then `npm run check` passes in under 2 minutes.
- A deliberately failing test makes `check` fail (shown once, then removed).
- `rules` importing `Date` fails the check.

## WO-03 · Back-office kit: policy, queue, ledger, reports
**Goal:** the operating layer of the architecture's sections 7 to 10, business-agnostic.
**Deliverables**
- `ops/policy.yaml` with the starting values, and a validator.
- Work-order file format and states; these orders moved into `ops/work-orders/`.
- `ops/ledger.jsonl` with a small helper: `start(key)`, `finish(key, result, proof)`, refusing a key already finished.
- A report script writing `ops/reports/<date>.md`: orders by state, budgets used, stale facts, open owner questions.
- The shared parts (validator, ledger helper, formats, agent role instructions) proposed for the tools repository, with no business name or secret in them.
- The Claude-only setup list (architecture section 15) as a checklist for the owner.
**Acceptance**
- The validator rejects a policy with an unknown key, a missing budget, or a level above A3.
- The ledger helper refuses a second `start` on a finished key, and on a `start` without an end it asks for the outside state to be checked first (tested).
- A paused job type in the policy is skipped and reported.
- The same kit runs in an empty second workspace with only its own policy file (the multi-business test).
**Owner:** approve the starting levels and budgets.

## WO-04 · Engine trial on the phone
**Goal:** the plan's January trial: prove PixiJS + Capacitor is fast enough, or switch to Godot.
**Deliverables**
- A throwaway app: 60 moving pictures, a fast list, Google's test rewarded ad, one test purchase.
- Measurements on the owner's phone and a cheap one; the result in `knowledge/` and `docs/DECISIONS.md`.
- The Android 16 KB page-size and memory checks the plan lists for February 2027.
**Acceptance**
- At least 50 images a second on both phones, start in under 3 seconds, ad and purchase complete. Otherwise the decision is "Godot", and WO-05 onward are re-planned.
- The throwaway code is not merged into `main`.
**Owner:** run it on both phones; create the Play account if the test purchase needs it.
**Result (2026-12-27):** passed on the owner's Pixel 9a; the owner waived the cheap phone; test purchase still to do ([details](../DECISIONS.md)).

## WO-05 · Large numbers and data tables
**Deliverables:** `num` wrapping break_eternity.js; `data` with schemas for stations, steps, cards, events, strings (English and French); `balance/stations.json` moved in.
**Acceptance:** round-trip of 10,000 random numbers through text is exact; numbers past 10^308 work; an invalid data file fails `check` with a readable message; strings missing a French entry fail.

## WO-06 · Rules core
**Deliverables:** `rules` with `apply`, `step`, `away`; the line (prep, cook, serve), freshness, leftovers chain, No waste meter, clean-out and stars, as in the design's five systems.
**Acceptance:** one step of 1,000 ticks equals 1,000 steps of one; away earnings for 4 hours equal stepping 4 hours, within 0.1%; same seed gives the same game; the clock stops at Tired while away; stars formula matches the design.

## WO-07 · Saves
**Deliverables:** `save` with format version 1, checksum, atomic write through `Storage`, last 3 copies, migration chain, export and import code, sample save fixtures.
**Acceptance:** a write cut halfway (fake storage) leaves a good copy; a corrupt newest copy falls back to the previous one; a newer unknown version is not overwritten; unknown fields survive a round trip; every fixture opens; the check fails when the format number `save` writes is missing from `released-formats.json` in a build meant for testers.
**Review:** the risk reviewer reads the diff.

## WO-08 · Robot player in the checks
**Deliverables:** `bot` built from `balance/sim.mjs` on the real `rules`; targets from the design (second dish, first clean-out, each later kitchen) for light, normal and keen players.
**Acceptance:** `check` fails when a target is missed; 30 simulated days run in under 30 seconds; the result table is written for the report.

## WO-09 · Service interfaces and fakes
**Deliverables:** the nine interfaces of the architecture's section 3, each with a fake and contract tests that any real adapter must pass.
**Acceptance:** the whole game runs in the browser with fakes only; the fakes can simulate every failure listed (crash mid-write, clock backwards, "closed" without "rewarded", pending and refunded purchase, broken settings file, days offline).

## WO-10 · Android shell and build pipeline
**Deliverables:** Capacitor project; signed `.aab` built in GitHub Actions on demand; version code from the run number; target API and 16 KB checks; upload to the internal track, written in the ledger.
**Acceptance:** a build reaches the owner's phone from the internal track; a second run with the same version code does nothing (ledger); a test build fails the check if it contains a production id; build time and minutes are reported.
**Owner:** signing key and its password in GitHub secrets, Play service account, the very first upload by hand.

## WO-11 · Crashes, statistics, error codes
**Deliverables:** Crashlytics and Analytics adapters, separate test and production Firebase projects, the fixed event list in `data`, non-fatal error codes, a weekly report section.
**Acceptance:** a forced test crash appears in the test project with version, save format and data version; no event carries a name, email or advertising id (script check on the event list); offline events are sent later.
**Owner:** create the two Firebase projects.

## WO-12 · Remote settings and switches
**Deliverables:** signed settings files for test and production on Cloudflare; schema; bundled fallback; kill switches for each optional system; a minimum-version field; publish script writing to the ledger.
**Acceptance:** a broken or unsigned file is ignored and the bundled copy used; a file can never change a price or take away a purchase (schema check); the same file published twice is published once; a switch turned off takes effect on next start.
**Owner:** create the Cloudflare account.

## WO-13 · The first ten minutes (version 0.1)
**Deliverables:** menus and kitchen scene for the design's first ten minutes, in the chosen look; English and French; sound off by default; plays in the browser and on the phone.
**Acceptance:** screens at 360 × 800 pass the screen review; 5 to 10 people try it without help, and at least half open it again the next day (the plan's test); crash-free on the internal track.
**Owner:** find the testers, test on the phone.

## WO-14 · Kitchen content (version 0.5)
**Deliverables:** eight dishes, about 60 recipe cards, clean-out, away earnings screen, safe saves, sound, French and English, an `add-content` skill once content was added by hand three times.
**Acceptance:** the robot player reaches the first clean-out in 1.5 to 4 days; a save from every earlier build opens; every id has art and text (asset check).

## WO-15 · Ads, purchases, consent (version 0.8)
**Deliverables:** rewarded ads only, Golden Apron and the shop of the plan's section 6, purchase grants keyed by purchase token, restore at start, refund handling, Google's consent form, privacy pages in both languages, Google's data form draft.
**Acceptance:** a purchase, a refund and a reinstall all behave; a reward is granted once per reward event; "closed" without "rewarded" grants nothing; airplane mode works everywhere; personalised ads stay off without consent.
**Review:** the risk reviewer reads the diff. **Owner:** AdMob and RevenueCat accounts, tax and payment profiles, the store's terms, the legal pages' final wording.

## WO-16 · Feedback panel and sorting
**Deliverables:** the panel of the plan's section 9; a Cloudflare function that rate-limits, removes duplicates and opens GitHub issues in a separate private repo (the game's repo is public, so its own issues are public); an AI step with no tools that only picks labels and a title; "my reports" status.
**Acceptance:** the same report sent twice makes one issue and a counter; no personal data in an issue (script check); the save is attached only when the box is ticked; offline reports are sent later; issue creation stays under the policy's hourly limit.

## WO-17 · Closed test and release process
**Deliverables:** store listing in both languages, a `release` skill (version, notes, build, upload, staged rollout, halt), the closed test with 20 to 25 testers.
**Acceptance:** at least 12 testers for 14 days in a row; no lost save; a rehearsal of halting a release on the internal track; every release step is in the ledger.
**Owner:** testers, the production access request, every production release (level A0).

## WO-18 · Runbooks and the handover test
**Deliverables:** the runbooks of the architecture's section 16; README, handover and decisions brought up to date.
**Acceptance:** a fresh session with no history, or another person, ships a small fix to the internal track using only the documents; every question it had to ask is answered in the documents afterwards.

## WO-19 and later · Online part
Only if gate 2 says go. Planned then, in the same format: accounts and cloud save (2.0), brigades and the banquet war (2.1), the inspector (2.2), free chat only after the legal checks (2.3). Each with its own test and production database projects.
