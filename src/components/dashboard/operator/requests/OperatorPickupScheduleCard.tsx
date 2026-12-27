"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/dashboard/customer/request-pickup/FormField";
import {
  inputClasses,
  primaryButtonClasses,
  selectTriggerClasses,
} from "@/components/dashboard/customer/request-pickup/form-styles";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getApiErrorMessage } from "@/lib/api/client";
import { requestsApi } from "@/lib/api/requests";
import {
  PICKUP_TIME_SLOTS,
  getTodayDateInputValue,
} from "@/lib/request-pickup";
import {
  formatDate,
  type CollectionRequest,
  type RequestDetails,
} from "@/lib/requests";

type ScheduleFieldErrors = {
  scheduledDate?: string;
  scheduledTimeSlot?: string;
  form?: string;
};

function isValidDateInputValue(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function OperatorPickupScheduleCard({
  request,
  onSaved,
}: {
  request: RequestDetails;
  onSaved: (updated: CollectionRequest, refresh: boolean) => void;
}) {
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTimeSlot, setScheduledTimeSlot] =
    useState("");
  const [errors, setErrors] = useState<ScheduleFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const dateInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (dateInputRef.current) {
      dateInputRef.current.min = getTodayDateInputValue();
    }
  }, []);

  function validate(): ScheduleFieldErrors {
    const nextErrors: ScheduleFieldErrors = {};
    const trimmedDate = scheduledDate.trim();
    const trimmedSlot = scheduledTimeSlot.trim();

    if (!trimmedDate) {
      nextErrors.scheduledDate = "Confirm a pickup date.";
    } else if (!isValidDateInputValue(trimmedDate)) {
      nextErrors.scheduledDate = "Choose a valid pickup date.";
    } else if (trimmedDate < getTodayDateInputValue()) {
      nextErrors.scheduledDate = "Pickup date cannot be in the past.";
    }

    if (!trimmedSlot) {
      nextErrors.scheduledTimeSlot = "Select a pickup time slot.";
    } else if (trimmedSlot.length > 50) {
      nextErrors.scheduledTimeSlot = "Pickup time slot is too long.";
    }

    return nextErrors;
  }

  async function handleSubmit() {
    if (submitLockRef.current) {
      return;
    }

    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    try {
      const updated = await requestsApi.schedulePickup(
        request._id,
        {
          scheduledDate: scheduledDate.trim(),
          scheduledTimeSlot: scheduledTimeSlot.trim(),
        }
      );

      const confirmedDate =
        updated.pickup?.scheduledDate ?? scheduledDate.trim();
      const confirmedSlot =
        updated.pickup?.scheduledTimeSlot ??
        scheduledTimeSlot.trim();

      toast.success("Pickup scheduled", {
        description: `Request ${
          request.requestNumber || "—"
        } is scheduled for ${formatDate(confirmedDate)} · ${confirmedSlot}.`,
      });

      onSaved(updated, false);
    } catch (scheduleError) {
      const message = getApiErrorMessage(
        scheduleError,
        "We could not schedule this pickup. Please try again."
      );

      setErrors({ form: message });
      toast.error("Could not schedule pickup", {
        description: message,
      });
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  const trimmedDate = scheduledDate.trim();
  const trimmedSlot = scheduledTimeSlot.trim();
  const hasReview = Boolean(trimmedDate && trimmedSlot);

  return (
    <section
      aria-labelledby="operator-schedule-heading"
      className="rounded-lg border border-deep-green/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="operator-schedule-heading"
            className="font-heading text-lg font-bold tracking-tight text-midnight"
          >
            Confirm Pickup Schedule
          </h2>
          <p className="mt-1 font-sans text-xs leading-5 text-ink/55">
            Choose the confirmed pickup date and time slot for
            request {request.requestNumber || "—"}.
          </p>
        </div>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-md bg-sky-50 text-sky-700"
        >
          <CalendarClock className="size-5" />
        </span>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <FormField
          id="operator-scheduled-date"
          label="Confirmed Pickup Date"
          required
          error={errors.scheduledDate}
          hint="Today or later."
        >
          <Input
            ref={dateInputRef}
            id="operator-scheduled-date"
            name="scheduledDate"
            type="date"
            value={scheduledDate}
            disabled={isSubmitting}
            onChange={(event) => {
              setScheduledDate(event.target.value);
              setErrors((current) => ({
                ...current,
                scheduledDate: undefined,
                form: undefined,
              }));
            }}
            aria-invalid={Boolean(errors.scheduledDate)}
            aria-describedby={
              errors.scheduledDate
                ? "operator-scheduled-date-error"
                : undefined
            }
            className={inputClasses}
          />
        </FormField>

        <FormField
          id="operator-scheduled-time-slot"
          label="Pickup Time Slot"
          required
          error={errors.scheduledTimeSlot}
        >
          <Select
            value={scheduledTimeSlot || null}
            onValueChange={(value) => {
              setScheduledTimeSlot(
                typeof value === "string" ? value : ""
              );
              setErrors((current) => ({
                ...current,
                scheduledTimeSlot: undefined,
                form: undefined,
              }));
            }}
            disabled={isSubmitting}
          >
            <SelectTrigger
              id="operator-scheduled-time-slot"
              aria-invalid={Boolean(errors.scheduledTimeSlot)}
              aria-describedby={
                errors.scheduledTimeSlot
                  ? "operator-scheduled-time-slot-error"
                  : undefined
              }
              className={selectTriggerClasses}
            >
              <SelectValue placeholder="Select a time slot">
                {(value: unknown) =>
                  typeof value === "string" && value
                    ? value
                    : "Select a time slot"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-md!">
              {PICKUP_TIME_SLOTS.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <div
        aria-live="polite"
        className="mt-5 rounded-md border border-forest/20 bg-mint/20 p-4"
      >
        <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-deep-green/70">
          Schedule Review
        </p>
        {hasReview ? (
          <p className="mt-1 font-sans text-sm leading-6 text-ink/75">
            Confirmed pickup for{" "}
            <strong className="font-heading font-semibold text-midnight">
              {formatDate(trimmedDate)}
            </strong>{" "}
            ·{" "}
            <strong className="font-heading font-semibold text-midnight">
              {trimmedSlot}
            </strong>
          </p>
        ) : (
          <p className="mt-1 font-sans text-sm leading-6 text-ink/60">
            Select a confirmed pickup date and time slot to review
            the schedule.
          </p>
        )}
      </div>

      {errors.form ? (
        <Alert
          variant="destructive"
          className="mt-4 rounded-md border-destructive/20 bg-destructive/5"
        >
          <AlertTitle className="font-heading font-semibold">
            Could not schedule pickup
          </AlertTitle>
          <AlertDescription>{errors.form}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mt-5 flex justify-end border-t border-border pt-4">
        <Button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={isSubmitting}
          className={primaryButtonClasses}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                className="size-4 motion-safe:animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              Scheduling...
            </>
          ) : (
            "Save Pickup Schedule"
          )}
        </Button>
      </div>
    </section>
  );
}
