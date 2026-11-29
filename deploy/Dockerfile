FROM docker.io/joseluisq/static-web-server:2.44.3
# Links the GHCR package to the repository, so the workflow's GITHUB_TOKEN can push to it.
LABEL org.opencontainers.image.source=https://github.com/throw-if-null/ui
ENV SERVER_CONFIG_FILE=/etc/sws.toml
COPY deploy/sws.toml /etc/sws.toml
COPY storybook-static /public
