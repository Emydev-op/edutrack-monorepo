<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{ error: NuxtError }>();
const notFound = computed(() => props.error.statusCode === 404);
useSeoMeta({
  title: notFound.value ? 'Page not found — EduTrack' : 'Something went wrong — EduTrack',
  robots: 'noindex',
});
</script>

<template>
  <NuxtLayout>
    <section style="padding: 90px 24px 110px; text-align: center">
      <img src="/images/art/schoolbag.svg" alt="" style="width: 140px" />
      <h1 class="h2" style="margin-top: 24px">
        {{ notFound ? 'We couldn’t find that page.' : 'Something went wrong.' }}
      </h1>
      <p class="lead" style="margin: 18px auto 0; max-width: 520px">
        {{
          notFound
            ? 'It may have moved. Here are the places most people are looking for.'
            : 'Please try again in a moment.'
        }}
      </p>
      <div
        style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-top: 30px"
      >
        <a class="btn btn-brick" href="/">Go to the home page</a>
        <a class="btn btn-white" href="/sign-in">Sign in to your school</a>
      </div>
    </section>
  </NuxtLayout>
</template>
