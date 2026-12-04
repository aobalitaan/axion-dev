---
name: axion-bug-fix
description: Diagnose and fix a bug, crash, failing test, build error, or regression through a deterministic reproduction and an evidence-backed root cause, then land one scoped fix with a regression test. Use this whenever the user says "fix this bug", "why is this broken", "it doesn't work", "debug this", "this test is failing", "it works locally but not in CI", "this is flaky", or reports an error, crash, or unexpected behaviour. Works on any language or stack.
---

# Fixing a bug

A bug fix is an investigation, not a series of edits. Find the cause first; the
fix is then usually small. Random changes move the symptom and add new defects.

## 1. Capture the symptom

Write the facts down before touching code.

- **Expected vs actual**: what should happen, what does happen. Quote the error,
  stack trace, or wrong value verbatim.
- **Environment**: revision, runtime and dependency versions, OS, config, data
  shape. Note what differs from a working environment.
- **Frequency**: always, intermittent (record N failures in M runs), or one
  report. For flaky behaviour, the rate is your baseline.
- **Scope**: which users, inputs, tenants, or records are affected, and since
  when.
- **Smallest case**: reduce the trigger to the fewest steps and the smallest
  input that still fails. Save it as a fixture or script.
- **Acceptance criteria**: the observable result that proves the bug is gone.
  If none were given, derive them from the report and say so.

Redact tokens, credentials, and personal data in anything you quote or save.

## 2. Reproduce deterministically

Do not change code until a run reproduces the reported failure.

- Prefer a failing test at the narrowest seam that reaches the bug, then a CLI
  or script, then a replayed request or captured input.
- Run it more than once. A repro that passes on the second run is not a repro.
- For intermittent bugs, raise the reproduction rate: loop the trigger, add
  concurrency or stress, and narrow the timing window until it fails reliably.
  Record the baseline rate before any fix.
- If it does not reproduce, say so explicitly. Then gather evidence instead of
  guessing: diff the environment, inspect shared and persisted state, check the
  input data, and instrument the suspected boundary. Report the gap.

The reproduction is the deliverable of this phase. If you catch yourself
theorising before it exists, stop and build it first.

## 3. Locate the boundary

- **Recent changes**: diff and log around the reported start. New dependency,
  config, or deploy? Has this symptom been fixed before — did the earlier fix
  treat only the symptom?
- **Nearest working sibling**: find a path that does the same job correctly and
  list the differences in config, types, order, assumptions, and data.
- **Bisect**: across commits (`git bisect` with the repro), across layers, or
  across configuration. Compare two versions on the same input and diff the
  output.
- **Instrument once per boundary**: log what enters and leaves each layer on a
  single run. Find the first boundary where the value is already wrong, then
  follow the data backward to its origin. Fix at the source.
- **Keep asking why** until the answer is a missing check, a missing invariant,
  or an unclear contract — not a person.

State the difference between the working and broken paths as a list.

## 4. Form falsifiable hypotheses

- Rank 3–5 candidate causes. Each must predict an observation: "if X is the
  cause, then Y will show in Z".
- Test the most likely one with the smallest probe, changing one variable at a
  time. Write the expected signal and the next step for pass, fail, and unclear
  before running it.
- A probe whose outcomes all lead to the same next step is not a probe. Two
  probes that rule nothing out mean your map is wrong — redraw it.
- The accepted cause must explain **every** symptom, including the ones that
  seem unrelated. A cause that explains only part of the report is incomplete.
- Tag instrumentation with a unique marker so cleanup is one search.

## 5. Fix, with a regression test first

1. **Write the failing test** at the seam identified above. Run it and confirm it
   fails for the expected reason (RED). If no correct seam exists, that is itself
   a finding — say so rather than testing internals.
2. **Make one change** scoped to the cause. No drive-by refactors, no features,
   no formatting cleanup.
3. **Get GREEN**: re-run the same test.
4. **Run the full suite** (`<test command>`) plus lint, typecheck, and build
   where available. Record the exact commands and results.
5. **Verify the real surface**, not only the test: read back persisted data
   through the normal path, exercise the UI flow, or repeat the concurrent action
   and confirm the invariant holds.
6. **Check the blast radius**: other callers that relied on the old behaviour,
   data already written wrong while the bug was live (repair is a separate,
   approved step), and any contract change (response shape, error code,
   persisted format).
7. **Remove all instrumentation** and confirm nothing debug-related remains.

For intermittent bugs, a single green run proves nothing. Run a clean series
long enough to make a recurrence unlikely at the recorded rate.

## Stop rule

If three fixes have failed, stop. Repeated failed fixes usually mean the design
or architecture is wrong, not that a fourth guess will work. Report what was
ruled out, what remains, and the structural question — do not keep editing.

Likewise, if the fix requires a large refactor or a new abstraction, surface it
as a design decision before implementing it.

## Output format

```text
Symptom:          expected vs actual, in one or two lines
Reproduction:     the failing command/steps and the observed result
Root cause:       one sentence, tied to path:line
Fix:              what changed and where
Regression test:  the test that fails without the fix and passes with it
Verification:     commands run and their results
Prevention:       the check or test that stops this class of bug
Status:           fixed | fixed with concerns | blocked
```

- "Fixed with concerns" names the missing evidence and the smallest step to close
  it; "blocked" names the external condition and what was ruled out. Never report
  a supplied log or someone else's run as your own.
- One report per bug. A second failure found along the way gets its own note.

## Anti-patterns

| Anti-pattern | Do instead |
|---|---|
| Shotgun edits, change several things then test | One hypothesis, one change, one run |
| Fixing the symptom (null check at the crash site) | Trace to where the bad value originated |
| Disabling or weakening a failing test | Fix the cause, or explain why the test is wrong |
| Adding sleeps or retries to hide a race | Find the missing ordering or synchronization |
| "Works on my machine" | Reproduce in the failing environment or state the gap |
| Bundling a refactor or feature into the fix | Keep the diff scoped; file the rest as follow-ups |

## Prevention

After the fix, answer two questions: why was this not caught earlier, and what
single check prevents the *class* of bug — a test, validation, invariant, or
alert. Do not propose a sweeping process change for a one-off defect.

## Audit output

Write a short post-mortem to `.audits/bugs/<YYYY-MM-DD>-<slug>.md` following the
shared contract in [`../references/audit-output.md`](../references/audit-output.md):
frontmatter, `## Verdict`, `## Findings`, `## Follow-ups`, `## Verification`.
Capture symptom, reproduction, root cause, fix, regression test, evidence, and
prevention. Never overwrite an existing file; redact secrets and PII.
