# Pragmatic principles: YAGNI, KISS, DRY and friends

These are the principles that most often *stop* you from adding unnecessary design. Use them as a gate before SOLID or a GoF pattern.

## YAGNI — You Aren't Gonna Need It

Don't implement a feature, abstraction, or extension point until the current requirement needs it. You are bad at predicting future requirements; speculation costs more than a later, informed change.

Signs of YAGNI violation:
- "configurable" flags nobody sets.
- An interface with one implementation "so we can swap it later" — with no second implementation planned.
- Generic base classes built for one concrete case.
- Handling edge cases that the input boundary already rejects.

What to do instead: keep the *seam* obvious (a function call, a narrow interface) but don't build the machinery. Future you, with the real requirement in hand, can add it in minutes.

## KISS — Keep It Simple, Stupid

Prefer the design a new reader can understand in one pass. Simplicity is not fewer lines at any cost — it is fewer *moving parts*: fewer branches, fewer indirections, fewer state variables.

Practical tests:
- Can the function's purpose be said in one sentence?
- Does the happy path read top-to-bottom (early returns, not deep nesting)?
- Would a reader need to hold three files in their head to follow one flow?

Collapse `if/else` chains into lookups only where it aids readability — not where it hides intent.

## DRY — Don't Repeat Yourself

"Every piece of knowledge should have a single, unambiguous representation." DRY is about *knowledge*, not identical-looking text.

- Two copies of the same three lines in one module → usually one helper.
- Two copies in different domain packages → often leave separate; coupling domains to share a helper is worse than a little duplication.
- A rule expressed in code *and* in a comment → the code is the source of truth; explain why, not what.

**DRY vs YAGNI:** don't extract an abstraction from two accidental similarities before a third case proves the pattern. This is the **Rule of Three**: tolerate duplication twice, abstract on the third occurrence.

## Rule of Three

Two similar things may be coincidence; three is a pattern. Extract when the third case arrives, and extract around what genuinely varies — not around the incidental shape of the current copies.

## Composition over inheritance

Inheritance creates a tight compile-time coupling and exposes the parent's protected surface. Prefer composing small collaborators and delegating. Reach for inheritance only for a genuine "is-a" relationship with a stable base.

```python
# Prefer this
class NotifyingRepo:
    def __init__(self, inner, notifier):
        self.inner, self.notifier = inner, notifier

# Over deep inheritance chains where each level adds one behaviour
```

Watch for the "template method via functional composition" trap: if all the subclass overrides are really just one customisable step, a function parameter (Strategy) is clearer.

## Cohesion and coupling

- **Cohesion:** how strongly the things inside a module belong together. High cohesion = things that change together live together.
- **Coupling:** how much a module knows about others. Low coupling = changes stay local.

Most "this class does too much" complaints are really low cohesion. Most "a one-line change breaks five places" complaints are really high coupling.

## Law of Demeter / Tell, Don't Ask

Avoid long chains into another object's internals (`order.customer.address.city`). Prefer telling an object what you need (`order.shipping_city()`). Each layer should talk to its immediate collaborator, not reach through it. In practice: if you're navigating three objects to get a value, the first object probably owes you a method.

## Separation of concerns

Group code by the reason it changes. This is the umbrella principle behind the repo's `router.py` / `schemas.py` / `models.py` / `service.py` split: transport, validation, persistence, and business rules each change for different reasons.

## When these principles conflict

- A thin DTO with no behaviour is fine at a boundary — not evidence of an "anemic model" problem. Don't flag it reflexively.
- A single-implementation interface can be a valid seam for testability. Judge by what it enables *now*.
- Simplicity beats purity: if a DRY abstraction makes the code harder to read, keep the duplication.
