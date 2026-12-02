"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { finalizeAttendanceAction } from "@/app/actions/attendance";
import { downloadAttendancePdf } from "@/lib/attendance/export-pdf";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type FinalizeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingCount: number;
};

export function FinalizeDialog({
  open,
  onOpenChange,
  pendingCount,
}: FinalizeDialogProps) {
  const [pending, startTransition] = useTransition();

  function handleFinalize() {
    startTransition(async () => {
      const result = await finalizeAttendanceAction();
      if (result?.error || !result?.employees) {
        toast.error(result?.error || "Finalize failed");
        return;
      }

      await downloadAttendancePdf({
        eventName: result.eventName || "PCPPI Christmas Party Attendance",
        finalizedAt: result.finalizedAt || new Date().toISOString(),
        employees: result.employees,
      });

      toast.success(
        `Finalized attendance${
          result.markedAbsent
            ? ` · ${result.markedAbsent} marked Absent`
            : ""
        }. PDF downloaded.`,
      );
      onOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Finalize attendance?</DialogTitle>
          <DialogDescription>
            Guests who have not checked in
            {pendingCount > 0 ? ` (${pendingCount})` : ""} will be marked
            Absent. A PDF report with Present and Absent lists will download
            after confirmation.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-md"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="h-11 rounded-md"
            onClick={handleFinalize}
            disabled={pending}
          >
            {pending ? "Finalizing..." : "Confirm finalize"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
