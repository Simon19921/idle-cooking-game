# Progress

What is done. What comes next, and what waits for the owner, is in [the handover note](HANDOFF.md).

## Work orders

| Order | State |
|---|---|
| [WO-01, knowledge base and first decisions](../ops/work-orders/WO-01.md) | done 2026-12-27 |
| [WO-02, skeleton and checks](../ops/work-orders/WO-02.md) | done 2026-12-27 |
| [WO-03, back-office kit](../ops/work-orders/WO-03.md) | done 2026-12-27 |
| [WO-05, large numbers and data tables](../ops/work-orders/WO-05.md) | done 2026-12-28 |
| [WO-06, rules core](../ops/work-orders/WO-06.md) | done 2026-12-28 |
| [WO-07, saves](../ops/work-orders/WO-07.md) | done 2026-12-29 |
| [WO-08, robot player](../ops/work-orders/WO-08.md) | done 2026-12-29 |
| [WO-09, service interfaces and fakes](../ops/work-orders/WO-09.md) | done 2026-12-29 |
| [WO-21, the living kitchen](../ops/work-orders/WO-21.md) | done 2027-01-01: merged 2026-12-29, then checked in a real browser |
| [WO-13, the first ten minutes](../ops/work-orders/WO-13.md) | part 1 merged 2026-12-29 (menus that grow, saving); part 2 built 2027-01-02 (places, sound, placeholders, private link) |
| Review of main | 2026-12-30: every finding fixed in one pull request (game time, saves, two tabs, screen reader names, page tests, automatic checks) |
| [WO-20, the tour](../ops/work-orders/WO-20.md) | built 2026-12-30, merged 2027-01-01 on the owner's request before Claude's review (the owner reviews it later): places, laps, the five rules, framed cards, postcards, passport, 20 laps on the real rules |
| [WO-04, phone test](DECISIONS.md) | passed 2026-12-27 on the owner's Pixel 9a; the test purchase is still to do. The throwaway app is not in `main`: its code is at commit [`dee7b65`](https://github.com/Simon19921/idle-cooking-game/tree/dee7b65b413f604da7738591566ff98cce7cdc77/trial) |

## Research

| # | Research | Model | File | State |
|---|---|---|---|---|
| 01 | Eatventure | Sonnet | `research/01-eatventure.md` | done, reviewed |
| 02 | Universal Paperclips | Sonnet | `research/02-universal-paperclips.md` | done, reviewed (search summaries only, web pages were blocked) |
| 03 | Steelborn: Tank Idle RPG | Sonnet | `research/03-steelborn.md` | done, reviewed |
| 04 | Kitchen Inventory concepts | Sonnet | `research/04-kitchen-concepts.md` | done, reviewed |
| 05 | Other idle and cooking games | Sonnet | `research/05-genre.md` | done, reviewed |
| 06 | Art and interface | Sonnet | `research/06-art-and-ui.md` | done, reviewed |
| 07 | Tech stack and deployment | Sonnet | `research/07-tech-stack.md` | done, reviewed |
| 08 | Prices and fees | Haiku | `research/08-prices.md` | done, reviewed |
| 09 | Monetization, events, rules | Sonnet | `research/09-monetization-and-rules.md` | done, reviewed |
| 10 | Release, marketing, growth | Sonnet | `research/10-marketing.md` | done, reviewed |
| 11 | Claude configuration to reuse | Sonnet | `research/11-claude-setup.md` | done, reviewed |
| 12 | Guilds, chat, servers, feedback | Sonnet | `research/12-social.md` | done, reviewed |
| 13 | Google's rules, checked on official pages | Sonnet | `research/13-verified-google.md` | done, reviewed |
| 14 | Technology and prices, checked on official pages | Sonnet | `research/14-verified-tech.md` | done, reviewed |
| 15 | Name check, and the chosen name Leftover Lane | Opus | `research/15-name-check.md` | done |

Where files 13 and 14 differ from an earlier one, 13 and 14 win. Their verified facts now live in [knowledge](../knowledge/README.md), which wins over all of them.

## The plan

| Document | State |
|---|---|
| [Twelve game ideas](GAME-IDEAS.md) | done |
| [The recommended game in depth](GAME-DESIGN.md) | done |
| [Six looks](LOOKS.md) | done, drawn by Sonnet agents, checked by the main session |
| [The full plan](PLAN.md) | done |
| [First pacing simulation](../balance/) | first draft; leaves out the line, freshness choices and cards |
| [Robot player](../packages/bot/src/play.ts) and [its pace](../ops/reports/pace.md) | WO-08: plays the real rules in every check |

**Adapted (2026-12-27):** design, plan and work orders now put single player first, with the endless tour and the living kitchen. WO-20 to WO-28 are new and proposed: they wait for the owner's yes.

**Approved (2026-12-27):** the owner approved the [architecture](ARCHITECTURE.md) and the [work orders](../ops/work-orders/), with the phone test before the back office.
