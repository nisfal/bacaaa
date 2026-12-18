import Link from "next/link";
import { ArrowUpIcon, FourPointStar } from "@/components/ui/WayfarerIcons";

export function SiteFooter() {
  return (
    <footer className="bg-[#1D1814] text-[#FFF4E6]">
      {/* Dusk editorial wordmark band */}
      <div className="border-b border-[rgba(255,244,230,0.16)] bg-gradient-to-b from-[#2B2A4A] to-[#1D1814] pt-14 pb-10 wayfarer-gutter">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <p className="font-display text-[clamp(56px,11vw,160px)] leading-[0.86] tracking-[-0.02em] text-[#FFF4E6]">
            bacaaa
          </p>
          <div className="inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#E9A779]">
            <FourPointStar size={11} className="bg-[#E9A779]" />
            <span>Dynamic Assessment Engine</span>
          </div>
        </div>
      </div>

      {/* Links grid */}
      <div className="wayfarer-gutter pt-14 pb-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:grid-cols-[1.4fr_0.7fr_0.7fr_0.7fr]">
          <div className="space-y-3 md:col-span-3 lg:col-span-1">
            <p className="font-display text-[24px] leading-none text-[#FFF4E6]">
              bacaaa
            </p>
            <p className="max-w-[34ch] text-[15px] leading-[1.5] text-[#C0B6AB]">
              Satu mesin asesmen dinamis untuk simulasi CPNS CAT, tes psikologi DISC & Kraepelin, serta observasi perkembangan anak.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#E9A779]">
              Asesmen
            </h3>
            <ul className="space-y-2.5 text-[15px] text-[#C0B6AB]">
              <li>
                <Link
                  href="/katalog"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Katalog Tes
                </Link>
              </li>
              <li>
                <Link
                  href="/katalog?kategori=cpns"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Simulasi CPNS CAT
                </Link>
              </li>
              <li>
                <Link
                  href="/katalog?kategori=psychology"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Psikotes DISC & Kraepelin
                </Link>
              </li>
              <li>
                <Link
                  href="/katalog?kategori=kids"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Observasi Edukasi Anak
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#E9A779]">
              Peserta
            </h3>
            <ul className="space-y-2.5 text-[15px] text-[#C0B6AB]">
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Dashboard Peserta
                </Link>
              </li>
              <li>
                <Link
                  href="/leaderboard/tryout-cpns-skd-nasional-batch-1"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Leaderboard Nasional
                </Link>
              </li>
              <li>
                <Link
                  href="/redeem"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Redeem Kode B2B
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#E9A779]">
              Institusi
            </h3>
            <ul className="space-y-2.5 text-[15px] text-[#C0B6AB]">
              <li>
                <Link
                  href="/studio"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Studio B2B & Admin
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-[#FFF4E6] focus-ring-wayfarer rounded-sm"
                >
                  Masuk Akun
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal & Back to top row */}
        <div className="mt-14 flex flex-col gap-4 border-t border-[rgba(255,244,230,0.16)] pt-6 text-[14px] text-[#C0B6AB] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} bacaaa. Dynamic Assessment Engine.</p>
          <a
            href="#main-content"
            className="inline-flex items-center gap-2 font-semibold text-[#FFF4E6] transition-opacity hover:opacity-80 focus-ring-wayfarer rounded-sm"
          >
            <span>Kembali ke atas</span>
            <ArrowUpIcon size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
