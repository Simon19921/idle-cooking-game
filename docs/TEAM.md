# The team: one lead, eight specialists

How Claude sessions share the work on this game. The owner asked for it on 2026-12-28, after ChatGPT's review of the first blueprint ("Use that multi-agent plan for the cooking game"), and asked that every session or AI that takes over follow it. Decided in [DECISIONS](DECISIONS.md#2026-12-28--one-lead-eight-specialists). It adds to the [back office](../ops/README.md): work still comes from the work orders, and the [policy](../ops/policy.yaml) still says what may run and spend.

## 1. Who is who

The **lead** is the main session of each work order. The eight specialists are roles the lead hands a part to: a subagent defined in `.claude/agents/`, or, when the plan's [stage table](PLAN.md#when-to-leave-the-main-session) allows a second session, that session. A role is not a model: the model comes from the policy's `models:` line named here.

| Role | Owns (writes only here) | Model (policy role) | First work orders |
|---|---|---|---|
| **Lead** (main session) | The plan of the order, `CLAUDE.md`, `docs/HANDOFF.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, moving orders, the ledger, pull requests and merges | planner | every order |
| Game designer | `docs/GAME-DESIGN.md`, `docs/GAME-IDEAS.md`, `docs/CHOICES.md` once it exists: proposals only, the owner decides | planner | WO-06, WO-13 |
| Architect | `docs/ARCHITECTURE.md`, what each package exports (its `src/index.ts`), `packages/services` | planner | WO-05, WO-09 |
| Engine developer | `packages/num`, `packages/rules`, `packages/save` | builder | WO-05, WO-06, WO-07 |
| Content designer | `packages/data`, `balance/stations.json` | builder | WO-05, WO-14 |
| Interface developer | `apps/game` | builder | WO-13 |
| Art director | `docs/LOOKS.md`, `docs/looks/`, the game's art folder when it exists | builder | WO-13, WO-14 |
| QA and balance | `packages/bot`, `balance/sim.mjs`, `tools/src`, tests beside any package (`*.test.ts`) | builder | WO-08, every order's checks |
| Release engineer | `android/`, `.github/workflows/` except the review ones, release scripts | builder; reviewer for signing | WO-10, WO-17 |

- A specialist edits only its folders. A file that two roles need is edited by the lead, or by the one role the lead names in the brief.
- Tests sit beside the code they test: the role that owns the code writes them, and QA and balance adds the cross-package ones.
- `tools/kit/` is shared with other projects: only the lead changes it, under its own rule in `CLAUDE.md`.

## 2. What only the lead decides

No specialist changes on its own: a shared type or a package's exports, a new dependency, the save format, a formula of the economy, a convention of `CLAUDE.md`, or anything in `ops/policy.yaml` (that file is the owner's alone). The steps:

1. The specialist stops and writes a short proposal: what, why, what else it touches.
2. The architect checks it against [the architecture](ARCHITECTURE.md); the game designer too if it changes how the game plays.
3. The lead says yes or no, and writes a dated entry in [DECISIONS](DECISIONS.md) with "would change if".
4. The documents and contracts change first, in the same pull request, then the code.

## 3. How work runs

| Way | Use it for |
|---|---|
| The lead's own session | Planning, briefs, reading the diffs, checks, pull requests |
| A subagent from `.claude/agents/` | One part of one order, a search, a review, research |
| A subagent with `isolation: "worktree"` | Two parts coded at once, so they can't touch each other's files |
| A second cloud session | Only from the stage the [plan's table](PLAN.md#when-to-leave-the-main-session) gives, its own branch and folders |
| Claude Code agent teams | Not used: Anthropic documents them as experimental, and they need an interactive terminal (checked 2026-12-28) |

- **Limits:** at most the policy's `claude_sessions` (2 sessions, 4 subagents) at once. One order at a time per session.
- **Briefs** follow the shared rules: goal, files to read and change, rules, what done means, which checks. When starting one, pass the model of its policy role (`model: "sonnet"` for builder), because the agent files name no model.
- **Review before accepting:** the lead reads the real diff and runs the checks itself. A specialist never pushes, merges, moves an order or writes the ledger.

## 4. Waves are the stages

ChatGPT's six waves already match the plan's stages and the orders, so the orders stay the schedule:

| Wave | Here | Leaves when |
|---|---|---|
| 0 Design | The plan's choices, `GAME-DESIGN.md`: done | The owner decided (plan section 13) |
| 1 Architecture | WO-01 to WO-05, WO-09 | Each order's acceptance |
| 2 First playable | WO-06 to WO-08, WO-13 (version 0.1) | Gate 1 of the plan |
| 3 More kitchen | WO-14 (version 0.5) | Its acceptance and the balance review |
| 4 Polish and balance | Before 0.8 to 0.9 | The robot player's targets, the screen review |
| 5 Release | WO-10, WO-17 | The owner's yes to each release |

A wave never moves on because an agent says it finished: only the order's acceptance checks, `npm run check` and **Claude approval** on the exact commit count.

## 5. What makes it hold

- **Rules per folder:** `.claude/rules/` holds short rules that load only when a session reads or edits a matching file, so each session carries less. They load through the Read, Write and Edit tools, not through `sed`.
- **No "done" while a check fails:** `.claude/settings.json` runs `npm run check` when a session that changed files tries to stop or close a task, and sends it back while the check fails, three times at most. Then it stops, and must say which check fails. It skips when nothing changed or nothing is installed.
- **Reviews:** the independent reviewers of `CLAUDE.md` (Git) stay the second look.
- **Phone screens:** the QA role adds an automatic portrait screenshot of each pull request with WO-13, when there are screens, at the order's size of 360 × 800. Nothing to photograph yet.

## 6. Left out, and why

- **A lighter model for data tables:** the blueprint gives data to Haiku. The policy has no such line, and only the owner adds one; until then content uses builder.
- **Agent teams, `teammateMode`, `ultracode`:** the first two are real but experimental and terminal only; the last was not checked. None is set.
- **Eight permanent sessions:** too many for 8 hours a week and the usage limit; the roles are called when an order needs them.
