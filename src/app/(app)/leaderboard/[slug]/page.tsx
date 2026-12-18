import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Surface } from "@/components/ui/surface";
import {
  ArrowRightIcon,
  FourPointStar,
} from "@/components/ui/WayfarerIcons";
import { examRedis } from "@/lib/redis";
import { getCurrentSession } from "@/lib/session";
import { formatDurationHuman } from "@/lib/utils";
import { store } from "@/server/store/repository";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await store.getAssessmentBySlug(slug);
  if (!bundle) {
    notFound();
  }

  const user = await getCurrentSession();
  const board = await examRedis.getLeaderboard(slug, 50, user?.id);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-col gap-5 border-b border-[rgba(27,24,20,0.12)] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.14em] text-[#A4461F]">
            <FourPointStar size={11} className="bg-[#A4461F]" />
            <span>Peringkat Live Redis ZSET</span>
          </div>
          <h1 className="font-display text-[clamp(32px,4vw,52px)] leading-[0.98] tracking-[-0.02em] text-[#1B1814]">
            {bundle.assessment.title}
          </h1>
          <p className="text-[15px] text-[#656058] tabular-nums">
            Total peserta tercatat: {board.totalParticipants} orang.
          </p>
        </div>

        <Link
          href={`/tes/${bundle.assessment.slug}`}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#1B1814] px-[22px] text-[15px] font-semibold text-[#FFF4E6] hover:bg-[#000000] focus-ring-wayfarer"
        >
          <span>Ikuti tryout ini</span>
          <ArrowRightIcon size={15} />
        </Link>
      </div>

      {board.myRank && (
        <Surface className="flex flex-wrap items-center justify-between gap-4 border-[#A4461F]/40 px-6 py-4">
          <span className="text-[15px] font-semibold text-[#1B1814]">
            Posisi Anda saat ini
          </span>
          <span className="font-display text-[24px] leading-none text-[#A4461F] tabular-nums">
            Peringkat #{board.myRank.rank} · Skor {board.myRank.score}
          </span>
        </Surface>
      )}

      {/* Square data board divided by hairlines */}
      <div className="overflow-x-auto border-y border-[rgba(27,24,20,0.12)] bg-[#FFF4E6]">
        <div className="min-w-[540px]">
          <div className="grid grid-cols-[64px_1fr_100px_110px_110px] border-b border-[rgba(27,24,20,0.12)] bg-[#EDE2D1] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]">
            <span>Rank</span>
            <span>Peserta</span>
            <span className="text-right">Skor</span>
            <span className="text-right">Durasi</span>
            <span className="text-right">Status</span>
          </div>

          <div className="divide-y divide-[rgba(27,24,20,0.12)]">
            {board.entries.length === 0 ? (
              <div className="px-5 py-12 text-center text-[15px] text-[#656058]">
                Belum ada peserta yang menyelesaikan sesi pada tryout ini.
              </div>
            ) : (
              board.entries.map((entry) => (
                <div
                  key={entry.memberId}
                  className="grid grid-cols-[64px_1fr_100px_110px_110px] items-center px-5 py-4 text-[15px]"
                >
                  <span className="font-display text-[20px] leading-none text-[#1B1814] tabular-nums">
                    #{entry.rank}
                  </span>
                  <span className="truncate pr-3 font-medium text-[#1B1814]">
                    {entry.displayName}
                  </span>
                  <span className="text-right font-display text-[20px] leading-none text-[#A4461F] tabular-nums">
                    {entry.score}
                  </span>
                  <span className="text-right text-[13px] text-[#656058] tabular-nums">
                    {formatDurationHuman(entry.durationSeconds)}
                  </span>
                  <div className="flex justify-end">
                    {entry.passed === true ? (
                      <Badge tone="green">Lulus</Badge>
                    ) : entry.passed === false ? (
                      <Badge tone="rose">Belum</Badge>
                    ) : (
                      <Badge tone="neutral">Selesai</Badge>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
