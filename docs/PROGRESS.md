# Planning progress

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

Where files 13 and 14 differ from an earlier one, 13 and 14 win.

## The plan

| Document | State |
|---|---|
| [Twelve game ideas](GAME-IDEAS.md) | done |
| [The recommended game in depth](GAME-DESIGN.md) | done |
| [Six looks](LOOKS.md) | done, drawn by Sonnet agents, checked by the main session |
| [The full plan](PLAN.md) | done |
| [First pacing simulation](../balance/) | first draft; leaves out the line, freshness choices and cards |

**Approved (2026-12-27):** the owner approved the [architecture](ARCHITECTURE.md) and the [work orders](work-orders/README.md), with the phone test before the back office.

**Phone test (WO-04): passed on the owner's Pixel 9a (2026-12-27).** The engine stays PixiJS + Capacitor; no cheap phone was tested, by the owner's choice ([results and what remains open](DECISIONS.md)). The throwaway app is not in `main`; its code is at commit [`dee7b65`](https://github.com/Simon19921/idle-cooking-game/tree/dee7b65b413f604da7738591566ff98cce7cdc77/trial).

**Next:** the first decisions and the project skeleton (WO-01, WO-02), then the rules of the game.

**Waits for the owner:** creating the personal Google Play account, needed only for the test purchase. All five choices of [section 13 of the plan](PLAN.md#13-your-decisions) are answered. The steps to secure the name are at the end of the [name check's deeper check](research/15-name-check.md#chosen-name-leftover-lane-deeper-check-2026-12-26).
