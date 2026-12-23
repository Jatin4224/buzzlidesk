# Welcome to Prisma ORM!

Prisma ORM lets you query your database in simple, easy-to-read TypeScript. Define what your data looks like, and Prisma ORM gives you a fully typed client — with autocomplete for every table, column, and relation.

This project is set up for PostgreSQL. Prisma ORM also supports other databases.

## Requirements

- **PostgreSQL 15 or newer.** Older servers are not supported. Run `SELECT version()` against your server to verify.
- The CLI never connects to your database without explicit consent. Pass `--probe-db` to `pnpm prisma orm init` if you want `init` to verify the server version itself.

## Your data contract

Your data contract is the heart of your application. It lives at [`prisma/contract.prisma`](prisma/contract.prisma) and describes your models:

```prisma
model Workspace {
  id        String             @id @onCreate(uuid())
  name      String
  createdAt DateTime           @default(now()) @onCreate(now())
  updatedAt temporal.UpdatedAt
  // ...relations
}
```

Every model you define in your contract can be queried from your app. Your editor will autocomplete the query methods and show you what type each model field is:

```typescript
import { db } from "./prisma/db"

const workspace = await db.orm.public.Workspace.select("id", "name")
  .where({ id: workspaceId })
  .first()

// Your editor will show the type of workspace as
// { id: string; name: string } | null
```

Your contract has two companion files in the same directory:

- **`contract.json`** — this tells your application what models exist, just like `package-lock.json` tells your package manager what dependencies your project has
- **`contract.d.ts`** — this powers autocomplete and type checking in your editor

Commit both files to git. When you change your contract, run `pnpm db:emit` from the repo root to update them. Nothing does this for you: `apps/web` doesn't use the Prisma plugin, so `next dev` and `next build` don't regenerate the contract.

## Configuration

[`prisma.config.ts`](prisma.config.ts) tells the CLI where your contract lives and how to connect to your database. It loads environment variables from `.env` automatically:

```typescript
import "dotenv/config"
import {
  defineConfig as ormConfig,
  postgres18,
  postgresDriver,
} from "@prisma/orm-postgres/config"
import { definePrismaConfig } from "prisma/config"

export default definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: "./prisma/contract.prisma",
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    db: {
      connection: process.env["DATABASE_URL"]!,
    },
  }),
})
```

Notice the `DATABASE_URL` above? In this repo it comes from the root `.env.local`; load that before running a command that connects. To use a file in this package instead, copy the tracked [`.env.example`](./.env.example) to `.env` and set it there:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

You can customize how your environment variables are loaded by changing or removing the `import 'dotenv/config'` line.

## Quick reference

### Commands

```bash
pnpm prisma contract emit       # Update contract.json and contract.d.ts
pnpm prisma db init             # Create tables in the database
pnpm prisma migration status    # Show migration status
```

### Files

| File                                               | Purpose                                              |
| -------------------------------------------------- | ---------------------------------------------------- |
| [`prisma/contract.prisma`](prisma/contract.prisma) | Your data contract — define your models here         |
| [`prisma.config.ts`](prisma.config.ts)             | CLI configuration                                    |
| [`prisma/db.ts`](prisma/db.ts)                     | Database client — `import { db } from './prisma/db'` |
| `prisma/contract.json`                             | Compiled contract (generated)                        |
| `prisma/contract.d.ts`                             | Contract types (generated)                           |

### Workflow

1. Edit [`prisma/contract.prisma`](prisma/contract.prisma) to add or change models.
2. Run `pnpm db:emit` from the repo root to regenerate the contract.
3. From `packages/db`, with the root `.env.local` loaded, plan and apply the migration. Until then the client knows about your change but the database doesn't:

   ```bash
   pnpm exec prisma migration plan --name <slug>
   pnpm exec prisma db migrate
   ```

4. Commit the regenerated contract files and `migrations/`.
5. Query your models — your IDE will autocomplete everything.

## Monorepo notes (pnpm workspaces)

If this project lives inside a pnpm workspace, a few things are worth knowing:

- **Catalogs.** When the workspace's `pnpm-workspace.yaml` defines a `catalogs` entry for `prisma` or `@prisma/orm-postgres`, it applies only to dependencies declared as `"catalog:"`. This package pins exact versions in [`package.json`](package.json) instead, so to change the Prisma version, edit those pins and re-run `pnpm install`.
- **`pnpm dlx`.** `pnpm dlx prisma@latest …` downloads the newest CLI from the registry and ignores the version pinned here. For work in this repo, run `pnpm exec prisma …` from `packages/db`.
