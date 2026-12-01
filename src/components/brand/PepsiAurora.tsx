"use client";

import dynamic from "next/dynamic";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const Aurora = dynamic(() => import("@/components/Aurora"), {
  ssr: false,
  loading: () => null,
});

type PepsiAuroraProps = {
  className?: string;
};

export function PepsiAurora({ className }: PepsiAuroraProps) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden opacity-80",
        className
      )}
      aria-hidden
    >
      {reducedMotion ? (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#005EEF26,transparent_55%),radial-gradient(ellipse_at_bottom_right,#E3293412,transparent_45%),#ffffff]" />
      ) : (
        <Aurora
          colorStops={["#E8EEF7", "#005EEF", "#004B93"]}
          amplitude={0.55}
          blend={0.65}
          speed={0.35}
          opacity={0.5}
          mouseInteraction={false}
          lightMode
          className="h-full w-full"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-white/65 to-white" />
    </div>
  );
}
