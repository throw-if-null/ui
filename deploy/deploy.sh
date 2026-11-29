#!/usr/bin/env bash
# Points the Coolify app at the image tag sha-<commit hash>, asks Coolify to deploy it, then waits
# until the site serves that commit.
#
# Usage: deploy/deploy.sh <40-character commit hash>
# Environment: COOLIFY_API_URL, COOLIFY_APP_UUID, COOLIFY_API_TOKEN and SITE_URL are required.
# DEPLOY_TIMEOUT_SECONDS (default 300), DEPLOY_POLL_INTERVAL_SECONDS (default 5) and
# DEPLOY_REQUEST_TIMEOUT_SECONDS (default 60, the limit for the request to Coolify) are optional.
# Exit status: 0 when the site serves the commit. 1 when Coolify rejects the tag or the deploy, or
# the timeout passes. 2 on an invalid argument or a missing variable, before any request is sent.
set -euo pipefail

fail_usage() {
  echo "deploy: $*" >&2
  exit 2
}

hash="${1:-}"
[[ "$hash" =~ ^[0-9a-f]{40}$ ]] || fail_usage "usage: deploy.sh <40-character commit hash>"
for name in COOLIFY_API_URL COOLIFY_APP_UUID COOLIFY_API_TOKEN SITE_URL; do
  [[ -n "${!name:-}" ]] || fail_usage "$name is not set"
done
[[ "$COOLIFY_API_TOKEN" != pass://* ]] ||
  fail_usage "COOLIFY_API_TOKEN is a Proton Pass reference. Run the script with pass-cli run"
timeout="${DEPLOY_TIMEOUT_SECONDS:-300}"
interval="${DEPLOY_POLL_INTERVAL_SECONDS:-5}"
request_timeout="${DEPLOY_REQUEST_TIMEOUT_SECONDS:-60}"

# Sends one request to the Coolify API and exits 1 unless it answers with a 2xx status. The headers
# go through stdin, so the token does not appear in the process list.
call_coolify() { # <what> <method> <url> [JSON body]
  local what=$1 method=$2 url=$3 body=${4:-} status
  local args=(--request "$method" --header @-)
  [[ -z "$body" ]] || args+=(--data "$body")
  if ! status=$(printf 'Authorization: Bearer %s\nAccept: application/json\nContent-Type: application/json\n' \
    "$COOLIFY_API_TOKEN" |
    curl --silent --show-error --output /dev/null --write-out '%{http_code}' \
      --connect-timeout 10 --max-time "$request_timeout" "${args[@]}" "$url"); then
    echo "deploy: the request to $what failed" >&2
    exit 1
  fi
  if [[ "$status" != 2?? ]]; then
    echo "deploy: Coolify answered HTTP $status to $what" >&2
    exit 1
  fi
}

call_coolify "set the image tag" PATCH "$COOLIFY_API_URL/applications/$COOLIFY_APP_UUID" \
  "{\"docker_registry_image_tag\":\"sha-$hash\"}"
echo "deploy: the Coolify app now uses the image tag sha-$hash" >&2
# No retry: a second request could queue a second deploy.
call_coolify "deploy" POST "$COOLIFY_API_URL/deploy?uuid=$COOLIFY_APP_UUID"
echo "deploy: Coolify queued the deploy. Waiting for $SITE_URL/version.txt to serve $hash" >&2

deadline=$((SECONDS + timeout))
while :; do
  # The query string bypasses caches between CI and the container.
  body=$(curl --silent --max-time 10 "$SITE_URL/version.txt?t=$(date +%s)" || true)
  if [[ "$(printf '%s' "$body" | tr -d '[:space:]')" == "$hash" ]]; then
    echo "deploy: $SITE_URL serves $hash" >&2
    exit 0
  fi
  if ((SECONDS >= deadline)); then
    last=$(printf '%s' "$body" | tr '\n' ' ' | cut -c 1-80)
    echo "deploy: $SITE_URL/version.txt did not serve $hash within ${timeout}s. Last response: $last" >&2
    exit 1
  fi
  sleep "$interval"
done
