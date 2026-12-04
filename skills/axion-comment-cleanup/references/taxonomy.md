# Comment taxonomy

Four classes, one escape list, and the edge cases that decide whether a sweep is
useful or destructive.

## The escape list (never classify as prose)

These are code, contract or machine input. Deleting them changes behaviour,
coverage, licensing or generated output:

| Kind | Examples | Why it stays |
|---|---|---|
| Tool directives | `# noqa: E501`, `# type: ignore[arg-type]`, `# pragma: no cover`, `# fmt: off`, `// eslint-disable-next-line`, `/* eslint-env node */`, `// @ts-expect-error`, `// prettier-ignore`, `/* istanbul ignore next */`, `// @vitest-environment jsdom` | The tool reads them; removing one changes the build or the test run |
| Shebang / encoding | `#!/usr/bin/env python3`, `# -*- coding: utf-8 -*-` | Executed or interpreted by the runtime |
| Licence / SPDX | `// SPDX-License-Identifier: MIT`, copyright blocks | Legal requirement |
| Docstrings | Python module/class/function docstrings, `/** ... */` on exported symbols | Public contract: some frameworks render docstrings into API docs or CLI help; editors and `help()` read them |
| Generated banners | `// @generated`, `// This file is generated. Do not edit.` | Points at the generator; deleting hides the rule |
| Comment-as-data | `//` inside a prompt string, SQL text, regex, URL, Markdown fixture | Not a comment to the parser |

Directives are still audited: a `noqa` that hides a real violation is an Excuse
in directive clothing. Keep the directive (removing it breaks the build), file
the issue, and let the fix remove both.

## Tautology

**Test — the five-second rule:** delete the sentence; can a reader recover the
same information in under five seconds from names, types, structure and tests?
If yes, it is noise.

Typical: `# increment the counter`, `# return the result`, `# constructor`,
`# loop over items`, `i += 1  # add one`, and banner dividers like
`# ---------- helpers ----------` in a file whose functions already say what
they are.

Trap: a sentence that *looks* tautological but carries a unit, an ordering or a
boundary is not a tautology:

- `# seconds` → move the unit into the name (`timeout_seconds`) and delete.
- `# 0-indexed` → make the parameter name say it, or the type.
- `# must run before the model call` → that is a constraint (Decision Record).

## Stale

**Test — the referent rule:** every noun in the comment must resolve *today*.
Grep each symbol, file, flag, env var, endpoint and number; read the constant it
quotes. Memory is not evidence.

Typical: "used to…", "no longer…", "before the migration", a PR/issue number
with no current context, a timeout that no longer matches the constant, and any
commented-out code block.

- **Commented-out code is always Stale.** git is the archive; a feature flag is
  the toggle. Restoring it from history is cheaper than keeping it as rot.
- **A TODO with no tracker is an Excuse, not a Stale.** A TODO *with* a tracker
  is a Stale pointer: the issue is the record, so delete the TODO.
- **A spec recap is Stale.** `# FR-012/SC-001: … 90-second target` duplicates
  the spec. Keep the named constant that carries the number, drop the prose.
  If the comment also records a non-obvious margin (85s budget inside a 90s
  target), split it: the margin is a Decision Record.

## Excuse

**Test — the removal rule:** remove the hack the comment defends. Does the
comment become false or pointless? If yes, it was an Excuse: its job was to make
the deviation acceptable, not to record a decision.

**Test — the tracker rule:** does it describe debt with no issue, owner or exit
criteria? Untracked debt is the definition of an Excuse.

Linguistic signals (confirm by reading the code): "for now", "temporary",
"hack", "works because", "should be fine", "good enough", "legacy", "don't
touch", "magic", "in practice", "usually", "probably", "hopefully", "not ideal",
"we can't", "the API doesn't", "same as before", "duplicated because", "should
never happen", "safe because" (with no proof).

Structural signals — the comment accompanies one of these:

- a swallowed exception (`except Exception: pass`, empty `catch`)
- disabled or weakened validation, a widened type (`Any`, `as any`), or a
  suppression directive on a real violation
- sleep-based synchronisation, unbounded retry, fixed backoff with no cap
- hardcoded credential, path, URL or tenant
- string-built SQL, `eval`, shell interpolation
- a race whose only guard is a comment
- a TODO/FIXME/XXX without an issue link

