"use client";

import { useState } from "react";
import { Check, MinusCircle, PlusCircle } from "@phosphor-icons/react";
import type { QuestionRendererProps } from "./types";

export function ForcedChoiceRenderer({
  question,
  value,
  onChange,
}: QuestionRendererProps) {
  const options = question.payload.options ?? [];
  const committedMost =
    value?.type === "forced_choice" ? value.mostOptionId : null;
  const committedLeast =
    value?.type === "forced_choice" ? value.leastOptionId : null;

  const [draftMost, setDraftMost] = useState<string | null>(committedMost);
  const [draftLeast, setDraftLeast] = useState<string | null>(committedLeast);

  const activeMost = committedMost ?? draftMost;
  const activeLeast = committedLeast ?? draftLeast;

  const selectMost = (optionId: string) => {
    const nextLeast = activeLeast === optionId ? null : activeLeast;
    setDraftMost(optionId);
    setDraftLeast(nextLeast);
    if (nextLeast) {
      onChange({
        type: "forced_choice",
        mostOptionId: optionId,
        leastOptionId: nextLeast,
      });
    }
  };

  const selectLeast = (optionId: string) => {
    const nextMost = activeMost === optionId ? null : activeMost;
    setDraftLeast(optionId);
    setDraftMost(nextMost);
    if (nextMost) {
      onChange({
        type: "forced_choice",
        mostOptionId: nextMost,
        leastOptionId: optionId,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="text-base md:text-lg font-medium leading-relaxed text-[#111111]">
          {question.payload.prompt}
        </p>
        <p className="text-sm text-[#52525B]">
          Pilih tepat satu pernyataan <strong>Paling Menggambarkan (M)</strong> dan
          satu pernyataan <strong>Paling Tidak Menggambarkan (L)</strong>.
        </p>
      </div>

      <div className="overflow-hidden rounded-[var(--exam-radius)] border border-[var(--exam-border)] bg-[var(--exam-surface)]">
        <div className="grid grid-cols-[1fr_76px_76px] md:grid-cols-[1fr_110px_110px] border-b border-[var(--exam-border)] bg-[#F7F6F3] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#52525B]">
          <span>Pernyataan Perilaku</span>
          <span className="text-center">Paling (M)</span>
          <span className="text-center">Tidak (L)</span>
        </div>

        <div className="divide-y divide-[var(--exam-border)]">
          {options.map((opt) => {
            const isMost = activeMost === opt.id;
            const isLeast = activeLeast === opt.id;

            return (
              <div
                key={opt.id}
                className="grid grid-cols-[1fr_76px_76px] md:grid-cols-[1fr_110px_110px] items-center gap-2 px-4 py-3.5"
              >
                <span className="text-sm md:text-base text-[#18181B]">
                  {opt.text}
                </span>

                <div className="flex justify-center">
                  <button
                    type="button"
                    aria-label={`Paling menggambarkan: ${opt.text}`}
                    aria-pressed={isMost}
                    onClick={() => selectMost(opt.id)}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-[background-color,border-color,transform] duration-100 active:scale-[0.95] cursor-pointer ${
                      isMost
                        ? "border-[#0F766E] bg-[#0F766E] text-white"
                        : "border-[#D4D4D8] bg-white text-[#52525B] hover:border-[#0F766E]"
                    }`}
                  >
                    {isMost ? (
                      <Check size={18} weight="bold" />
                    ) : (
                      <PlusCircle size={18} weight="regular" />
                    )}
                  </button>
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    aria-label={`Paling tidak menggambarkan: ${opt.text}`}
                    aria-pressed={isLeast}
                    onClick={() => selectLeast(opt.id)}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-[background-color,border-color,transform] duration-100 active:scale-[0.95] cursor-pointer ${
                      isLeast
                        ? "border-[#18181B] bg-[#18181B] text-white"
                        : "border-[#D4D4D8] bg-white text-[#52525B] hover:border-[#18181B]"
                    }`}
                  >
                    {isLeast ? (
                      <Check size={18} weight="bold" />
                    ) : (
                      <MinusCircle size={18} weight="regular" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(!activeMost || !activeLeast) && (
        <p className="text-xs text-[#8F5F00]">
          {!activeMost && !activeLeast
            ? "Lengkapi pilihan M dan L untuk menyimpan nomor ini."
            : !activeMost
              ? "Pilih satu pernyataan untuk kolom Paling (M)."
              : "Pilih satu pernyataan untuk kolom Paling Tidak (L)."}
        </p>
      )}
    </div>
  );
}
