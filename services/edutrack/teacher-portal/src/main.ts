import './assets/main.css';

import { configureUnsavedChanges } from '@edutrack/app-kit/composables/useUnsavedChanges';
import { reloadOnStaleChunks } from '@edutrack/app-kit/lib/stale-chunks';
import { createVueQueryOptions } from '@edutrack/web-core/query';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createPinia } from 'pinia';
import { createApp } from 'vue';

import App from './App.vue';
import { queryClient } from './api/query-client';
import { installSchoolBrand } from './lib/school-brand';
import router from './router';
import { useAuthStore } from './stores/auth';

async function bootstrap() {
  installSchoolBrand();
  const app = createApp(App);
  app.use(createPinia());
  app.use(router);
  // After a deploy, reload once instead of failing on files the old page asks for.
  reloadOnStaleChunks(router);
  app.use(VueQueryPlugin, createVueQueryOptions(queryClient));
  // Signing out already warns about unsaved work, so leaving must not ask again.
  configureUnsavedChanges({ shouldAsk: () => useAuthStore().isAuthenticated });

  await router.isReady();
  app.mount('#app');
}

void bootstrap();
