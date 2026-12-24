const TOKEN_EXPIRY_SKEW_MS = 30_000;
const DEFAULT_TOKEN_LIFETIME_MS = 15 * 60 * 1000;

type CachedToken = {
  token: string;
  expiresAt: number;
};

let cachedToken: CachedToken | null = null;
let pendingToken: Promise<string | null> | null = null;

function decodeTokenExpiry(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) {
    return null;
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes)) as {
      exp?: unknown;
    };

    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isCacheValid(entry: CachedToken): boolean {
  return entry.expiresAt - TOKEN_EXPIRY_SKEW_MS > Date.now();
}

async function requestToken(): Promise<string | null> {
  try {
    const { authClient } = await import("@/lib/auth-client");
    const { data, error } = await authClient.token();

    if (error || typeof data?.token !== "string" || data.token.length === 0) {
      return null;
    }

    return data.token;
  } catch {
    return null;
  }
}

export async function getAccessToken({
  forceRefresh = false,
}: { forceRefresh?: boolean } = {}): Promise<string | null> {
  if (typeof window === "undefined") {
    return null;
  }

  if (!forceRefresh) {
    if (cachedToken && isCacheValid(cachedToken)) {
      return cachedToken.token;
    }

    if (pendingToken) {
      return pendingToken;
    }
  } else {
    cachedToken = null;
  }

  const request = (async () => {
    const token = await requestToken();

    if (token) {
      const expiresAt =
        decodeTokenExpiry(token) ?? Date.now() + DEFAULT_TOKEN_LIFETIME_MS;
      cachedToken = { token, expiresAt };
    }

    return token;
  })();

  pendingToken = request;

  try {
    return await request;
  } finally {
    if (pendingToken === request) {
      pendingToken = null;
    }
  }
}

export function clearAccessTokenCache(): void {
  cachedToken = null;
  pendingToken = null;
}
