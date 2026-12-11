# Deployment

For the UAT environment (`uat.edutrack.ng`, one server, Docker Compose), see
[`infrastructure/uat/README.md`](infrastructure/uat/README.md).

## Addresses

| Address                         | App                             | Notes                                          |
| ------------------------------- | ------------------------------- | ---------------------------------------------- |
| `edutrack.ng`                   | Marketing website               | Prerendered pages; `www.` redirects here       |
| `console.edutrack.ng`           | Platform back office            | EduTrack staff                                 |
| `admin.edutrack.ng`             | School Admin                    | Shared by every school; chosen at sign-in      |
| `<school>.edutrack.ng`          | The school's entry page         | Logo, name, motto, links to the portals        |
| `<school>.edutrack.ng/teacher/` | Teacher Workspace               |                                                |
| `<school>.edutrack.ng/parent/`  | Parent portal                   |                                                |
| `<school>.edutrack.ng/student/` | Student portal                  |                                                |
| `*/api/`                        | The API, on every address above | Same-site, so refresh cookies stay first-party |

`<school>` is the school's `slug` (e.g. `greenfield`). The API reads the school from the `Host`
header, so every router in front must pass it through unchanged. An address that names no school
gets the entry page's **School not found** (the API answers 404 `SCHOOL_NOT_FOUND`).

### Locally

`npm run infra:up` starts the local router (`infrastructure/docker/nginx/gateway.dev.conf`) with
the same addresses under `.localhost` in front of the dev servers: http://console.localhost,
http://admin.localhost, http://greenfield.localhost, http://greenfield.localhost/teacher (start the
apps with `npm run dev:all`). Browsers resolve `*.localhost` to your machine, so no DNS changes are
needed. The marketing website is at http://www.localhost (`npm run dev:website`, or open
http://localhost:3000 directly). If port 80 is taken, use `GATEWAY_PORT=8080 npm run infra:up` and add `:8080` to each
address.

### DNS

| Record                | Points to                            |
| --------------------- | ------------------------------------ |
| `*.edutrack.ng`       | the web load balancer (every school) |
| `console.edutrack.ng` | the same load balancer               |
| `admin.edutrack.ng`   | the same load balancer               |
| `edutrack.ng`         | the same load balancer (the website) |
| `www.edutrack.ng`     | the same load balancer (redirects)   |

The wildcard already covers `console` and `admin`; explicit records keep them working if the
wildcard is ever narrowed. A new school needs no DNS change: its slug works as soon as it exists.

### TLS

One wildcard certificate for `*.edutrack.ng` covers every school, `console` and `admin` (add
`edutrack.ng` itself as a second name: the bare domain serves the marketing website). It ends at
the load balancer; the web image listens on plain HTTP and reads `X-Forwarded-Proto`. A wildcard
covers one level only, so school addresses stay `<school>.edutrack.ng`, never deeper.

### Reserved names

These subdomains are never schools (`RESERVED_SUBDOMAINS` in
`services/edutrack/backend/src/tenancy/tenant-resolver.service.ts`); provisioning must refuse them
as slugs: `www`, `api`, `app`, `apps`, `admin`, `backoffice`, `console`, `ops`, `platform`,
`portal`, `auth`, `login`, `account`, `accounts`, `mail`, `smtp`, `static`, `assets`, `cdn`,
`docs`, `status`, `help`, `support`, `edutrack`, `school`, `schools`, `teacher`, `parent`,
`student`, `dev`, `staging`, `test`, `demo`. Any of them without its own DNS record and router entry
lands on the entry page, which shows **School not found**.

## Artifacts

### Single web image (recommended)

`infrastructure/docker/web.Dockerfile` builds every web app (the marketing website, back office,
School Admin, the entry page, Teacher, Parent and Student) into one nginx image with the production routing
(`infrastructure/docker/nginx/gateway.conf`) built in: the hosts and paths above, history-mode
fallbacks per base path (`/teacher/anything` → `/teacher/index.html`), a year's cache for hashed
assets, `no-cache` for `index.html`, and the security headers. `/api/` on every address is
forwarded to `API_UPSTREAM`.

```bash
docker build -f infrastructure/docker/web.Dockerfile -t edutrack/web .
docker run -p 8080:80 -e API_UPSTREAM=http://api:8000 edutrack/web
```

| Variable                                            | Default                              | Notes                                                                              |
| --------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------- |
| `API_UPSTREAM`                                      | `http://api:8000`                    | Runtime. Scheme, host and port of the API, no path. Must resolve when nginx starts |
| `BASE_DOMAIN`                                       | `edutrack.ng`                        | Runtime. The domain the sites answer on (`console.<it>`, `<school>.<it>`, …)       |
| `NUXT_PUBLIC_SITE_URL`, `NUXT_PUBLIC_SCHOOL_DOMAIN` | `https://edutrack.ng`, `edutrack.ng` | Build arguments for the marketing website (see below)                              |

