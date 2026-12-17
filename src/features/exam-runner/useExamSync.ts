"use client";

import { useCallback, useEffect, useRef } from "react";
import { useExamRunnerStore } from "./store";

export function useExamSync(attemptId: string, enabled: boolean) {
  const dirtyIds = useExamRunnerStore(
    (s) => s.sessions[attemptId]?.dirtyIds ?? []
  );
  const syncStatus = useExamRunnerStore((s) => s.syncStatus);
  const isFlushingRef = useRef(false);

  const flushAnswers = useCallback(async (): Promise<boolean> => {
    if (!enabled || isFlushingRef.current) return true;
    const state = useExamRunnerStore.getState();
    const session = state.sessions[attemptId];
    if (!session || session.dirtyIds.length === 0) return true;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      state.setSyncStatus("offline-queued");
      return false;
    }

    const idsToSync = [...session.dirtyIds];
    const payloadAnswers = idsToSync
      .map((qId) => session.answers[qId])
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
      .map((entry) => ({
        questionId: entry.questionId,
        response: entry.response,
        isFlagged: entry.isFlagged,
        timeSpentMs: entry.timeSpentMs,
      }));

    if (payloadAnswers.length === 0) return true;

    isFlushingRef.current = true;
    state.setSyncStatus("syncing");

    try {
      const response = await fetch(`/api/attempts/${attemptId}/answers`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientSyncedAt: new Date().toISOString(),
          answers: payloadAnswers,
        }),
      });

      const json = (await response.json()) as {
        success: boolean;
        error?: { code?: string; message?: string };
        meta?: { serverNow?: string };
      };

      if (!response.ok || !json.success) {
        if (response.status === 410) {
          state.setSyncStatus("error", json.error?.message ?? "Waktu ujian berakhir.");
          return false;
        }
        state.setSyncStatus("offline-queued", json.error?.message ?? null);
        return false;
      }

      const serverNow = json.meta?.serverNow ?? new Date().toISOString();
      state.setServerOffsetMs(new Date(serverNow).getTime() - Date.now());
      state.markSynced(attemptId, idsToSync, serverNow);
      return true;
    } catch {
      state.setSyncStatus("offline-queued");
      return false;
    } finally {
      isFlushingRef.current = false;
    }
  }, [attemptId, enabled]);

  // Debounced auto-sync every 4 seconds after any local change
  useEffect(() => {
    if (!enabled || dirtyIds.length === 0) return;
    const timer = window.setTimeout(() => {
      void flushAnswers();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [dirtyIds, enabled, flushAnswers]);

  // Flush immediately when browser comes back online
  useEffect(() => {
    if (!enabled) return;
    const handleOnline = () => {
      void flushAnswers();
    };
    const handleOffline = () => {
      useExamRunnerStore.getState().setSyncStatus("offline-queued");
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [enabled, flushAnswers]);

  return {
    flushAnswers,
    syncStatus,
    pendingCount: dirtyIds.length,
  };
}
