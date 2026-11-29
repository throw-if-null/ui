# Deploy Storybook to Coolify Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every push to `main` that passes CI builds a Storybook image, pushes it to GHCR, and has
Coolify deploy it to `https://ui.appsandtools.work`, with secrets read from Proton Pass.

**Architecture:** The CI `check` job hands its `storybook-static/` build to a `deploy` job. The
`deploy` job wraps it in a Caddy image, tests the image, pushes it as `sha-<hash>` and `main`, and
runs `deploy/deploy.sh` under `pass-cli run`. The script calls Coolify's deploy endpoint and polls
the live `/version.txt`. A manual `rollback.yml` points `main` at an older `sha-` tag and runs the
same script.

**Tech Stack:** GitHub Actions, Docker/Podman, Caddy, Proton Pass CLI, Coolify API, Bash, `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-29-coolify-deploy-design.md`

## Global Constraints

- Image `ghcr.io/throw-if-null/ui-storybook`. Tags: `main` and `sha-<full 40-character commit hash>`.
- Site `https://ui.appsandtools.work`. Coolify API `https://app.coolify.io/api/v1`. App `tin-ui`,
  UUID `isbxr0yvvxmjiac9veiaf5dh`.
- Coolify token reference: `pass://throw-if-null/ui-coolify-deploy-token/password`.
- The only GitHub secret is `PROTON_PASS_PERSONAL_ACCESS_TOKEN`. GHCR pushes use `GITHUB_TOKEN`.
- No secret value in a committed file, a command-line argument, or log output.
- Pinned: `caddy:2.11.9-alpine`, `pass-cli` `2.7.1`, `protonpass/install-cli-action@v1.1.0`. Reuse
  the action versions already in `ci.yml` (`checkout@v7`, `setup-node@v7`) plus
  `upload-artifact@v7`, `download-artifact@v8`; Node 24.
- No new npm dependencies (a new dependency is a human decision under Coral). Tests use `node:test`.
- No changeset: the package contract and styles do not change.
- Follow the haddock `doc-maintenance` skill for comments, docs, commit messages.

## Review Focus

1. Proton token expired or missing: the job must fail before `:main` moves, so Coolify never picks
   up an image that was not deployed. Pinned by step order in Task 3 (login before push).
2. The site answers `/version.txt` with an HTML page (Coolify or proxy error page) instead of a
   hash: the deploy must keep polling and fail at the timeout, not pass. Pinned by
   `deploy-fails-when-site-never-serves-hash` (Task 2).
3. `version.txt` ends with a newline: the deploy must still match. Pinned by
   `deploy-succeeds-when-site-serves-hash` (Task 2).
4. A failure path prints the Coolify token: never. Pinned by `deploy-never-prints-token` (Task 2).
5. Storybook loads stories from `/iframe.html?id=…`: the image must answer it with 200, no redirect.
   Pinned by `image-serves-story-frame` (Task 1).

---

### Task 1: Storybook image

**Files:**
- Create: `deploy/Dockerfile`, `deploy/Caddyfile`, `.dockerignore`
- Test: `deploy/image.test.mjs`

**Interfaces:**
- Produces: an image built with `docker build -f deploy/Dockerfile -t <tag> .` from the repo root,
  after `storybook-static/version.txt` holds the commit hash. It serves HTTP on port 80.
- Produces: `node --test deploy/image.test.mjs`, configured by environment:
  `IMAGE_UNDER_TEST` (required), `EXPECTED_VERSION` (required), `CONTAINER_CLI` (default `docker`;
  `podman` locally).

- [ ] **Step 1: Write the failing tests** in `deploy/image.test.mjs`

  Header comment: `Feature: Storybook image. Boundary: HTTP on the container's port 80.` A `before`
  hook runs `$CONTAINER_CLI run -d -p 127.0.0.1::80 $IMAGE_UNDER_TEST`, reads the host port with
  `$CONTAINER_CLI port <id> 80`, and retries `GET /` until it answers (10 s limit). An `after` hook
  removes the container. Each test name is the criterion:

  ```js
  test('image-serves-storybook', async () => {
    const res = await fetch(`${base}/`)
    assert.equal(res.status, 200)
    assert.match(await res.text(), /Storybook/)
  })
  test('image-serves-story-frame', async () => {
    const res = await fetch(`${base}/iframe.html?id=components-button--primary`, { redirect: 'manual' })
    assert.equal(res.status, 200)
    assert.match(res.headers.get('content-type'), /text\/html/)
  })
  test('image-serves-version', async () => {
    const res = await fetch(`${base}/version.txt`)
    assert.equal(res.status, 200)
    assert.equal((await res.text()).trim(), process.env.EXPECTED_VERSION)
  })
  test('image-returns-404-for-missing-path', async () => {
    assert.equal((await fetch(`${base}/does-not-exist`)).status, 404)
  })
  ```

