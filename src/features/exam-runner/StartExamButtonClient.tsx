"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Play } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function StartExamButtonClient({
  assessmentId,
  label = "Mulai Asesmen Sekarang",
}: {
  assessmentId: string;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/attempts/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId }),
      });

      const json = (await res.json()) as {
        success: boolean;
        data?: { attemptId: string; resumed?: boolean };
        error?: { code?: string; message?: string };
      };

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error?.message ?? "Gagal memulai sesi ujian.");
      }

      if (json.data.resumed) {
        toast.info("Melanjutkan sesi ujian aktif Anda sebelumnya.");
      }

      router.push(`/exam/${json.data.attemptId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan.");
      setLoading(false);
    }
  };

  return (
    <Button
      variant="primary"
      size="lg"
      disabled={loading}
      onClick={handleStart}
      className="w-full sm:w-auto"
    >
      <Play size={17} weight="fill" />
      <span>{loading ? "Menyiapkan Sesi..." : label}</span>
    </Button>
  );
}
