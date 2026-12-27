"use client";

import Image from "next/image";
import {
  Banknote,
  ImageIcon,
  ScrollText,
} from "lucide-react";
import { PaymentStatusBadge } from "@/components/requests/PaymentStatusBadge";
import { formatPricePerKg } from "@/lib/categories";
import {
  formatCurrency,
  formatDateTime,
  formatWeightKg,
  getRequestActualWeightKg,
  type RequestDetails,
} from "@/lib/requests";

const labelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";

function hasRecordedActualWeight(value: number | null): boolean {
  return typeof value === "number" && Number.isFinite(value);
}

export function OperatorRecordedCollectionCard({
  request,
}: {
  request: RequestDetails;
}) {
  const items = Array.isArray(request.items) ? request.items : [];
  const hasActualWeights = items.some((item) =>
    hasRecordedActualWeight(item.actualWeightKg)
  );
  const totalActualWeight = getRequestActualWeightKg(request);

  return (
    <section
      aria-labelledby="operator-recorded-collection-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="operator-recorded-collection-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Recorded Collection
          </h2>
          <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
            Read-only collection details recorded for this request.
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
        >
          <ScrollText className="size-5" />
        </span>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className={labelClasses}>Collection Date</dt>
          <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
            {request.collectedAt
              ? formatDateTime(request.collectedAt)
              : "Not recorded"}
          </dd>
        </div>

        <div>
          <dt className={labelClasses}>
            Total Actual Collected Weight
          </dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-midnight tabular-nums">
            {hasActualWeights
              ? formatWeightKg(totalActualWeight)
              : "Not recorded"}
          </dd>
        </div>

        <div className="sm:col-span-2">
          <dt className={labelClasses}>Collection Notes</dt>
          <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
            {request.collectionNotes?.trim() ||
              "No collection notes were recorded."}
          </dd>
        </div>

        <div className="sm:col-span-2">
          <dt className={labelClasses}>
            Collection Proof Image
          </dt>
          {request.collectionProofImageUrl ? (
            <div className="relative mt-2 aspect-[16/10] w-full max-w-sm overflow-hidden rounded-md border border-border bg-slate-50">
              <Image
                src={request.collectionProofImageUrl}
                alt="Collection proof"
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 380px"
                className="object-cover"
              />
            </div>
          ) : (
            <dd className="mt-2 flex items-center gap-2 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-3 py-3 font-sans text-xs leading-5 text-ink/55">
              <ImageIcon
                className="size-4 shrink-0 text-forest"
                aria-hidden="true"
              />
              No collection proof image was provided.
            </dd>
          )}
        </div>
      </dl>
    </section>
  );
}

export function OperatorFinalFeeCard({
  request,
}: {
  request: RequestDetails;
}) {
  const items = Array.isArray(request.items) ? request.items : [];
  const hasFinalFee =
    typeof request.finalFee === "number" &&
    Number.isFinite(request.finalFee);
  const currency = request.currency || "BDT";

  return (
    <section
      aria-labelledby="operator-final-fee-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="operator-final-fee-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Final Fee &amp; Payment
          </h2>
          <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
            The final collection fee is calculated by the backend
            from actual collected weight and saved category prices.
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
        >
          <Banknote className="size-5" />
        </span>
      </div>

      <div className="mt-4 rounded-md border border-forest/20 bg-mint/20 p-4">
        <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green/70">
          Final Collection Fee
        </p>
        <p className="mt-1 font-heading text-2xl font-bold tracking-tight text-forest tabular-nums">
          {hasFinalFee
            ? formatCurrency(request.finalFee)
            : "Not calculated yet"}
        </p>
        {hasFinalFee ? (
          <p className="mt-1 font-sans text-[11px] text-ink/55">
            Currency: {currency} (৳)
          </p>
        ) : null}
      </div>

      <p className="mt-3 font-sans text-xs leading-5 text-ink/55">
        This amount is read-only. It is computed by GreenCycle as the
        sum of each category&apos;s actual collected weight multiplied
        by its saved price per kg. Category unit prices and the final
        amount cannot be edited.
      </p>

      <dl className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-slate-50/60 px-3 py-2.5">
          <dt className={labelClasses}>Payment Status</dt>
          <dd className="mt-0.5">
            <PaymentStatusBadge
              status={request.paymentStatus}
            />
          </dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-border pt-4">
        <p className={labelClasses}>
          Category Weights &amp; Saved Prices (Read-only)
        </p>

        {items.length === 0 ? (
          <p className="mt-2 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-3 py-3 font-sans text-xs leading-5 text-ink/55">
            No waste categories are recorded for this request.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {items.map((item, index) => (
              <li
                key={`${item.categoryId}-${index}`}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <span className="min-w-0 break-words font-sans text-sm font-medium text-ink/80">
                  {item.categoryNameSnapshot?.trim() || "—"}
                </span>
                <span className="shrink-0 font-sans text-xs text-ink/60">
                  {hasRecordedActualWeight(item.actualWeightKg)
                    ? `Actual: ${formatWeightKg(
                        item.actualWeightKg
                      )}`
                    : "Actual: Not recorded"}{" "}
                  · Saved rate:{" "}
                  {formatPricePerKg(item.pricePerKgSnapshot)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
