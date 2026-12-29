# Handover note

Rewritten at the end of each work order, under 40 lines. Last: 2026-12-28, after WO-07 and WO-09.

## Where things stand
- The architecture, the work orders and the plan's five choices are [decided](DECISIONS.md). The phone test passed: the engine stays PixiJS + Capacitor.
- The project is set up, with one check command. Large numbers (`packages/num`), the tables (`packages/data`), the rules of one place (`packages/rules`) and the saved games (`packages/save`) are real; the page only says it starts.
- `packages/services` holds the ten service interfaces, each with a fake and contract tests that real adapters must pass; the browser page runs on the fakes. `Clock` works out game time by the owner's rule ([game time](../ops/work-orders/WO-09.md)).
- [The back office](../ops/README.md) exists: policy, queue, ledger, report. The owner approved its levels and budgets.
- **New direction (2026-12-27):** single player first, a tour of places that never ends, a livelier kitchen ([decisions](DECISIONS.md)). Claude works through the orders and merges on its own ([how](../CLAUDE.md)); its choices are in [the list](CHOICES.md).

## Next
1. **WO-08, the robot player** and the pace, then WO-21, and WO-13: the first playable version, in the browser.
2. Then WO-20, 14, 22 and 23: the whole tour. The orders that need an account (WO-10 to WO-12, WO-15 to WO-17) are taken when the owner has it, and hold nothing else back.

## Waits for the owner
- **A yes to the eight new work orders** (WO-20 to WO-27: the tour, the living kitchen, the six places, events, the street, the regulars, the signature dish, the city). WO-13, the first playable version, needs WO-21.
- Sharing the back-office kit with the other projects: [the proposal](KIT-PROPOSAL.md) recommends waiting for a second project.
- Before the game can go on a phone as an app: the personal Google Play account and the signing key ([steps](../ops/SETUP.md)). The test purchase needs the account too (rest of WO-04).
- Before anything is sold: look again at the public address and phone number a personal Google account shows (plan section 13, K-ACC-09, K-ACC-11).
- Before launch: the steps to secure the name, at the end of [the name check](research/15-name-check.md#chosen-name-leftover-lane-deeper-check-2026-12-26).

## Open risks
- The rules pay more than the first simulation did (the line, freshness, the meter), so the game now goes faster than the design's table. WO-08 measures it and sets the numbers.
- The simulation says the endless tour holds, but it leaves out cards and the rules of the places. WO-20 proves it on the real rules.
- No cheap phone was tested, by the owner's choice. Look again when testers join in version 0.1.
- Three Google dates fall in February 2027 (K-ACC-12, K-REL-15, K-REL-18): `npm run facts -- 2027-02-15` shows them.
- The ledger is a file in git: two branches don't see each other's lines. WO-10 must decide where the build workflow writes its line before it uploads anything.

## Traps found
- Node 22 is the cloud default; this project refuses it (K-TECH-01, K-TECH-19).
- For the Android shell in WO-10: K-TECH-03 to K-TECH-05. In the trial app the picture stopped short of the bottom of the screen, and the status bar icons were white on a light background.
- The bot check is a first version; WO-08 completes it.
- Saved games: until testers get a build, format 1 may change and its sample is made again. From the first build for testers on, it is listed with its sample's SHA-256 in `released-formats.json` and never changes: WO-10 runs `check-saves.ts --for-testers`.
- For the save adapter in WO-10: `write` must flush to the disk before it returns, `rename` replaces, and one app open at a time (a lock), since `save` only finds a second store, it can't stop one. The app answers `broken` with a choice to start again (`startAgain`, which moves the unreadable copies aside as `kept-save-N.json` for a later screen; on `not broken` show the latest load, on `failed` say the game isn't being saved), and `changed` by loading again. An import screen tries one `step` and one `away` before it replaces a game.
- `packages/save` reads files through a `Files` shape that throws: `throwingFiles(storage)` in `packages/services` gives it, so the app joins the two in WO-13.
- The limits on feedback issues and remote settings are in the policy, but nothing applies them before WO-16 and WO-12.
