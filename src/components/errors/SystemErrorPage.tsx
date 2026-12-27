import type { ReactNode } from "react";

export const systemErrorPrimaryActionClasses =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-forest px-6 font-heading text-sm font-semibold text-white transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-70 sm:w-auto";

export const systemErrorSecondaryActionClasses =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-forest/30 bg-white px-6 font-heading text-sm font-semibold text-deep-green transition-colors duration-200 hover:border-forest/60 hover:bg-mint/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-70 sm:w-auto";

export function SystemErrorPage({
  code,
  title,
  description,
  actions,
}: {
  code: string;
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <main className="relative flex flex-1 items-center overflow-hidden bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-4 h-80 w-80 rounded-full bg-mint/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 bottom-0 h-80 w-80 rounded-full bg-mint/30 blur-3xl"
      />

      <section className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
        <p className="font-heading text-[clamp(5.5rem,16vw,9rem)] font-bold leading-none tracking-[-0.05em] text-midnight">
          {code}
        </p>

        <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight sm:text-4xl lg:text-5xl">
          {title}
        </h1>

        <p className="mx-auto mt-5 max-w-xl font-sans text-base leading-7 text-ink/75 sm:text-lg sm:leading-8">
          {description}
        </p>

        <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
          {actions}
        </div>
      </section>
    </main>
  );
}
