---
paths:
  - "packages/num/**"
  - "packages/data/**"
  - "packages/rules/**"
---
# Pure packages: num, data, rules

- No date, timer, randomness, input or output: time and chance come in through the state. The lint check refuses them, and a comment can't switch it off.
- Each package uses only what its `package.json` names.
- A change to what a package exports, a schema field or an economy formula goes through the lead first (`docs/TEAM.md`, section 2).
- A number that also lives in `balance/` or `docs/GAME-DESIGN.md` changes in every place in the same pull request.
