"use client";

import { useEffect, useRef, useState } from "react";
import {
  CircleAlert,
  ClipboardCheck,
  LoaderCircle,
  PackageCheck,
} from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/dashboard/customer/request-pickup/FormField";
import { WasteImageUploadField } from "@/components/dashboard/customer/request-pickup/WasteImageUploadField";
import {
  inputClasses,
  primaryButtonClasses,
  textareaClasses,
} from "@/components/dashboard/customer/request-pickup/form-styles";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api/client";
import { requestsApi } from "@/lib/api/requests";
import { uploadsApi } from "@/lib/api/uploads";
import { formatPricePerKg } from "@/lib/categories";
import {
  createInitialWasteImageState,
  getTodayDateInputValue,
  validateWasteImageFile,
  type WasteImageUploadState,
} from "@/lib/request-pickup";
import {
  REQUEST_STATUS_META,
  formatCurrency,
  formatDate,
  formatWeightKg,
  type CollectionRequest,
  type RecordCollectionInput,
  type RequestDetails,
} from "@/lib/requests";

const MAX_ACTUAL_WEIGHT_KG = 10000;
const MAX_COLLECTION_NOTES_LENGTH = 2000;

type ParsedCollectionItem = {
  categoryId: string;
  categoryName: string;
  actualWeightKg: number;
};

type CollectionFormErrors = {
  weights: Record<string, string>;
  collectionDate?: string;
  collectionNotes?: string;
  proofImage?: string;
  form?: string;
};

type PendingSubmission = {
  items: ParsedCollectionItem[];
  collectedAt: string;
  notes: string;
  proofImageUrl: string | null;
};

