# Master architecture (Work Order 00)

**Status: approved by the owner on 2026-12-27, with the work orders.** The phone test (WO-04) comes before the back office (WO-03).
Written 2026-12-26 from the owner's Work Order 00 (sent 2026-12-25, 21:38 Toronto time), [the plan](PLAN.md), [the design](GAME-DESIGN.md) and [the research](research/). The numbered work orders are in [ops/work-orders/](../ops/work-orders/).

**In one paragraph:** the system has two halves. The **game** (Leftover Lane) is a set of small modules around one pure rules package, with every outside service behind an interface. The **back office** is what builds and runs it: a verified knowledge base, work orders as a persistent queue, a policy file that holds budgets, permissions and autonomy levels, an append-only ledger that prevents duplicate actions, and checks that a script can run. The back office knows nothing about cooking, so the same kit can run another business (the kitchen app, a next game) in its own workspace, with its own money, accounts and limits.

## Contents
1. [Reading the request: what "business" means here](#1-reading-the-request)
2. [The shape of the system](#2-the-shape-of-the-system)
3. [Game modules and their interfaces](#3-game-modules-and-their-interfaces)
4. [Data: structure, ownership, relationships](#4-data-structure-ownership-relationships)
5. [The verified knowledge base](#5-the-verified-knowledge-base)
6. [Who does what: AI agents, ordinary software, integrations, the owner](#6-who-does-what)
7. [Autonomy and when a human must step in](#7-autonomy-and-when-a-human-must-step-in)
8. [Budgets, permissions and limits](#8-budgets-permissions-and-limits)
9. [Jobs, queues, retries and recovery](#9-jobs-queues-retries-and-recovery)
10. [No duplicate actions, and proof that work was done](#10-no-duplicate-actions-and-proof-that-work-was-done)
11. [Monitoring, statistics and error reports](#11-monitoring-statistics-and-error-reports)
12. [Test and production, and switching new things on](#12-test-and-production)
13. [Pausing, repairing and replacing a part](#13-pausing-repairing-and-replacing-a-part)
14. [Protecting what already exists](#14-protecting-what-already-exists)
15. [Running it with Claude only, and what a local PC changes](#15-running-it-with-claude-only-and-what-a-local-pc-changes)
16. [Someone else can run it](#16-someone-else-can-run-it)
17. [Decisions](#17-decisions)
18. [Assumptions to confirm](#18-assumptions-to-confirm)
19. [Dependencies](#19-dependencies)

---

## 1. Reading the request

The request asks for a system that can "support multiple businesses independently". No document in this repository names other businesses, so this draft assumes:

- **A business** is one product with its own money, accounts and players: Leftover Lane now; the kitchen app and a next game possibly later.
- **"Independently"** means one business's failure, spending or data never touches another's. Each has its own repository, store account (or app), service projects, secrets, budget and ledger.
- **"Reusable"** means the back office (policy format, queue, ledger, checks, agent instructions) lives once, in the shared tools repository, and each business uses a pinned version of it.
- The business objectives for the game are those of the plan: learn cheaply whether players come back (gates 1 and 2), at almost no running cost, then grow only if the numbers say so.

If the owner meant something else (for example several games sharing one back end, or businesses that are not software), sections 2 and 4 change; the rest holds.

## 2. The shape of the system

```text
                    OWNER (decides, pays, signs, approves)
                         │  approvals, decisions, budgets
                         ▼
┌──────────────────────── BACK OFFICE (one per business, same kit) ────────────────────────┐
│ Knowledge base    Work-order queue     Policy file            Ledger         Reports     │
│ (verified facts,  (numbered orders,    (budgets, permissions, (every outside (daily      │
│  decisions)        states, retries)     autonomy, pauses)      action, once)  status)    │
│        ▲                 │                     │                    ▲            ▲       │
│        │           AI sessions (plan, build, review, triage)  ──────┘            │       │
│        │                 │ open branches, pull requests                          │       │
│        │                 ▼                                                       │       │
│        │     Checks (tests, simulation, save guard, data schema, build) ─────────┘       │
└────────┼─────────────────┼────────────────────────────────────────────────────────────────┘
         │                 ▼
┌────────┴──────────── THE GAME (Leftover Lane) ───────────────────────────────────────────┐
│ rules ◄── data      save        app (menus, scene)        services (interfaces + fakes)   │
│ (pure)    (tables)  (format,    android shell              ads · purchases · statistics  │
│                      migrations)                           crashes · remote settings     │
│                                                            feedback · storage · clock    │
└───────────────────────────────────────────────────────────────────────────────────────────┘
         ▲ integrations: Google Play, AdMob, RevenueCat, Firebase, Cloudflare, GitHub, (later) Supabase
```

**Three rules hold the whole thing together:**
1. **A script decides whether work is done, not an AI's opinion.** AI review is an extra pair of eyes; it never replaces a check.
2. **Every outside action goes through the ledger.** Anything that spends, publishes, uploads or creates is written once with a key, so it cannot happen twice.
3. **Every outside service sits behind our own interface with a fake.** The game runs, and every test runs, with no account anywhere.

## 3. Game modules and their interfaces

Each module is its own package with its own tests, and can be tested with no screen, no network and no clock.

| # | Module | Owns | Depends on | Talks to others through |
|---|---|---|---|---|
| G1 | `num` | Large numbers (wraps break_eternity.js) | nothing | `Num` type, `toString`/`parse` |
| G2 | `data` | Balance tables, recipes, cards, events calendar, strings, each with a schema | `num` | Validated, read-only objects; a version number |
| G3 | `rules` | The game itself: state, actions, time | `num`, `data` | `apply(state, action, data)`, `step(state, ticks, data)`, `away(state, ms, data)`, and `flow(state, data)` for the scene. No date, no randomness except a seeded generator in the state, no input or output |
| G4 | `save` | Save format, checksum, migrations, export code | `rules` (types only), `num` | `encode(saved)`, `decode(text)` with result codes and migrations, `openStore(files)`, `toCode`, `fromCode`. Never throws away unknown fields |
| G5 | `services` | The interfaces below and their fakes | nothing | Typed interfaces; each call returns a result, never a crash |
| G6 | `app` | Menus (React), kitchen scene (PixiJS), sound, the game loop | all above | Reads state, sends actions to `rules`; calls `services` only |
| G7 | `android` | The Capacitor shell, the real service adapters, signing | `app` | Adapters implement `services` interfaces |
| G8 | `bot` | The robot player and pacing targets | `rules`, `data` | Command line: plays N simulated days, prints times, fails outside targets |
| G9 | `tools` | Data validator, save guard, asset check, release notes | the packages | Command line, exit code 0 or 1 |
| G10 | `edge` (from 0.1) | Small Cloudflare functions: the testers' board (0.1), remote settings file, feedback intake (0.8) | `data` schema, `services` types | HTTPS with a versioned path (`/v1/…`) |
| G11 | `server` (only after gate 2) | Accounts, cloud save, brigades, war scores | `rules` (the same package checks submissions) | Versioned API; expand first, remove later |

**Service interfaces (G5)**, each with a fake for tests and the browser build:

| Interface | Real adapter | What the fake does |
|---|---|---|
| `Storage` | Capacitor Filesystem, atomic write | Keeps files in memory; can simulate a crash mid-write |
| `Clock` | Start-up clock, boot count, server time, wall clock ([game time](#game-time)) | Time moves only when the test says so; the wall clock and the time zone can jump either way; the phone can restart; the server can be out of reach |
| `Ads` | AdMob rewarded | Grants or fails on command; can send "closed" without "rewarded" |
| `Purchases` | RevenueCat or Play Billing | Pending, bought, refunded, restored on command |
| `Stats` | Firebase Analytics | Records events in a list for tests to read |
| `Crashes` | Crashlytics | Records |
| `RemoteSettings` | Signed file on Cloudflare | Returns a given file, a broken one, or nothing |
| `Feedback` | Edge function | Queues; can be offline for days |
| `Board` | Edge function and D1 table (testers' board, 0.1 to 0.9) | Returns a given list, an error, or nothing; can be offline for days; refuses a name |
| `Consent` | Google's consent form | Answers yes, no or "not asked" |

### Game time
One exception to rules 1, 4 and 5, never in the Android app: [the browser test version](DECISIONS.md#2027-01-02--the-browser-test-version-pays-a-closed-page) believes the wall clock for a closed page and a sleeping phone, and moves `highestTimeSeen` to it.

The owner's rule ([decision](DECISIONS.md#2026-12-28--changing-the-phones-clock-never-moves-game-time)): **changing the phone's time or time zone never moves the game's time forward or back.** `rules` never reads a clock; the `Clock` service hands it milliseconds already checked, worked out like this:

1. **While the game runs,** time comes only from the start-up clock: `SystemClock.elapsedRealtime` on Android, which counts deep sleep and can't be set (K-TECH-20), and `performance.now` in the browser. The wall clock and the time zone are never read for game time. Saved times are UTC milliseconds; the time zone only formats dates on screen.
2. **Away, phone not restarted:** each save keeps the start-up clock and the boot count (K-TECH-21). If the boot count is the same on return, time away is the difference of the start-up clock, whatever the wall clock says.
3. **Online:** every answer of the edge functions carries the server's time. The game keeps the latest one with the start-up clock at that moment, and from then on "now" is that time plus the start-up clock since. Daily rewards, event dates and the board use this "now".
4. **Away after a restart, or in the browser between visits:** only then is the wall clock used, counted from when the held time began, minus what was paid since, so turning the clock back gives nothing and is never counted twice. The wall clock never moves `highestTimeSeen`, the game's "now": only the start-up clock and the server do. That time is **held**: shown as "waiting for a time check" and paid at the next connection, as much of it as the server's time confirms, never more than the away cap. The rest is dropped.
5. **Never lost:** a clock that moved back takes nothing away, and earnings already paid are never taken back.
6. **Seen, not punished:** when the wall clock and the server's time differ by more than 5 minutes, statistics count a `clock_moved` event, to know how often it happens.

**How modules talk:** only through these interfaces and the action list of `rules`. Screens never change state directly; they send an action, and `rules` returns the new state. This is what lets the robot player, the away earnings and, later, the server's checks all use the same code.

**Folder layout (proposed):**

```text
packages/num  packages/data  packages/rules  packages/save  packages/services  packages/bot
apps/game     android/       edge/           tools/        tools/kit (the shared back-office kit)
ops/          (the back office files of this business, section 9)
knowledge/    (the verified facts, section 5)
```

## 4. Data: structure, ownership, relationships

**Offline game (version 1).** There is no database: the player's save is the data. Its owner is the `save` module; only `rules` creates its content.

```text
Save  { formatVersion, createdAt, savedAt, seq, checksum of [format, body],
        time { highestTimeSeen, uptime, boots, server, held, heldSince, paidSinceHeld },
        state: Kitchen }
Kitchen { coins, compost, stars, spice (all Num),
          stations[ id → level, steps{prep,cook,serve} ],
          stock[ item → portions by freshness ],
          cards[ id → bought, framed ],
          meter { noWasteShare, window },
          event { id, state } | none,
          purchases[ productId → granted ]   ← mirror only; the store is the truth
          rewards  [ rewardId → claimedAt ]  ← idempotency keys for ad rewards
          settings, seed, version stamps }
```

**Who owns which data** (one owner each; everyone else reads):

| Data | Owner (writes) | Truth lives in | Copies |
|---|---|---|---|
| Game rules and numbers | `data` package (by pull request) | Repository | Bundled in each build; remote file can override a listed subset |
| Player progress | `save`, via `rules` | The phone | Last 3 copies on the phone, Android backup, export code; cloud save after 2.0 |
| What a player bought | Google Play (and RevenueCat) | The store | Mirror in the save, refreshed at each start |
| Remote settings and events | `edge` + release process | Signed file on Cloudflare | Cached on the phone; bundled fallback |
| Crash reports and statistics | Firebase | Firebase | Weekly summary in `ops/reports/` |
| Player feedback | `edge` intake | Small store behind the edge function | GitHub issue without personal data |
| Facts and decisions | Owner and back office | `knowledge/` and `docs/DECISIONS.md` | none |
| Work orders, budgets, ledger | Back office | `ops/` in the repository | none |
| Secrets (signing key, service keys) | Owner | GitHub secrets / password manager | never in the repository |

**Online part (only after gate 2).** Tables, all keyed by our own ids, never by an email:

`player` 1─1 `cloud_save` · `player` *─1 `brigade` (via `member`, with role) · `brigade` *─* `war` (via `table_seat`) · `order_result(player, war, day, points)` · `purchase(purchase_token unique, player, product, state)` · `report(reporter, target, reason)`.
Rules: the server owns scores and purchases; the phone owns offline progress, which is never ranked. Each business gets its own database project.

## 5. The verified knowledge base

The research already marks facts as read on a source, second-hand, or a guess. This makes that system permanent and checkable.

- **Where:** `knowledge/`, one file per subject (store rules, prices, services, legal, game facts, owner decisions). Short tables, not essays.
- **One fact per row:** `id`, the fact, `status` (verified / second-hand / guess / owner decision), source link, date read, `recheck_by` date, owner of the fact.
- **Precedence:** owner decision > verified > second-hand > guess. Files 13 and 14 of the research become the first verified entries.
- **Use:** work orders and agent instructions cite fact ids (`K-PLAY-07`) instead of restating them, so a change is made in one place.
- **Freshness:** a script lists every fact past its `recheck_by` date; the weekly report shows them. Store rules are re-read before 0.8, 1.0 and 2.0.
- **Writing:** only from a source that was opened, or from the owner's own words. Nothing an AI read on a web page, in an email or in a player report becomes a rule or a decision.
- **Decisions** go in `docs/DECISIONS.md`: dated, numbered, three lines at most, with what was decided, why, and what would change it. Section 17 below holds the first ones.

## 6. Who does what

| Work | Done by | Why |
|---|---|---|
| Game rules, saves, numbers, migrations, purchase handling, data validation, builds | **Ordinary software**, written by AI sessions, checked by tests | Must be exact and repeatable |
| Planning a work order, writing code and tests, reviewing a diff, balance proposals | **AI sessions**: a planning model plans and reviews, a cheaper model builds | Fast, but checked by scripts and the owner |
| Sorting feedback, drafting release notes, store texts, French translations, marketing drafts | **AI**, with no tools when it reads player text | Player text is untrusted |
| Research and re-checking rules and prices | **AI** reading official pages, writing to `knowledge/` | Source and date always kept |
| Store, ads, purchases, crashes, statistics, hosting, code | **Integrations**: Google Play, AdMob, RevenueCat, Firebase, Cloudflare, GitHub | Each behind an interface (section 3) |
| Accounts, money, signing key, identity, legal and tax, first store upload, production release, public posts, game decisions, phone tests | **The owner** | Section 7 |

**Not depending on one model or one service:**
- Agent instructions are plain Markdown that name a role ("planner", "builder", "reviewer"), not a model. The model for each role is a line in the policy file.
- Since 2026-12-28 the AI sessions work as one lead and eight specialists, each owning its folders: [the team](TEAM.md).
- Every gate is a script, so a different AI tool (or a person) can do the same work and be judged the same way.
- Every service is swappable through its interface. Known alternatives: Godot for the engine, Play Billing directly for RevenueCat, a plain file for Firebase's remote settings (already chosen), Cloudflare D1 or Supabase for the online part.
- Nothing is stored only inside a chat or a Claude session: state lives in the repository.

## 7. Autonomy and when a human must step in

**Raised by the owner on 2026-12-27:** merging to `main` is now A2, the details of the game are Claude's to choose ([the choices](CHOICES.md)), and the owner's tests on the phone no longer hold the next order ([A-11](DECISIONS.md)). The table keeps the starting values.

Every kind of action has a level. Levels live in the policy file, so the owner raises them one kind at a time as trust grows ("progressive autonomy").

| Level | Meaning | Starting examples |
|---|---|---|
| **A0, never automatic** | Only the owner does it | Paying, creating accounts, accepting terms, signing, legal and tax, production release, deleting a store listing or player data, sharing the signing key |
| **A1, propose** | AI prepares; the owner approves each one | Starting a work order, merging to `main`, sending a build to outside testers, public posts, ad tests that spend money, changing a price |
| **A2, act and report** | AI does it, the report says so; easy to undo | Internal-track builds, opening issues from feedback, updating `knowledge/` with sources, remote settings in **test** |
| **A3, silent** | Routine, reversible, inside the repository | Branches, draft pull requests, running checks, reports, rewriting the handover note |

**Always stop and ask the owner, whatever the level:**
1. A check fails twice after a fix, or a check would have to be weakened.
2. A save from a released version no longer opens.
3. Anything touching money, purchases, the signing key, personal data or store rules differs from the work order.
4. A budget in section 8 would be crossed.
5. Two sources disagree on a rule that matters, or the owner's decision seems to conflict with a fact.
6. A step is not covered by any work order.
7. Crash rate above 0.5% or a sharp fall in day-1 return after a release (the release is halted first, then the owner is asked).

**How the owner is asked:** one message, batched, with the choice, what each answer sets off, and a recommendation. No answer means the work waits; it never means yes.

## 8. Budgets, permissions and limits

One file per business, [`ops/policy.yaml`](../ops/policy.yaml), read by every session and every script. **That file has the values that count;** this is the example first proposed:

```yaml
business: leftover-lane
budgets:                    # per calendar month; "ask" = stop and ask past this
  money_usd:        { ask: 0,   hard: 50 }     # any spending at all is asked
  ad_tests_usd:     { ask: 0,   hard: 300 }    # plan section 8, only after launch
  github_minutes:   { ask: 1200, hard: 1800 }  # repo public since 2026-12-27: GitHub's own runners are free; this only catches runaway jobs
  claude_sessions:  { parallel_max: 2, subagents_max: 4 }
  review_runs:      { per_pr_max: 2 }          # the costly part of Kitchen Inventory
limits:
  work_order_attempts: 3        # then blocked, owner told
  feedback_issues_per_hour: 50  # GitHub's own limit is about 80 a minute
  remote_settings_changes_per_day: 3
models:                         # roles, not hard-coded models
  planner: opus
  builder: sonnet
  reviewer: opus                # only for saves, purchases, signing
autonomy:                       # section 7; owner raises these over time
  merge_main: A1
  internal_build: A2
  remote_settings_test: A2
  remote_settings_prod: A1
  production_release: A0
paused: []                      # e.g. [feedback_triage, android_build]
```

- **Claude usage is a budget too.** The plan's 5-hour limit stopped every session on 2026-12-25. Work orders carry a size (S, M, L); a session takes one at a time, starts large ones right after a reset, and writes its state before it can be cut off, so the next session resumes instead of redoing.
- **Permissions** follow the same file: which session may push, which secrets a workflow may read (only the release workflow reads the signing key), which accounts have admin rights (only the owner).
- A check script validates the policy file, so a typo can't silently loosen a limit.

## 9. Jobs, queues, retries and recovery

**The queue is the repository.** It survives every session, needs no server and costs nothing. The planning list moved into this format in WO-03; how to use it is in [the back office](../ops/README.md).

```text
ops/
  policy.yaml               budgets, permissions, autonomy (section 8)
  work-orders/WO-07.md      one file per order: goal, deliverables, acceptance, state
  ledger.jsonl              append-only log of outside actions (section 10)
  reports/2027-01-11.md     daily or weekly status
  runbooks/                 what to do when X breaks (section 16)
```

**States of a work order:** `proposed → approved → in progress → verifying → done`, with side states `blocked` (needs the owner, says why) and `failed` (attempts used up). Only the owner moves `proposed → approved` (level A1 at first). Each state change is a commit, so history shows who did what and when.

**Who runs the queue:**
- **Now:** Claude Code sessions. A session picks the lowest approved order, records "in progress" with its branch, works, and records the result. The owner's existing rule (an hourly wake-up into the same session) restarts work cut off by the usage limit.
- **Ordinary jobs** (tests, the robot player, builds, uploads) run as scripts: in the session, or in GitHub Actions for builds, or on the owner's PC (section 15).
- **Later, only if needed:** a small worker on a server with a SQLite queue. The order file format stays the same, so nothing else changes.

**Retries:** a job records its attempt number. Ordinary jobs retry by themselves (network, store API) up to 3 times with growing waits. A work order gets 3 attempts by sessions; then `failed`, with the error and what was tried, and the owner is told. A retry always starts from the recorded state, never from scratch.

**Independent failure:** each job touches only its own module and branch. A broken feedback function doesn't stop builds; a failed build doesn't stop content work. In the game itself, a failing service (no ads, no network, bad settings file) degrades to the fake's safe behaviour; the kitchen keeps cooking.

## 10. No duplicate actions, and proof that work was done

**Idempotency keys everywhere something leaves the system:**

| Action | Key | Effect of a repeat |
|---|---|---|
| Work order run | `WO-07#attempt-2` | Already done: skipped |
| Build upload to Play | version code | Play refuses the same code; ledger says "uploaded" |
| Release promotion | version code + track + fraction | Ledger entry already present: no new step |
| Feedback to issue | fingerprint (category, screen, error, version) | Counter and weekly comment, no new issue |
| Purchase grant | Play `purchaseToken` | Granted once; restore reads the store |
| Ad reward | ad network's reward event id + day | Claimed once; "closed" without "rewarded" grants nothing |
| Daily reward | highest day seen | Turning the clock back gives nothing |
| Remote settings publish | file hash | Same hash: nothing published |

**The ledger** (`ops/ledger.jsonl`) has one line per outside action: time, key, action, who (session or owner), result, and how it was checked. A job writes "starting" before and "done" or "failed" after. If it finds a "starting" with no end, it **checks the outside state first** (is the build on the track? does the issue exist?) before doing anything.

**Proof of done:** every work order lists acceptance checks, most of them scripts. "Done" needs: all checks green in the session, the outside state read back (the build is on the track, the file is served, the issue exists), and the handover note updated. An AI saying "done" is not proof.

## 11. Monitoring, statistics and error reports

Built in from the first playable version, not added at launch.

| What | How | Who looks |
|---|---|---|
| Crashes and freezes | Crashlytics + Play vitals; each report carries app version, save format, data version | Daily report; alert when the crash rate passes 0.5% (the plan's launch limit) |
| Game health | Analytics events from a fixed list in `data` (session start, first clean-out, ad offered/watched, purchase, return day 1/7/30) | Weekly report; gate 1 and 2 tables of the plan |
| In-game errors | `services.Crashes` non-fatal events with a short code (save decode failed, settings rejected, purchase pending) | Daily report |
| Players' words | Feedback panel → issues | Weekly sorting |
| Build and checks | Check results, time, minutes used | Every work order |
| Back office | Orders by state, budgets used, facts past their date, open owner questions | `ops/reports/`, the owner's one-page summary |

Statistics never collect names, emails or advertising ids, and personalised ads stay off until consent, as the plan says. The event list is reviewed by the risk reviewer, because it feeds Google's data form.

## 12. Test and production

| | Development | Test | Production |
|---|---|---|---|
| Where | Browser and session | Internal and closed tracks | Play Store |
| Ads | Fake | Google's test ad ids | Real ids |
| Purchases | Fake | License testers, sandbox | Real |
| Firebase | none | Its own project | Its own project |
| Remote settings | Local file | `settings/test.json` | `settings/prod.json` |
| Online (later) | Local database | Its own project | Its own project |
| Signing | Debug key | Upload key, Play App Signing | Same |

**How something new is switched on:**
1. Built behind a feature switch that is **off** in production by default.
2. Passes all checks, including old saves and the robot player.
3. On for the owner on the internal track; then for testers.
4. On in production for a fraction of players (remote settings), or shipped in a staged release (10%, 50%, 100% over 3 to 5 days).
5. Watched for 48 hours (crashes, errors, returns). Then the switch is removed in a later version.

Test builds can never read the production settings file or real ad ids: the build type picks them, and a check fails if a test build contains a production id.

## 13. Pausing, repairing and replacing a part

- **In the game:** each optional system (ads, events, feedback, purchases offer screen, later online) has a kill switch in remote settings. Off means the fake's safe behaviour. A crashed service never stops the game loop.
- **In the back office:** `paused:` in the policy file stops a job type; sessions and scripts skip it and say so in the report.
- **Replacing a part:** a new adapter implements the same interface and passes the same contract tests, then the old one is removed. Example: RevenueCat replaced by Play Billing without touching the shop screen.
- **Repairing:** a module is fixed on its own branch; its tests and the save guard must pass; the rest is not touched.
- **There is no going back on a phone.** A bad release is halted, then fixed by a newer one (plan, section 5).

## 14. Protecting what already exists

- **Saves:** every released save format has a sample in the tests, forever. A change that can't open one fails.
- **Purchases:** never removed from a player; a removed product keeps working for those who own it.
- **Documents and history:** new information goes in new files or new sections; research files keep their marks and dates; nothing is rewritten to hide a past choice. Owner decisions are never edited, only replaced by a newer dated one.
- **Repository:** no force push to `main`, no deleting branches, tags or releases without the owner. Each work order on its own branch.
- **Store and services:** no deleting a listing, track, database or player data without the owner (level A0). Online changes add first and remove only when no supported version needs the old part.
- **The other projects:** the kitchen app keeps its own repository, accounts and service projects. The game never writes there.

## 15. Running it with Claude only, and what a local PC changes

This answers the three questions of 2026-12-25 that the earlier session could not answer before its limit.

**What Claude can do on its own:** all code, tests, the robot player, builds through GitHub Actions, uploads to the internal track once set up, remote settings in test, feedback sorting, reports, research, store texts and translations, release notes, and marketing drafts.

**What only the owner can do, once:** create the Google Play account and pass identity checks ($25); create AdMob, RevenueCat and Firebase accounts; make the signing key and put it in GitHub secrets; create the Play service account; upload the very first build by hand (Google's rule); accept every set of terms; legal and tax advice.

**What only the owner can do, regularly:** decide (section 13 of the plan and A1 items), test on a real phone, approve production releases, post in public, recruit testers, answer anything that needs a person.

**What must exist for Claude-only running** (work order WO-03 lists the steps): the policy file, the queue, the handover note, the hourly resume rule, GitHub secrets for builds, and scheduled Claude Code tasks on the owner's account. No AI can pass Google's identity check or sign a contract, so "only Claude" means "the owner spends minutes a week, not hours".

**What a local PC or home server would change:**

| Part | Runs locally? | Saves | Effort |
|---|---|---|---|
| Claude itself | No: it runs at Anthropic | nothing | none |
| Hosting, statistics, crashes | Already free in the cloud | nothing | none |
| Android builds and emulator tests | Yes, as a self-hosted GitHub runner | Nothing now: the repo is public since Dec 27, 2026, so GitHub's own runners cost no minutes | A few hours once; the PC must be on, updated, and is then trusted with the signing key. GitHub advises against self-hosted runners on a public repo, because a fork's pull request could run code on them |
| Robot player, checks | Already run inside sessions | little | none |
| Online part later | Possible (self-hosted database) | about $25 a month | High: backups, uptime, security; not worth it for a live game |

**Recommendation:** nothing local. While the repo is public (since Dec 27, 2026), GitHub's own runners are free, and a PC runner holding the signing key would be exposed to pull requests from forks. Revisit only if the repo becomes private again. Never self-host the online part of a live game.

## 16. Someone else can run it

- `README.md` says how to install and run, in under 10 steps.
- `docs/HANDOFF.md` (under 40 lines, rewritten each time): where things stand, next order, open owner questions.
- `ops/runbooks/`: one page each for a lost save report, a crash spike, a bad release, a refund, a broken settings file, a leaked key, the usage limit stopping work.
- `knowledge/` and `docs/DECISIONS.md` explain why things are as they are.
- **Test of this:** before 1.0, a fresh session with no history (or another person) follows the handover and runbooks to ship a small fix to the internal track. If it needs to ask anything, the documents are fixed.

## 17. Decisions

All approved by the owner on 2026-12-27 ([the decisions](DECISIONS.md)).

| # | Decision | Why | Would change if |
|---|---|---|---|
| A-01 | Two halves: game and back office; the back office knows nothing of the game | Reusable for other businesses | The owner never runs a second business |
| A-02 | One repository per business; the shared kit in the tools repository, pinned by version | Independence, no shared failure | Many small businesses with the same code |
| A-03 | The repository is the queue, ledger and knowledge base | Free, survives sessions, readable by a person | Jobs need to run every few minutes |
| A-04 | Scripts are the gate; AI review is advice | Model independence, proof of done | never |
| A-05 | Every outside service behind an interface with a fake | Swappable, testable offline | never |
| A-06 | Pure `rules` package used by game, bot and later server | One truth for the rules | Engine switch to Godot (then the rules are ported once) |
| A-07 | Autonomy levels in the policy file, raised by the owner only | Progressive autonomy, safe start | never |
| A-08 | Separate test and production projects for every service | No test data in production | never |
| A-09 | Nothing local; a PC build runner only if the repo is private again and minutes run short | Lowest effort, and no runner exposed to forks of a public repo | Repo private again and minutes budget crossed |
| A-10 | Engine stays PixiJS + Capacitor unless the January trial fails | Plan section 3 | Trial too slow on a cheap phone |

## 18. Assumptions to confirm

1. "Multiple businesses" means the owner's own separate products (game, kitchen app, later ones), each kept apart (section 1).
2. The game's objective is the plan's: learn cheaply, then grow only past the gates.
3. The owner accepts the level table of section 7 as the start, with everything that spends money asked first.
4. Monthly money budget of $0 to start (every spending asked), $50 hard limit before launch.
5. The tools repository stays the home of the shared kit. It is **public**, so the kit holds no business names, secrets or private facts.
6. The plan's dates still stand (weekly hours and Google account answered on 2026-12-27, plan section 13).
7. Two Claude sessions at most at once, given the usage limit seen on 2026-12-25.

## 19. Dependencies

| Depends on | For | Status |
|---|---|---|
| The owner's five decisions (plan section 13) | Game, look, name, hours, account type | All five answered (2026-12-25 to 2026-12-27) |
| Google Play account ($25, identity check) | Test purchases, internal track | Not created |
| AdMob, RevenueCat, Firebase accounts | Ads, purchases, crashes, statistics | Not created; not needed before WO-11 |
| Signing key and Play service account | Automatic uploads | Owner, at WO-10 |
| Cloudflare account | Remote settings, feedback intake | Owner, at WO-12 |
| GitHub Actions minutes (free while the repo is public, since 2026-12-27) | Builds | Section 8 budget |
| Claude plan usage limits | All AI work | Section 8 |
| A test phone, and a cheap one | The January trial | Owner |
| break_eternity.js, PixiJS 8, Capacitor 9, React, Vite | The game | Maintained (research file 14) |
| A Play Games sign-in plugin for Capacitor 9 | Only 2.0 | None proven; write our own then |
