![The Boards live demo: a kanban board for the Northwind workspace](docs/screenshot.png)

Live demo: [https://nextjs.unkeytemplates.com](https://nextjs.unkeytemplates.com). It opens on an interactive board, no account needed.

# Boards

Boards is a team project and issue tracker. A person signs up with email and password, creates a workspace, and invites teammates as owners or members. Inside a workspace, projects each have a kanban board with Backlog, In progress, In review, and Done. Opening a task shows the title, description, priority, status, assignee, labels, and comments. The workspace activity feed records creates, status moves, comments, and new members.

## What you can do

- Create an account and sign in with Better Auth (email and password).
- Create and switch workspaces. The creator is the owner. Owners can add members.
- Create projects, then add tasks and move them across the four columns.
- Open a task in a drawer or on its own page, edit it, and leave comments.
- Read the workspace activity feed.
- Toggle light and dark mode.

## Live demo

`/` and `/demo` open a sample Northwind workspace that anyone can use without signing in. You can drag cards, edit tasks, comment, and add tasks. It runs on the same board and drawer components as the real app, but keeps its state in the browser tab: it never reads or writes the database, and a refresh starts it over. The product page is at `/about`.

The sample data is in `src/db/demo-board.ts`, which `npm run db:seed` also uses. To open your own page at `/` instead, replace `src/app/page.tsx`.

`/healthz` returns HTTP 200 JSON. When `DATABASE_URL` is set it checks the database and reports `connected` or `unreachable`. When the variable is absent it reports `not_configured`. It stays 200 either way, because the Unkey health check should test that the process is up rather than that its dependencies are.

## Deploy on Unkey

Boards is a Next.js app with no Dockerfile. Unkey's automatic build, which the dashboard calls Automatic (no Dockerfile), detects the Node toolchain from the repository root, runs `npm run build`, and starts the app with `npm start` (`next start -H 0.0.0.0 -p ${PORT:-3000}`). Unkey sets `PORT` to 8080. Leave the Dockerfile unset.

The build does not open a database connection, so it succeeds before you have attached PlanetScale. `DATABASE_URL` is only read when a request comes in.

You need an Unkey workspace with a Compute plan and Unkey CLI 2.1.1 (`.unkey-cli-version`).

```bash
npm install -g unkey@2.1.1
unkey login

# Once per workspace: prints a URL to install the Unkey GitHub App.
unkey github install

unkey projects create --name="Boards" --slug=boards

unkey apps create --project=boards --name=Boards --slug=boards \
  --git='{"repository":"<owner>/<repo>","defaultBranch":"main"}'
```

`unkey login` is OAuth in the browser. If you are driving the CLI from an agent, run `unkey login --no-browser`, open the printed URL, and wait until it says you are signed in. If you have more than one workspace, pick it with `unkey workspace switch <workspace-id>`.

### PlanetScale Postgres

Connect PlanetScale in the Unkey dashboard, add the database to the project, and connect each environment to its own branch: production to `main`, preview to `preview`. Under **Advanced options**, set **Read-write URL** to `DATABASE_URL` (pooled, PgBouncer port 6432) and **Unpooled URL** to `DATABASE_UNPOOLED_URL` (direct, port 5432). Production and preview use the same names and point at different branches. Production has no deployment yet, so the button says **Connect**, and the first deployment below gets the database.

Also set these yourself, per environment, on the app's **Environment variables** page or with `unkey environments variables set`. Mark `BETTER_AUTH_SECRET` as sensitive.

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Session signing secret, at least 32 characters. Generate one with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | Public URL of that environment, including `https://`. |

Unkey hostnames are `<project>-<app>-<workspace>.unkey.app` for production and `<project>-<app>-preview-<workspace>.unkey.app` for the preview environment. Better Auth trusts only the origin in `BETTER_AUTH_URL`, so on preview, sign-in works on that environment hostname, not on branch or commit hostnames.

The app reads `DATABASE_URL` for runtime queries and disables prepared statements so PgBouncer transaction pooling works. Migrations read `DATABASE_UNPOOLED_URL`, then `DATABASE_URL` if the unpooled URL is unset.

Unkey deployment credentials cannot run DDL. Boards does not migrate on startup and does not migrate during `npm run build`. From your machine, with your own PlanetScale credential, apply the SQL in `drizzle/` before the first deployment. Set the URLs explicitly, or the scripts fall back to your local `.env`:

```bash
DATABASE_UNPOOLED_URL="postgres://..." npm run db:migrate
DATABASE_URL="postgres://..." DATABASE_UNPOOLED_URL="postgres://..." npm run db:seed
```

`npm run db:seed` is idempotent. It creates the Northwind demo workspace if needed and refreshes its projects, tasks, labels, comments, and activity. Demo sign-in: `avery@northwind.dev` / `northwind-demo`. The sign-in page shows this login when the database has the seeded account, so do not seed a database that holds real data.

### Health check and deploy

Set the health check on production and preview, then deploy. `deployments create` returns a deployment id while the build keeps running. Poll until `status` is `ready`.

```bash
for env in production preview; do
  unkey environments settings update --project=boards --app=boards --environment=$env \
    --healthcheck='{"method":"GET","path":"/healthz"}'
done

unkey deployments create --project=boards --app=boards --environment=production

unkey deployments get --deployment-id=<deployment-id> --json
```

When the deployment is ready, the domains are on that payload. These should both exit 0:

```bash
unkey healthcheck https://<your-domain>/
unkey healthcheck https://<your-domain>/healthz
```

A push to the connected repository can also deploy when auto-deploy is on for that environment. Settings apply to the next deployment.

## Local development

Node.js 26.15.1 (see `.nvmrc` and `engines.node`).

```bash
docker compose up -d
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

`docker-compose.yml` is only for local Postgres. It is not how the app is deployed.

Open http://127.0.0.1:3000. After seeding, sign in as `avery@northwind.dev` with password `northwind-demo`.

## Environment variables

| Variable | Required | Used for |
| --- | --- | --- |
| `DATABASE_URL` | Runtime | Pooled Postgres URL. The app sets `prepare: false` for PgBouncer. |
| `DATABASE_UNPOOLED_URL` | Migrations | Direct Postgres URL. Falls back to `DATABASE_URL`. |
| `BETTER_AUTH_SECRET` | Yes | Better Auth secret. |
| `BETTER_AUTH_URL` | Yes | Public base URL, also used for canonical links and social images. Use `https://` in production so cookies are marked Secure. |
| `PORT` | Platform | Port passed to `next start`. Defaults to 3000. |

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server. |
| `npm run build` | Production build. Does not read the database or touch the schema. |
| `npm start` | `next start -H 0.0.0.0 -p ${PORT:-3000}`. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | `next typegen` and `tsc --noEmit`. |
| `npm test` | Vitest unit and Postgres integration tests. |
| `npm run test:e2e` | Playwright against a running app. |
| `npm run db:generate` | Create a new SQL migration from the Drizzle schema. |
| `npm run db:migrate` | Apply `drizzle/` with drizzle-kit. |
| `npm run db:seed` | Load idempotent demo data. |

## Project structure

```
src/app/                  App Router pages, /healthz, /api/auth/[...all]
src/app/opengraph-image.tsx
src/components/           UI, kanban, task drawer, dialogs, public demo
src/db/                   Drizzle client, schema, queries, seed
src/lib/                  Better Auth, Zod validators, server actions
drizzle/                  SQL migrations generated by drizzle-kit
e2e/                      Playwright tests
docs/screenshot.png       Live demo board at 1280x800
```

Auth tables (`user`, `session`, `account`, `verification`) come from Better Auth's Drizzle schema. Workspace, project, task, label, comment, and activity tables are the Boards model. Server actions validate input with Zod and check workspace membership before writing.

## Tests

GitHub Actions starts Postgres, runs `npm run db:migrate` and `npm run db:seed`, then lint, typecheck, Vitest, `next build`, and Playwright. The browser tests sign up, create a workspace, project, and task, move the task, add a comment, use the public demo and the demo login, and check that `/healthz` and `/_next/static/*` return 200.

## Coding agents

Agents working in this repo should read [AGENTS.md](AGENTS.md). For Unkey agent workflows, start at [https://unkey.com/agents](https://unkey.com/agents).
