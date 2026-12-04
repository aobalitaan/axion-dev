# Project skills

Reference-only guidance in `.opencode/skills/` — Markdown instructions plus two dependency-free helper scripts for comment counting. OpenCode loads these skills from the repo root, so they are discoverable from anywhere in the project.

Each skill folder has a `SKILL.md` with YAML frontmatter (`name` and a trigger-focused `description`). That file is the gate and quick reference; deeper material lives in `references/` and is read only when the task needs it (progressive disclosure).

## Skills at a glance

| Skill | Use it when |
|---|---|
| [`axion-design-principles/`](axion-design-principles/SKILL.md) | SOLID / YAGNI / KISS / DRY, GoF patterns (Facade, Strategy, Adapter…), “is this over-engineered”, “god class”, “which pattern fits” |
| [`axion-code-refactor/`](axion-code-refactor/SKILL.md) | Restructure or simplify code while preserving behaviour — a targeted extract, split, move or decouple, or a whole-repo production pass with parallel auditors → disjoint-file executors → independent evaluators (`axion-code-refactor` skill) |
| [`axion-testing/`](axion-testing/SKILL.md) | Unit, integration and behavioural tests; RED → GREEN → REFACTOR; fixing a failing test |
| [`axion-security-review/`](axion-security-review/SKILL.md) | Security review and hardening: input validation, injection, secrets, CORS, error leakage, SSRF, auth, dependency risk |
| [`axion-comment-cleanup/`](axion-comment-cleanup/SKILL.md) | Comment audit and cleanup: tautology / stale / excuse / decision-record triage, ADR promotion, comment-budget ratchet and no-new-comments gate (`axion-comment-cleanup` skill) |
| [`axion-orm-data/`](axion-orm-data/SKILL.md) | Persistence and data-mapping design: Active Record vs Data Mapper, Unit of Work, N+1, migrations, ORM choices across stacks |
| [`axion-ui-design/`](axion-ui-design/SKILL.md) | Visual design direction for new or reshaped UI, plus the palette references: Apple-style, minimalist editorial, premium UI system |
| [`axion-code-review/`](axion-code-review/SKILL.md) | Read-only review of a diff, branch or PR: correctness, security, contract changes, tests, performance, maintainability and scope, with severity-ranked findings |
| [`axion-bug-fix/`](axion-bug-fix/SKILL.md) | Diagnose a crash, failing test or regression: reproduce, find the evidence-backed root cause, land one scoped fix plus a regression test |
| [`axion-api-design/`](axion-api-design/SKILL.md) | Shape HTTP / GraphQL / RPC APIs before code: resources, contracts, pagination, idempotency, error envelopes, versioning and deprecation |
| [`axion-docs/`](axion-docs/SKILL.md) | Write or update READMEs, quickstarts, how-tos, reference docs, design docs, ADRs, runbooks and changelogs grounded in the code |
| [`axion-git-workflow/`](axion-git-workflow/SKILL.md) | Branches, atomic commits, Conventional Commits, review-ready PRs, safe merges and SemVer releases with a rollback plan |
| [`axion-observability/`](axion-observability/SKILL.md) | Structured logs, error handling, metrics, traces, health checks and actionable alerts; stable fields, correlation IDs and bounded retries |
| [`axion-speckit-adopt/`](axion-speckit-adopt/SKILL.md) | Adopt Spec Kit in an existing project: establish the constitution, fill in AGENTS.md placeholders and reconcile missing spec state |

## Progressive disclosure

`SKILL.md` is the gate, quick reference and decision rules. Linked reference files hold the depth:

