import { useQuery } from '@tanstack/vue-query';
import { computed } from 'vue';

import { getRequest } from '@/api/helpers';
import { useAuthStore } from '@/stores/auth';

/** `GET /v1/auth/me` (School Admin): the signed-in member's roles and permissions. */
interface MeResponse {
  membership?: {
    permissions?: string[];
    roles?: { key?: string | null }[];
  } | null;
}

/** The signed-in member, shared by `useCan` and `useHasRole` (one request, cached). */
function useMe() {
  const auth = useAuthStore();
  return useQuery({
    queryKey: computed(() => ['me', 'permissions', auth.user?.id ?? '', auth.school?.id ?? '']),
    queryFn: () => getRequest<MeResponse>('/v1/auth/me'),
    enabled: computed(() => auth.isAuthenticated),
    staleTime: 5 * 60_000,
    retry: false,
  });
}

/**
 * Whether the signed-in user may do something, from their roles' permissions (the same ones the
 * API checks). Buttons for actions they can't perform are hidden rather than failing on click.
 * While permissions are loading, or if they can't be read (the in-browser mock), everything is
 * allowed and the API still has the final say.
 */
export function useCan() {
  const { data } = useMe();
  const granted = computed(() => {
    const list = data.value?.membership?.permissions;
    return Array.isArray(list) ? new Set(list) : null;
  });
  /** True when the user has any of these permissions (or they aren't known yet). */
  return (...permissions: string[]) =>
    !granted.value || permissions.some((p) => granted.value!.has(p));
}

/**
 * Whether the signed-in user holds one of these system roles (by key: "principal", "owner"…), for
 * the few API checks that go by role rather than permission, like the Principal's expense
 * approval. Unknown roles (loading, or the mock) count as held, as in `useCan`.
 */
export function useHasRole() {
  const { data } = useMe();
  const keys = computed(() => {
    const list = data.value?.membership?.roles;
    return Array.isArray(list) ? new Set(list.map((r) => r.key).filter(Boolean)) : null;
  });
  return (...roles: string[]) => !keys.value || roles.some((r) => keys.value!.has(r));
}

/** `GET /v1/boarding/access`: what the signed-in user may do in boarding. */
interface BoardingAccess {
  can: Partial<Record<BoardingAction, boolean>>;
}
type BoardingAction = 'view' | 'manage' | 'exeats' | 'gate' | 'health' | 'rollcall';

/**
 * Boarding actions, as the API decides them: the `boarding.*` permissions, plus roll call and
 * exeats for house staff posted to a hostel (who may not hold those permissions). Falls back to
 * the permission alone until the answer arrives.
 */
export function useBoardingCan() {
  const auth = useAuthStore();
  const can = useCan();
  const { data } = useQuery({
    queryKey: computed(() => ['boarding', 'access', auth.user?.id ?? '', auth.school?.id ?? '']),
    queryFn: () => getRequest<BoardingAccess>('/v1/boarding/access'),
    enabled: computed(() => auth.isAuthenticated),
    staleTime: 5 * 60_000,
    retry: false,
  });
  return (action: BoardingAction) => data.value?.can?.[action] ?? can(`boarding.${action}`);
}
