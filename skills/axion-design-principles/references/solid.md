# SOLID in depth

Five principles for making code resilient to change. They are heuristics, not laws — read them alongside YAGNI/KISS (see `pragmatic-principles.md`). Examples use Python and TypeScript; the ideas are language-agnostic.

## SRP — Single Responsibility

"A module should have one reason to change." A *reason to change* is a person or system that can request the change: the HTTP contract, the business rule, the storage schema.

Tell-tale signs:
- A class with methods that group into two unrelated clusters.
- Changing a validation rule requires also editing response formatting.
- A name like `Manager`, `Helper`, `Utils`, or `Service` with no specific noun.

Fix: extract along the axis of change, not by code size.

```python
# Bad: one module owns HTTP shape + business rule
class OrderService:
    def create_order(self, raw: dict) -> dict:
        self.validate(raw)            # request concern
        total = sum(...)              # business rule
        return {"id": ..., "total": total}  # wire shape

# Better: validation at the boundary, rule in the domain, shape in the response model
def create_order(items: list[Item]) -> Order:   # business rule only
    return Order(total=sum(i.price for i in items))
```

A handler, a DTO, a table model, and a service are four different reasons to change. Keep them separate.

## OCP — Open for extension, closed for modification

New variants should be added by writing new code, not by editing existing conditionals.

```python
# Closed for extension: every new discount type edits this function
def discount(kind, total):
    if kind == "vip": return total * 0.8
    if kind == "bulk": return total * 0.9
    ...

# Open for extension: add a new Discount implementation instead
from typing import Protocol

class Discount(Protocol):
    def apply(self, total: float) -> float: ...

DISCOUNTS: dict[str, Discount] = {"vip": VipDiscount(), "bulk": BulkDiscount()}
```

OCP is often achieved with Strategy or a registry. But the registry itself is speculative until a second variant exists — that's the YAGNI tension.

## LSP — Liskov Substitution

"If S is a subtype of T, objects of type T may be replaced with objects of type S without altering the correctness of the program." This is about **behavioural** substitutability, not just inheritance syntax.

Violations to look for:
- An override tightens a precondition (subclass rejects inputs the parent accepted).
- An override weakens a postcondition (returns less than callers expect).
- An override throws a new exception callers don't handle.
- A subclass silently ignores a field or invariant the base class maintained.

```python
class Repository(Protocol):
    def get(self, id: str) -> Item: ...   # contract: raises NotFound if missing

class CachedRepository(Repository):
    def get(self, id: str) -> Item:
        return self.cache.get(id)         # returns None instead of raising -> LSP violation
```

An interface with exactly one implementation isn't automatically wrong (YAGNI cuts the other way), but it's where LSP violations hide because nothing has tested the contract. Frame such findings as "if a second implementation appears, this contract will bite".

## ISP — Interface Segregation

"Callers should not be forced to depend on methods they do not use." Prefer several role-specific interfaces over one fat interface.

```typescript
// Fat interface: a read-only consumer must know about writes
interface Store {
  get(id: string): Item;
  put(item: Item): void;
  delete(id: string): void;
}

// Segregated
interface Reader { get(id: string): Item }
interface Writer { put(item: Item): void; delete(id: string): void }
```

In dynamic languages this often shows up as a client receiving an object with far more capabilities than it uses, making it hard to substitute a test double.

## DIP — Dependency Inversion

"High-level modules should not depend on low-level modules; both should depend on abstractions." The goal is that policy (business logic) is not hostage to details (DB driver, HTTP client, LLM provider).

```python
# Bad: service imports the concrete client deep in the call tree
class ChatService:
    def __init__(self):
        self.client = VendorClient()

# Better: collaborator is injected; the abstraction lives near the consumer
class ChatService:
    def __init__(self, client: Client):
        self.client = client
```

A service that receives its session/connection through dependency injection rather than creating one is a direct application of DIP; the same reasoning applies to exposing a provider-neutral interface instead of a vendor SDK.

## The tensions worth remembering

- **SRP vs KISS:** splitting one small cohesive file into three tiny modules can raise indirection more than it lowers coupling. Split only along a real axis of change.
- **LSP vs YAGNI:** don't build a second implementation just to "test" an interface. But when two implementations *do* exist, the inherited contract must be honest.
- **OCP vs KISS:** a one-line `if` is easier to read than a plugin registry with one plugin. Wait for the second variant.
