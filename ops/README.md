# The back office

What runs this project, apart from the game itself. The kit and its formats are explained in [tools/kit](../tools/kit/README.md); why it is built this way is in [the architecture](../docs/ARCHITECTURE.md), sections 7 to 10.

| What | Where |
|---|---|
| What Claude may do and spend | [policy.yaml](policy.yaml) |
| The work orders, one file each | [work-orders/](work-orders/) |
| Actions that left the repository | [ledger.jsonl](ledger.jsonl) |
| Status reports | [reports/](reports/) |
| Who does which part of a work order | [the team](../docs/TEAM.md) |
| What the owner sets up, step by step | [SETUP.md](SETUP.md) |

- `npm run report` writes the report of today: the list of all orders by state, and which is next.
- `npm run office -- order WO-05 "in progress" --branch <name>` moves an order.
- `npm run office -- start …` and `finish …` go around every action that leaves the repository.
