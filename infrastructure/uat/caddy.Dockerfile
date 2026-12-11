# syntax=docker/dockerfile:1
# Caddy with the Cloudflare DNS plugin, so it can prove it owns the domain through DNS and get one
# wildcard certificate for *.uat.edutrack.ng (every school address) from Let's Encrypt.
FROM caddy:2-builder AS build
RUN xcaddy build --with github.com/caddy-dns/cloudflare

FROM caddy:2
COPY --from=build /usr/bin/caddy /usr/bin/caddy
COPY infrastructure/uat/Caddyfile /etc/caddy/Caddyfile
