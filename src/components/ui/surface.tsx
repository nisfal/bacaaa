import * as React from "react";
import { cn } from "@/lib/utils";

export function Surface({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[22px] border border-[rgba(27,24,20,0.12)] bg-[#FFF4E6]",
        className
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-full border border-[rgba(27,24,20,0.18)] bg-[#FFF4E6] px-4 text-[15px] font-medium text-[#1B1814] placeholder:text-[#656058] transition-[border-color,box-shadow] duration-200 focus:border-[#1B1814] focus-ring-wayfarer disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-full border border-[rgba(27,24,20,0.18)] bg-[#FFF4E6] px-4 text-[15px] font-medium text-[#1B1814] transition-[border-color,box-shadow] duration-200 focus:border-[#1B1814] focus-ring-wayfarer",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-[16px] border border-[rgba(27,24,20,0.18)] bg-[#FFF4E6] px-4 py-3 text-[15px] font-medium text-[#1B1814] placeholder:text-[#656058] transition-[border-color,box-shadow] duration-200 focus:border-[#1B1814] focus-ring-wayfarer",
        className
      )}
      {...props}
    />
  );
}
