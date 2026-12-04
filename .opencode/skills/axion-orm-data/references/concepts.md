# ORM concepts, mapped across ecosystems

Read this for the *why* behind ORM APIs. Every framework is a different facade over the same handful of ideas.

## Object-relational impedance mismatch

Tables have rows, columns, keys, and joins. Objects have identity, behaviour, inheritance, and references. An ORM bridges these, but the bridge is never perfect:

- **Identity:** a row is identified by its primary key; an object by its in-memory reference. ORMs use an **identity map** to guarantee one object per row per session.
- **Association:** a foreign key becomes a reference or collection. Loading it eagerly vs lazily is a performance decision.
- **Inheritance:** object inheritance has no clean relational equivalent (single-table, joined-table, or concrete-table strategies all trade off).

## Data Mapper vs Active Record

**Data Mapper** (SQLAlchemy, Hibernate, Prisma, Drizzle): a separate mapper/session moves data between objects and the DB. Domain objects have no `save()` method. This keeps the domain testable without a DB and is the default choice for service layers.

**Active Record** (Django ORM, Rails, TypeORM-with-methods, Sequelize): the entity owns its persistence (`user.save()`). Fast for CRUD apps, but domain and DB are coupled, and tests tend to need a real DB.

**SQL mappers** (MyBatis, SQLAlchemy Core, Drizzle SQL): you write the SQL; the tool maps rows to objects. Choose these when query control and generated SQL matter more than automatic change tracking. MyBatis' XML mappers are closest to SQLAlchemy Core `select()`/`text()` or Drizzle's query builder.

## Unit of Work (UoW)

A UoW tracks all changes made during a business transaction and coordinates writing them out as one atomic flush.

- Hibernate: the `Session` *is* the UoW; `flush()` synchronises.
- SQLAlchemy: `Session`/`AsyncSession` is the UoW; `commit()` flushes pending changes.
- TypeORM: explicit `EntityManager`/`DataSource.manager.transaction`.
- Prisma: no long-lived UoW — each client call is its own transaction; use `$transaction([...])` for batches.
- Drizzle: explicit `db.transaction(tx => ...)`.

Rule: one UoW per use case/service call. Scatter commits and you lose atomicity; keep the cache invalidation next to the commit when a cache exists.

## Identity map

Within one session, loading the same row twice returns the *same* object instance. This prevents conflicting in-memory copies and enables change tracking. It also means a long-lived session accumulates memory and stale data — another reason to keep sessions request-scoped.

## Change tracking

- **Transparent (Hibernate, SQLAlchemy):** the session compares objects to their loaded state and emits `UPDATE` for changed fields on flush.
- **Semi-explicit (TypeORM):** the `EntityManager` has a UoW and dirty-checks entities, but you still call `save()` to persist them.
- **Explicit (Prisma, Drizzle):** you call `update()` with the fields to change; there is no long-lived tracked object graph.

Transparent tracking is convenient but hides when SQL is emitted; be aware of the flush point when debugging.

## Loading: lazy, eager, and explicit

- **Lazy:** related rows are fetched on attribute access. Convenient, but a loop over N parents can trigger N queries (N+1). Also dangerous outside an open session (`DetachedInstanceError` in sync SQLAlchemy; `MissingGreenlet` when touching an unloaded relationship from async code — use `AsyncAttrs`/`awaitable_attrs` or eager `selectinload`).
- **Eager:** related rows are fetched in the same or a second query (`JOIN` / `selectin`). Predictable query count; may fetch unused data.
- **Explicit:** the query declares exactly what to load (`selectinload`, Prisma `include`, TypeORM `relations`, Drizzle relational queries).

Default to explicit loading in list endpoints and service methods that return many rows. Allow lazy loading only where the session lifetime is guaranteed — especially in async code, where an unloaded relationship cannot trigger I/O on attribute access.

## Relationships and cardinality

Model cardinality explicitly: one-to-one, one-to-many, many-to-one, many-to-many. A many-to-many usually needs a join table with its own model if it carries extra columns (e.g. `role_granted_at`). Name relationships consistently (`user.posts`, `post.author`) so the mapping is readable.

## Migrations

The DB schema is production state; it must be versioned, not inferred from models at startup.

- Hibernate/MyBatis: Flyway or Liquibase.
- Python: Alembic (`alembic revision --autogenerate`, `alembic upgrade head`).
- Node: Prisma Migrate, TypeORM migrations, Drizzle Kit.

Rules: review generated migrations before applying, keep migrations reversible where practical, never edit an applied migration, and test upgrade/downgrade against a disposable DB. Model changes should be written so they can be expressed as a migration even if the project still uses `create_all`/`synchronize` temporarily.

## Transactions and isolation

A transaction gives atomicity (all-or-nothing) and isolation (concurrent work doesn't see partial state). Keep transactions short. Know your isolation level: the default in PostgreSQL is `READ COMMITTED`; the default in MySQL is `REPEATABLE READ`. Long transactions hold locks and cause contention.

## Caching layers

- **First-level / session cache:** identity map + pending changes (Hibernate session, SQLAlchemy session). Scoped to the UoW.
- **Second-level cache:** cross-session cache (Hibernate L2; rarely used by default in Python/Node).
- **Application cache:** e.g. Redis for conversation history. Treat the DB as source of truth and invalidate the cache on every write. An invalidation without a commit can drop data; a commit without invalidation leaves stale data.

## Choosing raw SQL over ORM constructs

Use raw SQL / the query builder when:
- You need a complex report query, CTE, or window function.
- The ORM generates a bad plan (verify with `EXPLAIN`).
- You're doing bulk updates/deletes where object loading would be wasteful.

Always bind parameters. Raw SQL is an escape hatch, not a default — keep it colocated with the repository/service that owns the query so its intent stays visible.