The image also answers the same names under `.localhost`, so `docker run -p 8080:80 -e
API_UPSTREAM=http://host.docker.internal:8000 edutrack/web` can be tried at
http://greenfield.localhost:8080. Deploy it with the backend image behind one load balancer.

### Per-app images

Every app also ships as its own image, built **from the repo root** so it can include shared
workspace packages. Use these when the apps are deployed separately behind your own router (which
must then do what `gateway.conf` does, keeping the `Host` and the path):

| App                 | Dockerfile                                         | Runtime             | Port | Serves at                   |
| ------------------- | -------------------------------------------------- | ------------------- | ---- | --------------------------- |
| backend             | `services/edutrack/backend/Dockerfile`             | Node 24 (alpine)    | 8000 | `/api`                      |
| web (all portals)   | `infrastructure/docker/web.Dockerfile`             | nginx + routing     | 80   | every address               |
| platform-backoffice | `services/edutrack/platform-backoffice/Dockerfile` | nginx (static SPA)  | 80   | `/`                         |
| school-admin        | `services/edutrack/school-admin/Dockerfile`        | nginx (static SPA)  | 80   | `/`                         |
| school-home         | `services/edutrack/school-home/Dockerfile`         | nginx (static SPA)  | 80   | `/`                         |
| website             | `services/edutrack/website/Dockerfile`             | nginx (prerendered) | 80   | `/` (`edutrack.ng`)         |
| teacher-portal      | `services/edutrack/teacher-portal/Dockerfile`      | nginx (static SPA)  | 80   | `/teacher/` (`/` redirects) |
| student-portal      | `services/edutrack/student-portal/Dockerfile`      | nginx (static SPA)  | 80   | `/student/` (`/` redirects) |
| parent-portal       | `services/edutrack/parent-portal/Dockerfile`       | nginx (static SPA)  | 80   | `/parent/` (`/` redirects)  |

The Teacher, Parent and Student portals are built for their path (Vite `base`), so their images
serve them there (`infrastructure/docker/nginx/spa-subpath.conf.template`); route
`<school>.edutrack.ng/teacher/` to the teacher image without stripping the path.

```bash
docker build -f services/edutrack/backend/Dockerfile -t edutrack/backend .
docker build -f services/edutrack/school-admin/Dockerfile -t edutrack/school-admin .
```

Health checks: backend `GET /api/health/live` (liveness) and `GET /api/health` (readiness: database, Redis, storage). Web and portal images: `GET /healthz`.

## Release flow

1. Merge `dev` → `main`.
2. The **Release Please** workflow opens (or updates) a release PR that bumps the version and changelog of each app that changed.
3. Merging the release PR tags each released app (`school-admin-v0.2.0`, `backend-v0.3.1`, …) and creates GitHub releases.
4. Image publishing and deployment hook onto those tags. They are wired up once the registry and hosting target are chosen.

## Database migrations

Run migrations as a release step **before** the new backend version takes traffic, using the backend image:

```bash
docker run --rm -e DATABASE_URL=postgresql://... edutrack/backend npx prisma migrate deploy
```

## Environment variables

### Backend

