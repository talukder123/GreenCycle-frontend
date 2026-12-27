"use client";

import { useRef, useState } from "react";
import {
  CircleAlert,
  LoaderCircle,
  Trash2,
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

export function DeleteOperatorDialog({
  operator,
  onOpenChange,
  onDeleted,
}: {
  operator: OperatorProfile;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}) {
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
      await operatorsApi.delete(operator.id);
      toast.success("Operator deleted", {
        description: `${
          operator.name || "Operator"
        } was deleted.`,
      });
      onDeleted();
      onOpenChange(false);
    } catch (deleteError) {
      const message = getApiErrorMessage(
        deleteError,
        "Could not delete operator."
      );

      setError(message);
      toast.error("Could not delete operator", {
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
          <AlertDialogMedia className="rounded-md bg-destructive/10 text-destructive">
            <Trash2 className="size-5" aria-hidden="true" />
          </AlertDialogMedia>
          <AlertDialogTitle className="font-heading text-lg font-bold text-midnight">
            Delete Operator?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Permanently delete{" "}
            <strong className="font-semibold text-ink">
              {operator.name || "this operator"}
            </strong>
            ? This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <Alert
            variant="destructive"
            className="rounded-md border-destructive/20 bg-destructive/5"
          >
            <CircleAlert />
            <AlertTitle className="font-heading text-sm font-semibold">
              Could not delete operator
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
            variant="destructive"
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
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
