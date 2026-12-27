"use client";

import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import { FormField } from "@/components/dashboard/customer/request-pickup/FormField";
import { WasteImageUploadField } from "@/components/dashboard/customer/request-pickup/WasteImageUploadField";
import { inputClasses, textareaClasses } from "@/components/dashboard/customer/request-pickup/form-styles";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatPricePerKg, type Category } from "@/lib/categories";
import type { ImageUploadState } from "@/lib/image-upload";
import {
  MAX_REQUEST_DESCRIPTION_LENGTH,
  getWeightFieldKey,
  parseEstimatedWeightInput,
  type RequestEstimate,
  type RequestPickupFieldErrors,
} from "@/lib/request-pickup";
import {
  formatCurrency,
  formatWeightKg,
} from "@/lib/requests";

type QuantityDetailsStepProps = {
  selectedCategories: Category[];
  weightsByCategoryId: Record<string, string>;
  description: string;
  errors: RequestPickupFieldErrors;
  estimate: RequestEstimate;
  wasteImage: ImageUploadState;
  onWeightChange: (categoryId: string, value: string) => void;
  onDescriptionChange: (value: string) => void;
  onSelectImage: (file: File) => void;
  onRetryImage: () => void;
  onRemoveImage: () => void;
};

export function QuantityDetailsStep({
  selectedCategories,
  weightsByCategoryId,
  description,
  errors,
  estimate,
  wasteImage,
  onWeightChange,
  onDescriptionChange,
  onSelectImage,
  onRetryImage,
  onRemoveImage,
}: QuantityDetailsStepProps) {
  const showTotals = estimate.isComplete && estimate.rows.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-sm font-bold text-midnight">
            Selected Categories
          </h3>
          <span className="inline-flex h-6 items-center rounded-md border border-forest/20 bg-mint/25 px-2 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green">
            {selectedCategories.length} selected
          </span>
        </div>

        <div className="mt-3 space-y-3">
          {selectedCategories.map((category) => {
            const inputId = `weight-${category._id}`;
            const errorKey = getWeightFieldKey(category._id);
            const weightError = errors[errorKey];
            const weightValue =
              weightsByCategoryId[category._id] ?? "";
            const parsed = parseEstimatedWeightInput(weightValue);
            const estimatedFee = parsed.ok
              ? parsed.weightKg * category.pricePerKg
              : null;

            return (
              <section
                key={category._id}
                className="rounded-lg border border-deep-green/15 bg-white p-4 shadow-sm"
              >
                <div className="flex gap-4">
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-slate-50">
                    <CategoryImage
                      src={category.image}
                      alt={`${category.name} waste category`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-heading text-sm font-bold text-midnight">
                          {category.name}
                        </h4>
                        <p className="mt-0.5 font-sans text-xs text-ink/55">
                          {formatPricePerKg(category.pricePerKg)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                      <div>
                        <label
                          htmlFor={inputId}
                          className="mb-1.5 block font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/55"
                        >
                          Estimated weight (kg)
                          <span
                            aria-hidden="true"
                            className="ml-1 text-destructive"
                          >
                            *
                          </span>
                        </label>
                        <Input
                          id={inputId}
                          name={`weight-${category._id}`}
                          type="number"
                          inputMode="decimal"
                          min="0.001"
                          step="0.001"
                          placeholder="0.00"
                          value={weightValue}
                          onChange={(event) =>
                            onWeightChange(
                              category._id,
                              event.target.value
                            )
                          }
                          aria-invalid={Boolean(weightError)}
                          aria-describedby={
                            weightError
                              ? `${inputId}-error`
                              : undefined
                          }
                          className={inputClasses}
                        />
                        {weightError ? (
                          <p
                            id={`${inputId}-error`}
                            role="alert"
                            className="mt-1.5 font-sans text-xs font-medium text-destructive"
                          >
                            {weightError}
                          </p>
                        ) : null}
                      </div>

                      <div className="sm:min-w-36 sm:text-right">
                        <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                          Estimated Fee
                        </p>
                        <p className="mt-1 font-heading text-lg font-bold leading-tight text-forest tabular-nums">
                          {estimatedFee !== null
                            ? formatCurrency(estimatedFee)
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-deep-green/15 bg-slate-50 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-white p-3">
            <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/50">
              Total Estimated Weight
            </p>
            <p className="mt-1.5 font-heading text-xl font-bold text-midnight tabular-nums">
              {showTotals
                ? formatWeightKg(estimate.totalEstimatedWeightKg)
                : "—"}
            </p>
          </div>

          <div className="rounded-md border border-forest/20 bg-mint/20 p-3">
            <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green/70">
              Total Estimated Collection Fee
            </p>
            <p className="mt-1.5 font-heading text-xl font-bold text-forest tabular-nums">
              {showTotals
                ? formatCurrency(estimate.totalEstimatedFee)
                : "—"}
            </p>
          </div>
        </div>

        <p className="mt-3 font-sans text-xs leading-5 text-ink/55">
          {showTotals
            ? "The estimate uses current category prices and estimated weights. The final fee is calculated from actual collected weight."
            : "Enter a valid estimated weight for every selected category to see the totals."}
        </p>
      </div>

      <FormField
        id="request-description"
        label="Description"
        optional
        error={errors.description}
        hint={`${description.length}/${MAX_REQUEST_DESCRIPTION_LENGTH}`}
      >
        <Textarea
          id="request-description"
          name="description"
          maxLength={MAX_REQUEST_DESCRIPTION_LENGTH}
          placeholder="Describe the waste, its condition, or anything our team should know."
          value={description}
          onChange={(event) =>
            onDescriptionChange(event.target.value)
          }
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description
              ? "request-description-error"
              : undefined
          }
          className={textareaClasses}
        />
      </FormField>

      <WasteImageUploadField
        image={wasteImage}
        error={errors.wasteImage}
        onSelectFile={onSelectImage}
        onRetry={onRetryImage}
        onRemove={onRemoveImage}
      />
    </div>
  );
}
