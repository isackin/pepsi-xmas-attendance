"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import { toast } from "sonner";
import { Camera, ImageUp, Loader2 } from "lucide-react";
import { markPresentAdminScanAction } from "@/app/actions/attendance";
import { extractSlugFromQrPayload } from "@/lib/attendance/parse-qr";
import { celebrateCheckIn } from "@/lib/celebrate";
import { formatManilaTimestamp } from "@/lib/datetime";

type ScanFeedback = {
  name: string;
  alreadyPresent: boolean;
  checkedInAt: string;
};

export function QrScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const lastScanRef = useRef<{ slug: string; at: number } | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [feedback, setFeedback] = useState<ScanFeedback | null>(null);
  const [pending, startTransition] = useTransition();

  const handlePayload = useCallback((raw: string) => {
    const slug = extractSlugFromQrPayload(raw);
    if (!slug) {
      toast.error("QR is not a PCPPI attendance link");
      return;
    }

    const now = Date.now();
    const last = lastScanRef.current;
    if (last && last.slug === slug && now - last.at < 4000) {
      return;
    }
    lastScanRef.current = { slug, at: now };

    startTransition(async () => {
      const result = await markPresentAdminScanAction(slug);
      if (result.error || !result.employee) {
        toast.error(result.error || "Scan failed");
        return;
      }

      setFeedback({
        name: result.employee.fullName,
        alreadyPresent: Boolean(result.alreadyPresent),
        checkedInAt: result.employee.checkedInAt,
      });

      if (result.alreadyPresent) {
        toast.message(`${result.employee.fullName} is already Present`);
      } else {
        toast.success(`${result.employee.fullName} marked Present`);
        celebrateCheckIn();
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate?.([30, 40, 30]);
        }
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    const reader = new BrowserQRCodeReader();

    async function startCamera() {
      if (!videoRef.current) return;

      try {
        setCameraError(null);
        setScanning(true);
        const controls = await reader.decodeFromConstraints(
          {
            audio: false,
            video: {
              facingMode: { ideal: "environment" },
            },
          },
          videoRef.current,
          (result) => {
            if (!active || document.visibilityState === "hidden" || !result) {
              return;
            }
            handlePayload(result.getText());
          }
        );
        controlsRef.current = controls;
      } catch {
        setCameraError(
          "Camera access is blocked or unavailable on this device.",
        );
        setScanning(false);
      }
    }

    void startCamera();

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        controlsRef.current?.stop();
        setScanning(false);
      } else if (!controlsRef.current && videoRef.current) {
        void startCamera();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibility);
      controlsRef.current?.stop();
      controlsRef.current = null;
      setScanning(false);
    };
  }, [handlePayload]);

  async function handleFileChange(file: File | null) {
    if (!file) return;

    try {
      const url = URL.createObjectURL(file);
      const reader = new BrowserQRCodeReader();
      const result = await reader.decodeFromImageUrl(url);
      URL.revokeObjectURL(url);
      handlePayload(result.getText());
    } catch {
      toast.error("Could not read a QR code from that image");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 lg:grid lg:max-w-5xl lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
      <div className="relative overflow-hidden rounded-md border border-[#d7e0ee] bg-black shadow-[0_18px_40px_-24px_rgba(11,18,32,0.65)]">
        <video
          ref={videoRef}
          className="aspect-[3/4] w-full object-cover sm:aspect-video lg:min-h-[420px] lg:aspect-auto"
          muted
          playsInline
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(5,7,15,0.45)_100%)]" />
        <div className="pointer-events-none absolute inset-x-[12%] top-1/2 h-44 -translate-y-1/2 rounded-md border-2 border-pepsi-electric/70 sm:inset-x-[22%] sm:h-40" />
        {(pending || scanning) && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-md bg-black/60 px-3 py-1.5 text-xs text-white">
            {pending ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Updating…
              </>
            ) : (
              <>
                <Camera className="size-3.5" />
                Scanning…
              </>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {cameraError ? (
          <p className="rounded-md border border-pepsi-red/30 bg-pepsi-red/5 px-4 py-3 text-sm text-pepsi-red">
            Camera unavailable: {cameraError}. You can upload a QR image
            instead.
          </p>
        ) : (
          <p className="text-sm leading-6 text-muted-foreground sm:text-left">
            Point the camera at a guest QR. Duplicate scans within a few seconds
            are ignored. Rotate to landscape on tablets for a wider viewfinder.
          </p>
        )}

        {feedback ? (
          <div className="surface-raised brand-rail rounded-md bg-[linear-gradient(180deg,#ffffff,#edf3ff)] px-4 py-4 text-center sm:text-left">
            <p className="text-lg font-semibold text-[#0b1220]">{feedback.name}</p>
            <p className="mt-1 text-sm text-[#005eef]">
              {feedback.alreadyPresent ? "Already Present" : "Marked Present"}
            </p>
            <p className="mt-1 text-xs text-[#5b6b86]">
              {formatManilaTimestamp(feedback.checkedInAt)}
            </p>
          </div>
        ) : null}

        <label className="touch-target inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-white px-5 text-sm font-medium text-foreground transition hover:bg-secondary">
          <ImageUp className="size-4" />
          Upload QR image
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(event) =>
              void handleFileChange(event.target.files?.[0] ?? null)
            }
          />
        </label>
      </div>
    </div>
  );
}
