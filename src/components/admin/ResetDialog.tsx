"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { resetAttendanceAction } from "@/app/actions/attendance";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ResetDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ResetDialog({ open, onOpenChange }: ResetDialogProps) {
  const [pending, startTransition] = useTransition();

  function handleReset() {
    startTransition(async () => {
      const result = await resetAttendanceAction();
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      toast.success(
        `Attendance reset${result?.updated ? ` (${result.updated} people)` : ""}`
      );
      onOpenChange(false);
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset attendance?</DialogTitle>
          <DialogDescription>
            Everyone will be cleared back to no status and check-in timestamps
            will be removed. This cannot be undone.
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
            variant="destructive"
            className="h-11 rounded-md"
            onClick={handleReset}
            disabled={pending}
          >
            {pending ? "Resetting..." : "Reset all"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
