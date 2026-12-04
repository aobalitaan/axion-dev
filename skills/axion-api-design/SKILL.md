---
name: axion-api-design
description: Design or review the shape of an HTTP, GraphQL or RPC API before implementation — resources, request/response contracts, pagination, idempotency, error envelopes, versioning and deprecation. Use when the user asks to "design an API", "review this endpoint", "check this OpenAPI spec", "how should we paginate / version / handle retries", "define the error contract", or hands over an endpoint table, schema, or API diff.
---

# API Design

An API is a long-lived promise to its callers. Settle the URL, method, payload, error and evolution decisions before implementation, because whatever you leave unstated will be discovered and relied on by the first client. When reviewing, match the conventions already in use — a uniform API is worth more than a theoretically better one. Only a brand-new API starts from the defaults here.

## 1. Clarify before shaping

State assumptions in the output when the user does not answer:

- **Consumers** — first-party web, mobile builds already shipped, partners, public SDKs, internal services. Who can you never force to upgrade?
- **Use cases** — the three to five jobs the API exists to do, ranked.
- **Auth model** — user session, API key, OAuth scopes, service-to-service; tenant and role model.
- **Data sensitivity** — PII, payment data, regulated fields; what may never appear in a response or a URL.
- **Volume and growth** — requests/sec, collection size now and in a year, payload size, fan-out per request.
- **Compatibility constraints** — can old clients break? Is a version required?

Also read the incumbent conventions (casing, id format, paging style, error shape) and the domain glossary the code and tests already use — URLs outlive the code that serves them, so name them for the domain.

## 2. Model resources and operations

- Resources are nouns with identity and lifecycle: `/orders/{order_id}`. State transitions may be verbs on the resource: `POST /orders/{order_id}/cancel`. Never RPC-style paths like `/getOrder` beside REST ones.
- Nest at most one level. Deeper ownership becomes a filter: `/comments?post_id=...`, not `/posts/{id}/comments/{id}/replies`.
- Methods by semantics: `GET` read (200); `POST` create/action (201 + `Location`, or 202 async); `PUT` full replace (200/204); `PATCH` partial — declare merge vs replace; `DELETE` remove (204, or 202 if delayed).
- Status codes: `400` malformed, `401` unauthenticated, `403` authenticated but not allowed, `404` missing, `409` state conflict, `412` precondition failed, `422` semantically invalid, `429` throttled, `5xx` server. Use `404` instead of `403` where revealing another tenant's id matters.
- **Bulk/batch**: cap the array size, define all-or-nothing vs partial success, and return per-item status and error codes. Never let one bad row abort silently.
- **Async jobs**: `202` + `Location: /jobs/{job_id}`; states `queued`, `running`, `succeeded`, `failed`, `cancelled`; expose progress, result, and error.
- **Webhooks** are public surface: signed payload with timestamp, stable event id, versioned event types, retry with backoff, replay endpoint, documented ordering.

## 3. Write the contract down

- Separate request/response DTOs from database rows and domain objects. An allowlist of fields, never "serialize the model". One casing style per payload.
- Validation at the boundary: required, optional, and nullable are three distinct states — define what absent vs `null` vs `""` means per field.
- Closed enums: document whether unknown values are rejected, ignored, or mapped. Reject unknown fields or ignore them — decide once, per API.
- **IDs**: opaque strings, optionally prefixed (`ord_...`); never sequential integers in public URLs or internal row ids in any response.
- **Timestamps**: ISO 8601 UTC with `Z`. **Money**: integer minor units plus an ISO 4217 code, never floats. **Units in names**: `timeout_ms`, `size_bytes` — do not make the reader guess.
- Machine-readable schema (OpenAPI / SDL / IDL) is the source of truth: it generates or validates the implementation, not prose that drifts.

## 4. Lists must survive growth

- Paginate every collection from day one; retrofitting it is a breaking change.
- **Cursor** for large or volatile sets: opaque cursor over `(sort_key, id)`, response carries `items`, `next_cursor`, `has_more`. Offset only for small, stable sets.
- Filters and sorts are allowlisted named parameters over indexed fields — never a pass-through to the query layer. Cap page size; document default and maximum.
- Sparse fields (`fields=id,name,status`) when payloads are large; reject unknown names. Do not compute an expensive total by default — offer approximate counts or an explicit `include_total`.

## 5. Retries, concurrency, limits

