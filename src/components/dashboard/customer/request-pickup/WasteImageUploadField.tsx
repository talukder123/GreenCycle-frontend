"use client";

import { useRef, type ChangeEvent } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import {
  inkGhostButtonClasses,
  smallOutlineButtonClasses,
} from "@/components/dashboard/customer/request-pickup/form-styles";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  WASTE_IMAGE_MIME_TYPES,
  type WasteImageUploadState,
} from "@/lib/request-pickup";

type WasteImageUploadFieldProps = {
  image: WasteImageUploadState;
  error?: string;
  disabled?: boolean;
  id?: string;
  label?: string;
  title?: string;
  description?: string;
  previewAlt?: string;
  onSelectFile: (file: File) => void;
  onRetry: () => void;
  onRemove: () => void;
};

export function WasteImageUploadField({
  image,
  error,
  disabled = false,
  id = "waste-image",
  label = "Waste image",
  title = "Add a photo of the waste",
  description = "Optional. It helps our team prepare for the pickup.",
  previewAlt = "Selected waste image preview",
  onSelectFile,
  onRetry,
  onRemove,
}: WasteImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const displayError = error ?? image.error;
  const previewSrc = image.previewUrl ?? image.uploadedUrl;

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0] ?? null;

    if (file) {
      onSelectFile(file);
    }

    event.target.value = "";
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Label
          htmlFor={id}
          className="font-heading text-[13px] font-semibold text-ink"
        >
          {label}
          <span className="font-sans text-[11px] font-normal text-ink/45">
            (optional)
          </span>
        </Label>
        <span className="font-sans text-[11px] text-ink/45">
          JPG, PNG, WEBP or GIF · up to 5 MB
        </span>
      </div>

      <div className="rounded-lg border border-deep-green/15 bg-slate-50/60 p-3 sm:p-4">
        {!previewSrc ? (
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-md bg-mint/30 text-forest"
              >
                <Upload className="size-5" />
              </span>
              <div>
                <p className="font-heading text-sm font-semibold text-midnight">
                  {title}
                </p>
                <p className="mt-0.5 font-sans text-xs leading-5 text-ink/55">
                  {description}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={disabled || image.isUploading}
              onClick={() => fileInputRef.current?.click()}
              className={smallOutlineButtonClasses}
            >
              <Upload className="size-4" aria-hidden="true" />
              Choose image
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md border border-border bg-white">
              <Image
                src={previewSrc}
                alt={previewAlt}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 180px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0">
              <p
                className="truncate font-heading text-sm font-semibold text-midnight"
                title={image.fileName ?? undefined}
              >
                {image.fileName ?? label}
              </p>

              {image.isUploading ? (
                <div className="mt-3">
                  <div className="flex items-center justify-between gap-2 font-sans text-xs font-medium text-ink/65">
                    <span>Uploading image...</span>
                    <span className="tabular-nums">{image.progress}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Uploading ${label.toLowerCase()}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={image.progress}
                    className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-200"
                  >
                    <div
                      className="h-full rounded-sm bg-forest motion-safe:transition-[width] motion-safe:duration-200 motion-reduce:transition-none"
                      style={{ width: `${image.progress}%` }}
                    />
                  </div>
                </div>
              ) : image.uploadedUrl ? (
                <p className="mt-2 inline-flex items-center gap-1.5 font-sans text-xs font-medium text-forest">
                  <CheckCircle2
                    className="size-3.5"
                    aria-hidden="true"
                  />
                  Image uploaded
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={disabled || image.isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className={smallOutlineButtonClasses}
                >
                  <Upload className="size-4" aria-hidden="true" />
                  Replace image
                </Button>

                {!image.isUploading && !image.uploadedUrl ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={disabled || !image.file}
                    onClick={onRetry}
                    className={smallOutlineButtonClasses}
                  >
                    <RefreshCw
                      className="size-4"
                      aria-hidden="true"
                    />
                    Retry upload
                  </Button>
                ) : null}

                <Button
                  type="button"
                  variant="ghost"
                  disabled={disabled || image.isUploading}
                  onClick={onRemove}
                  className={inkGhostButtonClasses}
                >
                  <X className="size-4" aria-hidden="true" />
                  Remove
                </Button>
              </div>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          id={id}
          type="file"
          accept={WASTE_IMAGE_MIME_TYPES.join(",")}
          disabled={disabled}
          onChange={handleFileChange}
          className="sr-only"
        />
      </div>

      {displayError ? (
        <p
          id="waste-image-error"
          role="alert"
          className="font-sans text-xs font-medium text-destructive"
        >
          {displayError}
        </p>
      ) : null}
    </div>
  );
}
