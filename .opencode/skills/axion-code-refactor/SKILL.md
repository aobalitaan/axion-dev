---
name: axion-code-refactor
description: Restructure and simplify code safely — extract, split, move, rename, decouple, and cut needless complexity — while preserving behaviour and public contracts; also runs a whole-repo audit-and-fix pass with parallel subagents. Use when the user asks to "refactor", "restructure", "split this module", "extract a service", "reduce coupling", "fix a god class", "clean up the architecture", "simplify", "trim", "make this cleaner", "reduce complexity", "less code", "this is too much", "audit the whole app", "refactor the codebase", "production quality pass", "new developer review", "full code review and fix it", "clean up everything", or invokes the `axion-code-refactor` skill. Covers every layer: entry points, domain logic, persistence, UI, background work, security, tests, docs, build config, and architecture.
---

# Axion Refactor

One contract: **same behaviour, smaller or cleaner code**, so the next change is cheap to add. If a test, a response,
or a stored record changes, you have crossed into a feature or a migration — say so, don't bundle it.

Two scopes: a targeted change, and a whole-repo pass. Choose the mode first; do not blend them.

## Choose the mode

| Scope | Use when | Mode |
|---|---|---|
| Single file / feature / module | one seam, one simplification, one dependency inversion | Targeted refactor |
| Whole repository | audit, production-quality pass, "clean up everything", multiple layers | Whole-repo pass |

"Make this file better" is Mode A. "Look at everything and fix it" is Mode B. A pass may contain several targeted
changes, one per executor, but the safety net and the report belong to the pass.

## Shared safety net

- **Identify the contracts to preserve:** entry points and status codes, request/response shapes, event and callback
  names, configuration semantics, IDs, stored record/column meanings, registered names and schemas.
- **Run the project's tests first** (`<test command>`); if the behaviour you intend to change has no test, add a
  characterisation test before moving code.
- **Work in small steps**, running the tests after each one; a long diff that only passes at the end is not safe.
- **Never discard uncommitted user work:** no `checkout`, `reset`, `restore`, `stash` or `clean`, no reverting a
  whole file.
- **Stop if the change is really a feature, a migration, or a contract change** and propose it separately.

## Mode A — Targeted refactor

One seam, one file, one module, one dependency direction. Moving code across a seam and tightening it in place share
this contract; pick whichever is smaller and still solves the problem.

**Where the seam belongs.** Read the project's layout first and use the seams it already declares. A common shape:

- Transport concerns (routing, status codes, middleware, wiring) stay in the entry layer; validation and wire-format
  rules stay in the DTO/schema layer, with a new field added to the schema before the consuming service.
- Business logic and data access stay in the service layer, with sessions/connections/collaborators injected rather
  than created on the spot.
- Table/entity definitions stay in the model/persistence layer and are registered where the project registers them.

When a module spans two of those jobs, extract along the existing seam rather than inventing a new layer; a new
abstraction needs two real callers or a clear testability win — "cleaner" alone is not enough.

**Move code in this order.**

1. Rename for clarity, with no behaviour change.
2. Extract a function/module at an existing seam; keep the old call site delegating if the blast radius is large.
3. Change dependencies: pass collaborators in (constructor args, injected dependencies) instead of importing globals
   deep in the call tree.
4. Only then alter control flow or data shape, as a separate, labelled step.

**Traps that commonly bite refactors.**

- **Side-effect registries.** Modules imported so decorators or registration calls run silently lose entries when a
  file moves or a decorator argument is renamed. Verify the registry after any move.
- **Streaming and event order.** Yielding or emitting code (status, reasoning, progress, deltas, done) has an ordering
  and pairing contract: preserve the sequence and correlation IDs, or the consumer rejects or mis-associates results.
- **Configuration and prompt text is behaviour.** Moving strings between shared and feature-specific modules changes
  what the runtime sees; keep shared configuration separate and re-run acceptance checks afterwards.
