const AUTH_ERROR_MESSAGES: Record<string, string> = {
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists.",
  INVALID_EMAIL: "Enter a valid email address.",
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email or password.",
  INVALID_PASSWORD: "Incorrect email or password.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters long.",
  PASSWORD_TOO_LONG: "Password is too long.",
  EMAIL_PASSWORD_DISABLED: "Email and password sign-in is not available.",
  EMAIL_NOT_VERIFIED: "Please verify your email address before signing in.",
  ROLE_NOT_ALLOWED: "Role selection is not permitted.",
  INVALID_INPUT: "Please check the details you submitted and try again.",
};

type ErrorWithDetails = {
  code?: unknown;
  message?: unknown;
};

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const details = error as ErrorWithDetails;

    if (typeof details.code === "string" && AUTH_ERROR_MESSAGES[details.code]) {
      return AUTH_ERROR_MESSAGES[details.code];
    }

    if (typeof details.message === "string" && details.message.trim()) {
      const normalizedMessage = details.message.toLowerCase();

      if (
        normalizedMessage.includes("already exists") ||
        normalizedMessage.includes("already registered")
      ) {
        return AUTH_ERROR_MESSAGES.USER_ALREADY_EXISTS;
      }

      if (
        normalizedMessage.includes("account not linked") ||
        normalizedMessage.includes("unable to link account")
      ) {
        return "An account with this email already exists. Sign in with your original method or use another Google account.";
      }

      if (
        normalizedMessage.includes("invalid email or password") ||
        normalizedMessage.includes("invalid password")
      ) {
        return AUTH_ERROR_MESSAGES.INVALID_EMAIL_OR_PASSWORD;
      }

      return details.message;
    }
  }

  return fallback;
}
