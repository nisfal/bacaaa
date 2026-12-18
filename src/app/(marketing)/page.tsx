import Link from "next/link";
import { RevealSection } from "@/components/motion/RevealSection";
import {
  WayfarerHeroParallax,
  WayfarerMarqueeBand,
} from "@/components/motion/WayfarerMotion";
import { SectionHead } from "@/components/ui/SectionHead";
import {
  ArrowRightIcon,
  CheckIcon,
  FourPointStar,
} from "@/components/ui/WayfarerIcons";
import { formatDurationHuman, formatIdr } from "@/lib/utils";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

const CATEGORY_META = {
  cpns: { label: "CPNS / CAT" },
  psychology: { label: "Psikologi" },
  kids: { label: "Tes Anak" },
};

const ARCHITECTURE_PILLARS = [
  {
    code: "01",
    title: "Timer otoritas server",
    body: "Waktu mulai dan batas akhir dikunci di Neon PostgreSQL dan Upstash Redis dengan toleransi jaringan 15 detik.",
  },
  {
    code: "02",
    title: "Auto-save tahan offline",
    body: "Jawaban disimpan instan di IndexedDB lalu disinkronkan otomatis secara batch saat koneksi kembali stabil.",
  },
  {
    code: "03",
    title: "Isolasi kunci jawaban",
    body: "Kunci jawaban, bobot TKP, dan pembahasan dipisah di server serta dilindungi verifikasi entitlement.",
  },
  {
    code: "04",
    title: "Multi-tenant & kredit B2B",
    body: "Setiap bimbel, sekolah, atau HRD mengelola kuota kursi dalam credit ledger dan kode cohort terisolasi.",
  },
];

