#!/usr/bin/env bash
# Installs the pinned pass-cli (Linux x86_64) into the given directory, after checking its SHA-256.
#
# Usage: deploy/install-pass-cli.sh <directory>
set -euo pipefail

version=2.7.1
sha256=3e9520fe79ab4698e03905c8bf0fff4889b3028975e832a5f801a9c82008b612

dir="${1:?usage: install-pass-cli.sh <directory>}"
mkdir -p "$dir"
curl --fail --silent --show-error --location --retry 3 \
  --output "$dir/pass-cli" "https://proton.me/download/pass-cli/$version/pass-cli-linux-x86_64"
echo "$sha256  $dir/pass-cli" | sha256sum --check --quiet
chmod +x "$dir/pass-cli"
