import type { PiniaPluginContext } from "pinia";

/**
 * Persists each store's state to localStorage under `ekalavya:<id>` and
 * rehydrates it on load. Transient keys (like `loading`) are stripped so a
 * refresh never restores a mid-flight state.
 */
const TRANSIENT_KEYS = new Set(["loading"]);

export function persistPlugin({ store }: PiniaPluginContext) {
  const key = `ekalavya:${store.$id}`;

  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      store.$patch(JSON.parse(saved));
    } catch {
      /* ignore corrupt state */
    }
  }

  store.$subscribe((_mutation, state) => {
    const data: Record<string, unknown> = { ...(state as object) };
    for (const k of TRANSIENT_KEYS) delete data[k];
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      /* storage full or unavailable — non-fatal */
    }
  });
}
