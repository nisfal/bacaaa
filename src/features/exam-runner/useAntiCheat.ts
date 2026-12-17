"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { BehaviorConfig } from "@/engine/schemas";

export function useAntiCheat(
  attemptId: string,
  behaviorConfig: BehaviorConfig,
  active: boolean
) {
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const monitored =
    active &&
    (behaviorConfig.maxTabSwitches !== null || behaviorConfig.requireFullscreen);

  useEffect(() => {
    if (!monitored) return;

    const sendTelemetry = async (
      event: "tab_switch" | "window_blur" | "fullscreen_exit"
    ) => {
      try {
        const res = await fetch(`/api/attempts/${attemptId}/telemetry`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event,
            occurredAt: new Date().toISOString(),
          }),
        });
        const json = (await res.json()) as {
          success: boolean;
          data?: {
            tabSwitchCount: number;
            maxTabSwitches: number | null;
            autoFlagged: boolean;
          };
        };
        if (json.success && json.data) {
          setTabSwitchCount(json.data.tabSwitchCount);
          if (event === "tab_switch" && json.data.maxTabSwitches !== null) {
            toast.warning(
              `Perpindahan tab tercatat (${json.data.tabSwitchCount}/${json.data.maxTabSwitches}). Tetap berada di layar ujian.`,
              { id: "anti-cheat-warning" }
            );
          }
        }
      } catch {
        // Silent fallback when offline
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        void sendTelemetry("tab_switch");
      }
    };

    const handleFullscreenChange = () => {
      if (behaviorConfig.requireFullscreen && !document.fullscreenElement) {
        void sendTelemetry("fullscreen_exit");
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [attemptId, behaviorConfig.maxTabSwitches, behaviorConfig.requireFullscreen, monitored]);

  return { tabSwitchCount, monitored };
}
