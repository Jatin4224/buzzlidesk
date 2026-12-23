# MarshalDesk: Technology stack (v1)

> **For coding agents:** this is the source of truth for _how_ MarshalDesk is built. [`PRD.md`](./PRD.md) defines _what_ it does, and [`CONTEXT.md`](../CONTEXT.md) defines the vocabulary. Read all three before implementing anything. Several libraries here are pinned to pre-release or recently released versions, and your training data describes older versions, so **fetch the linked docs instead of relying on memory** (see "Versions and documentation sources").

|                |                                                     |
| -------------- | --------------------------------------------------- |
| Status         | Agreed (Sep 26, 2026)                               |
| Companion docs | [`PRD.md`](./PRD.md), [`CONTEXT.md`](../CONTEXT.md) |

---

## 1. Overview

| Layer                              | Choice                                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| App framework (frontend + backend) | Next.js 16, App Router, no `src/` directory                                                     |
| Language                           | TypeScript, strict mode                                                                         |
| UI                                 | Tailwind CSS + shadcn/ui                                                                        |
| Forms and validation               | React Hook Form + Zod; `input-otp` (through shadcn `input-otp`) for 6-digit code entry          |
| API                                | oRPC v2 (beta), contract-first, served as both RPC and OpenAPI                                  |
| Data fetching and mutations        | TanStack Query (via `@orpc/tanstack-query`), prefetched in server components                    |
| Database access                    | Prisma 8 (release candidate), server-side only                                                  |
| Database                           | Neon Postgres + pgvector                                                                        |
| Auth                               | Neon Auth (Managed Better Auth)                                                                 |
| Real time                          | PartyKit, now Cloudflare PartyServer (`partyserver` + `partysocket`)                            |
| AI                                 | Vercel AI SDK 7 + Neon AI Gateway (`@neon/ai-sdk-provider` for chat, Qwen3 embeddings)          |
| Background work                    | Neon Functions (storage trigger + schedule trigger)                                             |
| File storage                       | Neon Object Storage                                                                             |
| Markdown rendering                 | Streamdown                                                                                      |
| Avatars                            | DiceBear                                                                                        |
| Hosting                            | Vercel (web app), Cloudflare (real-time), Neon (database, auth, functions, storage, AI gateway) |
| Package manager and repo           | pnpm workspaces (no Turborepo)                                                                  |
| Linting and formatting             | ESLint (flat config) + Prettier                                                                 |

**Explicitly not used:** Neon Data API, row-level security, server actions, Drizzle, Biome, Turborepo, LangChain, Vercel or Neon WebSockets, client-side database access.

**From the shadcn blocks** (`login-02`, `signup-02`, `dashboard-01`, Dec 8, 2026): only the primitives the shell uses were kept, with no new runtime libraries beyond `input-otp` and, since Dec 23, 2026, `next-themes` for the light/dark/system theme switch. The blocks' demo dependencies are deliberately not used: `recharts`, `vaul`, `@dnd-kit/*`, `@tanstack/react-table` and `sonner` (form errors are shown inline). Supporting packages: `server-only` guards server modules in `apps/web`, and `packages/shared` depends on `@orpc/openapi` for `.route()` metadata on the contract.

---

## 2. Repository layout

A pnpm workspace with three deployable apps and shared packages:

```
/
├── apps/
│   ├── web/          # Next.js 16: dashboard, widget iframe page, oRPC handlers, agent orchestration  → Vercel
│   ├── realtime/     # PartyServer on Cloudflare Workers + Durable Objects                            → Cloudflare
│   └── functions/    # Neon Functions: ingest, suggested questions, auto-close                        → Neon
├── packages/
│   ├── db/           # Prisma 8 schema, migrations, generated client, workspace-scoped data access
│   └── shared/       # oRPC contract, Zod schemas, real-time event types, shared constants
├── docs/             # PRD.md, TECH-STACK.md
└── CONTEXT.md
```

**`apps/web` route tree** (owner auth and dashboard shell, Dec 8, 2026):

