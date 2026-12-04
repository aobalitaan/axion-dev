# Node ORM: Prisma, TypeORM, Drizzle

## Prisma — schema-first, generated client

```prisma
model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  posts Post[]
}
model Post {
  id       Int  @id @default(autoincrement())
  authorId Int
  author   User @relation(fields: [authorId], references: [id])
}
```

```typescript
const users = await prisma.user.findMany({
  include: { posts: true },        // eager load, avoids N+1
  orderBy: { id: "asc" },
});

await prisma.$transaction([
  prisma.user.update({ where: { id }, data: { email } }),
  prisma.post.deleteMany({ where: { authorId: id } }),
]);
```

- No identity map / long-lived UoW: each call is its own transaction; use `$transaction([...])` for batches or interactive transactions for read-then-write.
- Migrations: `prisma migrate dev`, `prisma migrate deploy`. Never edit an applied migration.
- Escape hatch: `prisma.$queryRaw` with tagged templates (parameterised), not string concatenation.
- Best when you want generated types and a clean schema-first workflow.

## TypeORM — decorator/entity style, closer to Hibernate

```typescript
@Entity()
class User {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ unique: true }) email!: string;
  @OneToMany(() => Post, post => post.author) posts!: Post[];
}

const users = await repo.find({ relations: ["posts"], order: { id: "ASC" } });
```

- Has a Unit of Work and identity map via `EntityManager`; `save()` tracks changes. Use `dataSource.manager.transaction(async tx => {...})` for explicit boundaries.
- Lazy relations exist (`lazy: true`) but reintroduce N+1 surprises; prefer explicit `relations`.
- Migrations: `typeorm migration:generate` / `migration:run`. Review generated SQL.
- Active Record style (`user.save()`) is available via `BaseEntity`, but repository/entity-manager style keeps domain cleaner.

## Drizzle — SQL-first, typed, thin

```typescript
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
});

const rows = await db.select().from(users).orderBy(asc(users.id));
await db.transaction(async tx => {
  await tx.update(users).set({ email }).where(eq(users.id, id));
});
```

- Closest to MyBatis/SQLMapper or SQLAlchemy Core: you compose typed SQL, no hidden change tracking.
- Relational queries (`db.query.users.findMany({ with: { posts: true } })`) give eager loading and avoid N+1.
- Migrations: `drizzle-kit generate` / `drizzle-kit migrate`.
- Best when you want full control of generated SQL with TypeScript safety and minimal magic.

## Choosing

| Situation | Pick |
|---|---|
| Want generated types, fast schema iteration | Prisma |
| Hibernate-like entities, UoW, decorators | TypeORM |
| Want SQL control, no runtime magic, edge/serverless | Drizzle |
| Need complex reports or bulk operations | Raw SQL via `$queryRaw` / `db.execute` with bound params |

## Cross-cutting rules

- Always bind parameters; never interpolate user input into SQL strings, including inside query builders.
- Order list queries for stable pagination.
- Count queries in loops — if the count grows with the number of rows, fix N+1 with eager loading or a join.
- Keep transactions short; commit at the use-case boundary, not inside deeply nested helpers.
- Test with a disposable/test database, never production.
- Confirm destructive migrations (drops, truncations) with the user before running.
