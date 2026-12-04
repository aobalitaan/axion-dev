# Audit artifacts

Every audit or review run leaves one durable file under `.audits/`. A finding
that lives only in a chat transcript is lost; a finding in a predictable path is
reviewable, linkable, and diffable.

This folder is the canonical location. Skills link to it through
[`.opencode/skills/references/audit-output.md`](../.opencode/skills/references/audit-output.md);
the contract is the same.

If a global or repo ignore rule hides `.audits/`, add `!.audits/` and
`!.audits/README.md` to the repo `.gitignore`; this README is what keeps the
folder trackable.

## Path convention

```text
.audits/<area>/<YYYY-MM-DD>-<scope>.md
```

- `<area>` — the closest area from the list below, not a new one.
- `<scope>` — lowercase kebab-case package, module or feature name
  (`src/auth` → `auth`, a whole-repo pass → `repo`).
- **One file per run; never overwrite.** If the same date and scope already
  exist, append `-2`, `-3`, … to the filename.
- `tech-debt` entries go to `.audits/tech-debt/<YYYY-MM-DD>-<slug>.md` and are
  linked from the audit file that produced them.

### Areas

Use the closest match; do not invent a new area for a one-off.

| Area | Covers |
|---|---|
| `code-review` | General review that is not one of the specific areas below |
| `refactor` | Restructure / simplify passes (including whole-repo passes) |
| `security` | Trust boundaries, authn/authz, injection, secrets, SSRF |
| `comments` | Comment triage, ratchets, decision capture |
| `bugs` | Correctness defects and repro-driven fixes |
| `performance` | Latency, throughput, allocations, N+1, caching |
| `dependencies` | Vulnerable, stale or unused packages; upgrades |
| `design` | SOLID / patterns / architecture decisions |
| `testing` | Coverage, flakiness, test-layer gaps |
| `data` | ORM mapping, migrations, transactions, data integrity |
| `ui` | Visual design, layout, copy, component quality |
| `delivery` | Build, CI, packaging, release |
| `observability` | Logs, metrics, traces, alerting |
| `accessibility` | Keyboard, focus, contrast, semantics |
| `api-design` | Contracts, versioning, payload shapes, errors |
| `docs` | README, onboarding, ADRs, setup instructions |

## Template

```markdown
---
skill: axion-security-review
date: 2026-12-04
scope: src/auth
baseline: main@abc1234
status: open
verification: "<test command> — <result>"
---

# <Area> audit — <scope>

## Verdict

One paragraph: is the scope fit for purpose, and what is the single most
important thing to do next?

## Findings

| ID | Severity | Location | Why | Fix | Status |
|---|---|---|---|---|---|
| SEC-1 | HIGH | `src/auth/session.py:88` | Token is not rotated on privilege change. | Rotate on re-auth and add a regression test. | open |

- **ID** — stable within the file (`SEC-1`, `REF-3`, `CMT-2`).
- **Severity** — `CRITICAL` | `HIGH` | `MEDIUM` | `LOW`.
- **Location** — always `path:line`; evidence or it does not exist.
- **Status** — `open` | `fixed` | `blocked` | `partial` | `accepted`.

## Follow-ups

- [ ] Item that was not run or was deliberately deferred, with the reason.

## Verification

- `<command>` — <result>
```

Frontmatter fields:

| Field | Meaning |
|---|---|
| `skill` | Skill that produced the run (e.g. `axion-code-refactor`) |
| `date` | Run date, `YYYY-MM-DD` |
| `scope` | What was audited: path or feature |
| `baseline` | Commit/branch or tree state the audit started from |
| `status` | Overall outcome (same values as per-finding status) |
| `verification` | The command run and its result, quoted |

## Rules

- Body headings, in order: `## Verdict`, `## Findings`, `## Follow-ups`,
  `## Verification`. Omit a section only when it would be empty, never reorder.
- Every finding cites `path:line`. No finding without evidence.
- Mark `status: partial` if any follow-up is unrun. Never claim a blocked or
  unrun item as `fixed`.
- Redact secrets, tokens and PII. Quote the shape, never the value.
- Commit the audit file unless repository policy says otherwise.

## Index

This table grows with every run; add a row when you write a file. It is a map,
not a second copy — keep it to one line per audit.

| Audit | Area | Scope | Date | Status |
|---|---|---|---|---|
| _none yet_ | — | — | — | — |
