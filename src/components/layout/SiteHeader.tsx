import Link from "next/link";
import { HeaderNavClient } from "@/components/layout/HeaderNavClient";
import { getCurrentSession } from "@/lib/session";

export async function SiteHeader() {
  const user = await getCurrentSession();

  return (
    <header className="relative z-40 border-b border-[rgba(27,24,20,0.12)] bg-[#F4EBDD]">
      <div className="wayfarer-gutter mx-auto grid h-[76px] grid-cols-2 items-center gap-4 lg:grid-cols-3">
        <div className="flex items-center">
          <Link
            href="/"
            className="font-display inline-flex items-center gap-2 text-[22px] sm:text-[26px] tracking-[-0.02em] text-[#1B1814] whitespace-nowrap focus-ring-wayfarer rounded-sm"
            aria-label="bacaaa beranda"
          >
            bacaaa
          </Link>
        </div>

        <HeaderNavClient isLoggedIn={Boolean(user)} />
      </div>
    </header>
  );
}
