/**
 * A very small server-side cache in front of MockAPI.
 *
 * Elf Match is used by two people — a tablet and a phone — but the admin
 * thread polls every few seconds, so without this every poll from every open
 * tab would be its own round trip upstream. Two things keep that down:
 *
 *   - a short time-to-live, so repeat reads inside the window are free;
 *   - in-flight de-duplication, so if the tablet and the phone ask at the
 *     same moment, one request goes out and both get its answer.
 *
 * Writes call `invalidate`, so a sent message shows up at once on the device
 * that sent it rather than waiting for the window to lapse.
 *
 * This lives in the server's memory. On Vercel that means per instance and
 * only until it sleeps, which is fine: a cold instance simply fetches again,
 * and the TTL is the ceiling on how stale anything can be.
 */

type Entry = {
  /** When `value` was stored. */
  at: number;
  value: unknown;
  /** Set while a load is running, so parallel callers can share it. */
  inflight?: Promise<unknown>;
};

const store = new Map<string, Entry>();

/** Read through the cache, loading on a miss. */
export async function cached<T>(
  key: string,
  ttlMs: number,
  load: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);

  if (hit?.inflight) return hit.inflight as Promise<T>;
  if (hit && now - hit.at < ttlMs) return hit.value as T;

  const inflight = load()
    .then((value) => {
      store.set(key, { at: Date.now(), value });
      return value;
    })
    .catch((err) => {
      // Do not cache a failure, but do not strand a stale entry either.
      store.delete(key);
      throw err;
    });

  store.set(key, { at: hit?.at ?? 0, value: hit?.value, inflight });
  return inflight as Promise<T>;
}

/** Drop a key, so the next read goes upstream. Call this after a write. */
export function invalidate(key: string): void {
  store.delete(key);
}
