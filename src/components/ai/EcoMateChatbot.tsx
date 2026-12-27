"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  ChevronUp,
  CircleAlert,
  LoaderCircle,
  MessageCircle,
  Minus,
  Recycle,
  RefreshCw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  useEcoMate,
  type EcoMateDisplayMessage,
} from "@/components/ai/EcoMateProvider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  ECOMATE_MESSAGE_MAX_LENGTH,
  ECOMATE_SUGGESTED_QUESTIONS,
} from "@/lib/ai-chat";

const iconButtonClasses =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-md! text-ink/55 transition-colors duration-200 hover:bg-mint/30 hover:text-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none";

function EcoMateAvatar({ small = false }: { small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest ${
        small ? "size-7" : "size-9"
      }`}
    >
      <Recycle className={small ? "size-3.5" : "size-4"} />
    </span>
  );
}

function MessageBubble({
  message,
}: {
  message: EcoMateDisplayMessage;
}) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-md bg-forest px-3 py-2 font-sans text-sm leading-5 text-white">
          {message.content}
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2">
      <EcoMateAvatar small />
      <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-md border border-deep-green/15 bg-white px-3 py-2 font-sans text-sm leading-5 text-ink/80">
        {message.content}
      </p>
    </div>
  );
}

function LoadingBubble() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-end gap-2"
    >
      <EcoMateAvatar small />
      <div className="inline-flex items-center gap-2 rounded-md border border-deep-green/15 bg-white px-3 py-2.5 font-sans text-xs text-ink/60">
        <LoaderCircle
          className="size-4 text-forest motion-safe:animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
        EcoMate is thinking...
      </div>
    </div>
  );
}

function WelcomePanel({
  disabled,
  onAsk,
}: {
  disabled: boolean;
  onAsk: (question: string) => void;
}) {
  return (
    <div>
      <div className="flex items-start gap-2">
        <EcoMateAvatar small />
        <p className="max-w-[85%] rounded-md border border-deep-green/15 bg-white px-3 py-2 font-sans text-sm leading-5 text-ink/80">
          Hi, I&apos;m EcoMate. Ask me about GreenCycle waste
          categories, prices, or collection areas.
        </p>
      </div>

      <div className="mt-3">
        <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
          Suggested questions
        </p>
        <div className="mt-1.5 grid gap-1.5">
          {ECOMATE_SUGGESTED_QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              disabled={disabled}
              onClick={() => onAsk(question)}
              className="rounded-md border border-forest/20 bg-white px-2.5 py-2 text-left font-sans text-xs leading-5 text-ink/75 transition-colors duration-200 hover:border-forest/40 hover:bg-mint/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EcoMateChatbot() {
  const {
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
  } = useEcoMate();

  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const canSend = input.trim().length > 0 && !isSending;
  const canClear =
    !isSending && (messages.length > 0 || error !== null);

  useEffect(() => {
    if (panelState !== "open") {
      return;
    }

    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);

    return () => {
      window.clearTimeout(timer);
    };
  }, [panelState]);

  useEffect(() => {
    if (panelState !== "open") {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, isSending, error, panelState]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSend) {
      return;
    }

    const accepted = sendMessage(input);

    if (accepted) {
      setInput("");
    }
  }

  function handleTextareaKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  function handleClear() {
    if (isSending) {
      return;
    }

    clearChat();
    setInput("");
  }

  function handleSuggestedQuestion(question: string) {
    sendMessage(question);
  }

  if (panelState === "closed") {
    return (
      <Button
        type="button"
        onClick={openChat}
        aria-label="Open EcoMate chat"
        className="fixed bottom-4 right-4 z-50 inline-flex h-12 items-center gap-2 rounded-lg border border-forest/25 bg-forest px-4 font-heading text-sm font-semibold text-white shadow-lg transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-reduce:transition-none"
      >
        <MessageCircle className="size-5" aria-hidden="true" />
        EcoMate
      </Button>
    );
  }

  if (panelState === "minimized") {
    return (
      <div
        role="region"
        aria-label="Minimized EcoMate chat"
        className="fixed bottom-3 left-3 right-3 z-50 flex items-center gap-2 rounded-lg border border-deep-green/20 bg-white px-3 py-2.5 shadow-lg sm:left-auto sm:right-4 sm:bottom-4 sm:w-72"
      >
        <button
          type="button"
          onClick={openChat}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
        >
          <EcoMateAvatar small />
          <span className="min-w-0">
            <span className="block truncate font-heading text-sm font-bold text-midnight">
              EcoMate
            </span>
            <span className="block truncate font-sans text-[11px] text-ink/55">
              GreenCycle Recycling Assistant
            </span>
          </span>
        </button>

        <Button
          type="button"
          variant="ghost"
          onClick={openChat}
          aria-label="Expand chat"
          title="Expand chat"
          className={iconButtonClasses}
        >
          <ChevronUp className="size-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={closeChat}
          aria-label="Close chat"
          title="Close chat"
          className={iconButtonClasses}
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-labelledby="ecomate-title"
      className="fixed inset-3 z-50 flex min-h-0 flex-col overflow-hidden rounded-lg border border-deep-green/20 bg-white shadow-lg motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-200 sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[min(34rem,calc(100dvh-2rem))] sm:w-[24rem]"
    >
      <header className="flex items-center justify-between gap-2 border-b border-deep-green/15 bg-white px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <EcoMateAvatar />
          <div className="min-w-0">
            <h2
              id="ecomate-title"
              className="truncate font-heading text-sm font-bold text-midnight"
            >
              EcoMate
            </h2>
            <p className="truncate font-sans text-[11px] text-ink/55">
              GreenCycle Recycling Assistant
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            onClick={handleClear}
            disabled={!canClear}
            aria-label="Clear chat"
            title="Clear chat"
            className={iconButtonClasses}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={minimizeChat}
            aria-label="Minimize chat"
            title="Minimize chat"
            className={iconButtonClasses}
          >
            <Minus className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={closeChat}
            aria-label="Close chat"
            title="Close chat"
            className={iconButtonClasses}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </header>

      <div
        role="log"
        aria-live="polite"
        aria-label="EcoMate conversation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-surface/50 px-3 py-3"
      >
        <div className="space-y-3">
          {messages.length === 0 ? (
            <WelcomePanel
              disabled={isSending}
              onAsk={handleSuggestedQuestion}
            />
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
              />
            ))
          )}

          {isSending ? <LoadingBubble /> : null}
        </div>
        <div ref={messagesEndRef} aria-hidden="true" />
      </div>

      <div className="border-t border-deep-green/15 bg-white">
        {error ? (
          <div
            role="alert"
            className="mx-3 mt-3 flex flex-col gap-2 rounded-md border border-destructive/20 bg-destructive/5 p-2.5 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-2">
              <CircleAlert
                className="mt-0.5 size-4 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <p className="break-words font-sans text-xs leading-5 text-ink/75">
                {error.message}
              </p>
            </div>

            {error.canRetry ? (
              <button
                type="button"
                onClick={retryLastMessage}
                disabled={isSending}
                className="inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-md border border-forest/25 bg-white px-2 font-heading text-[11px] font-semibold text-deep-green transition-colors duration-200 hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
              >
                <RefreshCw
                  className="size-3.5"
                  aria-hidden="true"
                />
                Retry
              </button>
            ) : null}
          </div>
        ) : null}

        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 p-3"
        >
          <label htmlFor="ecomate-input" className="sr-only">
            Ask EcoMate a question
          </label>
          <Textarea
            ref={textareaRef}
            id="ecomate-input"
            name="message"
            value={input}
            onChange={(event) =>
              setInput(event.target.value)
            }
            onKeyDown={handleTextareaKeyDown}
            maxLength={ECOMATE_MESSAGE_MAX_LENGTH}
            rows={1}
            autoComplete="off"
            placeholder="Ask EcoMate..."
            aria-describedby="ecomate-input-help"
            className="min-h-10 max-h-28 resize-none overflow-y-auto rounded-md! border-deep-green/15 bg-surface/70 px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15"
          />
          <p id="ecomate-input-help" className="sr-only">
            Press Enter to send. Press Shift and Enter for a new
            line.
          </p>

          <Button
            type="submit"
            disabled={!canSend}
            aria-label="Send message"
            title="Send message"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-forest p-0 text-white shadow-sm transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
          >
            {isSending ? (
              <LoaderCircle
                className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
