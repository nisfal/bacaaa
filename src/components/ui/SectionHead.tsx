import Link from "next/link";
import { ArrowRightIcon, FourPointStar } from "@/components/ui/WayfarerIcons";
import { cn } from "@/lib/utils";

interface SectionHeadProps {
  number: string;
  label: string;
  headline: string;
  as?: "h1" | "h2";
  note?: string;
  linkHref?: string;
  linkLabel?: string;
  dark?: boolean;
  className?: string;
}

export function SectionHead({
  number,
  label,
  headline,
  as = "h2",
  note,
  linkHref,
  linkLabel,
  dark = false,
  className,
}: SectionHeadProps) {
  const HeadingTag = as;
  return (
    <div
      className={cn(
        "relative z-10 grid grid-cols-2 gap-y-6 lg:grid-cols-4",
        className
      )}
    >
      {/* Column 1: Numbered section label with four-point star */}
      <div className="col-span-2 px-[var(--cell)] lg:col-span-1">
        <div className="inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.14em]">
          <FourPointStar
            size={13}
            className={dark ? "bg-[#E9A779]" : "bg-[#A4461F]"}
          />
          <span className={dark ? "text-[#E9A779]" : "text-[#A4461F]"}>
            {number}
          </span>
          <span className={dark ? "text-[#FFF4E6]" : "text-[#1B1814]"}>
            {label}
          </span>
        </div>
      </div>

      {/* Columns 2-3: Gloock headline */}
      <div className="col-span-2 px-[var(--cell)] lg:col-span-2">
        <HeadingTag
          className={cn(
            "font-display text-balance text-[clamp(36px,4.6vw,74px)] leading-[0.95] tracking-[-0.025em]",
            dark ? "text-[#FFF4E6]" : "text-[#1B1814]"
          )}
        >
          {headline}
        </HeadingTag>
      </div>

      {/* Column 4: Soft ink side note + arrow link */}
      {(note || (linkHref && linkLabel)) && (
        <div className="col-span-2 flex flex-col justify-end gap-4 px-[var(--cell)] lg:col-span-1">
          {note && (
            <p
              className={cn(
                "text-pretty max-w-[34ch] text-[16px] leading-[1.55]",
                dark ? "text-[#C0B6AB]" : "text-[#656058]"
              )}
            >
              {note}
            </p>
          )}
          {linkHref && linkLabel && (
            <div>
              <Link
                href={linkHref}
                className={cn(
                  "group inline-flex items-center gap-2 border-b pb-[3px] text-[15px] font-semibold transition-all duration-200 hover:gap-3 focus-ring-wayfarer",
                  dark
                    ? "border-[#FFF4E6] text-[#FFF4E6]"
                    : "border-[#1B1814] text-[#1B1814]"
                )}
              >
                <span>{linkLabel}</span>
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
