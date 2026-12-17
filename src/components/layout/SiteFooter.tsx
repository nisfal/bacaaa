import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E5E5E3] bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/bacaaa-horizontal.png"
            alt="bacaaa"
            className="h-7 w-auto object-contain"
          />
          <p className="text-xs text-[#71717A]">
            Satu platform asesmen untuk simulasi CPNS CAT, tes psikologi, dan observasi edukasi anak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#52525B]">
          <Link href="/katalog" className="hover:text-[#111111]">
            Katalog Tes
          </Link>
          <Link href="/dashboard" className="hover:text-[#111111]">
            Dashboard Peserta
          </Link>
          <Link href="/redeem" className="hover:text-[#111111]">
            Redeem Kode B2B
          </Link>
          <Link href="/studio" className="hover:text-[#111111]">
            Studio Admin & B2B
          </Link>
        </div>
      </div>
    </footer>
  );
}
