import { createRouter, createWebHistory } from 'vue-router';

import DashboardLayout from '@/components/layout/DashboardLayout.vue';
import { useAuthStore } from '@/stores/auth';

import { authRoutes } from './modules/auth';
import { operationsRoutes } from './modules/operations';
import { schoolRoutes } from './modules/schools';
import { routesPath } from './routes-path';
import './types';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
  routes: [
    ...authRoutes,
    {
      path: '/',
      component: DashboardLayout,
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: { name: routesPath.dashboard.name } },
        {
          ...routesPath.dashboard,
          component: () => import('@/views/dashboard/DashboardView.vue'),
          meta: { title: 'Dashboard', breadcrumb: [] },
        },
        ...schoolRoutes,
        ...operationsRoutes,
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Page not found' },
    },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  // First navigation of a page load: turn the refresh cookie back into a session. Loaded lazily
  // because the API client itself imports the router.
  if (!auth.isAuthenticated) {
    const { refreshSession } = await import('@/api/client');
    await auth.restore(refreshSession);
  }
  if (to.matched.some((r) => r.meta.requiresAuth) && !auth.isAuthenticated) {
    return {
      name: routesPath.auth.login.name,
      query: to.fullPath === '/' ? {} : { redirect: to.fullPath },
    };
  }
  // Invitations and reset links can be opened while signed in (e.g. on a shared machine);
  // only the sign-in page sends signed-in users back to work.
  if (to.name === routesPath.auth.login.name && auth.isAuthenticated) {
    // A link for someone else (an accepted invitation, a reset) signs the current user out first.
    const email = typeof to.query.email === 'string' ? to.query.email.trim().toLowerCase() : '';
    if (!email || email === auth.user?.email.toLowerCase())
      return { name: routesPath.dashboard.name };
    try {
      await (await import('@/api/helpers')).postRequest('/v1/auth/logout', { allDevices: false });
    } catch {
      // Ends locally.
    }
    auth.clear();
    // A fresh page load, so nothing cached for the previous user is shown to the next one.
    window.location.assign(router.resolve(to).href);
    return false;
  }
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · EduTrack Platform` : 'EduTrack Platform';
});

export default router;
