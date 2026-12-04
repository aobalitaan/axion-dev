---
name: axion-security-review
description: Review and harden backend and web-app security — input validation, injection, authentication/authorization, secrets and config, CORS/CSRF, error leakage, SSRF/outbound requests, file upload, dependency risk, and logging/PII. Use this for security reviews, vulnerability audits, threat modelling, or whenever the user asks "is this safe", "can this be exploited", "check for secrets", "harden the API", "audit auth/CORS", or mentions OWASP. Applies to any backend, API, or web application regardless of language or framework.
---

# Backend & Web App Security

Security is mostly about boundaries: what the client controls, what the server
trusts, and what leaves the system. Check each boundary rather than scanning for
scary keywords.

For depth on the per-boundary checklist, read `references/checklist.md`.

## The trust boundaries

```
client / browser  --(untrusted request)-->  edge (TLS, proxy, gateway)
edge / app        --(untrusted input)-->    app (routing, validation, authn/authz)
app               --(trusted session)-->    data layer (DB, cache, files)
app               --(outbound call)-->      external service / third party
app               --(response)-->           client
```

Anything crossing a boundary needs validation on the receiving side. Anything
produced on the far side of a boundary is untrusted — including responses from
external services, queued messages, uploaded files, and data read back from the
database.

## What to check, in order

1. **Input at the edge.** Every request body, query parameter, path segment, and
   header that reaches logic should be parsed into a typed model with concrete
   types and bounds. Reject unknown fields where the contract allows. Never
   accept a raw map/`dict` and pass it into a query, URL, shell, or file path.
2. **Injection — the core rule.** Flag any untrusted value that is interpolated
   into a **query**, a **URL**, a **file path**, a **shell command**, or a
   **template**. Use parameterized queries / prepared statements, allowlist
   path and host construction, and never build queries or commands by string
   concatenation. Check the data-access layer for f-string / `%` / `+` SQL.
3. **Authentication and authorization.** Every non-public endpoint needs a
   verified identity. Every access to a specific record needs an ownership or
   role check (IDOR): an unguessable ID is not authorization. Check that tokens
   are verified (signature, expiry, audience) and that a client cannot escalate
   its own role or tenant.
4. **Untrusted input reaching a query/URL/path.** This is the generalization of
   "model/tool arguments": any caller-supplied or model-provided value must be
   validated before it becomes a query, an outbound URL, a redirect, a file
   path, or a shell argument. Do not rely on documentation or field descriptors
   alone.
5. **SSRF and outbound requests.** Outbound base URLs and hosts must come from
   configuration, never from client or model input. Use timeouts and a bounded
   response size, and block requests to private/link-local ranges when the
   target is user-influenced. Never let a caller supply a full URL that the
   server will fetch.
6. **File upload and file access.** Enforce type and size limits, store outside
   the web root (or under a non-executable path), generate the stored name
   rather than trusting the client's, and prevent path traversal (`../`) when a
   user value influences a path.
7. **Secrets and config.** Settings come from environment/config, not source.
   None should be hardcoded, committed, or logged. Check that `.env`-style files
   are ignored by VCS, that the config module is the single place settings are
   read, and that no key appears in a response, log, error, or stack trace.
8. **CORS and CSRF.** CORS origins should be an explicit allowlist; wildcard
   origins with credentials are never valid. For cookie/session auth, require a
   CSRF defense (token or same-site cookies) on state-changing requests.
9. **Data exposure.** Response models should not leak internal fields (hashes,
   secrets, internal IDs, config, stack traces). Per-user records must be scoped
   to the caller so one user cannot read another's data by changing an ID.
10. **Error leakage.** Do not return raw exception text to clients in
    production. Return a generic message plus a correlation ID, and log the
    detail server-side. Stack traces, SQL, hosts, and file paths are useful to
    attackers.
11. **Denial of service and cost.** Cap request/body size, bound loops and
    pagination, keep outbound timeouts, and rate-limit expensive endpoints. An
    endpoint that triggers heavy work or paid calls needs a cost control.
12. **Dependencies.** Pinned dependencies are easier to reason about; flag
    known-vulnerable versions rather than silently upgrading. Watch for
    transitive risk and for packages pulled from untrusted sources.
13. **Logging and PII.** Logs should not record full secrets, tokens, or
    sensitive personal data unless explicitly intended and protected. Redact
    where needed and keep retention deliberate.

## Parallel subagents

Fan out when the work splits into two or more independent slices. One narrow
mission per subagent beats handing a small model the whole skill.

### Slice first

| Slice by | One subagent gets |
|---|---|
| Boundary | One of: request, data, outbound/external, response/client, operations — the same sections as `references/checklist.md`. Read only that section of the checklist. |
| Checkpoint | One numbered item from "What to check, in order" (e.g. SSRF, error leakage, CORS, authz/IDOR). Never a whole checklist in one prompt. |
| File / feature | One module or one feature (e.g. `src/<feature>/handlers`) × one boundary. |

One mission per subagent. Include literal file paths, the 2-5 checklist bullets
for that boundary, and a fixed output shape. No "audit everything", no "and also
check…" — a second boundary is a second subagent. State the deployment scope
(local / internal / public) in every prompt; severity depends on it.

The shared contract — verified-free model selection, the auditors → orchestrator
→ executors flow, the dispatch template, and the orchestrator output format — is
in [`../references/parallel-subagents.md`](../references/parallel-subagents.md).
Read it before dispatching; do not restate it per skill.

## Reporting format

For each finding:

```
[SEVERITY] Short title — file:line
Boundary: <which of the five above>
Risk: <concrete attacker action and impact>
Fix: <smallest change that closes it>
```

Severity reflects impact in this deployment, not theoretical worst case: a
local-only admin tool is different from an internet-facing API. Say so when
scope reduces a finding.

## Rules of engagement

- Explain why a fix matters; don't just assert that something is insecure.
- Don't produce exploit payloads or attack scripts. A short example of a
  malicious *input shape* is fine when it makes the risk concrete.
- Don't dump secrets or environment values into the report.
- If you change code, add or update a test that would have caught the issue.
  Never weaken a check without an explicit, stated reason.
- When no issues are found, say which boundaries you checked — an empty report
  without coverage is not useful.

## Audit output

A security review is an audit artifact: write it to
`.audits/security/<YYYY-MM-DD>-<scope>.md` following the shared contract in
[`../references/audit-output.md`](../references/audit-output.md) (frontmatter,
`## Verdict` / `## Findings` / `## Follow-ups` / `## Verification`, and the
findings table). Redact tokens, secrets and PII.