- **Cache invalidation is part of the contract.** Keep the invalidation next to the commit/transaction the write path
  performs; splitting that path can quietly drop it.
- **Schema changes are migrations.** New tables/columns need a reviewed migration, never an implicit
  create-on-startup shortcut.
- **Generated or registered artifacts.** Serializers, routes, jobs, and handlers discovered by convention can vanish
  when a module moves; re-check the discovery mechanism.

**Simplification in place.** The same contract without moving code across seams; the shared net supplies the test loop
and the public surface. Two rules are specific here: prefer deleting code over rearranging it, and stop if the change
would need a caller, a config surface, or a stored shape updated — that is a contract change.

*What to cut first:*

1. **Redundant state/temporaries** — a temp that just mirrors another value.
2. **Defensive checks on trusted inputs** — validate at the trust boundary (request/command models, external
   arguments), not again in every internal function.
3. **Nesting** — invert conditions, return early, collapse `if/else` chains into a lookup where it aids readability.
4. **Duplicate logic** — one helper for two copies in the same module; leave cross-domain duplication alone.
5. **Boilerplate the framework already does** — routing/validation/DI and the ORM's session lifecycle are its job.
6. **Obsolete comments and suppressions** — keep the ones that explain *why*, such as a suppression on a
   side-effecting import.

*Lines not to cross:* keep the declared layering (collapsing a thin transport layer breaks convention), keep
self-registering plugins/tools/handlers and schema shapes in the project's canonical provider-neutral format, and
never merge shared configuration into a feature-specific module or touch behaviour that wasn't asked about.

*Process:* read the whole file and its direct callers first, noting which lines are observable behaviour. List changes
lowest-risk first, run the relevant tests after each, and revert a step that breaks anything rather than patching
around it. Run the full suite once at the end and report what you removed and why. Finish by asking whether a new
reader understands the file faster and the diff reviews in one sitting; if not, revert — clarity beat cleverness.

### Verification checklist

- [ ] `<test command>` passes before and after each step.
- [ ] No public entry point, status code, or response field changed unintentionally.
- [ ] Registered names, descriptions, and parameter/schema shapes are unchanged (or the change is called out).
- [ ] Configuration/prompt text is byte-identical, every write path still invalidates its cache, and required models
      stay registered.
- [ ] The diff can be described in one paragraph. If not, split it.

## Mode B — Whole-repo pass

A whole-repo pass, not a single-file cleanup. The shape is fixed:

```text
baseline → read-only auditors → merge/rank → executors (disjoint files)
        → integrate + full verification → evaluators → record follow-ups
```

- **Caveman (output):** terse, structured findings; no preamble, no restating the request, no essay. One finding is
  one line plus Why / Fix / Verification.
- **Ponytail (code):** take the first rung that fully works — delete, reuse an existing helper, standard library,
  installed dependency, one line, then new code. No speculative abstraction, no new dependency, no "for later"
  options. Never cut validation at trust boundaries, error handling, security, or a11y.

**0. Baseline**, before dispatching anything:

1. `git status --short` — assume uncommitted user work; the shared safety net applies.
2. Record the safety net with the project's own commands: fast verify (`<fast verify command>`), full suite
   (`<test command>`), lint (`<lint command>`), typecheck (`<typecheck command>`), build (`<build command>`), and
   optionally a live smoke test (`<smoke command>`).
3. Inventory the tree and note real sizes (`wc -l`). Prior audit notes are **claims**, not truth: re-verify each
   against current code and say which are stale.
4. Read the project's agent/contributor docs and load the skills matching your slices. Write out-of-scope work (auth
   decisions, data migrations, dependency upgrades, visual redesign) down as `BLOCKED`, not silently skipped.

**1. Choose audit slices**, one mission each. Slice by layer, trust boundary, or feature, never "the whole app":

