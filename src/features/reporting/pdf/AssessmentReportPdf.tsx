import fs from "node:fs";
import path from "node:path";
import React from "react";
import {
  Document,
  Image as PdfImage,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import type {
  AssessmentRecord,
  AttemptRecord,
  AttemptResultRecord,
  OrganizationRecord,
} from "@/server/store/types";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingBottom: 14,
    marginBottom: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  brandLogo: {
    height: 22,
    objectFit: "contain",
  },
  orgName: {
    fontSize: 10,
    color: "#0F766E",
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  title: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    marginTop: 4,
    color: "#111111",
  },
  metaRight: {
    textAlign: "right",
    fontSize: 9,
    color: "#6B7280",
  },
  summaryBox: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 6,
    padding: 14,
    marginBottom: 18,
  },
  headline: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#0F766E",
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 10,
    lineHeight: 1.5,
    color: "#374151",
  },
  sectionHeading: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#111111",
    marginTop: 12,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingVertical: 6,
    alignItems: "center",
  },
  tableHeader: {
    backgroundColor: "#F3F4F6",
    fontFamily: "Helvetica-Bold",
  },
  colWide: { flex: 2.2, paddingHorizontal: 4 },
  colNarrow: { flex: 1, paddingHorizontal: 4, textAlign: "right" },
  barTrack: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
    marginTop: 4,
  },
  barFill: {
    height: 8,
    backgroundColor: "#0F766E",
  },
  bulletItem: {
    fontSize: 9.5,
    lineHeight: 1.45,
    marginBottom: 4,
    color: "#374151",
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: "#9CA3AF",
  },
});

export interface AssessmentReportPdfProps {
  participantName: string;
  organization: OrganizationRecord;
  assessment: AssessmentRecord;
  attempt: AttemptRecord;
  result: AttemptResultRecord;
}

