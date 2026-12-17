import { NextRequest } from "next/server";
import { ApiError, apiError, apiOk } from "@/lib/api-response";
import { store } from "@/server/store/repository";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const bundle = await store.getAssessmentBySlug(slug);
    if (!bundle) {
      throw new ApiError(404, "NOT_FOUND", "Paket asesmen tidak ditemukan.");
    }

    const questionCountBySection = new Map<string, number>();
    for (const q of bundle.questions) {
      questionCountBySection.set(
        q.sectionId,
        (questionCountBySection.get(q.sectionId) ?? 0) + 1
      );
    }

    return apiOk({
      ...bundle.assessment,
      questionCount: bundle.questions.length,
      organization: {
        id: bundle.organization.id,
        slug: bundle.organization.slug,
        name: bundle.organization.name,
        branding: bundle.organization.brandingJson,
      },
      sections: bundle.sections.map((s) => ({
        ...s,
        questionCount: questionCountBySection.get(s.id) ?? 0,
      })),
    });
  } catch (err) {
    return apiError(err);
  }
}
