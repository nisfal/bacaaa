import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-semibold transition-[transform,background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:scale-[0.98] focus-ring-wayfarer disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[#1B1814] text-[#FFF4E6] hover:bg-[#000000] border border-transparent",
        dark: "bg-[#1B1814] text-[#FFF4E6] hover:bg-[#000000] border border-transparent",
        onImage:
          "bg-[#FFF4E6] text-[#1B1814] hover:bg-[#FFFFFF] border border-transparent shadow-[0_12px_30px_rgba(60,30,10,0.18)]",
        outline:
          "bg-transparent text-[#1B1814] border border-[rgba(27,24,20,0.22)] hover:bg-[#FFF4E6]",
        ghost:
          "bg-transparent text-[#1B1814] hover:bg-[rgba(27,24,20,0.06)] border border-transparent",
        destructive:
          "bg-[#A4461F] text-[#FFF4E6] hover:bg-[#8A3918] border border-transparent",
      },
      size: {
        sm: "h-9 px-4 text-xs",
        md: "h-11 px-[22px] text-[15px]",
        lg: "h-11 px-[22px] text-[15px]",
        xl: "h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { buttonVariants };
