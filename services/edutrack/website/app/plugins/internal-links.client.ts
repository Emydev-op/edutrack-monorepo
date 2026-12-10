// The page markup comes straight from the design, so it uses plain <a href="/…"> links. Route
// same-site clicks through the router, so moving between pages doesn't reload the whole site.
export default defineNuxtPlugin(() => {
  const router = useRouter();
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    const a = (e.target as Element | null)?.closest?.('a');
    if (!a || a.target || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    // Files served as-is (sitemap, images) are not pages.
    if (/\.[a-z0-9]+($|[?#])/i.test(href.split('#')[0] ?? '')) return;
    e.preventDefault();
    void router.push(href);
  });
});
