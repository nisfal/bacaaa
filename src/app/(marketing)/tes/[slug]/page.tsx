import Link from "next/link";
import { notFound } from "next/navigation";
import { Surface } from "@/components/ui/surface";
import {
  ArrowRightIcon,
  CheckIcon,
  FourPointStar,
} from "@/components/ui/WayfarerIcons";
import { StartExamButtonClient } from "@/features/exam-runner/StartExamButtonClient";
import { formatDurationHuman, formatIdr } from "@/lib/utils";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

export default async function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await store.getAssessmentBySlug(slug);
  if (!bundle) {
    notFound();
  }

  const { assessment, sections, questions, organization } = bundle;
  const questionCountBySection = new Map<string, number>();
  for (const q of questions) {
    questionCountBySection.set(
      q.sectionId,
      (questionCountBySection.get(q.sectionId) ?? 0) + 1
    );
  }

  return (
    <div className="wayfarer-gutter bg-[#F4EBDD] py-[clamp(40px,5vw,80px)] space-y-12">
      <div>
        <Link
          href="/katalog"
          className="inline-flex items-center gap-2 border-b border-[#1B1814] pb-[3px] text-[14px] font-semibold text-[#1B1814] transition-opacity hover:opacity-75 focus-ring-wayfarer"
        >
          <ArrowRightIcon size={15} className="rotate-180" />
          <span>Kembali ke katalog</span>
        </Link>
      </div>

      {/* Editorial Header & 4-Column Fact Row */}
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-[12px] font-bold uppercase tracking-[0.14em] text-[#656058]">
            <FourPointStar size={11} className="bg-[#A4461F]" />
            <span className="text-[#A4461F]">{organization.name}</span>
            <span>·</span>
            <span>Tema {assessment.uiTheme}</span>
            <span>·</span>
            <span className="font-mono lowercase">{assessment.scoringStrategy}</span>
          </div>

          <h1 className="font-display text-balance max-w-4xl text-[clamp(38px,5vw,76px)] leading-[0.94] tracking-[-0.025em] text-[#1B1814]">
            {assessment.title}
          </h1>

          <p className="text-pretty max-w-[54ch] text-[17px] leading-[1.55] text-[#656058]">
            {assessment.description}
          </p>
        </div>

        {/* Wayfarer Fact Row */}
        <div className="grid grid-cols-2 gap-6 border-y border-[rgba(27,24,20,0.12)] py-6 sm:grid-cols-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]">
              Jumlah Soal
            </p>
            <p className="font-display mt-1.5 text-[28px] leading-none text-[#1B1814] tabular-nums">
              {questions.length} butir
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]">
              Durasi Maksimal
            </p>
            <p className="font-display mt-1.5 text-[28px] leading-none text-[#1B1814] tabular-nums">
              {formatDurationHuman(assessment.durationSeconds)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]">
              Biaya Tes
            </p>
            <p className="font-display mt-1.5 text-[28px] leading-none text-[#A4461F] tabular-nums">
              {formatIdr(assessment.priceIdr)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]">
              Laporan Lengkap
            </p>
            <p className="font-display mt-1.5 text-[28px] leading-none text-[#1B1814] tabular-nums">
              {formatIdr(assessment.reportPriceIdr)}
            </p>
          </div>
        </div>
      </div>

      {/* 12-Col Split: Sub-tests + Rules (Left) & Booking/Start Panel (Right) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-7">
          {/* Sub-test structure */}
          <div className="space-y-4">
            <h2 className="font-display text-[28px] leading-[1.05] text-[#1B1814]">
              Struktur sub-tes & materi.
            </h2>
            <div className="divide-y divide-[rgba(27,24,20,0.12)] border-y border-[rgba(27,24,20,0.12)]">
              {sections.map((sec) => (
                <div key={sec.id} className="py-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[16px] font-semibold text-[#1B1814]">
                      {sec.code} · {sec.title}
                    </span>
                    <span className="font-mono text-[13px] text-[#656058] tabular-nums">
                      {questionCountBySection.get(sec.id) ?? 0} soal
                    </span>
                  </div>
                  {sec.instructions && (
                    <p className="text-[14px] leading-[1.5] text-[#656058]">
                      {sec.instructions}
                    </p>
                  )}
                  {sec.passingThreshold !== null && (
                    <p className="text-[13px] font-semibold text-[#A4461F] tabular-nums">
                      Ambang batas lulus: {sec.passingThreshold} poin
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Engine behavior rules */}
          <div className="space-y-4">
            <h2 className="font-display text-[28px] leading-[1.05] text-[#1B1814]">
              Aturan perilaku mesin.
            </h2>
            <ul className="divide-y divide-[rgba(27,24,20,0.12)] border-y border-[rgba(27,24,20,0.12)] text-[15px] text-[#1B1814]">
              <li className="flex items-center gap-3 py-3.5">
                <CheckIcon size={16} className="text-[#A4461F]" />
                <span>
                  Timer ketat server:{" "}
                  <strong>
                    {assessment.behaviorConfig.strictTimer ? "Aktif" : "Santai"}
                  </strong>
                </span>
              </li>
              <li className="flex items-center gap-3 py-3.5">
                <CheckIcon size={16} className="text-[#A4461F]" />
                <span>
                  Navigasi balik soal:{" "}
                  <strong>
                    {assessment.behaviorConfig.allowBackNavigation
                      ? "Diizinkan"
                      : "Berurutan"}
                  </strong>
                </span>
              </li>
              <li className="flex items-center gap-3 py-3.5">
                <CheckIcon size={16} className="text-[#A4461F]" />
                <span>
                  Umpan balik instan:{" "}
                  <strong>
                    {assessment.behaviorConfig.showInstantFeedback
                      ? "Aktif"
                      : "Di akhir"}
                  </strong>
                </span>
              </li>
              <li className="flex items-center gap-3 py-3.5">
                <CheckIcon size={16} className="text-[#A4461F]" />
                <span>
                  Auto-save lokal IndexedDB + sinkronisasi otomatis aktif.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Sticky Cream Panel */}
        <div className="lg:col-span-5">
          <Surface className="sticky top-6 p-7 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[rgba(27,24,20,0.12)] pb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A4461F]">
                  Siap Dikerjakan
                </p>
                <h2 className="font-display mt-1 text-[24px] leading-tight text-[#1B1814]">
                  Mulai sesi ujian
                </h2>
              </div>
              <p className="font-display text-[32px] leading-none text-[#1B1814] tabular-nums">
                {formatIdr(assessment.priceIdr)}
              </p>
            </div>

            <div className="space-y-2.5 text-[14px] text-[#656058]">
              <div className="flex items-center justify-between border-b border-[rgba(27,24,20,0.12)] pb-2.5">
                <span>Durasi sesi</span>
                <span className="font-semibold text-[#1B1814] tabular-nums">
                  {formatDurationHuman(assessment.durationSeconds)}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[rgba(27,24,20,0.12)] pb-2.5">
                <span>Jumlah butir</span>
                <span className="font-semibold text-[#1B1814] tabular-nums">
                  {questions.length} soal
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Laporan lengkap & PDF</span>
                <span className="font-semibold text-[#1B1814] tabular-nums">
                  {formatIdr(assessment.reportPriceIdr)}
                </span>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <StartExamButtonClient assessmentId={assessment.id} />
              {assessment.category === "cpns" && (
                <div>
                  <Link
                    href={`/leaderboard/${assessment.slug}`}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[rgba(27,24,20,0.2)] bg-transparent px-5 text-[15px] font-semibold text-[#1B1814] transition-colors hover:bg-[#F4EBDD] focus-ring-wayfarer"
                  >
                    <span>Lihat leaderboard nasional</span>
                    <ArrowRightIcon size={15} />
                  </Link>
                </div>
              )}
            </div>

            <p className="text-[13px] leading-[1.45] text-[#656058]">
              Jawaban Anda tersimpan otomatis di perangkat dan disinkronkan ke server selama sesi berlangsung.
            </p>
          </Surface>
        </div>
      </div>
    </div>
  );
}
