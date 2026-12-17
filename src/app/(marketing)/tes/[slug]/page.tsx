import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  ShieldCheck,
  Trophy,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Surface } from "@/components/ui/surface";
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
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
      <Link
        href="/katalog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52525B] hover:text-[#111111]"
      >
        <ArrowLeft size={14} weight="bold" />
        <span>Kembali ke Katalog</span>
      </Link>

      <Surface className="p-6 sm:p-8 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="teal">{organization.name}</Badge>
            <Badge tone="neutral">Tema: {assessment.uiTheme}</Badge>
            <Badge tone="neutral">Strategi: {assessment.scoringStrategy}</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            {assessment.title}
          </h1>
          <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-[#52525B]">
            {assessment.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-y border-[#E5E5E3] py-4">
          <div>
            <p className="text-xs text-[#71717A]">Jumlah Soal</p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#111111]">
              {questions.length} butir
            </p>
          </div>
          <div>
            <p className="text-xs text-[#71717A]">Durasi Maksimal</p>
            <p className="mt-0.5 flex items-center gap-1 font-mono text-base font-bold text-[#111111]">
              <Clock size={15} weight="bold" className="text-[#0F766E]" />
              {formatDurationHuman(assessment.durationSeconds)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#71717A]">Biaya Tes</p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#0F766E]">
              {formatIdr(assessment.priceIdr)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#71717A]">Laporan Lengkap & PDF</p>
            <p className="mt-0.5 font-mono text-base font-bold text-[#111111]">
              {formatIdr(assessment.reportPriceIdr)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StartExamButtonClient assessmentId={assessment.id} />
          {assessment.category === "cpns" && (
            <Link
              href={`/leaderboard/${assessment.slug}`}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#D4D4D8] bg-white px-5 text-sm font-medium text-[#111111] hover:bg-[#F4F4F5]"
            >
              <Trophy size={16} weight="bold" className="text-[#0F766E]" />
              <span>Lihat Leaderboard</span>
            </Link>
          )}
        </div>
      </Surface>

      {/* Sections & Behavior Rules */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <Surface className="md:col-span-7 p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#111111]">
            Struktur Sub-Tes & Materi
          </h2>
          <div className="space-y-3">
            {sections.map((sec) => (
              <div
                key={sec.id}
                className="rounded-lg border border-[#E5E5E3] bg-[#FAFAFA] p-4 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#111111]">
                    {sec.code} | {sec.title}
                  </span>
                  <span className="font-mono text-xs text-[#52525B]">
                    {questionCountBySection.get(sec.id) ?? 0} soal
                  </span>
                </div>
                {sec.instructions && (
                  <p className="text-xs text-[#52525B]">{sec.instructions}</p>
                )}
                {sec.passingThreshold !== null && (
                  <p className="text-xs font-medium text-[#0F766E]">
                    Ambang batas lulus: {sec.passingThreshold} poin
                  </p>
                )}
              </div>
            ))}
          </div>
        </Surface>

        <Surface className="md:col-span-5 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} weight="bold" className="text-[#0F766E]" />
            <h2 className="text-base font-semibold text-[#111111]">
              Aturan Perilaku Engine
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-[#3F3F46]">
            <li className="flex items-center gap-2">
              <CheckCircle size={16} weight="fill" className="text-[#0F766E] shrink-0" />
              <span>
                Timer ketat server:{" "}
                <strong>{assessment.behaviorConfig.strictTimer ? "Aktif" : "Santai"}</strong>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={16} weight="fill" className="text-[#0F766E] shrink-0" />
              <span>
                Navigasi balik soal:{" "}
                <strong>
                  {assessment.behaviorConfig.allowBackNavigation
                    ? "Diizinkan"
                    : "Berurutan"}
                </strong>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={16} weight="fill" className="text-[#0F766E] shrink-0" />
              <span>
                Umpan balik instan:{" "}
                <strong>
                  {assessment.behaviorConfig.showInstantFeedback ? "Aktif" : "Di akhir"}
                </strong>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={16} weight="fill" className="text-[#0F766E] shrink-0" />
              <span>
                Auto-save lokal IndexedDB + sinkronisasi otomatis aktif.
              </span>
            </li>
          </ul>
        </Surface>
      </div>
    </div>
  );
}
