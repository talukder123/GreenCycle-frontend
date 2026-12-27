"use client";

import Image from "next/image";
import { CircleAlert, Info, Pencil } from "lucide-react";
import { editButtonClasses } from "@/components/dashboard/customer/request-pickup/form-styles";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import type { Area } from "@/lib/areas";
import { formatPricePerKg } from "@/lib/categories";
import type { ImageUploadState } from "@/lib/image-upload";
import {
  getAreaById,
  type RequestEstimate,
  type RequestPickupFieldErrors,
  type WizardStep,
} from "@/lib/request-pickup";
import {
  formatCurrency,
  formatDate,
  formatWeightKg,
} from "@/lib/requests";

const sectionClasses =
  "rounded-lg border border-deep-green/15 bg-slate-50/60 p-4 sm:p-5";
const sectionTitleClasses =
  "font-heading text-sm font-bold tracking-tight text-midnight";
const sectionDescriptionClasses =
  "mt-0.5 font-sans text-xs leading-5 text-ink/55";
const reviewLabelClasses =
  "font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45";
const columnLabelClasses =
  "font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45";
const mobileMetricLabelClasses =
  "block font-heading text-[10px] font-semibold uppercase tracking-[0.1em] text-ink/40 sm:hidden";

type ReviewSubmitStepProps = {
  estimate: RequestEstimate;
  description: string;
  address: string;
  areaId: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions: string;
  areas: Area[];
  wasteImage: ImageUploadState;
  confirmed: boolean;
  errors: RequestPickupFieldErrors;
  submitError: string | null;
  isSubmitting: boolean;
  onConfirmChange: (checked: boolean) => void;
  onEditStep: (step: WizardStep) => void;
};

