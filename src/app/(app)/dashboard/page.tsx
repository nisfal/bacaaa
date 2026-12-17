import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Buildings, Clock, FileText, Ticket } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Surface } from "@/components/ui/surface";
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
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            Halo, {user.name}
          </h1>
          <p className="text-sm text-[#52525B]">
            Pantau riwayat asesmen, lanjutkan sesi tertunda, atau kelola ruang B2B Anda.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/redeem"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D4D4D8] bg-white px-4 text-sm font-medium text-[#111111] hover:bg-[#F4F4F5]"
          >
            <Ticket size={16} weight="bold" />
            <span>Redeem Kode B2B</span>
          </Link>
          <Link
            href="/katalog"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F766E] px-4 text-sm font-medium text-white hover:bg-[#0D5F59]"
          >
            <span>Mulai Tes Baru</span>
            <ArrowRight size={16} weight="bold" />
          </Link>
        </div>
      </div>

      {/* Multi-tenant org memberships */}
      {orgs.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orgs.map((org) => (
            <Surface key={org.id} className="p-5 flex items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Buildings size={16} weight="bold" className="text-[#0F766E] shrink-0" />
                  <p className="truncate text-sm font-semibold text-[#111111]">
                    {org.name}
                  </p>
                </div>
                <p className="text-xs text-[#71717A]">
                  Peran: <span className="capitalize">{org.role}</span> | Kredit:{" "}
                  <span className="font-mono font-semibold text-[#111111]">
                    {org.creditBalance}
                  </span>
                </p>
              </div>
              {org.role !== "participant" && (
                <Link
                  href="/studio"
                  className="text-xs font-semibold text-[#0F766E] hover:underline shrink-0"
                >
                  Buka Studio
                </Link>
              )}
            </Surface>
          ))}
        </div>
      )}

      {/* Attempt History */}
      <Surface className="p-6">
        <h2 className="text-base font-semibold text-[#111111]">
          Riwayat Sesi Asesmen
        </h2>

        {attempts.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-[#52525B]">
              Anda belum mengerjakan tes apa pun. Pilih paket CPNS, DISC, Kraepelin,
              atau Tes Anak di katalog.
            </p>
            <Link
              href="/katalog"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#111111] px-4 text-sm font-medium text-white hover:bg-[#27272A]"
            >
              <span>Jelajahi Katalog Tes</span>
              <ArrowRight size={15} weight="bold" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#E5E5E3]">
            {attempts.map(({ attempt, assessment, result }) => (
              <div
                key={attempt.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#111111]">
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
                  <p className="flex items-center gap-3 text-xs text-[#71717A]">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} />
                      {new Date(attempt.startedAt).toLocaleString("id-ID")}
                    </span>
                    {result && (
                      <span>
                        {result.totalScore !== null
                          ? `Skor: ${result.totalScore}`
                          : result.narrativeProfile.headline}
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {attempt.status === "in_progress" ? (
                    <Link
                      href={`/exam/${attempt.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 text-xs font-medium text-white hover:bg-[#0D5F59]"
                    >
                      <span>Lanjutkan Ujian</span>
                      <ArrowRight size={14} weight="bold" />
                    </Link>
                  ) : (
                    <Link
                      href={`/results/${attempt.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#D4D4D8] bg-white px-3.5 text-xs font-medium text-[#111111] hover:bg-[#F4F4F5]"
                    >
                      <FileText size={14} weight="bold" />
                      <span>Lihat Laporan</span>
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
