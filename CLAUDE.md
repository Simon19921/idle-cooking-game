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
- The repo is private: its free GitHub minutes are limited, and GitHub can't block a merge there. Run the checks in the session, and never merge with one failing.

This file grows with the code: commands, saved games, balance and purchases get their rules when they exist. A proposal is in `docs/research/11-claude-setup.md`, section 5.
