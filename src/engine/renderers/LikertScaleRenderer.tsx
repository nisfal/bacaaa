"use client";

import type { QuestionRendererProps } from "./types";

export function LikertScaleRenderer({
  question,
  value,
  onChange,
}: QuestionRendererProps) {
  const min = question.payload.scaleMin ?? 1;
  const max = question.payload.scaleMax ?? 5;
  const selected = value?.type === "likert_scale" ? value.value : null;
  const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className="space-y-6">
      <p className="text-base md:text-lg font-medium leading-relaxed text-[#111111]">
        {question.payload.prompt}
      </p>

      <div className="space-y-3">
        <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
          {steps.map((step) => {
            const active = selected === step;
            return (
              <button
                key={step}
                type="button"
                onClick={() => onChange({ type: "likert_scale", value: step })}
                className={`flex h-14 flex-col items-center justify-center rounded-[var(--exam-radius)] border font-mono text-base font-semibold transition-[background-color,border-color,transform] duration-100 active:scale-[0.97] cursor-pointer ${
                  active
                    ? "border-[var(--exam-accent)] bg-[var(--exam-accent)] text-[var(--exam-accent-fg)]"
                    : "border-[var(--exam-border)] bg-[var(--exam-surface)] text-[#18181B] hover:border-[#71717A]"
                }`}
              >
                {step}
              </button>
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-[#52525B]">
          <span>{question.payload.scaleMinLabel ?? "Sangat Tidak Setuju"}</span>
          <span>{question.payload.scaleMaxLabel ?? "Sangat Setuju"}</span>
        </div>
      </div>
    </div>
  );
}
