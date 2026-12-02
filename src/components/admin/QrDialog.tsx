"use client";

import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "sonner";
import { Download, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type QrDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fullName: string;
  url: string;
};

export function QrDialog({ open, onOpenChange, fullName, url }: QrDialogProps) {
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<"download" | "copy" | null>(null);

  function getCanvas() {
    return canvasWrapRef.current?.querySelector("canvas") ?? null;
  }

  async function handleDownload() {
    const canvas = getCanvas();
    if (!canvas) return;

    setBusy("download");
    try {
      const href = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = href;
      link.download = `${fullName.replace(/\s+/g, "-").toLowerCase()}-qr.png`;
      link.click();
      toast.success("QR downloaded");
    } finally {
      setBusy(null);
    }
  }

  async function handleCopyImage() {
    const canvas = getCanvas();
    if (!canvas) return;

    setBusy("copy");
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((value) => resolve(value), "image/png")
      );

      if (!blob) {
        throw new Error("Could not create image");
      }

      if (
        typeof ClipboardItem !== "undefined" &&
        navigator.clipboard?.write
      ) {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        toast.success("QR image copied");
        return;
      }

      await handleDownload();
      toast.message("Clipboard image unsupported — downloaded instead");
    } catch {
      await handleDownload();
      toast.message("Clipboard blocked — downloaded instead");
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>QR for {fullName}</DialogTitle>
          <DialogDescription>
            Share this guest QR. Opening the link only shows the pass — only the
            admin scanner can mark them Present.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <div
            ref={canvasWrapRef}
            className="rounded-md border border-border bg-white p-4"
          >
            <QRCodeCanvas
              value={url}
              size={220}
              level="H"
              includeMargin
              bgColor="#ffffff"
              fgColor="#000000"
              imageSettings={{
                src: "/brand/pepsi-santa-badge.png",
                height: 72,
                width: 72,
                excavate: true,
              }}
            />
          </div>
          <p className="max-w-full break-all text-center text-xs text-muted-foreground">
            {url}
          </p>
        </div>

        <DialogFooter className="gap-2 sm:justify-stretch">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 rounded-md"
            onClick={handleCopyImage}
            disabled={busy !== null}
          >
            <Copy className="size-4" />
            {busy === "copy" ? "Copying..." : "Copy image"}
          </Button>
          <Button
            type="button"
            className="h-11 flex-1 rounded-md bg-pepsi-electric hover:bg-[#0046b8]"
            onClick={handleDownload}
            disabled={busy !== null}
          >
            <Download className="size-4" />
            {busy === "download" ? "Saving..." : "Download PNG"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
