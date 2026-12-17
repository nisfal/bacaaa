import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-wide",
  {
    variants: {
      tone: {
        neutral: "bg-[#F4F4F2] text-[#3F3F46] border border-[#E4E4E7]",
        teal: "bg-[#E6F4F1] text-[#0F5E57]",
        blue: "bg-[#E1F3FE] text-[#1F6C9F]",
        green: "bg-[#EDF3EC] text-[#2F6334]",
        amber: "bg-[#FBF3DB] text-[#8F5F00]",
        rose: "bg-[#FDEBEC] text-[#9F2F2D]",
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
