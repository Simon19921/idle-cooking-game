# Back-office kit

What a small business run with AI sessions needs to stay under its owner's control: a policy, a queue of work orders, a ledger that prevents doing something twice, checked facts, and a report. It knows nothing about any one business. Each business has its own copy of the files below, so its money, limits and history stay apart.

It needs Node 24 or newer and the `yaml` package.

## The files of one business
| File | Holds | Written by |
|---|---|---|
| `ops/policy.yaml` | Budgets, limits, models, levels, pauses | the owner's decisions only |
| `ops/work-orders/WO-07.md` | One order: its state on top, then `## Deliverables` and `## Acceptance` | `order` |
| `ops/ledger.jsonl` | One line for each step of an outside action | `start` and `finish` |
| `ops/reports/2027-01-31.md` | The status for the owner | `report` |
| `knowledge/*.md` | Checked facts, in tables | by hand, from an opened source |
| `docs/HANDOFF.md` | `## Waits for the owner`: the open questions | by hand |

Only the policy is needed to begin. The rest is made when used.

## Commands
Run `node <the kit's folder>/src/cli.ts` in the folder of the business, or add `--workspace <folder>`.

| Command | Does |
|---|---|
| `check` | Checks the policy, the orders, the ledger and the facts |
| `report` | Writes the report of today, or of `--date 2027-01-31` |
| `order WO-07 "in progress" --branch my-branch` | Moves an order. Also `--approval`, `--why`, `--proof` |
| `start <key> --action public_post --who session` | Asks to do an outside action. Also `--approval "owner, 2027-01-31"`, `--uses money_usd=5` |
| `finish <key> done --proof "read on the page"` | Writes down how it ended, `done` or `failed` |

The exit code is 0 to go on, 1 when refused, 3 when `start` finds the action paused. So `start … && the action` never acts on a refusal.

## Policy
- **Every key is known.** An unknown or missing one is refused, so a typo can't loosen a limit.
- **`approved`** is the date of the owner's yes, or `false`: then every action is asked first, whatever its level.
- **Budgets** are for a calendar month (UTC). Past `ask`, the owner's yes is needed. Past `hard`, nothing goes, even with a yes: the owner changes the policy first.
- **Levels:** A0 only the owner, A1 asked each time, A2 done and reported, A3 done. An action without a level is refused. Paying, creating accounts, accepting terms, signing, legal and tax, and deleting customer data are always A0.
- **`paused`** lists actions to skip. Pausing `start_work_order` stops the queue.

## Work orders
`proposed → approved → in progress → verifying → done`, or `blocked` (needs the owner) and `failed` (attempts used up). Only the owner approves, unless the policy raises `start_work_order` to A2. An order begins when all it `needs` are done, one at a time, unless one names the other in `beside`. Commit each change of state.

- **An attempt** is counted when an order begins, and when it goes back to work because its checks failed. Going on after the owner's answer is the same attempt.
- **Sizes:** S is one session, M two or three, L more.

## Ledger
1. `start` with a key that names this one action: a version code, a file's hash, `WO-07#attempt-2`.
2. If the answer is yes, commit and push that line. Otherwise a session cut off here leaves no trace, and the next one does it again.
3. Do it.
4. Look at the outside state, then `finish` with what you saw. If it failed, say what it really used: `--uses money_usd=0` if nothing.

`pay` and `ad_test` must say how much they spend, even 0. Amounts have two decimals at most: round up to the next cent.

A finished key is refused. A key that began and has no end asks to look outside first: finish it as `done` if it happened, as `failed` if it didn't, then start again. Lines are never edited, only added.

**Its limits**
- It records what it is told. An approval in it is a note, not a proof.
- Two branches don't see each other's lines. Before an outside action, start from the newest main branch. The report shows a key done twice.
- In a public repository everyone reads it: no secret, token, name or address in a key or a proof.

## Roles
Instructions for an AI session, whatever its model: [planner](roles/planner.md), [builder](roles/builder.md), [reviewer](roles/reviewer.md). The policy says which model has which role.
