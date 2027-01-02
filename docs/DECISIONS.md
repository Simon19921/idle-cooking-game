# Decisions

Newest first. One decision has one home: where it is already explained elsewhere, this page gives its number, its answer and the link. A decision is never edited, only replaced by a newer dated one. Standing rules and checked facts are in [knowledge](../knowledge/README.md).

## 2027-01-02 · The browser test version pays a closed page
The owner's answer: fine, as long as time can't be cheated in the real app. A browser has no clock that runs while the page is closed, and its own clock stops while the phone sleeps, so the test version trusts the wall clock for the time between two visits and for that sleep, up to the away cap, and never pays the same hours twice. Two locks keep it out of the real app: only the browser build turns it on (`apps/game/src/services.ts`), and `payOnWallClock` refuses any phone that counts its starts. A test moves the clock of such a phone, restarted or not, and gets nothing.

The cost, in the test version only: after a visit with the clock set ahead, closed time pays nothing until the real date catches up, since paying it would pay the same hours twice. No saved coins are lost. If a browser game is ever brought into the Android app, a `highestTimeSeen` in the future must be corrected first.
**Would change if** other people get the browser version, or the testers' board opens (WO-29): a browser game could then climb it by moving its clock, so the setting goes off or its rows stay off the board.

## 2026-12-29 · The save keeps all of game time, and its format number is under the checksum
A risk review of the merged saves (WO-07) found three gaps: only `highestTimeSeen` was saved of game time, a save could lower it, and one damaged digit of the format number read as a newer game and stopped saving for good. Format 1 has not gone to testers, so it changes in place: the save now holds the clock's whole mark under `time` ([architecture](ARCHITECTURE.md#4-data-structure-ownership-relationships)), the store never writes a lower `highestTimeSeen` than it has seen, the checksum covers the format number with the body, only the newest readable copy can say "newer", and a read that fails is tried once more before an older copy is taken. Times may now be fractions of a millisecond, as a browser's start-up clock gives them.
**Would change if** a phone shows that a second read never helps, or format 1 has to be released before WO-13 saves in the browser.

