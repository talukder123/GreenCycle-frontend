"use client";

import {
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { CircleAlert, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api/client";
import { recyclingCentersApi } from "@/lib/api/recycling-centers";
import type { RecyclingCenter } from "@/lib/recycling-centers";

type RecyclingCenterFormMode = "create" | "edit";

type FieldName = "name" | "location" | "description";

type FormValues = Record<FieldName, string>;

type FormErrors = Partial<Record<FieldName, string>>;

const FIELD_NAMES: readonly FieldName[] = [
  "name",
  "location",
  "description",
];

const MAX_NAME_LENGTH = 100;
const MAX_LOCATION_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 1000;

const inputClasses =
  "h-10 w-full rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs focus-visible:border-forest/60 focus-visible:ring-forest/15";

const textareaClasses =
  "min-h-24 rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs focus-visible:border-forest/60 focus-visible:ring-forest/15";

function getInitialValues(center?: RecyclingCenter): FormValues {
  return {
    name: center?.name ?? "",
    location: center?.location ?? "",
    description: center?.description ?? "",
  };
}

function validateField(
  field: FieldName,
  values: FormValues
): string | undefined {
  switch (field) {
    case "name": {
      const name = values.name.trim();
      if (!name) return "Center name is required.";
      if (name.length > MAX_NAME_LENGTH) {
        return `Center name must be ${MAX_NAME_LENGTH} characters or fewer.`;
      }
      return undefined;
    }
    case "location": {
      const location = values.location.trim();
      if (!location) return "Location is required.";
      if (location.length > MAX_LOCATION_LENGTH) {
        return `Location must be ${MAX_LOCATION_LENGTH} characters or fewer.`;
      }
      return undefined;
    }
    case "description": {
      const description = values.description.trim();
      if (!description) return "Description is required.";
      if (description.length > MAX_DESCRIPTION_LENGTH) {
        return `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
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

export function RecyclingCenterFormDialog({
  mode,
  center,
  onOpenChange,
  onSaved,
}: {
  mode: RecyclingCenterFormMode;
  center?: RecyclingCenter;
  onOpenChange: (open: boolean) => void;
  onSaved: (center: RecyclingCenter) => void;
}) {
  const isEdit = mode === "edit";
  const [values, setValues] = useState<FormValues>(() =>
    getInitialValues(center)
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lockRef = useRef(false);

  function updateField(field: FieldName, value: string) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    setFormError(null);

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

    if (lockRef.current) {
      return;
    }

    const nextErrors = validateForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the recycling center details", {
        description: "Fix the highlighted fields.",
      });
      return;
    }

    if (isEdit && !center) {
      toast.error("Recycling center details unavailable", {
        description: "Reopen the recycling center and try again.",
      });
      return;
    }

    lockRef.current = true;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const payload = {
        name: values.name.trim(),
        location: values.location.trim(),
        description: values.description.trim(),
      };

      const saved =
        isEdit && center
          ? await recyclingCentersApi.update(center._id, payload)
          : await recyclingCentersApi.create(payload);

      toast.success(
        isEdit ? "Recycling center updated" : "Recycling center created",
        {
          description: `"${saved.name}" saved.`,
        }
      );

      onSaved(saved);
      onOpenChange(false);
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        isEdit
          ? "Could not update recycling center."
          : "Could not create recycling center."
      );

      setFormError(message);
      toast.error(
        isEdit
          ? "Could not update recycling center"
          : "Could not create recycling center",
        { description: message }
      );
    } finally {
      lockRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && isSubmitting) return;
        if (!open) onOpenChange(false);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-lg! sm:max-w-lg!">
        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-midnight">
              {isEdit ? "Edit Recycling Center" : "Add Recycling Center"}
            </DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update recycling center details."
                : "Create a new recycling center."}
            </DialogDescription>
          </DialogHeader>

          <FormField
            id="recycling-center-name"
            label="Name"
            error={errors.name}
          >
            <Input
              id="recycling-center-name"
              name="name"
              type="text"
              autoComplete="off"
              value={values.name}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField("name", event.target.value)
              }
              onBlur={() => handleBlur("name")}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? "recycling-center-name-error" : undefined
              }
              className={inputClasses}
            />
          </FormField>

          <FormField
            id="recycling-center-location"
            label="Location"
            error={errors.location}
          >
            <Input
              id="recycling-center-location"
              name="location"
              type="text"
              autoComplete="off"
              value={values.location}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField("location", event.target.value)
              }
              onBlur={() => handleBlur("location")}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={
                errors.location
                  ? "recycling-center-location-error"
                  : undefined
              }
              className={inputClasses}
            />
          </FormField>

          <FormField
            id="recycling-center-description"
            label="Description"
            error={errors.description}
          >
            <Textarea
              id="recycling-center-description"
              name="description"
              value={values.description}
              disabled={isSubmitting}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              onBlur={() => handleBlur("description")}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description
                  ? "recycling-center-description-error"
                  : undefined
              }
              className={textareaClasses}
            />
          </FormField>

          {formError ? (
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading text-sm font-semibold">
                {isEdit
                  ? "Could not update recycling center"
                  : "Could not create recycling center"}
              </AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (!isSubmitting) onOpenChange(false);
              }}
              disabled={isSubmitting}
              className="rounded-md"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-forest text-white hover:bg-deep-green disabled:opacity-60"
            >
              {isSubmitting ? (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {isSubmitting
                ? "Saving..."
                : isEdit
                  ? "Save Changes"
                  : "Add Center"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
