"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import { toast } from "sonner";
import { Camera, CheckCircle2, ImageUp, Loader2, Volume2 } from "lucide-react";
import { markPresentAdminScanAction } from "@/app/actions/attendance";
import { extractSlugFromQrPayload } from "@/lib/attendance/parse-qr";
import { celebrateCheckIn } from "@/lib/celebrate";
import { formatManilaTimestamp } from "@/lib/datetime";

type ScanFeedback = {
  name: string;
  alreadyPresent: boolean;
  checkedInAt: string;
};

const scanCues = {
  success: { label: "Test success (Nice!)", src: "/scan-nice.mp3" },
  alreadyPresent: { label: "Test already checked in (Bruh)", src: "/scan-bruh.m4a" },
  notFound: { label: "Test unknown guest (Nuh-uh)", src: "/scan-nuh-uh.m4a" },
} as const;

export function QrScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scanAudioRef = useRef<HTMLAudioElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const lastScanRef = useRef<{ key: string; at: number } | null>(null);
  const inFlightRef = useRef(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [flash, setFlash] = useState<"ok" | "dup" | null>(null);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<ScanFeedback | null>(null);

  const playScanCue = useCallback((outcome: keyof typeof scanCues) => {
    const audio = scanAudioRef.current;
    if (!audio) return;

    const { src } = scanCues[outcome];
    if (audio.getAttribute("src") === src) {
      audio.currentTime = 0;
    } else {
      audio.src = src;
    }
    void audio.play().catch(() => {
      // Browsers can require a click on a test button before playback.
    });
  }, []);

  const handlePayload = useCallback(async (raw: string) => {
    if (inFlightRef.current) return;

    const slug = extractSlugFromQrPayload(raw);
    const key = slug ?? raw;
    const now = Date.now();
    const last = lastScanRef.current;
    if (last && last.key === key && now - last.at < 2500) {
      return;
    }

    lastScanRef.current = { key, at: now };
    navigator.vibrate?.(50);
    if (!slug) {
      toast.error("QR is not a PCPPI attendance link");
      return;
    }

    inFlightRef.current = true;
    setPending(true);
    setFlash("ok");
    window.setTimeout(() => setFlash(null), 450);

    try {
      const result = await markPresentAdminScanAction(slug);
      if (result.error || !result.employee) {
        if (result.errorCode === "guest_not_found") playScanCue("notFound");
        toast.error(result.error || "Scan failed");
        return;
      }

      setFeedback({
        name: result.employee.fullName,
        alreadyPresent: Boolean(result.alreadyPresent),
        checkedInAt: result.employee.checkedInAt,
      });

      if (result.alreadyPresent) {
        playScanCue("alreadyPresent");
        setFlash("dup");
        window.setTimeout(() => setFlash(null), 500);
        toast.message(`${result.employee.fullName} is already Present`);
      } else {
        playScanCue("success");
        toast.success(`${result.employee.fullName} marked Present`);
        celebrateCheckIn();
      }
    } finally {
      inFlightRef.current = false;
      setPending(false);
    }
  }, [playScanCue]);

  useEffect(() => {
    let active = true;
    const reader = new BrowserQRCodeReader(undefined, {
      delayBetweenScanAttempts: 120,
      delayBetweenScanSuccess: 800,
    });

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
              width: { ideal: 1280 },
              height: { ideal: 720 },
              frameRate: { ideal: 24, max: 30 },
            },
          },
          videoRef.current,
          (result, error, controls) => {
            if (!active || document.visibilityState === "hidden") return;
            if (result) {
              void handlePayload(result.getText());
              return;
            }
            // Ignore NotFoundException noise between frames
            if (error && error.name !== "NotFoundException") {
              // keep scanning
            }
            void controls;
          },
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
        controlsRef.current = null;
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
      await handlePayload(result.getText());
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
        <div
          className={`pointer-events-none absolute inset-x-[12%] top-1/2 h-44 -translate-y-1/2 rounded-md border-2 sm:inset-x-[22%] sm:h-40 ${
            flash === "ok"
              ? "border-emerald-400 shadow-[0_0_0_9999px_rgba(16,185,129,0.18)]"
              : flash === "dup"
                ? "border-amber-300 shadow-[0_0_0_9999px_rgba(245,158,11,0.16)]"
                : "border-pepsi-electric/70"
          } transition-colors duration-150`}
        />

        {flash ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div
              className={`flex size-20 items-center justify-center rounded-full ${
                flash === "ok" ? "bg-emerald-500/90" : "bg-amber-400/90"
              } text-white shadow-lg`}
            >
              <CheckCircle2 className="size-10" />
            </div>
          </div>
        ) : null}

        <div className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-md bg-black/60 px-3 py-1.5 text-xs text-white">
          {pending ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Saving…
            </>
          ) : scanning ? (
            <>
              <Camera className="size-3.5" />
              Ready to scan
            </>
          ) : (
            <>
              <Camera className="size-3.5" />
              Camera idle
            </>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {cameraError ? (
          <p className="rounded-md border border-pepsi-red/30 bg-pepsi-red/5 px-4 py-3 text-sm text-pepsi-red">
            Camera unavailable: {cameraError}. You can upload a QR image
            instead.
          </p>
        ) : (
          <p className="text-sm leading-6 text-muted-foreground sm:text-left">
            Hold the guest QR steady in the frame. You’ll get an instant flash
            when it’s read, then Present is saved.
          </p>
        )}

        {feedback ? (
          <div
            className={`surface-raised brand-rail rounded-md px-4 py-4 text-center sm:text-left ${
              feedback.alreadyPresent
                ? "bg-[linear-gradient(180deg,#ffffff,#fff7ed)]"
                : "bg-[linear-gradient(180deg,#ffffff,#edf3ff)]"
            }`}
          >
            <p className="text-lg font-semibold text-[#0b1220]">{feedback.name}</p>
            <p
              className={`mt-1 text-sm font-semibold ${
                feedback.alreadyPresent ? "text-amber-600" : "text-[#005eef]"
              }`}
            >
              {feedback.alreadyPresent ? "Already Present" : "Marked Present"}
            </p>
            <p className="mt-1 text-xs text-[#5b6b86]">
              {formatManilaTimestamp(feedback.checkedInAt)}
            </p>
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-[#d7e0ee] bg-white px-4 py-6 text-center text-sm text-[#5b6b86]">
            Scan result will appear here
          </div>
        )}

        <label className="touch-target inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-white px-5 text-sm font-medium text-foreground transition hover:bg-secondary">
          <ImageUp className="size-4" />
          Upload QR image
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              void handleFileChange(event.target.files?.[0] ?? null);
              event.currentTarget.value = "";
            }}
          />
        </label>
        <audio ref={scanAudioRef} src={scanCues.success.src} preload="auto" />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Scan sound tests">
          {(Object.keys(scanCues) as (keyof typeof scanCues)[]).map((outcome) => (
            <button
              key={outcome}
              type="button"
              className="touch-target inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-white px-3 text-sm font-medium text-foreground transition hover:bg-secondary"
              onClick={() => playScanCue(outcome)}
            >
              <Volume2 className="size-4" aria-hidden="true" />
              {scanCues[outcome].label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
