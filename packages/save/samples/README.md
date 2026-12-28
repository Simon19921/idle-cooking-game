# Sample saves

One or more saves of every format a player ever had, kept forever: `v1-first-day.json`, `v2-many-cards.json`. A released format is listed in `../released-formats.json` (`[1, 2]`), and `npm run check` fails when one has no sample. Every sample must also open with today's code. Nothing is released yet: until then format 1 can still change, and its sample is made again with `node tools/src/make-sample.ts`.
