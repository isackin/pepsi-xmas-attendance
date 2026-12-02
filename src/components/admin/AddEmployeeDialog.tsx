"use client";

import { useId, useState, useTransition } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import { addEmployeeAction } from "@/app/actions/attendance";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function AddEmployeeDialog() {
  const nameId = useId();
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function changeOpen(nextOpen: boolean) {
    if (pending) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      setFullName("");
      setError("");
    }
  }

  function submitEmployee(formData: FormData) {
    setError("");
    startTransition(async () => {
      try {
        const result = await addEmployeeAction(formData);
        if (result.error) {
          setError(result.error);
          return;
        }
        toast.success(`${result.fullName} added to the roster`);
        setFullName("");
        setOpen(false);
      } catch {
        setError("Could not confirm the save. Check the roster before trying again.");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger render={<Button type="button" size="lg" />}>
        <UserPlus className="size-4" />
        New employee
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add employee</DialogTitle>
          <DialogDescription>
            You can print the employee’s QR pass from the roster after saving.
          </DialogDescription>
        </DialogHeader>
        <form action={submitEmployee} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor={nameId} className="block text-sm font-medium">
              Full name
            </label>
            <Input
              id={nameId}
              name="fullName"
              autoComplete="off"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={120}
              required
              readOnly={pending}
            />
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => changeOpen(false)} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending || !fullName.trim()}>
              {pending ? "Adding…" : "Add employee"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
