import { NextRequest, NextResponse } from "next/server";
import { generateOnboardingHtmlEmail, OnboardingEmailPayload } from "@/lib/emailTemplate";
import { verifySessionWithBackend } from "@/lib/authCookie";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await verifySessionWithBackend(req);
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401 }
    );
  }
  if (session.userType !== "MASTER_ADMIN" || session.user.role !== "PLATFORM_SUPER_ADMIN") {
    return NextResponse.json(
      { success: false, error: "Only Platform Super Admins can dispatch onboarding emails." },
      { status: 403 }
    );
  }

  try {
    const body: OnboardingEmailPayload = await req.json();

    if (!body.contactEmail && !body.adminUsername) {
      return NextResponse.json(
        { success: false, error: "Recipient email is required (contactEmail or adminUsername)." },
        { status: 400 }
      );
    }

    const recipientEmail = body.contactEmail || body.adminUsername;
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      return NextResponse.json(
        { success: false, error: "RESEND_API_KEY environment variable is not configured." },
        { status: 500 }
      );
    }
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ||
      "ANVAYROBO SchoolIQ <onboarding@schooliqcrm.anvayrobo.com>";

    const htmlContent = generateOnboardingHtmlEmail(body);

    const emailPayload = {
      from: fromEmail,
      to: [recipientEmail],
      subject: `Official SchoolIQ ERP Credentials & Workspace Access - ${body.schoolName}`,
      html: htmlContent,
      reply_to: "support@anvayrobo.com",
    };

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emailPayload),
    });

    const data = await resendResponse.json();

    if (!resendResponse.ok) {
      console.error("Resend API Error:", data);
      return NextResponse.json(
        {
          success: false,
          error: data.message || "Failed to deliver email through Resend API.",
          details: data,
        },
        { status: resendResponse.status }
      );
    }

    return NextResponse.json({
      success: true,
      messageId: data.id,
      recipient: recipientEmail,
      schoolName: body.schoolName,
      deliveredAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Onboarding email dispatch error:", errMessage);
    return NextResponse.json(
      { success: false, error: errMessage },
      { status: 500 }
    );
  }
}
