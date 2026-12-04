---
name: axion-orm-data
description: Design and work with ORM data mapping and persistence — object-relational mappers and the MyBatis/Hibernate equivalents in Python and Node. Use this whenever the user mentions ORM, Hibernate, MyBatis, SQLAlchemy, Prisma, TypeORM, Drizzle, Sequelize, Active Record, Data Mapper, Unit of Work, identity map, lazy loading, N+1 queries, repositories, DAOs, Alembic, Flyway, Liquibase, or database migrations; or asks how to map tables to objects, avoid N+1, manage sessions/transactions, choose an ORM, or keep domain objects decoupled from persistence in Python or Node.
---

# ORM Data Mapping & Persistence (Python & Node)

This skill covers ORM data mapping and persistence: how tables map to objects, how
sessions and transactions manage a unit of work, and how to keep database access
out of domain logic. An ORM maps rows to objects and manages the messy parts:
identity, change tracking, persistence, and querying. The goal is not "never write SQL" — it's to keep persistence honest and out of your domain logic while staying in control of the queries that matter.

## Translate the names you already know

| Concept | Hibernate / MyBatis | Python | Node |
|---|---|---|---|
| Mapping metadata | `@Entity`, `.xml` mapper | SQLAlchemy `DeclarativeBase` / `Mapped` | Prisma schema / TypeORM decorators / Drizzle schema |
| Persistence façade | `EntityManager` / `SqlSession` | `AsyncSession` / `Session` | Prisma Client / TypeORM `EntityManager` |
| Unit of Work | Hibernate session (implicit UoW) | `Session` (implicit UoW) | TypeORM UoW; Prisma batches per call; Drizzle explicit tx |
| Query builder | Criteria API / HQL / mapper XML | `select()` / Core expressions | Prisma query API / QueryBuilder / Drizzle builder |
| Raw SQL escape hatch | `@Query(nativeQuery=true)` / `${}` mapper | `text()` / `session.execute()` | `$queryRaw` / `query()` / `sql` template |
| Lazy vs eager | `FetchType.LAZY/EAGER` | `selectinload` / `joinedload` / relationship `lazy` | Prisma `include` / TypeORM `relations` |
| Migration tool | Flyway / Liquibase | Alembic | Prisma Migrate / TypeORM migrations / Drizzle Kit |
| First-level cache | Session cache | Identity map in `Session` | TypeORM identity map; Prisma has none by default |
| Repository / DAO | Spring Data repository | Repository pattern (optional) | Repository or service layer |

## The four decisions an ORM makes for you

1. **Mapping strategy — Data Mapper vs Active Record.**
   - **Data Mapper** (SQLAlchemy, Hibernate, Prisma, Drizzle): persistence-unaware objects; a separate session/repository saves them. Best when the domain must stay independent of the DB.
   - **Active Record** (TypeORM entities with methods, Rails-style, Django ORM): the object knows how to save itself. Fast for CRUD-heavy apps; couples domain to persistence.
   - MyBatis sits closer to a thin Data Mapper / SQL mapper: you write the SQL, it maps rows to objects. SQLAlchemy Core and Drizzle are the closest Python/Node analogues when you want that control.
2. **Unit of Work & identity map.** A session tracks loaded objects, guarantees one instance per row within a session, and flushes pending changes together. Commit once per unit of work; don't scatter commits through helpers.
3. **Loading strategy.** Lazy loading defers a query until access; eager loading fetches related rows up front. Choosing wrong is the source of most N+1 problems (below).
4. **Transaction boundaries.** Where does a transaction start and end? Prefer an explicit boundary at the service/use-case layer, not implicit per-object saves.

## The N+1 problem — recognise and fix it

```python
# N+1: one query for users, then one query per user for their posts
users = await session.execute(select(User))
for user in users.scalars():
    posts = await session.execute(select(Post).where(Post.user_id == user.id))  # repeated
```

Fix with eager loading or a join + grouping:

```python
from sqlalchemy.orm import selectinload
result = await session.execute(select(User).options(selectinload(User.posts)))
users = result.scalars().all()   # 2 queries total
```

