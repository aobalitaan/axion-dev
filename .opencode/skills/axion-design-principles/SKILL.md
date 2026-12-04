---
name: axion-design-principles
description: Apply SOLID, YAGNI, KISS, DRY and Gang-of-Four design patterns to code you are writing, reviewing, or restructuring. Use this whenever the user asks about SOLID, SRP, LSP, OCP, ISP, DIP, YAGNI, KISS, DRY, "design patterns", "which pattern fits", "Facade", "is this over-engineered", "does this class do too much", "should this be an interface", "god class", "anemic model", "low cohesion", "encapsulation leak", or wants a design review / second opinion on architecture — even if they don't name a principle. Also use when deciding whether a plain function or a new abstraction/pattern is warranted. This skill decides and audits design; for carrying out behaviour-preserving edits hand off to `axion-code-refactor`. For Java/type-heavy audits the global oop-audit skill is complementary.
---

# Design Principles & Patterns

Good design makes the next change cheap. It does not make the code look clever. Every pattern or abstraction here has to pay for itself with a real variability or complexity problem the code actually has today — otherwise it is just future debt taken out on speculation.

## Start with the gate, not the pattern

Before proposing a class, interface, or pattern, answer three questions in order:

1. **KISS** — what is the simplest thing that works for the current requirement? Can a plain function, a dict, or an `if` do it?
2. **YAGNI** — is this for a need that exists now, or a future you are guessing at? If guessed, do not build it; leave the seam obvious instead.
3. **Does the simplest version create a real cost?** Name the *specific change* that gets harder without the abstraction. If you cannot name one, skip the abstraction.

Patterns are the answer to step 3, not a starting point. A Strategy with one implementation and no planned second is usually overengineering — unless the narrow interface genuinely simplifies callers or buys testability *today*.

## Principles at a glance

| Principle | One line | Question to ask |
|---|---|---|
| **SRP** (Single Responsibility) | A module has one reason to change | "If the HTTP format changes, does this same file also need editing for a business rule?" |
| **OCP** (Open/Closed) | Extend behaviour without editing the source | "Can I add a variant by adding code rather than editing this switch?" |
| **LSP** (Liskov Substitution) | A subtype must be usable wherever its parent is | "Does this override tighten a precondition, weaken a postcondition, or throw a new error callers don't handle?" |
| **ISP** (Interface Segregation) | Callers depend only on methods they use | "Is this interface one fat contract or several focused roles?" |
| **DIP** (Dependency Inversion) | High-level code depends on abstractions, not concrete details | "Can I swap the DB/HTTP client without touching the service?" |
| **YAGNI** | Don't build for hypothetical futures | "Is anyone asking for this today?" |
| **KISS** | Prefer the simplest working design | "Would a new reader understand this in one pass?" |
| **DRY** | Each piece of knowledge has one home | "If I change this rule, how many places must I edit?" |
| **Cohesion / coupling** | Keep related things together; keep modules independent | "Does this class group things that change together, or just things that are near each other?" |

YAGNI and KISS routinely beat the others: a single-implementation interface can be a *sensible seam* rather than "unnecessary abstraction" — judge by whether it makes callers simpler *now*, not by counting implementations.

## Patterns at a glance

| Smell you actually have | Pattern that earns its keep | Do NOT use it when |
|---|---|---|
| A class exposes a messy subsystem and callers know all its internals | **Facade** — one narrow entry point over a coherent subsystem | It is just `class FooService` that delegates to one function (facade in name only) |
| `if/elif` ladder selecting behaviour at runtime, likely to grow | **Strategy** — swap the algorithm behind one interface | There is one branch and no second variant on the horizon |
| Several related objects must be created with consistent configuration | **Factory / Abstract Factory** — centralise construction | Object creation is a single `Model(...)` call |
| Construction needs many optional steps or validation | **Builder** — fluent, validated assembly | There are two or three fields |
| Duplicated object structure that varies in steps | **Template Method** — fixed skeleton, overridden hooks | The "hooks" are just one call |
| One object notifies many dependents of changes | **Observer** — publish/subscribe | A direct call to one known collaborator is enough |
| Callers must handle a request but don't know which handler | **Chain of Responsibility** — pass along a chain | The handler is obvious at the call site |
| Adding behaviour through inheritance causes a class explosion | **Decorator** — wrap behaviour at runtime | A simple subclass or field would do |
| Code must use an incompatible interface | **Adapter** — translate one interface to another | You are merely renaming methods — that's neither an Adapter nor a Facade |
| Global mutable config / single shared resource | **Singleton** (sparingly) — exactly one instance | You actually just want a module-level object; avoid hidden global state |

