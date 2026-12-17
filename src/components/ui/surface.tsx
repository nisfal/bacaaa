import * as React from "react";
import { cn } from "@/lib/utils";

export function Surface({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#E5E5E3] bg-white",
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
        "h-10 w-full rounded-lg border border-[#D4D4D8] bg-white px-3 text-sm text-[#111111] placeholder:text-[#71717A] transition-[border-color,box-shadow] duration-150 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 disabled:bg-[#F4F4F5]",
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
        "h-10 w-full rounded-lg border border-[#D4D4D8] bg-white px-3 text-sm text-[#111111] transition-[border-color,box-shadow] duration-150 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20",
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
        "w-full rounded-lg border border-[#D4D4D8] bg-white px-3 py-2 text-sm text-[#111111] placeholder:text-[#71717A] transition-[border-color,box-shadow] duration-150 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20",
        className
      )}
      {...props}
    />
  );
}
