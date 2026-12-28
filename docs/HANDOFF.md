# Handover note

Rewritten at the end of each work order, under 40 lines. Last: 2026-12-28, after WO-09.

## Where things stand
- The architecture, the work orders and the plan's five choices are [decided](DECISIONS.md). The phone test passed: the engine stays PixiJS + Capacitor.
- The project is set up: empty packages, one check command, a page that only says it starts.
- `packages/services` holds the ten service interfaces, each with a fake and contract tests that real adapters must pass; the browser page runs on the fakes. `Clock` works out game time by the owner's rule ([game time](../ops/work-orders/WO-09.md)).
- [The back office](../ops/README.md) exists: policy, queue, ledger, report. The owner approved its levels and budgets.

## Next
1. **WO-05, large numbers and data tables**, then WO-06, the rules of the game.

## Waits for the owner
- Nothing blocks the next order.
- Sharing the back-office kit with the other projects: [the proposal](KIT-PROPOSAL.md) recommends waiting for a second project.
- Later: create the personal Google Play account. The test purchase needs it (rest of WO-04).
- Before anything is sold: look again at the public address a personal Google account shows (plan section 13, K-ACC-09).
- Before launch: the steps to secure the name, at the end of [the name check](research/15-name-check.md#chosen-name-leftover-lane-deeper-check-2026-12-26).

## Open risks
- No cheap phone was tested, by the owner's choice. Look again when testers join in version 0.1.
- Three Google dates fall in February 2027 (K-ACC-12, K-REL-15, K-REL-18): `npm run facts -- 2027-02-15` shows them.
- The ledger is a file in git: two branches don't see each other's lines. WO-10 must decide where the build workflow writes its line before it uploads anything.

## Traps found
- Node 22 is the cloud default; this project refuses it (K-TECH-01, K-TECH-19).
- For the Android shell in WO-10: K-TECH-03 to K-TECH-05. In the trial app the picture stopped short of the bottom of the screen, and the status bar icons were white on a light background.
- The data, save and bot checks are first versions; WO-05, WO-07 and WO-08 complete them.
- `packages/save` (WO-07) reads files through a `Files` shape that throws: `throwingFiles(storage)` in `packages/services` gives it, so the app joins the two in WO-13.
- The limits on feedback issues and remote settings are in the policy, but nothing applies them before WO-16 and WO-12.
