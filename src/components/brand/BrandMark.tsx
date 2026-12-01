import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
  showWordmark?: boolean;
  priority?: boolean;
};

const sizes = {
  sm: { px: 40, className: "size-10" },
  md: { px: 64, className: "size-16" },
  lg: { px: 96, className: "size-24" },
  hero: { px: 160, className: "size-36 sm:size-40" },
} as const;

export function BrandMark({
  className,
  size = "md",
  showWordmark = false,
  priority = false,
}: BrandMarkProps) {
  const dim = sizes[size];

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <Image
        src="/brand/pepsi-2023.svg"
        alt="Pepsi"
        width={dim.px}
        height={dim.px}
        priority={priority}
        unoptimized
        className={cn(
          dim.className,
          "drop-shadow-[0_10px_18px_rgba(0,75,147,0.18)]",
        )}
      />
      {showWordmark ? (
        <span className="text-xs font-semibold tracking-[0.35em] text-pepsi-white uppercase">
          Pepsi
        </span>
      ) : null}
    </div>
  );
}
