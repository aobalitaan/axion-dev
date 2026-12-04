# Decisions, ADRs and tracked debt

A Decision Record has information worth keeping. The question is only *where*,
and the answer is almost never "inline in the middle of a function".

## The promotion ladder

Take the first rung that holds the information. Only the last rung is an ADR.

| Rung | Use when | Example |
|---|---|---|
| 1. Code | A name, type, constant or guard can carry it | `# 0-indexed` → `start_index`; `# 30s` → `TIMEOUT_SECONDS = 30` |
| 2. Test | It is an invariant that must not regress | "two submits in one tick" → a test that fires both and asserts one request |
| 3. Docstring / JSDoc | It is part of a public contract: units, preconditions, side effects, security notes, error semantics | The `docs/` prefix validator's docstring explains why overlap is rejected |
| 4. ADR | Cross-cutting, hard to reverse, several modules/teams, or a rejected alternative someone will re-propose | long-lived streams size the DB pool and recycle inside the server idle timeout |
| 5. Delete | The decision is now obvious, obsolete, or already encoded above | A rationale that is now a test name |

Rungs 1–3 keep the information next to the code and are the default. An ADR is
for decisions that outlive the file. A repository with 200 ADRs is as useless as
one with 2000 comments: both are places nobody reads.

## Rung 1 — absorb into code

Prefer this over every other rung. A comment that explains a name is a naming
bug. A comment that explains a number is a missing constant. A comment that
explains a precondition is a missing guard or type.

```python
# before
# retry twice; the vendor 502s on cold start
for attempt in range(3):
# after
VENDOR_COLD_START_RETRIES = 2
```

If the *reason* cannot be named (why the vendor fails), the name carries the
what and the docstring/ADR carries the why.

## Rung 2 — encode as a test

An invariant expressed as a test fails loudly when someone breaks it. A comment
does not. This is the strongest home for "must run before", "must not happen
twice", "must never be empty", "must stay under N ms".

Name the test after the rule, not the function:
`test_submit_guard_rejects_two_clicks_in_one_tick`. The test name is the comment
you are allowed to keep.

## Rung 3 — public docstring / JSDoc

Keep the contract, not the narration:

- units and ranges (`timeout_seconds`, 0–300)
- preconditions and side effects
- error semantics the caller must handle
- security notes (what is trusted, what is escaped)
- why a validation rule exists, when the error message cannot say it

Some frameworks render docstrings into API docs or CLI help, so a docstring edit
is a contract edit. Rewrite; never delete a public docstring as "just a comment".

## Rung 4 — ADR

Write an ADR when at least two of these hold:

- it constrains more than one module,
- reversing it is expensive or needs a migration,
- a plausible alternative was rejected and will be proposed again,
- a future maintainer cannot recover the reasoning from code, tests or git.

Do **not** write an ADR for: a single function's behaviour, a naming choice, a
bug fix (that is the commit message), a library choice already obvious from the
manifest, or a restatement of the code.

### Where ADRs live

Check in this order: `docs/adr/`, `docs/decisions/`, `adr/`, `doc/adr/`. Use the
existing directory. If none exists, create `docs/adr/` with `README.md` (index)
and `0000-template.md` when the first ADR lands — not before.

### Format (MADR-lite)

`docs/adr/NNNN-kebab-title.md`, one decision per file, four digits:

```markdown
# NNNN. Short imperative title

- Status: Accepted
- Date: YYYY-MM-DD
- Supersedes: ADR-000N (optional)

## Context

The forces at play: constraints, scale, the failure that motivated this.
Facts, not a narrative of the discussion.

## Decision

What we do, in the present tense. One decision.

## Consequences

What becomes easier, what becomes harder, what is now forbidden, what must be
monitored. Include the cost we accept.

## Alternatives considered

Each rejected option and the reason. This is the section that stops the same
debate from reopening.
```

Index (`docs/adr/README.md`):

```markdown
# Architecture decisions

| ADR | Title | Status |
|---|---|---|
| 0001 | Size the DB pool for long-lived streams | Accepted |
```

Rules:

- **Dedupe.** The same decision found in eight comments becomes one ADR and
  eight deletions. Search the ADR directory and the specs before writing.
- **Rewrite, never paste.** A comment is context-free prose; an ADR states
  context, decision, consequences and alternatives.
- **Link one way.** From the code, a module docstring line `See ADR-0007.` is
  enough. Do not copy the ADR back into the code.
- **Lifecycle.** `Proposed` → `Accepted` → `Superseded by ADR-00NN` /
  `Deprecated`. Never edit an accepted decision into a different decision; write
  the successor.
- **Specs are decisions too.** `specs/NNN-*` already holds product decisions;
  prefer linking to the spec over duplicating it in an ADR.

## Excuses — tracked debt

An Excuse is untracked debt. The fix is not to delete the sentence and hope; it
is to create the record that the comment was substituting for.

With an issue tracker:

```markdown
Title: Remove the hardcoded supplier timeout in <file>
Body:
  The comment at <file>:<line> documented a hack: <quote>.
  Hack: <what the code does instead of the right thing>
  Why it exists: <reason recovered from the comment / git blame>
  Risk: <what breaks, who is affected>
  Fix: <smallest real fix>
  Exit criteria: <the failing test that proves it is fixed>
```

No tracker: append to `.audits/tech-debt/YYYY-MM-DD-comments.md` and
add it to `.audits/README.md`:

```markdown
### CMT-001 — Hardcoded 30s supplier timeout

- Where: `src/suppliers.py:88` (comment removed)
- Hack: per-request timeout hardcoded, ignores the configured budget
- Why: supplier cold start exceeded the shared budget (see git blame)
- Risk: slow supplier stalls the whole request
- Fix: derive from `REQUEST_BUDGET_SECONDS`, per-call cap
- Exit criteria: `test_slow_supplier_respects_request_budget`
- Status: OPEN
```

Rules:

- One entry per hack, not per comment.
- Quote the deleted comment in the entry — that is the only place it needs to
  survive.
- Exit criteria must be a test name or a measurable check, not "clean this up".
- Never delete the comment before the entry exists; never mark the entry done
  without the test.

## Worked examples

**`src/db.py` — pool sizing.** Cross-cutting (every streaming request),
expensive to reverse (connection exhaustion in production), and the numbers look
arbitrary without the reason. → ADR-0001 + named constants; delete the comment.
The ADR carries the consequence: "a request that holds a session for the whole
stream consumes a pool slot; the pool must exceed peak concurrent streams."

**`src/components/form.tsx` — submit guard race.** One component, one
invariant, testable. → extract the guard, add
`test_submit_guard_rejects_two_clicks_in_one_tick`; delete the comment.

**`src/config.py` — `docs/` prefix overlap.** One validator. → docstring
on the validator: "Reject prefixes that would make report objects appear in the
documentation index; `docs/` is the knowledge prefix." The error message keeps
the rule; the docstring keeps the reason.

**`src/config.py` — `unused_setting` unused.** No roadmap item. → Excuse:
file "remove or wire `unused_setting`", delete the comment. If a roadmap item
exists, link it and keep the decision in the tracker, not in the field.

## What not to do

- One mega-ADR that lists forty micro-decisions. It will rot and nobody will
  read it.
- Copying the comment text verbatim into the ADR, including the file path and
  line number.
- An ADR for something the tests already prove.
- A "misc decisions" ADR that grows forever.
- Deleting the comment and calling the debt "documented" because an issue was
  mentioned in a chat message.
