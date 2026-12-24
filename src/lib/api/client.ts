import { clearAccessTokenCache, getAccessToken } from "@/lib/api/auth-token";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

export type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

export type ApiRequestOptions = RequestInit & {
  skipAuth?: boolean;
};

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return error.message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

async function performFetch(
  path: string,
  options: RequestInit,
  token: string | null
): Promise<Response> {
  const normalizedBase = API_BASE_URL.replace(/\/+$/, "");
  const normalizedPath = path.replace(/^\/+/, "");
  const headers = new Headers(options.headers);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (
    options.body !== undefined &&
    options.body !== null &&
    !headers.has("Content-Type") &&
    !(options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    return await fetch(`${normalizedBase}/${normalizedPath}`, {
      ...options,
      headers,
      cache: options.cache ?? "no-store",
    });
  } catch {
    throw new ApiError(
      "Could not reach the GreenCycle API. Make sure the backend server is running.",
      0
    );
  }
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { skipAuth = false, ...requestInit } = options;
  const hasExplicitAuth = new Headers(requestInit.headers).has("Authorization");

  let token: string | null = null;
  if (!skipAuth && !hasExplicitAuth) {
    token = await getAccessToken();
  }

  let response = await performFetch(path, requestInit, token);

  if (response.status === 401 && !skipAuth && !hasExplicitAuth) {
    const freshToken = await getAccessToken({ forceRefresh: true });

    if (freshToken && freshToken !== token) {
      token = freshToken;
      response = await performFetch(path, requestInit, token);
    }

    if (response.status === 401) {
      clearAccessTokenCache();
    }
  }

  let payload: ApiEnvelope<T> | null = null;

  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    const message =
      typeof payload?.message === "string" && payload.message.trim()
        ? payload.message
        : `Request failed with status ${response.status}.`;

    throw new ApiError(message, response.status);
  }

  return payload?.data as T;
}
