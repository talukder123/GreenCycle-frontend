"use client";

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
  Phone,
  UserRound,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from "@/lib/validation";
import { cn } from "@/lib/utils";

type FieldName = "fullName" | "email" | "phone" | "password";

type FormValues = Record<FieldName, string>;

type FormErrors = Partial<Record<FieldName, string>>;

type TouchedFields = Partial<Record<FieldName, boolean>>;

const FIELD_NAMES: FieldName[] = ["fullName", "email", "phone", "password"];

function createEmptyValues(): FormValues {
  return {
    fullName: "",
    email: "",
    phone: "",
    password: "",
  };
}

function validateField(field: FieldName, values: FormValues): string | undefined {
  switch (field) {
    case "fullName":
      return validateFullName(values.fullName);
    case "email":
      return validateEmail(values.email);
    case "phone":
      return validatePhone(values.phone);
    case "password":
      return validatePassword(values.password);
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

const inputClasses =
  "h-11 rounded-lg border-border bg-surface/70 pl-10 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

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

export function CreateOperatorForm({
  onCreated,
}: {
  onCreated?: () => void;
} = {}) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(field: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const nextValues = { ...values, [field]: event.target.value };
      setValues(nextValues);

      if (touched[field]) {
        setErrors((current) => ({
          ...current,
          [field]: validateField(field, nextValues),
        }));
      }
    };
  }

  function handleBlur(field: FieldName) {
    return () => {
      setTouched((current) => ({ ...current, [field]: true }));
      setErrors((current) => ({
        ...current,
        [field]: validateField(field, values),
      }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setTouched(
      FIELD_NAMES.reduce<TouchedFields>(
        (all, field) => ({ ...all, [field]: true }),
        {}
      )
    );

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check your details", {
        description: "Please fix the highlighted fields and try again.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/operators", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.fullName.trim(),
          email: values.email.trim().toLowerCase(),
          phone: values.phone.trim(),
          password: values.password,
        }),
      });

      let data: { success?: boolean; message?: string } | null = null;
      try {
        data = (await response.json()) as {
          success?: boolean;
          message?: string;
        };
      } catch {
        data = null;
      }

      if (!response.ok || !data?.success) {
        let message = data?.message || "Could not create the operator account.";

        if (response.status === 401) {
          message = "Your session has expired. Sign in again.";
        } else if (response.status === 403) {
          message = "Only Admin users can create Operator accounts.";
        }

        toast.error("Could not create operator", {
          description: message,
        });
        return;
      }

      toast.success("Operator account created", {
        description:
          data.message ||
          "The Operator can now sign in with the temporary password.",
      });

      setValues(createEmptyValues());
      setErrors({});
      setTouched({});
      setShowPassword(false);
      router.refresh();
      onCreated?.();
    } catch {
      toast.error("Could not create operator", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <FormField id="fullName" label="Full Name" error={errors.fullName}>
        <div className="relative">
          <UserRound
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Enter the operator's full name"
            value={values.fullName}
            onChange={handleChange("fullName")}
            onBlur={handleBlur("fullName")}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className={inputClasses}
          />
        </div>
      </FormField>

      <FormField id="email" label="Email Address" error={errors.email}>
        <div className="relative">
          <Mail
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="operator@greencycle.com"
            value={values.email}
            onChange={handleChange("email")}
            onBlur={handleBlur("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={inputClasses}
          />
        </div>
      </FormField>

      <FormField id="phone" label="Phone Number" error={errors.phone}>
        <div className="relative">
          <Phone
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+880 17 99 009900"
            value={values.phone}
            onChange={handleChange("phone")}
            onBlur={handleBlur("phone")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className={inputClasses}
          />
        </div>
      </FormField>

      <FormField
        id="password"
        label="Temporary Password"
        error={errors.password}
      >
        <div className="relative">
          <Lock
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={values.password}
            onChange={handleChange("password")}
            onBlur={handleBlur("password")}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            className={cn(inputClasses, "pr-11")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-2.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-mint/30 hover:text-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      </FormField>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-11 w-full rounded-lg bg-forest text-sm font-semibold text-white shadow-sm transition-colors hover:bg-deep-green focus-visible:ring-forest/30 disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            Creating operator...
          </>
        ) : (
          <>
            <UserPlus className="size-4" />
            Create Operator Account
          </>
        )}
      </Button>

      <p className="text-center text-xs leading-5 text-ink/55">
        The new account is always assigned the Operator role on the server.
      </p>
    </form>
  );
}
