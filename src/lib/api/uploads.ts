import {
  API_BASE_URL,
  ApiError,
  apiRequest,
  type ApiEnvelope,
} from "@/lib/api/client";
import {
  clearAccessTokenCache,
  getAccessToken,
} from "@/lib/api/auth-token";
import { resolveImageMimeType } from "@/lib/image-upload";

export type UploadedImage = {
  url: string;
  displayUrl: string;
  width: number;
  height: number;
  size: number;
};

export type UploadImageOptions = {
  onProgress?: (progress: number) => void;
};

type XhrUploadResult = {
  status: number;
  payload: ApiEnvelope<UploadedImage> | null;
};

const UPLOAD_TIMEOUT_MS = 60_000;

function getUploadUrl(): string {
  return `${API_BASE_URL.replace(/\/+$/, "")}/uploads/image`;
}

function sendUploadRequest(
  file: File,
  contentType: string,
  token: string | null,
  onProgress?: (progress: number) => void
): Promise<XhrUploadResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.open("POST", getUploadUrl());
    xhr.setRequestHeader("Accept", "application/json");
    xhr.setRequestHeader("Content-Type", contentType);

    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    xhr.timeout = UPLOAD_TIMEOUT_MS;

    xhr.upload.addEventListener("progress", (event) => {
      if (!onProgress || !event.lengthComputable || event.total <= 0) {
        return;
      }

      const progress = Math.min(
        100,
        Math.max(0, Math.round((event.loaded / event.total) * 100))
      );

      onProgress(progress);
    });

    xhr.addEventListener("load", () => {
      let payload: ApiEnvelope<UploadedImage> | null = null;

      try {
        payload = JSON.parse(
          xhr.responseText
        ) as ApiEnvelope<UploadedImage>;
      } catch {
        payload = null;
      }

      if (onProgress && xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
      }

      resolve({ status: xhr.status, payload });
    });

    xhr.addEventListener("error", () => {
      reject(
        new ApiError(
          "Could not reach the GreenCycle API. Make sure the backend server is running.",
          0
        )
      );
    });

    xhr.addEventListener("timeout", () => {
      reject(
        new ApiError(
          "The image upload timed out. Please try again.",
          0
        )
      );
    });

    xhr.send(file);
  });
}

async function uploadImageWithProgress(
  file: File,
  onProgress: (progress: number) => void
): Promise<UploadedImage> {
  onProgress(0);

  const contentType = resolveImageMimeType(file) ?? file.type;
  let token = await getAccessToken();
  let result = await sendUploadRequest(file, contentType, token, onProgress);

  if (result.status === 401) {
    const freshToken = await getAccessToken({ forceRefresh: true });

    if (freshToken && freshToken !== token) {
      token = freshToken;
      onProgress(0);
      result = await sendUploadRequest(file, contentType, token, onProgress);
    }
  }

  if (result.status === 401) {
    clearAccessTokenCache();
  }

  if (
    result.status < 200 ||
    result.status >= 300 ||
    result.payload?.success === false
  ) {
    const message =
      typeof result.payload?.message === "string" &&
      result.payload.message.trim()
        ? result.payload.message
        : `Upload failed with status ${result.status}.`;

    throw new ApiError(message, result.status);
  }

  if (!result.payload?.data) {
    throw new ApiError(
      "The upload completed but no image URL was returned.",
      result.status
    );
  }

  return result.payload.data;
}

export const uploadsApi = {
  uploadImage(
    file: File,
    options: UploadImageOptions = {}
  ): Promise<UploadedImage> {
    if (options.onProgress) {
      return uploadImageWithProgress(file, options.onProgress);
    }

    return apiRequest<UploadedImage>("/uploads/image", {
      method: "POST",
      headers: {
        "Content-Type": resolveImageMimeType(file) ?? file.type,
      },
      body: file,
    });
  },
};
