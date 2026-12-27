import {
  formatWeightKg,
  type RequestDetails,
  type RequestItem,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";

function sumItemWeight(
  items: RequestItem[],
  pickWeight: (item: RequestItem) => number | null
): number {
  return items.reduce((total, item) => {
    const value = pickWeight(item);

    return typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0
      ? total + value
      : total;
  }, 0);
}

function formatOptionalWeight(value: number | null): string {
  return typeof value === "number" && Number.isFinite(value)
    ? formatWeightKg(value)
    : "—";
}

function ProcessingStatusBadge({
  status,
}: {
  status: RequestItem["processingStatus"];
}) {
  const isProcessed = status === "PROCESSED";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] ${
        isProcessed
          ? "border-forest/25 bg-mint/30 text-deep-green"
          : "border-amber-500/25 bg-amber-50 text-amber-800"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${
          isProcessed ? "bg-forest" : "bg-amber-500"
        }`}
      />
      {isProcessed ? "Processed" : "Pending"}
    </span>
  );
}

export function RequestRecyclingSection({
  request,
}: {
  request: RequestDetails;
}) {
  const items = Array.isArray(request.items) ? request.items : [];
  const hasRecyclingData = items.some(
    (item) =>
      (typeof item.recyclableWeightKg === "number" &&
        Number.isFinite(item.recyclableWeightKg)) ||
      (typeof item.nonRecyclableWeightKg === "number" &&
        Number.isFinite(item.nonRecyclableWeightKg)) ||
      item.processingStatus === "PROCESSED" ||
      Boolean(item.recyclingCentre?.trim()) ||
      Boolean(item.processingNotes?.trim())
  );
  const totalRecyclable = sumItemWeight(
    items,
    (item) => item.recyclableWeightKg
  );
  const totalNonRecyclable = sumItemWeight(
    items,
    (item) => item.nonRecyclableWeightKg
  );
  const processedCount = items.filter(
    (item) => item.processingStatus === "PROCESSED"
  ).length;

  return (
    <section
      aria-labelledby="request-recycling-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div>
        <h2
          id="request-recycling-heading"
          className="font-heading text-lg font-bold tracking-tight text-midnight"
        >
          Recycling Summary
        </h2>
        <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
          Sorting and recycling weights recorded by the operator after
          payment.
        </p>
      </div>

      {!hasRecyclingData ? (
        <div className="mt-4 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-6 text-center">
          <p className="font-heading text-sm font-semibold text-midnight">
            Recycling details not recorded yet
          </p>
          <p className="mx-auto mt-1 max-w-md font-sans text-xs leading-5 text-ink/55">
            Recyclable and non-recyclable weights will appear here once
            the collection is paid and sorted by the operator.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-border bg-slate-50/60 p-3">
              <p className={labelClasses}>Total Recyclable</p>
              <p className="mt-1 font-heading text-lg font-bold text-forest tabular-nums">
                {formatWeightKg(totalRecyclable)}
              </p>
            </div>
            <div className="rounded-md border border-border bg-slate-50/60 p-3">
              <p className={labelClasses}>
                Total Non-Recyclable
              </p>
              <p className="mt-1 font-heading text-lg font-bold text-midnight tabular-nums">
                {formatWeightKg(totalNonRecyclable)}
              </p>
            </div>
            <div className="rounded-md border border-border bg-slate-50/60 p-3">
              <p className={labelClasses}>
                Categories Processed
              </p>
              <p className="mt-1 font-heading text-lg font-bold text-midnight tabular-nums">
                {processedCount} / {items.length}
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {items.map((item, index) => (
              <li
                key={`${item.categoryId}-${index}`}
                className="rounded-md border border-border bg-slate-50/40 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="break-words font-heading text-sm font-semibold text-midnight">
                      {item.categoryNameSnapshot?.trim() || "—"}
                    </p>
                    <p className="mt-1 font-sans text-xs text-ink/55">
                      Actual weight:{" "}
                      {formatOptionalWeight(item.actualWeightKg)}
                    </p>
                  </div>
                  <ProcessingStatusBadge
                    status={item.processingStatus}
                  />
                </div>

                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className={labelClasses}>Recyclable</dt>
                    <dd className="mt-1 font-sans text-sm text-ink/75">
                      {formatOptionalWeight(item.recyclableWeightKg)}
                    </dd>
                  </div>
                  <div>
                    <dt className={labelClasses}>
                      Non-Recyclable
                    </dt>
                    <dd className="mt-1 font-sans text-sm text-ink/75">
                      {formatOptionalWeight(
                        item.nonRecyclableWeightKg
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className={labelClasses}>
                      Recycling Centre
                    </dt>
                    <dd className="mt-1 break-words font-sans text-sm text-ink/75">
                      {item.recyclingCentre?.trim() || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className={labelClasses}>
                      Processing Notes
                    </dt>
                    <dd className="mt-1 whitespace-pre-line break-words font-sans text-sm leading-6 text-ink/75">
                      {item.processingNotes?.trim() || "—"}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
