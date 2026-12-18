import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em]",
  {
    variants: {
      tone: {
        neutral:
          "border border-[rgba(27,24,20,0.16)] bg-transparent text-[#1B1814]",
        teal: "border border-[rgba(27,24,20,0.16)] bg-[#FFF4E6] text-[#1B1814]",
        blue: "border border-[rgba(27,24,20,0.16)] bg-[#FFF4E6] text-[#1B1814]",
        green: "border border-[rgba(27,24,20,0.16)] bg-[#FFF4E6] text-[#1B1814]",
        amber: "border border-[rgba(164,70,31,0.28)] bg-[#F5E2D6] text-[#A4461F]",
        rose: "border border-[rgba(164,70,31,0.35)] bg-[#F5E2D6] text-[#A4461F]",
        onImage:
          "border border-[rgba(255,244,230,0.55)] bg-[rgba(255,244,230,0.14)] text-[#FFF4E6] backdrop-blur-[6px]",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
