"use client";

import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/api/client";
import { operatorsApi } from "@/lib/api/operators";
import {
  isActiveOperator,
  type OperatorProfile,
} from "@/lib/operators";

export function useActiveOperators() {
  const [operators, setOperators] = useState<OperatorProfile[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadOperators() {
      try {
        const result = await operatorsApi.getAllAcrossPages();

        if (cancelled) {
          return;
        }

        setOperators(result.filter(isActiveOperator));
        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setOperators([]);
        setError(
          getApiErrorMessage(
            loadError,
            "We could not load active operators right now. Please try again."
          )
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadOperators();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return { operators, isLoading, error, retry };
}
