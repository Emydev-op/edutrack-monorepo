<script setup lang="ts">
import { FAQ_CATEGORIES, FAQS } from '~/data/faqs';

usePageSeo({
  title: 'Questions schools ask — EduTrack FAQ',
  description:
    'Straight answers for Nigerian school owners: starting mid-session, results and grading, fees and payments, parents, boarding, data safety and plans.',
  path: '/faq',
});
useHead({
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(faqJsonLd(FAQS)) }],
});

const cat = ref('all');
const open = ref(0);
const labels = Object.fromEntries(FAQ_CATEGORIES);
const cats = computed(() =>
  FAQ_CATEGORIES.map(([id, label]) => {
    const on = cat.value === id;
    return {
      label,
      n: id === 'all' ? FAQS.length : FAQS.filter((f) => f.cat === id).length,
      on,
      bg: on ? '#252321' : '#fff',
      fg: on ? '#FCF6EC' : '#252321',
      sh: on ? '4px 4px 0 #F19E3F' : 'none',
      pick: () => {
        cat.value = id;
        open.value = -1;
      },
    };
  }),
);
const faqs = computed(() =>
  FAQS.map((f, i) => ({ f, i }))
    .filter(({ f }) => cat.value === 'all' || f.cat === cat.value)
    .map(({ f, i }) => ({
      cat: labels[f.cat],
      q: f.q,
      a: f.a,
      open: open.value === i,
      sign: open.value === i ? '−' : '+',
      shadow: open.value === i ? '6px 6px 0 #252321' : 'none',
      toggle: () => {
        open.value = open.value === i ? -1 : i;
      },
    })),
);
</script>

<template>
  <div>
    <section style="padding: 70px 24px 40px">
      <div
        style="
          max-width: 1240px;
          margin: 0 auto;
          display: flex;
          flex-wrap: wrap;
          gap: 40px;
          align-items: center;
          justify-content: space-between;
        "
      >
        <div style="flex: 1 1 560px; min-width: 0">
          <div class="eyebrow">FAQ</div>
          <h1 class="h1" style="margin-top: 20px">
            Ask us anything. <span class="brick">We'll answer honestly.</span>
          </h1>
          <p class="lead" style="margin-top: 20px; max-width: 620px">
            The real questions proprietors, principals and bursars ask us, including what EduTrack
            doesn't do yet.
          </p>
        </div>
        <img
          class="bob"
          src="/images/art/books.svg"
          alt=""
          style="width: 220px; --r: -4deg"
          loading="lazy"
        />
      </div>
    </section>

    <section style="padding: 0 24px 40px">
      <div style="max-width: 1240px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 10px">
        <template v-for="(c, ci) in cats" :key="ci">
          <button
            type="button"
            :aria-pressed="c.on"
            :style="`font:inherit;font-weight:700;font-size:15px;cursor:pointer;border:2px solid #252321;border-radius:999px;padding:10px 18px;background:${c.bg};color:${c.fg};box-shadow:${c.sh}`"
            @click="c.pick"
          >
            {{ c.label }} <span style="opacity: 0.6; font-weight: 600">{{ c.n }}</span>
          </button>
        </template>
      </div>
    </section>

    <section style="padding: 0 24px 90px">
      <div
        style="max-width: 1000px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px"
      >
        <template v-for="(f, fi) in faqs" :key="fi">
          <div
            :style="`background:#fff;border:3px solid #252321;border-radius:22px;box-shadow:${f.shadow}`"
          >
            <button
              type="button"
              :aria-expanded="f.open"
              style="
                width: 100%;
                background: none;
                border: 0;
                padding: 20px 22px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 16px;
                font: inherit;
                color: #252321;
                text-align: left;
                cursor: pointer;
              "
              @click="f.toggle"
            >
              <span
                ><span
                  style="
                    display: block;
                    font-size: 12px;
                    font-weight: 800;
                    letter-spacing: 0.06em;
                    text-transform: uppercase;
                    color: #9b403c;
                  "
                  >{{ f.cat }}</span
                ><span style="display: block; font-size: 18px; font-weight: 700; margin-top: 4px">{{
                  f.q
                }}</span></span
              >
              <span
                style="
                  flex: none;
                  width: 34px;
                  height: 34px;
                  border-radius: 50%;
                  background: #f19e3f;
                  border: 2px solid #252321;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 20px;
                  font-weight: 700;
                "
                >{{ f.sign }}</span
              >
            </button>
            <template v-if="f.open"
              ><p class="body" style="padding: 0 22px 22px; max-width: 820px">
                {{ f.a }}
              </p></template
            >
          </div>
        </template>
      </div>
    </section>

    <section style="padding: 0 24px 60px">
      <div
        class="pop split"
        style="
          max-width: 1000px;
          margin: 0 auto;
          background: #f3e3cb;
          border-radius: 36px;
          padding: clamp(24px, 4vw, 44px);
        "
      >
        <div>
          <div class="h3">Didn't find your question?</div>
          <p class="body" style="margin-top: 8px">
            Ask a real person. We usually reply fastest on WhatsApp.
          </p>
        </div>
        <div style="display: flex; gap: 12px; flex-wrap: wrap">
          <a class="btn btn-green" href="https://wa.me/2348158364325">WhatsApp us</a
          ><a class="btn btn-white" href="mailto:support@edutrack.com">Email us</a>
        </div>
      </div>
    </section>
  </div>
</template>
