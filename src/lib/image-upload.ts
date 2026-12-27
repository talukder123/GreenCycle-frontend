export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[number];

const EXTENSION_MIME_TYPES: Record<string, ImageMimeType> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const TRUSTED_IMAGE_HOSTS = ["i.ibb.co"] as const;

export const IMAGE_ACCEPT_ATTRIBUTE = [
  ...IMAGE_MIME_TYPES,
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
].join(",");

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGE_FORMAT_LABEL = "JPG, PNG, or WEBP · up to 5 MB";

export type ImageUploadState = {
  file: File | null;
  previewUrl: string | null;
  fileName: string | null;
  uploadedUrl: string | null;
  isUploading: boolean;
  progress: number;
  error: string | null;
};

export function createInitialImageUploadState(): ImageUploadState {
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

export function resolveImageMimeType(
  file: Pick<File, "name" | "type">
): ImageMimeType | null {
  const declaredType = file.type.trim().toLowerCase();

  if ((IMAGE_MIME_TYPES as readonly string[]).includes(declaredType)) {
    return declaredType as ImageMimeType;
  }

  if (declaredType.length > 0) {
    return null;
  }

  const extension =
    file.name.split(".").pop()?.trim().toLowerCase() ?? "";

  return EXTENSION_MIME_TYPES[extension] ?? null;
}

export function isTrustedImageUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      (TRUSTED_IMAGE_HOSTS as readonly string[]).includes(
        url.hostname.toLowerCase()
      )
    );
  } catch {
    return false;
  }
}

export function isAllowedCategoryImageSource(
  value: string,
  originalImage?: string
): boolean {
  const trimmed = value.trim();

  if (!trimmed) {
    return false;
  }

  if (originalImage && trimmed === originalImage.trim()) {
    return true;
  }

  if (trimmed.startsWith("/")) {
    return true;
  }

  return isTrustedImageUrl(trimmed);
}

export function validateImageFile(file: File): string | undefined {
  if (!resolveImageMimeType(file)) {
    return "Use a JPG, PNG, or WEBP image.";
  }

  if (file.size === 0) {
    return "The selected image file is empty.";
  }

  if (file.size > IMAGE_MAX_BYTES) {
    return "Image must be 5 MB or smaller.";
  }

  return undefined;
}
