import { NextRequest, NextResponse } from "next/server";
import { renderAssessmentPdfBuffer } from "@/features/reporting/pdf/AssessmentReportPdf";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { r2Storage } from "@/lib/r2";
import { requireSession } from "@/lib/session";
import { store } from "@/server/store/repository";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const user = await requireSession();
    const { attemptId } = await context.params;

    const attempt = await store.getAttemptById(attemptId);
    if (!attempt) {
      throw new ApiError(404, "NOT_FOUND", "Sesi ujian tidak ditemukan.");
    }

    const isOwner = attempt.userId === user.id;
    const orgRole = await store.getMembershipRole(attempt.organizationId, user.id);
    const isOrgAdmin =
      orgRole === "owner" || orgRole === "psychologist" || orgRole === "proctor";

    if (!isOwner && !isOrgAdmin) {
      throw new ApiError(403, "FORBIDDEN", "Tidak berhak mengunduh laporan ini.");
    }

    const [bundle, result, participant] = await Promise.all([
      store.getAssessmentBundleById(attempt.assessmentId),
      store.getAttemptResult(attemptId),
      store.getUserById(attempt.userId),
    ]);

    if (!bundle || !result) {
      throw new ApiError(404, "NOT_FOUND", "Laporan hasil belum tersedia.");
    }

    const entitled =
      bundle.assessment.reportPriceIdr <= 0 ||
      isOrgAdmin ||
      (await store.hasEntitlement(user.id, "attempt_full_report", attemptId));

    if (!entitled) {
      throw new ApiError(
        403,
        "ENTITLEMENT_REQUIRED",
        "Buka akses laporan lengkap terlebih dahulu untuk mengunduh dokumen PDF."
      );
    }

    const safeFileName = `laporan-${bundle.assessment.slug}-${attemptId}.pdf`;
    const wantsJson = req.nextUrl.searchParams.get("format") === "json";

    // When R2 is configured and PDF already stored, return short-lived signed URL
    if (result.pdfStorageKey && r2Storage.isConfigured()) {
      const signedUrl = await r2Storage.createPresignedPdfDownload(
        result.pdfStorageKey,
        safeFileName,
        300
      );
      if (signedUrl) {
        if (wantsJson) {
          return apiOk({
            downloadUrl: signedUrl,
            expiresInSeconds: 300,
            fileName: safeFileName,
          });
        }
        return NextResponse.redirect(signedUrl);
      }
    }

    const pdfBuffer = await renderAssessmentPdfBuffer({
      participantName: participant?.name ?? user.name,
      organization: bundle.organization,
      assessment: bundle.assessment,
      attempt,
      result,
    });

    if (wantsJson) {
      return apiOk({
        downloadUrl: `/api/results/${attemptId}/pdf`,
        expiresInSeconds: 300,
        fileName: safeFileName,
      });
    }

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return apiError(err);
  }
}