- [ ] **Step 2: Run to verify it fails**

  Run: `IMAGE_UNDER_TEST=localhost/ui-storybook:test EXPECTED_VERSION=0000000000000000000000000000000000000000 CONTAINER_CLI=podman node --test deploy/image.test.mjs`
  Expected: FAIL in `before`, because the image does not exist.

- [ ] **Step 3: Implement the image**

  - `deploy/Caddyfile`: global `{ admin off }`; site `:80` with `root * /srv` and `file_server`.
  - `deploy/Dockerfile`: `FROM caddy:2.11.9-alpine`; `LABEL org.opencontainers.image.source=https://github.com/throw-if-null/ui`
    (links the GHCR package to the repo so `GITHUB_TOKEN` can push it); copy `deploy/Caddyfile` to
    `/etc/caddy/Caddyfile` and `storybook-static/` to `/srv`.
  - `.dockerignore`: exclude everything except `storybook-static` and `deploy/Caddyfile`, so
    `node_modules` stays out of the build context.

- [ ] **Step 4: Run to verify it passes**

  Run: `npm run build-storybook && echo 0000000000000000000000000000000000000000 > storybook-static/version.txt && podman build -f deploy/Dockerfile -t localhost/ui-storybook:test . && IMAGE_UNDER_TEST=localhost/ui-storybook:test EXPECTED_VERSION=0000000000000000000000000000000000000000 CONTAINER_CLI=podman node --test deploy/image.test.mjs`
  Expected: 4 tests pass.

- [ ] **Step 5: Commit** `deploy/Dockerfile deploy/Caddyfile .dockerignore deploy/image.test.mjs`
  with message `Add the Storybook image for Coolify`.

### Task 2: Deploy script and environment file

**Files:**
- Create: `deploy/deploy.sh` (executable), `deploy/.env.production`
- Test: `deploy/deploy.test.mjs`
- Modify: `package.json` (script `"test:deploy": "node --test deploy/deploy.test.mjs"`), `AGENTS.md`
  (Layout: add `deploy/`; Commands: add `npm run test:deploy`)

**Interfaces:**
- Produces: `deploy/deploy.sh <commit hash>`.
  - Reads `COOLIFY_API_URL`, `COOLIFY_APP_UUID`, `COOLIFY_API_TOKEN`, `SITE_URL`; optional
    `DEPLOY_TIMEOUT_SECONDS` (default `300`), `DEPLOY_POLL_INTERVAL_SECONDS` (default `5`).
  - Exit `0`: the site serves the hash. Exit `1`: Coolify rejected the deploy, or the timeout
    passed. Exit `2`: invalid argument or missing variable; no request sent.
- Produces: `deploy/.env.production` with exactly the five lines from the spec's "Environment file"
  section, with `COOLIFY_APP_UUID=isbxr0yvvxmjiac9veiaf5dh`.

