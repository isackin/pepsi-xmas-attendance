"use client";

import dynamic from "next/dynamic";

const BlurText = dynamic(() => import("@/components/BlurText"), {
  ssr: false,
  loading: () => (
    <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
      Attendance
    </h1>
  ),
});

type HeroTitleProps = {
  text?: string;
  className?: string;
};

export function HeroTitle({
  text = "Attendance",
  className = "justify-center text-4xl font-semibold tracking-tight text-foreground sm:text-5xl",
}: HeroTitleProps) {
  return (
    <BlurText
      text={text}
      trigger="load"
      animateBy="letters"
      direction="bottom"
      delay={40}
      className={className}
    />
  );
}
