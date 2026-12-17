"use client";

import { useState } from "react";
import {
  CheckCircle,
  LinkSimple,
  Sparkle,
  SpeakerHigh,
  Trash,
} from "@phosphor-icons/react";
import type { QuestionRendererProps } from "./types";

export function KidsMediaRenderer({
  question,
  value,
  onChange,
  behaviorConfig,
}: QuestionRendererProps) {
  const [selectedLeftItem, setSelectedLeftItem] = useState<string | null>(null);
  const [showReinforcement, setShowReinforcement] = useState(false);

  const speakPrompt = () => {
    if (question.payload.media?.audioUrl) {
      const audio = new Audio(question.payload.media.audioUrl);
      void audio.play();
      return;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(question.payload.prompt);
      utterance.lang = "id-ID";
      utterance.rate = 0.92;
      window.speechSynthesis.speak(utterance);
    }
  };

  if (question.interactionType === "drag_drop") {
    const items = question.payload.dragItems ?? [];
    const targets = question.payload.dropTargets ?? [];
    const currentPairs = value?.type === "drag_drop" ? value.pairs : [];

    const handleTargetClick = (targetId: string) => {
      if (!selectedLeftItem) return;
      const filtered = currentPairs.filter(
        (p) => p.itemId !== selectedLeftItem && p.targetId !== targetId
      );
      const nextPairs = [...filtered, { itemId: selectedLeftItem, targetId }];
      onChange({ type: "drag_drop", pairs: nextPairs });
      setSelectedLeftItem(null);
      if (nextPairs.length === items.length && behaviorConfig.showInstantFeedback) {
        setShowReinforcement(true);
      }
    };

    const removePair = (itemId: string) => {
      const nextPairs = currentPairs.filter((p) => p.itemId !== itemId);
      onChange({ type: "drag_drop", pairs: nextPairs });
    };

    const getTargetForItem = (itemId: string) =>
      currentPairs.find((p) => p.itemId === itemId)?.targetId ?? null;

    const getItemForTarget = (targetId: string) =>
      currentPairs.find((p) => p.targetId === targetId)?.itemId ?? null;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-bold text-[#111111]">
              {question.payload.prompt}
            </h2>
            <p className="text-sm text-[#52525B]">
              {question.payload.instruction ??
                "Ketuk satu kartu di kiri, lalu ketuk pasangannya di kanan."}
            </p>
          </div>
          <button
            type="button"
            onClick={speakPrompt}
            className="inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-[#0F766E] bg-[#E6F4F1] px-4 text-sm font-semibold text-[#0F5E57] transition-transform duration-150 active:scale-[0.96] cursor-pointer"
          >
            <SpeakerHigh size={22} weight="fill" />
            <span>Bacakan Soal</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              1. Pilih Kartu
            </p>
            {items.map((item) => {
              const pairedTargetId = getTargetForItem(item.id);
              const pairedTarget = targets.find((t) => t.id === pairedTargetId);
              const isSelected = selectedLeftItem === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setSelectedLeftItem(isSelected ? null : item.id)
                  }
                  className={`flex min-h-16 w-full items-center justify-between rounded-2xl border-2 px-5 py-3 text-left text-lg font-semibold transition-[transform,border-color,background-color] duration-150 active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? "border-[#0F766E] bg-[#E6F4F1] text-[#0F5E57]"
                      : pairedTarget
                        ? "border-[#2F6334] bg-[#EDF3EC] text-[#111111]"
                        : "border-[#EADFCE] bg-white text-[#111111] hover:border-[#0F766E]"
                  }`}
                >
                  <span>{item.label}</span>
                  {pairedTarget && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#2F6334] border border-[#C6DEC3]">
                      <LinkSimple size={14} weight="bold" />
                      {pairedTarget.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              2. Pasangkan ke Kotak
            </p>
            {targets.map((target) => {
              const matchedItemId = getItemForTarget(target.id);
              const matchedItem = items.find((i) => i.id === matchedItemId);
              return (
                <div
                  key={target.id}
                  className={`flex min-h-16 items-center justify-between rounded-2xl border-2 border-dashed px-5 py-3 transition-[border-color,background-color] duration-150 ${
                    selectedLeftItem
                      ? "border-[#0F766E] bg-[#E6F4F1]/50"
                      : matchedItem
                        ? "border-[#2F6334] bg-[#EDF3EC]"
                        : "border-[#D6C7B2] bg-[#FFFDF7]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleTargetClick(target.id)}
                    className="flex flex-1 items-center justify-between text-left text-lg font-semibold text-[#111111] cursor-pointer"
                  >
                    <span>{target.label}</span>
                    {matchedItem ? (
                      <span className="text-sm font-medium text-[#2F6334]">
                        Terpasang: {matchedItem.label}
                      </span>
                    ) : (
                      <span className="text-xs text-[#71717A]">
                        {selectedLeftItem ? "Ketuk untuk pasangkan" : "Kosong"}
                      </span>
                    )}
                  </button>
                  {matchedItem && (
                    <button
                      type="button"
                      onClick={() => removePair(matchedItem.id)}
                      aria-label={`Lepas pasangan ${matchedItem.label}`}
                      className="ml-3 rounded-lg p-1.5 text-[#71717A] hover:bg-white hover:text-[#9F2F2D] cursor-pointer"
                    >
                      <Trash size={16} weight="bold" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {showReinforcement && question.payload.positiveReinforcement && (
          <div className="flex items-center gap-3 rounded-2xl border border-[#C6DEC3] bg-[#EDF3EC] px-5 py-3.5 text-sm font-medium text-[#2F6334]">
            <Sparkle size={20} weight="fill" />
            <span>{question.payload.positiveReinforcement}</span>
          </div>
        )}
      </div>
    );
  }

  // Default kids interaction: audio_visual_choice
  const options = question.payload.options ?? [];
  const selectedId =
    value?.type === "audio_visual_choice" ? value.optionId : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-bold leading-snug text-[#111111]">
            {question.payload.prompt}
          </h2>
          {question.payload.instruction && (
            <p className="text-sm text-[#52525B]">
              {question.payload.instruction}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={speakPrompt}
          className="inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-[#0F766E] bg-[#E6F4F1] px-4 text-sm font-semibold text-[#0F5E57] transition-transform duration-150 active:scale-[0.96] cursor-pointer"
        >
          <SpeakerHigh size={22} weight="fill" />
          <span>Bacakan Soal</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {options.map((opt) => {
          const isSelected = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onChange({ type: "audio_visual_choice", optionId: opt.id });
                if (behaviorConfig.showInstantFeedback) {
                  setShowReinforcement(true);
                }
              }}
              style={{
                backgroundColor: isSelected
                  ? "#E6F4F1"
                  : opt.accentColor ?? "#FFFFFF",
              }}
              className={`flex min-h-32 flex-col items-center justify-center gap-3 rounded-2xl border-2 p-5 text-center transition-[transform,border-color] duration-150 active:scale-[0.96] cursor-pointer ${
                isSelected
                  ? "border-[#0F766E]"
                  : "border-[#EADFCE] hover:border-[#0F766E]"
              }`}
            >
              <span className="text-xl font-bold text-[#111111]">
                {opt.text}
              </span>
              {isSelected && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0F766E] px-3 py-1 text-xs font-semibold text-white">
                  <CheckCircle size={14} weight="fill" />
                  Dipilih
                </span>
              )}
            </button>
          );
        })}
      </div>

      {showReinforcement &&
        selectedId &&
        question.payload.positiveReinforcement && (
          <div className="flex items-center gap-3 rounded-2xl border border-[#C6DEC3] bg-[#EDF3EC] px-5 py-3.5 text-sm font-medium text-[#2F6334]">
            <Sparkle size={20} weight="fill" />
            <span>{question.payload.positiveReinforcement}</span>
          </div>
        )}
    </div>
  );
}
