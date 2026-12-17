"use client";

import { useEffect, useMemo } from "react";
import { CheckCircle } from "@phosphor-icons/react";
import type { QuestionRendererProps } from "./types";

export function SingleChoiceRenderer({
  question,
  value,
  onChange,
  uiTheme,
}: QuestionRendererProps) {
  const options = useMemo(
    () => question.payload.options ?? [],
    [question.payload.options]
  );
  const selectedId =
    value && (value.type === "single_choice" || value.type === "weighted_choice")
      ? value.optionId
      : null;

  const responseType =
    question.interactionType === "weighted_choice"
      ? "weighted_choice"
      : "single_choice";

  // Keyboard shortcuts A-E without any sluggish animation (per design engineering discipline)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      const idx = key.charCodeAt(0) - 97; // 'a' = 0
      const opt = options[idx];
      if (opt) {
        onChange({ type: responseType, optionId: opt.id });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [options, onChange, responseType]);

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-base md:text-lg font-medium leading-relaxed text-[#111111]">
          {question.payload.prompt}
        </p>
        {question.payload.media?.imageUrl && (
          <div className="overflow-hidden rounded-lg border border-[var(--exam-border)] bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={question.payload.media.imageUrl}
              alt={question.payload.media.imageAlt ?? "Gambar soal"}
              className="max-h-72 w-auto mx-auto object-contain"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5" role="radiogroup" aria-label="Pilihan jawaban">
        {options.map((option, idx) => {
          const isSelected = selectedId === option.id;
          const letter = String.fromCharCode(65 + idx);
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange({ type: responseType, optionId: option.id })}
              className={`group flex w-full items-start gap-3.5 rounded-[var(--exam-radius)] border p-3.5 text-left transition-[background-color,border-color,transform] duration-100 active:scale-[0.99] cursor-pointer ${
                isSelected
                  ? "border-[var(--exam-accent)] bg-[var(--exam-accent-soft)]"
                  : "border-[var(--exam-border)] bg-[var(--exam-surface)] hover:border-[#94A3B8]"
              }`}
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                  isSelected
                    ? "bg-[var(--exam-accent)] text-[var(--exam-accent-fg)]"
                    : "border border-[var(--exam-border)] bg-[#F8FAFC] text-[#334155]"
                }`}
              >
                {letter}
              </span>
              <span className="flex-1 text-sm md:text-base leading-relaxed text-[#1E293B]">
                {option.text}
              </span>
              {isSelected && (
                <CheckCircle
                  size={20}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-[var(--exam-accent)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {uiTheme === "formal" && (
        <p className="flex items-center gap-2 text-xs text-[#64748B]">
          <span>Pintasan cepat:</span>
          <span className="kbd-cap">A</span>
          <span className="kbd-cap">E</span>
          <span>untuk memilih opsi jawaban</span>
        </p>
      )}
    </div>
  );
}
