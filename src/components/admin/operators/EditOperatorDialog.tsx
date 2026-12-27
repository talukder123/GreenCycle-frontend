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
import { getApiErrorMessage } from "@/lib/api/client";
import { operatorsApi } from "@/lib/api/operators";
import type { OperatorProfile } from "@/lib/operators";
import {
  validateFullName,
  validatePhone,
} from "@/lib/validation";

type FieldName = "name" | "phone";

type FieldErrors = Partial<Record<FieldName, string>>;

const inputClasses =
  "h-10 w-full rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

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
      <Label
        htmlFor={id}
        className="text-[13px] font-semibold text-ink"
      >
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

export function EditOperatorDialog({
  operator,
  onOpenChange,
  onUpdated,
}: {
  operator: OperatorProfile;
  onOpenChange: (open: boolean) => void;
  onUpdated: (operator: OperatorProfile) => void;
}) {
  const [name, setName] = useState(operator.name ?? "");
  const [phone, setPhone] = useState(operator.phone ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lockRef = useRef(false);

  function validate(): FieldErrors {
    const nextErrors: FieldErrors = {};
    const nameError = validateFullName(name);
    const phoneError = validatePhone(phone);

    if (nameError) nextErrors.name = nameError;
    if (phoneError) nextErrors.phone = phoneError;

    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (lockRef.current) {
      return;
    }

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Check operator details", {
        description: "Fix the highlighted fields.",
      });
      return;
    }

    lockRef.current = true;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const updated = await operatorsApi.update(operator.id, {
        name: name.trim(),
        phone: phone.trim(),
      });

      toast.success("Operator updated", {
        description: `${updated.name || operator.name || "Operator"} saved.`,
      });

      onUpdated(updated);
      onOpenChange(false);
    } catch (updateError) {
      const message = getApiErrorMessage(
        updateError,
        "Could not update operator."
      );

      setFormError(message);
      toast.error("Could not update operator", {
        description: message,
      });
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
      <DialogContent className="rounded-lg! sm:max-w-lg!">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-midnight">
              Edit Operator
            </DialogTitle>
            <DialogDescription>
              Update operator details.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label
              htmlFor="edit-operator-email"
              className="text-[13px] font-semibold text-ink"
            >
              Email
            </Label>
            <Input
              id="edit-operator-email"
              type="email"
              value={operator.email}
              disabled
              readOnly
              className={inputClasses}
            />
          </div>

          <FormField
            id="edit-operator-name"
            label="Full Name"
            error={errors.name}
          >
            <Input
              id="edit-operator-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              disabled={isSubmitting}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((current) => ({
                  ...current,
                  name: undefined,
                }));
                setFormError(null);
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name
                  ? "edit-operator-name-error"
                  : undefined
              }
              className={inputClasses}
            />
          </FormField>

          <FormField
            id="edit-operator-phone"
            label="Phone Number"
            error={errors.phone}
          >
            <Input
              id="edit-operator-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              disabled={isSubmitting}
              onChange={(event) => {
                setPhone(event.target.value);
                setErrors((current) => ({
                  ...current,
                  phone: undefined,
                }));
                setFormError(null);
              }}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone
                  ? "edit-operator-phone-error"
                  : undefined
              }
              className={inputClasses}
            />
          </FormField>

          {formError ? (
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading text-sm font-semibold">
                Could not update operator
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
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
