interface PageSeo {
  title: string;
  description: string;
  /** Path of this page, e.g. '/pricing'. */
  path: string;
  image?: string;
  noindex?: boolean;
}

/** Title, description, canonical link and social cards for a page. */
export function usePageSeo(seo: PageSeo) {
  const { siteUrl } = useRuntimeConfig().public;
  const url = new URL(seo.path, siteUrl).toString();
  const image = new URL(seo.image ?? '/images/og-default.jpg', siteUrl).toString();
  useSeoMeta({
    title: seo.title,
    description: seo.description,
    ogTitle: seo.title,
    ogDescription: seo.description,
    ogType: 'website',
    ogUrl: url,
    ogImage: image,
    twitterTitle: seo.title,
    twitterDescription: seo.description,
    twitterImage: image,
    robots: seo.noindex ? 'noindex, follow' : 'index, follow',
  });
  useHead({ link: [{ rel: 'canonical', href: url }] });
}
