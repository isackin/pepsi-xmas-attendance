type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const store = new Map<string, CacheEntry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

function monotonicNow() {
  // performance.now() is allowed during Next.js prerender; Date.now() is not.
  return performance.now();
}

export async function remember<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
): Promise<T> {
  const now = monotonicNow();
  const hit = store.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expiresAt > now) {
    return hit.value;
  }

  const pending = inflight.get(key) as Promise<T> | undefined;
  if (pending) return pending;

  const promise = loader()
    .then((value) => {
      store.set(key, { value, expiresAt: monotonicNow() + ttlMs });
      return value;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}

export function peekRemembered<T>(key: string): T | undefined {
  const hit = store.get(key) as CacheEntry<T> | undefined;
  if (!hit) return undefined;
  if (hit.expiresAt <= monotonicNow()) {
    store.delete(key);
    return undefined;
  }
  return hit.value;
}

export function setRemembered<T>(key: string, value: T, ttlMs: number) {
  store.set(key, { value, expiresAt: monotonicNow() + ttlMs });
}

export function invalidateCache(keys?: string[]) {
  if (!keys) {
    store.clear();
    return;
  }
  for (const key of keys) {
    store.delete(key);
  }
}
