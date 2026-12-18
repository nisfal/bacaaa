"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  DownloadSimple,
  LockSimple,
  LockSimpleOpen,
  Trophy,
  XCircle,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Surface } from "@/components/ui/surface";
import type { AnswerKey, AnswerResponse, ResultBreakdown } from "@/engine/schemas";
import { formatIdr } from "@/lib/utils";
import { ResultChartsClient } from "./charts/ResultChartsClient";

export interface ResultViewData {
  attemptId: string;
  submittedAt: string | null;
  assessment: {
    slug: string;
    title: string;
    category: string;
    scoringStrategy: string;
  };
  organizationName: string;
  totalScore: number | null;
  passed: boolean | null;
  rank: {
    nationalRank: number;
    totalParticipants: number;
    percentile: number;
  } | null;
  breakdown: ResultBreakdown;
  narrativeProfile: {
    headline: string;
    teaser: string;
    fullSummary: string | null;
    strengths: string[];
    recommendations: string[];
    recommendedRoles?: string[];
  };
  entitlement: {
    hasFullReport: boolean;
    unlockPriceIdr: number;
  };
  explanations: Array<{
    questionId: string;
    orderIndex: number;
    prompt: string;
    options: Array<{ id: string; text: string }>;
    userResponse: AnswerResponse | null;
    answerKey: AnswerKey;
    explanationMd: string | null;
  }> | null;
}

