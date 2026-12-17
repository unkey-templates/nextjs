# Next.js on Unkey

A Next.js 16 app that runs as a real server on Unkey.

This is a small Next.js 16 App Router app built in standalone mode, so `next build` produces one `server.js` that serves pages, route handlers and server actions. Unkey runs that server in a container, keeps it warm, and puts it behind a gateway on an `unkey.app` domain. Use it as a starting point for a full-stack app, a dashboard, or a marketing site with server-side logic.

- `GET /` returns a response rendered by the server
- `GET /healthz` returns `{"status":"ok"}` with a 200, for Unkey's health check
- Listens on `0.0.0.0` and the port in `PORT`. Unkey sets `PORT` to 8080 by default
- Dockerfile at the root, so the image you test locally is the image Unkey runs
- CI on every push: lint, typecheck, tests, Docker build, and a container smoke test

## Deploy to Unkey

You need an Unkey workspace with a Compute plan.

[Fork this repository](https://github.com/unkey-templates/nextjs/fork), then in the [Unkey dashboard](https://app.unkey.com) open **Projects** > **Create project** > **GitHub repository**, pick your fork, set **Dockerfile** to `Dockerfile`, and choose **Deploy**.

That's it. When the deployment reaches `ready`, the deployment page shows your `unkey.app` domain. Every push to `main` ships to production, and every other branch gets a preview deployment.

Prefer the terminal? The same thing with [Unkey CLI](https://www.unkey.com/docs/platform/cli/install) 2.1.1:

```bash
npm install -g unkey@2.1.1
unkey login

# Once per workspace: prints a URL to install the Unkey GitHub App on your account or org.
unkey github install

unkey projects create --name="Next.js" --slug=nextjs
unkey apps create --project=nextjs --name=Web --slug=web \
  --git='{"repository":"<your-github-user>/nextjs","defaultBranch":"main"}'

for env in production preview; do
  unkey environments settings update --project=nextjs --app=web --environment=$env \
    --dockerfile=Dockerfile --healthcheck='{"method":"GET","path":"/healthz"}'
done

unkey deployments create --project=nextjs --app=web --environment=production
```

## Run it locally

Needs Node.js 26 (see `.nvmrc`).

```bash
npm install
npm run dev
```

Then, in another terminal:

```bash
curl -s http://localhost:3000/healthz
```

```text
{"status":"ok"}
```

Open http://localhost:3000 in a browser to see the server-rendered page with the region and render time.

Run the same checks CI runs:

```bash
npm run lint       # ESLint with the Next.js core-web-vitals and TypeScript rules
npm run typecheck  # next typegen, then tsc --noEmit (strict)
npm test           # Vitest
npm run build      # next build (standalone output)
```

## Environment variables

| Variable | What it does | Default |
| --- | --- | --- |
| `PORT` | Port the server listens on. Unkey sets it. | `8080` in the container, `3000` in `npm run dev` |
| `UNKEY_REGION` | Region the instance runs in. Set by Unkey, shown on `/`. | `local` |
| `UNKEY_DEPLOYMENT_ID` | ID of the running deployment. Set by Unkey. | unset |
| `HOSTNAME` | Set to `0.0.0.0` in the Dockerfile so the standalone server accepts traffic from the gateway. | `0.0.0.0` |

Add your own variables per environment in the dashboard under **App settings** > **Environments**, or with `unkey environments variables`. Mark secrets as sensitive so they're write-only.

## Project structure

```text
.
├── app/
│   ├── healthz/route.ts   # GET /healthz, the health check Unkey probes
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx           # GET /, rendered on every request
├── lib/runtime.ts         # reads UNKEY_REGION and UNKEY_DEPLOYMENT_ID
├── test/                  # Vitest tests
├── scripts/smoke.sh       # builds the image, runs it, checks / and /healthz
├── Dockerfile             # multi-stage, standalone output, runs as the node user
├── next.config.ts         # output: "standalone"
└── .github/workflows/ci.yml
```

## How it works

`output: "standalone"` makes `next build` trace the files the server imports and copy them into `.next/standalone`. The Dockerfile copies only that folder, `.next/static` and `public` into a Node 26 Alpine image and runs `node server.js` as the `node` user. The page at `/` is `force-dynamic`, so a response proves a live server answered.

## For coding agents

Start with [unkey.com/agents](https://unkey.com/agents) for how to connect to Unkey over MCP or the CLI. Everything below runs without an Unkey credential unless it says otherwise.

**Set up and check the code.** Run from the repository root. Every command must exit 0.

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build
```

**Check the container the way Unkey runs it.** Needs Docker. Prints `OK   / 200` and `OK   /healthz 200`, or exits non-zero with the container logs.

```bash
./scripts/smoke.sh
```

**Deploy.** Needs Unkey CLI 2.1.1 and a CLI session from `unkey login`. The login is OAuth in the browser, so a human has to approve it: run `unkey login --no-browser`, hand them the printed URL, and wait for `Signed in.`. Then confirm the workspace before you deploy:

```bash
unkey whoami
unkey workspace list    # if you have more than one, pick it with: unkey workspace switch <workspace-id>
```

Then:

```bash
# Once per workspace: prints a URL to install the Unkey GitHub App on your account or org.
unkey github install

unkey projects create --name="Next.js" --slug=nextjs
unkey apps create --project=nextjs --name=Web --slug=web \
  --git='{"repository":"<your-github-user>/nextjs","defaultBranch":"main"}'

for env in production preview; do
  unkey environments settings update --project=nextjs --app=web --environment=$env \
    --dockerfile=Dockerfile --healthcheck='{"method":"GET","path":"/healthz"}'
done

unkey deployments create --project=nextjs --app=web --environment=production
```

`deployments create` returns a deployment ID straight away. Poll it until `status` is `ready` (or `failed`, `cancelled`, `stopped`, `superseded`, `skipped`):

```bash
unkey deployments get --deployment-id=<deployment-id> --json
```

**Verify.** Success means both of these exit 0. The deployment page and `deployments get` list the domains.

```bash
unkey healthcheck https://<your-domain>.unkey.app/
unkey healthcheck https://<your-domain>.unkey.app/healthz
```

**Rules for changes.** Keep `GET /healthz` cheap and returning 200. Keep listening on `0.0.0.0` and `PORT`. Keep the Dockerfile at the repository root. Run the check commands above before you open a pull request.

## Learn more

- [Unkey compute docs](https://www.unkey.com/docs/compute)
- [Health checks](https://www.unkey.com/docs/compute/configure/health-checks)
- [Environment variables](https://www.unkey.com/docs/compute/configure/environment-variables)
- [Unkey for agents](https://unkey.com/agents)

## License

MIT
