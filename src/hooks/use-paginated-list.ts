"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_PAGE_SIZE,
  getCorrectedPage,
  normalizePageSize,
  type PaginatedResult,
} from "@/lib/pagination";

type LoadPage<T> = (params: {
  page: number;
  limit: number;
}) => Promise<PaginatedResult<T>>;

type PageState<T> = {
  requestKey: string;
  result: PaginatedResult<T> | null;
  error: string | null;
};

export function usePaginatedList<T>({
  load,
  getErrorMessage,
  queryKey = "",
  initialLimit = DEFAULT_PAGE_SIZE,
}: {
  load: LoadPage<T>;
  getErrorMessage: (error: unknown) => string;
  queryKey?: string;
  initialLimit?: number;
}) {
  const [query, setQuery] = useState(() => ({
    page: 1,
    limit: normalizePageSize(initialLimit),
  }));
  const [reloadKey, setReloadKey] = useState(0);
  const [pageState, setPageState] = useState<PageState<T> | null>(
    null
  );
  const loadRef = useRef(load);
  const errorMessageRef = useRef(getErrorMessage);

  useEffect(() => {
    loadRef.current = load;
    errorMessageRef.current = getErrorMessage;
  });

  const requestKey = [
    query.page,
    query.limit,
    queryKey,
    reloadKey,
  ].join("|");

  useEffect(() => {
    let cancelled = false;
    const requestedPage = query.page;
    const requestedLimit = query.limit;
    const currentKey = [
      requestedPage,
      requestedLimit,
      queryKey,
      reloadKey,
    ].join("|");

    async function loadPage() {
      try {
        const result = await loadRef.current({
          page: requestedPage,
          limit: requestedLimit,
        });

        if (cancelled) {
          return;
        }

        const correctedPage = getCorrectedPage(
          requestedPage,
          result
        );

        if (correctedPage !== null) {
          setQuery((current) =>
            current.page === requestedPage
              ? { ...current, page: correctedPage }
              : current
          );
          return;
        }

        setPageState({
          requestKey: currentKey,
          result,
          error: null,
        });
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setPageState({
          requestKey: currentKey,
          result: null,
          error: errorMessageRef.current(loadError),
        });
      }
    }

    void loadPage();

    return () => {
      cancelled = true;
    };
  }, [query.page, query.limit, queryKey, reloadKey]);

  const setPage = useCallback((nextPage: number) => {
    const normalizedPage = Math.max(1, Math.floor(nextPage));

    setQuery((current) =>
      current.page === normalizedPage
        ? current
        : { ...current, page: normalizedPage }
    );
  }, []);

  const setLimit = useCallback((nextLimit: number) => {
    const normalizedLimit = normalizePageSize(nextLimit);

    setQuery((current) =>
      current.limit === normalizedLimit && current.page === 1
        ? current
        : { page: 1, limit: normalizedLimit }
    );
  }, []);

  const resetPage = useCallback(() => {
    setQuery((current) =>
      current.page === 1 ? current : { ...current, page: 1 }
    );
  }, []);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const isLoading = pageState?.requestKey !== requestKey;
  const result = pageState?.result ?? null;
  const error = isLoading ? null : pageState?.error ?? null;

  return {
    page: query.page,
    limit: query.limit,
    result,
    isLoading,
    error,
    setPage,
    setLimit,
    resetPage,
    reload,
  };
}