export function ResultViewClient({ data }: { data: ResultViewData }) {
  const router = useRouter();
  const [unlocking, setUnlocking] = useState(false);

  const handlePreviewUnlock = async () => {
    setUnlocking(true);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "b2c_report_unlock",
          resourceId: data.attemptId,
          devPreviewUnlock: true,
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message?: string };
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message ?? "Gagal membuka laporan.");
      }
      toast.success("Akses laporan lengkap dan PDF berhasil dibuka (mode preview MVP).");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal membuka laporan.");
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <Surface className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="teal">{data.organizationName}</Badge>
              {data.passed === true && <Badge tone="green">Lulus Ambang Batas</Badge>}
              {data.passed === false && <Badge tone="rose">Belum Memenuhi Batas</Badge>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B1814]">
              {data.assessment.title}
            </h1>
            <p className="text-base font-medium text-[#A4461F]">
              {data.narrativeProfile.headline}
            </p>
            <p className="text-sm leading-relaxed text-[#656058]">
              {data.narrativeProfile.fullSummary ?? data.narrativeProfile.teaser}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            {data.totalScore !== null && (
              <div className="rounded-xl border border-[rgba(27,24,20,0.12)] bg-[#F4EBDD] px-5 py-3 text-left md:text-right">
                <p className="text-xs font-medium text-[#656058]">Total Skor</p>
                <p className="font-mono text-3xl font-bold text-[#1B1814]">
                  {data.totalScore}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {data.entitlement.hasFullReport ? (
                <a
                  href={`/api/results/${data.attemptId}/pdf`}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#A4461F] px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#8A3918] active:scale-[0.98]"
                >
                  <DownloadSimple size={17} weight="bold" />
                  <span>Unduh Laporan PDF</span>
                </a>
              ) : (
                <Button
                  variant="primary"
                  disabled={unlocking}
                  onClick={handlePreviewUnlock}
                >
                  <LockSimpleOpen size={17} weight="bold" />
                  <span>
                    {unlocking
                      ? "Membuka..."
                      : `Buka Laporan & PDF (${formatIdr(data.entitlement.unlockPriceIdr)})`}
                  </span>
                </Button>
              )}

              {data.assessment.category === "cpns" && (
                <Link
                  href={`/leaderboard/${data.assessment.slug}`}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D4D4D8] bg-white px-4 text-sm font-medium text-[#1B1814] hover:bg-[#F4F4F5]"
                >
                  <Trophy size={16} weight="bold" className="text-[#A4461F]" />
                  <span>
                    {data.rank
                      ? `Peringkat #${data.rank.nationalRank}`
                      : "Leaderboard"}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </Surface>

      {/* Adaptive Chart Breakdown */}
      <Surface className="p-6 sm:p-8 space-y-5">
        <h2 className="text-lg font-semibold text-[#1B1814]">
          Analisis Rinci Performa
        </h2>
        <ResultChartsClient breakdown={data.breakdown} />
      </Surface>

      {/* Strengths & Recommendations */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Surface className="p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1B1814]">Kekuatan Utama</h2>
          <ul className="space-y-2.5 text-sm leading-relaxed text-[#3F3F46]">
            {data.narrativeProfile.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle
                  size={18}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-[#A4461F]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Surface>

        <Surface className="p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1B1814]">
            Rekomendasi Tindak Lanjut
          </h2>
          <ul className="space-y-2.5 text-sm leading-relaxed text-[#3F3F46]">
            {data.narrativeProfile.recommendations.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A4461F]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Surface>
      </div>

      {/* Entitlement-Gated Pembahasan / Narrative Deep Dive */}
      <Surface className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(27,24,20,0.12)] pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#1B1814]">
              Pembahasan Soal & Laporan Lengkap
            </h2>
            <p className="text-xs text-[#656058] mt-0.5">
              Akses pembahasan dan unduhan PDF dilindungi melalui tabel entitlements.
            </p>
          </div>
          {!data.entitlement.hasFullReport && (
            <Badge tone="amber">Terkunci Paywall</Badge>
          )}
        </div>

        {!data.entitlement.hasFullReport ? (
          <div className="flex flex-col items-center justify-center py-10 text-center space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F4F2] text-[#656058]">
              <LockSimple size={24} weight="bold" />
            </div>
            <p className="max-w-md text-sm text-[#656058]">
              Buka akses untuk melihat kunci jawaban, pembahasan rinci per nomor,
              narasi mendalam, serta mengunduh laporan PDF siap cetak.
            </p>
            <p className="text-xs text-[#656058]">
              Integrasi Xendit dijadwalkan pada tahap berikutnya. Gunakan tombol preview MVP di bawah untuk menguji alur entitlement.
            </p>
            <Button
              variant="primary"
              disabled={unlocking}
              onClick={handlePreviewUnlock}
            >
              {unlocking ? "Membuka Akses..." : "Simulasikan Buka Akses (MVP Preview)"}
            </Button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {(data.explanations ?? []).map((item) => {
              const selectedOption =
                item.userResponse &&
                (item.userResponse.type === "single_choice" ||
                  item.userResponse.type === "weighted_choice" ||
                  item.userResponse.type === "audio_visual_choice")
                  ? item.userResponse.optionId
                  : null;

              const isExactRight =
                item.answerKey.type === "exact_option"
                  ? selectedOption === item.answerKey.correctOptionId
                  : null;

              return (
                <div
                  key={item.questionId}
                  className="rounded-lg border border-[rgba(27,24,20,0.12)] bg-[#F4EBDD] p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[#1B1814]">
                      {item.orderIndex}. {item.prompt}
                    </p>
                    {isExactRight === true && (
                      <CheckCircle
                        size={18}
                        weight="fill"
                        className="shrink-0 text-[#2F6334]"
                      />
                    )}
                    {isExactRight === false && (
                      <XCircle
                        size={18}
                        weight="fill"
                        className="shrink-0 text-[#9F2F2D]"
                      />
                    )}
                  </div>

                  {item.answerKey.type === "exact_option" && (
                    <p className="text-xs text-[#656058]">
                      Jawaban Anda:{" "}
                      <strong className="font-mono uppercase">
                        {selectedOption ?? "Kosong"}
                      </strong>{" "}
                      | Kunci:{" "}
                      <strong className="font-mono uppercase text-[#A4461F]">
                        {item.answerKey.correctOptionId}
                      </strong>
                    </p>
                  )}

                  {item.answerKey.type === "weighted_options" && selectedOption && (
                    <p className="text-xs text-[#656058]">
                      Pilihan Anda:{" "}
                      <strong className="font-mono uppercase">{selectedOption}</strong>{" "}
                      (Bobot: {item.answerKey.weights[selectedOption] ?? 0} dari 5)
                    </p>
                  )}

                  {item.explanationMd && (
                    <p className="text-xs leading-relaxed text-[#3F3F46] border-t border-[rgba(27,24,20,0.12)] pt-2">
                      {item.explanationMd}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Surface>
    </div>
  );
}
