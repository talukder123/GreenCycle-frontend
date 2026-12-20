"use client";

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldName = "fullName" | "email" | "phone" | "password" | "confirmPassword";

type FormValues = Record<FieldName, string>;

type FormErrors = Partial<Record<FieldName, string>>;

type TouchedFields = Partial<Record<FieldName, boolean>>;

const FIELD_NAMES: FieldName[] = [
  "fullName",
  "email",
  "phone",
  "password",
  "confirmPassword",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9\s()-]+$/;

function createEmptyValues(): FormValues {
  return {
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  };
}

function validateField(field: FieldName, values: FormValues): string | undefined {
  const value = values[field];

  switch (field) {
    case "fullName": {
      const name = value.trim();
      if (!name) return "Full name is required.";
      if (name.length < 2) return "Please enter at least 2 characters.";
      return undefined;
    }
    case "email": {
      const email = value.trim();
      if (!email) return "Email address is required.";
      if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
      return undefined;
    }
    case "phone": {
      const phone = value.trim();
      if (!phone) return "Phone number is required.";
      const digits = phone.replace(/\D/g, "");
      if (!PHONE_PATTERN.test(phone) || digits.length < 10 || digits.length > 15) {
        return "Enter a valid phone number (10-15 digits).";
      }
      return undefined;
    }
    case "password": {
      if (!value) return "Password is required.";
      if (value.length < 8) return "Use at least 8 characters.";
      if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
        return "Include at least one letter and one number.";
      }
      return undefined;
    }
    case "confirmPassword": {
      if (!value) return "Please confirm your password.";
      if (value !== values.password) return "Passwords do not match.";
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

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44a5.51 5.51 0 0 1-2.39 3.58v3h3.86c2.26-2.09 3.58-5.17 3.58-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.86-3c-1.08.72-2.45 1.16-4.09 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.74c1.76 0 3.34.61 4.59 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.74 12 4.74Z"
      />
    </svg>
  );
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

const inputClasses =
  "h-11 rounded-lg border-border bg-surface/70 pl-10 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15";

export function SignUpForm() {
  const [values, setValues] = useState<FormValues>(createEmptyValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

      if (field === "password" && touched.confirmPassword) {
        setErrors((current) => ({
          ...current,
          confirmPassword: validateField("confirmPassword", nextValues),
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
      console.log("GreenCycle - Customer sign-up submission", {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });

      await new Promise((resolve) => setTimeout(resolve, 700));

      toast.success("Sign-up details submitted", {
        description:
          "Your information was logged to the browser console. No account was created yet.",
      });

      setValues(createEmptyValues());
      setErrors({});
      setTouched({});
      setShowPassword(false);
      setShowConfirmPassword(false);
    } catch {
      toast.error("Something went wrong", {
        description: "Please try submitting the form again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleGoogleSignUp() {
    toast.info("Google sign-up is coming soon", {
      description: "Please create your account with email and password for now.",
    });
  }

  return (
    <>
      <Toaster position="top-center" richColors closeButton />

      <div className="w-full max-w-md">
        <div className="mb-8">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-midnight sm:text-[1.75rem]">
            Create Your Account
          </h1>
          <p className="mt-2 font-sans text-sm leading-6 text-ink/65">
            Start your GreenCycle journey and make every pickup count.
          </p>
        </div>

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
                placeholder="Enter your full name"
                value={values.fullName}
                onChange={handleChange("fullName")}
                onBlur={handleBlur("fullName")}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? "fullName-error" : undefined
                }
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
                placeholder="you@example.com"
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

          <FormField id="password" label="Password" error={errors.password}>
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
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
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

          <FormField
            id="confirmPassword"
            label="Confirm Password"
            error={errors.confirmPassword}
          >
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={values.confirmPassword}
                onChange={handleChange("confirmPassword")}
                onBlur={handleBlur("confirmPassword")}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? "confirmPassword-error"
                    : undefined
                }
                className={cn(inputClasses, "pr-11")}
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                aria-pressed={showConfirmPassword}
                className="absolute right-2.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-mint/30 hover:text-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
              >
                {showConfirmPassword ? (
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
                Creating account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>

          <div className="relative flex items-center py-1">
            <span className="h-px flex-1 bg-border" />
            <span className="px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Or
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignUp}
            className="h-11 w-full rounded-lg border-border bg-white text-sm font-semibold text-ink hover:bg-surface"
          >
            <GoogleIcon className="size-4" />
            Continue with Google
          </Button>

          <p className="text-center text-xs leading-5 text-ink/55">
            By creating an account, you agree to our{" "}
            <Link
              href="/terms-and-conditions"
              className="font-medium text-forest underline-offset-4 hover:underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-forest underline-offset-4 hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </form>

        <p className="mt-6 text-center text-sm text-ink/70">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-forest underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </>
  );
}
