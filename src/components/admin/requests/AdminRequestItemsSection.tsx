import { RequestCategoryChips } from "@/components/requests/RequestCategoryChips";
import { formatPricePerKg } from "@/lib/categories";
import {
  formatWeightKg,
  getRequestActualWeightKg,
  getRequestCategoryNames,
  getRequestEstimatedWeightKg,
  type RequestDetails,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";
const mobileLabelClasses =
  "block font-heading text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/40 sm:hidden";

function ProcessingStatusBadge({
  status,
}: {
  status: "PENDING" | "PROCESSED";
}) {
  const isProcessed = status === "PROCESSED";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-heading text-[10px] font-semibold uppercase tracking-[0.12em] ${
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

export function AdminRequestItemsSection({
  request,
}: {
  request: RequestDetails;
}) {
  const items = Array.isArray(request.items) ? request.items : [];
  const hasActualWeights = items.some(
    (item) =>
      typeof item.actualWeightKg === "number" &&
      Number.isFinite(item.actualWeightKg)
  );
  const totalEstimatedWeight =
    getRequestEstimatedWeightKg(request);
  const totalActualWeight = getRequestActualWeightKg(request);

  return (
    <section
      aria-labelledby="admin-request-items-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="admin-request-items-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Waste Categories &amp; Quantities
          </h2>
          <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
            Categories, estimated quantities, actual collected
            weights, and saved rates for this request.
          </p>
        </div>
        <RequestCategoryChips
          names={getRequestCategoryNames(request)}
          maxVisible={3}
        />
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-6 text-center font-sans text-sm leading-6 text-ink/60">
          No waste categories have been recorded for this request.
        </p>
      ) : (
        <>
          <div className="mt-5">
            <div className="hidden gap-3 border-b border-border pb-2 sm:grid sm:grid-cols-[minmax(0,1fr)_120px_130px_120px]">
              <span className={labelClasses}>Category</span>
              <span className={labelClasses}>
                Estimated Qty
              </span>
              <span className={labelClasses}>
                Actual Collected
              </span>
              <span className={labelClasses}>Saved Rate</span>
            </div>

            <ul className="divide-y divide-border">
              {items.map((item, index) => (
                <li
                  key={`${item.categoryId}-${index}`}
                  className="grid grid-cols-2 gap-x-3 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_120px_130px_120px] sm:items-center sm:gap-3"
                >
                  <div className="col-span-2 min-w-0 sm:col-span-1">
                    <p className="break-words font-heading text-sm font-semibold text-midnight">
                      {item.categoryNameSnapshot?.trim() || "—"}
                    </p>
                    <div className="mt-1.5">
                      <ProcessingStatusBadge
                        status={item.processingStatus}
                      />
                    </div>
                  </div>

                  <div>
                    <span className={mobileLabelClasses}>
                      Estimated Qty
                    </span>
                    <span className="font-sans text-xs text-ink/75 sm:text-sm">
                      {formatWeightKg(item.estimatedWeightKg)}
                    </span>
                  </div>

                  <div>
                    <span className={mobileLabelClasses}>
                      Actual Collected
                    </span>
                    <span className="font-sans text-xs text-ink/75 sm:text-sm">
                      {typeof item.actualWeightKg === "number" &&
                      Number.isFinite(item.actualWeightKg)
                        ? formatWeightKg(item.actualWeightKg)
                        : "Not recorded"}
                    </span>
                  </div>

                  <div>
                    <span className={mobileLabelClasses}>
                      Saved Rate
                    </span>
                    <span className="font-sans text-xs text-ink/75 sm:text-sm">
                      {formatPricePerKg(item.pricePerKgSnapshot)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <div className="rounded-md border border-border bg-slate-50/60 p-3">
              <p className={labelClasses}>
                Total Estimated Weight
              </p>
              <p className="mt-1 font-heading text-lg font-bold text-midnight tabular-nums">
                {formatWeightKg(totalEstimatedWeight)}
              </p>
            </div>

            <div className="rounded-md border border-forest/20 bg-mint/20 p-3">
              <p className={labelClasses}>
                Total Actual Collected Weight
              </p>
              <p className="mt-1 font-heading text-lg font-bold text-forest tabular-nums">
                {hasActualWeights
                  ? formatWeightKg(totalActualWeight)
                  : "Not collected yet"}
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
