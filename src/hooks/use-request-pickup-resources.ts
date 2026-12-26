"use client";

import { useCallback, useEffect, useState } from "react";
import { areasApi } from "@/lib/api/areas";
import { categoriesApi } from "@/lib/api/categories";
import { getApiErrorMessage } from "@/lib/api/client";
import type { Area } from "@/lib/areas";
import type { Category } from "@/lib/categories";

type ActiveListResult<T> = {
  items: T[];
  isLoading: boolean;
  error: string | null;
  retry: () => void;
};

async function loadActiveCategories(): Promise<Category[]> {
  const categories = await categoriesApi.getActive();
  return categories.filter((category) => category.isActive === true);
}

async function loadActiveAreas(): Promise<Area[]> {
  const areas = await areasApi.getActive();
  return areas.filter((area) => area.isActive === true);
}

function useActiveList<T>(
  loader: () => Promise<T[]>,
  fallbackMessage: string
): ActiveListResult<T> {
  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const result = await loader();

        if (cancelled) {
          return;
        }

        setItems(result);
        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setItems([]);
        setError(getApiErrorMessage(loadError, fallbackMessage));
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [loader, fallbackMessage, reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return { items, isLoading, error, retry };
}

export function useActiveCategories(): ActiveListResult<Category> {
  return useActiveList(
    loadActiveCategories,
    "We could not load waste categories right now. Please try again."
  );
}

export function useActiveAreas(): ActiveListResult<Area> {
  return useActiveList(
    loadActiveAreas,
    "We could not load pickup areas right now. Please try again."
  );
}
