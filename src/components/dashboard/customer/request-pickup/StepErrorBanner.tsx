import { CircleAlert } from "lucide-react";

export function StepErrorBanner({
  message,
}: {
  message?: string;
}) {
  if (!message) {
    return null;
  }

  return (
    <p
      role="alert"
      className="mt-4 flex items-start gap-2 rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 font-sans text-xs font-medium leading-5 text-destructive"
    >
      <CircleAlert
        className="mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <span>{message}</span>
    </p>
  );
}