Full catalog, correct use, and the naming/misuse traps: [references/design-patterns.md](references/design-patterns.md).

## Decision flow

1. **Scope the change.** One class, one file, one module, or a whole package? Read the surrounding call sites — responsibilities are only "too many" relative to how the code is used.
2. **Name the cost.** For each candidate change, write the concrete future change it makes cheaper. No concrete scenario → no change.
3. **Apply the gate.** KISS first, YAGNI second. Only then reach for a pattern.
4. **Map the shape.** Sketch who owns what, who depends on whom. Most findings fall out of this map.
5. **Pick the smallest fix.** A rename, an extracted function, or a narrowed interface usually beats a new layer.
6. **Verify.** Run the project's tests. A design improvement that breaks behaviour is not an improvement. For behaviour-preserving structural work, hand off to `axion-code-refactor` (which now includes the old `code-simplifier/` guidance).

## When reviewing vs when building

- **Reviewing/auditing:** produce findings, not a rewrite. Use the finding format below, order by real cost, and explicitly say what is fine — don't manufacture problems to fill sections.
- **Building:** use the gate and decision flow as you write; don't retroactively justify a pattern you already chose.

## Finding format

```
### [SRP | LSP | OCP | ISP | DIP | YAGNI | KISS | GoF: <pattern> | Smell: <name>] <one-line summary>
**Where:** path/to/file.py:LINE (or class/function name)
**What:** the concrete issue — which two responsibilities, which tightened precondition, which facade-in-name-only
**Why it matters:** a specific change, six months from now, that gets harder or breaks
**Suggested fix:** the smallest change that resolves it, sketched in a few lines of code/pseudocode
```

Order by real-world cost, not by category. An LSP risk that silently corrupts data outranks a debatable SRP nitpick.

## Applying it in practice

- Follow the project's existing seams before inventing a new layer. If the codebase already separates transport, DTOs, persistence, and domain logic, put new behaviour on the matching seam; a class spanning two of those jobs should be split along the existing seam rather than by arbitrary file size.
- A new abstraction must pay for itself now: name the specific change it makes cheaper, or have at least two real callers / a clear testability win. "Cleaner" alone is not enough.
- Respect side-effect-based contracts. If a registry (a plugin registry, an event dispatcher, a decorator-based command table) is populated as a side effect of importing modules, a facade that hides it can silently drop entries; treat the import side effect as part of the contract.
- Behaviour that is easy to overlook — prompt text, config defaults, serialization order — can change when code moves between modules. Verify with the project's tests after any structural move.
- For Java/type-heavy OOP audits, the global `oop-audit` skill is complementary — it goes deeper on LSP/GoF misuse in that style. This skill is the language-agnostic general version.

## Parallel subagents

Fan out when the work splits into two or more independent slices. One narrow mission per subagent beats handing a small model the whole skill.

### Slice first

| Slice by | One subagent gets |
|---|---|
| Principle | One of SRP, OCP, LSP, ISP, DIP, YAGNI, KISS, DRY, plus one file or feature. Read only that principle's section of `references/solid.md` or `references/pragmatic-principles.md`. |
| Pattern | One GoF pattern from `references/design-patterns.md` (e.g. Facade) against one file — correct use, misuse, naming trap. |
| File / feature | One file (e.g. `src/orders/service.py`) × one principle; read only that file and its direct callers. |

One mission per subagent. Include literal file paths, the KISS → YAGNI → name-the-cost gate, and a fixed output shape. No "explore the repo", no "and also check…" — a second slice is a second subagent.

The shared contract — verified-free model selection, the auditors → orchestrator → executors flow, the dispatch template, and the orchestrator output format — is in [`../references/parallel-subagents.md`](../references/parallel-subagents.md). Read it before dispatching; do not restate it per skill.

## Audit output

A design review is an audit artifact: write it to
`.audits/design/<YYYY-MM-DD>-<scope>.md` following the shared contract in
[`../references/audit-output.md`](../references/audit-output.md) (frontmatter,
`## Verdict` / `## Findings` / `## Follow-ups` / `## Verification`, and the
findings table).

## References

- [references/solid.md](references/solid.md) — SRP/OCP/LSP/ISP/DIP in depth, with Python and TypeScript examples and the YAGNI tension.
- [references/pragmatic-principles.md](references/pragmatic-principles.md) — YAGNI, KISS, DRY, Rule of Three, cohesion/coupling, composition over inheritance.
- [references/design-patterns.md](references/design-patterns.md) — the GoF catalog, smell→pattern mapping, correct use, and misuse/naming traps (including real vs fake Facade), plus common anti-patterns.
