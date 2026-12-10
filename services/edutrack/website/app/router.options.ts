import type { RouterConfig } from '@nuxt/schema';

export default <RouterConfig>{
  scrollBehavior(to, from, saved) {
    if (saved) return saved;
    if (to.hash) return { el: to.hash, top: 24, behavior: 'smooth' };
    if (to.path !== from.path) return { top: 0 };
  },
};
