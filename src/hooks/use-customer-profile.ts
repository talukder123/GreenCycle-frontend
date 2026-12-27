"use client";

import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/api/client";
import { usersApi } from "@/lib/api/users";
import type { UserProfile } from "@/lib/profile";

export function useCustomerProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const result = await usersApi.getMe();

        if (cancelled) {
          return;
        }

        setProfile(result);
        setError(null);
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        setProfile(null);
        setError(
          getApiErrorMessage(
            loadError,
            "We could not load your profile right now. Please try again."
          )
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return { profile, setProfile, isLoading, error, retry };
}
