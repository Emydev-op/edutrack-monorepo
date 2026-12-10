import type { MaybeRefOrGetter } from 'vue';
import type { Faq } from '~/data/faqs';

/** One-open-at-a-time question list, shaped the way the page templates read it. */
export function useFaqAccordion<T extends Faq>(list: MaybeRefOrGetter<T[]>, firstOpen = 0) {
  const open = ref(firstOpen);
  const items = computed(() =>
    toValue(list).map((f, i) => ({
      ...f,
      open: open.value === i,
      sign: open.value === i ? '−' : '+',
      shadow: open.value === i ? '6px 6px 0 #252321' : 'none',
      toggle: () => {
        open.value = open.value === i ? -1 : i;
      },
    })),
  );
  return { open, items };
}

/** schema.org FAQPage data, so the answers can show in search results. */
export function faqJsonLd(list: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
