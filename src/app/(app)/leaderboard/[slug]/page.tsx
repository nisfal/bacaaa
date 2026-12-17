import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Trophy } from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/ui/badge";
import { Surface } from "@/components/ui/surface";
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
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
            <Trophy size={16} weight="fill" />
            <span>Peringkat Live Redis ZSET</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111]">
            {bundle.assessment.title}
          </h1>
          <p className="text-sm text-[#52525B]">
            Total peserta tercatat: {board.totalParticipants} orang.
          </p>
        </div>

        <Link
          href={`/tes/${bundle.assessment.slug}`}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0F766E] px-4 text-sm font-medium text-white hover:bg-[#0D5F59]"
        >
          <span>Ikuti Tryout Ini</span>
          <ArrowRight size={15} weight="bold" />
        </Link>
      </div>

      {board.myRank && (
        <Surface className="p-4 bg-[#E6F4F1] border-[#A7D7C5] flex items-center justify-between">
          <span className="text-sm font-medium text-[#0F5E57]">
            Posisi Anda Saat Ini
          </span>
          <span className="font-mono text-base font-bold text-[#0F5E57]">
            Peringkat #{board.myRank.rank} | Skor {board.myRank.score}
          </span>
        </Surface>
      )}

      <Surface className="overflow-hidden">
        <div className="grid grid-cols-[64px_1fr_100px_110px_110px] border-b border-[#E5E5E3] bg-[#F7F6F3] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#52525B]">
          <span>Rank</span>
          <span>Peserta</span>
          <span className="text-right">Skor</span>
          <span className="text-right">Durasi</span>
          <span className="text-right">Status</span>
        </div>

        <div className="divide-y divide-[#E5E5E3]">
          {board.entries.map((entry) => (
            <div
              key={entry.memberId}
              className="grid grid-cols-[64px_1fr_100px_110px_110px] items-center px-5 py-3.5 text-sm"
            >
              <span className="font-mono font-bold text-[#111111]">
                #{entry.rank}
              </span>
              <span className="font-medium text-[#111111] truncate pr-2">
                {entry.displayName}
              </span>
              <span className="text-right font-mono font-bold text-[#0F766E]">
                {entry.score}
              </span>
              <span className="text-right text-xs text-[#71717A]">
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
          ))}
        </div>
      </Surface>
    </div>
  );
}
