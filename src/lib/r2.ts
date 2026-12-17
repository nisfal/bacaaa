import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env, runtimeFlags } from "./env";
import { createId } from "./utils";

let s3Client: S3Client | null = null;

function getR2Client(): S3Client | null {
  if (!runtimeFlags.hasR2) return null;
  if (!s3Client) {
    s3Client = new S3Client({
      region: "auto",
      endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3Client;
}

export const r2Storage = {
  isConfigured(): boolean {
    return runtimeFlags.hasR2;
  },

  async createPresignedMediaUpload(params: {
    fileName: string;
    contentType: string;
    folder: string;
  }): Promise<{
    key: string;
    uploadUrl: string;
    publicUrl: string;
    expiresInSeconds: number;
    mode: "r2" | "local-mock";
  }> {
    const safeName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
    const cleanFolder = params.folder.replace(/^\/+|\/+$/g, "");
    const key = `${cleanFolder}/${createId("media")}-${safeName}`;
    const expiresInSeconds = 120;

    const client = getR2Client();
    if (client) {
      const command = new PutObjectCommand({
        Bucket: env.R2_BUCKET_PUBLIC,
        Key: key,
        ContentType: params.contentType,
      });
      const uploadUrl = await getSignedUrl(client, command, {
        expiresIn: expiresInSeconds,
      });
      const publicBase =
        env.R2_PUBLIC_CDN_URL ||
        `https://${env.R2_BUCKET_PUBLIC}.${env.R2_ACCOUNT_ID}.r2.dev`;

      return {
        key,
        uploadUrl,
        publicUrl: `${publicBase.replace(/\/$/, "")}/${key}`,
        expiresInSeconds,
        mode: "r2",
      };
    }

    return {
      key,
      uploadUrl: `${env.NEXT_PUBLIC_APP_URL}/api/media/local-upload?key=${encodeURIComponent(key)}`,
      publicUrl: `https://picsum.photos/seed/${encodeURIComponent(safeName)}/960/600`,
      expiresInSeconds,
      mode: "local-mock",
    };
  },

  async uploadPrivatePdf(key: string, pdfBuffer: Buffer): Promise<{
    storageKey: string;
    storedInR2: boolean;
  }> {
    const client = getR2Client();
    if (client) {
      await client.send(
        new PutObjectCommand({
          Bucket: env.R2_BUCKET_PRIVATE,
          Key: key,
          Body: pdfBuffer,
          ContentType: "application/pdf",
        })
      );
      return { storageKey: key, storedInR2: true };
    }
    return { storageKey: key, storedInR2: false };
  },

  async createPresignedPdfDownload(
    key: string,
    fileName: string,
    expiresInSeconds = 300
  ): Promise<string | null> {
    const client = getR2Client();
    if (!client) return null;

    const command = new GetObjectCommand({
      Bucket: env.R2_BUCKET_PRIVATE,
      Key: key,
      ResponseContentDisposition: `attachment; filename="${fileName}"`,
    });
    return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
  },
};