- Accept an `Idempotency-Key` on unsafe mutations. Same key + same body replays the stored response; same key + different body returns `409`. State the TTL.
- Optimistic concurrency: `ETag` + `If-Match` → `412` with the current version on mismatch; otherwise a monotonic `version` field.
- Rate limit per key/tenant, not per route only. Return `429` with `Retry-After` and quota headers; document the limit and what counts against it.

## 6. One error envelope

```json
{"error": {"code": "validation_failed", "message": "Request validation failed",
  "field_errors": [{"field": "email", "code": "invalid_format"}],
  "request_id": "req_..."}}
```

- `code` is stable and machine-readable; clients switch on it. Never reword it. Map every code to exactly one status.
- `message` is human-safe and actionable; no stack traces, SQL, file paths, or internal hostnames. Log detail server-side with the correlation id.
- `field_errors` only for validation; `request_id` (or a trace header) for support. Never return `200` with a failure body, and never a per-endpoint error shape.

## 7. Version and deprecate explicitly

- Additive first: new optional fields, new endpoints, new enum values only where consumers tolerate unknowns — document that tolerance.
- Breaking (remove, rename, retype, tighten validation, make required) goes to a new version: path (`/v2`), media type, or header — pick one and state it.
- Deprecate with notice: changelog + docs + `Deprecation` and `Sunset` headers, a migration guide, and a window sized to the slowest consumer (public APIs commonly six to twelve months). Never change meaning in place.

## 8. Security is part of the shape

- Authorize at the data source — every read and write filtered by tenant/owner, not just guarded by the route. Object-level checks on every supplied id.
- Validate input at the boundary with the schema; reject oversized bodies, bad content types, and unknown fields per the documented policy.
- Filter output: no internal flags, password hashes, other tenants' rows, or fields the caller's scope does not cover.
- No secrets in URLs or query strings; least-privilege scopes. Outbound calls (webhooks, callbacks, URL fetch) allowlist destinations and block private/link-local ranges to prevent SSRF. Audit-log mutations.

## 9. Test the contract

Cover success, each validation rule, `401`, `403`, `404`, `409`, `412`, `429`, and a `500` that still returns the envelope. Snapshot the schema/OpenAPI document in CI so an accidental breaking change fails the build. Run `<test command>` and `<lint command>` over generated artifacts.

## Output

```text
API design — <scope> — <date>
Consumers and assumptions: <bullets; flag anything unconfirmed>

| Method | Path | Purpose | Auth | Success | Errors |
|---|---|---|---|---|---|

Example request / response per endpoint (one success, one error)
Error catalog: | code | status | when | client action |
Compatibility and migration: additive now / new version / deprecation window
Open questions: <each with a recommended default>
```

## Checklist

- [ ] Consumers, volume, sensitivity and compatibility stated or assumed openly.
- [ ] Nouns for resources; verbs only as modeled transitions; nesting ≤ 1.
- [ ] Every collection paginated, filtered and sorted by allowlist.
- [ ] Every unsafe mutation answers the retry question (idempotency key, or documented as naturally idempotent).
- [ ] One error envelope and one code-to-status mapping across all endpoints.
- [ ] Versioning and sunset policy written before v1 ships.
- [ ] Authorization at the data source; output filtered; outbound allowlisted.
- [ ] Contract tests and a schema snapshot exist.

## Anti-patterns

| Anti-pattern | Instead |
|---|---|
| Verbs in paths (`/getUser`, `/createOrder`) | Resource nouns; action sub-resources for transitions |
| Returning database rows straight through | Explicit response DTO with an allowlist |
| `200 OK` with `{"success": false}` | Correct 4xx/5xx plus the error envelope |
| Unbounded lists and deep offset pages | Cursor pagination with a page-size cap |
| Breaking change released as a routine fix | New version; old shape untouched for live clients |
| Auth checked only in the route/middleware | Object-level check at the data source |
| Authorization enforced in the client | Server-side, tenant-scoped check on every request |
| Retrying a POST with no idempotency key | `Idempotency-Key`, or document natural idempotency |
| Per-endpoint error shapes | One envelope, one shared client parser |
| Shaping the API around one UI screen | Model the domain; let clients compose |

## Audit output

When the task is an audit or review, write `.audits/api-design/<YYYY-MM-DD>-<scope>.md` following the shared contract in [`../references/audit-output.md`](../references/audit-output.md): verdict, findings with `path:line`, follow-ups, verification, and a status.
