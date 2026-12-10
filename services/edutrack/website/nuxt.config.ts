// EduTrack marketing website. Every page is prerendered at build time (`nuxt generate`) and
// served as static HTML by nginx — see Dockerfile and DEPLOYMENT.md.
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL ?? 'https://edutrack.ng';

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  ssr: true,

  modules: ['@nuxt/image', '@nuxt/fonts', '@nuxtjs/robots', '@nuxtjs/sitemap'],

  css: ['~/assets/css/site.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'en-NG' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      titleTemplate: '%s',
      meta: [
        { name: 'theme-color', content: '#9B403C' },
        { name: 'format-detection', content: 'telephone=no' },
        { property: 'og:site_name', content: 'EduTrack' },
        { property: 'og:locale', content: 'en_NG' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  site: {
    url: siteUrl,
    name: 'EduTrack',
  },

  runtimeConfig: {
    public: {
      siteUrl,
      // The API the demo form posts to. Same-site by default: the router in front forwards /api.
      apiUrl: process.env.NUXT_PUBLIC_API_URL ?? '/api',
      // Where schools' own addresses live: <slug>.<schoolDomain>
      schoolDomain: process.env.NUXT_PUBLIC_SCHOOL_DOMAIN ?? 'edutrack.ng',
    },
  },

  fonts: {
    families: [{ name: 'Lexend', provider: 'google', weights: [400, 500, 600, 700, 800, 900] }],
    defaults: { fallbacks: { 'sans-serif': ['system-ui', 'Arial'] } },
  },

  image: {
    quality: 72,
    screens: { xs: 390, sm: 640, md: 820, lg: 1024, xl: 1280, xxl: 1600 },
  },

  // Draft legal pages carry a noindex tag (see usePageSeo) until they've had a legal review. They
  // stay crawlable so search engines can read that tag; they're only left out of the sitemap.
  sitemap: {
    exclude: ['/privacy', '/terms'],
  },

  nitro: {
    // `npm run dev:website` calls the local API through the dev server, like the gateway does.
    devProxy: {
      '/api': {
        target: `${process.env.API_PROXY_TARGET ?? 'http://localhost:8000'}/api`,
        changeOrigin: false,
      },
    },
    prerender: {
      crawlLinks: true,
      routes: ['/', '/sitemap.xml', '/robots.txt', '/404.html'],
      failOnError: true,
    },
  },

  routeRules: {
    '/**': { prerender: true },
  },

  typescript: { strict: true },
});
