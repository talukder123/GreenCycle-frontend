import { CheckCircle2, PowerOff } from "lucide-react";

export function RecyclingCenterStatusBadge({
  isActive,
}: {
  isActive: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap ${
        isActive
          ? "border-forest/20 bg-mint/30 text-deep-green"
          : "border-border bg-surface text-ink/60"
      }`}
    >
      {isActive ? (
        <CheckCircle2 className="size-3.5" aria-hidden="true" />
      ) : (
        <PowerOff className="size-3.5" aria-hidden="true" />
      )}
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
