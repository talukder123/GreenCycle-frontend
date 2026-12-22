"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { CategoryImageField } from "@/components/admin/categories/CategoryImageField";
import { categoriesApi } from "@/lib/api/categories";
import { getApiErrorMessage } from "@/lib/api/client";
import { uploadsApi } from "@/lib/api/uploads";
import type { Category } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type CategoryFormMode = "create" | "edit";

type CategoryFormProps = {
  mode: CategoryFormMode;
  category?: Category;
  onSuccess?: (category: Category) => void;
};

type FieldName = "name" | "description" | "pricePerKg";

type FormValues = {
  name: string;
  description: string;
  image: string;
  pricePerKg: string;
  isActive: boolean;
};

type FormErrors = Partial<Record<FieldName | "image", string>>;

const FIELD_NAMES: readonly FieldName[] = [
  "name",
  "description",
  "pricePerKg",
];

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024;

const IMAGE_SOURCE_PATTERN = /^(https?:\/\/|\/|data:image\/)/i;

const inputClasses =
  "h-11 rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

const textareaClasses =
  "min-h-28 rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

const secondaryButtonClasses =
  "inline-flex h-11 items-center justify-center rounded-md border border-forest/25 bg-white px-5 font-heading text-sm font-semibold text-deep-green transition-colors hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

function getInitialValues(category?: Category): FormValues {
  return {
    name: category?.name ?? "",
    description: category?.description ?? "",
    image: category?.image ?? "",
    pricePerKg: category ? String(category.pricePerKg) : "",
    isActive: category?.isActive ?? true,
  };
}

function validateImageFile(file: File): string | undefined {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Use a JPG, PNG, WEBP, or GIF image.";
  }

  if (file.size === 0) {
    return "The selected image file is empty.";
  }

  if (file.size > MAX_IMAGE_FILE_SIZE) {
    return "Image must be 5 MB or smaller.";
  }

  return undefined;
}

function validateImageUrl(value: string): string | undefined {
  const imageUrl = value.trim();

  if (!imageUrl) {
    return "Category image is required. Upload a file or enter an image URL.";
  }

  if (!IMAGE_SOURCE_PATTERN.test(imageUrl)) {
    return "Enter a valid image URL or path.";
  }

  return undefined;
}

function validateField(
  field: FieldName,
  values: FormValues
): string | undefined {
  switch (field) {
    case "name": {
      const name = values.name.trim();
      if (!name) return "Category name is required.";
      if (name.length < 2) return "Use at least 2 characters.";
      if (name.length > 100) {
        return "Category name must be 100 characters or fewer.";
      }
      return undefined;
    }
    case "description": {
      const description = values.description.trim();
      if (!description) return "Description is required.";
      if (description.length > 1000) {
        return "Description must be 1000 characters or fewer.";
      }
      return undefined;
    }
    case "pricePerKg": {
      const raw = values.pricePerKg.trim();
      if (!raw) return "Price per kg is required.";
      const price = Number(raw);
      if (!Number.isFinite(price) || price <= 0) {
        return "Enter a price greater than 0.";
      }
      if (price > 1000000) {
        return "Price per kg is too large.";
      }
      return undefined;
    }
  }
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  for (const field of FIELD_NAMES) {
    const error = validateField(field, values);
    if (error) {
      errors[field] = error;
    }
  }

  return errors;
}

function FormField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] font-semibold text-ink">
        {label}
      </Label>
      {children}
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
  );
}

