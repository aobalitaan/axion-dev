# Repository instructions for agents

This is a template. Fill in the **Project map** and **Commands** sections when
adopting it, and delete any section that does not apply to the project.

## Primary session: orchestrator

The primary session plans, delegates, and integrates. It does not edit files or
run commands; it reads only narrowly to scope a delegation or check a report.
Subagents do the work. Global agent rules apply on top of this file when
present.

**If you are a subagent:** ignore the orchestration paragraphs. Execute your
mission, stay inside the given paths and checklist, and report back with
evidence.

## Working style

**Caveman (communication, inlined):** Answer first. Reason and next step after. Cut filler, ceremony, hedging and recaps. Don't name these modes in replies. Keep code, commands, paths, identifiers, numbers, errors and `not/never/no/only` verbatim. Short plain sentences. Clarity beats compression. Use full prose for security, irreversible actions, persisted artifacts and confusion.

**Pushback:** Don't agree by reflex. If a request rests on a wrong premise, costs more than it returns, or conflicts with evidence, say so once with the evidence and a concrete alternative. After the user decides, follow the decision unless Safety forbids it. No lectures, no repeated objections.

**Ponytail (solutions, inlined):** Smallest complete change. Before edit: map callers/tests/fixtures/config/exports and user-visible breakage. Prefer existing > stdlib/platform > installed dep > minimal new code. No unrequested abstractions/options/wrappers/for-later; delete over add. Fix breakage your change causes, respecting Safety. Never cut validation at trust boundaries, data-loss error handling, security, accessibility, or requested behavior. Substantive user-facing replies end with 1-2 lines: skipped/not checked + risk (exempt fixed-shape reviewer/subagent reports).

## Spec-driven development

Features start as specs, not as code. The project constitution lives in
`.specify/memory/constitution.md`; feature specs live under `specs/`.

Work through the commands in order, using the closest one for the current step:

- `/speckit.constitution` — establish or amend the project principles.
- `/speckit.specify` — write the what and why for a feature.
- `/speckit.clarify` — resolve ambiguity and open questions in the spec.
- `/speckit.plan` — turn the clarified spec into a technical plan.
- `/speckit.tasks` — break the plan into ordered, checkable tasks.
- `/speckit.analyze` — check specs, plans, and tasks for consistency.
- `/speckit.implement` — implement the tasks.
- `/speckit.converge` — reconcile drift between spec, plan, and code.

### Test-first rule

For every behavior change, including bug fixes: write the smallest failing
test before implementation. Prove it fails for the expected reason (RED),
implement only enough to pass (GREEN), then refactor while green. Record both
RED and GREEN results. Never mark a behavior task done before its test has gone
RED then GREEN. Pure docs or config edits with no behavior change need no test.

## Project map

Fill this in per project and delete the placeholder rows.

| Path | What lives there |
|---|---|
| `<src/>` | `<application code>` |
| `<tests/>` | `<test suites>` |
| `<specs/>` | `<feature specs and plans>` |

## Skills (load before the task)

The project skills in `skills/` are the source of truth. Use the
`skill` tool, pick the closest row, and if none matches, say which you
considered.

| Skill | Use it when |
|---|---|
| `axion-design-principles` | Design decisions: SOLID, YAGNI, KISS, DRY, Gang-of-Four patterns, and whether an abstraction is warranted |
| `axion-code-refactor` | Restructure or simplify code while preserving behaviour; a targeted change or a whole-repo audit-and-fix pass |
| `axion-testing` | Test strategy, unit / integration / e2e cases, and TDD (RED → GREEN → REFACTOR) |
| `axion-security-review` | Security review and hardening: input validation, injection, authentication, secrets, CORS/CSRF, error leakage, SSRF, dependency risk |
| `axion-comment-cleanup` | Comment audit and cleanup, decision capture in ADRs, and a per-file comment-budget ratchet with a no-new-comments gate |
| `axion-orm-data` | ORM and data-mapping design across stacks: Data Mapper / Active Record, Unit of Work, N+1, sessions and migrations |
| `axion-ui-design` | Visual design direction, typography, layout, and palettes for new or reshaped UI |
| `axion-code-review` | Code review of a diff, branch or pull request: correctness, security, contract changes, tests, performance and scope, with severity-ranked findings |
| `axion-bug-fix` | Bug fix and debugging: deterministic reproduction, evidence-backed root cause, one scoped fix and a regression test |
| `axion-api-design` | API design and contracts before implementation: resources, request/response shapes, pagination, idempotency, errors, versioning and deprecation |
| `axion-docs` | Documentation: READMEs, quickstarts, how-tos, reference docs, design docs, ADRs, runbooks and changelogs grounded in the code |
| `axion-git-workflow` | Git workflow: branches, atomic commits, Conventional Commits, review-ready PRs, safe merges and SemVer releases with a rollback plan |
| `axion-observability` | Observability: structured logs, error handling, metrics, traces, health checks and actionable alerts, with stable fields and bounded retries |
| `axion-speckit-adopt` | Adopt Spec Kit in an existing project: establish the constitution, fill in AGENTS.md placeholders and reconcile missing spec state |

