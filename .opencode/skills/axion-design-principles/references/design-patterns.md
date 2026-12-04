# Gang-of-Four patterns: correct use and misuse

Patterns are named solutions to recurring *variability* problems. A pattern earns its complexity only when the code has the problem it solves. Start from the smell, not the catalog.

## How to decide

1. What varies, and how often? If nothing varies, no pattern.
2. Can the variation be expressed with data (a dict, a config value) instead of code? Prefer data.
3. Can a plain function or a single conditional handle it, with no second variant on the horizon? Use that.
4. Only if the variation is real and likely to recur: pick the smallest pattern that contains it.

## Creational patterns

| Pattern | Use when | Trap |
|---|---|---|
| **Factory Method** | A class can't know which concrete product to create; subclasses decide | A factory that always returns one type is just a constructor |
| **Abstract Factory** | You need a *family* of related products (e.g. one per provider) | One product → use a simple factory |
| **Builder** | Construction has many optional fields, ordering, or validation | Three fields → use a constructor or dataclass |
| **Singleton** | Exactly one shared instance is semantically required (config, connection pool) | Hidden global mutable state; makes tests order-dependent. Usually a module-level object is enough |
| **Prototype** | Creating a new object is expensive; clone an existing configured template | Rarely needed in Python/JS; `copy`/spread often suffices |

## Structural patterns

| Pattern | Use when | Trap |
|---|---|---|
| **Facade** | A complex subsystem has many moving parts and callers need one simple entry point | **Facade in name only:** a class named `FooFacade` that just delegates to one function, or that still forces callers to know subsystem internals. A real facade *hides* a genuinely complex subsystem behind a narrow interface |
| **Adapter** | Two existing interfaces are incompatible and must work together | Renaming methods is neither an adapter nor a facade — just a rename |
| **Decorator** | You need to add behaviour to individual objects at runtime, in combinable layers | A single fixed enhancement → use a subclass or just edit the method. Python: `@dataclass` wrappers or `__call__` objects; TS: higher-order functions |
| **Proxy** | You need a stand-in controlling access (lazy load, caching, auth, remote call) | Confusing with Decorator: Proxy controls *access* to the same interface; Decorator adds *new behaviour* |
| **Composite** | Objects form a tree and callers should treat leaf and branch uniformly | Overkill for a flat list |
| **Bridge** | Abstraction and implementation should vary independently | Two dimensions of variation that never actually change independently |
| **Flyweight** | Huge numbers of fine-grained objects share intrinsic state | Premature optimisation until memory is measured |

### Facade: the one people get wrong most

A Facade is **not** "a service class". It is a single, deliberately narrow interface over a *subsystem* that would otherwise require callers to coordinate multiple objects and know their internals.

```python
# Real facade: callers don't know about the encoder, uploader, or notifier
class VideoExporter:
    def export(self, project) -> str:
        data = Encoder().encode(project)      # hidden subsystem
        url = Uploader().upload(data)         # hidden subsystem
        Notifier().notify(project.owner, url) # hidden subsystem
        return url

# Facade in name only: one delegation, no complexity hidden
class UserFacade:
    def get_user(self, id): return self.repo.get(id)   # just call the repo
```

Be wary of wrapping a registry whose entries are populated as a **side effect** of importing plugin modules. A facade that hides the registry behind a "simpler" interface but does not import every plugin will silently drop registrations. Wrap a subsystem only when the facade genuinely owns its lifecycle, not when it merely delegates.

## Behavioural patterns

| Pattern | Use when | Trap |
|---|---|---|
| **Strategy** | Several interchangeable algorithms, selected at runtime, likely to grow | An interface with one implementation and no planned second → keep the `if` |
| **Template Method** | A fixed algorithm skeleton with a few variable steps | If only one step varies, prefer a function parameter; deep hook hierarchies are hard to follow |
| **Observer** | One change must notify an unknown set of dependents | A single known collaborator → direct call is clearer |
| **Chain of Responsibility** | A request may be handled by any one of several handlers, decided at runtime | The handler is obvious → just call it |
| **Command** | You need to queue, undo, log, or parameterise actions as objects | A direct call will do; "Command" wrappers around one function add ceremony |
| **State** | An object's behaviour changes fundamentally with its state and transitions are complex | A couple of booleans with a simple `if` is fine |
| **Mediator** | Many objects communicate in tangled ways; centralise the messaging | Usually replaced by an event bus or a clearer ownership model |
| **Memento** | You need snapshot/undo without exposing internals | Serialisation may be simpler |
| **Visitor** | You must add operations to a stable object structure without changing the classes | The structure changes often → Visitor makes every change expensive |
| **Iterator** | Sequential traversal without exposing representation | Most languages have this built in |
| **Interpreter** | A real domain-specific language needs parsing | Almost never what you need |

### Strategy vs `if/else`

```python
# Before: grows with every new rule, and every caller re-learns the list
def price(kind, base):
    if kind == "standard": return base
    if kind == "vip": return base * 0.8
    if kind == "bulk": return base * 0.9

# After: adding a variant is a new class + one registry entry
from typing import Protocol

class Pricing(Protocol):
    def apply(self, base: float) -> float: ...

PRICING = {"standard": Standard(), "vip": Vip(), "bulk": Bulk()}
```

The "after" version is better only when the list is genuinely unstable. With three fixed values that never change, the `if` chain is simpler and more readable.

## Common anti-patterns (smells that look like design)

- **God class** — one class owns most of the behaviour. Split along real axes of change, not alphabetically.
- **Anemic domain model** — entities are pure data bags and all logic lives in services. Fine at a DTO boundary; a problem when the "domain" is supposed to carry invariants.
- **Feature envy** — a method uses another object's data more than its own; the method likely belongs on that other object.
- **Primitive obsession** — representing domain concepts with raw strings/numbers everywhere; a small value object can centralise validation.
- **Inheritance over composition** — deep hierarchies to reuse one behaviour; prefer delegation.
- **Encapsulation leak** — internal representation escapes through getters/setters or public fields; callers couple to it.
- **Service locator / hidden global dependencies** — objects reach out to a global registry instead of having collaborators injected; makes tests order-dependent.
- **Speculative generality** — extension points, flags, and base classes for needs nobody has. This is YAGNI violation wearing a pattern costume.

## Calibration reminders

- Overriding a method is normal; overriding in a way that breaks caller assumptions (LSP) is the finding.
- A pattern that makes a one-line change require three file edits has made things worse, not better.
- A thin, boring solution that passes all tests is a success. Say so when you see it.
