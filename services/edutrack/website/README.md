# EduTrack website

The public marketing site at **edutrack.ng**: Home, Features, Who it's for, Pricing, About, Book a
demo, FAQ, Security, Sign in, Privacy and Terms. Built with Nuxt and prerendered to static HTML
(`nuxt generate`), so every page is complete HTML for search engines and loads without waiting for
JavaScript. nginx serves the files; there is no Node server in production.

The pages are ported from the approved design (Claude Design canvas, "Website — desktop" and
"Website — mobile"). Their markup and inline styles follow the design closely, and the shared look
lives in `app/assets/css/site.css`; there is no Tailwind in this app.

## Run it

```bash
npm run dev:website          # from the repo root: http://localhost:3000
```

The "Book a demo" form posts to `/api/public/demo-requests`. In development the Nuxt dev server
forwards `/api` to the backend at `http://localhost:8000` (set `API_PROXY_TARGET` to change it), so
start it with `npm run dev:backend`. Through the local router the site is at http://www.localhost.

```bash
npm run build -w @edutrack/website     # prerender into .output/public
npm run test -w @edutrack/website      # unit tests
npm run typecheck -w @edutrack/website
```

## Where things are

| Path                    | What                                                                        |
| ----------------------- | --------------------------------------------------------------------------- |
| `app/pages/`            | One file per page                                                           |
| `app/components/`       | `SiteHeader`, `SiteFooter` (shared by every page through `layouts/default`) |
| `app/data/faqs.ts`      | Every question and answer (FAQ page, home page, pricing page)               |
| `app/composables/`      | Page SEO tags, the FAQ accordion, the demo form                             |
| `public/images/photos/` | Photos (resized and converted to WebP at build time by `@nuxt/image`)       |
| `public/images/art/`    | The illustrations (SVG)                                                     |

Each page sets its title, description, canonical link and social card with `usePageSeo`. The FAQ,
home and pricing pages also publish their questions as schema.org `FAQPage` data. `sitemap.xml` and
`robots.txt` are generated.

## Before launch

- The founders' note on About has `[Founder name]` placeholders.
- Privacy and Terms are drafts with a "legal review required" banner. They carry `noindex` and are
  left out of the sitemap until reviewed (remove `noindex` in their pages and the sitemap exclusion
  in `nuxt.config.ts`).
- Keep the copy true to what EduTrack does: no online card payments, payroll, inventory, WhatsApp
  alerts, transport, library or CBT until they are built. Plan limits on Pricing come from the
  back office's plan seeds.

Deployment: see `DEPLOYMENT.md` (the single web image serves the site at `edutrack.ng`; the site
also has its own image, `services/edutrack/website/Dockerfile`).
