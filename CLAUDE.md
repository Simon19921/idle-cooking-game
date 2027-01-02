# Idle cooking game

An idle cooking game for Android, offline first. The code is at its start: what exists is in `docs/HANDOFF.md`.

## Shared rules
The general rules are in one place for all projects. If "Shared rules for all my projects" is not already in your context, read it before anything else and follow it:
`curl -fsSL https://raw.githubusercontent.com/Simon19921/claude-tools/main/shared/CLAUDE.md`
This file adds to them, and wins where the two differ.

## Start of a session
- Read `docs/HANDOFF.md` (where things stand) and `docs/BRIEF.md` (what the owner asked). Open `docs/PLAN.md`, `docs/GAME-DESIGN.md` and the research only for the part you need: search first.
- The choices in section 13 of the plan are the owner's. Don't treat a recommendation as decided until they answered.

## Working alone (owner, 2026-12-27)
- Go from one work order to the next without waiting. An order that needs something only the owner can give is marked `blocked`, and the next one is taken.
- Merge by yourself only when every check passes and **Claude approval** is on that exact commit. Four review rounds at most, then stop that part and tell the owner.
- Details of the game are yours to decide, within the design and the look: add each one to `docs/CHOICES.md`.
- Single player first: nothing multiplayer (K-OWN-08).
- Still always asked: money, accounts, terms, keys, store releases, anything in the tools repository.

## The team (owner, 2026-12-28)
- One lead, eight specialists: [`docs/TEAM.md`](docs/TEAM.md) says who owns which folders, what only the lead decides, and how parts run at once. Every session follows it, and any AI that takes over.
- The main session of a work order is the lead. It hands parts to the roles in `.claude/agents/`, passing the model of the policy role the table names.
- `.claude/rules/` loads short rules for the folder being read or edited. `.claude/settings.json` sends a session back while `npm run check` fails.

## Commands
- **Node 24 first:** in a cloud session the default is Node 22, and the install refuses it. Put `export PATH=/opt/node24/bin:$PATH` before npm or node in each command.
- `npm install`, then `npm run check`: every check (lint, types, tests, data, save guard, bot, knowledge, back office), in seconds. One alone: `npm run lint`, `npm run types`, `npm test`.
- `npm start`: the game in a browser. `npm run browser`: plays the first ten minutes in a real one at phone size and measures a frame, in under 2 minutes: run it after changing the screens, in a session that has Playwright. `npm run facts`: the facts to read again. `npm run report`: the status report. `npm run pace`: the robot player's 90 days, to see where progress stalls. `npm run tour`: 20 laps of the tour and every early mix of rules, in about 5 minutes: run it after changing the rules or their tables.
- `npm run office -- …`: moves a work order, and goes around every outside action ([how](tools/kit/README.md#commands)).

## Back office
- `ops/policy.yaml` says what you may do and spend. Only the owner changes it. While it says `approved: false`, ask before anything that leaves the repository.
- Work comes from `ops/work-orders/`: take the next approved order, and move it with the command, never by hand.
- Anything that leaves the repository (upload, publication, spending) goes through the ledger: `start`, push that line, act, look outside, `finish`.
- `tools/kit/` is meant for other projects too: no name of this game, of a person or of an account in it.

## Code and facts
- What each package owns and may use is in `docs/ARCHITECTURE.md`, section 3. `rules`, `num` and `data` never read a date, a timer or a random number: the check refuses it, and a comment can't switch it off.
- Every number, text, card and event is a table in `packages/data/src/tables/`, with its schema beside it. A text always has its French.
- Versions are pinned exactly. TypeScript stays on 6.0 for now (K-TECH-16).
- **Saved games** are never lost: a change of what is saved raises `FORMAT` in `packages/save`, adds a migration and a sample. Before the first build for testers, format 1 may still change.
- A checked fact has one home, `knowledge/`: cite its id, such as K-PLAY-07, instead of repeating it. Its rules are in `knowledge/README.md`. Decisions go in `docs/DECISIONS.md`.
- When a work order ends, rewrite `docs/HANDOFF.md` (under 40 lines) and update `docs/PROGRESS.md`.

## Game rules (from the owner's brief)
- No forced ads: every ad is chosen by the player and gives a reward.
- Offline first. Online features come later, depending on their cost.
- Changing the phone's time or time zone never moves game time forward or back ([how](docs/ARCHITECTURE.md#game-time)). Only the browser test version believes the clock, for time away.
- Original: keep the key ideas of the games that inspired it, never their names, art, text or music.
- Android only for now.

## Git
- The repo is public since Dec 27, 2026: anyone can read its files, commits, pull requests and reviews, so never write a personal detail or an unfixed security fault there. Its GitHub minutes are free. GitHub refuses a merge into main without the `check` and **Second Look approval** statuses, or with a serious CodeQL alert. Still run the checks in the session, and never merge with one failing.
- **Reviewers (owner requests 2026-12-26 and 2026-12-27):** independent Claudes review each pull request that isn't a draft and set the status **Claude approval**: one quick reviewer of the whole change on Sonnet, plus saved data, security and balance when their files change. Documents only are approved without a reviewer; the label `full-review` asks for all of them. They live in [claude-tools](https://github.com/Simon19921/claude-tools); which ones look here is in `.github/claude-review.json`, and this game's own points are in `.claude/skills/my-review-*`. Never merge without that approval on the exact commit: **Second Look approval** is the same answer, signed, and the one GitHub asks for. Each review uses the owner's plan: keep a pull request a draft until it is ready, and push fixes together.

This file grows with the code: saved games, balance and purchases get their rules when they exist. A proposal is in `docs/research/11-claude-setup.md`, section 5.
