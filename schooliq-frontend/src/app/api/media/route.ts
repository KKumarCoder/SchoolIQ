import { NextRequest, NextResponse } from "next/server";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { verifySessionWithBackend } from "@/lib/authCookie";

export const dynamic = "force-dynamic";

let s3ClientInstance: S3Client | null = null;

function getR2Client(): S3Client | null {
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const endpoint = process.env.R2_ENDPOINT;

  if (!accessKeyId || !secretAccessKey || !endpoint) {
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

const PUBLIC_BRANDING_KEY_REGEX =
  /^schooliq\/[A-Za-z0-9_-]+\/(?:logos|crests|exam-branding)\/[A-Za-z0-9._-]+$/;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get("key");

    if (!key) {
      return NextResponse.json({ error: "Missing 'key' parameter" }, { status: 400 });
    }

    const cleanKey = decodeURIComponent(key).replace(/^\/+/, "");
    if (
      cleanKey.includes("..") ||
      cleanKey.includes("\\") ||
      !cleanKey.startsWith("schooliq/")
    ) {
      return NextResponse.json({ error: "Invalid media key" }, { status: 400 });
    }

    const isPublicBrandingAsset = PUBLIC_BRANDING_KEY_REGEX.test(cleanKey);

    if (!isPublicBrandingAsset) {
      const session = await verifySessionWithBackend(req);
      if (!session) {
        return NextResponse.json({ error: "Authentication required" }, { status: 401 });
      }

      // Enforce tenant prefix isolation for School-level users
      if (session.userType === "SCHOOL_USER") {
        const schoolCode = session.tenant?.schoolCode?.toUpperCase();
        if (!schoolCode || !cleanKey.toUpperCase().startsWith(`SCHOOLIQ/${schoolCode}/`)) {
          return NextResponse.json({ error: "Cross-tenant media access denied" }, { status: 403 });
        }
      }
    }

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

    const byteArray = await s3Response.Body.transformToByteArray();
    const contentType = s3Response.ContentType || "image/png";

    return new NextResponse(Buffer.from(byteArray), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": byteArray.length.toString(),
        "Cache-Control": isPublicBrandingAsset
          ? "public, max-age=3600"
          : "private, max-age=3600",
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
