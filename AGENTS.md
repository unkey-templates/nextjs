# Agent instructions

This repository is the Unkey Next.js template. The full guide for agents is the "For coding agents" section of [README.md](./README.md). The short version:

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
