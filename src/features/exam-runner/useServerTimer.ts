"use client";

import { useEffect, useRef, useState } from "react";
import { useExamRunnerStore } from "./store";

export function useServerTimer(params: {
  expiresAtIso: string;
  enabled: boolean;
  autoSubmitOnExpire: boolean;
  onExpire: () => void;
}) {
  const { expiresAtIso, enabled, autoSubmitOnExpire, onExpire } = params;
  const serverOffsetMs = useExamRunnerStore((s) => s.serverOffsetMs);
  const expiredTriggeredRef = useRef(false);

  const computeRemaining = () => {
    const expiresMs = new Date(expiresAtIso).getTime();
    const estimatedServerNow = Date.now() + serverOffsetMs;
    return Math.max(0, Math.floor((expiresMs - estimatedServerNow) / 1000));
  };

  const [remainingSeconds, setRemainingSeconds] = useState<number>(computeRemaining);

  useEffect(() => {
    if (!enabled) return;
    setRemainingSeconds(computeRemaining());

    const interval = window.setInterval(() => {
      const next = computeRemaining();
      setRemainingSeconds(next);
      if (next <= 0 && autoSubmitOnExpire && !expiredTriggeredRef.current) {
        expiredTriggeredRef.current = true;
        onExpire();
      }
    }, 1000);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAtIso, enabled, autoSubmitOnExpire, serverOffsetMs]);

  return {
    remainingSeconds,
    isUrgent: enabled && remainingSeconds > 0 && remainingSeconds <= 180,
    isExpired: enabled && remainingSeconds <= 0,
  };
}
