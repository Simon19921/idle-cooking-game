---
name: my-review-security
description: Review purchases, rewards, keys and what leaves the player's phone. One of the reviewers of pull requests.
disable-model-invocation: true
---

# Security: this game's own points

A player who changes their own offline progress is not a fault. Real money, other players and the keys are what count.

| Line | What to look for |
| --- | --- |
| `purchases` | Given once and only when paid; found again after a new install; a purchase cut halfway is finished later; a refund. |
| `signing_key` | The key that signs the Android app and the store's access: never in the repo, a log or an artifact. |
| `store_rules` | What Google asks about ads, data, age and purchases, as noted in `docs/research/13-verified-google.md`. |
