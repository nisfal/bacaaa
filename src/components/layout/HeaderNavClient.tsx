"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloseIcon, MenuIcon } from "@/components/ui/WayfarerIcons";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/katalog", label: "Katalog Tes" },
  {
    href: "/leaderboard/tryout-cpns-skd-nasional-batch-1",
    label: "Leaderboard",
  },
  { href: "/redeem", label: "Redeem B2B" },
  { href: "/studio", label: "Studio B2B" },
];

export function HeaderShellClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const pathname = usePathname();
  const isHeroOverlay = pathname === "/";
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header
      className={cn(
        "z-40 transition-colors duration-300",
        isHeroOverlay
          ? "absolute inset-x-0 top-0 bg-gradient-to-b from-[rgba(30,16,8,0.52)] to-transparent"
          : "relative border-b border-[rgba(27,24,20,0.12)] bg-[#F4EBDD]"
      )}
    >
      <div className="wayfarer-gutter mx-auto grid h-[84px] grid-cols-2 items-center gap-4 lg:grid-cols-3">
        <div className="flex items-center">
          <Link
            href="/"
            className={cn(
              "font-display inline-flex items-center gap-2 text-[22px] sm:text-[26px] tracking-[-0.02em] whitespace-nowrap focus-ring-wayfarer rounded-sm",
              isHeroOverlay
                ? "text-[#FFF4E6] drop-shadow-[0_2px_16px_rgba(20,10,4,0.45)]"
                : "text-[#1B1814]"
            )}
            aria-label="bacaaa beranda"
          >
            bacaaa
          </Link>
        </div>

        {/* Desktop center navigation */}
        <nav
          aria-label="Navigasi utama"
          className={cn(
            "hidden lg:flex items-center justify-center gap-8 text-[17px] font-medium",
            isHeroOverlay
              ? "text-[#FFF4E6] drop-shadow-[0_2px_16px_rgba(20,10,4,0.45)]"
              : "text-[#1B1814]"
          )}
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap underline-offset-[6px] transition-colors duration-200 hover:underline focus-ring-wayfarer rounded-sm",
                  isActive
                    ? isHeroOverlay
                      ? "underline decoration-[#E9A779] decoration-2"
                      : "underline decoration-[#A4461F] decoration-2"
                    : ""
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right tools + mobile menu trigger (< 1100px) */}
        <div className="flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="mobile-nav-panel"
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(27,24,20,0.16)] bg-[rgba(255,244,230,0.62)] text-[#1B1814] backdrop-blur-[10px] transition-transform duration-200 active:scale-[0.98] focus-ring-wayfarer lg:hidden cursor-pointer"
          >
            {open ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>

          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className={cn(
                "inline-flex h-10 sm:h-11 items-center whitespace-nowrap rounded-full px-[18px] sm:px-[22px] text-[15px] font-semibold transition-[transform,background-color] duration-200 hover:-translate-y-px active:scale-[0.98] focus-ring-wayfarer",
                isHeroOverlay
                  ? "bg-[#FFF4E6] text-[#1B1814] shadow-[0_12px_30px_rgba(60,30,10,0.18)] hover:bg-[#FFFFFF]"
                  : "bg-[#1B1814] text-[#FFF4E6] hover:bg-[#000000]"
              )}
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className={cn(
                "inline-flex h-10 sm:h-11 items-center whitespace-nowrap rounded-full px-[18px] sm:px-[22px] text-[15px] font-semibold transition-[transform,background-color] duration-200 hover:-translate-y-px active:scale-[0.98] focus-ring-wayfarer",
                isHeroOverlay
                  ? "bg-[#FFF4E6] text-[#1B1814] shadow-[0_12px_30px_rgba(60,30,10,0.18)] hover:bg-[#FFFFFF]"
                  : "bg-[#1B1814] text-[#FFF4E6] hover:bg-[#000000]"
              )}
            >
              Masuk
            </Link>
          )}
        </div>
      </div>

      {/* Mobile cream menu panel */}
      {open && (
        <div
          id="mobile-nav-panel"
          role="dialog"
          aria-label="Menu navigasi"
          className="fixed inset-x-[18px] top-[80px] z-50 rounded-[22px] border border-[rgba(27,24,20,0.12)] bg-[#FFF4E6] p-[10px] shadow-[0_22px_60px_rgba(20,10,4,0.22)] md:inset-x-auto md:right-[var(--gutter)] md:w-[280px] lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-[12px] px-4 py-3 text-[17px] font-medium text-[#1B1814] transition-colors hover:bg-[rgba(27,24,20,0.06)] focus-ring-wayfarer",
                    isActive && "bg-[rgba(27,24,20,0.06)] font-semibold"
                  )}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="h-2 w-2 rounded-full bg-[#A4461F]" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