```
apps/web/
├── proxy.ts                    # /widget/* skips auth (frame-ancestors CSP comes with the widget milestone); everything else → auth.middleware
└── app/
    ├── page.tsx                # landing
    ├── (auth-shell)/           # route group: one static two-column layout (logo + landing video panel)
    │   ├── layout.tsx          # reads no cookies, so it prerenders; persists across auth navigation
    │   ├── auth/{sign-in,sign-up,verify,forgot-password,reset-password}/page.tsx   # public; each renders only its form
    │   └── onboarding/page.tsx # protected first-run step, same shell
    ├── dashboard/              # no route group: every dashboard URL nests under /dashboard
    │   ├── layout.tsx          # SidebarProvider + AppSidebar + SidebarInset + SiteHeader (persists)
    │   ├── loading.tsx         # skeleton inside the inset only
    │   └── page.tsx, inbox/page.tsx, settings/page.tsx
    ├── api/auth/[...path]/route.ts   # Neon Auth proxy (auth.handler())
    ├── api/[[...rest]]/route.ts      # oRPC OpenAPIHandler
    └── rpc/[[...rest]]/route.ts      # oRPC RPCHandler
```

- **Shared chrome lives in layouts.** Client-side navigation between auth pages keeps the logo and the video mounted. Navigation between Overview, Inbox and Settings keeps the sidebar mounted. Never use `template.tsx` for that chrome.
- **Why `(auth-shell)`:** `/onboarding` is protected, so it can't sit under the public `/auth/*`, but it shares the auth pages' frame. A route group gives both one layout without changing URLs.
- **Why the dashboard has no group:** every dashboard screen lives under `/dashboard` (later `inbox/[conversationId]` and `settings/*`), so `app/dashboard/layout.tsx` already covers them. Add a group only if a URL outside `/dashboard` ever needs the sidebar.
- **Cache Components is on** (`cacheComponents` + `partialPrefetching` in `next.config.ts`). Session reads happen inside `<Suspense>` so the static shell streams first. `force-dynamic` isn't used (Cache Components forbids it).

The widget's embed script (the small loader a customer pastes into their site) lives in `apps/web/embed/` but has its own tiny build, separate from Next.js: **esbuild** bundles it to `apps/web/public/embed.js` (git-ignored, rebuilt by `dev` and `build`), served with a five-minute cache under a stable filename.

---

## 3. Frontend

- **Next.js 16 App Router**, no `src/` directory. Server components by default. Client components only where interactivity needs them.
- **No server actions.** Every read and write goes through oRPC procedures.
- **Tailwind CSS + shadcn/ui** for the dashboard _and_ the widget: one design system.
- **React Hook Form + Zod** for dashboard forms. Zod schemas come from `packages/shared` so forms and API inputs validate identically.
- **Streamdown** renders Markdown in messages. It's built for streaming AI text, so partially streamed agent replies render cleanly.
- **Widget:** the chat UI is a Next.js route (for example `/widget/[workspaceId]`) loaded in an iframe. The embed script is a tiny vanilla TypeScript bundle that injects the launcher bubble and the iframe into the customer's page, and passes position and color settings.
- **Dashboard widget settings** use the split layout from the PRD (settings on the left, a live widget preview on the right). The preview renders the real widget components.

---

## 4. API layer: oRPC v2 + TanStack Query

### Contract-first

1. Define the API as an **oRPC contract** (`@orpc/contract`) in `packages/shared`. Inputs, outputs and errors use Zod, and every procedure carries OpenAPI route metadata.
2. **Implement** the contract in `apps/web` with `implement(contract)`.
3. Serve the same implementation through **two handlers**:
   - `RPCHandler` for the app's own clients (dashboard and widget), for example at `/rpc`
   - `OpenAPIHandler` for REST access and a generated OpenAPI spec, for example at `/api`

### Base procedures and middleware

