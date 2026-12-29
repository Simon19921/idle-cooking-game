# Decisions

Newest first. One decision has one home: where it is already explained elsewhere, this page gives its number, its answer and the link. A decision is never edited, only replaced by a newer dated one. Standing rules and checked facts are in [knowledge](../knowledge/README.md).

## 2026-12-29 · Skipping an ad still pays 10%
The owner asked to be able to skip an ad entirely and still get about 10% of its reward. Each ad button now offers Skip beside Watch, before any ad plays, as set out in [the plan's section 6](PLAN.md#6-money-ads-bundles-events). AdMob's rules for rewarded ads don't cover a reward given without an ad, and saying no must not get in the way of the game (K-ADS-17). An ad closed early still pays nothing, because AdMob reports no partial watch (K-ADS-15).
**Would change if** too few players watch ads in the tests (the plan's target is 35% a day), or AdMob's rules start to cover it.

## 2026-12-28 · Rush hour ads stack instead of coming in lengths
The owner asked for short, medium and full ads paying part, more or all of a reward. AdMob doesn't allow it: the ad sets its own length and a partly watched ad pays nothing (K-ADS-14, K-ADS-15). The owner chose stacking instead: each Rush hour ad gives 30 minutes of x2, and each further ad adds 30 more, within the 4 a day of [the plan's section 6](PLAN.md#6-money-ads-bundles-events). Every ad pays its own share, so stopping early loses nothing.
**Would change if** AdMob lets an app choose the length, or players find stacking tedious in the tests.

## 2026-12-27 · The starting levels and budgets are approved (A-07, assumptions 3 and 4)
The owner said yes to the values of [the policy](../ops/policy.yaml), the only place that holds them: what Claude does alone, reports or asks, $0 without asking and $50 at most a month, ad tests counted apart. Draft pull requests no longer need a yes; merging still does, each time.
**Would change if** the owner raises a level as trust grows, or a budget is too tight.

## 2026-12-27 · The architecture is approved (A-01 to A-10)
The owner approved [the architecture](ARCHITECTURE.md) with its work orders, the phone test before the back office. The reasons, and what would change each one, are in [its section 17](ARCHITECTURE.md#17-decisions).

| # | Decision | State |
|---|---|---|
| A-01 | Two halves, game and back office | approved 2026-12-27 |
| A-02 | One repository for each business, the shared kit in the tools repository | approved 2026-12-27 |
| A-03 | The repository is the queue, the ledger and the knowledge base | approved 2026-12-27 |
| A-04 | Scripts decide whether work is done; AI review is advice | approved 2026-12-27 |
| A-05 | Every outside service behind an interface with a fake | approved 2026-12-27 |
| A-06 | One pure rules package for the game, the robot player and a later server | approved 2026-12-27 |
| A-07 | Autonomy levels in a policy file, raised by the owner only | approved 2026-12-27; the levels themselves too, see above |
| A-08 | Separate test and production projects for every service | approved 2026-12-27 |
| A-09 | Nothing runs on a local PC | approved 2026-12-27 |
| A-10 | The engine is PixiJS + Capacitor | approved, then confirmed by the phone test below |

**The seven assumptions of [section 18](ARCHITECTURE.md#18-assumptions-to-confirm)** were approved with the rest of the document, not answered one by one. The owner answered part of number 6 (hours, account) directly. Numbers 3 and 4 (levels, money budget) were asked again in WO-03 and answered the same day, see above.

## 2026-12-25 to 2026-12-27 · The plan's five choices
The full answers are in [section 13 of the plan](PLAN.md#13-your-decisions).

| # | Choice | Answer | Date |
|---|---|---|---|
| P-1 | Which game | Idea 1 | 2026-12-25 |
| P-2 | Which look | Look 2, deeper, from plain ink to colour | 2026-12-27 |
| P-3 | Hours each week | 8, Claude doing most of the coding | 2026-12-27 |
| P-4 | Google account | Personal, not created yet | 2026-12-27 |
| P-5 | Name | Leftover Lane | 2026-12-26 |

## 2026-12-27 · The engine stays PixiJS + Capacitor (A-10 confirmed)
The phone test (WO-04) passed on the owner's Google Pixel 9a (Android 17, WebView 159, 60 Hz):

| Check | Needed | Measured |
|---|---|---|
| Start, middle of three | under 3 s | 0.41 s (0.62, 0.35, 0.41) |
| 60 pictures, page / Android | 50 a second | 60.0 / 59.9, no late image |
| List of 1,000 rows, page / Android | 50 a second | 60.0 / 58.7, no late image |
| 300 pictures (extra) | none | 60.0 / 59.7 |
| Google's test ad | reward arrives | yes |

**No cheap phone was tested: the owner's choice.** They asked to assume the speed is good enough there from these results. So a slow phone remains a risk, not a measured fact. It is looked at again when testers with other phones join (version 0.1), before most of the content is built.

**Not done yet:** the test purchase (needs the Play account).

**Seen on the screenshot, for the real app:** the picture stopped short of the bottom of the screen, and the status bar icons were white on a light background.
