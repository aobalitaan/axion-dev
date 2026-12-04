# Security review checklist

Work top to bottom. Mark each item pass / fail / not-applicable and note the
file:line you checked. A review that skips items should say which and why.

## Request boundary

- [ ] All request bodies, query params, and path segments are parsed into typed
      models, not raw maps/`dict`.
- [ ] Field bounds exist where length/count matters (min/max length, numeric
      range, enum/allowlist).
- [ ] Unexpected fields are rejected where the contract allows it.
- [ ] File uploads (if any) have type and size limits; stored paths are not
      taken directly from user input and traversal (`../`) is blocked.
- [ ] No user-supplied string is interpolated into a query, file path, shell
      command, template, or URL host.

## Data boundary

- [ ] Queries use parameterized/bound constructs; no string-built SQL.
- [ ] Internal objects/entities are not serialized directly into responses —
      DTOs/response models are used.
- [ ] Transactions are scoped to the request, committed once, and rolled back on
      error.
- [ ] Errors from the data layer are not returned verbatim to the client.
- [ ] Access to a specific record checks ownership/role, not just an
      unguessable ID.

## Outbound / external boundary

- [ ] Outbound base URLs and hosts come from configuration; no client- or
      model-supplied URL is fetched.
- [ ] Outbound calls have a timeout and a bounded response size.
- [ ] Private/link-local ranges are blocked when the target is user-influenced
      (SSRF).
- [ ] Redirects are not followed blindly into a different host.
- [ ] External responses are treated as untrusted data and validated.
- [ ] Third-party failures return a structured, non-sensitive error and keep the
      request path alive.

## Response / client boundary

- [ ] Exception text is not returned to the client in production.
- [ ] Response models don't expose internal fields (secrets, hashes, config,
      internal IDs, DB internals).
- [ ] Per-user records are scoped to the caller (no cross-tenant read).
- [ ] CORS origins are an explicit allowlist; no wildcard with credentials.
- [ ] Cookie/session auth has a CSRF defense on state-changing requests.
- [ ] Debug/docs endpoints are acceptable for the deployment or disabled in
      production.

## Operations boundary

- [ ] No secrets in source, config committed to VCS, responses, or logs.
- [ ] `.env`-style files are ignored by VCS; example files contain names only.
- [ ] Expensive endpoints have a rate limit or other cost control in any shared
      deployment.
- [ ] Loops, pagination, and request size are bounded; outbound timeouts exist.
- [ ] Dependencies are pinned; known-vulnerable versions are called out.
- [ ] Logs redact secrets/tokens and avoid recording sensitive personal data
      unless explicitly intended.

## Deployment scope

State which of these apply, because severity depends on exposure:

- Local dev only (localhost).
- Internal network, authenticated by perimeter.
- Public internet, unauthenticated or authenticated.

A finding that is low severity locally can be critical once the API is public.
Always tie severity to the stated scope.