export function CategoryForm({
  mode,
  category,
  onSuccess,
}: CategoryFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const [values, setValues] = useState<FormValues>(() =>
    getInitialValues(category)
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(
    category?.image ?? ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  function updateField(field: FieldName, value: string) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);

    if (errors[field]) {
      setErrors((current) => ({
        ...current,
        [field]: validateField(field, nextValues),
      }));
    }
  }

  function handleBlur(field: FieldName) {
    setErrors((current) => ({
      ...current,
      [field]: validateField(field, values),
    }));
  }

  function handleImageUrlChange(value: string) {
    const nextValues = { ...values, image: value };
    setValues(nextValues);
    setSelectedFile(null);
    setImagePreview(value.trim());
    setErrors((current) => ({ ...current, image: undefined }));
  }

  function handleImageChange(file: File | null) {
    if (!file) {
      setSelectedFile(null);
      setImagePreview(values.image.trim());
      setErrors((current) => ({ ...current, image: undefined }));
      return;
    }

    const validationError = validateImageFile(file);

    if (validationError) {
      setSelectedFile(null);
      setImagePreview(values.image.trim());
      setErrors((current) => ({
        ...current,
        image: validationError,
      }));
      return;
    }

    setSelectedFile(file);
    setErrors((current) => ({ ...current, image: undefined }));
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validateForm(values);

    if (selectedFile) {
      const imageError = validateImageFile(selectedFile);
      if (imageError) nextErrors.image = imageError;
    } else {
      const imageError = validateImageUrl(values.image);
      if (imageError) nextErrors.image = imageError;
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the category details", {
        description: "Please fix the highlighted fields and try again.",
      });
      return;
    }

    if (isEdit && !category) {
      toast.error("Category details unavailable", {
        description: "Reload the category before saving changes.",
      });
      return;
    }

    setIsSubmitting(true);
    let isUploadingImage = false;

    try {
      let imageUrl = values.image.trim();

      if (selectedFile) {
        isUploadingImage = true;
        const uploaded = await uploadsApi.uploadImage(selectedFile);
        imageUrl = uploaded.url;
        isUploadingImage = false;
      }

      const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
        image: imageUrl,
        pricePerKg: Number(values.pricePerKg),
        isActive: values.isActive,
      };

      if (isEdit && category) {
        const updated = await categoriesApi.update(
          category._id,
          payload
        );
        toast.success("Category updated", {
          description: `"${updated.name}" was saved successfully.`,
        });
        setValues(getInitialValues(updated));
        setSelectedFile(null);
        setImagePreview(updated.image);
        onSuccess?.(updated);
      } else {
        const created = await categoriesApi.create(payload);
        toast.success("Category created", {
          description: `"${created.name}" is now available in the category list.`,
        });
        router.push("/admin/categories");
        router.refresh();
      }
    } catch (error) {
      const title = isUploadingImage
        ? "Could not upload image"
        : isEdit
          ? "Could not update category"
          : "Could not create category";

      toast.error(title, {
        description: getApiErrorMessage(
          error,
          "Something went wrong. Please try again."
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-5">
        <FormField
          id="category-name"
          label="Category name"
          error={errors.name}
        >
          <Input
            id="category-name"
            name="name"
            type="text"
            autoComplete="off"
            placeholder="e.g. Plastic, Paper, Glass"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            onBlur={() => handleBlur("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={
              errors.name ? "category-name-error" : undefined
            }
            className={inputClasses}
          />
        </FormField>

        <FormField
          id="category-description"
          label="Description"
          error={errors.description}
        >
          <Textarea
            id="category-description"
            name="description"
            placeholder="Describe the waste materials accepted in this category."
            value={values.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            onBlur={() => handleBlur("description")}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "category-description-error" : undefined
            }
            className={textareaClasses}
          />
        </FormField>

        <FormField
          id="category-price"
          label="Price per kg"
          error={errors.pricePerKg}
        >
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-heading text-sm font-semibold text-forest"
            >
              ৳
            </span>
            <Input
              id="category-price"
              name="pricePerKg"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={values.pricePerKg}
              onChange={(event) =>
                updateField("pricePerKg", event.target.value)
              }
              onBlur={() => handleBlur("pricePerKg")}
              aria-invalid={Boolean(errors.pricePerKg)}
              aria-describedby={
                errors.pricePerKg ? "category-price-error" : undefined
              }
              className={`${inputClasses} pl-8`}
            />
          </div>
        </FormField>

        <div className="rounded-lg border border-deep-green/15 bg-surface/70 p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <Label
                htmlFor="category-active"
                className="font-heading text-sm font-semibold text-midnight"
              >
                Active status
              </Label>
              <p className="mt-1 text-xs leading-5 text-ink/60">
                {values.isActive
                  ? "Active categories are available for new collection requests."
                  : "Inactive categories are hidden from new collection requests."}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`font-heading text-[11px] font-semibold uppercase tracking-[0.12em] ${
                  values.isActive ? "text-deep-green" : "text-ink/55"
                }`}
              >
                {values.isActive ? "Active" : "Inactive"}
              </span>
              <Switch
                id="category-active"
                checked={values.isActive}
                onCheckedChange={(checked) =>
                  setValues((current) => ({
                    ...current,
                    isActive: checked,
                  }))
                }
                aria-label="Category active status"
                className="data-checked:bg-forest! data-unchecked:bg-deep-green/20!"
              />
            </div>
          </div>
        </div>

        <CategoryImageField
          id="category-image"
          previewSrc={imagePreview}
          imageUrl={values.image}
          selectedFile={selectedFile}
          error={errors.image}
          disabled={isSubmitting}
          onUrlChange={handleImageUrlChange}
          onFileChange={handleImageChange}
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
        <Link href="/admin/categories" className={secondaryButtonClasses}>
          Cancel
        </Link>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 rounded-md bg-forest px-5 font-heading text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-green focus-visible:ring-forest/30 disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              {isEdit ? "Saving..." : "Creating..."}
            </>
          ) : (
            <>
              {isEdit ? (
                <Check className="size-4" />
              ) : (
                <Plus className="size-4" />
              )}
              {isEdit ? "Save Changes" : "Create Category"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
