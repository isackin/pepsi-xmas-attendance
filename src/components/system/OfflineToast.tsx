"use client";

import { useEffect } from "react";
import { toast } from "sonner";

export function OfflineToast() {
  useEffect(() => {
    const onOffline = () => {
      toast.error("You are offline", {
        id: "offline-status",
        description: "Check-ins and admin actions need a connection.",
        duration: Infinity,
      });
    };

    const onOnline = () => {
      toast.dismiss("offline-status");
      toast.success("Back online");
    };

    if (!navigator.onLine) onOffline();

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  return null;
}
