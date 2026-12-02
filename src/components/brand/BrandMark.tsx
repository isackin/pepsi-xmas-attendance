import Image from "next/image";
import { cn } from "@/lib/utils";

export const BRAND_BADGE_SRC = "/brand/pepsi-santa-badge.png";

type BrandMarkProps = {
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
  showWordmark?: boolean;
  priority?: boolean;
};

const sizes = {
  sm: { px: 48, className: "size-12" },
  md: { px: 80, className: "size-20" },
  lg: { px: 128, className: "size-32" },
  hero: { px: 200, className: "size-44 sm:size-52" },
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
        src={BRAND_BADGE_SRC}
        alt="Pepsi"
        width={dim.px}
        height={dim.px}
        priority={priority}
        unoptimized
        className={cn(
          dim.className,
          "object-contain drop-shadow-[0_10px_18px_rgba(0,75,147,0.18)]",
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
