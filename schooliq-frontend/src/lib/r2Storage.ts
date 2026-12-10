import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/gif",
  "application/pdf",
];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface UploadResult {
  success: boolean;
  url: string;
  previewUrl?: string;
  key: string;
  mimeType: string;
  sizeBytes: number;
  storageProvider: "cloudflare_r2" | "local_fallback";
  message?: string;
}

let s3ClientInstance: S3Client | null = null;

function getR2Client(): S3Client | null {
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const endpoint =
    process.env.R2_ENDPOINT ||
    "https://abcf07c0b804b76a85ee80be422efb89.r2.cloudflarestorage.com";

  if (!accessKeyId || !secretAccessKey) {
    return null;
  }

  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({
      region: "auto",
      endpoint,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  return s3ClientInstance;
}

export async function uploadImageToR2(
  file: File,
  options?: {
    folder?: string;
    schoolCode?: string;
    privateTenantMedia?: boolean;
  }
): Promise<UploadResult> {
  // 1. Security Check: Validate MIME Type
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error(
      `Invalid file type "${file.type}". Allowed formats: PNG, JPEG, WEBP, SVG, GIF, PDF.`
    );
  }

  // 2. Security Check: Validate File Size (Max 10MB)
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error(
      `File size exceeds 10 MB limit (Uploaded: ${(file.size / (1024 * 1024)).toFixed(2)} MB).`
    );
  }

  const folder = (options?.folder || "logos").replace(/[^a-zA-Z0-9_-]/g, "");
  const safeSchoolCode = (options?.schoolCode || "general")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "");
  const extension = file.name.split(".").pop()?.toLowerCase() || "png";
  const uniqueId = crypto.randomUUID().slice(0, 8);
  const fileKey = `schooliq/${safeSchoolCode}/${folder}/${Date.now()}-${uniqueId}.${extension}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const r2Client = getR2Client();
  const bucketName = process.env.R2_BUCKET_NAME || "schooliqcrm";

  // 3. If R2 credentials are fully configured, upload to Cloudflare R2 Bucket
  if (r2Client) {
    try {
      await r2Client.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: fileKey,
          Body: buffer,
          ContentType: file.type,
          CacheControl: "public, max-age=31536000, immutable",
        })
      );

      // Base64 dataUrl for instant zero-latency client image preview only
      const isImage = file.type.startsWith("image/");
      const base64 = isImage ? buffer.toString("base64") : "";
      const previewDataUrl = isImage ? `data:${file.type};base64,${base64}` : undefined;

      // Proxied API URL that directly streams from Cloudflare R2 behind tenant session verification
      const proxiedUrl = `/api/media?key=${encodeURIComponent(fileKey)}`;

      const publicDomain = process.env.R2_PUBLIC_DOMAIN;
      let finalPublicUrl = proxiedUrl;
      if (
        !options?.privateTenantMedia &&
        publicDomain &&
        (publicDomain.includes(".r2.dev") || !publicDomain.includes("schooliqcrm.anvayrobo.com"))
      ) {
        finalPublicUrl = `${publicDomain.replace(/\/$/, "")}/${fileKey}`;
      }

      return {
        success: true,
        url: finalPublicUrl,
        previewUrl: previewDataUrl,
        key: fileKey,
        mimeType: file.type,
        sizeBytes: file.size,
        storageProvider: "cloudflare_r2",
        message: "Successfully uploaded to Cloudflare R2 storage.",
      };
    } catch (r2Error) {
      console.error("Cloudflare R2 S3 Upload Error:", r2Error);
      throw new Error(
        `Failed to upload to Cloudflare R2 bucket: ${r2Error instanceof Error ? r2Error.message : "S3 error"
        }`
      );
    }
  }

  // 4. Safe High-Fidelity Data-URL Fallback if Access Keys are pending
  const base64 = buffer.toString("base64");
  const dataUrl = `data:${file.type};base64,${base64}`;

  return {
    success: true,
    url: dataUrl,
    key: fileKey,
    mimeType: file.type,
    sizeBytes: file.size,
    storageProvider: "local_fallback",
    message:
      "Image processed. Add R2_ACCESS_KEY_ID & R2_SECRET_ACCESS_KEY in .env.local for Cloudflare R2 S3 bucket push.",
  };
}

export async function deleteImageFromR2(fileKey: string): Promise<boolean> {
  const r2Client = getR2Client();
  const bucketName = process.env.R2_BUCKET_NAME || "schooliqcrm";

  if (!r2Client) return true;

  try {
    await r2Client.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: fileKey,
      })
    );
    return true;
  } catch (err) {
    console.error("Failed to delete from R2:", err);
    return false;
  }
}

