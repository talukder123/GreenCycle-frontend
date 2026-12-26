import type { Area } from "@/lib/areas";
import type { Category } from "@/lib/categories";
import type { CreateRequestInput } from "@/lib/requests";

export type WizardStep = 1 | 2 | 3 | 4 | 5;

export type WizardStepMeta = {
  step: WizardStep;
  label: string;
  title: string;
  description: string;
};

export const WIZARD_STEPS: readonly WizardStepMeta[] = [
  {
    step: 1,
    label: "Categories",
    title: "Select Waste Categories",
    description: "Choose one or more active waste categories we collect.",
  },
  {
    step: 2,
    label: "Waste Details",
    title: "Waste Quantity & Details",
    description:
      "Enter an estimated weight for each selected category and add optional details.",
  },
  {
    step: 3,
    label: "Pickup",
    title: "Pickup Information",
    description: "Tell us where and when we should collect your waste.",
  },
  {
    step: 4,
    label: "Review",
    title: "Review & Confirm",
    description:
      "Check your request details before submitting. You can edit any section.",
  },
  {
    step: 5,
    label: "Submitted",
    title: "Request Submitted",
    description:
      "Your collection request has been created and is awaiting review.",
  },
];

export const PICKUP_TIME_SLOTS = [
  "08:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "12:00 PM - 02:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
] as const;

export const WASTE_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const WASTE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const MAX_REQUEST_DESCRIPTION_LENGTH = 2000;
export const MAX_PICKUP_ADDRESS_LENGTH = 500;
export const MAX_PICKUP_INSTRUCTIONS_LENGTH = 2000;
export const MAX_ESTIMATED_WEIGHT_KG = 10000;

export type RequestPickupDraft = {
  selectedCategoryIds: string[];
  weightsByCategoryId: Record<string, string>;
  description: string;
  address: string;
  areaId: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions: string;
};

export type RequestPickupFieldErrors = Partial<Record<string, string>>;

export type WasteImageUploadState = {
  file: File | null;
  previewUrl: string | null;
  fileName: string | null;
  uploadedUrl: string | null;
  isUploading: boolean;
  progress: number;
  error: string | null;
};

export function createInitialRequestPickupDraft(): RequestPickupDraft {
  return {
    selectedCategoryIds: [],
    weightsByCategoryId: {},
    description: "",
    address: "",
    areaId: "",
    preferredDate: "",
    preferredTimeSlot: "",
    instructions: "",
  };
}

export function createInitialWasteImageState(): WasteImageUploadState {
  return {
    file: null,
    previewUrl: null,
    fileName: null,
    uploadedUrl: null,
    isUploading: false,
    progress: 0,
    error: null,
  };
}

export function getWeightFieldKey(categoryId: string): string {
  return `weight:${categoryId}`;
}

function padTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

export function getTodayDateInputValue(): string {
  const today = new Date();

  return `${today.getFullYear()}-${padTwoDigits(
    today.getMonth() + 1
  )}-${padTwoDigits(today.getDate())}`;
}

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

export type EstimatedWeightParseResult =
  | { ok: true; weightKg: number }
  | { ok: false; error: string };

