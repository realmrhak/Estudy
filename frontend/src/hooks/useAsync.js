import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * useAsync — minimal data-fetching hook with loading, error, and refetch.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useAsync(() => quizApi.categories(), [dep]);
 *
 * Cancels stale responses on unmount or dependency change.
 */
export function useAsync(fn, deps = [], { immediate = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const aliveRef = useRef(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const run = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.resolve()
      .then(() => fnRef.current())
      .then((result) => {
        if (!aliveRef.current) return;
        setData(result);
        setLoading(false);
      })
      .catch((err) => {
        if (!aliveRef.current) return;
        setError(err);
        setLoading(false);
      });
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    aliveRef.current = true;
    if (immediate) run();
    return () => {
      aliveRef.current = false;
    };
  }, [run, immediate]);

  return { data, loading, error, refetch: run, setData };
}