The shared contract in `skills/references/parallel-subagents.md` is
part of every skill, not optional advice.

## Audit artifacts

Audit-producing work writes one durable report to
`.audits/<area>/<YYYY-MM-DD>-<scope>.md`, using the closest area from the list
in `.audits/README.md` and lowercase kebab-case for the scope (`repo` for a
whole-repo pass). Never overwrite an existing file — append `-2`, `-3` on a
same-date collision. `tech-debt` entries go to `.audits/tech-debt/`.

Every finding cites `path:line`, uses `CRITICAL` | `HIGH` | `MEDIUM` | `LOW`,
and carries a status. Mark the run `partial` if any follow-up is unrun, and never
report a blocked item as fixed. Redact secrets and PII. The full contract is
[`skills/references/audit-output.md`](skills/references/audit-output.md).

## Commands (do not guess)

Record the project's real commands here and use them verbatim. Do not invent a
command, and do not substitute a different runner.

- Fast verification (default safety net): `<command>`
- Full verification: `<command>`
- Unit tests: `<command>`
- Integration tests: `<command>`
- Single test: `<command>`
- Lint: `<command>`
- Typecheck: `<command>`
- Build: `<command>`
- Dev stack start / stop: `<command>` / `<command>`

### Adopting an existing project

For a project that already has axion installed but does not yet use Spec Kit, run `/axion.adopt`. Use it when `.specify/memory/constitution.md` or `specs/` is missing; it establishes the constitution and fills in the placeholders above without overwriting existing work.

## Delegation contract

- One subagent = one mission: one literal file or feature, one transformation
  type, one contract to preserve, or one trust boundary / checklist item.
- Every dispatch contains a constraint ledger: objective, literal paths, allowed
  paths, must-not-change, acceptance command, model, and out-of-scope list.
- Any implementation subagent may fan out, not just `deep-executor`. When a
  phase contains independent slices, split it by disjoint file paths, contracts
  or trust boundaries and dispatch several child executors in parallel instead
  of doing the whole phase alone. Use the same executor type for children, or a
  narrower one when the slice allows. Fan out only when each slice has its own
  objective, allowed paths and acceptance command. Never give two children the
  same file or contract. Depth is counted from the original orchestrator:
  level 0 orchestrator, level 1 executor, level 2 children. A level 2 agent
  must not delegate implementation; it executes its slice itself and reports.
  If work remains after the level 2 reports, the level 1 parent does it
  serially instead of spawning another layer. Do not wrap or rename a dispatch
  to hide its depth. Never delegate just to avoid doing the work yourself.
- The parent integrates child reports, resolves overlaps, runs the phase
  verification command and reports one result with evidence from each child.
  Reject a child report without diff, file contents, command and exit code.
- Read-only investigation → `explore`. Non-sensitive implementation → `general`,
  optionally with a discovered free model via `model`, else without one. Large or
  intricate changes → `deep-executor`. Review → `mechanical-reviewer` and
  `behavior-reviewer` (in parallel). Verification → `verifier`, which runs the
  acceptance command and reports exact output.
- Capture `git status --short` at session start as the baseline when review or
  verification will run, and pass it to reviewers so pre-existing work is not
  flagged as scope creep.
