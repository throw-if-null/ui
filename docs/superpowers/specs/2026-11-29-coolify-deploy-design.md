# Deploy Storybook to Coolify: design

## Intent

Publish the Storybook build at `https://ui.appsandtools.work`, on an UpCloud VM that Coolify Cloud
manages. Ownership is split three ways:

- Proton Pass owns secrets: vault `throw-if-null`, folder `ui`.
- GitHub owns code, environment variables and deployments. GitHub Actions does all building and
  deploying.
- Coolify owns management: the server, the Caddy proxy, TLS, the app definition, logs and restarts.

Environment variables live in committed `.env` files. A secret value in such a file is a `pass://`
reference, never the secret itself.

## Goals

- Every push to `main` that passes CI deploys the new Storybook build.
- CI fails when the deploy does not reach the live site.
- GitHub stores one secret: the Proton Pass token that reads the other secrets.
- A previous build can be redeployed by commit hash.

## Non-goals

- Infrastructure as code. The Coolify app is created by hand once.
- A workflow that other repositories reuse. Only `ui` deploys this way for now. (Assumed; not
  confirmed.)
- Runtime environment variables in Coolify. The site is static files and reads none.
- Preview deployments per pull request.

## Constraints

- A `pass://` reference has three parts: `pass://<vault>/<item title>/<field>`. A folder is not part
  of it. Item titles must be unique across the vault: on a duplicate title, Proton Pass resolves to
  one of the matches without an error.
- A Proton Pass personal access token can be scoped to a vault or to single items, not to a folder.
  It expires after at most one year.
- A Coolify API token can carry only the `deploy` permission and can be limited to one resource.
- Coolify has no documented API to change an app's image tag. The app follows a mutable tag, and a
  redeploy pulls the image currently under that tag.
- `POST /api/v1/deploy` returns when the deploy is queued, not when it finishes. Coolify documents no
  endpoint for deployment status.
- Coolify already holds credentials to pull from `ghcr.io` (configured by the user).
- The app is a Coolify application (Docker Image type), not a Docker Compose service.
- Coolify's proxy is Caddy.

## Approaches

1. **GitHub builds an image, pushes it to GHCR, and asks Coolify to redeploy.** Chosen. It meets all
   three ownership rules, and the image holds the same Storybook build that CI tested.
2. **Coolify builds from the repository.** Rejected: GitHub must do all building.
3. **GitHub copies the files to the VM over SSH.** Rejected: it bypasses Coolify and adds an SSH key
   as a secret.
4. **Docker Compose service in Coolify.** Rejected: the user wants applications, and Coolify would
   need repository access.

## Design

### Image

`deploy/Dockerfile` starts from a pinned `static-web-server` image, chosen for its size (17 MB with
the Storybook build, against 73 MB with Caddy), and copies `storybook-static/` and `deploy/sws.toml`
into it. It serves the files over plain HTTP on port 80, without compression; Coolify's Caddy
terminates TLS. Hashed files under `/assets/` are cached as immutable, and every other file is
revalidated. Before the image build, CI writes the commit hash to
`storybook-static/version.txt`.

The image is `ghcr.io/throw-if-null/ui-storybook` with two tags:

- `main`: mutable. The Coolify app follows it.
- `sha-<full commit hash>`: immutable. Used for rollback.

### Environment file

`deploy/.env.production`, committed:

```dotenv
IMAGE=ghcr.io/throw-if-null/ui-storybook
SITE_URL=https://ui.appsandtools.work
COOLIFY_API_URL=https://app.coolify.io/api/v1
COOLIFY_APP_UUID=isbxr0yvvxmjiac9veiaf5dh
COOLIFY_API_TOKEN=pass://throw-if-null/ui-coolify-deploy-token/password
```

### Deploy script

`deploy/deploy.sh <commit hash>` runs under
`pass-cli run --env-file deploy/.env.production -- deploy/deploy.sh <hash>`. It:

1. Sends `POST $COOLIFY_API_URL/deploy?uuid=$COOLIFY_APP_UUID` with the bearer token, and fails on
   a non-2xx response.
2. Polls `$SITE_URL/version.txt` until it returns the expected hash, and fails after a timeout.

The same command works from a developer machine that is logged in to `pass-cli`.

### Workflows

- `ci.yml`: on push to `main`, the `check` job uploads `storybook-static/` as an artifact. A new
  `deploy` job needs `check` and runs only on push to `main`. It downloads the artifact, writes
  `version.txt`, builds and tests the image, installs and logs in to `pass-cli` with the Proton
  token, logs in to GHCR with `GITHUB_TOKEN` (`packages: write`), pushes both tags, runs the deploy
  script, and logs out of `pass-cli` even when an earlier step fails. The `pass-cli` login comes
  before the push, so a failed login leaves `main` unchanged. A concurrency group serializes
  deploys.
- `rollback.yml`: manual run with a commit hash input. It points `main` at `sha-<hash>` without a
  rebuild (`docker buildx imagetools create`), then runs the deploy script with that hash.

### Secrets

| Secret | Stored in | Scope |
|---|---|---|
| Coolify API token | Proton item `ui-coolify-deploy-token` (folder `ui`), field `password` | `deploy` permission, the `ui` app only, 1 year |
| Proton Pass token `gh-actions-ui` | GitHub secret `PROTON_PASS_PERSONAL_ACCESS_TOKEN` | Viewer on the item `ui-coolify-deploy-token` only, 1 year |
| GHCR push | `GITHUB_TOKEN` | per run |

### Manual setup (one time)

1. DNS: an `A` record `ui.appsandtools.work` → `83.136.248.169` in Cloudflare, DNS only, so that
   Coolify's Caddy obtains the certificate.
2. Coolify: the Docker Image application `tin-ui` (UUID `isbxr0yvvxmjiac9veiaf5dh`). Image
   `ghcr.io/throw-if-null/ui-storybook`, tag `main`, exposed port 80, domain
   `https://ui.appsandtools.work`. Done. It fails to start until the first image is pushed.
3. Coolify: an API token with only `deploy`, limited to that app. Save it in Proton as
   `ui-coolify-deploy-token`.
4. Proton: `pass-cli personal-access-token create --name gh-actions-ui --expiration 1y`, then grant
   it viewer access to that item. Save it as the GitHub secret `PROTON_PASS_PERSONAL_ACCESS_TOKEN`.

### Documentation

The README gets a deploy section: the ownership split, the env file, the one-time setup, rollback
and token rotation. PR #15 (Cloudflare) is closed.

## Left to the builder

- The pinned image and `pass-cli` versions, and the install method (`protonpass/install-cli-action`
  or the install script with a checksum check).
- Poll interval and timeout.
- Whether a `pass://` reference by vault name resolves under an item-only grant. If it does not,
  use the vault's share ID in the reference.
