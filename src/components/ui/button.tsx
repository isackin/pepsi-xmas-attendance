import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-transparent text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[#005eef] text-white shadow-[0_8px_18px_-10px_rgba(0,94,239,0.85)] hover:bg-[#0046b8] hover:shadow-[0_10px_22px_-10px_rgba(0,70,184,0.9)]",
        outline:
          "border-[#d7e0ee] bg-white text-[#0b1220] shadow-[0_1px_0_rgba(255,255,255,0.8)] hover:bg-[#e8eef7]",
        secondary:
          "bg-[#e8eef7] text-[#004b93] hover:bg-[#dce7f6]",
        ghost: "text-[#0b1220] hover:bg-[#e8eef7]",
        destructive:
          "border-[#f3c4c7] bg-[#fff1f2] text-[#e32934] hover:bg-[#ffe4e6]",
        link: "text-[#005eef] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3",
        xs: "h-6 px-2 text-xs",
        sm: "h-8 px-2.5 text-[0.8rem]",
        lg: "h-11 px-4 text-base",
        icon: "size-9",
        "icon-xs": "size-6",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
