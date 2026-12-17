# Next.js on Unkey

A Next.js 16 app that runs as a real server on Unkey.

This is a small Next.js 16 App Router app. Unkey detects Node and Next.js and builds it automatically, then runs `npm start` (`next start`). The server stays warm behind a gateway on an `unkey.app` domain. Use it as a starting point for a full-stack app, a dashboard, or a marketing site with server-side logic.

- `GET /` returns a response rendered by the server
- `GET /healthz` returns `{"status":"ok"}` with a 200, for Unkey's health check
- `npm start` listens on `0.0.0.0` and the port in `PORT`. Unkey sets `PORT` to 8080
- CI on every push: lint, typecheck, tests, a production build, and a smoke test of `/`, `/healthz`, and a `/_next/static` asset

## Deploy to Unkey

You need an Unkey workspace with a Compute plan.

[Fork this repository](https://github.com/unkey-templates/nextjs/fork), then in the [Unkey dashboard](https://app.unkey.com) connect the fork to an app and deploy. Unkey detects Node and Next.js and builds automatically.

That's it. When the deployment reaches `ready`, the deployment page shows your `unkey.app` domain. Every push to `main` ships to production, and every other branch gets a preview deployment.

Prefer the terminal? The same thing with [Unkey CLI](https://www.unkey.com/docs/platform/cli/install) 2.1.1:

```bash
npm install -g unkey@2.1.1
unkey login

# Once per workspace: prints a URL to install the Unkey GitHub App on your account or org.
unkey github install

unkey projects create --name="Next.js" --slug=nextjs

unkey apps create --project <project> --name web --slug web \
  --git='{"repository":"<owner>/<repo>","defaultBranch":"main"}'

unkey environments settings update --project <project> --app web --environment production \
  --healthcheck='{"method":"GET","path":"/healthz"}'

unkey environments settings update --project <project> --app web --environment preview \
  --healthcheck='{"method":"GET","path":"/healthz"}'

unkey deployments create --project <project> --app web --environment production
```

## Run it locally

Needs Node.js 26.15.0 (see `.nvmrc` and `engines.node`).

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
npm run build      # next build
PORT=8080 npm start
```

With the server up, these must return 200. The last one is a `/_next/static` URL taken from the HTML of `/`:

```bash
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8080/healthz
asset="$(curl -fsS http://127.0.0.1:8080/ | grep -oE '/_next/static/[^" ]+' | head -n 1)"
curl -fsS -o /dev/null -w '%{http_code}\n' "http://127.0.0.1:8080${asset}"
```

## Environment variables

| Variable | What it does | Default |
| --- | --- | --- |
| `PORT` | Port `next start` listens on. Unkey sets it. | `3000` |
| `UNKEY_REGION` | Region the instance runs in. Set by Unkey, shown on `/`. | `local` |
| `UNKEY_DEPLOYMENT_ID` | ID of the running deployment. Set by Unkey. | unset |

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
├── .nvmrc                 # Node 26.15.0, also read by Railpack
├── next.config.ts
├── package.json           # engines.node and the start script
└── .github/workflows/ci.yml
```

## How it works

`next build` writes the server and the static assets under `.next`. `npm start` runs `next start -H 0.0.0.0 -p ${PORT:-3000}`, which serves pages, route handlers, `.next/static`, and `public`. Unkey detects Node and Next.js, runs the `build` script, then runs the `start` script with `PORT` set. The page at `/` is `force-dynamic`, so a response proves a live server answered.

## For coding agents

Start with [unkey.com/agents](https://unkey.com/agents) for how to connect to Unkey over MCP or the CLI. Everything below runs without an Unkey credential unless it says otherwise.

**Set up and check the code.** Run from the repository root. Every command must exit 0.

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build
```

**Check the server the way Unkey runs it.** Build, start with `PORT=8080`, then curl `/`, `/healthz`, and one `/_next/static` URL from the HTML of `/`. Each response must be 200.

```bash
npm run build
PORT=8080 npm start
```

```bash
curl -fsS -o /dev/null -w 'GET / %{http_code}\n' http://127.0.0.1:8080/
curl -fsS -o /dev/null -w 'GET /healthz %{http_code}\n' http://127.0.0.1:8080/healthz
asset="$(curl -fsS http://127.0.0.1:8080/ | grep -oE '/_next/static/[^" ]+' | head -n 1)"
curl -fsS -o /dev/null -w "GET ${asset} %{http_code}\n" "http://127.0.0.1:8080${asset}"
```

**Deploy.** Needs Unkey CLI 2.1.1 and a CLI session from `unkey login`. The login is OAuth in the browser, so a human has to approve it: run `unkey login --no-browser`, hand them the printed URL, and wait for `Signed in.`. Then confirm the workspace before you deploy:

```bash
unkey whoami
unkey workspace list    # if you have more than one, pick it with: unkey workspace switch <workspace-id>
```

Then connect the repo to an app, set the health check on production and preview, and deploy. Unkey detects Node and Next.js and builds automatically.

```bash
# Once per workspace: prints a URL to install the Unkey GitHub App on your account or org.
unkey github install

unkey projects create --name="Next.js" --slug=nextjs

unkey apps create --project <project> --name web --slug web \
  --git='{"repository":"<owner>/<repo>","defaultBranch":"main"}'

unkey environments settings update --project <project> --app web --environment production \
  --healthcheck='{"method":"GET","path":"/healthz"}'

unkey environments settings update --project <project> --app web --environment preview \
  --healthcheck='{"method":"GET","path":"/healthz"}'

unkey deployments create --project <project> --app web --environment production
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

**Rules for changes.** Keep `GET /healthz` cheap and returning 200. Keep `npm start` listening on `0.0.0.0` and `PORT`. Run the check commands above before you open a pull request.

## Learn more

- [Unkey compute docs](https://www.unkey.com/docs/compute)
- [Health checks](https://www.unkey.com/docs/compute/configure/health-checks)
- [Environment variables](https://www.unkey.com/docs/compute/configure/environment-variables)
- [Unkey for agents](https://unkey.com/agents)

## License

MIT
