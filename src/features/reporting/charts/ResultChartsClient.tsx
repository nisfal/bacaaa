"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Star } from "@phosphor-icons/react";
import type { ResultBreakdown } from "@/engine/schemas";

export function ResultChartsClient({ breakdown }: { breakdown: ResultBreakdown }) {
  if (breakdown.strategy === "weighted_category") {
    const data = breakdown.sections.map((sec) => ({
      name: sec.code,
      Skor: sec.score,
      Ambang: sec.passingThreshold,
      Maksimal: sec.maxScore,
    }));

    return (
      <div className="space-y-4">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E3" />
              <XAxis dataKey="name" tick={{ fill: "#3F3F46", fontSize: 12 }} />
              <YAxis tick={{ fill: "#71717A", fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="Skor" fill="#0F766E" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Ambang" fill="#D4D4D8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {breakdown.sections.map((sec) => (
            <div
              key={sec.code}
              className="rounded-lg border border-[#E5E5E3] bg-[#FAFAFA] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[#52525B]">
                  {sec.code}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    sec.passed
                      ? "bg-[#EDF3EC] text-[#2F6334]"
                      : "bg-[#FDEBEC] text-[#9F2F2D]"
                  }`}
                >
                  {sec.passed ? "Memenuhi" : "Di Bawah Batas"}
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-[#111111]">
                {sec.score}
                <span className="text-sm font-normal text-[#71717A]">
                  /{sec.maxScore}
                </span>
              </p>
              <p className="mt-1 text-xs text-[#71717A]">
                Ambang batas: {sec.passingThreshold}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (breakdown.strategy === "dimension_matrix") {
    const radarData = Object.entries(breakdown.dimensions).map(([code, dim]) => ({
      dimension: code,
      label: dim.label,
      nilai: dim.normalized,
    }));

    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-center">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#E5E5E3" />
              <PolarAngleAxis
                dataKey="dimension"
                tick={{ fill: "#111111", fontSize: 13, fontWeight: 600 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fill: "#71717A", fontSize: 10 }}
              />
              <Radar
                name="Indeks Dimensi"
                dataKey="nilai"
                stroke="#0F766E"
                fill="#0F766E"
                fillOpacity={0.22}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3.5">
          {Object.entries(breakdown.dimensions).map(([code, dim]) => (
            <div key={code} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#111111]">
                  {code}: {dim.label}
                </span>
                <span className="font-mono font-semibold text-[#0F766E]">
                  {dim.normalized}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEFEF]">
                <div
                  className="h-full rounded-full bg-[#0F766E]"
                  style={{ width: `${Math.max(4, dim.normalized)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (breakdown.strategy === "speed_accuracy") {
    const chartData = breakdown.columns.map((c) => ({
      kolom: `K${c.columnIndex}`,
      Benar: c.correct,
      Dikerjakan: c.attempted,
    }));

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-[#E5E5E3] bg-[#FAFAFA] p-3.5">
            <p className="text-xs text-[#71717A]">Kecepatan Rata-rata</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#111111]">
              {breakdown.averageSpeedPerColumn}/kol
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E5E3] bg-[#FAFAFA] p-3.5">
            <p className="text-xs text-[#71717A]">Akurasi</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#0F766E]">
              {breakdown.accuracyPercentage}%
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E5E3] bg-[#FAFAFA] p-3.5">
            <p className="text-xs text-[#71717A]">Stabilitas Kerja</p>
            <p className="mt-1 font-mono text-xl font-bold text-[#111111]">
              {breakdown.stabilityScore}/100
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E5E3] bg-[#FAFAFA] p-3.5">
            <p className="text-xs text-[#71717A]">Tren Ketahanan</p>
            <p className="mt-1 text-lg font-bold capitalize text-[#111111]">
              {breakdown.enduranceTrend}
            </p>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E3" />
              <XAxis dataKey="kolom" tick={{ fill: "#3F3F46", fontSize: 12 }} />
              <YAxis tick={{ fill: "#71717A", fontSize: 12 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="Dikerjakan"
                stroke="#A1A1AA"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="Benar"
                stroke="#0F766E"
                strokeWidth={2.5}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // rubric_developmental (Kids)
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C6DEC3] bg-[#EDF3EC] p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2F6334]">
            Capaian Eksplorasi Anak
          </p>
          <p className="mt-1 text-xl font-bold text-[#111111]">
            {breakdown.overallBandLabel}
          </p>
        </div>
        <div className="flex items-center gap-1" aria-label={`${breakdown.starsEarned} dari 5 bintang`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={28}
              weight={star <= breakdown.starsEarned ? "fill" : "regular"}
              className={
                star <= breakdown.starsEarned
                  ? "text-[#D97706]"
                  : "text-[#C6DEC3]"
              }
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {breakdown.domains.map((dom) => (
          <div
            key={dom.domain}
            className="rounded-xl border border-[#E5E5E3] bg-white p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#111111]">{dom.title}</h3>
              <span className="font-mono text-xs font-bold text-[#0F766E]">
                {Math.round(dom.ratio * 100)}%
              </span>
            </div>
            <p className="text-xs font-medium text-[#2F6334]">{dom.bandLabel}</p>
            <ul className="space-y-1.5 pt-1 text-xs leading-relaxed text-[#52525B]">
              {dom.stimulationTips.map((tip, idx) => (
                <li key={idx}>• {tip}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
