import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

import { env } from '@/config/env';
import type { AuthUser, LoginResponse, SchoolSummary } from '@/types';

const STORAGE_KEY = 'edutrack.school-admin.session';

/**
 * Only the in-browser mock keeps the session in browser storage (its tokens are fake), so a reload
 * doesn't sign you out while developing. Against the real API the access token lives only in
 * memory, and `restore()` swaps the HttpOnly refresh cookie for a new one when the page loads.
 */
const keepInStorage = env.useMocks;

interface StoredSession {
  token: string;
  user: AuthUser;
  school: SchoolSummary;
}

function readSession(): StoredSession | null {
  if (!keepInStorage) {
    // Sessions saved by earlier versions held the access token: remove them.
    for (const storage of [sessionStorage, localStorage]) {
      try {
        storage.removeItem(STORAGE_KEY);
      } catch {
        // Storage blocked: nothing was saved there.
      }
    }
    return null;
  }
  for (const storage of [sessionStorage, localStorage]) {
    try {
      const raw = storage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as StoredSession;
    } catch {
      storage.removeItem(STORAGE_KEY);
    }
  }
  return null;
}

/**
 * The signed-in school administrator and their school. "Remember this device" keeps the API's
 * HttpOnly refresh cookie for 30 days; otherwise it ends with the browser. The access token stays
 * in memory.
 */
export const useAuthStore = defineStore('auth', () => {
  const initial = readSession();
  const token = ref<string | null>(initial?.token ?? null);
  const user = ref<AuthUser | null>(initial?.user ?? null);
  const school = ref<SchoolSummary | null>(initial?.school ?? null);

  const isAuthenticated = computed(() => token.value !== null);
  /** "Remember this device" (the API says so at sign-in and refresh): not signed out when idle. */
  const rememberMe = ref(keepInStorage && !!localStorage.getItem(STORAGE_KEY));
  const remembered = () => rememberMe.value;
  const fullName = computed(() =>
    user.value ? `${user.value.firstName} ${user.value.lastName}` : '',
  );
  const initials = computed(() =>
    user.value
      ? `${user.value.firstName[0] ?? ''}${user.value.lastName[0] ?? ''}`.toUpperCase()
      : '',
  );

  function setSession(session: StoredSession, remember: boolean) {
    token.value = session.token;
    user.value = session.user;
    school.value = session.school;
    rememberMe.value = remember;
    if (keepInStorage)
      (remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(session));
  }

  /** A refreshed session: the new access token (and current details), kept where it was stored. */
  function refreshed(session: StoredSession | LoginResponse) {
    const next =
      'accessToken' in session
        ? { token: session.accessToken, user: session.user, school: session.school }
        : session;
    setSession(next, 'rememberMe' in session ? !!session.rememberMe : rememberMe.value);
  }

  /** Keeps the sidebar and sign-out copy in step after the school profile changes. */
  function updateSchool(patch: Partial<SchoolSummary>) {
    if (!school.value || !token.value || !user.value) return;
    school.value = { ...school.value, ...patch };
    if (!keepInStorage) return;
    const storage = rememberMe.value ? localStorage : sessionStorage;
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ token: token.value, user: user.value, school: school.value }),
    );
  }

  let restoring: Promise<boolean> | null = null;
  /**
   * Signs back in from the HttpOnly refresh cookie when the page loads (once; later calls share the
   * answer). Resolves to whether someone is signed in.
   */
  function restore(refresh: () => Promise<LoginResponse>): Promise<boolean> {
    if (isAuthenticated.value) return Promise.resolve(true);
    if (keepInStorage) return Promise.resolve(false);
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
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  }

  return {
    token,
    user,
    school,
    isAuthenticated,
    remembered,
    fullName,
    initials,
    setSession,
    refreshed,
    updateSchool,
    restore,
    clear,
  };
});
