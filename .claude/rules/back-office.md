---
paths:
  - "ops/**"
  - "tools/kit/**"
---
# Back office

- `ops/policy.yaml` is the owner's: never change a value in it.
- Move a work order with `npm run office -- order …`, never by hand. Only the lead moves orders and writes the ledger.
- `tools/kit/` is shared with other projects: no name of this game, of a person or of an account in it.