export default async function HomePage() {
  const assessments = await store.listPublicAssessments();

  return (
    <div>
      {/* 1. Wayfarer Full-Bleed Hero with Camera Parallax & Bottom Glass Fact Band */}
      <WayfarerHeroParallax
        className="relative flex min-h-[82dvh] flex-col justify-between overflow-hidden bg-[#2A231D] text-[#FFF4E6]"
        background={
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://picsum.photos/seed/bacaaa-exam-desk/1600/1000"
              alt="Meja kerja tenang untuk simulasi dan asesmen digital"
              className="h-full w-full object-cover opacity-65"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[rgba(29,24,20,0.48)] via-[rgba(29,24,20,0.28)] to-[rgba(29,24,20,0.88)]"
            />
          </>
        }
      >
        {/* Hero main copy */}
        <div className="max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#FFF4E6]">
            <FourPointStar size={13} className="bg-[#E9A779]" />
            <span>Dynamic Assessment Engine</span>
          </div>

          <h1 className="font-display text-balance text-[clamp(48px,7.5vw,116px)] leading-[0.88] tracking-[-0.025em] text-[#FFF4E6] drop-shadow-[0_14px_40px_rgba(20,10,4,0.42)]">
            Satu mesin ujian untuk semua asesmen.
          </h1>

          <p className="text-pretty max-w-[44ch] text-[18px] sm:text-[20px] font-medium leading-[1.38] text-[#FFF4E6]/90 drop-shadow-[0_2px_20px_rgba(30,14,4,0.5)]">
            Simulasi CPNS CAT, psikotes DISC & Kraepelin, dan observasi edukasi anak dalam satu arsitektur terpadu.
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <Link
              href="/katalog"
              className="inline-flex h-11 items-center gap-2.5 rounded-full bg-[#FFF4E6] px-[22px] text-[15px] font-semibold text-[#1B1814] shadow-[0_12px_30px_rgba(60,30,10,0.18)] transition-[transform,background-color] duration-200 hover:-translate-y-px hover:bg-[#FFFFFF] active:scale-[0.98] focus-ring-wayfarer"
            >
              <span>Jelajahi katalog</span>
              <ArrowRightIcon size={16} />
            </Link>

            <Link
              href="/studio"
              className="group inline-flex items-center gap-2 rounded-full bg-[rgba(29,24,20,0.5)] px-4 py-2 text-[15px] font-semibold text-[#FFF4E6] backdrop-blur-[8px] transition-all duration-200 hover:gap-3 hover:bg-[rgba(29,24,20,0.7)] focus-ring-wayfarer"
            >
              <span>Buka Studio B2B</span>
              <ArrowRightIcon size={16} />
            </Link>
          </div>
        </div>
      </WayfarerHeroParallax>

      {/* Bottom dark-glass 4-column fact band */}
      <div className="relative z-10 -mt-[78px] border-t border-[rgba(255,244,230,0.16)] bg-[rgba(20,12,6,0.52)] backdrop-blur-[12px]">
          <div className="wayfarer-gutter grid grid-cols-2 lg:grid-cols-4">
            <div className="border-b border-r border-[rgba(255,244,230,0.16)] px-4 py-4 lg:border-b-0 lg:px-[var(--cell)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFF4E6]/70">
                Ruang Uji
              </p>
              <p className="font-display mt-1 text-[24px] sm:text-[30px] leading-none text-[#FFF4E6]">
                3 tema aktif
              </p>
            </div>
            <div className="border-b border-[rgba(255,244,230,0.16)] px-4 py-4 lg:border-b-0 lg:border-r lg:px-[var(--cell)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFF4E6]/70">
                Strategi Skor
              </p>
              <p className="font-display mt-1 text-[24px] sm:text-[30px] leading-none text-[#FFF4E6]">
                4 mesin nilai
              </p>
            </div>
            <div className="border-r border-[rgba(255,244,230,0.16)] px-4 py-4 lg:px-[var(--cell)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFF4E6]/70">
                Sinkronisasi
              </p>
              <p className="font-display mt-1 text-[24px] sm:text-[30px] leading-none text-[#FFF4E6]">
                Offline-ready
              </p>
            </div>
            <div className="px-4 py-4 lg:px-[var(--cell)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FFF4E6]/70">
                Dukungan
              </p>
              <p className="font-display mt-1 text-[24px] sm:text-[30px] leading-none text-[#FFF4E6]">
                B2C & B2B
              </p>
            </div>
          </div>
      </div>

      {/* Wayfarer Scroll-Linked Marquee Band */}
      <WayfarerMarqueeBand
        items={[
          "CPNS CAT",
          "Psikotes DISC",
          "Kraepelin",
          "Asesmen Anak",
          "Studio B2B",
        ]}
      />

      {/* 2. Section 01: Tiga Domain Asesmen on 4-Column Hairline Grid */}
      <section className="wayfarer-grid-section border-t border-[rgba(27,24,20,0.12)] bg-[#F4EBDD] py-[var(--section-y)]">
        <div className="wayfarer-grid-overlay" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <SectionHead
          number="01"
          label="Domain"
          headline="Tiga ruang uji dalam satu mesin."
          note="Setiap paket memilih tema, tipe soal, dan strategi penilaian sendiri melalui konfigurasi JSONB."
        />

        <RevealSection className="wayfarer-gutter relative z-10 mt-[clamp(48px,6vw,88px)] grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: CPNS */}
          <div className="flex min-h-[250px] flex-col rounded-[22px] border border-[rgba(27,24,20,0.12)] bg-[#FFF4E6] p-6 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#656058]">
                CPNS / CAT
              </span>
              <span className="font-mono text-[11px] text-[#A4461F]">
                weighted_category
              </span>
            </div>
            <h3 className="font-display mt-auto pt-8 text-[28px] leading-[1.05] text-[#1B1814]">
              Simulasi CPNS & CAT resmi.
            </h3>
            <p className="mt-2.5 max-w-[46ch] text-[15px] leading-[1.45] text-[#656058]">
              Skor benar/salah TWK & TIU serta bobot berjenjang 1–5 untuk TKP, ambang batas sub-tes, dan ranking nasional real-time.
            </p>
          </div>

          {/* Card 2: Psikologi */}
          <div className="flex min-h-[250px] flex-col rounded-[22px] border border-[rgba(27,24,20,0.12)] bg-[#FFF4E6] p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#656058]">
                Psikologi
              </span>
              <span className="font-mono text-[11px] text-[#A4461F]">
                dimension_matrix
              </span>
            </div>
            <h3 className="font-display mt-auto pt-8 text-[26px] leading-[1.05] text-[#1B1814]">
              DISC, MBTI & Kraepelin.
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.45] text-[#656058]">
              Pemetaan forced-choice dan uji kecepatan kolom berulang dengan kurva ketahanan.
            </p>
          </div>

          {/* Card 3: Kids */}
          <div className="flex min-h-[250px] flex-col rounded-[22px] border border-[rgba(27,24,20,0.12)] bg-[#FFF4E6] p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#656058]">
                Tes Anak
              </span>
              <span className="font-mono text-[11px] text-[#A4461F]">
                rubric_developmental
              </span>
            </div>
            <h3 className="font-display mt-auto pt-8 text-[26px] leading-[1.05] text-[#1B1814]">
              Observasi ramah tablet.
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.45] text-[#656058]">
              Pembacaan suara instruksi, target sentuh besar, dan panduan stimulasi orang tua.
            </p>
          </div>
        </RevealSection>
      </section>

      {/* 3. Section 02: Live Catalog on Paper */}
      <section className="wayfarer-grid-section border-t border-[rgba(27,24,20,0.12)] bg-[#F4EBDD] py-[var(--section-y)]">
        <div className="wayfarer-grid-overlay" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <SectionHead
          number="02"
          label="Katalog"
          headline="Paket siap dicoba sekarang."
          note="Uji langsung empat strategi penilaian berbeda dari katalog aktif."
          linkHref="/katalog"
          linkLabel="Lihat semua paket"
        />

        <RevealSection className="wayfarer-gutter relative z-10 mt-[clamp(48px,6vw,88px)] grid grid-cols-1 gap-5 md:grid-cols-2">
          {assessments.map((item) => {
            const cat = CATEGORY_META[item.category];
            return (
              <Link
                key={item.id}
                href={`/tes/${item.slug}`}
                className="hover-lift group flex min-h-[236px] flex-col justify-between rounded-[22px] border border-[rgba(27,24,20,0.12)] bg-[#FFF4E6] p-6 focus-ring-wayfarer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#656058]">
                    <FourPointStar size={8} className="bg-[#A4461F]" />
                    <span>{cat.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#656058]">
                    {item.scoringStrategy}
                  </span>
                </div>

                <div className="mt-auto pt-6 space-y-2">
                  <h3 className="font-display text-[26px] leading-[1.08] text-[#1B1814] group-hover:text-[#A4461F] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-pretty line-clamp-2 text-[15px] leading-[1.45] text-[#656058]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[rgba(27,24,20,0.12)] pt-4 text-[14px]">
                  <span className="tabular-nums text-[#656058]">
                    {item.questionCount} butir ·{" "}
                    {formatDurationHuman(item.durationSeconds)}
                  </span>
                  <span className="inline-flex items-center gap-2 font-semibold text-[#1B1814] tabular-nums">
                    <span>{formatIdr(item.priceIdr)}</span>
                    <ArrowRightIcon
                      size={15}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </RevealSection>
      </section>

      {/* 4. Section 03: Architecture & Reliability */}
      <section className="wayfarer-grid-section border-t border-[rgba(27,24,20,0.12)] bg-[#F4EBDD] py-[var(--section-y)]">
        <div className="wayfarer-grid-overlay" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <SectionHead
          number="03"
          label="Arsitektur"
          headline="Tahan lonjakan tryout nasional."
          note="Dirancang untuk keandalan peserta individu maupun cohort B2B."
          linkHref="/leaderboard/tryout-cpns-skd-nasional-batch-1"
          linkLabel="Lihat leaderboard"
        />

        <div className="wayfarer-gutter relative z-10 mt-[clamp(48px,6vw,88px)] grid grid-cols-1 border-t border-[rgba(27,24,20,0.12)] md:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_PILLARS.map((pillar) => (
            <div
              key={pillar.code}
              className="flex flex-col justify-between border-b border-[rgba(27,24,20,0.12)] px-[var(--cell)] py-8 lg:border-b-0"
            >
              <div className="flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#A4461F]">
                <CheckIcon size={16} />
                <span>{pillar.code}</span>
              </div>
              <div className="mt-8 space-y-2">
                <h3 className="font-display text-[24px] leading-[1.08] text-[#1B1814]">
                  {pillar.title}
                </h3>
                <p className="text-pretty text-[15px] leading-[1.45] text-[#656058]">
                  {pillar.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
