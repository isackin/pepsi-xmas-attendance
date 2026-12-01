"use client";

import confetti from "canvas-confetti";

const PEPSI_COLORS = ["#005EEF", "#E32934", "#FFFFFF", "#004B93", "#FFD54A"];

function prefersReducedMotion() {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function celebrateCheckIn() {
  if (prefersReducedMotion()) return;

  const defaults = {
    colors: PEPSI_COLORS,
    disableForReducedMotion: true,
    zIndex: 80,
  };

  confetti({
    ...defaults,
    particleCount: 90,
    spread: 70,
    startVelocity: 42,
    origin: { y: 0.65 },
  });

  window.setTimeout(() => {
    confetti({
      ...defaults,
      particleCount: 55,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
    });
    confetti({
      ...defaults,
      particleCount: 55,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
    });
  }, 180);
}
