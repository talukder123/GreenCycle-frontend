import { cn } from "@/lib/utils";

export function RequestCategoryChips({
  names,
  maxVisible = 2,
  className,
}: {
  names: string[];
  maxVisible?: number;
  className?: string;
}) {
  if (names.length === 0) {
    return <span className="font-sans text-sm text-ink/50">—</span>;
  }

  const visibleNames = names.slice(0, maxVisible);
  const hiddenNames = names.slice(maxVisible);

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {visibleNames.map((name, index) => (
        <span
          key={`${name}-${index}`}
          title={name}
          className="inline-block max-w-[150px] truncate rounded-sm border border-forest/15 bg-mint/20 px-1.5 py-0.5 align-middle font-sans text-[11px] font-medium leading-4 text-deep-green"
        >
          {name}
        </span>
      ))}
      {hiddenNames.length > 0 ? (
        <span
          title={hiddenNames.join(", ")}
          className="inline-block rounded-sm border border-border bg-slate-50 px-1.5 py-0.5 align-middle font-heading text-[11px] font-semibold leading-4 text-ink/60"
        >
          +{hiddenNames.length} more
        </span>
      ) : null}
    </div>
  );
}
