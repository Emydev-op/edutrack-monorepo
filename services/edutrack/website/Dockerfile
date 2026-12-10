# syntax=docker/dockerfile:1
# The marketing website (edutrack.ng) on its own: every page prerendered to HTML by
# `nuxt generate`, served by nginx. The single web image (infrastructure/docker/web.Dockerfile)
# serves it together with every portal and the routing built in.
#
# Build from the repo root:
#   docker build -f services/edutrack/website/Dockerfile -t edutrack/website .

FROM node:24-alpine AS build
WORKDIR /repo
COPY . .
RUN npm ci
# The address in canonical links, social cards and the sitemap.
ARG NUXT_PUBLIC_SITE_URL=https://edutrack.ng
# Same-site by default: the router in front forwards /api to the API, keeping the Host.
ARG NUXT_PUBLIC_API_URL=/api
ENV NUXT_PUBLIC_SITE_URL=$NUXT_PUBLIC_SITE_URL NUXT_PUBLIC_API_URL=$NUXT_PUBLIC_API_URL
RUN npm run build -w @edutrack/website

FROM nginx:1.31-alpine AS runtime
COPY infrastructure/docker/nginx/website.conf /etc/nginx/conf.d/default.conf
COPY infrastructure/docker/nginx/snippets/ /etc/nginx/snippets/
COPY --from=build /repo/services/edutrack/website/.output/public /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/healthz || exit 1
