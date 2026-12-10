<script setup lang="ts">
const route = useRoute();
const footerCta = computed(() => route.meta.footerCta !== false);
</script>

<template>
  <div class="site">
    <a class="skip" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter :show-cta="footerCta" />
  </div>
</template>
