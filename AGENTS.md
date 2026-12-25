<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Boards

Boards is a Next.js 16 App Router app (React 19, TypeScript strict, Tailwind CSS, shadcn/ui) for workspaces, projects, a four-column kanban, task details, and an activity feed.

## Rules for this repo

- Authentication is Better Auth with the Drizzle adapter. Do not add homemade password hashing or session cookies. Seed users with `hashPassword` from `better-auth/crypto`.
- Runtime queries use `DATABASE_URL` through `postgres` with `prepare: false` (PgBouncer on port 6432). Migrations use `DATABASE_UNPOOLED_URL` or `DATABASE_URL` via `drizzle.config.ts`.
- Do not run migrations on startup, in instrumentation, or during `npm run build`. Users apply `drizzle/` with `npm run db:migrate` using their own PlanetScale credential.
- Do not add a Dockerfile, `.dockerignore`, or `output: "standalone"`. `npm start` must stay `next start -H 0.0.0.0 -p ${PORT:-3000}`.
- Mutations go through Zod-validated server actions in `src/lib/actions` and must check workspace membership and role.
- `/` and `/demo` are a public demo with in-browser state (`src/lib/demo-state.ts`). Keep them free of database access and server actions. The demo and the real board share `board-columns.tsx`, `task-detail-form.tsx`, and `new-task-dialog.tsx`, so put UI changes there and data access in the wrappers.
- Keep route-level `loading.tsx`, `error.tsx`, and `not-found.tsx` in place. Keep `app/opengraph-image.tsx` on `ImageResponse`.
- Node is pinned to 26.15.1 in `engines.node` and `.nvmrc`.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Vitest integration tests and Playwright need `DATABASE_URL` and a migrated Postgres database. Playwright expects the app on `http://127.0.0.1:8080` with `BETTER_AUTH_URL` set to that origin when it starts `npm start`.

For Unkey agent workflows, start at https://unkey.com/agents. Deploy with Unkey CLI 2.1.1 (`.unkey-cli-version`): `unkey login`, `unkey github install`, `unkey projects create`, `unkey apps create`, `unkey environments settings update` (health check `GET /healthz` on production and preview). Before `unkey deployments create`, ask the operator to connect PlanetScale in the dashboard with `DATABASE_URL` and `DATABASE_UNPOOLED_URL`, set `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` per environment, and run `npm run db:migrate` with their own PlanetScale credential. Then run `unkey deployments create`. Poll `unkey deployments get` until `status` is `ready`. Confirm with `unkey healthcheck` on `/` and `/healthz`.