export function ReviewSubmitStep({
  estimate,
  description,
  address,
  areaId,
  preferredDate,
  preferredTimeSlot,
  instructions,
  areas,
  wasteImage,
  confirmed,
  errors,
  submitError,
  isSubmitting,
  onConfirmChange,
  onEditStep,
}: ReviewSubmitStepProps) {
  const selectedArea = getAreaById(areas, areaId);
  const previewSrc =
    wasteImage.previewUrl ?? wasteImage.uploadedUrl;

  return (
    <div className="space-y-5">
      {submitError ? (
        <Alert
          variant="destructive"
          className="rounded-md border-destructive/20 bg-destructive/5 p-4"
        >
          <CircleAlert />
          <AlertTitle className="font-heading font-semibold">
            Your request was not submitted
          </AlertTitle>
          <AlertDescription>
            {submitError} Your details are preserved — review them and
            try submitting again.
          </AlertDescription>
        </Alert>
      ) : null}

      <section className={sectionClasses}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className={sectionTitleClasses}>
              Waste Categories &amp; Quantities
            </h3>
            <p className={sectionDescriptionClasses}>
              Estimated weights and fees based on current category
              prices.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onEditStep(1)}
              className={editButtonClasses}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Edit categories
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onEditStep(2)}
              className={editButtonClasses}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Edit quantities
            </button>
          </div>
        </div>

        <div className="mt-4">
          <div className="hidden gap-3 border-b border-border pb-2 sm:grid sm:grid-cols-[minmax(0,1fr)_110px_130px_110px]">
            <span className={columnLabelClasses}>Category</span>
            <span className={columnLabelClasses}>Est. Weight</span>
            <span className={columnLabelClasses}>Unit Price</span>
            <span className={`${columnLabelClasses} text-right`}>
              Est. Fee
            </span>
          </div>

          <ul className="divide-y divide-border">
            {estimate.rows.map((row) => (
              <li
                key={row.categoryId}
                className="grid grid-cols-3 gap-x-3 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_110px_130px_110px] sm:items-center sm:gap-3"
              >
                <p className="col-span-3 min-w-0 font-heading text-sm font-semibold text-midnight sm:col-span-1">
                  {row.categoryName}
                </p>

                <div>
                  <span className={mobileMetricLabelClasses}>
                    Est. Weight
                  </span>
                  <span className="font-sans text-xs text-ink/75 sm:text-sm">
                    {formatWeightKg(row.estimatedWeightKg)}
                  </span>
                </div>

                <div>
                  <span className={mobileMetricLabelClasses}>
                    Unit Price
                  </span>
                  <span className="font-sans text-xs text-ink/75 sm:text-sm">
                    {formatPricePerKg(row.pricePerKg)}
                  </span>
                </div>

                <div className="sm:text-right">
                  <span className={mobileMetricLabelClasses}>
                    Est. Fee
                  </span>
                  <span className="font-heading text-sm font-semibold text-forest tabular-nums">
                    {formatCurrency(row.estimatedFee)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-white px-3 py-2.5">
            <span className={reviewLabelClasses}>
              Total Estimated Weight
            </span>
            <span className="font-heading text-sm font-bold text-midnight tabular-nums">
              {formatWeightKg(estimate.totalEstimatedWeightKg)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-md border border-forest/20 bg-mint/20 px-3 py-2.5">
            <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green/70">
              Total Estimated Fee
            </span>
            <span className="font-heading text-sm font-bold text-forest tabular-nums">
              {formatCurrency(estimate.totalEstimatedFee)}
            </span>
          </div>
        </div>

        {description.trim() ? (
          <div className="mt-4 border-t border-border pt-3">
            <p className={reviewLabelClasses}>Description</p>
            <p className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/70">
              {description.trim()}
            </p>
          </div>
        ) : null}

        {previewSrc ? (
          <div className="mt-4 border-t border-border pt-3">
            <p className={reviewLabelClasses}>Waste Image</p>
            <div className="relative mt-2 aspect-[16/10] w-40 overflow-hidden rounded-md border border-border bg-white">
              <Image
                src={previewSrc}
                alt="Uploaded waste image"
                fill
                unoptimized
                sizes="160px"
                className="object-cover"
              />
            </div>
          </div>
        ) : null}
      </section>

      <section className={sectionClasses}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className={sectionTitleClasses}>Pickup Information</h3>
            <p className={sectionDescriptionClasses}>
              Where and when the collection should happen.
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onEditStep(3)}
            className={editButtonClasses}
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit pickup details
          </button>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className={reviewLabelClasses}>Pickup Address</dt>
            <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
              {address.trim() || "—"}
            </dd>
          </div>

          <div>
            <dt className={reviewLabelClasses}>Pickup Area</dt>
            <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
              {selectedArea
                ? `${selectedArea.name}, ${selectedArea.city}`
                : "—"}
            </dd>
          </div>

          <div>
            <dt className={reviewLabelClasses}>Preferred Date</dt>
            <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
              {formatDate(preferredDate)}
            </dd>
          </div>

          <div>
            <dt className={reviewLabelClasses}>Preferred Time Slot</dt>
            <dd className="mt-1 font-sans text-sm leading-6 text-ink/75">
              {preferredTimeSlot || "—"}
            </dd>
          </div>

          <div className="sm:col-span-2">
            <dt className={reviewLabelClasses}>
              Additional Instructions
            </dt>
            <dd className="mt-1 whitespace-pre-line font-sans text-sm leading-6 text-ink/75">
              {instructions.trim() ||
                "No additional instructions provided."}
            </dd>
          </div>
        </dl>
      </section>

      <Alert className="rounded-md border-forest/20 bg-mint/15 p-4">
        <Info />
        <AlertTitle className="font-heading font-semibold text-midnight">
          Before you submit
        </AlertTitle>
        <AlertDescription>
          <ul className="mt-1 list-disc space-y-1 pl-4 font-sans text-xs leading-5 text-ink/65">
            <li>
              The fee shown is an estimate based on estimated weights
              and current category prices.
            </li>
            <li>
              The final collection fee is calculated by GreenCycle
              from the actual collected weight.
            </li>
            <li>
              You cannot assign an operator or approve your own
              request.
            </li>
            <li>
              Your request starts in REQUESTED status and no payment is
              collected at submission.
            </li>
          </ul>
        </AlertDescription>
      </Alert>

      <div className="rounded-lg border border-deep-green/20 bg-slate-50/60 p-4 sm:p-5">
        <label
          className={`flex items-start gap-3 ${
            isSubmitting
              ? "cursor-not-allowed opacity-70"
              : "cursor-pointer"
          }`}
        >
          <Checkbox
            id="confirm-pickup-request"
            checked={confirmed}
            onCheckedChange={(checked) => onConfirmChange(checked)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.confirmation)}
            aria-describedby={
              errors.confirmation
                ? "confirm-pickup-request-error"
                : undefined
            }
            className="mt-0.5 border-deep-green/30 data-checked:border-forest data-checked:bg-forest"
          />
          <span className="font-sans text-sm leading-6 text-ink/75">
            I confirm that the details above are correct and understand
            that the final collection fee will be calculated from the
            actual collected weight.
          </span>
        </label>

        {errors.confirmation ? (
          <p
            id="confirm-pickup-request-error"
            role="alert"
            className="mt-2 font-sans text-xs font-medium text-destructive"
          >
            {errors.confirmation}
          </p>
        ) : null}
      </div>
    </div>
  );
}
