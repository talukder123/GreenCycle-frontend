export function OperatorStatusBadge({
  active,
}: {
  active: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap ${
        active
          ? "border-forest/25 bg-mint/30 text-deep-green"
          : "border-border bg-slate-100 text-ink/60"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${
          active ? "bg-forest" : "bg-ink/40"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}
