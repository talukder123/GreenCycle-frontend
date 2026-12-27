import { ApiError } from "@/lib/api/client";

export const ECOMATE_MESSAGE_MAX_LENGTH = 2000;
export const ECOMATE_MAX_HISTORY_MESSAGES = 20;
export const ECOMATE_MAX_TOTAL_CONTENT_LENGTH = 16000;
export const ECOMATE_MAX_REQUEST_BYTES = 32 * 1024;

export const ECOMATE_SUGGESTED_QUESTIONS = [
  "What waste categories does GreenCycle accept?",
  "What are the current price rates per kg?",
  "Which collection areas and cities are available?",
  "How should I prepare waste for pickup?",
] as const;

export type EcoMateRole = "user" | "assistant";

export type EcoMateApiMessage = {
  role: EcoMateRole;
  content: string;
};

export type EcoMateChatInput = {
  messages: EcoMateApiMessage[];
};

export type EcoMateChatResult = {
  response: string;
};

export type EcoMateErrorInfo = {
  message: string;
  canRetry: boolean;
};

export function getEcoMateErrorMessage(
  error: unknown
): EcoMateErrorInfo {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 400:
        return {
          message:
            error.message.trim() ||
            "Please check your message and try again.",
          canRetry: false,
        };
      case 413:
        return {
          message:
            "This conversation is too large. Clear the chat and try again.",
          canRetry: false,
        };
      case 429:
        return {
          message:
            "Too many requests right now. Please wait a moment and try again.",
          canRetry: true,
        };
      case 502:
      case 503:
        return {
          message:
            "EcoMate is temporarily unavailable. Please try again.",
          canRetry: true,
        };
      case 504:
        return {
          message:
            "EcoMate took too long to respond. Please try again.",
          canRetry: true,
        };
      case 0:
        return {
          message:
            "Could not reach EcoMate. Check your connection and try again.",
          canRetry: true,
        };
      default:
        return {
          message:
            error.message.trim() ||
            "EcoMate could not respond. Please try again.",
          canRetry: true,
        };
    }
  }

  return {
    message: "EcoMate could not respond. Please try again.",
    canRetry: true,
  };
}
