# Sample saves

One or more saves of every format a player ever had, kept forever: `v1-first-day.json`, `v2-many-cards.json`. A released format is listed in `../released-formats.json` with the SHA-256 of each of its samples (`{"1": {"v1-first-day.json": "…"}}`, made with `fingerprint` in `tools/src/saves.ts`), and `npm run check` fails when a released sample is missing, changed or no longer opens. Every sample must also open with today's code. Nothing is released yet: until then format 1 can still change, and its sample is made again with `node tools/src/make-sample.ts`.
