import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { queryClient } from '@/api/query-client';
import type { AuthUser, LoginResponse, SchoolSummary } from '@/types';

/** Where earlier versions saved the session (with its access token); removed on load. */
const LEGACY_KEY = 'edutrack.parent-portal.session';
for (const storage of [sessionStorage, localStorage]) {
  try {
    storage.removeItem(LEGACY_KEY);
  } catch {
    // Storage blocked: nothing was saved there.
  }
}

interface Session {
  token: string;
  user: AuthUser;
  school: SchoolSummary;
}

/**
 * The signed-in parent. Nothing is kept in browser storage: the access token lives only in memory,
 * and the API keeps the session in an HttpOnly refresh cookie ("Remember this device" makes it last
 * 30 days; otherwise it ends with the browser). `restore()` turns that cookie back into a session
 * when the page loads. Their children come from
 * `GET /v1/parent/overview` (`useOverviewQuery`), not from here.
 */
export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null);
  const user = ref<AuthUser | null>(null);
  const school = ref<SchoolSummary | null>(null);
  const rememberMe = ref(false);

  const isAuthenticated = computed(() => token.value !== null);
  /** "Remember this device" (the API says so at sign-in and refresh): not signed out when idle. */
  const remembered = () => rememberMe.value;
  const fullName = computed(() =>
    user.value ? [user.value.title, user.value.displayName].filter(Boolean).join(' ') : '',
  );
  const initials = computed(() =>
    user.value
      ? `${user.value.firstName[0] ?? ''}${user.value.lastName[0] ?? ''}`.toUpperCase()
      : '',
  );

  function setSession(session: Session, remember: boolean) {
    // Never show one parent's cached children, fees or results to the next person who signs in
    // on the same device (a session can also end by expiring, without the sign-out menu).
    queryClient.clear();
    token.value = session.token;
    user.value = session.user;
    school.value = session.school;
    rememberMe.value = remember;
  }

  /** A renewed session (token refresh), without clearing the cache. */
  function refreshed(session: LoginResponse) {
    token.value = session.accessToken;
    user.value = session.user;
    school.value = session.school;
    if (typeof session.rememberMe === 'boolean') rememberMe.value = session.rememberMe;
  }

  let restoring: Promise<boolean> | null = null;
  /**
   * Signs back in from the HttpOnly refresh cookie when the page loads (once; later calls share the
   * answer). Resolves to whether someone is signed in.
   */
  function restore(refresh: () => Promise<LoginResponse>): Promise<boolean> {
    if (isAuthenticated.value) return Promise.resolve(true);
    restoring ??= refresh()
      .then((session) => {
        refreshed(session);
        return true;
      })
      .catch(() => false);
    return restoring;
  }

  function clear() {
    restoring = null;
    token.value = null;
    user.value = null;
    school.value = null;
    rememberMe.value = false;
  }

  return {
    remembered,
    token,
    user,
    school,
    isAuthenticated,
    fullName,
    initials,
    setSession,
    refreshed,
    restore,
    clear,
  };
});
