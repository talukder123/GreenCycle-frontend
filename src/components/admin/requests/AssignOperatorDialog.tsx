"use client";

import { useState, type FormEvent } from "react";
import {
  CircleAlert,
  LoaderCircle,
  RefreshCw,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatOperatorOption,
  type OperatorProfile,
} from "@/lib/operators";

type AssignOperatorDialogProps = {
  mode: "approve" | "reassign";
  requestNumber: string;
  currentOperatorId?: string | null;
  operators: OperatorProfile[];
  isLoadingOperators: boolean;
  operatorsError: string | null;
  onRetryOperators: () => void;
  pending: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (operatorId: string) => void;
};

export function AssignOperatorDialog({
  mode,
  requestNumber,
  currentOperatorId = null,
  operators,
  isLoadingOperators,
  operatorsError,
  onRetryOperators,
  pending,
  error,
  onOpenChange,
  onConfirm,
}: AssignOperatorDialogProps) {
  const [selectedOperatorId, setSelectedOperatorId] =
    useState("");
  const [fieldError, setFieldError] = useState<string | null>(
    null
  );

  const isApprove = mode === "approve";
  const hasCurrentOperator =
    typeof currentOperatorId === "string" &&
    currentOperatorId.trim().length > 0;
  const normalizedCurrentOperatorId =
    currentOperatorId?.trim() ?? "";
  const selectableOperators = operators.filter(
    (operator) => operator.id !== normalizedCurrentOperatorId
  );
  const noOptions =
    !isLoadingOperators &&
    !operatorsError &&
    selectableOperators.length === 0;
  const blockingError =
    isLoadingOperators ||
    Boolean(operatorsError) ||
    noOptions;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || blockingError) return;

    if (!selectedOperatorId) {
      const message = isApprove
        ? "Select an active operator to approve and assign this request."
        : "Select a new active operator to reassign this request.";

      setFieldError(message);
      toast.error("Select an active operator", {
        description: message,
      });
      return;
    }

    onConfirm(selectedOperatorId);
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
              {isApprove
                ? "Approve & Assign Operator"
                : hasCurrentOperator
                  ? "Reassign Operator"
                  : "Assign Operator"}
            </DialogTitle>
            <DialogDescription>
              {isApprove
                ? `Approve request ${requestNumber} and assign an active operator. The customer and assigned operator will receive persistent in-app notifications.`
                : `Choose a new active operator for request ${requestNumber}. The customer and newly assigned operator will receive persistent in-app notifications. Only requests before collection can be reassigned.`}
            </DialogDescription>
          </DialogHeader>

          {!isApprove && hasCurrentOperator ? (
            <p className="rounded-md border border-border bg-slate-50 px-3 py-2 font-sans text-xs leading-5 text-ink/60">
              The new operator must be different from the currently
              assigned operator.
            </p>
          ) : null}

          {isLoadingOperators ? (
            <div className="space-y-1.5">
              <Label className="text-[13px] font-semibold text-ink">
                Active Operator
              </Label>
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ) : operatorsError ? (
            <div className="space-y-3">
              <Alert
                variant="destructive"
                className="rounded-md border-destructive/20 bg-destructive/5"
              >
                <CircleAlert />
                <AlertTitle className="font-heading text-sm font-semibold">
                  Could not load active operators
                </AlertTitle>
                <AlertDescription>
                  {operatorsError}
                </AlertDescription>
              </Alert>
              <Button
                type="button"
                variant="outline"
                onClick={onRetryOperators}
                disabled={pending}
                className="h-9 rounded-md border-forest/30 bg-white text-deep-green hover:bg-mint/40"
              >
                <RefreshCw
                  className="size-4"
                  aria-hidden="true"
                />
                Try again
              </Button>
            </div>
          ) : noOptions ? (
            <p className="rounded-md border border-dashed border-amber-500/30 bg-amber-50 px-4 py-3 font-sans text-xs leading-5 text-amber-900">
              {isApprove
                ? "No active operators are available. Create or activate an operator account before approving requests."
                : "No other active operators are available to reassign this request."}
            </p>
          ) : (
            <div className="space-y-1.5">
              <Label
                htmlFor="assign-operator-select"
                className="text-[13px] font-semibold text-ink"
              >
                Active Operator
              </Label>
              <Select
                value={selectedOperatorId}
                onValueChange={(value) => {
                  setSelectedOperatorId(value ?? "");
                  setFieldError(null);
                }}
                disabled={pending}
              >
                <SelectTrigger
                  id="assign-operator-select"
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={
                    fieldError
                      ? "assign-operator-error"
                      : undefined
                  }
                  className="h-10! w-full! rounded-md! border-deep-green/15 bg-surface/70 text-sm focus-visible:border-forest/60 focus-visible:ring-forest/15"
                >
                  <SelectValue placeholder="Select an active operator">
                    {(value: unknown) => {
                      const selected = selectableOperators.find(
                        (operator) => operator.id === value
                      );

                      return selected
                        ? formatOperatorOption(selected)
                        : "Select an active operator";
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="rounded-md!">
                  {selectableOperators.map((operator) => (
                    <SelectItem
                      key={operator.id}
                      value={operator.id}
                    >
                      {formatOperatorOption(operator)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldError ? (
                <p
                  id="assign-operator-error"
                  role="alert"
                  className="text-xs font-medium text-destructive"
                >
                  {fieldError}
                </p>
              ) : null}
            </div>
          )}

          {error ? (
            <Alert
              variant="destructive"
              className="rounded-md border-destructive/20 bg-destructive/5"
            >
              <CircleAlert />
              <AlertTitle className="font-heading text-sm font-semibold">
                {isApprove
                  ? "Could not approve request"
                  : "Could not assign operator"}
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
              disabled={pending || blockingError}
              className="rounded-md bg-forest text-white hover:bg-deep-green disabled:opacity-60"
            >
              {pending ? (
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {pending
                ? isApprove
                  ? "Approving..."
                  : "Reassigning..."
                : isApprove
                  ? "Approve & Assign"
                  : hasCurrentOperator
                    ? "Reassign Operator"
                    : "Assign Operator"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
