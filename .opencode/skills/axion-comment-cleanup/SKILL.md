---
name: axion-comment-cleanup
description: Audit, classify and delete code comments — tautologies, stale references, excuse-comments that hide hacks, and decision records that belong in an ADR — then add a per-file comment budget (ratchet) and a no-new-comments lint gate. Use whenever the user asks to "delete the comments", "clean up comments", "audit comments", "are these comments useful", "comments considered harmful", "ban comments", "add a no-comment lint rule", "ratchet down comments", "move this comment to an ADR", "estimate LOC saved by removing comments", or invokes the `axion-comment-cleanup` skill; also use when deciding whether a comment is needed at all or where a non-obvious decision should live.
---

# Delete Comments

A comment is not documentation. It is one of four things, and only one of them
earns a permanent home. The work is triage, not a mass delete:

```
baseline → inventory → classify → adjudicate → capture (ADR/issue) → delete
        → verify → lint rule + ratchet → report (measured, not promised)
```

The expensive mistake is deleting a comment that is the only record of a live
constraint. The cheap mistake is keeping a comment that defends a hack. Aim the
caution at the first, the effort at the second.

## Non-negotiables

- **Behaviour never changes.** Only comment bytes move. If deleting a comment
  would change behaviour, it is not a comment (see `references/taxonomy.md`).
- **Capture before delete.** An Excuse is filed as an issue *before* its comment
  goes; a Decision Record gets a home *before* its comment goes. Never "delete
  now, document later".
- **Unverifiable claim → keep and track.** If you cannot prove the comment is
  wrong or redundant, keep it, mark it `BLOCKED` in the report, and file the
  follow-up. Deleting on a hunch is how safety knowledge disappears.
- **Directives and docstrings are not prose.** `# noqa`, `// eslint-disable`,
  `@ts-expect-error`, shebangs, licence headers, Python docstrings and `/** */`
  blocks are excluded from the ban and audited differently. The list and the
  reasoning are in `references/taxonomy.md`.
- **A comment-dense codebase may be mostly rationale.** Count first. If 80% of
  comments are Decision Records, the honest outcome is a small diff plus a
  ratchet — do not manufacture deletions to hit a number.
- **Assume uncommitted user work.** `git status` first; never `checkout`,
  `reset`, `restore`, `stash` or `clean`; never revert a whole file. Do not
  commit unless asked.

## 0. Baseline

1. `git status --short` and the test command that proves you changed nothing
   (use the project's real runner, e.g. `pytest -q`, `npm test`,
   `npm run typecheck`, `npm run build`).
2. Count, do not guess:
   ```bash
   python .opencode/skills/axion-comment-cleanup/scripts/comment_audit.py --paths <scope> --md
   python .opencode/skills/axion-comment-cleanup/scripts/comment_audit.py --paths <scope> --list
   ```
   The script counts Python exactly (stdlib `tokenize`) and JS/TS exactly
   through the project's own ESLint. Directives, licence headers, doc blocks and
   docstrings are reported separately and never counted as prose.
3. Fix the scope in one sentence: paths, exclusions (generated, vendored,
   build output), and whether migrations are in or out. Default: in.
4. Write down the starting numbers. They are the only honest basis for the
   "lines shed" answer at the end.

## 1. Inventory

Run `--list` per area and keep the output as the working sheet. A sweep is
complete when every line of that sheet has a class and an action, or is
explicitly out of scope.

Do not classify from filenames. Read each comment with the code around it:
the same sentence is a tautology in one function and a load-bearing constraint
in another.

## 2. Classify

Four classes, four decisive tests:

| Class | Decisive test | Action | Destination |
|---|---|---|---|
| **Tautology** | Delete it — does a reader lose information not recoverable in seconds from names, types and structure? If no, it is noise. | Delete | — |
| **Stale** | Does every symbol, flag, path, number and claim it mentions still exist and remain true? Verify by reading, not memory. | Delete | git history |
| **Excuse** | Is the comment there to make a deviation acceptable rather than to record a decision? Removing the hack would make the sentence false. | File issue, then delete | tracker / debt ledger |
| **Decision Record** | Could a competent engineer plausibly choose otherwise, and is the reason durable and non-obvious? | Keep the information, remove the prose | code → test → docstring → ADR |

Signals that usually mean **Excuse** (confirm by reading the code, never by
keyword alone): "for now", "temporary", "hack", "works because", "should be
fine", "legacy", "don't touch", "magic", "in practice", "probably", "safe
because" with no proof, "TODO/FIXME/XXX" without an issue link, and any comment
attached to a swallowed exception, disabled validation, sleep-based sync,
unbounded retry, `Any`/`as any`, hardcoded path or URL, or a `noqa` that hides
a real violation.

