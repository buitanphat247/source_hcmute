import { useCallback, useEffect, useState } from 'react';

export interface AsyncResourceState<T> {
  data: T;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  reload: () => Promise<void>;
  refresh: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T>>;
}

/**
 * Shared async resource hook handling initial loading, pull-to-refresh, and error recovery.
 */
export function useAsyncResource<T>(
  fetcher: () => Promise<T>,
  initialValue: T,
  deps: readonly unknown[] = []
): AsyncResourceState<T> {
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      const message = err instanceof Error && err.message ? err.message : 'Không thể tải dữ liệu.';
      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    void execute(false);
  }, [execute]);

  const reload = useCallback(() => execute(false), [execute]);
  const refresh = useCallback(() => execute(true), [execute]);

  return { data, loading, refreshing, error, reload, refresh, setData };
}

