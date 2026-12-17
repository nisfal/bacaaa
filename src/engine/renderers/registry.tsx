"use client";

import type { ComponentType } from "react";
import type { InteractionType } from "@/engine/schemas";
import { ForcedChoiceRenderer } from "./ForcedChoiceRenderer";
import { KidsMediaRenderer } from "./KidsMediaRenderer";
import { LikertScaleRenderer } from "./LikertScaleRenderer";
import { SingleChoiceRenderer } from "./SingleChoiceRenderer";
import { SpeedGridRenderer } from "./SpeedGridRenderer";
import type { QuestionRendererProps } from "./types";

const RENDERER_REGISTRY: Record<
  InteractionType,
  ComponentType<QuestionRendererProps>
> = {
  single_choice: SingleChoiceRenderer,
  weighted_choice: SingleChoiceRenderer,
  forced_choice: ForcedChoiceRenderer,
  likert_scale: LikertScaleRenderer,
  speed_grid: SpeedGridRenderer,
  audio_visual_choice: KidsMediaRenderer,
  drag_drop: KidsMediaRenderer,
};

export function DynamicQuestionRenderer(props: QuestionRendererProps) {
  const Component =
    RENDERER_REGISTRY[props.question.interactionType] ?? SingleChoiceRenderer;
  return <Component {...props} />;
}
