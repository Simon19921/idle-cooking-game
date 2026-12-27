# Proposal: share the back-office kit

**Status: proposed 2026-12-27. Nothing was written in the tools repository; that waits for the owner's yes.**

**What:** copy the folder [tools/kit](../tools/kit/README.md) of this project, as it is, into [claude-tools](https://github.com/Simon19921/claude-tools) as `kit/`. It holds the policy validator, the queue, the ledger helper, the facts reader, the report, the three role instructions and their tests. Decision A-02 already says the shared kit lives there.

**Safe to publish:** that repository is public. A test here refuses the kit if it names this business, a person or an email address, and the made-up business of its tests is the only example in it.

**What stays here:** the policy, the orders, the ledger, the reports and the facts. They belong to this business.

**How a project would use it**
1. Copy `kit/` into its own `tools/kit/`, with the version in its `package.json`.
2. Add its own `ops/policy.yaml` and run `check`.
3. Take a newer version when it wants to, by copying again. Nothing changes in a project by itself, so a mistake in the kit can't break two businesses at once.

A copy is simple, and it is needed for now: Node doesn't run TypeScript from an installed package, only from the project's own files.

**When:** I recommend waiting until a second project needs it. Until then two copies would only have to be kept the same. The formats will also change a little during the first orders that use them.