- After dispatching a subagent, end the turn. Never spawn a subagent to wait,
  hold, poll, or check the time. Run independent subagents in parallel; never
  send two executors at the same file or contract.
- Merge and rank findings yourself; drop duplicates and nits before dispatching
  fixes. Accept a report only with evidence: diff, file contents, command and
  exit code.
- Choose the smallest gate that can actually catch a regression for the change
  in front of you. Do not apply a gate by habit.
- No gate: pure prose, comment, naming or formatting edits with no executable
  behaviour. State in the final report that checks were not run and why.
- Verification only: code, config, templates or executable docs changed. Run
  the project verification command yourself and report the command and result.
  Do not spawn a `verifier` subagent for routine work.
- Reviewer: only when the user asks, or when the change touches security or
  auth, crosses module boundaries, or is large enough that one pass cannot hold
  it in context. Use one reviewer, and two only for a security-sensitive large
  change. A reviewer does not replace verification when verification applies.
- If a reviewer is used, send fixes back to the same executor and re-run only
  that reviewer. Do not re-run a full gate for a small fix.
- Batch related, non-overlapping edits with the same contract and risk into one
  mission instead of one subagent per file.

## Model routing (cheapest first)

Use the cheapest model that can do the job. Never escalate silently.

The tiers below are examples for this OpenCode setup. Replace the placeholder
IDs with equivalent tiers available in your environment.

| Tier | Model | Use |
|---|---|---|
| Free (opportunistic) | discovered at session start | pass as `model` to `general` for non-sensitive work; fall back to paid |
| Cheapest paid | `<cheap-model-id>` | `general`, `verifier`, `mechanical-reviewer` |
| Judgment | `<judgment-model-id>` | Orchestrator, `deep-executor`, `behavior-reviewer` |
| Deep audit | `<audit-model-id>` | `explore` |
| Escalate | `STUCK.md` → user → plan from a stronger model | two attempts failed, or the task exceeds the judgment tier |

- Free models are opportunistic, not defaults. If the discovered model is gone,
  changed, or fails, dispatch `general` without a model. The free list is a
  snapshot: treat every ID as temporary and refresh it if a cached ID fails.
- Contributor models may train on your data. Never send secrets or proprietary
  content through them; if in doubt, use the paid tier. Step up to the judgment
  tier only for judgment calls, large edits, audits, or sensitive sessions.
- **Never use the most expensive pro model without asking.** Do not substitute
  another premium model silently; if a task seems to need one, stop and escalate
  with `STUCK.md`.
- Use the exact model ID; a shortened alias may resolve to a more expensive model.
  Use a user-named model when given; if a default is unavailable, ask rather than
  silently substituting an expensive model.

## Definition of done

- [ ] Change is scoped to the request; any reviewer used reports `CLEAN`.
- [ ] The project verification command passes; include the command and result.
- [ ] No secrets, debug leftovers, or unrequested files.
- [ ] Prompt/tool/model change: checks run, or explicitly reported as not run.
- [ ] Final report lists files changed, why, and verification evidence.

## Safety

- The working tree often contains substantial uncommitted user work. Never
  `git checkout` / `reset` / `restore` / `stash` / `clean` to discard it, never
  revert whole files, and never commit or stage unless the user asks.
- Never run destructive database, migration, or infrastructure commands against
  shared or production data without explicit confirmation.
- "Without breaking anything" means behaviour-preserving changes plus a green
  full suite. Revert any individual change that regresses it.
- Do not edit tests, configs, docs, migrations or dependencies as part of a
  refactor unless explicitly asked.

## When stuck

If a fix fails twice, the failure is opaque, or a design choice is unclear, stop
guessing. This is also the escalation path for a task that would need an
expensive model — do not reach for one. Overwrite `STUCK.md` at the repo root
using its template: project and stack, the code path with `path:line` snippets,
the exact question, the concrete alternatives, and the tradeoff you are unsure
about. Then tell the user `STUCK.md` is ready.

The user may return a plan from a stronger model. Execute it inside the
constraints in the brief. If the plan leaves open questions, rewrite `STUCK.md`
and hand it back — never close the gaps by guessing.
