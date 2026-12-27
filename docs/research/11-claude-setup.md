# Claude setup for the game: what to reuse from Kitchen Inventory, sessions, sharing

Read on 2026-12-25 (UTC). **[S]** = read on a source (Kitchen Inventory files, or Claude Code's official docs), **[2]** = second-hand, **[G]** = my inference or proposal. Token figures are characters ÷ 4, so rough [G].

## The ten things that matter for our game

1. **Do not copy the setup whole.** It was built for a live app used by a household, in a public repo. Start with one short CLAUDE.md, two agents and two skills. [G]
2. **The pull-request reviewer is the most expensive piece.** Opus at `xhigh` effort on every push of every pull request, docs included, up to 45 minutes of GitHub runner a run, plus an hourly retry. [S] Leave it out. [G]
3. **The private repo changes the arithmetic.** Kitchen Inventory ran out of its 2,000 free Actions minutes on 2026-12-19 and went public for that reason (`docs/DECISIONS.md`). [S] The game cannot do that. (2026-12-27: the game's repo went public after all.)
4. **The fixed cost of each session is avoidable.** CLAUDE.md is about 2,600 tokens, the skill and agent descriptions about 2,200, and CLAUDE.md orders "Read docs/SPEC.md before doing anything": 65,000 characters, about 16,000 tokens. [S sizes, G tokens]
5. **Claude Code's own guidance: under 200 lines per CLAUDE.md**, longer files cost context and are followed less. [S] Target here: under 90.
6. **Cloud sessions read only what is in the repo** (plus what is enabled on the claude.ai account). Nothing in `~/.claude` on a computer, and no plugin marketplace declared in the repo. [S]
7. **No hook can read "context is 60% full".** Hook input has the window size, not the usage. [S, from the parts read] A `SessionStart` hook that fires after compaction is the best automatic signal. [S]
8. **Repo hooks run only in a session with exactly one repository**, and not in claude.ai Project threads. [S] A session holding Kitchen Inventory and the game together runs none of them.
9. **Protect the save file and the purchases, not food dates.** The game's "data lost" risk is a broken save migration after an update. It deserves the one strict rule. [G]
10. **For sharing later: a private plugin marketplace added to the claude.ai account.** It cannot carry a CLAUDE.md. [S]

## 1. CLAUDE.md, rule by rule

| Rule in Kitchen Inventory | Verdict | For the game |
|---|---|---|
| Read the spec before anything | Adapt | "Read `docs/HANDOFF.md`; open only the spec section you need." |
| Spec vs plan precedence, mockup vs text | Adapt | One line: the design doc wins on behaviour, the tech doc on technology; flag conflicts. |
| One milestone at a time, "Done when", wait for owner | As is | Good fit. Drop "not while keep-improving is on". |
| PROGRESS, README, DECISIONS, SERVICES current | Adapt | HANDOFF + DECISIONS only at first. README only holds how to run and install. DECISIONS grew to 199,000 characters in 8 days there [S]: keep entries to 2-3 lines. |
| Ask only when blocked, batch questions | As is | |
| Never put secrets in repo or client; `.env.example` | Adapt | As is for secrets. No `.env.example` until a key exists. The Android signing key is the first secret. |
| External services behind an interface | Adapt | Ads, purchases, analytics, cloud save. Lets the offline version ship with fakes. |
| Read official free-tier limits at M0, M3, M8 | Adapt | Re-read store and ad-network rules before the monetization milestone and each release. |
| Boring libraries | As is | |
| No photos stored, no prices shared | Leave out | Food app only. |
| Everything stays free | Leave out | **Contradicts the brief**, which wants monetization. Replace with "no forced ads; every ad is rewarded; ask before anything that costs money". |
| English and French i18n | Adapt | Keep all strings in one table from day one. Which languages is the owner's choice. |
| Plain words, numbered phone steps, one-tap links, code blocks | As is | Carried owner preference. |
| Stack block | Leave out | Fill from the tech research. |
| Owner tasks | Adapt | Store developer account, signing key, ad account, testing on the phone. |
| Opus plans, Sonnet programs; brief fully; 2-4 parallel; no shared files; review the diff; take over after two failures; subagents never push | As is, shortened | About 8 lines instead of about 20. The best part of the setup. |
| Pull requests, required reviewer, "nothing pushed straight to main" | Leave out for now | See section 3. Solo, offline, no live users: a branch, local tests, one in-session review for risky work. Add when testers install builds. |
| New subject, new session | Adapt | Keep; add the split signals of section 7. |
| Skills section, third-party precedence | Leave out | Claude lists skills by itself. |

## 2. Agents

| Agent (model) | Verdict | Change |
|---|---|---|
| `bug-hunter` (Sonnet) | Adapt at first playable | Replace the "where bugs hid" list: save/load, offline earnings, clock changes, big-number overflow, double taps on buy and reward buttons, app killed mid-ad, screen rotation and resume. |
| `fixer` (Sonnet) | Adapt at first playable | Keep "test first, only your files, never commit". Change test commands and drop the French files. |
| `reviewer` (Opus) | Leave out | Only loads `my-review-pr`. |
| `risk-reviewer` (Opus) | Adapt, day one | Look for: save migration from every shipped version, purchases and rewards granted twice or lost, clock cheating, numbers that become infinite or NaN, store-policy breaks. |
| `screen-reviewer` (Sonnet) | Adapt at first UI | Portrait phone 360 px, one-thumb reach, readable numbers, screenshots. No French-first. |
| `source-reader` (Sonnet) | As is, day one | Change the food-safety sources to store, ad and engine docs. Lowest cost, already generic. |

## 3. Skills

| Skill | Size (chars) | Verdict | Why / what changes |
|---|---|---|---|
| `my-milestone-done` | 4,600 | Adapt, day one | Becomes "run checks, update HANDOFF and DECISIONS, session check, push". Remove merge rules copied from elsewhere. |
| `my-ship` + `check-live.mjs` | 7,700 | Leave out; write `release` later | Cloudflare and Supabase deploy, status checks. An Android release is different. |
| `my-status` | 1,800 | Adapt, when builds exist | "Live" means "in which build on the phone". |
| `my-review-pr` + LESSONS | 9,600 | Leave out | Heavy; keep only two ideas in `risk-reviewer`: prove each finding, fix the cause. LESSONS is a good format. |
| `my-review-main` | 4,800 | Leave out | Depends on `my-review-pr`. |
| `my-big-pass` | 12,700 | Leave out | Many agents at once; says itself it "uses a good part of their plan". |
| `my-keep-improving` + ROUNDS | 6,200 | Leave out | Hourly wake-up and endless rounds: the largest open-ended cost. Nothing to improve yet. |
| `my-archive-sessions` | 4,200 | Leave out | Needed only with many sessions. |
| `my-waiting-for-me` | 6,500 | Leave out | Same. |
| `my-add-ui-text` | 2,300 | Adapt, if a second language | Keep the typography and plural rules for French. |
| `my-food-data` | 2,400 | Adapt into `add-content` | Keep the method: print before, edit the source not the generated file, print after, compare, add tests. |
| `my-local-stack`, `my-ai-eval` | 4,400 / 4,500 | Leave out | Supabase stack and Gemini eval. |
| `supabase`, `supabase-postgres-best-practices` | 14,300 / 3,200 + 30 files | Leave out until online | Their two descriptions alone are about 400 tokens a session. |
| `frontend-design` | 9,400 | Leave out of the repo | Aimed at web pages; it (and a plugin copy) is already offered in this session. [S] |

## 4. Workflows

| Workflow | Verdict | Notes |
|---|---|---|
| `ci.yml` | Adapt, later | Runs three jobs (about 2 + 7 minutes while private, per DECISIONS [S]) on **every push to every branch**, because "Actions minutes are free" in a public repo. For the game: `pull_request` or `main` only, one job, tests only, under 3 minutes. |
| `android.yml` | Adapt, first test build | Most useful one: signed APK, signature check, version from run number. Needs two secrets (keystore, password). Keep `workflow_dispatch` only at first. Its comment still says "private repo's 2,000 free minutes" while `ci.yml` says public and free: stale. [S] |
| `claude-review.yml`, `-start`, `-again`, `.github/claude-review/` | Leave out | Needs the secrets `CLAUDE_CODE_OAUTH_TOKEN` (renewed yearly) and a GitHub app key. Runs `--model opus --effort xhigh`, asks twice if files were missed. [S] `-again` runs on cron every hour: if each run is billed at least one minute, about 720 minutes a month doing nothing [G, billing rounding not re-checked]. |
| `ai-eval.yml`, `deploy-supabase.yml` | Leave out | Food AI and database. |
| `clean-branches.yml` | Leave out | Delete branches by hand. |

**Assumptions that break in a private repo:**
- Free minutes: `ci.yml`, `ai-eval.yml`, `claude-review*`. [S]
- "The repo is public" wording and hiding rules for security faults: `my-ship`, `my-review-pr`, `my-big-pass`, `my-keep-improving`, the owner-only comment filter in `gather.sh`. [S] Unneeded.
- CodeQL code scan, Dependabot alerts, secret blocking are described there as "free for a public repo" [S]; in a private repo some are paid [G].
- "`main` accepts nothing without the status": enforced branch rules on a private repo may need a paid GitHub plan [G, check before relying on it].

**Contradictions and duplication:**
- "Stop and wait for the owner after each milestone" vs "merge without asking" vs "I don't want you to go idle". Reconciled only by exception clauses. [S]
- "Do small things directly" (CLAUDE.md) vs "agents do every fix, small ones included" (`my-big-pass`); a recorded exception. [S]
- "Waits for the owner's yes" is restated in CLAUDE.md, `my-milestone-done`, `my-ship`, `my-keep-improving`, `my-big-pass`, `my-waiting-for-me`, and CLAUDE.md points into a skill for its origin: six places to keep in step. [S]
- "Docs need no tests" but every docs-only pull request still gets an Opus review. [S]
- `my-ai-eval` photos depend on a private repo whose minutes are used up. [S]

For the game: **one rule, one place.**

## 5. Proposed starting CLAUDE.md (draft)

```markdown
# Idle cooking game

An idle cooking game for Android, offline first. Owner requests: docs/BRIEF.md.

## Start of a session
1. Read docs/HANDOFF.md. Open other docs only for the part you need (search first).
2. Say in one line what this session is for. One session, one subject.

## How to work
- One milestone at a time, in the order of docs/ROADMAP.md. Stop when its "Done when" test passes.
- Ask the owner only when blocked or when a choice is not covered. Batch the questions.
- Design doc wins on behaviour, tech doc on technology. Flag a conflict.
- Choices and owner decisions go in docs/DECISIONS.md, dated, 3 lines at most.
- Prefer boring, well-documented libraries. No unnecessary dependencies.
- Ads, purchases, analytics and cloud services each sit behind an interface with a fake.

## Game rules
- Saved progress is never lost. A change to the save format bumps its version, adds a migration,
  and keeps a sample save of every released version in the tests.
- Balance numbers live in data files, not in code. Change them with the tests that check pacing.
- Offline earnings and timers: handle a changed phone clock.
- No forced ads: every ad is chosen by the player and gives a reward.
- Original content only: no names, art, text or music taken from the games that inspired it.
- All player text lives in one strings file.
- Ask before anything that costs money, collects player data, or adds an online service.

## Git
- The repo is private and Actions minutes are limited: run checks here, not on GitHub. (2026-12-27: the repo is public now; CLAUDE.md has the current line.)
- Code goes on a branch, merged into main when the checks pass. Docs may go straight to main.
- Save format, purchases, signing: the risk-reviewer agent reads the diff before the merge.
- Never put secrets or the signing key in the repo.
- Never delete branches or data without the owner's yes.

## Models and subagents
- The main session plans and reviews. Sonnet subagents program and dig: pass model "sonnet"
  unless the agent file sets one.
- Delegate sizeable, well-defined work; do small edits directly.
- Brief fully: goal, files, rules, "done" means, checks, short report. Two agents never edit
  the same file. They never push, merge or contact anyone.
- Read the diff and run the checks yourself. After two failures, take the task over.

## When to start a new session
Say so to the owner, give the link or a ready prompt, and update docs/HANDOFF.md, when any is true:
- the conversation was compacted (you see a summary in place of earlier messages);
- a milestone is done;
- the owner brings a subject unrelated to this session's;
- you have touched more than 25 files or read the same file again because you lost it.
At each milestone end, state in one line: "Session check: continue" or "Session check: split, because ...".

## Talking to the owner
- Plain words, no bare codes or file names. Steps are numbered and doable on a phone.
- Links are clickable. Text to copy is alone in its own code block.

## Commands
(filled at the first milestone: run, test, build the APK)
```

55 lines. It is carried by every session and every subagent except Explore and Plan. [S]

## 6. Game-specific agents and skills: create when the need appears

| Name | Kind | Does | Create when |
|---|---|---|---|
| `risk-reviewer` | Opus agent | Saves, purchases, signing | Day one |
| `source-reader` | Sonnet agent | Store, ad and engine rules | Day one |
| `milestone-done` | Skill | Checks, handoff, session check | Day one |
| `economy-sim` | Skill + script | Simulates a player (idle, active, payer) and reports time to each unlock and prestige; fails if outside targets | The core loop has 2 or more upgrade tiers. The script does the work, so it costs few tokens. |
| `save-guard` | Skill + tests | Loads every old sample save, checks nothing was lost | Before the first build a tester keeps |
| `add-content` | Skill | New recipe, station, customer: data, strings, art slot, sim re-run | After the third time content is added by hand |
| `screen-reviewer` | Sonnet agent | Screenshots at phone size | First real screens |
| `bug-hunter`, `fixer` | Sonnet agents | As today, game list | First playable |
| `release` | Skill | Version bump, notes, signed build, store checklist, rollback | First build for outside testers |
| `asset-check` | Script, not a skill | Every id has art and text; sizes and licences | When art arrives |

`release` should set `disable-model-invocation: true` so only the owner starts it; its description then stays out of context. [S] Skill descriptions share a budget of 1% of the context window; `/skill-doctor` shows each one's cost (terminal). [S]

## 7. Sessions

**Split signals** (numbers are my proposals [G]):

| Signal | Act |
|---|---|
| First compaction | Finish the current unit, hand over |
| Second compaction | Hand over now |
| `/context` above about 50% between two tasks (works in cloud sessions [S]) | Start the next task elsewhere |
| A subject unrelated to the session's title | New session |
| About 25 files touched, or 30 owner messages | Check at the next pause |
| Milestone done | New session by default |
| Back after hours away | Prefer new: resuming re-sends the whole conversation and the prompt cache is likely expired (hooks report `context_tokens`, `prompt_cache_likely_expired`) [S] |
| Do **not** split | Follow-up, correction, question, fix of a few edits |

**Which session per stage** [G]:

| Stage | Sessions |
|---|---|
| Now: research and plan | This one only; end it once the plan is accepted |
| M0 skeleton, core loop | One at a time. Parallel work would collide on everything |
| Content and balance | Up to 2: "content and economy" (data files) and "screens" (UI) |
| Art, sound | Its own session |
| Monetization | Its own session, with `source-reader` |
| Release and marketing | Release session; marketing separate (documents only) |
| Online features, much later | Own session; Supabase skills added then |

**Handover.** `docs/HANDOFF.md`, at most 40 lines, **rewritten** each time: where we are (commit), what works and how to check it, next task and its "Done when", open owner questions, traps found, files in progress and by whom. The new session's first prompt stands alone: the owner's words, what was approved (nothing more), files already found (Kitchen's "New subject, new session" rule [S]).

**Two sessions, same files** [G]:
1. Each has its own branch.
2. HANDOFF has a short ownership table: session → folders (`data/`, `ui/`, `core/`). Shared files (save format, strings, types) have one owner at a time.
3. A session claims work by pushing its branch with that line first; the other pulls main before starting.
4. Cloud sessions are separate clones, so conflicts appear only at merge: merge often.
Claude.ai "Projects" can coordinate parallel cloud sessions [S], but their threads run no repo hooks or permission rules [S].

**Making the reminder automatic.** What is really possible:

| Means | Possible? | Use |
|---|---|---|
| Rule in CLAUDE.md | Yes; reloaded after compaction [S]. Followed by judgment, not guaranteed | Main mechanism |
| Line in the milestone skill | Yes | Second |
| `SessionStart` hook, matcher `compact` | Yes; it can add context for Claude [S] | **Best automatic signal** |
| `UserPromptSubmit` hook counting messages | Yes; can add context [S]; the counter is our own script | Optional |
| `Stop` hook | Can block or add feedback, 8-in-a-row cap [S] | Avoid: costs a turn each time |
| Hook reading context percentage | **No** field for it [S]. The transcript format is internal and "can break on any release" [S] | Don't |
| Status line with `used_percentage` | Yes in the terminal [S]; I found nothing saying it shows in cloud or phone sessions | Terminal only |
| Earlier auto-compaction, `CLAUDE_CODE_AUTO_COMPACT_WINDOW` in the cloud environment (100k or more) | Yes [S] | Optional: makes the compact signal fire sooner |

`.claude/settings.json` (not tested):

```json
{
  "hooks": {
    "SessionStart": [
      { "matcher": "compact",
        "hooks": [ { "type": "command",
          "command": "echo 'This session was just compacted. At the next pause, update docs/HANDOFF.md and tell the owner to continue in a new session (CLAUDE.md, When to start a new session).'" } ] }
    ]
  }
}
```

Plain standard output of a `SessionStart` hook becomes context. [S] Limit: single-repository sessions only, not Project threads. [S]

## 8. Sharing the configuration later

| Way | Cloud sessions | Updates | Verdict |
|---|---|---|---|
| Plugin marketplace (private repo), added at claude.ai/customize/plugins | Yes: account plugins load [S] | Version bump, or commits if no version [S] | **Recommended later** |
| Same, declared in the repo's `.claude/settings.json` | **No**: Anthropic-hosted sessions don't add it [S] | | Terminal only |
| Skills enabled on the claude.ai account | Yes [S] | Re-upload [G] | Simplest for 1-3 skills |
| User-level `~/.claude` | **No** [S]; a setup script can write `~/.claude/CLAUDE.md` there [S] | By hand | Good for owner preferences only |
| Git submodule | Not documented for cloud clones (not found) | Manual bump | Avoid |
| Symlinked `.claude/rules/` | Local machine idea; needs approval of external links [S] | | No |
| GitHub template repository | Yes, files are copied into the repo [G] | None after copying | Only to start project number three |

A plugin can hold skills, agents and hooks, but **no CLAUDE.md**: instructions must be written as a skill. [S] Plugin skills are called as `plugin:skill`.

**Recommendation** [G]: now, copy the few files by hand. After the game's first release, when a second project uses the same text unchanged, make one private marketplace. **Share first:** `source-reader`, the delegation rules (as a skill), the handover/session-check skill, then `risk-reviewer` in a generic form. **Never share:** project rules, deploy steps, anything with a repo name or secret. The owner-preference lines go in a user file written by the setup script.

## Unsure or not found

- Actual token cost per session and per review run: estimated from file sizes only.
- GitHub prices and private-repo limits (minute rounding, branch rules, code scanning): only Claude Code docs were allowed; check before relying on them.
- Whether `systemMessage` from a hook is visible in the claude.ai or phone view; whether the status line works there.
- Whether cloud clones fetch submodules.
- Not every part of the hooks page's common fields was read; a usage field may appear in a newer version.
- The hook above was not run.
- How private-marketplace sign-in behaves when added on claude.ai for a personal plan.
- Thresholds (25 files, 30 messages, 50% context) are proposals to tune after two milestones.
- The game's engine and languages are not decided here; `android.yml` may need replacing entirely.

## Sources

Kitchen Inventory (read only): `CLAUDE.md`, `.claude/`, `.github/`, `docs/HANDOFF.md`, `docs/DECISIONS.md`. Official docs, read 2026-12-25:
- https://code.claude.com/docs/en/memory
- https://code.claude.com/docs/en/context-window
- https://code.claude.com/docs/en/model-config
- https://code.claude.com/docs/en/hooks
- https://code.claude.com/docs/en/statusline
- https://code.claude.com/docs/en/sessions
- https://code.claude.com/docs/en/skills
- https://code.claude.com/docs/en/sub-agents
- https://code.claude.com/docs/en/settings
- https://code.claude.com/docs/en/cloud-environments
- https://code.claude.com/docs/en/claude-code-on-the-web
- https://code.claude.com/docs/en/claude-projects
- https://code.claude.com/docs/en/plugins/create-marketplace (read as plugin-marketplaces)
- https://code.claude.com/docs/en/plugins/host-marketplace
- https://code.claude.com/docs/en/plugins/install
- https://code.claude.com/docs/en/plugins/loading
- https://code.claude.com/docs/en/plugins/components