| Base               | Used by   | Middleware adds to context                                                                                        |
| ------------------ | --------- | ----------------------------------------------------------------------------------------------------------------- |
| `ownerProcedure`   | Dashboard | Verifies the Neon Auth session, loads the owner's membership, and adds `user` and `workspaceId`                   |
| `visitorProcedure` | Widget    | Verifies the visitor token (checked against the workspace's allowed domains) and adds `visitor` and `workspaceId` |

Errors are typed with the contract's `errors` definitions and thrown as `ORPCError`.

### TanStack Query

- **Server:** server components call procedures directly, in the same process with no HTTP (server-side client), to **prefetch** into a TanStack Query client, then hand the data to the browser with `HydrationBoundary`. Follow oRPC's documented TanStack Query and SSR setup; don't invent one.
- **Client:** `@orpc/tanstack-query` utilities (`createTanstackQueryUtils`) for `useQuery` and `useMutation`.
- **Real-time updates:** PartyKit events write directly into the TanStack Query cache (append a message, update a conversation's state) instead of triggering refetches. A small set of refetches covers any event that never arrives (section 7, "Recovery from a failed publish").

---

## 5. Data: Prisma 8 + Neon Postgres

- **Prisma 8 (release candidate)** is used for its native, typed pgvector support (`@prisma/orm-extension-pgvector`): `vector(N)` columns and typed `cosineDistance` / `cosineSimilarity` queries. Prisma 8 supports Node.js `^22.18.0 || ^24.11.0 || >=26` (8.0.0-rc.40), so local Node 22.18, Vercel and Neon Functions (Node 24) all work. The contract source is `packages/db/prisma/contract.prisma`; `pnpm db:emit` regenerates `contract.json` and `contract.d.ts`, which are committed.
- **Fallback:** if Prisma 8 proves unstable, drop to **Prisma 7.10** (stable), with the vector column as `Unsupported("vector")` and the two vector operations (saving chunk embeddings, similarity search) as raw SQL. The change is contained in `packages/db`.
- **`packages/db`** owns the schema, migrations, the generated client, and all data-access functions. `apps/web` and `apps/functions` import from it and never create their own clients.
- **Migrations** run against the Neon `development` branch first, then `production`.
- **Server-side only.** The browser never talks to the database.
- **Tenant isolation, with no row-level security:** every data-access function that reads or writes workspace data takes `workspaceId` as a required argument and filters on it. `workspaceId` only ever comes from the procedure context (the session or visitor token), never from client input. Vector search filters by `workspaceId` before ranking.
- **Verify at implementation:** the recommended way to connect Prisma 8 to Neon from Vercel (serverless) and from Neon Functions.

---

## 6. Auth

- **Neon Auth (Managed Better Auth)** handles owner accounts: email and password, magic link, Google sign-in, email verification by 6-digit code, and password reset by 6-digit code. Emails go through Neon's shared sender. Magic links work on the shared sender (verified Dec 8, 2026), so there is no emailed sign-in code.
  - Server SDK: `apps/web/lib/auth/server.ts` (`createNeonAuth` from `@neon/auth/next/server` with `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET`, both server-only). `app/api/auth/[...path]/route.ts` exports `auth.handler()`. The browser uses `createAuthClient()` from `@neon/auth/next` with no arguments, talking to that same-origin proxy.
  - Verification: `emailOtp.verifyEmail({ email, otp })`, with auto sign-in after verification. Reset: `emailOtp.requestPasswordReset({ email })`, then `emailOtp.resetPassword({ email, otp, password })` (`/email-otp/reset-password`). The link-based reset isn't used.
  - Neon's **Organization plugin is unused** (disabled on `development`). Membership lives only in our `Workspace` and `Member` tables. `Member.userId` holds the Neon Auth user id as a plain unique string, with no cross-schema foreign key.
  - **No server actions in auth.** Forms call `authClient` from client components. Server components and route handlers call `auth.getSession()`.
- **`proxy.ts` composition.** `/widget/*` (and future embed paths) returns before Neon Auth runs, and that branch is where the per-workspace `frame-ancestors` CSP below will be set. **Deferred to the widget milestone:** today the branch sets no CSP. Every other page request goes to the function returned by `auth.middleware({ loginUrl: "/auth/sign-in", publicRoutes: ["/", "/auth"] })`. `/api` and `/rpc` are left out of the matcher because every procedure authenticates itself, and `/api/auth` is the auth route handler. Leaving them out saves a session round trip per call. The OpenAPI and RPC handlers add oRPC's GET-method CSRF protection. Delegating to it is safe: it is a plain `(req: NextRequest) => Promise<NextResponse>`. It also completes OAuth and magic-link callbacks (`?neon_auth_session_verifier=`), so callback URLs must not be on skipped paths. It checks only that a session exists, never `emailVerified`. The middleware also redirects to sign-in when Neon Auth is down, so for a request that carries a session cookie `proxy.ts` re-checks the session first and answers 503 during an outage.
- **Access is enforced in three places, never only in a layout**, because layouts persist across client navigation and can be skipped:
  - `proxy.ts`, which redirects signed-out requests;
  - each protected page, through `lib/auth/gate.ts` (`requireOwner()`, `requireVerifiedWithoutWorkspace()`, called inside `<Suspense>`);
  - every procedure.
- **Base procedures.** `userProcedure` requires a session with `emailVerified === true` and adds `user`. It is used only for first-run calls (`onboarding.status`, `onboarding.createWorkspace`). `ownerProcedure` builds on it, loads the caller's `Member`, and adds `user` and `workspaceId`. Errors: `UNAUTHORIZED` (401), `EMAIL_NOT_VERIFIED` (403), `NO_WORKSPACE` (409).
- **Routing gates:**
  - signed out → `/auth/sign-in`;
  - signed in but unverified → `/auth/verify`;
  - verified without a membership → `/onboarding`;
  - verified with a membership → the dashboard.
  - Signed-in users who open an auth page are sent onward.
- **Production auth checklist (deferred to launch):**
  - custom SMTP;
  - our own Google OAuth app, per branch;
  - trusted domains;
  - disable localhost;
  - mirror `development`'s settings: verification email on sign-up and on sign-in, the OTP method, magic link on with sign-up allowed and a 15-minute expiry, the Organization plugin off, and sessions revoked on password reset;
  - a new `NEON_AUTH_COOKIE_SECRET` on Vercel.
- Sessions are read **server-side** in `ownerProcedure` and in server components. Page gates go through the same procedures, using the in-process oRPC client (`me.get`, `onboarding.status`), so pages and API decide access identically and the gate's result seeds the page's TanStack Query cache.
- **Session cache window.** Neon's SDK keeps a signed session cache cookie. Its lifetime (`cookies.sessionDataTtl`) is set to 60 seconds, so a revoked session (for example after a password reset) stops working within a minute.
- Auth cookies are `__Secure-` cookies. They work on `http://localhost`, but not over plain http on a LAN IP. Test real phones over https (for example a tunnel).
- The verify and reset screens carry the email in the query string (`?email=`). That is accepted: the default referrer policy keeps it on our origin.
- **Visitor tokens** are JWTs we sign ourselves with `jose`. They're long-lived, refreshed periodically, bound to one workspace, and stored in the widget iframe's browser storage. Only a hash is stored in the database.
  - HS256, `aud: "widget"`, claims `{ sub: visitorId, wid: workspaceId, host, vsk }`, 30-day lifetime, re-issued by `widget.start` once a day. `vsk` is a random per-visitor secret; the database keeps only its SHA-256, so refreshing a token in one tab doesn't sign out another.
  - `visitorProcedure` reads the token from `Authorization: Bearer`, checks it against the stored hash, and rejects it once its `host` is no longer an allowed domain, so removing a domain cuts off tokens already issued.
  - The embed script passes the page's hostname to the iframe. `widget.start` only issues tokens for allowed domains, and `proxy.ts` sends a per-workspace `Content-Security-Policy: frame-ancestors` built from the allowed domains (exact host, any port; `'none'` when the list is empty), so browsers refuse to render the widget anywhere else. The host is reported by the page, so a script outside a browser can still claim an allowed domain and start a session; a public chat widget accepts that, and the CSP is what keeps the widget off other sites. The same goes for "snippet installed", which is recorded on the first session for an allowed domain.
  - Outside production (`NODE_ENV !== "production"`), `localhost` is allowed for every workspace in `widget.start`, `visitorProcedure` and the `frame-ancestors` policy without being stored (`lib/visitor/development-hosts.ts`), and it never marks the snippet installed.

---

## 7. Real time: PartyKit (Cloudflare PartyServer)

- **Source of truth for docs: [github.com/cloudflare/partykit](https://github.com/cloudflare/partykit)** (`packages/partyserver` and `packages/partysocket`). The old partykit.io docs are conceptually similar, but their package names, import paths and deployment (the PartyKit CLI instead of `wrangler`) are out of date.
- Server: `partyserver` on Cloudflare Workers + Durable Objects, deployed with `wrangler` from `apps/realtime`.
- Clients: `partysocket` in the dashboard and the widget.
- **Rooms:** two party classes, both with hibernation (`static options = { hibernate: true }`), and rooms named by id. `Conversation` (room = conversation id) carries messages, streamed agent text, typing indicators and state changes to the visitor and any owner viewing it. `Workspace` (room = workspace id) carries inbox updates and notifications to the owner only. URLs are `/parties/{conversation|workspace}/{id}`. The event types live in `packages/shared/src/realtime.ts`.
- **Connection security:** both the dashboard and the widget open sockets with a **realtime token** minted by Next.js: jose HS256 with `REALTIME_TOKEN_SECRET`, `aud: realtime`, 60 s expiry, used only to open the socket. `partysocket`'s async `query` fetches a fresh one on every reconnect. Owners get it from `realtime.getToken` (`ownerProcedure`, which first confirms a conversation belongs to their workspace), visitors from `widget.getRealtimeToken` (for the conversation the widget shows, their latest by default, after checking it's theirs). The Worker doesn't verify Neon Auth tokens: Neon Auth doesn't support custom claims, so its token can't carry `workspaceId`, and the Worker would need database access to map a user to a workspace or conversation.
- **Room checks:** `onBeforeConnect` verifies the token (missing, invalid, expired or wrong audience → 401) and its claims against the room: `workspace` only for an owner of that workspace, `conversation` only for the token's `conversationId` (otherwise 403). It then strips client-sent `x-marshaldesk-*` headers and sets trusted ones, which `onConnect` stores in the connection state.
- **Publishing:** the Next.js server POSTs one event per request to the room with `Authorization: Bearer ${REALTIME_PUBLISH_SECRET}`, a separate secret the Worker checks in constant time. The body is validated against the room's event schema and broadcast. Publishing never fails the user's write: it runs in `after()`, once the write has been saved and answered. Each POST is time-boxed to 2 s and retried twice (after 250 ms, then 1 s). A publish that still fails is logged, and clients recover it as described next.
- **Recovery from a failed publish:** Postgres is the source of truth, so a client that misses an event catches up from the API in one of four ways. Each refetch merges by message id, so receiving a message twice is harmless.
  - **Gap detection.** Every message has a per-conversation `seq` (1, 2, 3…), assigned in the same transaction that saves it. `message.created` carries that `seq`. A client that receives `seq` n + 2 while it holds n refetches that conversation's messages, so a later event exposes the one that was lost.
  - **Reconciliation.** While a conversation or the inbox is on screen and the tab is visible, the client refetches it every 30 seconds (TanStack Query `refetchInterval`). This catches a lost publish when no later event arrives to expose the gap, so the owner sees any saved message within about 30 seconds. The sources page does the same while any source is `uploaded` or `processing`, refetching the sources, the suggested questions and whether the agent has knowledge, so a lost `source.updated` or `knowledge.updated` can't leave a finished source showing as processing.
  - **Background notifications.** PRD D-6 needs a notification while the owner is on another tab, so the dashboard's inbox query also runs hidden (`refetchIntervalInBackground: true`), every 60 seconds because browsers slow timers in hidden tabs to about that. Notifications, the tab badge and the sound come from one place: any visitor message in a `waiting` or `human` conversation whose `seq` is above the last one notified for that conversation, whether it arrived by socket or by refetch. A lost publish is therefore announced within about a minute, and never twice.
  - **Return.** Clients refetch on socket reconnect and when the tab becomes visible again (`refetchOnWindowFocus`), including the source and knowledge queries.
  - Streamed agent text (`agent.chunk`) isn't recovered: the saved reply arrives as `message.created`, or through the paths above.
- **Client messages:** only typing may originate from clients, and only in a conversation room. The Worker relays it with the role from the token, never from the message. Everything else goes through oRPC.
- **Rule:** every message is saved to Postgres **before** it's published. PartyKit only delivers, and clients rebuild their state from the API when they reconnect.
- **Knowledge base events:** the workspace room also carries `source.updated`, `source.deleted` and `knowledge.updated` (suggested questions and whether the agent has knowledge), published by the web app and the `jobs` Neon Function with the same secret.
- **Development:** the dev Worker is deployed as `marshaldesk-realtime-dev` (`pnpm realtime:deploy:dev`) and `REALTIME_URL` / `NEXT_PUBLIC_REALTIME_HOST` point at it. The Worker validates events against `packages/shared/src/realtime.ts`, so redeploy it whenever those schemas change.

---

## 8. AI

- **Vercel AI SDK 7** (`ai@7`) for every model call: classification (structured output), answers (streaming), and suggested-question generation.
- **Neon AI Gateway** for every model call. Needs a Launch or Scale plan. Chat models go through `@neon/ai-sdk-provider` (`createNeon({ baseURL, apiKey })`; OpenAI models use the Responses API). Embeddings go through the gateway's OpenAI-compatible `/v1/embeddings` with `@ai-sdk/openai` 3.x (`createOpenAI({ baseURL: "<gateway>/v1" })`), because the Neon provider has no embedding models. One account limit of 200k tokens per minute covers both.
- **Models** (`packages/shared/src/agent.ts`). Every call pins its reasoning effort with `providerOptions.openai.reasoningEffort`, because the default is slow:

  | Use                                               | Model                                                        | Effort   |
  | ------------------------------------------------- | ------------------------------------------------------------ | -------- |
  | Classifier (`Output.object` with the four labels) | `gpt-5-4-nano`                                               | `none`   |
  | Off-topic refusals and small talk                 | `gpt-5-4-nano`                                               | `none`   |
  | Answers (streamed, with a `cannot_answer` tool)   | `gpt-5-6-terra`                                              | `none`   |
  | Image-only messages → text question (postponed)   | `gpt-5-6-terra`                                              | `none`   |
  | Suggested questions                               | `gpt-5-6-terra`                                              | `medium` |
  | Embeddings (chunks and queries)                   | `qwen3-embedding-0-6b`, 1024 dimensions, unit length, cosine | n/a      |

  Queries get Qwen's instruction prefix; chunks don't. No Gemini: through the Neon provider it goes via Chat Completions without structured output. Image input (PRD W-9, AI-6) is postponed until after v1. The image-only design below stays for when it ships.

- **Retrieval tuning:** top 5 chunks; the best must reach cosine similarity 0.5 or the question hands off with `no_relevant_knowledge`; once it does, the others at 0.4 or more join it as context. The last 10 visitor, agent and member messages go along as history, and follow-ups of six words or fewer are embedded both alone and together with the previous visitor question, keeping whichever retrieves the better match. Search selects the workspace's chunks first (a materialized CTE), then ranks them.
- **"Can't answer":** the answer model calls the `cannot_answer` tool instead of writing text, which hands off with `low_confidence`. Nothing is published until 40 characters have arrived, so a tool call after a short lead-in is never seen; anything streamed before a later tool call is dropped (`agent.done`) and never saved.
- **Image-only messages** (PRD AI-6, postponed with W-9): before retrieval, the answer model receives the image and returns `Output.object({ question: string | null })`, the support question the image shows, written in the visitor's language. `null` hands off with `low_confidence`. Otherwise the question is embedded and retrieved exactly like typed text, and the answer call gets the retrieved chunks, the question and the image. The prompt tells the model to take facts only from the chunks and to use the image only to understand what's being asked. The question read from the image is logged in that turn's `agent_turns` row.
- **Untrusted data:** each history message is its own `<message from="visitor|agent|team_member">` block with the author outside the body, and data can't open or close a block, so a visitor can't forge team member lines.
- **Streaming:** each `agent.chunk` carries the whole reply so far, batched (one publish in flight, at least 60 ms apart), so a client that joins mid-stream catches up. On success the reply is saved first and published as `message.created` with the streamed id, then `agent.done`; a discarded turn only publishes `agent.done`. The agent writes only while the conversation is `ai` and the visitor message it answers is still the conversation's newest message (`last_message_at`; checked before and every 300 ms during streaming, and again in the guarded save), so a take-over, hand-back or newer visitor message wins.
- **Execution:** the widget's `sendMessage` procedure saves the message and returns right away. The agent pipeline (classify, embed, retrieve, answer) starts as soon as the message is saved and is handed to Next.js's `after()`, within the 300-second `maxDuration` of the oRPC routes, and streams text chunks to the conversation's PartyKit room. The final message is saved to Postgres when streaming finishes. Every turn writes one `agent_turns` row (AI-11).

---

## 9. Background work: Neon Functions

One Neon Function, `jobs`, in `apps/functions`, declared in the root `neon.ts` (`@neon/config/v1`) together with its triggers, and deployed with `neon deploy` (`pnpm functions:deploy:dev` targets the `development` branch and reads its env, `FUNCTIONS_SECRET` plus the variables `neon env pull` writes, from the root `.env.local`). It runs on Node.js 24, imports `packages/db` as TypeScript source (bundled by the Neon CLI's esbuild; the pooled `DATABASE_URL` is injected), and routes by path:

| Route                       | Called by                                          | Auth                                                                                                                                                                                                                       |
| --------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/triggers/source-uploaded` | Storage trigger on `uploads`, prefix `workspaces/` | A Neon delivery checked with `parseTriggerDelivery` (`@neon/functions/triggers`: the `X-Neon-Trigger-Invocation-Id` header, which Neon strips from client requests, must match the body), or the bearer secret for replays |
| `/triggers/auto-close`      | Schedule trigger, `*/15 * * * *` UTC               | Same                                                                                                                                                                                                                       |
| `/ingest/text`              | Web app, from `after()`                            | `Authorization: Bearer ${FUNCTIONS_SECRET}`, compared in constant time                                                                                                                                                     |
| `/suggested-questions`      | Web app after a delete                             | Same                                                                                                                                                                                                                       |

Routes answer `202` and work in `waitUntil`. Triggers are at-least-once, so ingest is idempotent: every run claims the next `sources.revision`, reads the file or text after claiming, and swaps the chunks in one transaction only while its revision is still the latest. A storage event only carries the bucket and key, so the function parses the workspace and source ids from the key, checks the source row belongs to that workspace with that exact key, HEADs the object, and skips a pure duplicate by ETag. Status changes publish `source.updated`, and suggested questions publish `knowledge.updated`, to the workspace room. Frankfurt is a supported Functions region.

| Function            | Trigger                                                                         | Does                                                                                  |
| ------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Ingest              | Object Storage file-created trigger (text sources are sent directly by the app) | Parse → chunk → embed → save chunks and vectors → update the source's status          |
| Suggested questions | After any knowledge base change                                                 | Regenerate the workspace's four suggested questions                                   |
| Auto-close          | Schedule trigger, every 15 minutes                                              | Close open conversations with no messages for 24 hours, and publish the closed notice |

- **Auto-close** (built): the sweep lists open conversations whose `last_message_at` is over 24 hours old (`listIdleConversations`, the one cross-workspace read, ids only), then closes each with `closeIdleConversation(workspaceId, id, …)`: it locks the conversation row, re-checks that it is still open and idle, saves the closing notice as the next `system` message, and sets `closed`, `closed_at` and `last_message_at` in one transaction, so repeated or overlapping runs close each conversation once. Publishing the closed notice waits for realtime publishing (milestone 1); until then clients see it through the refetch paths in section 7. The stuck-source sweep joins this run with milestone 2.
- **PDF parsing:** `unpdf`. Markdown and TXT are read as-is.
- **Chunking:** a small custom splitter (by headings, then paragraphs, then sentences; about 800 tokens, estimated as characters ÷ 3.5, with about 100 tokens of overlap; each chunk starts with its heading path). No LangChain.
- **Failures** keep the previous version answering: a source that already has chunks stays `ready` with the readable reason in `error`; one without becomes `failed`. The 15-minute schedule also sweeps sources stuck in `uploaded` or `processing` for 15 minutes the same way, and an uploaded file whose source no longer exists is deleted.
- **DOCX** is deferred (PRD K-7).

---

## 10. Storage and uploads

- **Neon Object Storage** (S3-compatible) holds knowledge files and uploaded avatars, and later image attachments (PRD W-9, postponed).
- Uploads go **directly from the browser** using short-lived presigned URLs issued by an oRPC procedure, which enforces type and size first (10 MB).
- **Buckets:**
  - `profile-images` is **public-read**. It holds agent avatars (and later member photos), which the dashboard and widget load straight from the object's public URL: `${STORAGE_PUBLIC_BASE_URL}/profile-images/<key>`.
  - `uploads` is private and holds source files at `workspaces/<workspaceId>/sources/<sourceId>.<ext>` (attachments will use another prefix). `knowledge.createUpload` creates or reuses the source row first (same name, same source and key), then presigns a 5-minute PUT that signs `Content-Type` (derived from the extension) and `Content-Length`. On the development branch this bucket is inherited from the parent branch, so its CORS rule can only be changed there; the inherited rule already allows browser PUTs.
- **Agent avatars** are limited to **2 MB** (Jan's decision; the 10 MB in PRD L-3 applies to attachments and sources) and must be PNG, JPEG, WebP or GIF.
- **Avatar flow:**
  1. `createAvatarUpload` checks the declared type and size and generates the key on the server, under the workspace's prefix: `workspaces/<workspaceId>/agent-avatar/<uuid>.<ext>`. It returns a presigned PUT (valid for 2 minutes) that signs `Content-Type` and `Cache-Control: public, max-age=31536000, immutable`, which is safe because every upload gets a new key.
  2. The browser PUTs the file with exactly those headers.
  3. `confirmAvatarUpload` accepts only keys under the caller's own prefix, then HEAD-checks the stored object's real size and type. A presigned PUT can't limit size, so this is the actual 2 MB check. Rejected objects are deleted. On success it saves the key and only then deletes the previous avatar (a failed delete is logged and leaves an orphan).
  4. `removeAvatar` clears the key and deletes the object, and the widget falls back to the generated DiceBear avatar.
  - Uploads that are presigned but never confirmed are left in the bucket. That's acceptable for v1.
- **CORS** on `profile-images` (allowing PUT, GET and HEAD from `NEXT_PUBLIC_APP_URL`) is set by `pnpm --filter @marshaldesk/web storage:cors`. Pass extra origins as arguments. It's idempotent, so run it once per branch's storage and again whenever the app's origin changes.
- **SDK settings:** `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` with `forcePathStyle: true`, and `requestChecksumCalculation` and `responseChecksumValidation` set to `WHEN_REQUIRED`. Without that, the presigner signs a checksum of an empty body and every browser PUT fails.

---

## 11. Visitor details

- **Country and city:** `geolocation()` from `@vercel/functions`, which reads the location headers Vercel adds to every request. No geo-IP service, and the raw IP is never stored.
- **Timezone, local time and language:** sent by the widget from the browser, which is more accurate than IP-based guesses.
- **Device, browser and OS:** parsed from the user agent with `ua-parser-js`.

---

## 12. Tooling

- **TypeScript strict** in every package.
- **pnpm workspaces.** No Turborepo.
- **ESLint** (flat config, `eslint-config-next`) + **`eslint-config-prettier`**, and **Prettier** with `prettier-plugin-tailwindcss`. One shared config at the repo root.
- **No automated test suite in v1.** The manual checklist in the PRD (section 9) is the acceptance test. Run the type check before calling any change done, because end-to-end types are the main correctness signal.

---

## 13. Deployment and environments

| Target     | Deploys                                        | Tool                                                                           |
| ---------- | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| Vercel     | `apps/web`                                     | Vercel Git integration                                                         |
| Cloudflare | `apps/realtime`                                | `wrangler`                                                                     |
| Neon       | Database, auth, functions, storage, AI gateway | Neon CLI (`neon.ts` + `neon deploy` recommended, to confirm at implementation) |

- **Neon branches:** `development` and `production`. Migrations always hit `development` first.
- **Region:** Frankfurt preferred, Ohio is fine.
- **Google sign-in** in production needs our own Google app credentials, configured per Neon branch.

---

## 14. Versions and documentation sources

Your training data is likely out of date for these. Always check the linked source.

| Library                                     | Version                                 | Docs                                                                     | Watch out for                                                                                        |
| ------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Next.js                                     | 16                                      | [nextjs.org/docs](https://nextjs.org/docs)                               | App Router, `after()`                                                                                |
| oRPC                                        | **v2 beta** (`2.0.0-beta.x`, pin exact) | [orpc.dev](https://orpc.dev) ([llms.txt](https://orpc.dev/llms.txt))     | A plain install gives **v1**. Install with `@beta`. v1 docs live at v1.orpc.dev and are wrong for v2 |
| Prisma                                      | **8 release candidate**                 | [prisma.io/docs/orm/v8](https://www.prisma.io/docs/orm/v8)               | New architecture (contracts, new CLI). Prisma 7 knowledge doesn't carry over                         |
| Vercel AI SDK                               | 7                                       | [ai-sdk.dev/docs](https://ai-sdk.dev/docs)                               | v7 released Jun 25, 2026. v6 examples may not match                                                  |
| PartyServer                                 | latest                                  | [github.com/cloudflare/partykit](https://github.com/cloudflare/partykit) | Not partykit.io                                                                                      |
| Neon (Auth, Functions, Storage, AI Gateway) | GA since Sep 18, 2026                   | [neon.com/docs](https://neon.com/docs)                                   | `neon.ts` uses top-level `functions`, `buckets`, `triggers`; the Neon provider has no embeddings     |
| TanStack Query                              | 5                                       | [tanstack.com/query](https://tanstack.com/query)                         | Use it through `@orpc/tanstack-query`                                                                |

---

## 15. Deferred to implementation

1. ~~Models~~ Resolved: see section 8
2. ~~DOCX support~~ Resolved: deferred
3. ~~Whether magic links work with Neon's shared email sender~~ Resolved: magic links work on Neon's shared sender; verified Dec 8, 2026 (section 6)
4. DiceBear avatar style
5. ~~PartyServer details~~ Resolved: `Conversation` and `Workspace` party classes with hibernation, rooms named by id, sockets opened with short-lived Next-minted realtime tokens checked in `onBeforeConnect`, and publishing over HTTP with a separate secret (see section 7)
6. ~~How Prisma 8 connects to Neon on Vercel and in Neon Functions~~ Resolved: the same `postgres()` runtime over `pg` with the pooled `DATABASE_URL` in both; the Neon Function bundles `packages/db` as TypeScript source. pgvector comes from `@prisma/orm-extension-pgvector` 8.0.0-rc.13, registered in `prisma.config.ts` and the client; the HNSW index is hand-written in the migration
7. ~~The embed script's bundler~~ Resolved: esbuild (see section 2). It is a single, fast devDependency with no config, and the loader is one small vanilla TypeScript file
8. ~~Whether to use `neon.ts` + `neon deploy`~~ Resolved: yes, for the `jobs` function and its triggers (section 9)