Action: file the issue **first**, quoting the comment and naming the exit
criteria; then delete the comment. If the hack is unsafe *today* (security,
data loss, a race you cannot prove benign), do not delete: keep the comment,
mark it `BLOCKED`, and report it.

Borderline example:

```python
unused_setting: str = Field(...)  # Reserved for a future tier; currently unused.
```

Reads like a Decision Record ("reserved for a roadmap tier"), behaves like an
Excuse (unused configuration kept alive by a sentence). Classify by evidence:
no roadmap item → Excuse; file "remove or wire `unused_setting`" and delete. With a
linked roadmap item → Decision Record, and the tracker is its home.

## Decision Record

**Test — the counterfactual:** could a competent engineer, seeing only the code
and tests, plausibly choose differently? **Test — durability:** is the reason
still true in a year? **Test — locality:** does it constrain one module, or many?

If it fails the counterfactual it is a tautology. If it fails durability it is
stale. If it passes, it carries real information and must be *relocated*, not
deleted. The relocation ladder (code → test → docstring → ADR) is in
`decisions-and-adrs.md`.

Examples of correct Decision Records:

```python
# src/db.py
# Long-lived streaming requests hold a session for the whole stream, so size
# the pool for long-lived connections and recycle well inside the server's
# idle timeout.
pool_size=10, max_overflow=20, pool_recycle=1800,
```
→ cross-cutting infra decision → ADR, plus named constants.

```python
# src/config.py
# ``docs/`` is the knowledge-base prefix; sharing it would index generated
# output as documentation pages.
if segments[0].casefold() == "docs": ...
```
→ one validator's constraint → docstring on the validator (the error message
already states the rule; the docstring adds the *why*).

```tsx
// src/components/form.tsx
// `pending` alone is stale within a tick; the ref makes the submit guard
// synchronous so two submissions in the same tick cannot both pass.
const pendingRef = useRef(false);
```
→ a race invariant → absorb into a named guard hook and a regression test; the
comment is currently the only record of the invariant.

## One comment, two classes

Split before classifying. A comment that recaps a spec *and* records a margin,
or explains a symbol *and* apologises for a hack, yields two actions: delete the
recap, capture the decision. Do not let the strongest half protect the weakest.

## Edge cases

- **Test comments.** A project may mandate block labels such as `// Given`,
  `// Execution`, `// Assertion`, in which case test-structure labels are a house
  convention, not a tautology. Keep them while that convention stands; audit
  test comments only where they explain *why* an assertion exists (those are
  Decision Records) or narrate history ("used to reach the DB and 500" —
  Stale, the test name already states the current rule). Keep tests in the
  budget so they can be ratcheted later, but do not delete convention labels in
  a comment sweep.
- **Docstrings.** Audit them for tautology ("Return the user."), then rewrite
  them as contracts. Never delete a public docstring: some frameworks render it
  as API docs or CLI help, and editors read it as a tooltip. Private helper
  docstrings that only restate the name can go.
- **Migrations.** Do not rewrite applied migrations. Comment-only edits are
  behaviour-safe but churn history; exclude them from the sweep and leave them
  in the budget.
- **Config files** (`Dockerfile`, YAML, compose, `.env.example`). Often the only
  place a flag's reason exists, so they are Decision-Record-heavy. Audit them
  by hand; the script does not count these languages. Blanket-deleting here is
  how "why is this `--no-cache-dir`?" becomes unanswerable.
- **Prompt text.** Comments inside prompt strings, SQL and fixtures are data.
  Never touch them, even if they look like code comments.
- **Generated and vendored files.** Exclude: `next-env.d.ts`, `*.gen.*`,
  minified bundles, `node_modules`, build output, lockfiles.
- **Notebooks / scratch files.** Out of scope unless they are production code.

## Misclassification cost (how to resolve doubt)

| You call it… | …but it was | Cost |
|---|---|---|
| Tautology | Decision Record | Lost constraint; someone repeats the bad experiment |
| Stale | Decision Record | Misinformation, then the same loss |
| Decision Record | Tautology | Clutter; cheap |
| Decision Record | Excuse | The hack survives untracked |
| Excuse | Decision Record | Clutter plus an untracked hack |

So: doubt between Tautology and Decision Record → treat as Decision Record and
relocate. Doubt between Stale and Decision Record → verify; unverifiable → keep,
mark `BLOCKED`. Doubt between Excuse and Decision Record → file the issue anyway
(it is cheap) and put the reason in the issue.
