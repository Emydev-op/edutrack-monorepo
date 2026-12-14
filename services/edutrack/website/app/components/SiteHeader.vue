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
          <svg viewBox="0 0 96 96" width="32" height="32" aria-hidden="true">
            <path fill="#9B403C" d="M0 48V0A48 48 0 0 1 48 48Z" />
            <circle fill="#F19E3F" cx="76" cy="28" r="20" />
            <path fill="#6E2A28" d="M0 56H48V96H20A20 20 0 0 1 0 76Z" />
            <path fill="#9B403C" d="M56 96V56A40 40 0 0 1 96 96Z" />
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
            @click="toggle"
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
