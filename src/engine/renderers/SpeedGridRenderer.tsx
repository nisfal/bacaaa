"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Backspace, Timer } from "@phosphor-icons/react";
import type { QuestionRendererProps } from "./types";

export function SpeedGridRenderer({
  question,
  value,
  onChange,
  onAutoAdvance,
}: QuestionRendererProps) {
  const digits = question.payload.digits ?? [];
  const columnIndex = question.payload.columnIndex ?? question.orderIndex;
  const maxPairs = Math.max(0, digits.length - 1);
  const columnDuration = question.payload.columnDurationSeconds ?? 25;

  const entries = useMemo(
    () => (value?.type === "speed_grid" ? value.entries : []),
    [value]
  );
  const [secondsLeft, setSecondsLeft] = useState(columnDuration);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setSecondsLeft(columnDuration);
    startTimeRef.current = Date.now();
  }, [question.id, columnDuration]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          onAutoAdvance?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [question.id, onAutoAdvance]);

  const pushDigit = useCallback(
    (num: number) => {
      if (entries.length >= maxPairs) return;
      const nextEntries = [...entries, num];
      onChange({
        type: "speed_grid",
        columnIndex,
        entries: nextEntries,
        durationMs: Date.now() - startTimeRef.current,
      });
      if (nextEntries.length >= maxPairs) {
        onAutoAdvance?.();
      }
    },
    [entries, maxPairs, onChange, columnIndex, onAutoAdvance]
  );

  const popDigit = useCallback(() => {
    if (entries.length === 0) return;
    onChange({
      type: "speed_grid",
      columnIndex,
      entries: entries.slice(0, -1),
      durationMs: Date.now() - startTimeRef.current,
    });
  }, [entries, onChange, columnIndex]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        pushDigit(Number(e.key));
      } else if (e.key === "Backspace") {
        e.preventDefault();
        popDigit();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [pushDigit, popDigit]);

  const activePairIndex = entries.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-[#111111]">
            {question.payload.prompt}
          </p>
          <p className="text-xs text-[#52525B] mt-0.5">
            {question.payload.instruction ??
              "Ketik digit satuan dari hasil penjumlahan dua angka yang disorot."}
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--exam-border)] bg-[#F7F6F3] px-3 py-1.5 font-mono text-sm font-semibold tabular-timer text-[#111111]">
          <Timer size={16} weight="bold" />
          <span>{secondsLeft}d</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_240px]">
        {/* Vertical Kraepelin number pairs */}
        <div className="rounded-[var(--exam-radius)] border border-[var(--exam-border)] bg-[var(--exam-surface)] p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: maxPairs }, (_, idx) => {
              const a = digits[idx]!;
              const b = digits[idx + 1]!;
              const answer = entries[idx];
              const isCurrent = idx === activePairIndex;

              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2.5 font-mono ${
                    isCurrent
                      ? "border-[#0F766E] bg-[#E6F4F1]"
                      : answer !== undefined
                        ? "border-[#E4E4E7] bg-[#F4F4F5]"
                        : "border-[#E4E4E7] bg-white opacity-70"
                  }`}
                >
                  <span className="text-base font-semibold text-[#111111]">
                    {a} + {b}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-md text-base font-bold ${
                      answer !== undefined
                        ? "bg-[#111111] text-white"
                        : isCurrent
                          ? "border-2 border-[#0F766E] bg-white text-[#0F766E]"
                          : "border border-[#D4D4D8] bg-white text-[#A1A1AA]"
                    }`}
                  >
                    {answer !== undefined ? answer : "?"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rapid numeric keypad for touch & desktop */}
        <div className="rounded-[var(--exam-radius)] border border-[var(--exam-border)] bg-[#F7F6F3] p-3">
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => pushDigit(num)}
                className="flex h-12 items-center justify-center rounded-lg border border-[#D4D4D8] bg-white font-mono text-lg font-bold text-[#111111] active:scale-[0.95] hover:bg-[#F4F4F5] cursor-pointer"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={popDigit}
              aria-label="Hapus angka terakhir"
              className="flex h-12 items-center justify-center rounded-lg border border-[#D4D4D8] bg-white text-[#52525B] active:scale-[0.95] hover:bg-[#F4F4F5] cursor-pointer"
            >
              <Backspace size={20} weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => pushDigit(0)}
              className="col-span-2 flex h-12 items-center justify-center rounded-lg border border-[#D4D4D8] bg-white font-mono text-lg font-bold text-[#111111] active:scale-[0.95] hover:bg-[#F4F4F5] cursor-pointer"
            >
              0
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
