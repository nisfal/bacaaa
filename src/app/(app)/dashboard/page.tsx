import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Surface } from "@/components/ui/surface";
import {
  ArrowRightIcon,
  FourPointStar,
} from "@/components/ui/WayfarerIcons";
import { getCurrentSession } from "@/lib/session";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentSession();
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const [attempts, orgs] = await Promise.all([
    store.listUserAttempts(user.id),
    store.listUserOrganizations(user.id),
  ]);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-5 border-b border-[rgba(27,24,20,0.12)] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#656058]">
            <FourPointStar size={11} className="bg-[#A4461F]" />
            <span>Ruang Peserta</span>
          </div>
          <h1 className="font-display text-[clamp(34px,4.2vw,56px)] leading-[0.96] tracking-[-0.02em] text-[#1B1814]">
            Halo, {user.name}.
          </h1>
          <p className="text-[15px] text-[#656058]">
            Pantau riwayat asesmen, lanjutkan sesi tertunda, atau kelola ruang B2B Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/redeem"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[rgba(27,24,20,0.2)] bg-transparent px-[22px] text-[15px] font-semibold text-[#1B1814] transition-colors hover:bg-[#FFF4E6] focus-ring-wayfarer"
          >
            <span>Redeem kode B2B</span>
          </Link>
          <Link
            href="/katalog"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1B1814] px-[22px] text-[15px] font-semibold text-[#FFF4E6] transition-transform hover:-translate-y-px hover:bg-[#000000] focus-ring-wayfarer"
          >
            <span>Mulai tes baru</span>
            <ArrowRightIcon size={16} />
          </Link>
        </div>
      </div>

      {/* Multi-tenant org memberships */}
      {orgs.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orgs.map((org) => (
            <Surface
              key={org.id}
              className="flex items-center justify-between gap-4 p-6"
            >
              <div className="min-w-0 space-y-1.5">
                <p className="truncate font-display text-[22px] leading-tight text-[#1B1814]">
                  {org.name}
                </p>
                <p className="text-[13px] text-[#656058] tabular-nums">
                  Peran: <span className="capitalize font-medium text-[#1B1814]">{org.role}</span> · Kredit:{" "}
                  <span className="font-mono font-semibold text-[#A4461F]">
                    {org.creditBalance}
                  </span>
                </p>
              </div>
              {org.role !== "participant" && (
                <Link
                  href="/studio"
                  className="shrink-0 border-b border-[#1B1814] pb-[2px] text-[13px] font-semibold text-[#1B1814] hover:text-[#A4461F] hover:border-[#A4461F] focus-ring-wayfarer"
                >
                  Buka Studio
                </Link>
              )}
            </Surface>
          ))}
        </div>
      )}

      {/* Attempt History */}
      <Surface className="p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[rgba(27,24,20,0.12)] pb-4">
          <h2 className="font-display text-[24px] leading-none text-[#1B1814]">
            Riwayat sesi asesmen.
          </h2>
          <span className="font-mono text-[12px] text-[#656058] tabular-nums">
            {attempts.length} sesi
          </span>
        </div>

        {attempts.length === 0 ? (
          <div className="py-12 text-center space-y-4">
            <p className="mx-auto max-w-md text-[15px] leading-[1.5] text-[#656058]">
              Anda belum mengerjakan tes apa pun. Pilih paket CPNS, DISC, Kraepelin, atau Tes Anak di katalog.
            </p>
            <div>
              <Link
                href="/katalog"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1B1814] px-[22px] text-[15px] font-semibold text-[#FFF4E6] hover:bg-[#000000] focus-ring-wayfarer"
              >
                <span>Jelajahi katalog tes</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[rgba(27,24,20,0.12)]">
            {attempts.map(({ attempt, assessment, result }) => (
              <div
                key={attempt.id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[16px] font-semibold text-[#1B1814]">
                      {assessment.title}
                    </span>
                    <Badge
                      tone={
                        attempt.status === "completed"
                          ? "green"
                          : attempt.status === "in_progress"
                            ? "amber"
                            : "neutral"
                      }
                    >
                      {attempt.status === "completed"
                        ? "Selesai"
                        : attempt.status === "in_progress"
                          ? "Berlangsung"
                          : attempt.status}
                    </Badge>
                  </div>
                  <p className="flex flex-wrap items-center gap-3 text-[13px] text-[#656058] tabular-nums">
                    <span>
                      {new Date(attempt.startedAt).toLocaleString("id-ID")}
                    </span>
                    {result && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-[#1B1814]">
                          {result.totalScore !== null
                            ? `Skor: ${result.totalScore}`
                            : result.narrativeProfile.headline}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {attempt.status === "in_progress" ? (
                    <Link
                      href={`/exam/${attempt.id}`}
                      className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1B1814] px-5 text-[14px] font-semibold text-[#FFF4E6] hover:bg-[#000000] focus-ring-wayfarer"
                    >
                      <span>Lanjutkan ujian</span>
                      <ArrowRightIcon size={14} />
                    </Link>
                  ) : (
                    <Link
                      href={`/results/${attempt.id}`}
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-[rgba(27,24,20,0.2)] bg-transparent px-5 text-[14px] font-semibold text-[#1B1814] hover:bg-[#F4EBDD] focus-ring-wayfarer"
                    >
                      <span>Lihat laporan</span>
                      <ArrowRightIcon size={14} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Surface>
    </div>
  );
}