Signals that usually mean **Stale**: "used to", "no longer", "before the
migration", a ticket/PR number with no current context, a timeout or limit that
no longer matches the constant, and every commented-out code block (git is the
archive; a flag is the toggle).

Tie-breakers, in order:

1. **Does it constrain future code?** A constraint ("this must run before the
   model call", "pool must outlive a streaming response") is a Decision Record even if
   it reads like an explanation. Encode it in a test where possible.
2. **Is the reason already recorded elsewhere?** Spec reference, ADR, commit
   message, test name → Stale; delete and point to the home.
3. **Would deleting it make a future reader repeat a known-bad experiment?**
   Then it is a Decision Record, not a tautology, however obvious it looks.
4. **Still unsure?** Keep, mark `BLOCKED`, file the follow-up. Never resolve
   doubt by deleting.

Full definitions, edge cases and worked examples:
`references/taxonomy.md`.

## 3. Adjudicate (second reader)

Before deleting anything that is not plainly a tautology or stale, get a second
opinion on the classification. The failure mode is a confident wrong call on a
comment that documented a security, ordering or data-integrity constraint.

- Mandatory second read: every Excuse, every Decision Record being promoted,
  and any comment containing a security, performance, ordering or data claim.
- The reviewer answers one question: **"what breaks if this is deleted?"** If
  the answer is "nothing demonstrable", the deletion stands.
- Use the shared delegation contract in
  `../references/parallel-subagents.md`; the slice table is below.

## 4. Capture

Order matters: write the destination first, then delete.

- **Decision Record →** apply the promotion ladder in
  `references/decisions-and-adrs.md`:
  1. absorb it into code (name, type, constant, guard),
  2. encode it as a regression test,
  3. public docstring / JSDoc (contract, API/CLI docs, editor tooltip),
  4. `docs/adr/NNNN-slug.md` — only for cross-cutting, hard-to-reverse
     decisions or rejected alternatives likely to be re-proposed.
  One ADR per decision; dedupe across files; rewrite, never paste.
- **Excuse →** file the issue with the comment quoted, the hack named, the risk
  and exit criteria. No tracker? Append to
  `.audits/tech-debt/<YYYY-MM-DD>-comments.md` using the template in
  `references/decisions-and-adrs.md`. Then delete.
- **Live and unsafe today** (security hole, data-loss path, race you cannot
  prove benign) → do not delete. Keep the comment, mark `BLOCKED`, file the
  issue, say so in the report.
- **Spec references** (`FR-012`, `SC-001`) belong in the spec. Keep the constant
  name that carries the number; drop the prose duplicate.

## 5. Delete and verify

- Batch by file or feature; delete only comments. One cluster, one diff.
- Syntax that bites:
  - JSX `{/* ... */}`: the comment is an expression child; remove the braces
    with it.
  - JS ASI: `return // note` followed by a value on the next line returns
    `undefined`. Never delete a comment that sits between `return`/`throw`/`yield`
    and its expression without checking the parse.
  - Python: a docstring can be `__doc__`, and some frameworks render docstrings
    into API docs or CLI help, so rewrite it, never delete it as "a comment".
  - `@ts-expect-error` / `noqa` / `type: ignore` change the build: escape list.
- Run the full safety net once per cluster, not once at the end.
- Recount with the script and record the delta.

## 6. Lint rule and ratchet (mandatory)

Never land a big-bang "no comments" error gate on a codebase that still has
comments; it gets disabled in a week. Freeze, then only lower.

```bash
# 1. freeze the current counts
python .../comment_audit.py --paths . --update

# 2. gate growth (CI / pre-commit / test)
python .../comment_audit.py --paths . --check

# 3. once every file has an entry and --check is green, lock new files at zero
python .../comment_audit.py --paths . --update --adopt
```

Rules of the ratchet:

- A file's budget is its current count; a **new** file's budget is `0`.
- `--check` fails on any increase; `--update` refuses to raise an existing
  entry, so lowering is the only legal direction — lower it in the same PR as
  the sweep that removed the comments.
- Delete budget entries for files that hit zero or disappear.
- No inline waivers: the budget file is the waiver, reviewed like a lockfile.
- When every entry is `0`, flip the gate from ratchet to a plain "no prose
  comments" rule and keep the budget file as an empty tombstone.

Stack wiring (wire the gate to the project's language/test runner, e.g. pytest
in CI, ESLint, or an equivalent), CI and pre-commit snippets, and the exact
rule code: `references/lint-and-ratchet.md`.

## 7. Install the repeatable harness

The sweep is not done until it can be repeated. In the same change, confirm the
repo has:

- this skill at `.opencode/skills/axion-comment-cleanup/` — the skill is the
  entry point; there is no duplicate command file,
- `.comment-budget.json` frozen at the post-sweep counts,
- one enforcement point per language (the project's test runner or CI step; the project's linter),
- `docs/adr/README.md` + `0000-template.md` once the first ADR exists,
- the debt ledger if the repo has no issue tracker,
- an index row in `.opencode/skills/README.md` and the `AGENTS.md` table.

If any piece is missing, add it now — that is part of the deliverable, not
scope creep.

## 8. Report

Terse, measured, no preamble:

```
## Baseline
<test command + result> | <N> files, <N> comment lines (<N> budgetable)

## Classification
| Class | Comments | Lines | Action |
| Tautology | n | n | deleted |
| Stale | n | n | deleted |
| Excuse | n | n | issue CMT-00n, deleted |
| Decision Record | n | n | n → code, n → test, n → docstring, n → ADR |
| Blocked (kept) | n | n | why |

## Captured
- ADR-000n — <decision> (deduped from <n> comments)
- CMT-00n — <hack> (exit criteria: <test>)

## Deleted
- <cluster> — <n> files, <n> lines

## Lint + ratchet
- rule: <file>:<line> | budget: <before> → <after> lines | new files: 0

## Lines shed
- measured: <git diff --shortstat> / recount <before> → <after>
- source lines removed: <n>; docs lines added: <n>; net repo: <n>
- remaining budget: <n> lines (mostly <class>)

## Follow-ups / BLOCKED
- <item> — <reason>
```

### Estimating the shed

There are two numbers and they are not the same:

- **Measured** (use this in the headline): recount with the script before and
  after, or `git diff --shortstat`. It is exact.
- **Projected** (only if the user wants a forecast before doing the work):
  `budgetable comment lines × share of the sampled comments that are
  tautology/stale/excuse`. Sample at least ~100 comments across areas, state the
  share and the assumption. Decision Records that move to ADRs leave the source
  but not the repo — report source and repo separately.

LOC is a weak proxy for the actual win: the value is that future hacks must be
tracked and future decisions must be written down, not that the file got
shorter. Say that once, then give the numbers.

## Parallel subagents

Use the shared contract in `../references/parallel-subagents.md`. Slice by:

| Dimension | One subagent gets |
|---|---|
| directory cluster | one folder (e.g. `src/api`, `src/components`) |
| comment class | one class across one area (e.g. all Stale in `src/`) |
| language | Python or TS/TSX only |
| capture target | one ADR cluster, or one debt-ledger area |

Auditors (`explore`, read-only) return the classification table only. Executors
(`general`) delete disjoint files; the orchestrator writes ADRs and issues, so
two agents never edit the same doc. A cheap model may classify tautologies and
stale references; do not let it adjudicate security, ordering or data-integrity
comments alone.

## Anti-patterns

- Deleting a security caveat because it is phrased like an apology.
- Copy-pasting every rationale comment into one mega-ADR — that is a new stale
  file, not a decision record.
- Banning docstrings and silently changing the generated API/CLI docs.
- One repo-wide delete commit with no tests run in between.
- A ratchet that permits "just this once" growth, or an inline waiver comment
  exempting a file from the no-comment rule.
- Reporting an estimate as if it were the measured result.
- Treating a comment-dense codebase as a failure; the count is a symptom, the
  ratchet is the cure.

## Audit output

Record the run as `.audits/comments/<YYYY-MM-DD>-<scope>.md` using the shared
contract in [`../references/audit-output.md`](../references/audit-output.md); the
report block above fills its Findings body, and tech-debt entries live in
`.audits/tech-debt/`.

## References

- `references/taxonomy.md` — the four classes, escape list, edge cases, worked
  examples.
- `references/decisions-and-adrs.md` — promotion ladder, ADR and issue/debt
  templates, dedupe and lifecycle.
- `references/lint-and-ratchet.md` — budget schema, Python and TypeScript
  enforcement code, CI/pre-commit wiring, rollout order.
- `scripts/comment_audit.py`, `scripts/count_comments.mjs` — exact inventory,
  budget check/update, LOC measurement.
