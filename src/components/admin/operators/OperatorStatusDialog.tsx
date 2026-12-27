"use client";

import { useRef, useState } from "react";
import {
  CircleAlert,
  LoaderCircle,
  Power,
} from "lucide-react";
import { toast } from "sonner";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getApiErrorMessage } from "@/lib/api/client";
import { operatorsApi } from "@/lib/api/operators";
import type { OperatorProfile } from "@/lib/operators";

export function OperatorStatusDialog({
  operator,
  onOpenChange,
  onUpdated,
}: {
  operator: OperatorProfile;
  onOpenChange: (open: boolean) => void;
  onUpdated: (operator: OperatorProfile) => void;
}) {
  const isActivating = operator.isBlocked;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lockRef = useRef(false);

  async function handleConfirm() {
    if (lockRef.current) {
      return;
    }

    lockRef.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      const updated = await operatorsApi.updateStatus(
        operator.id,
        !operator.isBlocked
      );

      toast.success(
        updated.isBlocked ? "Operator deactivated" : "Operator activated",
        {
          description:
            updated.name || operator.name || "Operator",
        }
      );

      onUpdated(updated);
      onOpenChange(false);
    } catch (statusError) {
      const message = getApiErrorMessage(
        statusError,
        "Could not update operator status."
      );

      setError(message);
      toast.error("Could not update operator status", {
        description: message,
      });
    } finally {
      lockRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && isSubmitting) return;
        if (!open) onOpenChange(false);
      }}
    >
      <AlertDialogContent className="rounded-lg! sm:max-w-md!">
        <AlertDialogHeader>
          <AlertDialogMedia
            className={`rounded-md ${
              isActivating
                ? "bg-mint/30 text-forest"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <Power className="size-5" aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
            {isActivating
              ? "Activate Operator?"
              : "Deactivate Operator?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isActivating
              ? `Restore access for ${
                  operator.name || "this operator"
                }?`
              : `Remove access for ${
                  operator.name || "this operator"
                }? New requests cannot be assigned while inactive.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading text-sm font-semibold">
              Could not update status
            </AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isSubmitting}
            className="h-10 rounded-md border-forest/25 bg-white px-4 font-heading text-sm font-semibold text-deep-green hover:border-forest/50 hover:bg-mint/30 disabled:opacity-60"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant={isActivating ? undefined : "destructive"}
            disabled={isSubmitting}
            onClick={() => void handleConfirm()}
            className="h-10 rounded-md px-4 font-heading text-sm font-semibold disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
                Updating...
              </>
            ) : isActivating ? (
              "Activate"
            ) : (
              "Deactivate"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
