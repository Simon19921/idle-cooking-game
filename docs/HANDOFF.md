# Handover note

Rewritten at the end of each work order, under 40 lines. Last: 2026-12-27, after WO-03 was built.

## Where things stand
- The architecture, the work orders and the plan's five choices are [decided](DECISIONS.md). The phone test passed: the engine stays PixiJS + Capacitor.
- The project is set up: empty packages, one check command, a page that only says it starts.
- [The back office](../ops/README.md) exists: policy, queue, ledger, report. Its policy is not approved yet, so every action is asked first.

## Next
1. When the owner says yes to the levels and budgets: put the date in `ops/policy.yaml`, write the decision in [the decisions](DECISIONS.md) (A-07, assumptions 3 and 4), then move WO-03 to verifying and done.
2. **WO-05, large numbers and data tables**, then WO-06, the rules of the game.

## Waits for the owner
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
- The limits on feedback issues and remote settings are in the policy, but nothing applies them before WO-16 and WO-12.
