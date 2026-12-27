"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getApiErrorMessage } from "@/lib/api/client";
import { paymentsApi } from "@/lib/api/payments";
import {
  isValidPaymentId,
  type PaymentStatusDto,
} from "@/lib/payments";

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_DURATION_MS = 60000;

type LoadRequest = {
  sequence: number;
  poll: boolean;
};

function getPaymentStatusErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Sign in again to verify your payment.";
    }

    if (error.status === 403) {
      return "Your account does not have permission to view this payment.";
    }
  }

  return getApiErrorMessage(error, fallback);
}

export function usePaymentResult(paymentId: string | null) {
  const normalizedPaymentId =
    typeof paymentId === "string" ? paymentId.trim() : "";
  const validPaymentId = isValidPaymentId(normalizedPaymentId)
    ? normalizedPaymentId
    : null;

  const [status, setStatus] = useState<PaymentStatusDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(
    validPaymentId !== null
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [isTimedOut, setIsTimedOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loadRequest, setLoadRequest] = useState<LoadRequest>({
    sequence: 0,
    poll: true,
  });

  useEffect(() => {
    if (!validPaymentId) {
      return;
    }

    const paymentIdToLoad = validPaymentId;
    const shouldPoll = loadRequest.poll;
    const pollingStartedAt = Date.now();
    let cancelled = false;
    let pollTimer: ReturnType<typeof setTimeout> | null = null;
    let inFlight = false;

    function clearPollTimer() {
      if (pollTimer !== null) {
        clearTimeout(pollTimer);
        pollTimer = null;
      }
    }

    async function loadStatus() {
      if (cancelled || inFlight) {
        return;
      }

      inFlight = true;

      try {
        const result =
          await paymentsApi.getStatus(paymentIdToLoad);

        if (cancelled) {
          return;
        }

        setStatus(result);
        setError(null);
        setNotFound(false);

        if (
          result.transactionStatus === "PAID" ||
          result.transactionStatus === "FAILED"
        ) {
          setIsTimedOut(false);
          setIsPolling(false);
          setIsLoading(false);
          setIsRefreshing(false);
          return;
        }

        setIsLoading(false);
        setIsRefreshing(false);

        if (!shouldPoll) {
          setIsPolling(false);
          setIsTimedOut(true);
          return;
        }

        const remaining =
          MAX_POLL_DURATION_MS - (Date.now() - pollingStartedAt);

        if (remaining <= 0) {
          setIsPolling(false);
          setIsTimedOut(true);
          return;
        }

        setIsTimedOut(false);
        setIsPolling(true);

        pollTimer = setTimeout(
          () => {
            pollTimer = null;

            if (cancelled) {
              return;
            }

            if (
              Date.now() - pollingStartedAt >=
              MAX_POLL_DURATION_MS
            ) {
              setIsPolling(false);
              setIsTimedOut(true);
              return;
            }

            void loadStatus();
          },
          Math.min(POLL_INTERVAL_MS, remaining)
        );
      } catch (loadError) {
        if (cancelled) {
          return;
        }

        clearPollTimer();
        setStatus(null);
        setIsPolling(false);
        setIsLoading(false);
        setIsRefreshing(false);
        setIsTimedOut(false);

        if (
          loadError instanceof ApiError &&
          loadError.status === 404
        ) {
          setNotFound(true);
          setError(null);
          return;
        }

        setNotFound(false);
        setError(
          getPaymentStatusErrorMessage(
            loadError,
            "We could not verify your payment status right now. Please try again."
          )
        );
      } finally {
        inFlight = false;
      }
    }

    void loadStatus();

    return () => {
      cancelled = true;
      clearPollTimer();
    };
  }, [validPaymentId, loadRequest]);

  const retry = useCallback(() => {
    if (
      !validPaymentId ||
      isLoading ||
      isRefreshing
    ) {
      return;
    }

    setIsLoading(true);
    setIsRefreshing(false);
    setIsPolling(false);
    setIsTimedOut(false);
    setError(null);
    setNotFound(false);
    setStatus(null);
    setLoadRequest((current) => ({
      sequence: current.sequence + 1,
      poll: true,
    }));
  }, [validPaymentId, isLoading, isRefreshing]);

  const refresh = useCallback(() => {
    if (
      !validPaymentId ||
      isLoading ||
      isRefreshing
    ) {
      return;
    }

    setIsRefreshing(true);
    setError(null);
    setNotFound(false);
    setLoadRequest((current) => ({
      sequence: current.sequence + 1,
      poll: false,
    }));
  }, [validPaymentId, isLoading, isRefreshing]);

  return {
    status,
    isLoading,
    isRefreshing,
    isPolling,
    isTimedOut,
    error,
    notFound,
    retry,
    refresh,
  };
}
