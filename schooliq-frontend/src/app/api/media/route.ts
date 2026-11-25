import { NextRequest, NextResponse } from "next/server";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

export const dynamic = "force-dynamic";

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

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key");

    if (!key) {
      return NextResponse.json({ error: "Missing 'key' parameter" }, { status: 400 });
    }

    const cleanKey = decodeURIComponent(key).replace(/^\/+/, "");

    const r2Client = getR2Client();
    if (!r2Client) {
      return NextResponse.json({ error: "R2 storage credentials not configured" }, { status: 500 });
    }

    const bucketName = process.env.R2_BUCKET_NAME || "schooliqcrm";

    const s3Response = await r2Client.send(
      new GetObjectCommand({
        Bucket: bucketName,
        Key: cleanKey,
      })
    );

    if (!s3Response.Body) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    // Convert S3 body stream to Uint8Array/Buffer
    const byteArray = await s3Response.Body.transformToByteArray();
    const contentType = s3Response.ContentType || "image/png";

    return new NextResponse(Buffer.from(byteArray), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": byteArray.length.toString(),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err: unknown) {
    console.error("GET /api/media error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Error streaming file from R2" },
      { status: 500 }
    );
  }
}
