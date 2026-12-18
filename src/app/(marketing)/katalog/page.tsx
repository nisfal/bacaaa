import Link from "next/link";
import { SectionHead } from "@/components/ui/SectionHead";
import { ArrowRightIcon, FourPointStar } from "@/components/ui/WayfarerIcons";
import {
  AssessmentCategorySchema,
  type AssessmentCategory,
} from "@/engine/schemas";
import { formatDurationHuman, formatIdr } from "@/lib/utils";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Tes",
  description:
    "Pilih tryout CPNS CAT, asesmen psikologi DISC & Kraepelin, atau tes kesiapan belajar anak.",
};

const TABS: Array<{ key: string; label: string }> = [
  { key: "all", label: "Semua kategori" },
  { key: "cpns", label: "CPNS / CAT" },
  { key: "psychology", label: "Psikologi" },
  { key: "kids", label: "Tes Anak" },
];

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const sp = await searchParams;
  const parsedCat = sp.category
    ? AssessmentCategorySchema.safeParse(sp.category)
    : null;
  const activeCategory: AssessmentCategory | undefined = parsedCat?.success
    ? parsedCat.data
    : undefined;

  const items = await store.listPublicAssessments({
    category: activeCategory,
    search: sp.search,
  });

  return (
    <section className="wayfarer-grid-section bg-[#F4EBDD] py-[clamp(48px,6vw,96px)]">
      <div className="wayfarer-grid-overlay" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <SectionHead
        number="01"
        label="Katalog"
        headline="Pilih asesmen Anda."
        as="h1"
        note="Seluruh paket dijalankan oleh satu mesin dinamis dengan tema, aturan waktu, dan strategi skor masing-masing."
      />

      {/* Category Filter Pills */}
      <div className="wayfarer-gutter relative z-10 mt-10 flex flex-wrap items-center gap-2.5">
        {TABS.map((tab) => {
          const selected =
            (tab.key === "all" && !activeCategory) || tab.key === activeCategory;
          const href =
            tab.key === "all" ? "/katalog" : `/katalog?category=${tab.key}`;
          return (
            <Link
              key={tab.key}
              href={href}
              aria-current={selected ? "page" : undefined}
              className={`inline-flex h-10 items-center rounded-full px-[18px] text-[14px] font-semibold transition-colors duration-200 focus-ring-wayfarer ${
                selected
                  ? "bg-[#1B1814] text-[#FFF4E6]"
                  : "border border-[rgba(27,24,20,0.18)] bg-transparent text-[#1B1814] hover:bg-[#FFF4E6]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="wayfarer-gutter relative z-10 mt-10">
        {items.length === 0 ? (
          <div className="rounded-[22px] border border-[rgba(27,24,20,0.12)] bg-[#FFF4E6] p-12 text-center space-y-4">
            <p className="font-display text-[24px] text-[#1B1814]">
              Belum ada asesmen pada kategori ini.
            </p>
            <div>
              <Link
                href="/katalog"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1B1814] px-[22px] text-[15px] font-semibold text-[#FFF4E6] focus-ring-wayfarer"
              >
                <span>Tampilkan semua paket</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/tes/${item.slug}`}
                className="hover-lift group flex min-h-[244px] flex-col justify-between rounded-[22px] border border-[rgba(27,24,20,0.12)] bg-[#FFF4E6] p-6 focus-ring-wayfarer"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#656058]">
                      <FourPointStar size={8} className="bg-[#A4461F]" />
                      <span>{item.category}</span>
                      <span className="text-[#656058]/50">·</span>
                      <span>Tema {item.uiTheme}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#656058]">
                      {item.scoringStrategy}
                    </span>
                  </div>

                  <h2 className="font-display pt-3 text-[26px] leading-[1.08] text-[#1B1814] group-hover:text-[#A4461F] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-pretty text-[15px] leading-[1.45] text-[#656058]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(27,24,20,0.12)] pt-4 text-[14px]">
                  <span className="tabular-nums text-[#656058]">
                    {item.questionCount} butir ·{" "}
                    {formatDurationHuman(item.durationSeconds)}
                  </span>

                  <span className="inline-flex items-center gap-2 font-semibold text-[#1B1814] tabular-nums">
                    <span>
                      {formatIdr(item.priceIdr)}
                      {item.reportPriceIdr > 0
                        ? ` · Laporan ${formatIdr(item.reportPriceIdr)}`
                        : ""}
                    </span>
                    <ArrowRightIcon
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
