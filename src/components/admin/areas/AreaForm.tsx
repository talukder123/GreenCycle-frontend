"use client";

import {
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, Plus } from "lucide-react";
import { toast } from "sonner";
import { areasApi } from "@/lib/api/areas";
import { getApiErrorMessage } from "@/lib/api/client";
import type { Area } from "@/lib/areas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type AreaFormMode = "create" | "edit";

type AreaFormProps = {
  mode: AreaFormMode;
  area?: Area;
  onSuccess?: (area: Area) => void;
};

type FieldName = "name" | "city" | "description";

type FormValues = {
  name: string;
  city: string;
  description: string;
};

type FormErrors = Partial<Record<FieldName, string>>;

const FIELD_NAMES: readonly FieldName[] = [
  "name",
  "city",
  "description",
];

const MAX_NAME_LENGTH = 100;
const MAX_CITY_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 1000;

const inputClasses =
  "h-11 rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

const textareaClasses =
  "min-h-28 rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

const secondaryButtonClasses =
  "inline-flex h-11 items-center justify-center rounded-md border border-forest/25 bg-white px-5 font-heading text-sm font-semibold text-deep-green transition-colors hover:border-forest/50 hover:bg-mint/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

function getInitialValues(area?: Area): FormValues {
  return {
    name: area?.name ?? "",
    city: area?.city ?? "",
    description: area?.description ?? "",
  };
}

function validateField(
  field: FieldName,
  values: FormValues
): string | undefined {
  switch (field) {
    case "name": {
      const name = values.name.trim();
      if (!name) return "Area name is required.";
      if (name.length > MAX_NAME_LENGTH) {
        return `Area name must be ${MAX_NAME_LENGTH} characters or fewer.`;
      }
      return undefined;
    }
    case "city": {
      const city = values.city.trim();
      if (!city) return "City or district is required.";
      if (city.length > MAX_CITY_LENGTH) {
        return `City or district must be ${MAX_CITY_LENGTH} characters or fewer.`;
      }
      return undefined;
    }
    case "description": {
      const description = values.description.trim();
      if (!description) return "Short description is required.";
      if (description.length > MAX_DESCRIPTION_LENGTH) {
        return `Short description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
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

export function AreaForm({
  mode,
  area,
  onSuccess,
}: AreaFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const [values, setValues] = useState<FormValues>(() =>
    getInitialValues(area)
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validateForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the service area details", {
        description:
          "Please fix the highlighted fields and try again.",
      });
      return;
    }

    if (isEdit && !area) {
      toast.error("Service area details unavailable", {
        description:
          "Reload the service area before saving changes.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: values.name.trim(),
        city: values.city.trim(),
        description: values.description.trim(),
      };

      if (isEdit && area) {
        const updated = await areasApi.update(
          area._id,
          payload
        );
        toast.success("Service area updated", {
          description: `"${updated.name}" was saved successfully.`,
        });
        setValues(getInitialValues(updated));
        onSuccess?.(updated);
      } else {
        const created = await areasApi.create(payload);
        toast.success("Service area created", {
          description: `"${created.name}" is now available as an active service area.`,
        });
        router.push("/admin/areas");
        router.refresh();
      }
    } catch (error) {
      toast.error(
        isEdit
          ? "Could not update service area"
          : "Could not create service area",
        {
          description: getApiErrorMessage(
            error,
            "Something went wrong. Please try again."
          ),
        }
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-5">
        <FormField
          id="area-name"
          label="Area name"
          error={errors.name}
        >
          <Input
            id="area-name"
            name="name"
            type="text"
            autoComplete="off"
            placeholder="e.g. Dhanmondi"
            value={values.name}
            onChange={(event) =>
              updateField("name", event.target.value)
            }
            onBlur={() => handleBlur("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={
              errors.name ? "area-name-error" : undefined
            }
            className={inputClasses}
          />
        </FormField>

        <FormField
          id="area-city"
          label="City or district"
          error={errors.city}
        >
          <Input
            id="area-city"
            name="city"
            type="text"
            autoComplete="off"
            placeholder="e.g. Dhaka"
            value={values.city}
            onChange={(event) =>
              updateField("city", event.target.value)
            }
            onBlur={() => handleBlur("city")}
            aria-invalid={Boolean(errors.city)}
            aria-describedby={
              errors.city ? "area-city-error" : undefined
            }
            className={inputClasses}
          />
        </FormField>

        <FormField
          id="area-description"
          label="Short description"
          error={errors.description}
        >
          <Textarea
            id="area-description"
            name="description"
            placeholder="Describe the neighbourhoods, landmarks, or pickup coverage for this service area."
            value={values.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            onBlur={() => handleBlur("description")}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description
                ? "area-description-error"
                : undefined
            }
            className={textareaClasses}
          />
        </FormField>

        <div className="rounded-lg border border-deep-green/15 bg-surface/70 p-4">
          <p className="font-heading text-sm font-semibold text-midnight">
            {isEdit
              ? "Changing availability"
              : "New service areas start as Active"}
          </p>
          <p className="mt-1 text-xs leading-5 text-ink/60">
            {isEdit
              ? "Activate or deactivate this area from the service area details page or the list. Status changes are confirmed separately so existing request history stays intact."
              : "Customers can select active areas when creating collection requests. You can deactivate this area later from the list or details page."}
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
        <Link href="/admin/areas" className={secondaryButtonClasses}>
          Cancel
        </Link>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 rounded-md bg-forest px-5 font-heading text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-green focus-visible:ring-forest/30 disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
              {isEdit ? "Saving..." : "Creating..."}
            </>
          ) : (
            <>
              {isEdit ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              {isEdit ? "Save Changes" : "Create Service Area"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
