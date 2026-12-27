"use client";

import { useRef, type ChangeEvent } from "react";
import {
  CheckCircle2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ProfileAvatar } from "@/components/dashboard/customer/profile/ProfileAvatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  PROFILE_IMAGE_MIME_TYPES,
  type ProfileImageUploadState,
} from "@/lib/profile";

const smallButtonClasses =
  "h-10 rounded-md border-forest/25 bg-white px-3 font-heading text-xs font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30 disabled:opacity-60";

const ghostButtonClasses =
  "h-10 rounded-md px-3 font-heading text-xs font-semibold text-ink/65 hover:bg-slate-100 hover:text-destructive disabled:opacity-60";

type ProfileImageFieldProps = {
  name: string;
  image: string | null;
  upload: ProfileImageUploadState;
  error?: string;
  disabled?: boolean;
  onSelectFile: (file: File) => void;
  onRetry: () => void;
  onCancelUpload: () => void;
  onRemovePhoto: () => void;
};

export function ProfileImageField({
  name,
  image,
  upload,
  error,
  disabled = false,
  onSelectFile,
  onRetry,
  onCancelUpload,
  onRemovePhoto,
}: ProfileImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewSrc = upload.previewUrl ?? image;
  const displayError = error ?? upload.error;
  const hasPendingUpload = upload.file !== null;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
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
          htmlFor="profile-image"
          className="font-heading text-[13px] font-semibold text-ink"
        >
          Profile Image
          <span className="font-sans text-[11px] font-normal text-ink/45">
            (optional)
          </span>
        </Label>
        <span className="font-sans text-[11px] text-ink/45">
          JPG, PNG, WEBP or GIF · up to 5 MB
        </span>
      </div>

      <div className="rounded-lg border border-deep-green/15 bg-slate-50/60 p-3 sm:p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <ProfileAvatar
            src={previewSrc}
            name={name}
            className="size-24"
          />

          <div className="min-w-0 flex-1">
            {upload.isUploading ? (
              <div>
                <div className="flex items-center justify-between gap-2 font-sans text-xs font-medium text-ink/65">
                  <span>Uploading image...</span>
                  <span className="tabular-nums">
                    {upload.progress}%
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Uploading profile image"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={upload.progress}
                  className="mt-1.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-200"
                >
                  <div
                    className="h-full rounded-sm bg-forest motion-safe:transition-[width] motion-safe:duration-200 motion-reduce:transition-none"
                    style={{ width: `${upload.progress}%` }}
                  />
                </div>
              </div>
            ) : hasPendingUpload && upload.error ? (
              <p className="font-sans text-xs font-medium text-destructive">
                Image upload failed. Retry or cancel the selection.
              </p>
            ) : image ? (
              <p className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-forest">
                <CheckCircle2
                  className="size-3.5"
                  aria-hidden="true"
                />
                Profile photo ready
              </p>
            ) : (
              <p className="font-sans text-xs leading-5 text-ink/55">
                No profile photo added yet. Upload a photo to personalize
                your account.
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              {hasPendingUpload ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={disabled || upload.isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className={smallButtonClasses}
                  >
                    <Upload className="size-4" aria-hidden="true" />
                    Replace image
                  </Button>

                  {upload.error && !upload.isUploading ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={disabled}
                      onClick={onRetry}
                      className={smallButtonClasses}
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
                    disabled={disabled}
                    onClick={onCancelUpload}
                    className={ghostButtonClasses}
                  >
                    <X className="size-4" aria-hidden="true" />
                    Cancel upload
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    onClick={() => fileInputRef.current?.click()}
                    className={smallButtonClasses}
                  >
                    <Upload className="size-4" aria-hidden="true" />
                    {image ? "Replace photo" : "Upload photo"}
                  </Button>

                  {image ? (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={disabled}
                      onClick={onRemovePhoto}
                      className={ghostButtonClasses}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Remove photo
                    </Button>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          id="profile-image"
          type="file"
          accept={PROFILE_IMAGE_MIME_TYPES.join(",")}
          disabled={disabled}
          onChange={handleFileChange}
          className="sr-only"
        />
      </div>

      {displayError ? (
        <p
          id="profile-image-error"
          role="alert"
          className="font-sans text-xs font-medium text-destructive"
        >
          {displayError}
        </p>
      ) : null}
    </div>
  );
}