## 2026-12-29 · Small moments and long goals
The owner had 32 features of the idle game Idle Slayer judged for fit with Leftover Lane, then asked for the strong ones in the plan, the ones that fit with changes where Claude judges them a good fit, and nothing for the rest. Seventeen join the [design](GAME-DESIGN.md#small-moments-and-long-goals), from 0.1 to 1.2: callers and parcels at the back door, Full steam, certificates, the inspector's visit, errand cooks, house rules and ten smaller ones. Five are kept in mind without a date. Their names, art and text are our own (the brief's rule on originals).

They add no currency and are never sold; the only new ad is the errand taxi. Temporary boosts add instead of multiplying, so the Rush hour ad keeps its worth.
**Would change if** the robot player shows that callers, parcels and Full steam shorten a place by more than a quarter for the keen player, or testers find the knocks a chore.

## 2026-12-29 · Skipping an ad still pays 10%
The owner asked to be able to skip an ad entirely and still get about 10% of its reward. Each ad button now offers Skip beside Watch, before any ad plays, as set out in [the plan's section 6](PLAN.md#6-money-ads-bundles-events). AdMob's rules for rewarded ads don't cover a reward given without an ad, and saying no must not get in the way of the game (K-ADS-17). An ad closed early still pays nothing, because AdMob reports no partial watch (K-ADS-15).
**Would change if** too few players watch ads in the tests (the plan's target is 35% a day), or AdMob's rules start to cover it.

## 2026-12-28 · The kitchen garden is the first talent system
The owner asked for talent ideas that fit the design, and picked the first one to add: the [kitchen garden](GAME-DESIGN.md#the-kitchen-garden-10). Compost plants beds that grow on game time, also while away, into small bonuses kept for good. It adds no currency, gives compost a lasting use, and leaves the first place as it is. Built in [WO-28](../ops/work-orders/WO-28.md), for 1.0.

Kept for later: an apron of patches earned at each move (a classic tree), a travelling crew with mentors, a recipe notebook that colours in by itself, and techniques picked at each move.
**Would change if** players find the timers a chore, or the robot player shows the garden shortens a lap by a quarter or more.

## 2026-12-28 · Three additions after an outside review of the first blueprint
The owner said yes to all three. The exact rules are in the files named.
- **A speed upgrade helps the dish already cooking**, not only the next one: the player sees the effect of what they just bought ([design](GAME-DESIGN.md#1-the-line), WO-06). **Would change if** it allows a trick that beats normal play.
- **A 90-day run of the robot player**, beside the 30-day one, to see where progress stalls (WO-08).
- **Missing art gets a marked placeholder**, never an invented picture, so the look stays one (WO-13, WO-14).

## 2026-12-28 · One lead, eight specialists
The owner asked to use the multi-agent plan of ChatGPT's review: each work order has a lead session and eight specialist roles, each owning its folders, with shared contracts changed only through the lead. Written in [the team](TEAM.md), with `.claude/agents/`, `.claude/rules/` and a hook that sends a session back while `npm run check` fails. Kept from this project: the work orders as the schedule, the policy's limits and models, the reviewers. Left out: Claude Code agent teams (experimental, terminal only), and Haiku for data until the owner adds a policy line.
**Would change if** the roles cost more than they save at 8 hours a week, or agent teams leave the experimental stage.

## 2026-12-28 · Changing the phone's clock never moves game time
The owner's rule (K-OWN-11): changing the phone's time or time zone must never move the game's time forward or back, because in an idle game time is the reward. Game time comes from the phone's clock that counts from start-up and that nobody can set (K-TECH-20), from the server's time when online, and only as a last resort from the wall clock, then held until checked. How it works: [the architecture](ARCHITECTURE.md#game-time). Built in WO-06, WO-07, WO-09, WO-10 and WO-29.

The cost for an honest player: after the phone was restarted while offline, away earnings wait for the next connection, shown on screen, instead of being paid at once.
**Would change if** testers find the wait after a restart annoying, or a phone or browser can't give a start-up clock: then a smaller part could be paid at once.

## 2026-12-28 · A testers' board from version 0.1
The owner wants a leaderboard from the early builds on, so testers see who got furthest and feel some competition, while the game stays single player first. The game has no floors: the board ranks by **kitchen** (one more after each clean-out), then stars, then who got there first, and shows the furthest dish. The owner chose a small Cloudflare function with a D1 table over Play Games leaderboards and an early Supabase project, because only it reaches the 0.1 testers in the browser and on the phone, at $0 within K-SERV-04 and K-SERV-25. Built in [WO-29](../ops/work-orders/WO-29.md); rules in [the design](GAME-DESIGN.md#the-testers-board-from-01).

It is an exception to K-OWN-04 and to the plan's "an offline save is never ranked" ([section 7](PLAN.md#7-brigades-war-chat-regions)), and only for this: the game plays fully offline, the board never gives a reward, and it is cleared at launch. Moving the phone's clock can't lift a row, because of [the rule on game time](#2026-12-28--changing-the-phones-clock-never-moves-game-time).

Left out: Play Games (needs the Play account and our own plugin for Capacitor 9, and only works in installed Play builds, so not before about April); Supabase now (its free tier pauses after 7 quiet days and keeps no backups, K-SERV-13 and K-SERV-14).
**Would change if** strangers or cheating spoil the board, the free limits are reached, or the owner wants the board after launch: then it moves to the 2.0 plan, with scores checked by the server.

## 2026-12-28 · Rush hour ads stack instead of coming in lengths
The owner asked for short, medium and full ads paying part, more or all of a reward. AdMob doesn't allow it: the ad sets its own length and a partly watched ad pays nothing (K-ADS-14, K-ADS-15). The owner chose stacking instead: each Rush hour ad gives 30 minutes of x2, and each further ad adds 30 more, within the 4 a day of [the plan's section 6](PLAN.md#6-money-ads-bundles-events). Every ad pays its own share, so stopping early loses nothing.
**Would change if** AdMob lets an app choose the length, or players find stacking tedious in the tests.

## 2026-12-27 · Single player first, and a tour that never ends
Asked by the owner ([brief](BRIEF.md#added-by-the-owner-on-2026-12-27)), with these answers:

| # | Question | Answer |
|---|---|---|
| P-6 | How the game loops | A world tour of places, each with its dishes, scenery and one special rule. After the last place it starts again with bigger numbers and new mixes of rules, forever. Stars and recipe cards carry over |
| P-7 | When it launches | With the loop done. May 31, 2027 stays the target, and moves if the loop is not good enough |
| P-8 | Multiplayer | Only after the single-player systems of [the design](GAME-DESIGN.md#later-systems-one-per-update), and only if players come back |
| P-9 | Animations | More of them, with the stations acting on each other, faster with efficiency but never blurred ([design](GAME-DESIGN.md#a-living-kitchen)) |

This replaces the plan of one kitchen restarted for stars, and recipe cards that had to be bought again.

## 2026-12-27 · Claude works on its own (A-11)
- **Merges:** Claude merges by itself when every check passes and the independent review approved that exact commit. Store releases stay the owner's.
- **Reviews:** up to four rounds for a pull request, then that part stops and the owner is told.
- **Tests on the phone:** Claude sends a version to try and goes on without waiting. The owner's remarks come first when they arrive.
- **Details of the game** (names, places, rules, prices inside the game, sounds, animations): Claude decides within the plan and the chosen look, and keeps the list in [the choices](CHOICES.md), which the owner can overturn at any time.
- **Unchanged:** real money, accounts, terms, keys and releases are always the owner's.

**Would change if** a merge breaks something the checks and the review should have caught.

## 2026-12-27 · The starting levels and budgets are approved (A-07, assumptions 3 and 4)
The owner said yes to the values of [the policy](../ops/policy.yaml), the only place that holds them: what Claude does alone, reports or asks, $0 without asking and $50 at most a month, ad tests counted apart. Draft pull requests no longer need a yes. Merging still did, until A-11 the same day.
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
