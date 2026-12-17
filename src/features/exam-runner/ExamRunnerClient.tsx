"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  CloudCheck,
  CloudSlash,
  Flag,
  PaperPlaneTilt,
  ShieldCheck,
  Timer,
  WarningCircle,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DynamicQuestionRenderer } from "@/engine/renderers/registry";
import type {
  AnswerResponse,
  BehaviorConfig,
  UiTheme,
} from "@/engine/schemas";
import { formatDuration } from "@/lib/utils";
import type {
  AttemptAnswerRecord,
  ClientSafeQuestion,
  SectionRecord,
} from "@/server/store/types";
import { useExamRunnerStore } from "./store";
import { useAntiCheat } from "./useAntiCheat";
import { useExamSync } from "./useExamSync";
import { useServerTimer } from "./useServerTimer";

export interface ExamRunnerInitialPayload {
  attemptId: string;
  assessmentId: string;
  assessmentSlug: string;
  title: string;
  organizationName: string;
  uiTheme: UiTheme;
  behaviorConfig: BehaviorConfig;
  status: string;
  startedAt: string;
  expiresAt: string;
  serverNow: string;
  sections: SectionRecord[];
  questions: ClientSafeQuestion[];
  savedAnswers: Record<string, AttemptAnswerRecord>;
}