- [ ] **Step 1: Write the failing tests** in `deploy/deploy.test.mjs`

  Header comment: `Feature: deploy. Boundary: the command deploy/deploy.sh <hash> and its environment; the outcome is the exit code, the output, and the requests Coolify and the site receive.`
  One in-process `node:http` stub plays both servers. It records each request (method, URL,
  `authorization` header) and is configured per test: the status for `POST /api/v1/deploy`, and a
  function from poll count to the `/version.txt` body. Spawn the script with
  `COOLIFY_API_URL=<stub>/api/v1`, `COOLIFY_APP_UUID=test-uuid`, `COOLIFY_API_TOKEN=test-token-123`,
  `SITE_URL=<stub>`, `DEPLOY_TIMEOUT_SECONDS=3`, `DEPLOY_POLL_INTERVAL_SECONDS=1`. `HASH` is a fixed
  40-character hex string.

  ```js
  test('deploy-succeeds-when-site-serves-hash', async () => {
    // Given Coolify answers 200 and the site serves an old hash first, then `${HASH}\n`
    const r = await runDeploy([HASH], { deployStatus: 200, version: n => (n < 2 ? OLD : `${HASH}\n`) })
    assert.equal(r.code, 0)
    const deploys = r.requests.filter(q => q.method === 'POST')
    assert.equal(deploys.length, 1)
    assert.equal(deploys[0].url, '/api/v1/deploy?uuid=test-uuid')
    assert.equal(deploys[0].authorization, 'Bearer test-token-123')
  })
  test('deploy-fails-when-coolify-rejects', async () => {
    const r = await runDeploy([HASH], { deployStatus: 401, version: () => HASH })
    assert.equal(r.code, 1)
    assert.match(r.stderr, /401/)
    assert.equal(r.requests.filter(q => q.url.startsWith('/version.txt')).length, 0)
  })
  test('deploy-fails-when-site-never-serves-hash', async () => {
    const r = await runDeploy([HASH], { deployStatus: 200, version: () => '<html>Bad Gateway</html>' })
    assert.equal(r.code, 1)
    assert.match(r.stderr, /version\.txt/)
  })
  test('deploy-rejects-invalid-hash', async () => {
    for (const args of [[], ['abc123']]) {
      const r = await runDeploy(args, { deployStatus: 200, version: () => HASH })
      assert.equal(r.code, 2)
      assert.equal(r.requests.length, 0)
    }
  })
  test('deploy-rejects-missing-config', async () => {
    const r = await runDeploy([HASH], { deployStatus: 200, version: () => HASH, unset: ['COOLIFY_API_TOKEN'] })
    assert.equal(r.code, 2)
    assert.match(r.stderr, /COOLIFY_API_TOKEN/)
    assert.equal(r.requests.length, 0)
  })
  test('deploy-never-prints-token', async () => {
    for (const opts of [{ deployStatus: 401 }, { deployStatus: 200, version: () => OLD }]) {
      const r = await runDeploy([HASH], { version: () => OLD, ...opts })
      assert.doesNotMatch(r.stdout + r.stderr, /test-token-123/)
    }
  })
  ```

- [ ] **Step 2: Run to verify it fails**

  Run: `npm run test:deploy`
  Expected: FAIL, because `deploy/deploy.sh` does not exist.

- [ ] **Step 3: Implement `deploy/deploy.sh`**

  Bash with `set -euo pipefail`. Validate the argument against `^[0-9a-f]{40}$` and each required
  variable before any request. Messages go to stderr.
  - Deploy: `POST "$COOLIFY_API_URL/deploy?uuid=$COOLIFY_APP_UUID"`. Pass the header on stdin
    (`printf 'Authorization: Bearer %s\n' "$COOLIFY_API_TOKEN" | curl -H @- …`) to keep the token
    out of the process list. On a non-2xx status, print the status and exit `1`.
  - Poll: `GET "$SITE_URL/version.txt?t=<epoch>"` (the query string bypasses caches) every interval
    until the trimmed body equals the hash. At the timeout, print the URL and the last body (cut to
    80 characters), then exit `1`.
  Write `deploy/.env.production`. Add the `test:deploy` script and the `AGENTS.md` lines.

- [ ] **Step 4: Run to verify it passes**

  Run: `npm run test:deploy && npm run lint`
  Expected: 6 tests pass; lint clean.

- [ ] **Step 5: Commit** `deploy/deploy.sh deploy/.env.production deploy/deploy.test.mjs package.json AGENTS.md`
  with message `Add the Coolify deploy script`.

### Task 3: Workflows and documentation

**Files:**
- Modify: `.github/workflows/ci.yml`
- Create: `.github/workflows/rollback.yml`
- Modify: `README.md`

**Interfaces:**
- Consumes: Task 1's build command and `deploy/image.test.mjs`; Task 2's `deploy/deploy.sh <hash>`,
  `npm run test:deploy` and `deploy/.env.production`.

- [ ] **Step 1: Edit `ci.yml`**

  - `check` job: run `npm run test:deploy` after `npm test`. After `build-storybook`, on push to
    `main` only, upload `storybook-static` as artifact `storybook-static` (retention 1 day).
  - New `deploy` job: `needs: check`; `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`;
    `permissions: { contents: read, packages: write }`;
    `concurrency: { group: deploy-production, cancel-in-progress: false }`. Steps, in this order:
    1. checkout, setup-node 24, download the artifact into `storybook-static`
    2. append the `IMAGE=` line of `deploy/.env.production` to `$GITHUB_ENV` (the image name stays
       in one place)
    3. write `$GITHUB_SHA` to `storybook-static/version.txt`
    4. build `$IMAGE:sha-$GITHUB_SHA`, then run `deploy/image.test.mjs` against it
    5. install `pass-cli` 2.7.1 (`protonpass/install-cli-action@v1.1.0`), then `pass-cli login`
       with `PROTON_PASS_PERSONAL_ACCESS_TOKEN` from secrets in the step env. This comes before any
       push, so an expired token stops the job while `:main` is unchanged. If the action already
       logs in when that variable is set, drop the separate login step.
    6. log in to `ghcr.io` with `GITHUB_TOKEN` on stdin; push `sha-$GITHUB_SHA`; tag and push `main`
    7. `pass-cli run --env-file deploy/.env.production -- deploy/deploy.sh "$GITHUB_SHA"`
    8. `if: always()`: `pass-cli logout`
  - Comment above the `deploy` job: it runs apart from `check` so the Proton token never shares a
    runner with `npm ci` and the dependencies' install scripts.

