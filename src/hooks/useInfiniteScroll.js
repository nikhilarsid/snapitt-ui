import { useState, useEffect, useCallback, useRef } from "react";

export default function useInfiniteScroll(fetchFn, deps = [], options = {}) {
  const { enabled = true } = options;
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);
  const [initialLoad, setInitialLoad] = useState(true);
  const observerRef = useRef(null);

  const loadMore = useCallback(
    async (reset = false) => {
      if (loading) return;
      setLoading(true);
      setError(null);
      try {
        const currentCursor = reset ? null : cursor;
        const result = await fetchFn(currentCursor);
        const newItems = result?.data || [];
        const nextCursor = result?.nextCursor || null;

        setItems((prev) => (reset ? newItems : [...prev, ...newItems]));
        setCursor(nextCursor);
        setHasMore(!!nextCursor);
      } catch (err) {
        setError(err.message || "Failed to load");
      } finally {
        setLoading(false);
        setInitialLoad(false);
      }
    },
    [fetchFn, cursor, loading],
  );

  const reset = useCallback(() => {
    setItems([]);
    setCursor(null);
    setHasMore(true);
    setInitialLoad(true);
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    reset();
    setLoading(true);
    try {
      const result = await fetchFn(null);
      const newItems = result?.data || [];
      const nextCursor = result?.nextCursor || null;
      setItems(newItems);
      setCursor(nextCursor);
      setHasMore(!!nextCursor);
    } catch (err) {
      setError(err.message || "Failed to load");
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, [fetchFn, reset]);

  useEffect(() => {
    if (enabled) refresh();
  }, [...deps, enabled]);

  const lastElementRef = useCallback(
    (node) => {
      if (loading) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !loading) {
            loadMore();
          }
        },
        { threshold: 0.1 },
      );
      if (node) observerRef.current.observe(node);
    },
    [loading, hasMore, loadMore],
  );

  return {
    items,
    setItems,
    loading,
    hasMore,
    error,
    initialLoad,
    lastElementRef,
    loadMore,
    refresh,
    reset,
  };
}
