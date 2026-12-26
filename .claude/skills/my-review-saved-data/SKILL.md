---
name: my-review-saved-data
description: Review whether a change can lose, double or spoil a player's progress. One of the reviewers of pull requests.
disable-model-invocation: true
---

# Saved data: this game's own points

Progress lives on the player's phone only: once lost, nobody can bring it back. The plan is in `docs/PLAN.md` (search "Saves"): a numbered format with migrations, the last copies kept, an export code.

| Line | What to look for |
| --- | --- |
| `save_migration` | A change to what is saved raises its number, has a migration, and a test with a save of each version people had. |
| `spare_copies` | A save that can't be read falls back on an earlier copy, and never writes over it. |
| `killed_by_the_phone` | The app is stopped at any moment, in the middle of an ad or a purchase too: nothing lost, nothing given twice. |
