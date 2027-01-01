# Handover note

Rewritten at the end of each work order, under 40 lines. Last: 2026-12-30, after WO-13 part 1 and the fixes of the review of main ([pull request](https://github.com/Simon19921/idle-cooking-game/pulls?q=head%3Aclaude%2Freview-fixes)); the tour (WO-20) merged 2027-01-01.

## Where things stand
- The architecture, the work orders and the plan's five choices are [decided](DECISIONS.md). The phone test passed: the engine stays PixiJS + Capacitor.
- The project is set up, with one check command. Large numbers (`packages/num`), the tables (`packages/data`), the rules with the whole tour of places (`packages/rules`, WO-20), the saved games (`packages/save`) and the robot player (`packages/bot`) are real. The page shows the living kitchen (WO-21) and the menus of the first ten minutes, with saving (WO-13 part 1). WO-13 stays `approved` in its file until WO-21's browser checks end, since the two can't run side by side.
- `npm run check` plays 30 days with a light, a normal and a keen player and fails when the pace misses [its targets](../ops/reports/pace.md); the robot player steps the real rules tick by tick, so 30 days take about 14 s on four cores. `npm run pace` plays 90 days to show the longest wait between two purchases.
- `packages/services` holds the ten service interfaces, each with a fake and contract tests that real adapters must pass. `Clock` works out game time by the owner's rule ([game time](../ops/work-orders/WO-09.md)).
- [The back office](../ops/README.md) exists: policy, queue, ledger, report. The owner approved its levels and budgets.
- **New direction (2026-12-27):** single player first, a tour of places that never ends, a livelier kitchen ([decisions](DECISIONS.md)). Claude works through the orders and merges on its own ([how](../CLAUDE.md)); its choices are in [the list](CHOICES.md).

## Next
1. **WO-13, the first playable version**, in the browser. For WO-21, a session with a browser still measures a frame and runs the screen reviewer.
2. WO-20, the tour, is merged (2027-01-01, before Claude's review: the owner reviews it). Then WO-14, 22 and 23. The orders that need an account (WO-10 to WO-12, WO-15 to WO-17) are taken when the owner has it, and hold nothing else back.

## Waits for the owner
- **A yes to the proposed work orders** (WO-22 to WO-28: the six places, events, the street, the regulars, the signature dish, the city, the kitchen garden). The owner said yes to WO-21 on 2026-12-28 and to WO-20 on 2026-12-29. The approved WO-14, WO-15 and WO-17 each need one of them, so they can't start before.
- **Turning on branch protection for `main`**, so that GitHub requires the new `check` job before a merge: a repository setting only the owner can change.
- Sharing the back-office kit with the other projects: [the proposal](KIT-PROPOSAL.md) recommends waiting for a second project.
- Before the game can go on a phone as an app: the personal Google Play account and the signing key ([steps](../ops/SETUP.md)). The test purchase needs the account too (rest of WO-04).
- Before anything is sold: look again at the public address and phone number a personal Google account shows (plan section 13, K-ACC-09, K-ACC-11).
- Before launch: the steps to secure the name, at the end of [the name check](research/15-name-check.md#chosen-name-leftover-lane-deeper-check-2026-12-26).

## Open risks
- **The line can't speed up the first place yet.** Without it, the normal player already leaves the first place after 38 h, just over the plan's 36 h floor, so the step prices were raised until the line barely matters there ([choices](CHOICES.md)). A stronger line needs the owner's stars numbers to ask for more.
- The tour holds on the real rules only because a place asks for the stars of the path plus 50, and half of any stars ahead, not the stars held plus 50 ([choices](CHOICES.md)): with the design's first wording, late leaving made each later place longer. `npm run tour` plays 20 laps and every early mix in about 5 minutes; run it after changing the rules or their tables ([its report](../ops/reports/tour.md)).
- The five rules are first drafts with gentle numbers, and until WO-22 every place has the same six dishes. Only players can say whether a mix feels different.
- No cheap phone was tested, by the owner's choice. Look again when testers join in version 0.1.
- Three Google dates fall in February 2027 (K-ACC-12, K-REL-15, K-REL-18): `npm run facts -- 2027-02-15` shows them.
- The ledger is a file in git: two branches don't see each other's lines. WO-10 must decide where the build workflow writes its line before it uploads anything.

## Traps found
- Pictures of the scene without a browser: PixiJS's canvas drawing runs in Node on `@napi-rs/canvas` (how in [WO-21](../ops/work-orders/WO-21.md)); it is not a project package.
- For the Android shell in WO-10: K-TECH-03 to K-TECH-05. In the trial app the picture stopped short of the bottom of the screen, and the status bar icons were white on a light background.
- Saved games: until testers get a build, format 1 may change and its sample is made again. From the first build for testers on, it is listed with its sample's SHA-256 in `released-formats.json` and never changes: WO-10 runs `check-saves.ts --for-testers`.
- For the save adapter in WO-10: `write` must flush to the disk before it returns, `rename` replaces, and one app open at a time (a lock), since `save` only finds a second store, it can't stop one. The app answers `broken` with a choice to start again (`startAgain`, which moves the unreadable copies aside as `kept-save-N.json` for a later screen; on `not broken` show the latest load, on `failed` say the game isn't being saved), and `changed` by loading again. An import screen tries one `step` and one `away` before it replaces a game.
- `packages/save` reads files through a `Files` shape that throws: `throwingFiles(storage)` in `packages/services` gives it, so the app joins the two in WO-13.
- The limits on feedback issues and remote settings are in the policy, but nothing applies them before WO-16 and WO-12.
