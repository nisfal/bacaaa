"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Buildings,
  CloudArrowUp,
  Code,
  Coins,
  Plus,
  RocketLaunch,
  Ticket,
} from "@phosphor-icons/react/dist/ssr";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Surface, Textarea } from "@/components/ui/surface";
import {
  BEHAVIOR_PRESETS,
  type AssessmentCategory,
  type ScoringStrategy,
  type UiTheme,
} from "@/engine/schemas";
import type {
  AccessTokenRecord,
  AssessmentRecord,
  CreditLedgerRecord,
  OrganizationRecord,
} from "@/server/store/types";

const SAMPLE_IMPORT_JSON = JSON.stringify(
  {
    replaceExisting: false,
    questions: [
      {
        sectionCode: "TWK",
        orderIndex: 13,
        interactionType: "single_choice",
        payload: {
          prompt: "Semboyan Bhinneka Tunggal Ika diambil dari kitab...",
          options: [
            { id: "a", text: "Kitab Negarakertagama" },
            { id: "b", text: "Kitab Sutasoma" },
            { id: "c", text: "Kitab Pararaton" },
            { id: "d", text: "Kitab Arjunawiwaha" },
          ],
        },
        answerKey: {
          type: "exact_option",
          correctOptionId: "b",
          correctScore: 5,
          wrongScore: 0,
          emptyScore: 0,
        },
        explanationMd:
          "Semboyan Bhinneka Tunggal Ika tertulis dalam Kakawin Sutasoma karya Mpu Tantular.",
      },
    ],
  },
  null,
  2
);

