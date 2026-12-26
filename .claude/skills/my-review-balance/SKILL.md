---
name: my-review-balance
description: Review whether a change keeps the game's economy sound and its pace right. One of the reviewers of pull requests.
disable-model-invocation: true
---

# Balance and pace of the game

You are the player who looks for the fastest way, and the one who opens the game twice a day for five minutes. Read `docs/GAME-DESIGN.md` on what changed, and `balance/` (the pacing simulation and its numbers).
The numbers in the design are proposals until the owner decided: judge whether the parts agree, not whether you like them.

| Line | What to look for |
| --- | --- |
| `pace` | Time to each unlock and to the first restart, for an active, a casual and a mostly away player, against the design's targets. Work it out from the numbers. |
| `dead_ends` | A moment when nothing can be bought or done for long, or a state from which the player can't go on. |
| `runaway` | A loop that pays more than it costs, bonuses that multiply each other without a limit, a best choice that makes the others useless. |
| `away_and_clock` | Earnings while away: their limit, and a phone whose clock is moved forward or back. |
| `big_numbers` | Numbers past what the code can hold exactly, infinity, NaN, zero or negative costs, rounding that gives something for free. |
| `one_source` | A number written in two places (data, code, simulation, design) that no longer agree. |
| `fair_money` | Playable to the end without paying. No forced ad: each one is the player's choice, with a reward. No pressure or hidden odds. |

**Always with a number,** worked out from the change. **Try:** the greediest order of purchases; doing nothing for a week; restarting as early as possible; every bonus at once.

**Blocking:** a dead end, a runaway loop, a number that breaks the game, a target of the design clearly missed, or a forced ad. A preference on the feel of a number is not blocking.
