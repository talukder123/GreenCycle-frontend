"use client";

import { useRef, type ChangeEvent } from "react";
import { Upload, X } from "lucide-react";
import { CategoryImage } from "@/components/admin/categories/CategoryImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CategoryImageFieldProps = {
  id: string;
  previewSrc: string;
  imageUrl: string;
  selectedFile: File | null;
  error?: string;
  disabled?: boolean;
  onUrlChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
};

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
].join(",");

const urlInputClasses =
  "h-11 rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function CategoryImageField({
  id,
  previewSrc,
  imageUrl,
  selectedFile,
  error,
  disabled = false,
  onUrlChange,
  onFileChange,
}: CategoryImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    onFileChange(file);
    event.target.value = "";
  }

  return (
    <div className="space-y-2">
      <Label className="text-[13px] font-semibold text-ink">
        Category image
      </Label>

      <div className="grid gap-4 rounded-lg border border-deep-green/15 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_240px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="space-y-1.5">
            <Label
              htmlFor={`${id}-url`}
              className="text-xs font-semibold text-ink/70"
            >
              Image URL option
            </Label>
            <Input
              id={`${id}-url`}
              name="imageUrl"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://example.com/category-image.jpg"
              value={imageUrl}
              disabled={disabled}
              onChange={(event) => onUrlChange(event.target.value)}
              aria-invalid={Boolean(error) && !selectedFile}
              aria-describedby={error ? `${id}-error` : undefined}
              className={urlInputClasses}
            />
            <p className="text-xs leading-5 text-ink/55">
              Paste a hosted image URL or path instead of uploading a file.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
            <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">
              or upload
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
                className="rounded-md border-forest/25 bg-white text-deep-green hover:border-forest/50 hover:bg-mint/30"
              >
                <Upload className="size-4" aria-hidden="true" />
                {selectedFile ? "Choose different file" : "Choose image file"}
              </Button>

              {selectedFile ? (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={disabled}
                  onClick={() => onFileChange(null)}
                  className="rounded-md text-ink/65 hover:bg-surface hover:text-deep-green"
                >
                  <X className="size-4" aria-hidden="true" />
                  Remove selection
                </Button>
              ) : null}
            </div>

            <input
              ref={fileInputRef}
              id={id}
              name="imageFile"
              type="file"
              accept={ACCEPTED_IMAGE_TYPES}
              disabled={disabled}
              onChange={handleInputChange}
              aria-label="Category image upload"
              className="sr-only"
            />

            {selectedFile ? (
              <p className="text-xs leading-5 text-ink/65">
                Selected:{" "}
                <span className="font-semibold text-ink">
                  {selectedFile.name}
                </span>{" "}
                ({formatFileSize(selectedFile.size)}) — uploaded to ImgBB and
                used instead of the image URL when you submit.
              </p>
            ) : imageUrl.trim() ? (
              <p className="text-xs leading-5 text-ink/65">
                The image URL above will be used unless you choose a file.
              </p>
            ) : (
              <p className="text-xs leading-5 text-ink/65">
                Upload a file to ImgBB or enter an image URL above.
              </p>
            )}

            <p className="text-xs leading-5 text-ink/55">
              Uploads accept JPG, PNG, WEBP or GIF up to 5 MB and are stored
              through the ImgBB API.
            </p>
          </div>

          {error ? (
            <p
              id={`${id}-error`}
              role="alert"
              className="text-xs font-medium text-destructive"
            >
              {error}
            </p>
          ) : null}
        </div>

        <div className="aspect-[16/10] w-full overflow-hidden rounded-md border border-border bg-surface">
          <CategoryImage src={previewSrc} alt="Category image preview" />
        </div>
      </div>
    </div>
  );
}
