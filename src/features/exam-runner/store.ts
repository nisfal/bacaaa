"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { del, get, set } from "idb-keyval";
import type { AnswerResponse } from "@/engine/schemas";

export interface LocalAnswerEntry {
  questionId: string;
  response: AnswerResponse;
  isFlagged: boolean;
  timeSpentMs: number;
  updatedAt: number;
}

export type SyncStatus =
  | "idle"
  | "syncing"
  | "synced"
  | "offline-queued"
  | "error";

interface AttemptLocalState {
  answers: Record<string, LocalAnswerEntry>;
  dirtyIds: string[];
  flaggedIds: string[];
  currentIndex: number;
  lastSyncedAt: string | null;
}

interface ExamRunnerStore {
  sessions: Record<string, AttemptLocalState>;
  syncStatus: SyncStatus;
  syncError: string | null;
  serverOffsetMs: number;
  initSession: (
    attemptId: string,
    serverSavedAnswers: Record<
      string,
      {
        response: AnswerResponse;
        isFlagged: boolean;
        timeSpentMs: number;
        updatedAt: string;
      }
    >
  ) => void;
  setAnswer: (
    attemptId: string,
    questionId: string,
    response: AnswerResponse,
    timeDeltaMs?: number
  ) => void;
  toggleFlag: (attemptId: string, questionId: string) => void;
  setCurrentIndex: (attemptId: string, index: number) => void;
  markSynced: (attemptId: string, syncedQuestionIds: string[], serverNow: string) => void;
  setSyncStatus: (status: SyncStatus, error?: string | null) => void;
  setServerOffsetMs: (offsetMs: number) => void;
  clearSession: (attemptId: string) => void;
}

const indexedDbStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    if (typeof window === "undefined") return null;
    try {
      const value = await get<string>(name);
      return value ?? null;
    } catch {
      return window.localStorage.getItem(name);
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    if (typeof window === "undefined") return;
    try {
      await set(name, value);
    } catch {
      window.localStorage.setItem(name, value);
    }
  },
  removeItem: async (name: string): Promise<void> => {
    if (typeof window === "undefined") return;
    try {
      await del(name);
    } catch {
      window.localStorage.removeItem(name);
    }
  },
};

function emptySession(): AttemptLocalState {
  return {
    answers: {},
    dirtyIds: [],
    flaggedIds: [],
    currentIndex: 0,
    lastSyncedAt: null,
  };
}

export const useExamRunnerStore = create<ExamRunnerStore>()(
  persist(
    (setState) => ({
      sessions: {},
      syncStatus: "idle",
      syncError: null,
      serverOffsetMs: 0,

      initSession: (attemptId, serverSavedAnswers) =>
        setState((state) => {
          const existing = state.sessions[attemptId] ?? emptySession();
          const mergedAnswers: Record<string, LocalAnswerEntry> = {
            ...existing.answers,
          };
          const flaggedSet = new Set(existing.flaggedIds);

          for (const [qId, srv] of Object.entries(serverSavedAnswers)) {
            const local = mergedAnswers[qId];
            const srvTime = new Date(srv.updatedAt).getTime();
            // Keep newer local unsynced edits if offline queue has pending writes
            if (!local || (!existing.dirtyIds.includes(qId) && srvTime >= local.updatedAt)) {
              mergedAnswers[qId] = {
                questionId: qId,
                response: srv.response,
                isFlagged: srv.isFlagged,
                timeSpentMs: srv.timeSpentMs,
                updatedAt: srvTime,
              };
            }
            if (srv.isFlagged) flaggedSet.add(qId);
          }

          return {
            sessions: {
              ...state.sessions,
              [attemptId]: {
                ...existing,
                answers: mergedAnswers,
                flaggedIds: Array.from(flaggedSet),
              },
            },
          };
        }),

      setAnswer: (attemptId, questionId, response, timeDeltaMs = 0) =>
        setState((state) => {
          const current = state.sessions[attemptId] ?? emptySession();
          const prev = current.answers[questionId];
          const isFlagged = current.flaggedIds.includes(questionId);
          const nextEntry: LocalAnswerEntry = {
            questionId,
            response,
            isFlagged,
            timeSpentMs: (prev?.timeSpentMs ?? 0) + Math.max(0, timeDeltaMs),
            updatedAt: Date.now(),
          };

          const dirtySet = new Set(current.dirtyIds);
          dirtySet.add(questionId);

          return {
            sessions: {
              ...state.sessions,
              [attemptId]: {
                ...current,
                answers: {
                  ...current.answers,
                  [questionId]: nextEntry,
                },
                dirtyIds: Array.from(dirtySet),
              },
            },
          };
        }),

      toggleFlag: (attemptId, questionId) =>
        setState((state) => {
          const current = state.sessions[attemptId] ?? emptySession();
          const flaggedSet = new Set(current.flaggedIds);
          if (flaggedSet.has(questionId)) {
            flaggedSet.delete(questionId);
          } else {
            flaggedSet.add(questionId);
          }

          const existingAnswer = current.answers[questionId];
          const nextAnswers = { ...current.answers };
          const dirtySet = new Set(current.dirtyIds);
          if (existingAnswer) {
            nextAnswers[questionId] = {
              ...existingAnswer,
              isFlagged: flaggedSet.has(questionId),
              updatedAt: Date.now(),
            };
            dirtySet.add(questionId);
          }

          return {
            sessions: {
              ...state.sessions,
              [attemptId]: {
                ...current,
                answers: nextAnswers,
                flaggedIds: Array.from(flaggedSet),
                dirtyIds: Array.from(dirtySet),
              },
            },
          };
        }),

      setCurrentIndex: (attemptId, index) =>
        setState((state) => {
          const current = state.sessions[attemptId] ?? emptySession();
          return {
            sessions: {
              ...state.sessions,
              [attemptId]: {
                ...current,
                currentIndex: Math.max(0, index),
              },
            },
          };
        }),

      markSynced: (attemptId, syncedQuestionIds, serverNow) =>
        setState((state) => {
          const current = state.sessions[attemptId];
          if (!current) return state;
          const syncedSet = new Set(syncedQuestionIds);
          const remainingDirty = current.dirtyIds.filter((id) => !syncedSet.has(id));
          return {
            syncStatus: remainingDirty.length === 0 ? "synced" : "offline-queued",
            syncError: null,
            sessions: {
              ...state.sessions,
              [attemptId]: {
                ...current,
                dirtyIds: remainingDirty,
                lastSyncedAt: serverNow,
              },
            },
          };
        }),

      setSyncStatus: (syncStatus, syncError = null) =>
        setState({ syncStatus, syncError }),

      setServerOffsetMs: (serverOffsetMs) => setState({ serverOffsetMs }),

      clearSession: (attemptId) =>
        setState((state) => {
          const next = { ...state.sessions };
          delete next[attemptId];
          return { sessions: next, syncStatus: "idle", syncError: null };
        }),
    }),
    {
      name: "bacaaa-exam-runner-v1",
      storage: createJSONStorage(() => indexedDbStorage),
      partialize: (state) => ({ sessions: state.sessions }),
    }
  )
);