Node equivalents: Prisma `include: { posts: true }`, TypeORM `relations: ["posts"]`, Drizzle relational queries. Detect it by counting queries in a loop — if query count grows with result size, you have N+1.

## Working rules

- Use bound parameters / the query builder; never interpolate client input into SQL text. (`text()`/`$queryRaw` are fine with bound params, not f-strings.)
- Order list queries explicitly so pagination is stable across restarts.
- `await` every DB operation in async code; a forgotten `await` is a common bug and silently returns a coroutine.
- Commit once per unit of work at the service boundary; keep cache invalidation next to the commit if a cache exists.
- Write schema changes so they can be expressed as a migration; migrations are the source of truth for production schema, not `create_all`/`synchronize`.
- Iterate schema changes with the same discipline as code: generate and review the revision, then verify upgrade → repeat → downgrade → re-upgrade on a disposable database before applying it anywhere shared.
- Test DB-touching code with a patched session or a test database, never the dev/prod database.
- Confirm destructive operations (`drop`, truncate, wiping a volume) with the user before running them.

## Choosing an ORM

| Need | Python | Node |
|---|---|---|
| Full ORM, domain decoupling, async | SQLAlchemy 2.x (async) | Drizzle or TypeORM |
| Schema-first, generated types, low ceremony | SQLModel (SQLAlchemy wrapper) | Prisma |
| SQL-first control, no magic | SQLAlchemy Core / raw `text()` | Drizzle SQL / `kysely` / Prisma `$queryRaw` |
| Active Record speed for CRUD | Django ORM / Peewee | TypeORM / Sequelize |

Prefer the thinnest option that keeps your domain free of persistence concerns — Data Mapper style is the default recommendation for services.

## Parallel subagents

Fan out when the work splits into two or more independent slices. One narrow mission per subagent beats handing a small model the whole skill.

### Slice first

| Slice by | One subagent gets |
|---|---|
| Decision | One of: mapping strategy (Data Mapper vs Active Record), Unit of Work / identity map, loading strategy & N+1, transaction boundaries, migrations. Read only that decision's section plus its reference file. |
| Reference | One of `references/concepts.md`, `references/python.md`, `references/node.md` — never all three. |
| File / feature | One model, service, or migration file; language rules come from the matching reference file only. |

One mission per subagent. Include literal file paths, the 2-5 working rules for that decision, and a fixed output shape. No "review all persistence", no "and also check…" — a second decision is a second subagent.

The shared contract — verified-free model selection, the auditors → orchestrator → executors flow, the dispatch template, and the orchestrator output format — is in [`../references/parallel-subagents.md`](../references/parallel-subagents.md). Read it before dispatching; do not restate it per skill.

## Output format

When asked to design or change persistence code, report:

```
## Mapping / model changes
- <table/column or entity change and why>

## Session / transaction boundary
- <where the unit of work starts and commits; cache invalidation if relevant>

## Query considerations
- <loading strategy, N+1 risk, ordering, bound parameters>

## Migration note
- <schema delta to express as a migration>

## Verification
- <test command and result; no destructive DB command run>
```

## References

- [references/concepts.md](references/concepts.md) — ORM concepts in depth, mapped to Hibernate/MyBatis terms and Python/Node equivalents.
- [references/python.md](references/python.md) — SQLAlchemy 2.x: declarative models, sessions/unit of work, eager loading and N+1, Alembic migrations, database-backed testing, and pitfalls.
- [references/node.md](references/node.md) — Prisma, TypeORM, and Drizzle: mapping, sessions/transactions, loading, migrations, and N+1 fixes with code.

## Audit output

A persistence or data-mapping review is an audit artifact: write it to
`.audits/data/<YYYY-MM-DD>-<scope>.md` following the shared contract in
[`../references/audit-output.md`](../references/audit-output.md) (frontmatter,
`## Verdict` / `## Findings` / `## Follow-ups` / `## Verification`, and the
findings table).
