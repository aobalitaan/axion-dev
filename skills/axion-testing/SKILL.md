---
name: axion-testing
description: Write and run tests for any codebase — unit, integration, and end-to-end/behaviour layers, test-first RED → GREEN → REFACTOR, deterministic and isolated tests, and clear behaviour-named cases. Use this whenever the user asks to "add tests", "write a unit test", "test this endpoint", "add an integration test", "fix a failing test", "check coverage", "do TDD", or describe how to test a behaviour.
---

# Testing

Tests are the executable definition of behaviour. Pick the smallest layer that
can catch the bug, write the case around one observable behaviour, and prove it
fails before you make it pass.

## Pick the layer

Each layer has a different job. Choose the lowest one that can actually catch
the bug; only climb when the lower layer cannot express the behaviour.

| Layer | Use for | Scope |
|---|---|---|
| Unit | Pure logic, parsing, calculations, helpers, state machines | One function/class/module; no network, no real DB, no filesystem where avoidable |
| Integration | The wiring between components: HTTP routes, the data-access layer, serialization, config loading | A few real pieces together; external services replaced with mocks/fakes/stubs at the boundary |
| End-to-end / behaviour | The user-visible flow across the whole stack | The system as a client drives it; the fewest, slowest, most realistic tests |

The pyramid is a default, not a law: lean on fast unit tests, keep integration
tests focused on boundaries, and keep end-to-end tests few and high-value.

## Writing a test

- **One behaviour per test.** A test that asserts three unrelated things is
  three tests. If the name needs "and", split it.
- **Arrange / Act / Assert.** Set up the inputs, perform the single action under
  test, then assert the observable result. Keep the three phases visually
  distinct.
- **Name the behaviour, not the implementation.** `<subject>_<expected outcome>`
  or a full sentence — e.g. "returns not-found when the record is missing", not
  "calls the try block".
- **Assert concrete values or shapes.** Avoid `assert result is not None` when
  you can assert the actual value/structure. Assert what the caller can observe.
- **Deterministic and isolated.** No dependence on wall-clock time, test order,
  shared mutable state, randomness, or the developer's machine. Seed or freeze
  anything variable. Each test cleans up after itself.
- **No network or real database in unit tests.** Replace external systems with
  mocks/fakes/stubs **at the boundary** — the smallest seam that isolates the
  behaviour. Integration tests may use a disposable/ephemeral store, never a
  shared or production one.
- **Test behaviour, not implementation detail.** A refactor that preserves
  behaviour should not break the tests. If it does, the test was coupled to the
  wrong thing.

Example shape (language-agnostic):

```
test_"rejects an empty name with a validation error":
    arrange: a request with an empty name
    act:     submit it
    assert:  a validation error, and no record was written
```

## Test-first iteration (RED → GREEN → REFACTOR)

For every behaviour change — not just bug fixes:

1. **Write the smallest test** that expresses the change. Unit layer by default;
   integration only for real boundaries; end-to-end only for critical flows.
2. **Prove RED** before touching implementation code. Run the case and watch it
   fail for the expected reason:

   ```bash
   <verify RED command>
   ```

   The RED step must show a genuine assertion failure, not a collection/import
   error or a missing command. If the test passes, it does not cover the change
   — rewrite it. If the command cannot start, fix the command first.
3. **Get GREEN**: write only enough code to pass that test, then re-run the
   exact same command.
4. **Run the full suite** (`<test command>`) and record both the RED and GREEN
   commands and results before marking the task done.
5. **Refactor only while green**, re-running the suite afterwards.
6. If the change crosses a boundary (config, schema, external contract), run the
   layer that actually observes it, not only the unit case.

## Verification checklist

- [ ] `<test command>` passes in full, with failures visible in the output.
- [ ] Every new test was observed failing (RED) for the expected reason before
      the code change, and both RED and GREEN results are recorded.
- [ ] Each test asserts one behaviour and is named after that behaviour.
- [ ] No unit test reaches the network, a real/shared database, or the clock
      without control.
- [ ] Tests are independent: reordering or running one alone still passes.
- [ ] A behaviour-preserving refactor does not require editing the tests.

## Parallel subagents

Fan out when the work splits into two or more independent slices. One narrow
mission per subagent beats handing a small model the whole skill.

### Slice first

| Slice by | One subagent gets |
|---|---|
| Layer | One of: unit, integration, end-to-end/behaviour — each with its own boundary rules. |
| File / module | One test file or one module under test; executors own **disjoint** files. Two behaviours in the same file go to one executor. |
| Change | One behaviour or one bug fix, through RED → GREEN → REFACTOR. |

One mission per subagent. Include literal file paths and the layer rules that
apply (what to mock at the boundary, no network/real DB in unit tests, the exact
verify-RED command). No "add tests for this feature", no "and also check…" — a
second behaviour is a second subagent.

The shared contract — verified-free model selection, the auditors → orchestrator
→ executors flow, the dispatch template, and the orchestrator output format — is
in [`../references/parallel-subagents.md`](../references/parallel-subagents.md).
Read it before dispatching; do not restate it per skill.

## Output format

Report the test command and result, which layer you used and why, and the RED
evidence for each new test. If you could not run a layer (for example, no
end-to-end environment available), say so plainly instead of implying it passed.

## Audit output

A test-coverage or test-quality review is an audit artifact: write it to
`.audits/testing/<YYYY-MM-DD>-<scope>.md` following the shared contract in
[`../references/audit-output.md`](../references/audit-output.md) (frontmatter,
`## Verdict` / `## Findings` / `## Follow-ups` / `## Verification`, and the
findings table).
