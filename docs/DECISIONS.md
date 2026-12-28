# Decisions

Newest first. One decision has one home: where it is already explained elsewhere, this page gives its number, its answer and the link. A decision is never edited, only replaced by a newer dated one. Standing rules and checked facts are in [knowledge](../knowledge/README.md).

## 2026-12-28 · Changing the phone's clock never moves game time
The owner's rule (K-OWN-09): changing the phone's time or time zone must never move the game's time forward or back, because in an idle game time is the reward. Game time comes from the phone's clock that counts from start-up and that nobody can set (K-TECH-20), from the server's time when online, and only as a last resort from the wall clock, then held until checked. How it works: [the architecture](ARCHITECTURE.md#game-time). Built in WO-06, WO-07, WO-09, WO-10 and WO-20.

The cost for an honest player: after the phone was restarted while offline, away earnings wait for the next connection, shown on screen, instead of being paid at once.
**Would change if** testers find the wait after a restart annoying, or a phone or browser can't give a start-up clock: then a smaller part could be paid at once.

## 2026-12-28 · A testers' board from version 0.1
The owner wants a leaderboard from the early builds on, so testers see who got furthest and feel some competition, while the game stays single player first. The game has no floors: the board ranks by **kitchen** (one more after each clean-out), then stars, then who got there first, and shows the furthest dish. The owner chose a small Cloudflare function with a D1 table over Play Games leaderboards and an early Supabase project, because only it reaches the 0.1 testers in the browser and on the phone, at $0 within K-SERV-04 and K-SERV-25. Built in [WO-20](../ops/work-orders/WO-20.md); rules in [the design](GAME-DESIGN.md#the-testers-board-from-01).

It is an exception to K-OWN-04 and to the plan's "an offline save is never ranked" ([section 7](PLAN.md#7-brigades-war-chat-regions)), and only for this: the game plays fully offline, the board never gives a reward, and it is cleared at launch. Moving the phone's clock can't lift a row, because of [the rule on game time](#2026-12-28--changing-the-phones-clock-never-moves-game-time).

Left out: Play Games (needs the Play account and our own plugin for Capacitor 9, and only works in installed Play builds, so not before about April); Supabase now (its free tier pauses after 7 quiet days and keeps no backups, K-SERV-13 and K-SERV-14).
**Would change if** strangers or cheating spoil the board, the free limits are reached, or the owner wants the board after launch: then it moves to the 2.0 plan, with scores checked by the server.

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
