/**
 * useResource — one hook that gives every screen loading / success / empty /
 * error / offline / stale-cache behaviour without repeating boilerplate.
 *
 * - `key` identifies the request; changing it refetches.
 * - `cacheKey` (optional) keeps the last successful payload on the device so
 *   the screen still shows content when the phone is offline. Cached data is
 *   shown immediately, then replaced by the network response.
 *
 * `fromCache` is true only when the data currently on screen comes from the
 * device cache **and** the refresh failed — i.e. when it may really be out of
 * date. A normal background refresh never raises the stale banner.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../lib/api';
import { cache } from '../lib/storage';

export type ResourceState<T> = {
  data: T | null;
  error: ApiError | null;
  /** First load with nothing on screen yet. */
  loading: boolean;
  /** A fetch is running while data is already displayed. */
  refreshing: boolean;
  /** Displayed data comes from the on-device cache because the refresh failed. */
  fromCache: boolean;
  reload: () => void;
};

type Options = {
  cacheKey?: string;
  enabled?: boolean;
};

export function useResource<T>(
  key: string | null,
  loader: (() => Promise<T>) | null,
  options: Options = {},
): ResourceState<T> {
  const { cacheKey, enabled = true } = options;

  const loaderRef = useRef<(() => Promise<T>) | null>(loader);
  // Declared before the fetching effect, so a refetch always uses the latest loader.
  useEffect(() => {
    loaderRef.current = loader;
  });

  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(key) && enabled);
  const [refreshing, setRefreshing] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [tick, setTick] = useState(0);

  const requestId = useRef(0);
  const dataRef = useRef<T | null>(null);
  /** Whether what is on screen right now was hydrated from the cache. */
  const cacheShown = useRef(false);

  const reload = useCallback(() => {
    setTick((value) => value + 1);
  }, []);

  useEffect(() => {
    if (!key || !enabled || !loaderRef.current) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    const id = ++requestId.current;
    let cancelled = false;

    const run = async () => {
      // 1. Hydrate from cache immediately so there is never a blank screen.
      if (cacheKey) {
        const cached = await cache.read<T>(cacheKey);
        if (cancelled || id !== requestId.current) return;
        if (cached && dataRef.current === null) {
          dataRef.current = cached.value;
          cacheShown.current = true;
          setData(cached.value);
          setLoading(false);
        }
      }

      setRefreshing(true);

      // 2. Fetch fresh data and replace the cached copy when it lands.
      try {
        const fresh = await loaderRef.current!();
        if (cancelled || id !== requestId.current) return;
        dataRef.current = fresh;
        cacheShown.current = false;
        setData(fresh);
        setError(null);
        setFromCache(false);
        if (cacheKey) void cache.write(cacheKey, fresh);
      } catch (caught) {
        if (cancelled || id !== requestId.current) return;
        const apiError =
          caught instanceof ApiError
            ? caught
            : new ApiError('حدث خطأ غير متوقّع. أعد المحاولة.', 'http');
        setError(apiError);
        // Only call the data "stale" when it truly is the cached copy.
        if (cacheShown.current) setFromCache(true);
      } finally {
        if (!cancelled && id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [key, enabled, cacheKey, tick]);

  return { data, error, loading, refreshing, fromCache, reload };
}