export function StudioWorkbenchClient({
  organization,
  assessments,
  ledger,
  tokens,
}: {
  organization: OrganizationRecord;
  assessments: Array<AssessmentRecord & { questionCount: number }>;
  ledger: CreditLedgerRecord[];
  tokens: AccessTokenRecord[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"assessments" | "import" | "cohorts">(
    "assessments"
  );
  const [busy, setBusy] = useState(false);

  // Create Assessment form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<AssessmentCategory>("cpns");
  const [uiTheme, setUiTheme] = useState<UiTheme>("formal");
  const [scoringStrategy, setScoringStrategy] =
    useState<ScoringStrategy>("weighted_category");
  const [durationMinutes, setDurationMinutes] = useState(30);

  // Bulk Import JSON state
  const [targetAssessmentId, setTargetAssessmentId] = useState(
    assessments[0]?.id ?? ""
  );
  const [importJson, setImportJson] = useState(SAMPLE_IMPORT_JSON);
  const [presignPreview, setPresignPreview] = useState<string | null>(null);

  // B2B Cohort Token generator state
  const [tokenAssessmentId, setTokenAssessmentId] = useState(
    assessments[0]?.id ?? ""
  );
  const [tokenPrefix, setTokenPrefix] = useState("COHORT-2026");
  const [maxUses, setMaxUses] = useState(25);

  const handleCategoryChange = (next: AssessmentCategory) => {
    setCategory(next);
    if (next === "cpns") {
      setUiTheme("formal");
      setScoringStrategy("weighted_category");
    } else if (next === "psychology") {
      setUiTheme("minimal");
      setScoringStrategy("dimension_matrix");
    } else {
      setUiTheme("playful");
      setScoringStrategy("rubric_developmental");
    }
  };

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const scoringConfig =
        scoringStrategy === "weighted_category"
          ? {
              strategy: "weighted_category",
              requireAllSectionsPass: true,
              sections: {
                TWK: { title: "TWK", passingThreshold: 10, maxScore: 25 },
              },
            }
          : scoringStrategy === "dimension_matrix"
            ? {
                strategy: "dimension_matrix",
                dimensions: ["D", "I", "S", "C"],
                dimensionLabels: { D: "Dominance", I: "Influence", S: "Steadiness", C: "Compliance" },
                minRawScore: -8,
                maxRawScore: 16,
                profiles: {},
              }
            : scoringStrategy === "speed_accuracy"
              ? {
                  strategy: "speed_accuracy",
                  targetItemsPerColumn: 8,
                  highAccuracyThreshold: 0.9,
                }
              : {
                  strategy: "rubric_developmental",
                  domains: {
                    literasi_awal: {
                      title: "Literasi Awal",
                      stimulationTips: ["Bacakan cerita bergambar 15 menit setiap hari."],
                    },
                  },
                  bands: [
                    { code: "mulai", label: "Mulai Berkembang", minRatio: 0, maxRatio: 0.69, description: "Sedang mengenal konsep dasar." },
                    { code: "baik", label: "Berkembang Sesuai Harapan", minRatio: 0.7, maxRatio: 1, description: "Kesiapan belajar sangat baik." },
                  ],
                };

      const res = await fetch("/api/studio/assessments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Organization-Id": organization.id,
        },
        body: JSON.stringify({
          title,
          slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
          description: `Paket asesmen ${title} yang dibuat melalui Studio ${organization.name}.`,
          category,
          uiTheme,
          scoringStrategy,
          durationSeconds: durationMinutes * 60,
          priceIdr: 0,
          reportPriceIdr: 25000,
          isPublic: true,
          behaviorConfig: BEHAVIOR_PRESETS[category],
          scoringConfig,
        }),
      });

      const json = (await res.json()) as {
        success: boolean;
        error?: { message?: string };
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message ?? "Gagal membuat asesmen.");
      }

      toast.success("Asesmen baru berhasil dibuat (status draft).");
      setTitle("");
      setSlug("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal membuat asesmen.");
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async (assessmentId: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/studio/assessments/${assessmentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-Organization-Id": organization.id,
        },
        body: JSON.stringify({ status: "published", isPublic: true }),
      });
      if (!res.ok) throw new Error("Gagal mempublikasikan asesmen.");
      toast.success("Asesmen dipublikasikan ke katalog.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  };

  const handleBulkImport = async () => {
    if (!targetAssessmentId) {
      toast.error("Pilih asesmen tujuan terlebih dahulu.");
      return;
    }
    setBusy(true);
    try {
      const parsed = JSON.parse(importJson) as unknown;
      const res = await fetch(
        `/api/studio/assessments/${targetAssessmentId}/questions/import`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Organization-Id": organization.id,
          },
          body: JSON.stringify(parsed),
        }
      );
      const json = (await res.json()) as {
        success: boolean;
        data?: { importedCount: number; assessmentVersion: number };
        error?: { message?: string };
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message ?? "Validasi JSON soal gagal.");
      }
      toast.success(
        `${json.data?.importedCount ?? 0} soal berhasil diimpor (versi ${json.data?.assessmentVersion ?? 1}).`
      );
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Format JSON tidak valid."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleTestPresign = async () => {
    try {
      const res = await fetch("/api/media/presign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Organization-Id": organization.id,
        },
        body: JSON.stringify({
          fileName: "soal-figural-contoh.webp",
          contentType: "image/webp",
          fileSizeBytes: 124000,
          folder: "questions/media",
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { publicUrl: string; mode: string };
      };
      if (json.success && json.data) {
        setPresignPreview(`${json.data.publicUrl} (${json.data.mode})`);
        toast.success("Presigned URL Cloudflare R2 siap digunakan.");
      }
    } catch {
      toast.error("Gagal membuat presigned URL.");
    }
  };

  const handleCreateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/studio/cohorts/tokens", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Organization-Id": organization.id,
        },
        body: JSON.stringify({
          assessmentId: tokenAssessmentId,
          prefix: tokenPrefix,
          quantity: 1,
          maxUsesPerCode: Number(maxUses),
        }),
      });
      const json = (await res.json()) as {
        success: boolean;
        data?: { tokens: Array<{ code: string }> };
        error?: { message?: string };
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message ?? "Gagal membuat kode cohort.");
      }
      toast.success(
        `Kode cohort dibuat: ${json.data?.tokens[0]?.code ?? ""}`
      );
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal membuat token.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Org Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#A4461F]">
            <Buildings size={16} weight="bold" />
            <span>Multi-Tenant Studio | {organization.slug}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1B1814]">
            {organization.name}
          </h1>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[rgba(27,24,20,0.12)] bg-white px-4 py-2.5">
          <Coins size={20} weight="fill" className="text-[#A4461F]" />
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#656058]">
              Saldo Kredit B2B
            </p>
            <p className="font-mono text-lg font-bold text-[#1B1814]">
              {organization.creditBalance} kursi
            </p>
          </div>
        </div>
      </div>

      {/* Studio Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[rgba(27,24,20,0.12)] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("assessments")}
          className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
            activeTab === "assessments"
              ? "bg-[#1B1814] text-white"
              : "bg-white text-[#656058] border border-[rgba(27,24,20,0.12)] hover:bg-[#F4F4F5]"
          }`}
        >
          <Plus size={14} weight="bold" />
          <span>Paket Asesmen ({assessments.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("import")}
          className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
            activeTab === "import"
              ? "bg-[#1B1814] text-white"
              : "bg-white text-[#656058] border border-[rgba(27,24,20,0.12)] hover:bg-[#F4F4F5]"
          }`}
        >
          <Code size={14} weight="bold" />
          <span>Import Soal JSONB & Media R2</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("cohorts")}
          className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold cursor-pointer ${
            activeTab === "cohorts"
              ? "bg-[#1B1814] text-white"
              : "bg-white text-[#656058] border border-[rgba(27,24,20,0.12)] hover:bg-[#F4F4F5]"
          }`}
        >
          <Ticket size={14} weight="bold" />
          <span>Kode Cohort & Credit Ledger ({tokens.length})</span>
        </button>
      </div>

      {/* Tab 1: Assessments CRUD */}
      {activeTab === "assessments" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Surface className="lg:col-span-5 p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#1B1814]">
              Buat Template Asesmen Baru
            </h2>
            <form onSubmit={handleCreateAssessment} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F3F46]">
                  Judul Paket Tes
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Tryout CPNS SKD Batch 2"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F3F46]">
                  Slug URL (opsional)
                </label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="tryout-cpns-skd-batch-2"
                  className="font-mono text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F3F46]">
                    Kategori Domain
                  </label>
                  <Select
                    value={category}
                    onChange={(e) =>
                      handleCategoryChange(e.target.value as AssessmentCategory)
                    }
                  >
                    <option value="cpns">CPNS / CAT</option>
                    <option value="psychology">Psikologi</option>
                    <option value="kids">Tes Anak</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F3F46]">
                    Tema UI
                  </label>
                  <Select
                    value={uiTheme}
                    onChange={(e) => setUiTheme(e.target.value as UiTheme)}
                  >
                    <option value="formal">Formal CAT</option>
                    <option value="minimal">Minimal Psikologi</option>
                    <option value="playful">Playful Anak</option>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F3F46]">
                    Strategi Scoring
                  </label>
                  <Select
                    value={scoringStrategy}
                    onChange={(e) =>
                      setScoringStrategy(e.target.value as ScoringStrategy)
                    }
                  >
                    <option value="weighted_category">weighted_category</option>
                    <option value="dimension_matrix">dimension_matrix</option>
                    <option value="speed_accuracy">speed_accuracy</option>
                    <option value="rubric_developmental">rubric_developmental</option>
                  </Select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#3F3F46]">
                    Durasi (menit)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={240}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  />
                </div>
              </div>
              <Button type="submit" variant="primary" className="w-full" disabled={busy}>
                {busy ? "Menyimpan..." : "Buat Asesmen"}
              </Button>
            </form>
          </Surface>

          <Surface className="lg:col-span-7 p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#1B1814]">
              Daftar Asesmen Organisasi
            </h2>
            <div className="divide-y divide-[rgba(27,24,20,0.12)]">
              {assessments.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#1B1814]">
                        {a.title}
                      </span>
                      <Badge
                        tone={a.status === "published" ? "green" : "amber"}
                      >
                        {a.status}
                      </Badge>
                    </div>
                    <p className="font-mono text-xs text-[#656058]">
                      {a.scoringStrategy} | tema:{a.uiTheme} | {a.questionCount} soal | v{a.version}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {a.status !== "published" && (
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={busy}
                        onClick={() => void handlePublish(a.id)}
                      >
                        <RocketLaunch size={14} weight="bold" />
                        <span>Publish</span>
                      </Button>
                    )}
                    <Link
                      href={`/tes/${a.slug}`}
                      className="inline-flex h-9 items-center rounded-lg border border-[#D4D4D8] bg-white px-3 text-xs font-medium text-[#1B1814] hover:bg-[#F4F4F5]"
                    >
                      Pratinjau
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Surface>
        </div>
      )}

      {/* Tab 2: Bulk Import JSONB & R2 Media Presign */}
      {activeTab === "import" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Surface className="lg:col-span-8 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#1B1814]">
                  Bulk Import Bank Soal JSONB
                </h2>
                <p className="text-xs text-[#656058]">
                  Divalidasi ketat dengan skema Zod; payload peserta otomatis dipisah dari answerKey di server.
                </p>
              </div>
              <Select
                value={targetAssessmentId}
                onChange={(e) => setTargetAssessmentId(e.target.value)}
                className="w-64"
              >
                {assessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </Select>
            </div>

            <Textarea
              rows={16}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              className="font-mono text-xs leading-relaxed"
            />

            <Button variant="primary" disabled={busy} onClick={handleBulkImport}>
              {busy ? "Memvalidasi & Mengimpor..." : "Validasi & Import Soal"}
            </Button>
          </Surface>

          <Surface className="lg:col-span-4 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <CloudArrowUp size={20} weight="bold" className="text-[#A4461F]" />
              <h2 className="text-base font-semibold text-[#1B1814]">
                Upload Media Cloudflare R2
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#656058]">
              Gunakan endpoint presigned URL untuk mengunggah gambar figural CPNS atau file audio instruksi anak langsung ke Cloudflare R2 tanpa melewati limit payload Vercel.
            </p>
            <Button variant="outline" className="w-full" onClick={handleTestPresign}>
              Uji Presigned URL Media
            </Button>
            {presignPreview && (
              <div className="rounded-lg border border-[rgba(27,24,20,0.12)] bg-[#F4EBDD] p-3 font-mono text-[11px] break-all text-[#3F3F46]">
                {presignPreview}
              </div>
            )}
          </Surface>
        </div>
      )}

      {/* Tab 3: B2B Cohort Access Tokens & Credit Ledger */}
      {activeTab === "cohorts" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Surface className="lg:col-span-5 p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#1B1814]">
              Terbitkan Kode Akses Cohort B2B
            </h2>
            <form onSubmit={handleCreateToken} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F3F46]">
                  Paket Asesmen
                </label>
                <Select
                  value={tokenAssessmentId}
                  onChange={(e) => setTokenAssessmentId(e.target.value)}
                >
                  {assessments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F3F46]">
                  Prefix Kode
                </label>
                <Input
                  value={tokenPrefix}
                  onChange={(e) => setTokenPrefix(e.target.value.toUpperCase())}
                  className="font-mono uppercase"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#3F3F46]">
                  Kuota Kursi Peserta (memotong saldo kredit)
                </label>
                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={maxUses}
                  onChange={(e) => setMaxUses(Number(e.target.value))}
                  required
                />
              </div>
              <Button type="submit" variant="primary" className="w-full" disabled={busy}>
                {busy ? "Menerbitkan..." : "Generate Kode Cohort"}
              </Button>
            </form>
          </Surface>

          <div className="lg:col-span-7 space-y-6">
            <Surface className="p-6 space-y-3">
              <h2 className="text-base font-semibold text-[#1B1814]">
                Kode Akses Aktif
              </h2>
              <div className="divide-y divide-[rgba(27,24,20,0.12)]">
                {tokens.map((tok) => (
                  <div
                    key={tok.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <span className="font-mono font-bold text-[#A4461F]">
                      {tok.code}
                    </span>
                    <span className="font-mono text-xs text-[#656058]">
                      Terpakai {tok.usedCount}/{tok.maxUses}
                    </span>
                  </div>
                ))}
              </div>
            </Surface>

            <Surface className="p-6 space-y-3">
              <h2 className="text-base font-semibold text-[#1B1814]">
                Riwayat Credit Ledger (Append-Only)
              </h2>
              <div className="divide-y divide-[rgba(27,24,20,0.12)]">
                {ledger.map((row) => (
                  <div
                    key={row.id}
                    className="flex items-center justify-between py-3 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[#1B1814]">{row.reason}</p>
                      <p className="text-[#656058]">
                        {new Date(row.createdAt).toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div className="text-right font-mono">
                      <p
                        className={
                          row.delta >= 0
                            ? "font-bold text-[#2F6334]"
                            : "font-bold text-[#9F2F2D]"
                        }
                      >
                        {row.delta >= 0 ? `+${row.delta}` : row.delta}
                      </p>
                      <p className="text-[#656058]">Saldo: {row.balanceAfter}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Surface>
          </div>
        </div>
      )}
    </div>
  );
}
