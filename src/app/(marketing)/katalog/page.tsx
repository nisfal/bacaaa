import Link from "next/link";
import { ArrowRight, Clock, ListNumbers } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { AssessmentCategorySchema, type AssessmentCategory } from "@/engine/schemas";
import { formatDurationHuman, formatIdr } from "@/lib/utils";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Tes",
  description:
    "Pilih tryout CPNS CAT, asesmen psikologi DISC & Kraepelin, atau tes kesiapan belajar anak.",
};

const TABS: Array<{ key: string; label: string }> = [
  { key: "all", label: "Semua Kategori" },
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[#111111]">
          Katalog Asesmen
        </h1>
        <p className="max-w-2xl text-sm text-[#52525B]">
          Seluruh paket di bawah ini dijalankan oleh Dynamic Assessment Engine yang sama dengan konfigurasi tema, aturan waktu, dan strategi penilaian masing-masing.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((tab) => {
          const selected =
            (tab.key === "all" && !activeCategory) || tab.key === activeCategory;
          const href =
            tab.key === "all" ? "/katalog" : `/katalog?category=${tab.key}`;
          return (
            <Link
              key={tab.key}
              href={href}
              className={`inline-flex h-9 items-center rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                selected
                  ? "border-[#0F766E] bg-[#0F766E] text-white"
                  : "border-[#D4D4D8] bg-white text-[#3F3F46] hover:bg-[#F4F4F5]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-[#E5E5E3] bg-white p-12 text-center">
          <p className="text-sm text-[#52525B]">
            Belum ada asesmen pada filter kategori ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/tes/${item.slug}`}
              className="hover-lift flex flex-col justify-between rounded-xl border border-[#E5E5E3] bg-white p-6 space-y-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        item.category === "cpns"
                          ? "blue"
                          : item.category === "kids"
                            ? "amber"
                            : "teal"
                      }
                    >
                      {item.category.toUpperCase()}
                    </Badge>
                    <Badge tone="neutral">Tema: {item.uiTheme}</Badge>
                  </div>
                  <span className="font-mono text-xs text-[#71717A]">
                    {item.scoringStrategy}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#111111]">{item.title}</h2>
                <p className="text-sm leading-relaxed text-[#52525B]">
                  {item.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEF] pt-4 text-xs text-[#52525B]">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1">
                    <ListNumbers size={14} weight="bold" />
                    {item.questionCount} butir
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={14} weight="bold" />
                    {formatDurationHuman(item.durationSeconds)}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 font-semibold text-[#0F766E]">
                  <span>
                    {formatIdr(item.priceIdr)}
                    {item.reportPriceIdr > 0
                      ? ` | Laporan ${formatIdr(item.reportPriceIdr)}`
                      : ""}
                  </span>
                  <ArrowRight size={14} weight="bold" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
