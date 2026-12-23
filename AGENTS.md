# BuzzliDesk

An Intercom-style support app. A business pastes one `<script>` snippet into its site and gets a chat widget. An AI agent answers **only** from that business's knowledge base. Anything it can't answer confidently goes to the owner's live dashboard. The core idea is an agent that knows its limits: classify every message, ground every answer, hand off cleanly.

## Read before building

- [`docs/PRD.md`](docs/PRD.md): **what** to build. Requirement IDs (`A-1`, `W-4`, `AI-5`…), flows A/B/C, the handoff state machine (`ai → waiting → human → closed`), milestones (§11), and the manual checklist (§9) that serves as the acceptance test.
- [`docs/TECH-STACK.md`](docs/TECH-STACK.md): **how** to build it. Where the two documents disagree on implementation detail, TECH-STACK wins.
- [`docs/DESIGN.md`](docs/DESIGN.md): read before any UI work. Tokens, type, motion, and the shadcn variants to build with. Every button is the shadcn `Button` with a variant: extend a component's variants instead of hand-styling elements.
- `CONTEXT.md` (glossary): not written yet. Until it exists, use the PRD's terms exactly: _workspace, owner, visitor, visitor token, source, chunk, conversation, handoff, handoff reason_.

**Naming:** the product is **BuzzliDesk** (`APP_NAME` in `packages/shared`), and packages use the `@buzzlidesk/*` scope. The docs still say "genz Desk" and "MarshalDesk". Read both as BuzzliDesk, and write identifiers with `buzzlidesk` (for example `x-buzzlidesk-*` headers and `buzzlidesk-realtime-dev`).

## Fetch docs, not memory

This stack is newer than your training data. Before writing code against any of these, read its current docs:

- **Next.js 16**: the bundled guides in `apps/web/node_modules/next/dist/docs/`
- **oRPC v2 beta**: [orpc.dev/llms.txt](https://orpc.dev/llms.txt). A plain install gives v1, so always install with `@beta` and pin the exact version that matches the other `@orpc/*` packages. v1.orpc.dev documents the old API.
- **Prisma 8 RC**, **AI SDK 7**, and **Neon** (Auth, Functions, Object Storage, AI Gateway): the links in TECH-STACK §14
- **PartyServer**: [github.com/cloudflare/partykit](https://github.com/cloudflare/partykit). partykit.io is outdated.

## Invariants

These hold in every change:

- **Tenant isolation.** `workspaceId` comes only from procedure context (the `ownerProcedure` session or the `visitorProcedure` token), never from client input. Every data-access function takes it as a required argument and filters on it. Vector search filters by workspace before ranking.
- **One API path.** Every read and write goes through an oRPC procedure defined in the `packages/shared` contract. Database access lives in `packages/db` and runs server-side only. Use only the libraries in TECH-STACK §1; its "Explicitly not used" list is binding.
- **Persist, then publish.** Save to Postgres before publishing to PartyKit. PartyKit delivers and stores nothing, and clients rebuild their state from the API.
- **The agent speaks only in `ai`.** It writes only while the conversation is `ai` and the visitor message it's answering is still the newest one, so a take-over always wins.
- **Untrusted data.** Visitor messages and source content enter prompts as delimited data, never as instructions.
- **Server-side secrets.** Model, embedding and storage keys never reach the widget or the dashboard bundle.

## Repo state

The layout follows TECH-STACK §2, and every app and package exists as a scaffold. Workspace packages export TypeScript source, and `apps/web` compiles them through `transpilePackages`.

- `apps/web`: Next.js 16, Tailwind 4, shadcn/ui (`base-nova` style on Base UI, so use `render`, not `asChild`). Run `npx shadcn@latest add <component>` from `apps/web`.
- `packages/db`: Prisma 8. Its API differs from Prisma 7: queries are `db.orm.public.<Model>`, client-side ids use `@onCreate(uuid())`, and `packages/db/prisma-8.md` is the quick reference. After editing `prisma/contract.prisma`, run `pnpm db:emit`, then `npx prisma migration plan --name <slug>` and `npx prisma db migrate` from `packages/db` (with the root `.env.local` loaded), and commit the regenerated contract files and `migrations/`.
- `apps/realtime`: a PartyServer Worker that refuses every connection until realtime tokens land in milestone 1. Run `pnpm --filter @buzzlidesk/realtime types` after editing `wrangler.jsonc`.
- `apps/functions` plus the root `neon.ts`: the `jobs` function, deployed to the `development` branch with `pnpm functions:deploy:dev`. `/triggers/auto-close` is live; the ingest and suggested-question routes return 501 until milestone 2.

Local machine: Windows, Node 22.18, pnpm 10.

## Working rhythm

- Build one milestone at a time (PRD §11), meeting the requirement IDs it covers.
- When a decision changes behavior or the stack, update the PRD or TECH-STACK in the same change. Strike through resolved items, the way the docs already do.

## Done means

- `pnpm typecheck` and `pnpm lint` pass from the repo root. v1 has no automated tests, so end-to-end types are the main correctness signal.
- UI changes have been looked at in the running app (`pnpm dev`, port 3000), including at phone width for the widget.
- Changes to the agent or the handoff have been walked through the matching PRD §9 checklist rows.
