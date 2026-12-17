"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle, Ticket } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Surface } from "@/components/ui/surface";

export function RedeemFormClient() {
  const router = useRouter();
  const [code, setCode] = useState("BIMBEL-CPNS-2026-X9K2");
  const [loading, setLoading] = useState(false);
  const [redeemed, setRedeemed] = useState<{
    organizationName: string;
    assessmentId: string;
    assessmentTitle: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);

    try {
      const res = await fetch("/api/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: {
          organization: { name: string };
          assessment: { id: string; title: string };
        };
        error?: { message?: string };
      };

      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error?.message ?? "Kode akses tidak valid.");
      }

      setRedeemed({
        organizationName: json.data.organization.name,
        assessmentId: json.data.assessment.id,
        assessmentTitle: json.data.assessment.title,
      });
      toast.success("Kode akses B2B berhasil ditukarkan.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menukar kode.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = async () => {
    if (!redeemed) return;
    setLoading(true);
    try {
      const res = await fetch("/api/attempts/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId: redeemed.assessmentId }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { attemptId: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error?.message ?? "Gagal memulai ujian.");
      }
      router.push(`/exam/${json.data.attemptId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memulai ujian.");
      setLoading(false);
    }
  };

  return (
    <Surface className="mx-auto max-w-lg p-6 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F4F1] text-[#0F766E]">
          <Ticket size={22} weight="bold" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          Redeem Kode Akses B2B
        </h1>
        <p className="text-sm text-[#52525B]">
          Masukkan kode cohort yang diberikan oleh bimbel, sekolah, atau tim HRD perusahaan Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="access-code"
            className="block text-xs font-semibold uppercase tracking-wider text-[#3F3F46]"
          >
            Kode Akses Peserta
          </label>
          <Input
            id="access-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Contoh: BIMBEL-CPNS-2026-X9K2"
            className="font-mono uppercase"
            required
          />
          <p className="text-xs text-[#71717A]">
            Kode contoh tersedia untuk uji coba: <span className="font-mono">BIMBEL-CPNS-2026-X9K2</span> atau <span className="font-mono">HRD-DISC-2026-M4P7</span>.
          </p>
        </div>

        <Button type="submit" variant="primary" className="w-full" disabled={loading}>
          {loading ? "Memverifikasi..." : "Verifikasi Kode Akses"}
        </Button>
      </form>

      {redeemed && (
        <div className="rounded-xl border border-[#A7D7C5] bg-[#E6F4F1] p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle size={20} weight="fill" className="mt-0.5 text-[#0F766E] shrink-0" />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#0F5E57]">
                {redeemed.organizationName}
              </p>
              <p className="text-sm font-bold text-[#111111]">
                {redeemed.assessmentTitle}
              </p>
            </div>
          </div>
          <Button
            variant="dark"
            className="w-full"
            disabled={loading}
            onClick={handleStartExam}
          >
            <span>Mulai Asesmen Sekarang</span>
            <ArrowRight size={16} weight="bold" />
          </Button>
        </div>
      )}
    </Surface>
  );
}
