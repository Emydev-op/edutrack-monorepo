<script setup lang="ts">
const route = useRoute();
const active = computed(() => route.path.replace(/^\//, '').split('/')[0] || 'home');
const on = 'background:#F3E3CB;';
const st = computed(() => {
  const s: Record<string, string> = {};
  for (const k of ['features', 'solutions', 'pricing', 'about', 'faq'])
    s[k] = active.value === k ? on : '';
  return s;
});
const open = ref(false);
const toggle = () => (open.value = !open.value);
watch(
  () => route.fullPath,
  () => (open.value = false),
);
</script>

<template>
  <div>
    <a
      href="/contact"
      style="
        display: block;
        background: #252321;
        color: #fcf6ec;
        text-align: center;
        padding: 11px 16px;
        font-size: 14px;
        font-weight: 500;
      "
      ><span class="hide-sm"
        >Now welcoming <strong style="color: #f19e3f">founding schools</strong> for the 2026/2027
        session: free setup, free training and a dedicated onboarding person.
        <span style="text-decoration: underline">Apply →</span></span
      ><span class="show-sm"
        ><strong style="color: #f19e3f">Founding schools:</strong> free setup &amp; training
        <span style="text-decoration: underline">Apply →</span></span
      ></a
    >
    <div style="padding: 14px 16px 0; position: relative; z-index: 30">
      <nav
        aria-label="Main"
        class="pop-sm"
        style="
          max-width: 1240px;
          margin: 0 auto;
          background: #fff;
          border-radius: 999px;
          padding: 9px 9px 9px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        "
      >
        <a href="/" style="display: flex; align-items: center; gap: 10px; color: #252321">
          <svg viewBox="0 0 960 815" width="36" height="31" aria-hidden="true">
            <g fill="#9B403C">
              <path
                d="M820 12C700 140 570 300 460 465L425 545C320 690 230 790 130 812C95 815 60 808 35 800C170 720 260 630 348 507L392 442L548 195C620 95 690 0 770 2C790 3 805 6 820 12Z"
              />
              <path
                d="M0 378C80 360 150 365 225 390L392 442L460 465C620 560 790 640 960 710C930 740 900 752 860 750C840 749 810 745 788 740C650 680 540 615 425 545L348 507C230 450 120 410 0 378Z"
              />
              <path fill="#F19E3F" d="M495 472C620 390 760 300 935 288C800 355 670 430 555 507Z" />
            </g>
          </svg>
          <span class="hd-word" style="font-size: 21px; font-weight: 800; letter-spacing: -0.03em"
            >EduTrack</span
          >
        </a>
        <div class="hide-sm" style="display: flex; gap: 4px; font-size: 15px; font-weight: 600">
          <a
            href="/features"
            :style="`color:#252321;padding:9px 14px;border-radius:999px;${st.features}`"
            >Features</a
          >
          <a
            href="/solutions"
            :style="`color:#252321;padding:9px 14px;border-radius:999px;${st.solutions}`"
            >Who it's for</a
          >
          <a
            href="/pricing"
            :style="`color:#252321;padding:9px 14px;border-radius:999px;${st.pricing}`"
            >Pricing</a
          >
          <a href="/about" :style="`color:#252321;padding:9px 14px;border-radius:999px;${st.about}`"
            >About</a
          >
          <a href="/faq" :style="`color:#252321;padding:9px 14px;border-radius:999px;${st.faq}`"
            >FAQ</a
          >
        </div>
        <div style="display: flex; gap: 6px; align-items: center">
          <a
            class="hide-sm"
            href="/sign-in"
            style="color: #252321; font-weight: 700; font-size: 15px; padding: 12px 14px"
            >Sign in</a
          >
          <a
            class="hd-cta"
            href="/contact"
            style="
              background: #9b403c;
              color: #fff;
              font-weight: 700;
              font-size: 15px;
              padding: 13px 20px;
              border-radius: 999px;
              white-space: nowrap;
            "
            >Book a demo</a
          >
          <button
            class="show-sm"
            type="button"
            @click="toggle"
            aria-label="Menu"
            :aria-expanded="open"
            style="
              width: 44px;
              height: 44px;
              border-radius: 50%;
              border: 2px solid #252321;
              background: #f3e3cb;
              display: flex;
              align-items: center;
              justify-content: center;
              cursor: pointer;
              padding: 0;
            "
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#252321"
              stroke-width="2.6"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
          </button>
        </div>
      </nav>
      <template v-if="open">
        <div
          class="pop-sm show-sm"
          style="
            max-width: 1240px;
            margin: 10px auto 0;
            background: #252321;
            border-radius: 24px;
            padding: 10px 20px 20px;
            display: flex;
            flex-direction: column;
          "
        >
          <a
            href="/features"
            style="
              color: #fcf6ec;
              font-size: 22px;
              font-weight: 800;
              padding: 12px 0;
              border-bottom: 1px solid #3a3734;
            "
            >Features</a
          >
          <a
            href="/solutions"
            style="
              color: #fcf6ec;
              font-size: 22px;
              font-weight: 800;
              padding: 12px 0;
              border-bottom: 1px solid #3a3734;
            "
            >Who it's for</a
          >
          <a
            href="/pricing"
            style="
              color: #fcf6ec;
              font-size: 22px;
              font-weight: 800;
              padding: 12px 0;
              border-bottom: 1px solid #3a3734;
            "
            >Pricing</a
          >
          <a
            href="/about"
            style="
              color: #fcf6ec;
              font-size: 22px;
              font-weight: 800;
              padding: 12px 0;
              border-bottom: 1px solid #3a3734;
            "
            >About</a
          >
          <a href="/faq" style="color: #fcf6ec; font-size: 22px; font-weight: 800; padding: 12px 0"
            >FAQ</a
          >
          <a
            href="/sign-in"
            style="
              margin-top: 12px;
              text-align: center;
              background: #f19e3f;
              color: #252321;
              font-weight: 700;
              border-radius: 999px;
              padding: 14px;
            "
            >Sign in</a
          >
        </div>
      </template>
    </div>
  </div>
</template>
