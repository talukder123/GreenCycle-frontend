"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { aiApi } from "@/lib/api/ai";
import {
  ECOMATE_MAX_HISTORY_MESSAGES,
  ECOMATE_MAX_REQUEST_BYTES,
  ECOMATE_MAX_TOTAL_CONTENT_LENGTH,
  ECOMATE_MESSAGE_MAX_LENGTH,
  getEcoMateErrorMessage,
  type EcoMateApiMessage,
  type EcoMateErrorInfo,
  type EcoMateRole,
} from "@/lib/ai-chat";

export type EcoMatePanelState = "closed" | "open" | "minimized";

export type EcoMateDisplayMessage = {
  id: string;
  role: EcoMateRole;
  content: string;
};

type EcoMateContextValue = {
  messages: EcoMateDisplayMessage[];
  panelState: EcoMatePanelState;
  isSending: boolean;
  error: EcoMateErrorInfo | null;
  openChat: () => void;
  minimizeChat: () => void;
  closeChat: () => void;
  clearChat: () => void;
  sendMessage: (content: string) => boolean;
  retryLastMessage: () => void;
};

const EcoMateContext = createContext<EcoMateContextValue | null>(
  null
);

function toApiMessages(
  messages: EcoMateDisplayMessage[]
): EcoMateApiMessage[] {
  return messages.map((message) => ({
    role: message.role,
    content: message.content,
  }));
}

function getPayloadByteLength(
  messages: EcoMateApiMessage[]
): number {
  return new TextEncoder().encode(
    JSON.stringify({ messages })
  ).length;
}

function validateOutgoingMessage(
  existingMessages: EcoMateDisplayMessage[],
  content: string
): string | null {
  if (content.length > ECOMATE_MESSAGE_MAX_LENGTH) {
    return `Messages can be up to ${ECOMATE_MESSAGE_MAX_LENGTH} characters.`;
  }

  const nextMessages: EcoMateDisplayMessage[] = [
    ...existingMessages,
    {
      id: "validation-check",
      role: "user",
      content,
    },
  ];

  if (nextMessages.length > ECOMATE_MAX_HISTORY_MESSAGES) {
    return `Conversation limit reached (${ECOMATE_MAX_HISTORY_MESSAGES} messages). Clear the chat to start a new conversation.`;
  }

  if (
    nextMessages.some(
      (message) =>
        message.content.length > ECOMATE_MESSAGE_MAX_LENGTH
    )
  ) {
    return "Conversation contains a message that is too long. Clear the chat to continue.";
  }

  const totalContentLength = nextMessages.reduce(
    (total, message) => total + message.content.length,
    0
  );

  if (totalContentLength > ECOMATE_MAX_TOTAL_CONTENT_LENGTH) {
    return "Conversation is too long. Clear the chat to continue.";
  }

  if (
    getPayloadByteLength(toApiMessages(nextMessages)) >
    ECOMATE_MAX_REQUEST_BYTES
  ) {
    return "Conversation is too large. Clear the chat to continue.";
  }

  return null;
}

export function EcoMateProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [messages, setMessages] = useState<
    EcoMateDisplayMessage[]
  >([]);
  const [panelState, setPanelState] =
    useState<EcoMatePanelState>("closed");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<EcoMateErrorInfo | null>(
    null
  );

  const messagesRef = useRef<EcoMateDisplayMessage[]>([]);
  const sendingRef = useRef(false);
  const messageIdRef = useRef(0);

  const createMessageId = useCallback(() => {
    messageIdRef.current += 1;
    return `ecomate-${messageIdRef.current}`;
  }, []);

  const startRequest = useCallback(
    async (requestMessages: EcoMateDisplayMessage[]) => {
      sendingRef.current = true;
      setIsSending(true);
      setError(null);

      try {
        const result = await aiApi.chat(
          toApiMessages(requestMessages)
        );
        const responseText =
          typeof result?.response === "string"
            ? result.response.trim()
            : "";

        if (responseText.length === 0) {
          setError({
            message:
              "EcoMate did not return a response. Please try again.",
            canRetry: true,
          });
          return;
        }

        const assistantMessage: EcoMateDisplayMessage = {
          id: createMessageId(),
          role: "assistant",
          content: responseText,
        };
        const nextMessages = [
          ...messagesRef.current,
          assistantMessage,
        ];

        messagesRef.current = nextMessages;
        setMessages(nextMessages);
      } catch (requestError) {
        setError(getEcoMateErrorMessage(requestError));
      } finally {
        sendingRef.current = false;
        setIsSending(false);
      }
    },
    [createMessageId]
  );

  const sendMessage = useCallback(
    (rawContent: string): boolean => {
      const content = rawContent.trim();

      if (content.length === 0 || sendingRef.current) {
        return false;
      }

      const validationError = validateOutgoingMessage(
        messagesRef.current,
        content
      );

      if (validationError) {
        setError({
          message: validationError,
          canRetry: false,
        });
        return false;
      }

      const userMessage: EcoMateDisplayMessage = {
        id: createMessageId(),
        role: "user",
        content,
      };
      const nextMessages = [
        ...messagesRef.current,
        userMessage,
      ];

      messagesRef.current = nextMessages;
      setMessages(nextMessages);
      void startRequest(nextMessages);
      return true;
    },
    [createMessageId, startRequest]
  );

  const retryLastMessage = useCallback(() => {
    if (sendingRef.current) {
      return;
    }

    const currentMessages = messagesRef.current;
    const latestMessage =
      currentMessages[currentMessages.length - 1];

    if (!latestMessage || latestMessage.role !== "user") {
      return;
    }

    void startRequest(currentMessages);
  }, [startRequest]);

  const openChat = useCallback(() => {
    setPanelState("open");
  }, []);

  const minimizeChat = useCallback(() => {
    setPanelState("minimized");
  }, []);

  const closeChat = useCallback(() => {
    setPanelState("closed");
  }, []);

  const clearChat = useCallback(() => {
    if (sendingRef.current) {
      return;
    }

    messagesRef.current = [];
    setMessages([]);
    setError(null);
  }, []);

  const value = useMemo<EcoMateContextValue>(
    () => ({
      messages,
      panelState,
      isSending,
      error,
      openChat,
      minimizeChat,
      closeChat,
      clearChat,
      sendMessage,
      retryLastMessage,
    }),
    [
      messages,
      panelState,
      isSending,
      error,
      openChat,
      minimizeChat,
      closeChat,
      clearChat,
      sendMessage,
      retryLastMessage,
    ]
  );

  return (
    <EcoMateContext.Provider value={value}>
      {children}
    </EcoMateContext.Provider>
  );
}

export function useEcoMate(): EcoMateContextValue {
  const context = useContext(EcoMateContext);

  if (!context) {
    throw new Error(
      "useEcoMate must be used within an EcoMateProvider."
    );
  }

  return context;
}
