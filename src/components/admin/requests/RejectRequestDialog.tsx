"use client";

import { useState, type FormEvent } from "react";
import {
  CircleAlert,
  LoaderCircle,
  XCircle,
} from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MAX_REJECTION_LENGTH = 1000;

type RejectRequestDialogProps = {
  requestNumber: string;
  pending: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (rejectionReason: string) => void;
};

export function RejectRequestDialog({
  requestNumber,
  pending,
  error,
  onOpenChange,
  onConfirm,
}: RejectRequestDialogProps) {
  const [reason, setReason] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(
    null
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const trimmed = reason.trim();

    if (!trimmed) {
      const message = "Rejection reason is required.";
      setFieldError(message);
      toast.error("Rejection reason required", {
        description: message,
      });
      return;
    }

    if (trimmed.length > MAX_REJECTION_LENGTH) {
      const message = `Rejection reason must be ${MAX_REJECTION_LENGTH} characters or fewer.`;
      setFieldError(message);
      toast.error("Rejection reason is too long", {
        description: message,
      });
      return;
    }

    setFieldError(null);
    onConfirm(trimmed);
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && pending) return;
        if (!open) {
          onOpenChange(false);
        }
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
              Reject Request
            </DialogTitle>
            <DialogDescription>
              Reject request {requestNumber} before collection begins.
              Only pending requests can be rejected. The customer will
              receive a persistent in-app notification with your
              rejection reason.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label
              htmlFor="rejection-reason"
              className="text-[13px] font-semibold text-ink"
            >
              Rejection Reason
            </Label>
            <Textarea
              id="rejection-reason"
              name="rejectionReason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                if (fieldError) setFieldError(null);
              }}
              placeholder="Explain why this collection request cannot be approved."
              maxLength={MAX_REJECTION_LENGTH}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={
                fieldError
                  ? "rejection-reason-error"
                  : "rejection-reason-help"
              }
              className="min-h-28 rounded-md! border-deep-green/15 bg-surface/70 text-sm shadow-xs placeholder:text-muted-foreground/70 focus-visible:border-forest/60 focus-visible:ring-forest/15"
            />
            {fieldError ? (
              <p
                id="rejection-reason-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {fieldError}
              </p>
            ) : (
              <p
                id="rejection-reason-help"
                className="text-xs text-ink/55"
              >
                Required. {reason.length}/{MAX_REJECTION_LENGTH}{" "}
                characters used.
              </p>
            )}
          </div>

          {error ? (
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading text-sm font-semibold">
                Could not reject request
              </AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (!pending) onOpenChange(false);
              }}
              disabled={pending}
              className="rounded-md"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={pending}
              className="rounded-md"
            >
              {pending ? (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="size-4"
                  aria-hidden="true"
                />
              )}
              {pending ? "Rejecting..." : "Reject Request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
