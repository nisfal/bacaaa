import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiOk } from "@/lib/api-response";
import { r2Storage } from "@/lib/r2";
import { requireOrgAccess, requireSession } from "@/lib/session";

const PresignSchema = z.object({
  fileName: z.string().min(1).max(160),
  contentType: z
    .string()
    .regex(/^(image\/(webp|png|jpeg)|audio\/(mpeg|mp3|wav|ogg|webm))$/),
  fileSizeBytes: z.number().int().min(1).max(10_485_760),
  folder: z.string().min(1).max(64).default("questions/media"),
});

export async function POST(req: NextRequest) {
  try {
    const user = await requireSession();
    const orgId =
      req.headers.get("x-organization-id") ?? user.activeOrganizationId;
    await requireOrgAccess(user.id, orgId, ["owner", "author", "psychologist"]);

    const body = PresignSchema.parse(await req.json());
    const presigned = await r2Storage.createPresignedMediaUpload({
      fileName: body.fileName,
      contentType: body.contentType,
      folder: body.folder,
    });

    return apiOk(presigned);
  } catch (err) {
    return apiError(err);
  }
}