export function AssessmentReportPdfDocument({
  participantName,
  organization,
  assessment,
  attempt,
  result,
}: AssessmentReportPdfProps) {
  const breakdown = result.breakdown;
  const computedDate = new Date(result.computedAt).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const logoFilePath = path.join(
    process.cwd(),
    "public",
    "brand",
    "bacaaa-horizontal.png"
  );
  const logoDataUri = fs.existsSync(logoFilePath)
    ? `data:image/png;base64,${fs.readFileSync(logoFilePath).toString("base64")}`
    : null;

  return (
    <Document
      title={`Laporan ${assessment.title} - ${participantName} | bacaaa`}
      author={organization.name}
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            {logoDataUri && (
              <View style={styles.logoRow}>
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <PdfImage src={logoDataUri} style={styles.brandLogo} />
              </View>
            )}
            <Text style={styles.orgName}>{organization.name}</Text>
            <Text style={styles.title}>{assessment.title}</Text>
          </View>
          <View style={styles.metaRight}>
            <Text>Peserta: {participantName}</Text>
            <Text>Tanggal: {computedDate}</Text>
            <Text>ID Sesi: {attempt.id}</Text>
          </View>
        </View>

        <View style={styles.summaryBox}>
          <Text style={styles.headline}>{result.narrativeProfile.headline}</Text>
          <Text style={styles.paragraph}>{result.narrativeProfile.fullSummary}</Text>
        </View>

        {breakdown.strategy === "weighted_category" && (
          <View>
            <Text style={styles.sectionHeading}>
              Rincian Skor & Ambang Batas Sub-Tes
            </Text>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.colWide}>Sub-Tes</Text>
              <Text style={styles.colNarrow}>Skor</Text>
              <Text style={styles.colNarrow}>Ambang Batas</Text>
              <Text style={styles.colNarrow}>Status</Text>
            </View>
            {breakdown.sections.map((sec) => (
              <View key={sec.code} style={styles.tableRow}>
                <Text style={styles.colWide}>
                  {sec.code} ({sec.title})
                </Text>
                <Text style={styles.colNarrow}>
                  {sec.score} / {sec.maxScore}
                </Text>
                <Text style={styles.colNarrow}>{sec.passingThreshold}</Text>
                <Text style={styles.colNarrow}>
                  {sec.passed ? "LULUS" : "BELUM"}
                </Text>
              </View>
            ))}
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.colWide}>Total Skor Keseluruhan</Text>
              <Text style={styles.colNarrow}>
                {breakdown.totalScore} / {breakdown.maxTotalScore}
              </Text>
              <Text style={styles.colNarrow}>-</Text>
              <Text style={styles.colNarrow}>
                {breakdown.passed ? "LULUS" : "TIDAK LULUS"}
              </Text>
            </View>
          </View>
        )}

        {breakdown.strategy === "dimension_matrix" && (
          <View>
            <Text style={styles.sectionHeading}>
              Pemetaan Dimensi Kepribadian ({breakdown.primaryProfile} /{" "}
              {breakdown.profileLabel})
            </Text>
            {Object.entries(breakdown.dimensions).map(([code, dim]) => (
              <View key={code} style={{ marginBottom: 10 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 9.5 }}>
                    {code}: {dim.label}
                  </Text>
                  <Text style={{ fontSize: 9.5 }}>
                    {dim.normalized}% (skor mentah {dim.raw})
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${Math.max(4, dim.normalized)}%` },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        {breakdown.strategy === "speed_accuracy" && (
          <View>
            <Text style={styles.sectionHeading}>
              Analisis Kecepatan, Ketelitian & Ketahanan Kerja
            </Text>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.colWide}>Kolom</Text>
              <Text style={styles.colNarrow}>Dikerjakan</Text>
              <Text style={styles.colNarrow}>Benar</Text>
              <Text style={styles.colNarrow}>Akurasi</Text>
            </View>
            {breakdown.columns.map((col) => (
              <View key={col.columnIndex} style={styles.tableRow}>
                <Text style={styles.colWide}>Kolom {col.columnIndex}</Text>
                <Text style={styles.colNarrow}>{col.attempted}</Text>
                <Text style={styles.colNarrow}>{col.correct}</Text>
                <Text style={styles.colNarrow}>
                  {Math.round(col.accuracyRate * 100)}%
                </Text>
              </View>
            ))}
          </View>
        )}

        {breakdown.strategy === "rubric_developmental" && (
          <View>
            <Text style={styles.sectionHeading}>
              Peta Perkembangan Anak ({breakdown.starsEarned} dari 5 Bintang)
            </Text>
            {breakdown.domains.map((dom) => (
              <View key={dom.domain} style={{ marginBottom: 10 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 9.5 }}>
                    {dom.title}
                  </Text>
                  <Text style={{ fontSize: 9.5, color: "#0F766E" }}>
                    {dom.bandLabel} ({Math.round(dom.ratio * 100)}%)
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${Math.max(6, Math.round(dom.ratio * 100))}%` },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.sectionHeading}>Kekuatan Utama</Text>
        {result.narrativeProfile.strengths.map((item, idx) => (
          <Text key={idx} style={styles.bulletItem}>
            • {item}
          </Text>
        ))}

        <Text style={styles.sectionHeading}>Rekomendasi & Langkah Lanjut</Text>
        {result.narrativeProfile.recommendations.map((item, idx) => (
          <Text key={idx} style={styles.bulletItem}>
            • {item}
          </Text>
        ))}

        <View style={styles.footer} fixed>
          <Text>
            Dokumen dihasilkan oleh bacaaa Dynamic Assessment Engine ({result.engineVersion})
          </Text>
          <Text>{organization.name}</Text>
        </View>
      </Page>
    </Document>
  );
}

export async function renderAssessmentPdfBuffer(
  props: AssessmentReportPdfProps
): Promise<Buffer> {
  return renderToBuffer(<AssessmentReportPdfDocument {...props} />);
}
