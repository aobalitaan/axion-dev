# Audit output contract

Every skill that produces an audit or review report writes it to the same place
in the same shape. The human-readable convention and the index live in
[`.audits/README.md`](../../../.audits/README.md).

## Where

```text
.audits/<area>/<YYYY-MM-DD>-<scope>.md
```

- `<area>` — closest of: `code-review`, `refactor`, `security`, `comments`,
  `bugs`, `performance`, `dependencies`, `design`, `testing`, `data`, `ui`,
  `delivery`, `observability`, `accessibility`, `api-design`, `docs`.
- `<scope>` — lowercase kebab-case package/module/feature, or `repo`.
- One file per run. Never overwrite; append `-2`, `-3`, … on collision.
- `tech-debt` entries: `.audits/tech-debt/<YYYY-MM-DD>-<slug>.md`, linked from
  the audit that produced them.

## Frontmatter

```yaml
---
skill: axion-security-review
date: 2026-12-04
scope: src/auth
baseline: main@abc1234
status: open
verification: "<test command> — <result>"
---
```

`status`: `open` | `fixed` | `blocked` | `partial` | `accepted`.

## Body

Headings in order: `## Verdict`, `## Findings`, `## Follow-ups`,
`## Verification`.

Findings table:

| ID | Severity | Location | Why | Fix | Status |
|---|---|---|---|---|---|
| SEC-1 | HIGH | `src/auth/session.py:88` | Why it matters | Smallest fix | open |

- Severity: `CRITICAL` | `HIGH` | `MEDIUM` | `LOW`.
- Every finding cites `path:line`; no evidence, no finding.
- `status: partial` whenever a follow-up is unrun; never call a blocked item
  `fixed`.
- Redact secrets and PII — quote the shape, never the value.
- Commit the audit file unless repository policy says otherwise.

## Why

Predictable paths keep audits reviewable and linkable across runs. The next pass
reads prior audits as *claims*, re-verifies them against the code, and says which
are stale — it never trusts them blindly.
