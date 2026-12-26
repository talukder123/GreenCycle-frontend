import { REQUEST_STATUS_META, type RequestStatus } from "@/lib/requests";

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const meta = REQUEST_STATUS_META[status];

  if (!meta) {
    return (
      <span className="inline-flex items-center rounded-md border border-border bg-surface px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap text-ink/60">
        {status}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap ${meta.badgeClass}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 shrink-0 rounded-full ${meta.dotClass}`}
      />
      {meta.label}
    </span>
  );
}
