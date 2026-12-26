import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

type FormFieldProps = {
  id: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
};

export function FormField({
  id,
  label,
  required = false,
  optional = false,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Label
          htmlFor={id}
          className="font-heading text-[13px] font-semibold text-ink"
        >
          {label}
          {required ? (
            <>
              <span aria-hidden="true" className="text-destructive">
                *
              </span>
              <span className="sr-only"> (required)</span>
            </>
          ) : null}
          {optional ? (
            <span className="font-sans text-[11px] font-normal text-ink/45">
              (optional)
            </span>
          ) : null}
        </Label>
        {hint ? (
          <span className="font-sans text-[11px] text-ink/45">{hint}</span>
        ) : null}
      </div>

      {children}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="font-sans text-xs font-medium text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
