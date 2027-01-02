# Leftover Lane

An idle cooking game for Android (name chosen 2026-12-26), somewhere between **Eatventure**, **Universal Paperclips** and **Steelborn: Tank Idle RPG**, using ideas from the Kitchen Inventory app. The first version plays in a browser; the Android app comes later.

## Install and run
You need [Node.js](https://nodejs.org/en/download) 24 or newer.
1. Get the code: `git clone https://github.com/Simon19921/idle-cooking-game.git`
2. Go into its folder: `cd idle-cooking-game`
3. Install: `npm install`
4. Run every check: `npm run check`
5. Open the game in a browser: `npm start`, then the address it shows
6. Play its first ten minutes by script, where Playwright is installed: `npm run browser`

## What is where
| Folder | Holds |
|---|---|
| `packages/` | The game's parts: numbers, data, rules, saves, services, robot player |
| `apps/game/` | The game's screens: the kitchen, the menus, sound |
| `tools/` | The checks, and the [back-office kit](tools/kit/README.md) |
| `ops/` | [The back office](ops/README.md): policy, work orders, ledger, reports |
| `knowledge/` | [Verified facts](knowledge/README.md) |
| `balance/` | The first pacing simulation: `node balance/sim.mjs` |
| `docs/` | Everything below |

## Read in this order
1. [The full plan](docs/PLAN.md): dates, costs, release, online, and the decisions that wait for you
2. [Twelve game ideas](docs/GAME-IDEAS.md)
3. [The recommended game in depth](docs/GAME-DESIGN.md)
4. [Six looks, with pictures](docs/LOOKS.md)

**Behind it**
- [What was asked](docs/BRIEF.md)
- [Where things stand](docs/HANDOFF.md), [what is done](docs/PROGRESS.md) and [the decisions](docs/DECISIONS.md)
- [The architecture](docs/ARCHITECTURE.md) and [the work orders](ops/work-orders/)
- [Research notes](docs/research/)
