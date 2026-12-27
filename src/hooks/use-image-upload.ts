"use client";

import { useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/lib/api/client";
import { uploadsApi } from "@/lib/api/uploads";
import {
  createInitialImageUploadState,
  validateImageFile,
  type ImageUploadState,
} from "@/lib/image-upload";

type UseImageUploadOptions = {
  onUploaded?: (uploadedUrl: string) => void;
  onUploadError?: (message: string) => void;
  fallbackErrorMessage?: string;
};

const DEFAULT_UPLOAD_ERROR =
  "Could not upload the image. Please try again.";

export function useImageUpload(options: UseImageUploadOptions = {}) {
  const [state, setState] = useState<ImageUploadState>(
    createInitialImageUploadState
  );
  const uploadRequestRef = useRef(0);
  const previewUrlRef = useRef<string | null>(null);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => {
    return () => {
      uploadRequestRef.current += 1;

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  function revokePreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }

  async function runUpload(file: File, requestId: number) {
    try {
      const uploaded = await uploadsApi.uploadImage(file, {
        onProgress: (progress) => {
          if (uploadRequestRef.current !== requestId) {
            return;
          }

          setState((current) => ({
            ...current,
            progress,
          }));
        },
      });

      if (uploadRequestRef.current !== requestId) {
        return;
      }

      setState((current) => ({
        ...current,
        uploadedUrl: uploaded.url,
        isUploading: false,
        progress: 100,
        error: null,
      }));
      optionsRef.current.onUploaded?.(uploaded.url);
    } catch (error) {
      if (uploadRequestRef.current !== requestId) {
        return;
      }

      const message = getApiErrorMessage(
        error,
        optionsRef.current.fallbackErrorMessage ??
          DEFAULT_UPLOAD_ERROR
      );

      setState((current) => ({
        ...current,
        isUploading: false,
        error: message,
      }));
      optionsRef.current.onUploadError?.(message);
    }
  }

  function selectFile(file: File) {
    const validationError = validateImageFile(file);

    if (validationError) {
      setState((current) => ({
        ...current,
        error: validationError,
      }));
      return;
    }

    uploadRequestRef.current += 1;
    const requestId = uploadRequestRef.current;

    revokePreview();
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;

    setState({
      file,
      previewUrl,
      fileName: file.name,
      uploadedUrl: null,
      isUploading: true,
      progress: 0,
      error: null,
    });

    void runUpload(file, requestId);
  }

  function retryUpload() {
    if (!state.file || state.isUploading) {
      return;
    }

    uploadRequestRef.current += 1;
    const requestId = uploadRequestRef.current;

    setState((current) => ({
      ...current,
      isUploading: true,
      progress: 0,
      uploadedUrl: null,
      error: null,
    }));

    void runUpload(state.file, requestId);
  }

  function clearSelection() {
    uploadRequestRef.current += 1;
    revokePreview();
    setState(createInitialImageUploadState());
  }

  return {
    state,
    selectFile,
    retryUpload,
    clearSelection,
  };
}
