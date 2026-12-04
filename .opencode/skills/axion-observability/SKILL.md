---
name: axion-observability
description: Make a system diagnosable in production through structured logs, error handling, metrics, traces, health checks, and actionable alerts — with stable field names, correlation IDs, correct status mapping, bounded retries, timeouts, graceful shutdown, and tests that prove failure behaviour. Use this whenever the user asks to "add logging", "improve error handling", "set up observability", "add metrics", "add tracing", "health check", "readiness probe", "why is production failing", "make this debuggable", "add alerting", "structured logs", "correlation ID", or mentions logs/metrics/traces, incidents, runbooks, or SLOs.
---

# Observability

Production asks two questions: **is it working?** and **why not?** Every signal
you add should shorten the path from a symptom to a cause. If it does not help
answer one of those questions, do not add it.

## Choose the signals

| Signal | Answers | Typical use |
|---|---|---|
| Structured logs | What happened, with what context? | Debugging one request, auditing a decision |
| Errors | What failed and how is it surfaced? | Correct status, retryability, user impact |
| Metrics | Is the system healthy in aggregate? | Dashboards, alerts, trends, capacity |
| Traces | Where did the time go across services? | Latency, dependency calls, fan-out |
| Health/readiness | Can this instance take traffic? | Orchestrator probes, load balancers, drain |
| Audit events | Who changed what, when? | Security and compliance trails |

Pick the smallest set that covers both questions. Do not instrument everything
"just in case" — noise hides the signal.

## Structured logging

- Emit **key/value structured records**, JSON by default in production. One event
  per line; no multi-line pretty output outside local development.
- Keep field names stable and shared across services: `timestamp`, `level`,
  `service`, `version`, `env`, `message`, `request_id`/`correlation_id`,
  `trace_id`, `span_id`, `user_id` (hashed/pseudonymous where possible),
  `route`, `status`, `duration_ms`, `error.type`, `error.message`.
- Use levels deliberately: `debug` (local detail), `info` (normal lifecycle),
  `warn` (recoverable oddity), `error` (failed operation needing attention),
  `fatal` (process cannot continue).
- Attach a **request/correlation ID** at the edge and propagate it through every
  log line, error, and outbound call. Without it, cross-service debugging is
  guesswork.
- Log the outcome and the identifiers needed to reproduce it — not the payload.
- **Never log** secrets, tokens, passwords, API keys, session cookies, full PII,
  raw request/response bodies, or credentials in URLs. Redact at the logger, not
  at the call site.

## Errors and failure semantics

Distinguish expected failures (validation, not-found, conflict, auth) from
unexpected ones (bugs, dependency outage, invariant violation).

- Map errors to one consistent response envelope and the right status code:
  client error for bad input/permission, server error for genuine faults,
  dependency failures surfaced explicitly rather than as success.
- Never return `200`/success when the operation failed. Never swallow an
  exception to keep a happy path.
- Preserve the **cause chain**: wrap with context, keep the original error, and
  log the stack once — at the boundary that handles it, not at every layer.
- Retry only **transient** failures, with exponential backoff, jitter, a hard cap
  on attempts, and a total timeout. Never retry validation or auth failures.
- Set explicit timeouts on every network call and dependency client. No infinite
  waits. A timeout is an error you must handle.
- Make retried writes **idempotent** (idempotency key or natural key). A retry
  must not double-charge or double-create.
- Use a circuit breaker or load-shedding for a persistently failing dependency so
  one outage does not cascade.

## Metrics

- Cover the four golden signals: request **rate**, **errors**, **duration**
  (p50/p95/p99, not just averages), and **saturation** (CPU, memory, pool,
  connections).
- Add queue depth, dependency health, cache hit rate, and retry/failure counts
  where they exist.
- Track a few business KPIs (signups, orders, jobs completed) when they reveal
  user impact that infrastructure metrics miss.
- Keep label cardinality low. Never use user IDs, request IDs, emails, raw URLs,
  or unbounded values as labels — that blows up storage and cost. Aggregate or
  bucket instead.

## Tracing

- Create a span at each boundary: inbound request, outbound dependency call, job
  consumption, significant internal step.
- Propagate trace context across service and async boundaries; log the trace/span
  ids so logs and traces join.
- Choose a sampling policy (head-based percentage, tail-based for errors/slow
  requests) and document it. Sample enough to see failures without full cost.
- Follow the platform's attribute conventions; do not invent ad-hoc key names.

## Health and lifecycle

- Separate **liveness** (process is alive; do not restart it for a dependency
  blip) from **readiness** (can serve traffic now — checks critical dependencies).
- Keep health endpoints cheap, unauthenticated only if policy allows, and never
  leak internals or secrets.
- On shutdown: stop accepting new work, drain in-flight requests and jobs within
  a deadline, flush logs/traces, then exit. Do not drop in-flight work silently.

## Alerting

- Alert on **symptoms users feel** (error rate, latency, queue backlog, failed
  jobs), not on every internal counter.
- Every alert must be **actionable**: a clear owner, a threshold **and** a
  duration, and a linked runbook with first steps.
- Group and deduplicate related alerts to avoid storms. Page for urgent,
  user-impacting issues; ticket the rest.
- Review alerts after incidents: delete noisy ones, add the missing signal that
  would have caught it sooner.

## Verification checklist

- [ ] Error mapping is asserted in tests (expected vs unexpected, status codes).
- [ ] Logs are structured and contain correlation IDs; no secrets or PII.
- [ ] One failure is logged once, with its cause chain.
- [ ] Retries are bounded, backed off, idempotent, and time-limited.
- [ ] Metrics expose rate, errors, latency percentiles, and saturation.
- [ ] Traces span the real boundaries and propagate context.
- [ ] Liveness and readiness differ; shutdown drains cleanly.
- [ ] Dashboards and alerts exist for the new signals, with a runbook.
- [ ] Simulate a dependency failure and confirm the system degrades visibly, not
      silently.

## Anti-patterns

| Anti-pattern | Why it hurts | Do instead |
|---|---|---|
| Unstructured console output in production | Cannot filter or query | Structured records |
| Logging the same error at every layer | Duplicate noise, lost cause | Log once at the boundary |
| Retry loop without a cap | Amplifies outages | Backoff + jitter + cap |
| Returning success on failure | Corrupts callers and data | Correct status + envelope |
| High-cardinality labels (user IDs) | Cost blow-up, slow queries | Aggregate or bucket |
| Alerts nobody can act on | Fatigue, ignored pages | Symptom + runbook + owner |
| Debug logging left at `info` | Noise, possible data leak | Right level, sampled |

## Audit output

Write observability reviews to `.audits/observability/<YYYY-MM-DD>-<scope>.md`
and follow the shared contract in
[`../references/audit-output.md`](../references/audit-output.md). Use scope
`repo` for a full pass. Cite `path:line` for every finding, assign
`CRITICAL` | `HIGH` | `MEDIUM` | `LOW`, redact secrets/PII, and mark the run
`partial` when any check was not run.

## Output format

Report which signals you added or changed, the exact log/error/metric shapes, the
verification commands and results, and any signal you could not verify (for
example, no dashboard access). State the residual blind spots plainly.