function isValidDateInputValue(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function hasValidationErrors(errors: CollectionFormErrors): boolean {
  return (
    Object.keys(errors.weights).length > 0 ||
    Boolean(
      errors.collectionDate ||
        errors.collectionNotes ||
        errors.proofImage ||
        errors.form
    )
  );
}

export function OperatorCollectionFormCard({
  request,
  onSaved,
}: {
  request: RequestDetails;
  onSaved: (updated: CollectionRequest, refresh: boolean) => void;
}) {
  const items = Array.isArray(request.items) ? request.items : [];

  const [weights, setWeights] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        items.map((item) => [item.categoryId, ""])
      )
  );
  const [collectionDate, setCollectionDate] = useState(
    getTodayDateInputValue
  );
  const [notes, setNotes] = useState("");
  const [image, setImage] = useState<WasteImageUploadState>(
    createInitialWasteImageState
  );
  const [errors, setErrors] = useState<CollectionFormErrors>({
    weights: {},
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingSubmission, setPendingSubmission] =
    useState<PendingSubmission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLockRef = useRef(false);
  const uploadRequestRef = useRef(0);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      uploadRequestRef.current += 1;

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  async function runImageUpload(file: File, requestId: number) {
    try {
      const uploaded = await uploadsApi.uploadImage(file, {
        onProgress: (progress) => {
          if (uploadRequestRef.current !== requestId) {
            return;
          }

          setImage((current) => ({
            ...current,
            progress,
          }));
        },
      });

      if (uploadRequestRef.current !== requestId) {
        return;
      }

      setImage((current) => ({
        ...current,
        uploadedUrl: uploaded.url,
        isUploading: false,
        progress: 100,
        error: null,
      }));
      setErrors((current) => ({
        ...current,
        proofImage: undefined,
        form: undefined,
      }));
    } catch (uploadError) {
      if (uploadRequestRef.current !== requestId) {
        return;
      }

      setImage((current) => ({
        ...current,
        isUploading: false,
        error: getApiErrorMessage(
          uploadError,
          "Could not upload the image. Please try again."
        ),
      }));
    }
  }

  function handleSelectImage(file: File) {
    setErrors((current) => ({
      ...current,
      proofImage: undefined,
      form: undefined,
    }));

    const validationError = validateWasteImageFile(file);

    if (validationError) {
      setImage((current) => ({
        ...current,
        error: validationError,
      }));
      return;
    }

    uploadRequestRef.current += 1;
    const requestId = uploadRequestRef.current;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;

    setImage({
      file,
      previewUrl,
      fileName: file.name,
      uploadedUrl: null,
      isUploading: true,
      progress: 0,
      error: null,
    });

    void runImageUpload(file, requestId);
  }

  function handleRetryImage() {
    if (!image.file || image.isUploading) {
      return;
    }

    uploadRequestRef.current += 1;
    const requestId = uploadRequestRef.current;

    setImage((current) => ({
      ...current,
      isUploading: true,
      progress: 0,
      uploadedUrl: null,
      error: null,
    }));
    setErrors((current) => ({
      ...current,
      proofImage: undefined,
      form: undefined,
    }));

    void runImageUpload(image.file, requestId);
  }

  function handleRemoveImage() {
    uploadRequestRef.current += 1;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setImage(createInitialWasteImageState());
    setErrors((current) => ({
      ...current,
      proofImage: undefined,
      form: undefined,
    }));
  }

  function buildValidation(): {
    errors: CollectionFormErrors;
    items: ParsedCollectionItem[];
  } {
    const nextErrors: CollectionFormErrors = { weights: {} };
    const parsedItems: ParsedCollectionItem[] = [];

    for (const item of items) {
      const raw = weights[item.categoryId] ?? "";
      const trimmed = raw.trim();

      if (!trimmed) {
        nextErrors.weights[item.categoryId] =
          "Actual weight is required.";
        continue;
      }

      const numeric = Number(trimmed);

      if (!Number.isFinite(numeric)) {
        nextErrors.weights[item.categoryId] =
          "Enter a valid weight in kg.";
        continue;
      }

      const weightKg =
        Math.round((numeric + Number.EPSILON) * 1000) / 1000;

      if (weightKg <= 0) {
        nextErrors.weights[item.categoryId] =
          "Actual weight must be a positive number.";
        continue;
      }

      if (weightKg > MAX_ACTUAL_WEIGHT_KG) {
        nextErrors.weights[item.categoryId] =
          "Weight must not exceed 10000 kg";
        continue;
      }

      parsedItems.push({
        categoryId: item.categoryId,
        categoryName:
          item.categoryNameSnapshot?.trim() || "—",
        actualWeightKg: weightKg,
      });
    }

    const trimmedDate = collectionDate.trim();

    if (!trimmedDate) {
      nextErrors.collectionDate = "Collection date is required.";
    } else if (!isValidDateInputValue(trimmedDate)) {
      nextErrors.collectionDate = "Choose a valid collection date.";
    }

    if (notes.length > MAX_COLLECTION_NOTES_LENGTH) {
      nextErrors.collectionNotes = `Collection notes must be ${MAX_COLLECTION_NOTES_LENGTH} characters or fewer.`;
    }

    if (image.isUploading) {
      nextErrors.form =
        "Please wait for the proof image upload to finish before submitting.";
    } else if (image.file && !image.uploadedUrl) {
      nextErrors.proofImage =
        image.error ??
        "The proof image could not be uploaded. Retry the upload or remove the image before submitting.";
    }

    return { errors: nextErrors, items: parsedItems };
  }

  function handleReviewSubmission() {
    if (isSubmitting) {
      return;
    }

    const validation = buildValidation();
    setErrors(validation.errors);

    if (hasValidationErrors(validation.errors)) {
      toast.error("Check the collection details", {
        description:
          "Fix the highlighted fields before submitting the collection record.",
      });
      return;
    }

    setPendingSubmission({
      items: validation.items,
      collectedAt: collectionDate.trim(),
      notes: notes.trim(),
      proofImageUrl: image.uploadedUrl ?? null,
    });
    setConfirmOpen(true);
  }

  async function handleConfirmSubmission() {
    if (!pendingSubmission || submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setErrors((current) => ({
      ...current,
      form: undefined,
    }));

    try {
      const payload: RecordCollectionInput = {
        items: pendingSubmission.items.map((item) => ({
          categoryId: item.categoryId,
          actualWeightKg: item.actualWeightKg,
        })),
        collectionProofImageUrl: pendingSubmission.proofImageUrl,
        collectionNotes:
          pendingSubmission.notes.length > 0
            ? pendingSubmission.notes
            : null,
        collectedAt: pendingSubmission.collectedAt,
      };

      const updated = await requestsApi.recordCollection(
        request._id,
        payload
      );

      setConfirmOpen(false);
      setPendingSubmission(null);

      const statusLabel =
        REQUEST_STATUS_META[updated.status]?.label ??
        updated.status;
      const hasFinalFee =
        typeof updated.finalFee === "number" &&
        Number.isFinite(updated.finalFee);

      toast.success("Collection recorded", {
        description: hasFinalFee
          ? `Request ${
              request.requestNumber || "—"
            } is now marked ${statusLabel}. Final fee: ${formatCurrency(
              updated.finalFee
            )}.`
          : `Request ${
              request.requestNumber || "—"
            } is now marked ${statusLabel}.`,
      });

      onSaved(updated, true);
    } catch (collectionError) {
      const message = getApiErrorMessage(
        collectionError,
        "We could not record this collection. Please try again."
      );

      setErrors((current) => ({
        ...current,
        form: message,
      }));
      toast.error("Could not record collection", {
        description: message,
      });
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  function handleConfirmOpenChange(open: boolean) {
    if (isSubmitting) {
      return;
    }

    setConfirmOpen(open);

    if (!open) {
      setPendingSubmission(null);
      setErrors((current) => ({
        ...current,
        form: undefined,
      }));
    }
  }

  return (
    <section
      aria-labelledby="operator-collection-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="operator-collection-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Record Waste Collection
          </h2>
          <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
            Enter the actual collected weight for every selected
            waste category. The backend calculates the final fee
            from these weights and the saved category prices.
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
        >
          <PackageCheck className="size-5" />
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-md border border-dashed border-deep-green/20 bg-slate-50 px-4 py-5 text-center font-sans text-sm leading-6 text-ink/60">
          No waste categories are recorded for this request, so
          collection cannot be submitted.
        </p>
      ) : (
        <>
          <div className="mt-5 space-y-4">
            {items.map((item) => {
              const fieldId = `actual-weight-${item.categoryId}`;
              const fieldError =
                errors.weights[item.categoryId];

              return (
                <FormField
                  key={item.categoryId}
                  id={fieldId}
                  label={`Actual Weight — ${
                    item.categoryNameSnapshot?.trim() || "Category"
                  }`}
                  required
                  error={fieldError}
                  hint={
                    <>
                      Estimated:{" "}
                      {formatWeightKg(item.estimatedWeightKg)} ·
                      Saved rate:{" "}
                      {formatPricePerKg(
                        item.pricePerKgSnapshot
                      )}
                    </>
                  }
                >
                  <div className="relative">
                    <Input
                      id={fieldId}
                      name={fieldId}
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="0.001"
                      placeholder="Enter actual weight in kg"
                      value={weights[item.categoryId] ?? ""}
                      disabled={isSubmitting}
                      onChange={(event) => {
                        const value = event.target.value;

                        setWeights((current) => ({
                          ...current,
                          [item.categoryId]: value,
                        }));
                        setErrors((current) => ({
                          ...current,
                          weights: {
                            ...current.weights,
                            [item.categoryId]: "",
                          },
                          form: undefined,
                        }));
                      }}
                      aria-invalid={Boolean(fieldError)}
                      aria-describedby={
                        fieldError ? `${fieldId}-error` : undefined
                      }
                      className={`${inputClasses} pr-10`}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-sans text-xs text-ink/50"
                    >
                      kg
                    </span>
                  </div>
                </FormField>
              );
            })}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <FormField
              id="operator-collection-date"
              label="Collection Date"
              required
              error={errors.collectionDate}
            >
              <Input
                id="operator-collection-date"
                name="collectedAt"
                type="date"
                value={collectionDate}
                disabled={isSubmitting}
                onChange={(event) => {
                  setCollectionDate(event.target.value);
                  setErrors((current) => ({
                    ...current,
                    collectionDate: undefined,
                    form: undefined,
                  }));
                }}
                aria-invalid={Boolean(errors.collectionDate)}
                aria-describedby={
                  errors.collectionDate
                    ? "operator-collection-date-error"
                    : undefined
                }
                className={inputClasses}
              />
            </FormField>

            <FormField
              id="operator-collection-notes"
              label="Collection Notes"
              optional
              error={errors.collectionNotes}
              hint={`${notes.length}/${MAX_COLLECTION_NOTES_LENGTH}`}
            >
              <Textarea
                id="operator-collection-notes"
                name="collectionNotes"
                maxLength={MAX_COLLECTION_NOTES_LENGTH}
                placeholder="Optional notes about the collected waste, condition, or handover."
                value={notes}
                disabled={isSubmitting}
                onChange={(event) => {
                  setNotes(event.target.value);
                  setErrors((current) => ({
                    ...current,
                    collectionNotes: undefined,
                    form: undefined,
                  }));
                }}
                aria-invalid={Boolean(errors.collectionNotes)}
                aria-describedby={
                  errors.collectionNotes
                    ? "operator-collection-notes-error"
                    : undefined
                }
                className={textareaClasses}
              />
            </FormField>
          </div>

          <div className="mt-5">
            <WasteImageUploadField
              id="collection-proof-image"
              label="Collection proof image"
              title="Add a collection proof photo"
              description="Optional. Upload a photo taken when the waste was collected."
              previewAlt="Collection proof image preview"
              image={image}
              error={errors.proofImage}
              disabled={isSubmitting}
              onSelectFile={handleSelectImage}
              onRetry={handleRetryImage}
              onRemove={handleRemoveImage}
            />
          </div>

          {errors.form && !confirmOpen ? (
            <Alert
              variant="destructive"
              className="mt-4 rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading font-semibold">
                Could not record collection
              </AlertTitle>
              <AlertDescription>{errors.form}</AlertDescription>
            </Alert>
          ) : null}

          <div className="mt-5 flex justify-end border-t border-border pt-4">
            <Button
              type="button"
              onClick={handleReviewSubmission}
              disabled={isSubmitting || image.isUploading}
              className={primaryButtonClasses}
            >
              <ClipboardCheck
                className="size-4"
                aria-hidden="true"
              />
              Review &amp; Submit Collection
            </Button>
          </div>
        </>
      )}

      <AlertDialog
        open={confirmOpen}
        onOpenChange={handleConfirmOpenChange}
      >
        <AlertDialogContent className="rounded-lg! sm:max-w-lg!">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-md bg-mint/30 text-forest">
              <PackageCheck
                className="size-5"
                aria-hidden="true"
              />
            </AlertDialogMedia>
            <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
              Confirm Collection Record
            </AlertDialogTitle>
            <AlertDialogDescription>
              Submit the actual collected weights for request{" "}
              <strong className="font-semibold text-ink">
                {request.requestNumber || "—"}
              </strong>
              . The backend calculates the final fee from these
              weights and the saved category prices.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {pendingSubmission ? (
            <div className="space-y-3">
              <ul className="max-h-56 space-y-2 overflow-y-auto rounded-md border border-border bg-slate-50/60 p-3">
                {pendingSubmission.items.map((item) => (
                  <li
                    key={item.categoryId}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="min-w-0 truncate font-sans text-sm font-medium text-ink/80">
                      {item.categoryName}
                    </span>
                    <span className="font-heading text-sm font-semibold text-midnight tabular-nums">
                      {formatWeightKg(item.actualWeightKg)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="grid gap-2 font-sans text-xs text-ink/65 sm:grid-cols-2">
                <div>
                  <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                    Collection Date
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink/75">
                    {formatDate(pendingSubmission.collectedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                    Proof Image
                  </dt>
                  <dd className="mt-0.5 text-sm text-ink/75">
                    {pendingSubmission.proofImageUrl
                      ? "Included"
                      : "Not provided"}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/45">
                    Collection Notes
                  </dt>
                  <dd className="mt-0.5 whitespace-pre-line text-sm text-ink/75">
                    {pendingSubmission.notes ||
                      "No collection notes provided."}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}

          {errors.form ? (
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading font-semibold">
                Could not record collection
              </AlertTitle>
              <AlertDescription>{errors.form}</AlertDescription>
            </Alert>
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isSubmitting}
              className="h-10 rounded-md border-forest/25 bg-white px-4 font-heading text-sm font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30 disabled:opacity-60"
            >
              Back
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={isSubmitting}
              onClick={() => void handleConfirmSubmission()}
              className="h-10 rounded-md bg-forest px-4 font-heading text-sm font-semibold text-white hover:bg-deep-green disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle
                    className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  Recording...
                </>
              ) : (
                "Confirm & Record"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