function roundWeightKg(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function parseEstimatedWeightInput(
  value: string
): EstimatedWeightParseResult {
  const trimmed = value.trim();

  if (!trimmed) {
    return { ok: false, error: "Estimated weight is required." };
  }

  const numericValue = Number(trimmed);

  if (!Number.isFinite(numericValue)) {
    return { ok: false, error: "Enter a valid estimated weight." };
  }

  const weightKg = roundWeightKg(numericValue);

  if (weightKg <= 0) {
    return {
      ok: false,
      error: "Estimated weight must be greater than 0 kg.",
    };
  }

  if (weightKg > MAX_ESTIMATED_WEIGHT_KG) {
    return {
      ok: false,
      error: "Estimated weight must not exceed 10000 kg.",
    };
  }

  return { ok: true, weightKg };
}

export function validateRequestDescription(
  value: string
): string | undefined {
  if (value.length > MAX_REQUEST_DESCRIPTION_LENGTH) {
    return `Description must be ${MAX_REQUEST_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  return undefined;
}

export function validatePickupAddress(
  value: string
): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Pickup address is required.";
  }

  if (trimmed.length > MAX_PICKUP_ADDRESS_LENGTH) {
    return `Pickup address must be ${MAX_PICKUP_ADDRESS_LENGTH} characters or fewer.`;
  }

  return undefined;
}

export function validatePickupAreaId(
  value: string
): string | undefined {
  return value.trim().length > 0 ? undefined : "Select a pickup area.";
}

export function validatePreferredPickupDate(
  value: string
): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Preferred pickup date is required.";
  }

  if (!isValidDateInputValue(trimmed)) {
    return "Choose a valid pickup date.";
  }

  if (trimmed < getTodayDateInputValue()) {
    return "Preferred pickup date cannot be in the past.";
  }

  return undefined;
}

export function validatePreferredTimeSlot(
  value: string
): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Select a preferred time slot.";
  }

  if (trimmed.length > 50) {
    return "Preferred time slot is too long.";
  }

  return undefined;
}

export function validatePickupInstructions(
  value: string
): string | undefined {
  if (value.length > MAX_PICKUP_INSTRUCTIONS_LENGTH) {
    return `Pickup instructions must be ${MAX_PICKUP_INSTRUCTIONS_LENGTH} characters or fewer.`;
  }

  return undefined;
}

export function validateWasteImageFile(
  file: File
): string | undefined {
  if (
    !(WASTE_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)
  ) {
    return "Use a JPG, PNG, WEBP, or GIF image.";
  }

  if (file.size === 0) {
    return "The selected image file is empty.";
  }

  if (file.size > WASTE_IMAGE_MAX_BYTES) {
    return "Image must be 5 MB or smaller.";
  }

  return undefined;
}

export function getSelectedCategories(
  categories: Category[],
  selectedCategoryIds: string[]
): Category[] {
  const selectedIds = new Set(selectedCategoryIds);

  return categories.filter((category) =>
    selectedIds.has(category._id)
  );
}

export type RequestEstimateRow = {
  categoryId: string;
  categoryName: string;
  categoryImage: string;
  pricePerKg: number;
  estimatedWeightKg: number;
  estimatedFee: number;
};

export type RequestEstimate = {
  rows: RequestEstimateRow[];
  totalEstimatedWeightKg: number;
  totalEstimatedFee: number;
  isComplete: boolean;
};

export function buildRequestEstimate(
  categories: Category[],
  selectedCategoryIds: string[],
  weightsByCategoryId: Record<string, string>
): RequestEstimate {
  const selectedCategories = getSelectedCategories(
    categories,
    selectedCategoryIds
  );

  const rows: RequestEstimateRow[] = [];
  let totalWeight = 0;
  let totalFee = 0;

  for (const category of selectedCategories) {
    const parsed = parseEstimatedWeightInput(
      weightsByCategoryId[category._id] ?? ""
    );

    if (!parsed.ok) {
      continue;
    }

    const estimatedFee = parsed.weightKg * category.pricePerKg;

    rows.push({
      categoryId: category._id,
      categoryName: category.name,
      categoryImage: category.image,
      pricePerKg: category.pricePerKg,
      estimatedWeightKg: parsed.weightKg,
      estimatedFee,
    });

    totalWeight += parsed.weightKg;
    totalFee += estimatedFee;
  }

  return {
    rows,
    totalEstimatedWeightKg: roundWeightKg(totalWeight),
    totalEstimatedFee: roundMoney(totalFee),
    isComplete:
      selectedCategories.length > 0 &&
      rows.length === selectedCategories.length,
  };
}

export function buildCreateRequestInput(
  draft: RequestPickupDraft,
  categories: Category[],
  wasteImageUrl: string | null
): CreateRequestInput {
  const selectedCategories = getSelectedCategories(
    categories,
    draft.selectedCategoryIds
  );

  if (selectedCategories.length === 0) {
    throw new Error("At least one waste category is required.");
  }

  const items = selectedCategories.map((category) => {
    const parsed = parseEstimatedWeightInput(
      draft.weightsByCategoryId[category._id] ?? ""
    );

    if (!parsed.ok) {
      throw new Error(parsed.error);
    }

    return {
      categoryId: category._id,
      estimatedWeightKg: parsed.weightKg,
    };
  });

  return {
    items,
    pickup: {
      address: draft.address.trim(),
      areaId: draft.areaId,
      preferredDate: draft.preferredDate,
      preferredTimeSlot: draft.preferredTimeSlot,
      instructions: draft.instructions.trim(),
    },
    description: draft.description.trim(),
    wasteImageUrl:
      wasteImageUrl && wasteImageUrl.trim().length > 0
        ? wasteImageUrl
        : null,
  };
}

export function getAreaById(
  areas: Area[],
  areaId: string
): Area | undefined {
  return areas.find((area) => area._id === areaId);
}
