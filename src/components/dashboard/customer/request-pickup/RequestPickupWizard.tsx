"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";
import { CategorySelectionStep } from "@/components/dashboard/customer/request-pickup/CategorySelectionStep";
import { PickupDetailsStep } from "@/components/dashboard/customer/request-pickup/PickupDetailsStep";
import { QuantityDetailsStep } from "@/components/dashboard/customer/request-pickup/QuantityDetailsStep";
import { ReviewSubmitStep } from "@/components/dashboard/customer/request-pickup/ReviewSubmitStep";
import { SubmissionResultStep } from "@/components/dashboard/customer/request-pickup/SubmissionResultStep";
import { WizardStepper } from "@/components/dashboard/customer/request-pickup/WizardStepper";
import {
  primaryButtonClasses,
  secondaryButtonClasses,
} from "@/components/dashboard/customer/request-pickup/form-styles";
import { Button } from "@/components/ui/button";
import {
  useActiveAreas,
  useActiveCategories,
} from "@/hooks/use-request-pickup-resources";
import { getApiErrorMessage } from "@/lib/api/client";
import { requestsApi } from "@/lib/api/requests";
import { uploadsApi } from "@/lib/api/uploads";
import {
  WIZARD_STEPS,
  buildCreateRequestInput,
  buildRequestEstimate,
  createInitialRequestPickupDraft,
  createInitialWasteImageState,
  getSelectedCategories,
  getWeightFieldKey,
  parseEstimatedWeightInput,
  validatePickupAddress,
  validatePickupAreaId,
  validatePickupInstructions,
  validatePreferredPickupDate,
  validatePreferredTimeSlot,
  validateRequestDescription,
  validateWasteImageFile,
  type RequestPickupDraft,
  type RequestPickupFieldErrors,
  type WasteImageUploadState,
  type WizardStep,
} from "@/lib/request-pickup";
import type {
  CollectionRequest,
  CreateRequestInput,
} from "@/lib/requests";

