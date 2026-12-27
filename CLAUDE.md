# Idle cooking game

An idle cooking game for Android, offline first. In planning: there is no code yet.

## Shared rules
The general rules are in one place for all projects. If "Shared rules for all my projects" is not already in your context, read it before anything else and follow it:
`curl -fsSL https://raw.githubusercontent.com/Simon19921/claude-tools/main/shared/CLAUDE.md`
This file adds to them, and wins where the two differ.

## Start of a session
- Read `docs/PROGRESS.md` (where things stand) and `docs/BRIEF.md` (what the owner asked). Open `docs/PLAN.md`, `docs/GAME-DESIGN.md` and the research only for the part you need: search first.
- The choices in section 13 of the plan are the owner's. Don't treat a recommendation as decided until they answered.

## Game rules (from the owner's brief)
- No forced ads: every ad is chosen by the player and gives a reward.
- Offline first. Online features come later, depending on their cost.
- Original: keep the key ideas of the games that inspired it, never their names, art, text or music.
- Android only for now.

## Git
- The repo is public since Dec 27, 2026: anyone can read its files, commits, pull requests and reviews, so never write a personal detail or an unfixed security fault there. Its GitHub minutes are free, but GitHub doesn't block a merge here. Run the checks in the session, and never merge with one failing.
- **Reviewers (owner requests 2026-12-26 and 2026-12-27):** independent Claudes review each pull request that isn't a draft and set the status **Claude approval**: one quick reviewer of the whole change on Sonnet, plus saved data, security and balance when their files change. Documents only are approved without a reviewer; the label `full-review` asks for all of them. They live in [claude-tools](https://github.com/Simon19921/claude-tools); which ones look here is in `.github/claude-review.json`, and this game's own points are in `.claude/skills/my-review-*`. Never merge without that approval on the exact commit, though GitHub doesn't enforce it here. Each review uses the owner's plan: keep a pull request a draft until it is ready, and push fixes together.

This file grows with the code: commands, saved games, balance and purchases get their rules when they exist. A proposal is in `docs/research/11-claude-setup.md`, section 5.