- `axion-design-principles/` — `references/solid.md`, `references/pragmatic-principles.md`, `references/design-patterns.md` (the GoF catalog with misuse traps).
- `axion-code-refactor/` — `SKILL.md` only; the targeted-change workflow, the whole-repo pass and the simplification rules are inline.
- `axion-testing/` — `SKILL.md` only; the test-pyramid and TDD practice are inline.
- `axion-security-review/` — `references/checklist.md` is the fuller review checklist for audits.
- `axion-comment-cleanup/` — `references/taxonomy.md` (four classes, escape list, edge cases), `references/decisions-and-adrs.md` (promotion ladder, ADR and debt templates), `references/lint-and-ratchet.md` (budget schema, lint-rule enforcement, CI wiring), `scripts/comment_audit.py` (Python stdlib tokenizer) and `scripts/count_comments.mjs` (uses the project's own linter for JS/TS).
- `axion-orm-data/` — `references/concepts.md`, `references/python.md`, `references/node.md`.
- `axion-ui-design/` — `references/apple-design.md` (+ `references/apple/` tokens, components, layouts, motion, dark mode, iconography, responsive), `references/minimalist-ui.md`, `references/premium-ui-system.md`.
- `axion-code-review/` — `SKILL.md` only; the review workflow and severity rules are inline. This skill produces a `.audits/code-review/` report and uses the shared audit-file contract below.
- `axion-bug-fix/` — `SKILL.md` only; the reproduce → root-cause → fix → regression workflow is inline. This skill produces a `.audits/bugs/` report and uses the shared audit-file contract below.
- `axion-api-design/` — `SKILL.md` only; resources, contracts, pagination, idempotency, error envelopes and versioning are inline.
- `axion-docs/` — `SKILL.md` only; doc types, grounding in code and the ADR/runbook templates are inline.
- `axion-git-workflow/` — `SKILL.md` only; branching, Conventional Commits, PR gates and SemVer release/rollback steps are inline.
- `axion-observability/` — `SKILL.md` only; logging fields, error mapping, metrics, traces, health checks and alert rules are inline.
- `axion-speckit-adopt/`: `SKILL.md` only; the adoption workflow, safety rules and report format are inline.
- [`references/audit-output.md`](references/audit-output.md) — the shared audit-file contract: `.audits/<area>/<YYYY-MM-DD>-<scope>.md`, frontmatter, headings, findings table and status rules. Every audit-producing skill links to it.

## Parallel subagents

The shared delegation contract lives in [`references/parallel-subagents.md`](references/parallel-subagents.md): model choice, the auditors → orchestrator → executors flow, the dispatch template, and the orchestrator output. Individual skills keep only their **slice dimensions** (what one subagent gets) and link to it instead of restating it.

| Skill | Slice dimensions |
|---|---|
| `axion-design-principles/` | principle, GoF pattern, file/feature |
| `axion-code-refactor/` | transformation type, file/feature, contract (+ layer/trust boundary/feature, 8–12 slices per whole-repo pass) |
| `axion-testing/` | test layer, test file, behaviour (RED → GREEN → REFACTOR) |
| `axion-security-review/` | trust boundary, numbered checkpoint, API/tool file (+ deployment scope) |
| `axion-comment-cleanup/` | directory cluster, comment class, language, capture target |
| `axion-orm-data/` | data-mapping decision, reference file, model/service/migration file |
| `axion-ui-design/` | design direction, palette/reference file, screen/component |
| `axion-code-review/` | diff/file × concern (correctness, security, contract, tests, performance, maintainability, scope) |
| `axion-bug-fix/` | reproduction step, root-cause hypothesis, scoped fix + regression test |
| `axion-api-design/` | endpoint/resource, contract element (request, response, error, pagination, idempotency) |
| `axion-docs/` | doc type (README, ADR, runbook, changelog), audience, source file |
| `axion-git-workflow/` | commit, PR, release/tag (+ rollback plan) |
| `axion-observability/` | signal (logs, errors, metrics, traces, health/alert), system boundary |
| `axion-speckit-adopt/` | project artifact, confirmation, missing-state item |

## History

The skill set was consolidated from overlapping drafts: the targeted refactoring and whole-repo audit skills were merged into `axion-code-refactor` (dual-mode), visual-design references were folded into `axion-ui-design/`, and the repeated per-skill `## Parallel subagents` sections were reduced to the one shared contract above. Palettes have no single default — a project chooses one deliberately. The baseline was later expanded from seven to thirteen skills with `axion-code-review`, `axion-bug-fix`, `axion-api-design`, `axion-docs`, `axion-git-workflow` and `axion-observability`; the audit-producing skills write their reports to `.audits/` using the shared output contract linked above.
A fourteenth skill, `axion-speckit-adopt`, was added later for adopting existing projects.

## Provenance

See [SOURCES.md](SOURCES.md). Skills are locally written or adapted from the sources listed there.