| # | Slice | Typical scope |
|---|---|---|
| 1 | Entry points / API | routes/handlers, parsing, middleware, validation, status codes |
| 2 | Domain / services | business logic, orchestration, use cases, shared helpers |
| 3 | Data / persistence | models, repositories, queries, migrations, caching, transactions |
| 4 | UI / rendering | pages/components, state, styling, a11y, error/loading/empty states |
| 5 | Background jobs / integration | workers, schedulers, queues, clients, webhooks |
| 6 | Security / trust boundaries | validation, authn/authz, injection, SSRF, secrets, error leakage |
| 7 | Tests | unit/integration/e2e coverage, over-mocking, flaky or skipped tests |
| 8 | Docs | README, onboarding, ADRs, setup instructions, env docs |
| 9 | Build / config / dependencies | build config, CI, env, pinned vs vulnerable deps |
| 10 | Architecture / duplication | layering, duplicated logic, god modules, dead code, naming |

**2. Wave 1 — read-only auditors, parallel.** Audits use a stronger **audit-tier model**; execution uses the
**cheapest capable model**, stepping up only for a large or intricate slice. Both are small: keep slices literal,
outputs fixed, and verify findings before acting. Use a user-named model when given; if a default is unavailable, ask
rather than silently substituting an expensive one. Run exploration agents in the background:

```text
ROLE: <one line>
SCOPE: exactly <literal paths> — no repo-wide scan
CONTEXT: prior audit notes at <paths> may be stale; verify, don't trust
LOAD: skill tool for <skill names>
CHECK: 5–6 numbered checks, one concern each
READ ONLY: no edits, no test run, no subagents
OUTPUT: max 8 findings ranked — [SEVERITY] title — file:line / Why / Fix / Verification
        then TOP 3 and DO NOT CHANGE / BLOCKED
```

Auditors report; they never edit. A finding that needs a contract change says `CONTRACT_CHANGE`, never a silent rewrite.

**3. Merge and rank (orchestrator only).**

- Deduplicate across slices; drop nits and anything already fixed. Rank by real cost: data loss, wrong answers,
  security, outages, then maintenance drag.
- Bucket every finding: `FIX NOW` (behaviour-preserving, one-file or disjoint-file, testable), `FEATURE` (needs a
  spec/contract change; do not smuggle it into a refactor), `BLOCKED` (product decision such as auth, tenancy, vendor
  choice, or external), `DOC` (docs/onboarding only), `DROP` (stale, duplicate, not worth the diff).
- Group `FIX NOW` by **disjoint files**; merge two tasks touching the same file or contract into one executor.

**4. Wave 2 — executors, parallel, disjoint files.** One aggregated task per file group, run in the background:

```text
MISSION: <one paragraph>
FILES YOU OWN: <literal list; touch nothing else>
PRESERVE: entry points/status, payload shapes, registered names/schemas,
          configuration text (unless stated), cache invalidation, stored column
          meanings, event order
STEPS: smallest complete change; ponytail ladder; one thing at a time
CHECK: run the narrow tests for your files, then the full suite once
OUTPUT: files changed / rationale / contracts checked / test result / risks
STOP: no new dependencies, no contract changes, no subagents, no unrelated edits
```

Executors never spawn subagents. No test, config, migration or dependency edits unless the task explicitly is that; a
needed contract change returns `CONTRACT_CHANGE`. Prefer deleting code, reusing existing helpers, and keeping the
project's layering and module seams.

**5. Integrate and verify once.**

1. Review each diff against its stated contract; resolve conflicts; reject scope creep.
2. Run the **full** safety net, not just the touched tests: suite, lint, typecheck, build, and a live/e2e smoke if the
   change touches flows, streaming, storage, or SSE.
3. Run the critical end-to-end flow **twice**. Small models are nondeterministic: a unit-tested path can still be
   skipped in production. If the user asked for a guaranteed outcome (a saved file, a threshold filter, a specific
   report shape), make the harness enforce it; a prompt or config is not a contract.
4. Revert any slice that regresses the suite; confirm no leaked connections/tasks, no changed wire shape, no leaks.

**6. Wave 3 — evaluators, parallel and read-only.** Independent reviewers, not the authors; cap at about three so the
pass stays reviewable.

