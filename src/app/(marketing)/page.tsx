import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Buildings,
  ChartBar,
  CloudCheck,
  Exam,
  ShieldCheck,
  Smiley,
  Timer,
} from "@phosphor-icons/react/dist/ssr";
import { RevealSection } from "@/components/motion/RevealSection";
import { Badge } from "@/components/ui/badge";
import { formatDurationHuman, formatIdr } from "@/lib/utils";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

const CATEGORY_META = {
  cpns: { label: "CPNS / CAT", tone: "blue" as const },
  psychology: { label: "Psikologi", tone: "teal" as const },
  kids: { label: "Tes Anak", tone: "amber" as const },
};

export default async function HomePage() {
  const assessments = await store.listPublicAssessments();

  return (
    <div>
      {/* 1. Asymmetric Split Hero (fits initial viewport, max 4 text elements, real image) */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E]">
              Dynamic Assessment Engine
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-[#111111] leading-[1.08] sm:text-5xl">
              Satu mesin ujian untuk CPNS, psikotes, dan asesmen anak.
            </h1>
            <p className="max-w-[54ch] text-base leading-relaxed text-[#52525B]">
              Konfigurasi aturan skor, tema antarmuka, timer server, dan tenant B2B dari satu arsitektur terpadu tanpa menulis ulang kode inti.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/katalog"
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#0D5F59] active:scale-[0.98]"
              >
                <span>Jelajahi Katalog</span>
                <ArrowRight size={16} weight="bold" />
              </Link>
              <Link
                href="/studio"
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D4D4D8] bg-white px-5 text-sm font-semibold text-[#111111] transition-[background-color,transform] duration-150 hover:bg-[#F4F4F5] active:scale-[0.98]"
              >
                <span>Buka Studio B2B</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-[#E5E5E3] bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://picsum.photos/seed/bacaaa-exam-desk/1200/800"
                alt="Peserta sedang mengerjakan asesmen digital di meja kerja yang tenang"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Asymmetric 3-Cell Domain Bento Grid (exact 3 cells, varied surfaces & imagery) */}
      <section className="border-t border-[#E5E5E3] bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              Tiga domain kontras dalam satu core engine
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#52525B]">
              Setiap jenis tes memilih tema, jenis interaksi soal, dan strategi penilaian sendiri melalui konfigurasi JSONB.
            </p>
          </div>

          <RevealSection className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Cell 1: CPNS CAT (Wide 7 cols, subtle cool slate tint) */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#E5E5E3] bg-[#F6F7F9] p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F4C81] text-white">
                  <Exam size={22} weight="bold" />
                </div>
                <h3 className="text-xl font-bold text-[#111111]">
                  Simulasi CPNS & CAT Resmi
                </h3>
                <p className="max-w-[54ch] text-sm leading-relaxed text-[#52525B]">
                  Mendukung skor benar/salah (TWK, TIU) dan bobot berjenjang 1 hingga 5 (TKP), ambang batas per sub-tes, navigasi nomor cepat, serta ranking nasional real-time.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#334155]">
                <span className="rounded-md border border-[#D4D8E1] bg-white px-2.5 py-1">
                  weighted_category
                </span>
                <span className="rounded-md border border-[#D4D8E1] bg-white px-2.5 py-1">
                  theme: formal
                </span>
                <span className="rounded-md border border-[#D4D8E1] bg-white px-2.5 py-1">
                  strict_timer: true
                </span>
              </div>
            </div>

            {/* Cell 2: Psychology DISC & Kraepelin (5 cols, warm stone neutral) */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-[#E5E5E3] bg-[#F7F6F3] p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#18181B] text-white">
                  <Brain size={22} weight="bold" />
                </div>
                <h3 className="text-xl font-bold text-[#111111]">
                  Psikotes DISC, MBTI & Kraepelin
                </h3>
                <p className="text-sm leading-relaxed text-[#52525B]">
                  Pemetaan dimensi kepribadian forced-choice (MOST/LEAST) dan uji kecepatan kolom berulang dengan grafik radar, kurva ketahanan, serta laporan PDF naratif.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#3F3F46]">
                <span className="rounded-md border border-[#E5E4DF] bg-white px-2.5 py-1">
                  dimension_matrix
                </span>
                <span className="rounded-md border border-[#E5E4DF] bg-white px-2.5 py-1">
                  speed_accuracy
                </span>
              </div>
            </div>

            {/* Cell 3: Kids Assessment (Full 12 cols split with real editorial photo) */}
            <div className="lg:col-span-12 grid grid-cols-1 overflow-hidden rounded-xl border border-[#E5E5E3] bg-[#FFFDF7] md:grid-cols-12">
              <div className="md:col-span-7 flex flex-col justify-between p-6 sm:p-8 space-y-5">
                <div className="space-y-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F766E] text-white">
                    <Smiley size={22} weight="bold" />
                  </div>
                  <h3 className="text-xl font-bold text-[#111111]">
                    Asesmen Anak & Edukasi Ramah Tablet
                  </h3>
                  <p className="max-w-[54ch] text-sm leading-relaxed text-[#52525B]">
                    Dilengkapi pembacaan suara instruksi, kartu besar mudah sentuh, permainan pasangkan objek, umpan balik positif instan, dan panduan stimulasi bagi orang tua.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#0F5E57]">
                  <span className="rounded-md border border-[#C6DEC3] bg-[#E6F4F1] px-2.5 py-1">
                    rubric_developmental
                  </span>
                  <span className="rounded-md border border-[#C6DEC3] bg-[#E6F4F1] px-2.5 py-1">
                    theme: playful
                  </span>
                  <span className="rounded-md border border-[#C6DEC3] bg-[#E6F4F1] px-2.5 py-1">
                    strict_timer: false
                  </span>
                </div>
              </div>
              <div className="md:col-span-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://picsum.photos/seed/bacaaa-kids-learning/900/650"
                  alt="Anak belajar berhitung dan mengenal huruf bersama orang tua"
                  className="h-full min-h-56 w-full object-cover"
                />
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 3. Live Interactive Catalog Section */}
      <section className="border-t border-[#E5E5E3] bg-[#FAFAFA] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
                Paket asesmen siap dicoba sekarang
              </h2>
              <p className="text-sm text-[#52525B]">
                Uji langsung empat strategi scoring berbeda dari katalog aktif berikut.
              </p>
            </div>
            <Link
              href="/katalog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F766E] hover:underline"
            >
              <span>Lihat semua paket</span>
              <ArrowRight size={15} weight="bold" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {assessments.map((item) => {
              const cat = CATEGORY_META[item.category];
              return (
                <Link
                  key={item.id}
                  href={`/tes/${item.slug}`}
                  className="hover-lift flex flex-col justify-between rounded-xl border border-[#E5E5E3] bg-white p-6 space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone={cat.tone}>{cat.label}</Badge>
                      <span className="font-mono text-xs text-[#71717A]">
                        {item.scoringStrategy}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#111111]">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#52525B] line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#EFEFEF] pt-4 text-xs text-[#52525B]">
                    <span>
                      {item.questionCount} butir | {formatDurationHuman(item.durationSeconds)}
                    </span>
                    <span className="font-semibold text-[#0F766E]">
                      {formatIdr(item.priceIdr)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Engineering Reliability & Multi-Tenant Guarantees (2nd & final eyebrow) */}
      <section className="border-t border-[#E5E5E3] bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E]">
              Fondasi Arsitektur Produksi
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
              Dirancang tahan lonjakan tryout dan siap skala B2B
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2.5">
              <Timer size={24} weight="bold" className="text-[#0F766E]" />
              <h3 className="text-base font-semibold text-[#111111]">
                Timer Otoritas Server
              </h3>
              <p className="text-sm leading-relaxed text-[#52525B]">
                Waktu mulai dan batas akhir dikunci di Neon PostgreSQL dan Upstash Redis dengan toleransi jaringan 15 detik.
              </p>
            </div>

            <div className="space-y-2.5">
              <CloudCheck size={24} weight="bold" className="text-[#0F766E]" />
              <h3 className="text-base font-semibold text-[#111111]">
                Auto-Save Tahan Offline
              </h3>
              <p className="text-sm leading-relaxed text-[#52525B]">
                Jawaban disimpan instan di IndexedDB lalu disinkronkan secara batch otomatis saat jaringan kembali stabil.
              </p>
            </div>

            <div className="space-y-2.5">
              <ShieldCheck size={24} weight="bold" className="text-[#0F766E]" />
              <h3 className="text-base font-semibold text-[#111111]">
                Isolasi Kunci Jawaban
              </h3>
              <p className="text-sm leading-relaxed text-[#52525B]">
                Kunci jawaban, bobot TKP, dan pembahasan dipisah di server serta dilindungi verifikasi entitlement.
              </p>
            </div>

            <div className="space-y-2.5">
              <Buildings size={24} weight="bold" className="text-[#0F766E]" />
              <h3 className="text-base font-semibold text-[#111111]">
                Multi-Tenant & Kredit B2B
              </h3>
              <p className="text-sm leading-relaxed text-[#52525B]">
                Setiap bimbel, sekolah, atau HRD mengelola kuota kursi dalam credit ledger dan kode cohort terisolasi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Clean Closing CTA (no duplicate CTA labels) */}
      <section className="border-t border-[#E5E5E3] bg-[#FAFAFA] py-16">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold tracking-tight text-[#111111]">
              Siap menjalankan asesmen pertama Anda?
            </h2>
            <p className="text-sm text-[#52525B]">
              Coba simulasi sebagai peserta atau kelola paket tes organisasi Anda di Studio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/katalog"
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F766E] px-5 text-sm font-semibold text-white hover:bg-[#0D5F59]"
            >
              <span>Jelajahi Katalog</span>
              <ArrowRight size={16} weight="bold" />
            </Link>
            <Link
              href="/leaderboard/tryout-cpns-skd-nasional-batch-1"
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[#D4D4D8] bg-white px-5 text-sm font-semibold text-[#111111] hover:bg-[#F4F4F5]"
            >
              <ChartBar size={16} weight="bold" />
              <span>Lihat Leaderboard</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