| Variable                      | Required | Example                                       | Notes                                                                                |
| ----------------------------- | -------- | --------------------------------------------- | ------------------------------------------------------------------------------------ |
| `NODE_ENV`                    | no       | `production`                                  |                                                                                      |
| `PORT`                        | no       | `8000`                                        |                                                                                      |
| `CORS_ORIGINS`                | yes      | `https://admin.example.com,https://...`       | Comma-separated portal origins                                                       |
| `MARKETING_SITE_ORIGINS`      | no       | `https://edutrack.ng,https://www.edutrack.ng` | May call `/api/public/…` only (the demo form). This is the default                   |
| `SUPPORT_EMAIL`               | no       | `support@edutrack.com`                        | Receives "Book a demo" requests. This is the default                                 |
| `DATABASE_URL`                | yes      | `postgresql://user:pass@host:5432/edutrack`   |                                                                                      |
| `REDIS_URL`                   | yes      | `rediss://:pass@host:6379`                    | `rediss://` enables TLS                                                              |
| `S3_ENDPOINT`                 | no       | `https://<account>.r2.cloudflarestorage.com`  | Leave unset for AWS S3                                                               |
| `S3_REGION`                   | yes      | `eu-west-1`                                   |                                                                                      |
| `S3_BUCKET`                   | yes      | `edutrack-prod`                               |                                                                                      |
| `S3_ACCESS_KEY_ID`            | yes      |                                               | Store in a secret manager                                                            |
| `S3_SECRET_ACCESS_KEY`        | yes      |                                               | Store in a secret manager                                                            |
| `S3_FORCE_PATH_STYLE`         | no       | `false`                                       | `true` for MinIO/RustFS                                                              |
| `S3_CREATE_BUCKET`            | no       | `false`                                       | Local development only                                                               |
| `JWT_SECRET`                  | yes      | 48 random characters                          | Store in a secret manager                                                            |
| `APP_BASE_DOMAIN`             | yes      | `edutrack.ng`                                 | Schools live at `<slug>.` it                                                         |
| `TRUST_PROXY`                 | yes      | `2`, or `10.0.0.0/8`                          | Hops in front of the API (load balancer + gateway); sign-in limits are per client IP |
| `PLATFORM_PORTAL_URL`         | yes      | `https://console.edutrack.ng`                 | Links in emails                                                                      |
| `SCHOOL_ADMIN_PORTAL_URL`     | yes      | `https://admin.edutrack.ng`                   | Links in emails                                                                      |
| `TEACHER_PORTAL_URL_TEMPLATE` | yes      | `https://{slug}.edutrack.ng/teacher`          | Links in emails                                                                      |
| `PARENT_PORTAL_URL_TEMPLATE`  | yes      | `https://{slug}.edutrack.ng/parent`           | Links in emails                                                                      |
| `STUDENT_PORTAL_URL_TEMPLATE` | yes      | `https://{slug}.edutrack.ng/student`          | Links in emails and login slips                                                      |
| `SMTP_HOST`                   | yes      | `smtp.postmarkapp.com`                        | Invitations and password resets                                                      |
| `SMTP_PORT`                   | no       | `587`                                         |                                                                                      |
| `SMTP_SECURE`                 | no       | `false`                                       | `true` for port 465                                                                  |
| `SMTP_USER`                   | yes      |                                               | Store in a secret manager                                                            |
| `SMTP_PASSWORD`               | yes      |                                               | Store in a secret manager                                                            |
| `MAIL_FROM`                   | no       | `EduTrack <no-reply@edutrack.ng>`             | A sender your SMTP provider has verified                                             |
| `COOKIE_DOMAIN`               | no       |                                               | Leave unset (host-only cookies)                                                      |
| `SMS_DRIVER`                  | no       | `log`                                         | Until an SMS provider is connected, production skips SMS (resets go by email)        |
| `API_DOCS`                    | no       | `false`                                       | Swagger at `/docs`; off in production by default                                     |

The backend validates these on boot and refuses to start if one is missing or malformed. In
production it also refuses development defaults: the JWT secret, `localhost` domains, portal
URLs or mail server, and `TRUST_PROXY=loopback`.

## First-time set-up of a new environment

After the first `prisma migrate deploy`, create the back-office roles and invite the first
Platform Administrator (the API must be running, as it delivers the email):

```bash
docker run --rm --env-file backend.env edutrack/backend \
  node dist/bootstrap-platform.js --email ada@edutrack.ng --first-name Ada --last-name Obi
```

They set their own password from the emailed link, then invite the rest of the team and create
schools from the back office. Running it again is safe.

### Portals (build-time)

| Variable         | Example | Notes                                                                                         |
| ---------------- | ------- | --------------------------------------------------------------------------------------------- |
| `VITE_API_URL`   | `/api`  | Passed as `--build-arg`; baked into the bundle. Keep `/api` (same address) with the web image |
| `VITE_TENANT_ID` | —       | Local development only (school portals)                                                       |

Vite inlines variables at build time, so each environment needs its own portal image (or add runtime config injection later).

### Marketing website (build-time)

| Variable                    | Default               | Notes                                                                   |
| --------------------------- | --------------------- | ----------------------------------------------------------------------- |
| `NUXT_PUBLIC_SITE_URL`      | `https://edutrack.ng` | Canonical links, social cards, `sitemap.xml` and `robots.txt`           |
| `NUXT_PUBLIC_API_URL`       | `/api`                | Where the demo form posts. Keep `/api` with the web image               |
| `NUXT_PUBLIC_SCHOOL_DOMAIN` | `edutrack.ng`         | Builds the sign-in links on `/sign-in` (`<school>.edutrack.ng/teacher`) |

Every page is rendered to HTML when the image is built (`nuxt generate`), so a staging build needs
its own `NUXT_PUBLIC_SITE_URL`.