| Evaluator | Checks |
|---|---|
| Test quality | new/changed code has a characterisation or regression test; no over-mocking |
| Security | trust boundaries, injection, SSRF, authn/authz, secrets, error leakage |
| Contracts | entry-point/payload/event/config shapes unchanged or explicitly flagged |
| Simplicity | smaller diff available? dead code left? abstraction justified? |
| UX/a11y | keyboard, focus, contrast, loading/error/empty states |

Same output shape as auditors. Evaluators may only report; send real defects back to one executor, then re-run the suite.

**7. Record.** Write `.audits/refactor/<YYYY-MM-DD>-<scope>.md` with merged findings, decisions and `BLOCKED` items;
update the spec/plan if behaviour intentionally changed; list follow-ups explicitly. Never claim a blocked or unrun
item as done. Use the shared contract in [`../references/audit-output.md`](../references/audit-output.md) for the
frontmatter, headings and findings table.

**Anti-patterns.** One giant "audit everything" agent; auditors that edit, or executors that spawn agents; fixing style
while missing wrong data, a broken save, or an auth bypass; adding an abstraction because two files look similar
(count real callers); running the full suite only at the end; marking a `BLOCKED` decision as fixed.

## Parallel subagents

Fan out when the work splits into two or more independent slices; one narrow mission per subagent beats handing a
small model the whole skill. Both modes slice the same way, only the axis differs.

| Slice by | One subagent gets |
|---|---|
| Transformation type | One of: extract a function/module, split along a declared seam (e.g. `src/<feature>/router` → `src/<feature>/service`), simplify in place, invert dependencies, rename. Never two transformation types in one prompt. |
| File / feature | One file or one feature package. Executors are split by **disjoint** files; two edits to the same file go to one executor. |
| Contract | One behaviour to preserve: entry points/status codes, payload shape, registered names/schemas, configuration text, cache invalidation, registration. |
| Layer (whole-repo) | One of the 10 audit layers — entry points, domain, data, UI, jobs, security, tests, docs, build, architecture. Never merge two layers into one mission. |
| Trust boundary (whole-repo) | One boundary only: public API, authn/authz, external client, file upload, or job input. |
| Feature cluster (whole-repo) | One feature spanning its layers, when the seam is vertical rather than horizontal. |

A whole-repo pass runs **8–12 slices**, each small enough for one cheap run; a targeted refactor runs one to three. One
mission per subagent: literal paths, the safety-net tests, and a fixed output shape; no "explore the repo", no "and
also check…". The shared contract (verified-free model selection, the auditors → orchestrator → executors flow, the
dispatch template, the orchestrator output format) lives in
[`../references/parallel-subagents.md`](../references/parallel-subagents.md); read it before dispatching.

## Output format

Use the targeted shape for Mode A and the whole-repo shape for Mode B; never mix them. A single file does not get a
baseline/audits section, and a pass does not get per-file narration.

**Targeted refactor (Mode A)**

```text
### Intent
What becomes easier (or what got removed) after this change.
### Steps
1. <step> — behaviour preserved because <reason>.
### Contracts checked
- entry points / schemas / config / cache / registration: <unchanged | changed, why>
### Verification
- <test command> — <result>
```

For simplification-only work, replace `Steps` with `Removed` (`<file>:<lines> — removed X because Y; behaviour
unchanged`) and add `Kept deliberately` (`<thing> — looks redundant but <reason>`).

**Whole-repo pass (Mode B, caveman)**

```text
### Baseline
<commands + result>
### Audits
<count> slices, <n> findings → <n> FIX NOW / <n> FEATURE / <n> BLOCKED
### Fixed
- [SEVERITY] title — files / why / tests
### Verification
- tests: N passed
- lint / typecheck / build: <result>
- live/e2e: <result or "not run">
### Follow-ups
- <item> — <reason>
```

In either mode, if behaviour genuinely needs to change, stop and propose it separately rather than mixing the two.
