"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Surface } from "@/components/ui/surface";
import {
  ArrowRightIcon,
  CheckIcon,
  FourPointStar,
} from "@/components/ui/WayfarerIcons";

export function RedeemFormClient() {
  const router = useRouter();
  const [code, setCode] = useState("BIMBEL-CPNS-2026-X9K2");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [redeemed, setRedeemed] = useState<{
    organizationName: string;
    assessmentId: string;
    assessmentTitle: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setErrorMsg(null);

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
      const msg = err instanceof Error ? err.message : "Gagal menukar kode.";
      setErrorMsg(msg);
      toast.error(msg);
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
    <Surface className="mx-auto max-w-lg p-7 sm:p-9 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#A4461F]">
          <FourPointStar size={11} className="bg-[#A4461F]" />
          <span>Akses Cohort B2B</span>
        </div>
        <h1 className="font-display text-[32px] leading-[1.04] tracking-[-0.02em] text-[#1B1814]">
          Redeem kode akses.
        </h1>
        <p className="text-[15px] leading-[1.5] text-[#656058]">
          Masukkan kode cohort yang diberikan oleh bimbel, sekolah, atau tim HRD perusahaan Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="access-code"
            className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]"
          >
            Kode Akses Peserta
          </label>
          <Input
            id="access-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Contoh: BIMBEL-CPNS-2026-X9K2"
            className="bg-[#F4EBDD] font-mono uppercase"
            required
          />
          <p className="text-[13px] text-[#656058]">
            Kode contoh uji coba:{" "}
            <span className="font-mono text-[#1B1814]">BIMBEL-CPNS-2026-X9K2</span>{" "}
            atau{" "}
            <span className="font-mono text-[#1B1814]">HRD-DISC-2026-M4P7</span>.
          </p>
        </div>

        {errorMsg && (
          <p role="status" className="text-[14px] font-medium text-[#A4461F]">
            {errorMsg}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={loading}
        >
          {loading ? "Memverifikasi..." : "Verifikasi kode akses"}
        </Button>
      </form>

      {redeemed && (
        <div className="rounded-[16px] border border-[rgba(164,70,31,0.3)] bg-[#F4EBDD] p-5 space-y-4">
          <div className="flex items-start gap-3">
            <CheckIcon size={18} className="mt-0.5 text-[#A4461F]" />
            <div className="space-y-0.5">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#A4461F]">
                {redeemed.organizationName}
              </p>
              <p className="font-display text-[20px] leading-snug text-[#1B1814]">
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
            <span>Mulai asesmen sekarang</span>
            <ArrowRightIcon size={16} />
          </Button>
        </div>
      )}
    </Surface>
  );
}