function hasErrors(errors: RequestPickupFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function RequestPickupWizard() {
  const {
    items: categories,
    isLoading: categoriesLoading,
    error: categoriesError,
    retry: retryCategories,
  } = useActiveCategories();
  const {
    items: areas,
    isLoading: areasLoading,
    error: areasError,
    retry: retryAreas,
  } = useActiveAreas();

  const [step, setStep] = useState<WizardStep>(1);
  const [draft, setDraft] = useState<RequestPickupDraft>(
    createInitialRequestPickupDraft
  );
  const [errors, setErrors] = useState<RequestPickupFieldErrors>({});
  const [wasteImage, setWasteImage] =
    useState<WasteImageUploadState>(createInitialWasteImageState);
  const [confirmed, setConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] =
    useState<CollectionRequest | null>(null);

  const isSubmittingRef = useRef(false);
  const uploadRequestRef = useRef(0);
  const previewUrlRef = useRef<string | null>(null);
  const wizardRef = useRef<HTMLFormElement>(null);

  const selectedCategories = getSelectedCategories(
    categories,
    draft.selectedCategoryIds
  );
  const estimate = buildRequestEstimate(
    categories,
    draft.selectedCategoryIds,
    draft.weightsByCategoryId
  );
  const currentStepMeta = WIZARD_STEPS.find(
    (item) => item.step === step
  );
  const canContinueFromStep1 =
    !categoriesLoading &&
    !categoriesError &&
    categories.length > 0;
  const canContinueFromStep3 =
    !areasLoading && !areasError && areas.length > 0;

  useEffect(() => {
    return () => {
      uploadRequestRef.current += 1;

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (step === 1) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    wizardRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [step]);

  function clearError(key: string) {
    setErrors((current) => {
      if (!(key in current)) {
        return current;
      }

      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function updateDraftField<K extends keyof RequestPickupDraft>(
    field: K,
    value: RequestPickupDraft[K]
  ) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function handleToggleCategory(categoryId: string) {
    setDraft((current) => {
      const isSelected =
        current.selectedCategoryIds.includes(categoryId);

      return {
        ...current,
        selectedCategoryIds: isSelected
          ? current.selectedCategoryIds.filter(
              (id) => id !== categoryId
            )
          : [...current.selectedCategoryIds, categoryId],
      };
    });
    clearError("categories");
  }

  function handleWeightChange(
    categoryId: string,
    value: string
  ) {
    setDraft((current) => ({
      ...current,
      weightsByCategoryId: {
        ...current.weightsByCategoryId,
        [categoryId]: value,
      },
    }));
    clearError(getWeightFieldKey(categoryId));
    clearError("categories");
  }

  function handleDescriptionChange(value: string) {
    updateDraftField("description", value);
    clearError("description");
  }

  function handleAddressChange(value: string) {
    updateDraftField("address", value);
    clearError("address");
  }

  function handleAreaChange(value: string) {
    updateDraftField("areaId", value);
    clearError("areaId");
  }

  function handleDateChange(value: string) {
    updateDraftField("preferredDate", value);
    clearError("preferredDate");
  }

  function handleTimeSlotChange(value: string) {
    updateDraftField("preferredTimeSlot", value);
    clearError("preferredTimeSlot");
  }

  function handleInstructionsChange(value: string) {
    updateDraftField("instructions", value);
    clearError("instructions");
  }

  function handleConfirmChange(checked: boolean) {
    setConfirmed(checked);

    if (checked) {
      clearError("confirmation");
    }
  }

  async function runWasteImageUpload(
    file: File,
    requestId: number
  ) {
    try {
      const uploaded = await uploadsApi.uploadImage(file, {
        onProgress: (progress) => {
          if (uploadRequestRef.current !== requestId) {
            return;
          }

          setWasteImage((current) => ({
            ...current,
            progress,
          }));
        },
      });

      if (uploadRequestRef.current !== requestId) {
        return;
      }

      clearError("wasteImage");
      setWasteImage((current) => ({
        ...current,
        uploadedUrl: uploaded.url,
        isUploading: false,
        progress: 100,
        error: null,
      }));
    } catch (error) {
      if (uploadRequestRef.current !== requestId) {
        return;
      }

      clearError("wasteImage");
      setWasteImage((current) => ({
        ...current,
        isUploading: false,
        error: getApiErrorMessage(
          error,
          "Could not upload the image. Please try again."
        ),
      }));
    }
  }

  function handleSelectImage(file: File) {
    clearError("wasteImage");

    const validationError = validateWasteImageFile(file);

    if (validationError) {
      setWasteImage((current) => ({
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

    setWasteImage({
      file,
      previewUrl,
      fileName: file.name,
      uploadedUrl: null,
      isUploading: true,
      progress: 0,
      error: null,
    });

    void runWasteImageUpload(file, requestId);
  }

  function handleRetryImage() {
    if (!wasteImage.file || wasteImage.isUploading) {
      return;
    }

    uploadRequestRef.current += 1;
    const requestId = uploadRequestRef.current;

    setWasteImage((current) => ({
      ...current,
      isUploading: true,
      progress: 0,
      uploadedUrl: null,
      error: null,
    }));
    clearError("wasteImage");

    void runWasteImageUpload(wasteImage.file, requestId);
  }

  function handleRemoveImage() {
    uploadRequestRef.current += 1;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setWasteImage(createInitialWasteImageState());
    clearError("wasteImage");
  }

  function getCategoryStepErrors(): RequestPickupFieldErrors {
    const nextErrors: RequestPickupFieldErrors = {};

    if (categoriesLoading) {
      nextErrors.categories =
        "Please wait for waste categories to finish loading.";
      return nextErrors;
    }

    if (categoriesError) {
      nextErrors.categories =
        "Waste categories could not be loaded. Please retry before continuing.";
      return nextErrors;
    }

    if (categories.length === 0) {
      nextErrors.categories =
        "No active waste categories are available right now.";
      return nextErrors;
    }

    if (selectedCategories.length === 0) {
      nextErrors.categories =
        "Select at least one waste category to continue.";
    }

    return nextErrors;
  }

  function getQuantityStepErrors(): RequestPickupFieldErrors {
    const nextErrors: RequestPickupFieldErrors = {};

    if (selectedCategories.length === 0) {
      nextErrors.categories =
        "Select at least one waste category before entering quantities.";
      return nextErrors;
    }

    for (const category of selectedCategories) {
      const parsed = parseEstimatedWeightInput(
        draft.weightsByCategoryId[category._id] ?? ""
      );

      if (!parsed.ok) {
        nextErrors[getWeightFieldKey(category._id)] = parsed.error;
      }
    }

    const descriptionError = validateRequestDescription(
      draft.description
    );

    if (descriptionError) {
      nextErrors.description = descriptionError;
    }

    if (wasteImage.isUploading) {
      nextErrors.wasteImage =
        "Please wait for the waste image upload to finish before continuing.";
    } else if (wasteImage.file && !wasteImage.uploadedUrl) {
      nextErrors.wasteImage =
        "The waste image could not be uploaded. Retry the upload or remove the image before continuing.";
    }

    return nextErrors;
  }

  function getPickupStepErrors(): RequestPickupFieldErrors {
    const nextErrors: RequestPickupFieldErrors = {};

    const addressError = validatePickupAddress(draft.address);

    if (addressError) {
      nextErrors.address = addressError;
    }

    const areaError = validatePickupAreaId(draft.areaId);

    if (areaError) {
      nextErrors.areaId = areaError;
    } else if (areasLoading) {
      nextErrors.areaId =
        "Please wait for pickup areas to finish loading.";
    } else if (areasError) {
      nextErrors.areaId =
        "Pickup areas could not be loaded. Please retry before continuing.";
    } else if (
      !areas.some((area) => area._id === draft.areaId)
    ) {
      nextErrors.areaId = "Select an available pickup area.";
    }

    const dateError = validatePreferredPickupDate(
      draft.preferredDate
    );

    if (dateError) {
      nextErrors.preferredDate = dateError;
    }

    const timeSlotError = validatePreferredTimeSlot(
      draft.preferredTimeSlot
    );

    if (timeSlotError) {
      nextErrors.preferredTimeSlot = timeSlotError;
    }

    const instructionsError = validatePickupInstructions(
      draft.instructions
    );

    if (instructionsError) {
      nextErrors.instructions = instructionsError;
    }

    return nextErrors;
  }

  function showValidationToast() {
    toast.error("Check your details", {
      description:
        "Please fix the highlighted fields and try again.",
    });
  }

  function goToStep(nextStep: WizardStep) {
    setErrors({});
    setStep(nextStep);
  }

  function handleNext() {
    if (isSubmittingRef.current) {
      return;
    }

    if (step === 1) {
      const nextErrors = getCategoryStepErrors();
      setErrors(nextErrors);

      if (hasErrors(nextErrors)) {
        showValidationToast();
        return;
      }

      goToStep(2);
      return;
    }

    if (step === 2) {
      const nextErrors = getQuantityStepErrors();
      setErrors(nextErrors);

      if (hasErrors(nextErrors)) {
        showValidationToast();
        return;
      }

      goToStep(3);
      return;
    }

    if (step === 3) {
      const nextErrors = getPickupStepErrors();
      setErrors(nextErrors);

      if (hasErrors(nextErrors)) {
        showValidationToast();
        return;
      }

      goToStep(4);
      return;
    }

    if (step === 4) {
      void submitRequest();
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    handleNext();
  }

  function handleBack(targetStep: WizardStep) {
    if (isSubmittingRef.current) {
      return;
    }

    if (step === 4) {
      setConfirmed(false);
      setSubmitError(null);
    }

    setErrors({});
    setStep(targetStep);
  }

  async function submitRequest() {
    if (isSubmittingRef.current) {
      return;
    }

    if (!confirmed) {
      setErrors((current) => ({
        ...current,
        confirmation:
          "Please confirm that the details are correct before submitting.",
      }));
      toast.error("Confirmation required", {
        description:
          "Confirm the details above before submitting your request.",
      });
      return;
    }

    const categoryErrors = getCategoryStepErrors();

    if (hasErrors(categoryErrors)) {
      setConfirmed(false);
      setSubmitError(null);
      setErrors(categoryErrors);
      setStep(1);
      showValidationToast();
      return;
    }

    const quantityErrors = getQuantityStepErrors();

    if (hasErrors(quantityErrors)) {
      setConfirmed(false);
      setSubmitError(null);
      setErrors(quantityErrors);
      setStep(2);
      showValidationToast();
      return;
    }

    const pickupErrors = getPickupStepErrors();

    if (hasErrors(pickupErrors)) {
      setConfirmed(false);
      setSubmitError(null);
      setErrors(pickupErrors);
      setStep(3);
      showValidationToast();
      return;
    }

    let input: CreateRequestInput;

    try {
      input = buildCreateRequestInput(
        draft,
        categories,
        wasteImage.uploadedUrl
      );
    } catch (buildError) {
      const message = getApiErrorMessage(
        buildError,
        "Please review your request details and try again."
      );

      setSubmitError(message);
      toast.error("Could not submit request", {
        description: message,
      });
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    setErrors({});

    try {
      const created = await requestsApi.create(input);

      if (
        !created ||
        typeof created.requestNumber !== "string" ||
        !created._id
      ) {
        throw new Error(
          "The request may have been submitted, but the response was incomplete. Check My Collection Requests before submitting again."
        );
      }

      setSubmittedRequest(created);
      setStep(5);
      toast.success("Pickup request submitted", {
        description: `Request ${created.requestNumber} is awaiting review.`,
      });
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "We could not submit your request. Please try again."
      );

      setSubmitError(message);
      toast.error("Could not submit request", {
        description: message,
      });
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  const isNextDisabled =
    (step === 1 && !canContinueFromStep1) ||
    (step === 3 && !canContinueFromStep3);

  return (
    <form
      ref={wizardRef}
      noValidate
      onSubmit={handleFormSubmit}
      aria-busy={isSubmitting}
      className="mt-6 scroll-mt-24 rounded-lg border border-deep-green/15 bg-white shadow-sm"
    >
      <div className="border-b border-border p-5 sm:p-6">
        <WizardStepper currentStep={step} />
      </div>

      <div className="p-5 sm:p-6">
        {step < 5 && currentStepMeta ? (
          <div className="mb-5">
            <p className="inline-flex items-center gap-2 font-heading text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
              <span
                aria-hidden="true"
                className="h-px w-6 bg-forest"
              />
              Step {step} of {WIZARD_STEPS.length}
            </p>
            <h2 className="mt-2 font-heading text-xl font-bold tracking-tight text-midnight sm:text-2xl">
              {currentStepMeta.title}
            </h2>
            <p className="mt-1.5 max-w-2xl font-sans text-sm leading-6 text-ink/60">
              {currentStepMeta.description}
            </p>
          </div>
        ) : null}

        {step === 1 ? (
          <CategorySelectionStep
            categories={categories}
            isLoading={categoriesLoading}
            error={categoriesError}
            onRetry={retryCategories}
            selectedCategoryIds={draft.selectedCategoryIds}
            onToggleCategory={handleToggleCategory}
            errorMessage={errors.categories}
          />
        ) : null}

        {step === 2 ? (
          <QuantityDetailsStep
            selectedCategories={selectedCategories}
            weightsByCategoryId={draft.weightsByCategoryId}
            description={draft.description}
            errors={errors}
            estimate={estimate}
            wasteImage={wasteImage}
            onWeightChange={handleWeightChange}
            onDescriptionChange={handleDescriptionChange}
            onSelectImage={handleSelectImage}
            onRetryImage={handleRetryImage}
            onRemoveImage={handleRemoveImage}
          />
        ) : null}

        {step === 3 ? (
          <PickupDetailsStep
            address={draft.address}
            areaId={draft.areaId}
            preferredDate={draft.preferredDate}
            preferredTimeSlot={draft.preferredTimeSlot}
            instructions={draft.instructions}
            errors={errors}
            areas={areas}
            areasLoading={areasLoading}
            areasError={areasError}
            onRetryAreas={retryAreas}
            onAddressChange={handleAddressChange}
            onAreaChange={handleAreaChange}
            onDateChange={handleDateChange}
            onTimeSlotChange={handleTimeSlotChange}
            onInstructionsChange={handleInstructionsChange}
          />
        ) : null}

        {step === 4 ? (
          <ReviewSubmitStep
            estimate={estimate}
            description={draft.description}
            address={draft.address}
            areaId={draft.areaId}
            preferredDate={draft.preferredDate}
            preferredTimeSlot={draft.preferredTimeSlot}
            instructions={draft.instructions}
            areas={areas}
            wasteImage={wasteImage}
            confirmed={confirmed}
            errors={errors}
            submitError={submitError}
            isSubmitting={isSubmitting}
            onConfirmChange={handleConfirmChange}
            onEditStep={handleBack}
          />
        ) : null}

        {step === 5 && submittedRequest ? (
          <SubmissionResultStep request={submittedRequest} />
        ) : null}
      </div>

      {step < 5 ? (
        <div className="flex flex-col-reverse gap-3 border-t border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  handleBack((step - 1) as WizardStep)
                }
                disabled={isSubmitting}
                className={secondaryButtonClasses}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back
              </Button>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5 sm:items-end">
            {step < 4 ? (
              <Button
                type="submit"
                disabled={isNextDisabled}
                className={primaryButtonClasses}
              >
                {step === 1
                  ? "Continue to Waste Details"
                  : step === 2
                    ? "Continue to Pickup Info"
                    : "Continue to Review"}
                <ArrowRight
                  className="size-4"
                  aria-hidden="true"
                />
              </Button>
            ) : (
              <>
                <Button
                  type="submit"
                  disabled={isSubmitting || !confirmed}
                  className={primaryButtonClasses}
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle
                        className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                      Submitting request...
                    </>
                  ) : (
                    <>
                      <CheckCircle2
                        className="size-4"
                        aria-hidden="true"
                      />
                      Confirm &amp; Submit Request
                    </>
                  )}
                </Button>

                {!confirmed ? (
                  <p className="font-sans text-xs text-ink/50">
                    Confirm the details above to enable submission.
                  </p>
                ) : null}
              </>
            )}
          </div>
        </div>
      ) : null}
    </form>
  );
}
