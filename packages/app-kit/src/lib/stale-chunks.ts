import type { Router } from 'vue-router';

const KEY = 'edutrack.stale-chunk-reload';
/** Don't reload again within this window: a page that keeps failing shows its error instead. */
const WINDOW_MS = 30_000;

const STALE =
  /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i;

/** Whether an error is a lazily loaded file that's no longer on the server. */
export function isStaleChunkError(error: unknown): boolean {
  return STALE.test(error instanceof Error ? error.message : String(error));
}

/** Reloads the page, at most once per 30 seconds. Returns whether it reloaded. */
function reloadOnce(target?: string): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY)) || 0;
    if (Date.now() - last < WINDOW_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Storage blocked: reload anyway (the browser keeps us from looping fast).
  }
  if (target) window.location.assign(target);
  else window.location.reload();
  return true;
}

/**
 * After a deploy, a tab opened earlier asks for screens' old files, which are gone. Instead of a
 * click that does nothing (or a blank page), the page reloads once and gets the new version,
 * landing on the screen that was being opened.
 */
export function reloadOnStaleChunks(router: Router) {
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadOnce()) event.preventDefault();
  });
  router.onError((error, to) => {
    if (isStaleChunkError(error)) reloadOnce(to?.fullPath ? router.resolve(to).href : undefined);
  });
}
