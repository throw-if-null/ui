FROM docker.io/library/caddy:2.11.9-alpine
# Links the GHCR package to the repository, so the workflow's GITHUB_TOKEN can push to it.
LABEL org.opencontainers.image.source=https://github.com/throw-if-null/ui
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY storybook-static /srv
