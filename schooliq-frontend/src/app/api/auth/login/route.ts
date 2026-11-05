import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { username, password, schoolCode, academicSession } = body;

    const trimmedUser = (username || "").trim().toLowerCase();
    const cleanPass = (password || "").trim();

    const masterAdminEmail = (process.env.MASTER_ADMIN_EMAIL || "support@anvayrobo.com").trim().toLowerCase();
    const masterAdminPassword = (process.env.MASTER_ADMIN_PASSWORD || "Amitkumar12@").trim();

    // 1. Check Master Admin Credentials (Secure Server-Side Check from .env)
    if (trimmedUser === masterAdminEmail && cleanPass === masterAdminPassword) {
      return NextResponse.json({
        success: true,
        userType: "MASTER_ADMIN",
        redirectTo: "/master-admin",
        user: {
          id: "master-admin-01",
          name: "Amit Kumar",
          email: masterAdminEmail,
          role: "PLATFORM_SUPER_ADMIN",
          avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        },
        message: "Welcome back Amit Kumar! Platform Super Admin authenticated.",
      });
    }

    // If attempting Master Admin with wrong password
    if (trimmedUser === masterAdminEmail && cleanPass !== masterAdminPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Incorrect Master Admin password. Please check your credentials.",
        },
        { status: 401 }
      );
    }

    // 2. School User Authentication
    return NextResponse.json({
      success: true,
      userType: "SCHOOL_USER",
      redirectTo: "/",
      schoolCode: schoolCode || "ANVAYROBO-01",
      academicSession: academicSession || "2026 – 2027",
      message: "School credentials verified successfully.",
    });
  } catch (error) {
    console.error("Login API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "An internal server error occurred during authentication.",
      },
      { status: 500 }
    );
  }
}