- [ ] **Step 2: Write `rollback.yml`**

  `workflow_dispatch` with required input `sha` (full commit hash). Same permissions and concurrency
  group as `deploy`. Steps: reject an input that does not match `^[0-9a-f]{40}$`; load `IMAGE` as
  in step 1.2; install and log in to `pass-cli` (as 1.5); log in to GHCR;
  `docker buildx imagetools create -t "$IMAGE:main" "$IMAGE:sha-$SHA"`; run the deploy script with
  `$SHA`; `pass-cli logout` with `if: always()`. Pass the input through `env`, never by
  interpolating `${{ inputs.sha }}` into a `run` script.

- [ ] **Step 3: Verify the workflows**

  Run: `podman run --rm -v "$PWD:/repo:Z" -w /repo docker.io/rhysd/actionlint:latest`
  Expected: no findings.

- [ ] **Step 4: Update `README.md`**

  - After the theme paragraph: one line linking `https://ui.appsandtools.work` as the published
    Storybook.
  - New `### Deployment` under Development, before `### Release`, covering:
    - the ownership split (Proton: secrets; GitHub: code, env vars, deploys; Coolify: management)
    - what `deploy/.env.production` holds, and that a secret in it is a `pass://` reference
    - the deploy flow
    - deploying from a machine: `pass-cli run --env-file deploy/.env.production -- deploy/deploy.sh <hash>`
    - rollback through the Rollback workflow
    - the secrets table from the spec
    - rotation: both tokens expire after one year. `pass-cli personal-access-token renew` issues a
      new Proton token, which goes into the GitHub secret.

- [ ] **Step 5: Commit** `.github/workflows/ci.yml .github/workflows/rollback.yml README.md` with
  message `Deploy Storybook to Coolify from CI`.

### Task 4: One-time setup and first deploy

Steps marked **(user)** need the user's accounts. The agent stops and asks.

- [ ] **Step 1 (user):** In Cloudflare, add `A ui.appsandtools.work → 83.136.248.169`, DNS only.
  Verify: `dig +short ui.appsandtools.work` prints `83.136.248.169`.
- [ ] **Step 2 (user):** Create a Coolify API token: permission `deploy` only, access limited to
  `tin-ui`, expiry 1 year. Save it in Proton: vault `throw-if-null`, folder `ui`, login item
  `ui-coolify-deploy-token`, field `password`.
- [ ] **Step 3 (user):** `pass-cli personal-access-token create --name gh-actions-ui --expiration 1y`,
  then `pass-cli personal-access-token access grant --personal-access-token-name gh-actions-ui --vault-name throw-if-null --item-title ui-coolify-deploy-token --role viewer`.
- [ ] **Step 4 (user):** Verify that the token resolves the reference. Run it in a throwaway
  `ubuntu:24.04` Podman container: `pass-cli` keeps its encryption key in the system keyring, so a
  token login on the host could replace or log out the user's own session. In the container:
  install `curl` and `jq`, install `pass-cli` 2.7.1 with the official script, `pass-cli login` with
  `PROTON_PASS_PERSONAL_ACCESS_TOKEN` passed in by name (`-e PROTON_PASS_PERSONAL_ACCESS_TOKEN`,
  value read on the host with `read -rs`), then
  `pass-cli run --env-file /env -- sh -c 'test -n "$COOLIFY_API_TOKEN" && echo resolved'` with
  `deploy/.env.production` mounted read-only at `/env`. Expected: `resolved`. If the vault name
  does not resolve under an item grant, change the reference to the vault's share ID and commit
  that.
- [ ] **Step 5 (user):** `gh secret set PROTON_PASS_PERSONAL_ACCESS_TOKEN`, in the user's own terminal.
- [ ] **Step 6:** Close PR #15 and delete its branch: `gh pr close 15 --delete-branch`.
- [ ] **Step 7:** Push `feat/coolify-deploy` and open the PR (the spec and this plan go with it).
  After merge, watch the `deploy` job. Expected: it succeeds and
  `curl -s https://ui.appsandtools.work/version.txt` prints the merge commit hash.
