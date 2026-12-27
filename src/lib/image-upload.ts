export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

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

export function validateImageFile(file: File): string | undefined {
  if (
    !(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)
  ) {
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
