# Parallel subagents — shared contract

Every project skill that fans work out to subagents uses this contract. Each
skill keeps only its own **slice dimensions** (what one subagent gets) and its
output shape; the model rule, the flow, the dispatch template and the
orchestrator output below are shared and are **not** restated per skill.

## When to fan out

Fan out when the work splits into two or more independent slices. One narrow
mission (one principle, one file, one concern) beats one agent handed the whole
skill. If the work does not split, do not spawn subagents.

## Model

Use the cheapest capable model for the job. These rules hold across environments:

- Prefer free/contributor models when available; fall back to a paid model if
  the free tier is gone, rate-limited, or unsuitable for the slice.
- Never send secrets, credentials, or proprietary content through free or
  contributor models — they may train on your data. Use a paid tier in doubt.
- A user-named model wins. If a default is unavailable, ask; never silently
  substitute a more expensive model.
- Always use the exact model ID: a shortened alias may resolve to a different,
  costlier model.
- Concrete model IDs are environment-specific examples only. Adopters substitute
  their own equivalent tiers — typically a cheap tier for bounded execution and
  a judgment/deep-audit tier for audits and planning.
- Small models do best with literal paths, a bounded checklist and a fixed output
  shape. Verify findings before acting — especially security, ordering and data
  claims.

## Flow: auditors → orchestrator → executors

1. **Auditors** (read-only, parallel): one per slice. Report findings only; never
   edit. If a finding needs a contract change, return `CONTRACT_CHANGE` instead
   of proposing a silent rewrite.
2. **Orchestrator (you)**: merge reports, rank by real cost, drop duplicates and
   nits, then decide how many executors are needed. Principle: **targeted
   parallel robust implementations** — one executor per disjoint file/feature,
   not one giant executor. Merge any two tasks touching the same file or the
   same contract.
3. **Executors** (parallel): one aggregated task each, same bounded file list,
   the skill's verification step, same output shape. Executors must not spawn
   subagents, add dependencies, or change a contract unless the task is that.
4. **Integrate**: you resolve conflicts and run the full verification once.
   Reject any executor diff that changed a contract without saying so. Revert a
   slice that regresses the suite rather than patching around it.

## Dispatch template

```
agent: <read-only auditor> | <executor>
model: <cheapest capable model for this slice; free/contributor when available>
background: true
prompt: |
  ROLE: <one line>
  SCOPE: <exactly one slice from this skill's slice table>
  READ ONLY: <literal file paths>
  CHECK: <the 2-5 rules from the skill body that apply to this slice>
  OUTPUT: <this skill's output shape>
  STOP: no edits in auditor mode, no scope expansion, no subagents;
        if scope is unclear, return NEEDS_SCOPE instead of guessing.
```

## Orchestrator output

```
## Slices dispatched
## Ranked findings (by real cost)
## Executors (count and disjoint scope, or "none — findings only")
## Verification (command + result)
```

Skills with a different output shape (e.g. `axion-code-refactor`'s `Intent / Steps /
Contracts checked / Verification`) use theirs in place of the two sections above;
the rest of the contract is unchanged.
