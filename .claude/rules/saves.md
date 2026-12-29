---
paths:
  - "packages/save/**"
  - "tools/src/check-saves.ts"
  - "tools/src/saves.ts"
---
# Saves

- Never throw away a field the code doesn't know, and never delete an older copy before the new one is proven to open.
- Every old sample save must still open: never edit or remove a sample to make the check pass.
- A change of the save format is a contract change: the lead decides first (`docs/TEAM.md`, section 2).