export function ExamRunnerClient({ initial }: { initial: ExamRunnerInitialPayload }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const questionEnterRef = useRef<number>(Date.now());

  const initSession = useExamRunnerStore((s) => s.initSession);
  const setAnswer = useExamRunnerStore((s) => s.setAnswer);
  const toggleFlag = useExamRunnerStore((s) => s.toggleFlag);
  const setCurrentIndex = useExamRunnerStore((s) => s.setCurrentIndex);
  const setServerOffsetMs = useExamRunnerStore((s) => s.setServerOffsetMs);
  const clearSession = useExamRunnerStore((s) => s.clearSession);

  const sessionState = useExamRunnerStore((s) => s.sessions[initial.attemptId]);

  useEffect(() => {
    setServerOffsetMs(new Date(initial.serverNow).getTime() - Date.now());
    initSession(initial.attemptId, initial.savedAnswers);
  }, [initial.attemptId, initial.savedAnswers, initial.serverNow, initSession, setServerOffsetMs]);

  const currentIndex = Math.min(
    Math.max(0, sessionState?.currentIndex ?? 0),
    Math.max(0, initial.questions.length - 1)
  );
  const currentQuestion = initial.questions[currentIndex];
  const answersMap = sessionState?.answers ?? {};
  const flaggedSet = useMemo(
    () => new Set(sessionState?.flaggedIds ?? []),
    [sessionState?.flaggedIds]
  );

  useEffect(() => {
    questionEnterRef.current = Date.now();
  }, [currentQuestion?.id]);

  const isActive = initial.status === "in_progress" && !submitting;
  const { flushAnswers, syncStatus, pendingCount } = useExamSync(
    initial.attemptId,
    isActive
  );
  const { tabSwitchCount, monitored } = useAntiCheat(
    initial.attemptId,
    initial.behaviorConfig,
    isActive
  );

  const handleSubmit = useCallback(
    async (reason: "manual" | "timer_expired" = "manual") => {
      if (submitting) return;
      setSubmitting(true);
      setConfirmOpen(false);

      try {
        await flushAnswers();
        const latestSession =
          useExamRunnerStore.getState().sessions[initial.attemptId];
        const finalAnswers = latestSession
          ? Object.values(latestSession.answers).map((a) => ({
              questionId: a.questionId,
              response: a.response,
              isFlagged: a.isFlagged,
              timeSpentMs: a.timeSpentMs,
            }))
          : [];

        const res = await fetch(`/api/attempts/${initial.attemptId}/submit`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            submissionReason: reason,
            finalAnswers,
          }),
        });

        const json = (await res.json()) as {
          success: boolean;
          data?: { resultUrl: string };
          error?: { message?: string };
        };

        if (!res.ok || !json.success) {
          throw new Error(json.error?.message ?? "Gagal menyelesaikan ujian.");
        }

        clearSession(initial.attemptId);
        toast.success("Jawaban berhasil dikirim. Menyiapkan hasil Anda.");
        router.push(json.data?.resultUrl ?? `/results/${initial.attemptId}`);
      } catch (err) {
        setSubmitting(false);
        toast.error(
          err instanceof Error ? err.message : "Terjadi kesalahan saat submit."
        );
      }
    },
    [clearSession, flushAnswers, initial.attemptId, router, submitting]
  );

  const { remainingSeconds, isUrgent } = useServerTimer({
    expiresAtIso: initial.expiresAt,
    enabled: isActive && initial.behaviorConfig.strictTimer,
    autoSubmitOnExpire: initial.behaviorConfig.autoSubmitOnExpire,
    onExpire: () => {
      toast.info("Waktu habis. Mengirim jawaban Anda secara otomatis.");
      void handleSubmit("timer_expired");
    },
  });

  const sectionById = useMemo(
    () => new Map(initial.sections.map((s) => [s.id, s])),
    [initial.sections]
  );

  const currentSection = currentQuestion
    ? sectionById.get(currentQuestion.sectionId)
    : undefined;

  const answeredCount = Object.keys(answersMap).length;
  const totalCount = initial.questions.length;
  const progressPct =
    totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  const handleAnswerChange = useCallback(
    (response: AnswerResponse) => {
      if (!currentQuestion) return;
      const elapsed = Date.now() - questionEnterRef.current;
      questionEnterRef.current = Date.now();
      setAnswer(initial.attemptId, currentQuestion.id, response, elapsed);
    },
    [currentQuestion, initial.attemptId, setAnswer]
  );

  const goToIndex = useCallback(
    (idx: number) => {
      const clamped = Math.min(Math.max(0, idx), totalCount - 1);
      if (clamped < currentIndex && !initial.behaviorConfig.allowBackNavigation) {
        return;
      }
      setCurrentIndex(initial.attemptId, clamped);
      void flushAnswers();
    },
    [
      currentIndex,
      flushAnswers,
      initial.attemptId,
      initial.behaviorConfig.allowBackNavigation,
      setCurrentIndex,
      totalCount,
    ]
  );

  const handleAutoAdvance = useCallback(() => {
    if (currentIndex < totalCount - 1) {
      setCurrentIndex(initial.attemptId, currentIndex + 1);
      void flushAnswers();
    } else {
      void handleSubmit("manual");
    }
  }, [currentIndex, flushAnswers, handleSubmit, initial.attemptId, setCurrentIndex, totalCount]);

  if (!currentQuestion) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center p-6">
        <p className="text-sm text-[#52525B]">Paket tes ini belum memiliki soal.</p>
      </div>
    );
  }

  const isPlayful = initial.uiTheme === "playful";
  const showNavigator = initial.behaviorConfig.allowBackNavigation;

  return (
    <div
      data-exam-theme={initial.uiTheme}
      className="min-h-[100dvh] bg-[var(--exam-bg)] text-[#111111]"
    >
      {/* Top Distraction-Free Exam Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--exam-border)] bg-[var(--exam-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/bacaaa-mark.png"
              alt="bacaaa"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[#71717A]">
                {initial.organizationName}
                {currentSection ? ` / ${currentSection.code}` : ""}
              </p>
              <h1 className="truncate text-sm sm:text-base font-semibold text-[#111111]">
                {initial.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            {/* Offline-resilient sync badge */}
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                syncStatus === "offline-queued"
                  ? "bg-[#FBF3DB] text-[#8F5F00]"
                  : syncStatus === "error"
                    ? "bg-[#FDEBEC] text-[#9F2F2D]"
                    : "bg-[#EDF3EC] text-[#2F6334]"
              }`}
            >
              {syncStatus === "offline-queued" ? (
                <>
                  <CloudSlash size={15} weight="bold" />
                  <span>Lokal ({pendingCount})</span>
                </>
              ) : (
                <>
                  <CloudCheck size={15} weight="bold" />
                  <span>
                    {syncStatus === "syncing" ? "Menyimpan..." : "Tersimpan"}
                  </span>
                </>
              )}
            </div>

            {monitored && (
              <div
                title="Pengawasan perpindahan tab aktif"
                className="hidden md:inline-flex items-center gap-1 rounded-full bg-[#F4F4F5] px-2.5 py-1 text-xs font-medium text-[#3F3F46]"
              >
                <ShieldCheck size={15} weight="fill" className="text-[#0F766E]" />
                <span>
                  Tab {tabSwitchCount}/{initial.behaviorConfig.maxTabSwitches ?? 0}
                </span>
              </div>
            )}

            {initial.behaviorConfig.strictTimer && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-sm font-bold tabular-timer ${
                  isUrgent
                    ? "border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]"
                    : "border-[var(--exam-border)] bg-[#F8FAFC] text-[#111111]"
                }`}
              >
                <Timer size={16} weight="bold" />
                <span>{formatDuration(remainingSeconds)}</span>
              </div>
            )}

            <Button
              variant="primary"
              size="sm"
              disabled={submitting}
              onClick={() => setConfirmOpen(true)}
            >
              <PaperPlaneTilt size={15} weight="bold" />
              <span>{isPlayful ? "Selesai" : "Kumpulkan"}</span>
            </Button>
          </div>
        </div>

        {/* Thin continuous progress indicator */}
        <div className="h-1 w-full bg-[#E5E5E3]">
          <div
            className="h-full bg-[var(--exam-accent)] transition-[width] duration-200 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Exam Body */}
      <main
        className={`mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 ${
          showNavigator ? "lg:grid-cols-[1fr_280px]" : "max-w-3xl"
        }`}
      >
        {/* Active Question Card */}
        <section className="space-y-5">
          <div className="rounded-[var(--exam-radius)] border border-[var(--exam-border)] bg-[var(--exam-surface)] p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--exam-border)] pb-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 items-center rounded-md bg-[var(--exam-accent-soft)] px-2.5 font-mono text-xs font-bold text-[var(--exam-accent)]">
                  Soal {currentIndex + 1} / {totalCount}
                </span>
                {currentSection && (
                  <span className="text-xs font-medium text-[#52525B]">
                    {currentSection.title}
                  </span>
                )}
              </div>

              {initial.behaviorConfig.allowFlagUncertain && (
                <button
                  type="button"
                  onClick={() => toggleFlag(initial.attemptId, currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color] duration-150 cursor-pointer ${
                    flaggedSet.has(currentQuestion.id)
                      ? "border-[#D97706] bg-[#FBF3DB] text-[#8F5F00]"
                      : "border-[var(--exam-border)] bg-white text-[#52525B] hover:bg-[#F4F4F5]"
                  }`}
                >
                  <Flag
                    size={14}
                    weight={flaggedSet.has(currentQuestion.id) ? "fill" : "regular"}
                  />
                  <span>Ragu-ragu</span>
                </button>
              )}
            </div>

            <DynamicQuestionRenderer
              key={currentQuestion.id}
              question={currentQuestion}
              value={answersMap[currentQuestion.id]?.response}
              onChange={handleAnswerChange}
              uiTheme={initial.uiTheme}
              behaviorConfig={initial.behaviorConfig}
              onAutoAdvance={handleAutoAdvance}
            />
          </div>

          {/* Bottom Prev / Next Bar */}
          <div className="flex items-center justify-between gap-3">
            {initial.behaviorConfig.allowBackNavigation ? (
              <Button
                variant="outline"
                size={isPlayful ? "lg" : "md"}
                disabled={currentIndex === 0}
                onClick={() => goToIndex(currentIndex - 1)}
              >
                <ArrowLeft size={16} weight="bold" />
                <span>Sebelumnya</span>
              </Button>
            ) : (
              <div />
            )}

            {currentIndex < totalCount - 1 ? (
              <Button
                variant="dark"
                size={isPlayful ? "lg" : "md"}
                onClick={() => goToIndex(currentIndex + 1)}
              >
                <span>{isPlayful ? "Lanjut" : "Soal Berikutnya"}</span>
                <ArrowRight size={16} weight="bold" />
              </Button>
            ) : (
              <Button
                variant="primary"
                size={isPlayful ? "lg" : "md"}
                disabled={submitting}
                onClick={() => setConfirmOpen(true)}
              >
                <CheckCircle size={17} weight="fill" />
                <span>Selesai & Lihat Hasil</span>
              </Button>
            )}
          </div>
        </section>

        {/* Rapid Question Number Navigator (CPNS & DISC) */}
        {showNavigator && (
          <aside className="space-y-4">
            <div className="rounded-[var(--exam-radius)] border border-[var(--exam-border)] bg-[var(--exam-surface)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                  Navigasi Nomor
                </h2>
                <span className="font-mono text-xs text-[#52525B]">
                  {answeredCount}/{totalCount}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {initial.questions.map((q, idx) => {
                  const answered = Boolean(answersMap[q.id]);
                  const flagged = flaggedSet.has(q.id);
                  const active = idx === currentIndex;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => goToIndex(idx)}
                      className={`flex h-9 items-center justify-center rounded-md border font-mono text-xs font-semibold transition-[border-color,background-color] duration-100 cursor-pointer ${
                        active
                          ? "border-[var(--exam-accent)] ring-2 ring-[var(--exam-accent)]/25 bg-[var(--exam-accent)] text-[var(--exam-accent-fg)]"
                          : flagged
                            ? "border-[#D97706] bg-[#FBF3DB] text-[#8F5F00]"
                            : answered
                              ? "border-[#A7D7C5] bg-[#EDF3EC] text-[#2F6334]"
                              : "border-[var(--exam-border)] bg-white text-[#52525B] hover:border-[#71717A]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--exam-border)] pt-3 text-[11px] text-[#52525B]">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-[#EDF3EC] border border-[#A7D7C5]" />
                  <span>Terjawab</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-[#FBF3DB] border border-[#D97706]" />
                  <span>Ragu-ragu</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-white border border-[var(--exam-border)]" />
                  <span>Belum diisi</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-sm bg-[var(--exam-accent)]" />
                  <span>Aktif</span>
                </div>
              </div>
            </div>
          </aside>
        )}
      </main>

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E5E5E3] bg-white p-6">
            <div className="flex items-start gap-3">
              <WarningCircle
                size={24}
                weight="fill"
                className="mt-0.5 shrink-0 text-[#0F766E]"
              />
              <div className="space-y-1.5">
                <h2 className="text-base font-semibold text-[#111111]">
                  Kumpulkan Jawaban Sekarang?
                </h2>
                <p className="text-sm leading-relaxed text-[#52525B]">
                  Anda telah mengisi <strong>{answeredCount}</strong> dari{" "}
                  <strong>{totalCount}</strong> soal
                  {flaggedSet.size > 0
                    ? ` (${flaggedSet.size} nomor masih ditandai ragu-ragu)`
                    : ""}
                  . Setelah dikumpulkan, jawaban akan langsung dinilai oleh server.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <Button
                variant="outline"
                onClick={() => setConfirmOpen(false)}
                disabled={submitting}
              >
                Periksa Kembali
              </Button>
              <Button
                variant="primary"
                disabled={submitting}
                onClick={() => void handleSubmit("manual")}
              >
                {submitting ? "Memproses..." : "Ya, Kumpulkan"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
