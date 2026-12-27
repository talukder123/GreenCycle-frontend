import type { UserRole } from "@/lib/roles";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string | null;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type UpdateProfileInput = {
  name?: string;
  phone?: string;
  image?: string | null;
};

export type ProfileImageUploadState = {
  file: File | null;
  previewUrl: string | null;
  fileName: string | null;
  isUploading: boolean;
  progress: number;
  error: string | null;
};

export const PROFILE_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const PROFILE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export function createInitialProfileImageUploadState(): ProfileImageUploadState {
  return {
    file: null,
    previewUrl: null,
    fileName: null,
    isUploading: false,
    progress: 0,
    error: null,
  };
}

export function validateProfileImageFile(
  file: File
): string | undefined {
  if (
    !(PROFILE_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)
  ) {
    return "Use a JPG, PNG, WEBP, or GIF image.";
  }

  if (file.size === 0) {
    return "The selected image file is empty.";
  }

  if (file.size > PROFILE_IMAGE_MAX_BYTES) {
    return "Image must be 5 MB or smaller.";
  }

  return undefined;
}

export function getProfileInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "";
  }

  const first = parts[0]?.charAt(0) ?? "";
  const last =
    parts.length > 1 ? parts[parts.length - 1]?.charAt(0) ?? "" : "";

  return `${first}${last}`.toUpperCase();
}
