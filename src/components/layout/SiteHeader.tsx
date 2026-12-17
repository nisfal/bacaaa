import Link from "next/link";
import { Buildings, ChartBar, Compass, SquaresFour, Ticket } from "@phosphor-icons/react/dist/ssr";
import { getCurrentSession } from "@/lib/session";

export async function SiteHeader() {
  const user = await getCurrentSession();

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#E5E5E3] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[#111111] whitespace-nowrap"
          aria-label="bacaaa beranda"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/bacaaa-horizontal.png"
            alt="bacaaa"
            className="h-8 w-auto object-contain"
          />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#52525B]"
        >
          <Link
            href="/katalog"
            className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#111111]"
          >
            <Compass size={16} weight="bold" />
            <span>Katalog Tes</span>
          </Link>
          <Link
            href="/leaderboard/tryout-cpns-skd-nasional-batch-1"
            className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#111111]"
          >
            <ChartBar size={16} weight="bold" />
            <span>Leaderboard</span>
          </Link>
          <Link
            href="/redeem"
            className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#111111]"
          >
            <Ticket size={16} weight="bold" />
            <span>Redeem B2B</span>
          </Link>
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#111111]"
          >
            <Buildings size={16} weight="bold" />
            <span>Studio B2B</span>
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D4D4D8] bg-white px-3.5 text-sm font-medium text-[#111111] transition-[background-color,transform] duration-150 hover:bg-[#F4F4F5] active:scale-[0.98]"
            >
              <SquaresFour size={16} weight="bold" className="text-[#0F766E]" />
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-9 items-center whitespace-nowrap rounded-lg bg-[#0F766E] px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#0D5F59] active:scale-[0.98]"
            >
              Masuk
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
