import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { generateOnboardingHtmlEmail } from "@/lib/emailTemplate";

export const dynamic = "force-dynamic";

// GET /api/master/schools — Fetch all registered schools directly from Neon PostgreSQL
export async function GET() {
  try {
    const tenants = await prisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        academicSessions: {
          where: { isCurrent: true },
          take: 1,
        },
        branches: {
          where: { isMain: true },
          take: 1,
        },
        hardwareConfig: true,
        memberships: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      count: tenants.length,
      tenants,
    });
  } catch (error: unknown) {
    console.error("GET /api/master/schools error:", error);
    const msg = error instanceof Error ? error.message : "Failed to fetch schools";
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

// POST /api/master/schools — Atomically create School Tenant & Principal Account in Neon DB
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      schoolCode,
      name,
      legalName,
      trustSocietyName,
      board = "CBSE",
      affiliationNumber,
      udiseNumber,
      campusAddress,
      city = "New Delhi",
      state = "Delhi",
      postalCode = "110001",
      country = "India",
      principalName,
      principalEmail,
      principalPhone,
      contactEmail,
      contactPhone,
      schoolWebsite,
      logoUrl,
      crestUrl,
      primaryColor = "#051336",
      secondaryColor = "#00BFA6",
      subdomain,
      plan = "PRO",
      academicSession = "2026 – 2027",
      adminUsername,
      adminPasswordPreview,
      enabledModules = [],
      hardwareEntitlements = {},
    } = body;

    const cleanSchoolCode = (schoolCode || "").trim().toUpperCase();
    const cleanAdminUsername = (adminUsername || principalEmail || "").trim().toLowerCase();
    const cleanPassword = (adminPasswordPreview || "").trim();

    if (!cleanSchoolCode || !name || !cleanAdminUsername || !cleanPassword) {
      return NextResponse.json(
        {
          success: false,
          error: "School Code, School Name, Admin Email, and Admin Password are required.",
        },
        { status: 400 }
      );
    }

    // 1. Verify if School Code already exists in Neon DB
    const existingTenant = await prisma.tenant.findUnique({
      where: { schoolCode: cleanSchoolCode },
    });

    if (existingTenant) {
      return NextResponse.json(
        {
          success: false,
          error: `School Code "${cleanSchoolCode}" is already registered in the database. Please use a unique school code.`,
        },
        { status: 409 }
      );
    }

    // 2. Hash password securely using bcrypt
    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    // 3. Map Board Affiliation enum
    type BoardEnum = "CBSE" | "ICSE" | "IB" | "CAMBRIDGE" | "STATE_BOARD";
    const validBoards: BoardEnum[] = ["CBSE", "ICSE", "IB", "CAMBRIDGE", "STATE_BOARD"];
    const mappedBoard: BoardEnum = validBoards.includes(board as BoardEnum)
      ? (board as BoardEnum)
      : "CBSE";

    // 4. Atomic transaction across Neon DB
    const result = await prisma.$transaction(async (tx) => {
      // Create Tenant
      const tenant = await tx.tenant.create({
        data: {
          schoolCode: cleanSchoolCode,
          name: name.trim(),
          legalName: (legalName || name).trim(),
          trustSocietyName: trustSocietyName?.trim() || null,
          affiliationBoard: mappedBoard,
          affiliationNo: affiliationNumber?.trim() || null,
          udiseNumber: udiseNumber?.trim() || null,
          status: "ACTIVE",
          contactEmail: (contactEmail || cleanAdminUsername).trim(),
          contactPhone: (contactPhone || principalPhone || "").trim(),
          schoolWebsite: schoolWebsite?.trim() || null,
          campusAddress: (campusAddress || "Main Campus").trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
          country: country.trim(),
          logoUrl: logoUrl || null,
          crestUrl: crestUrl || null,
          primaryColor,
          secondaryColor,
          subdomain: subdomain?.trim() || null,
          isDemo: false,
          branches: {
            create: {
              name: "Main Senior Campus",
              code: "MAIN",
              isMain: true,
              address: (campusAddress || "Main Campus").trim(),
              city: city.trim(),
            },
          },
          academicSessions: {
            create: {
              name: academicSession.trim(),
              startDate: new Date("2026-04-01T00:00:00.000Z"),
              endDate: new Date("2027-03-31T23:59:59.999Z"),
              isCurrent: true,
            },
          },
          hardwareConfig: {
            create: {
              posiflowScannerEnabled: Boolean(hardwareEntitlements.posiflowScannerEnabled),
              realtimeFaceEnabled: Boolean(hardwareEntitlements.realtimeBiometricsEnabled),
              realtimeTerminalSerial: hardwareEntitlements.realtimeTerminalSerial || null,
            },
          },
        },
      });

      // Find or create User
      let user = await tx.user.findUnique({
        where: { email: cleanAdminUsername },
      });

      if (!user) {
        user = await tx.user.create({
          data: {
            name: principalName?.trim() || "Principal & Administrator",
            email: cleanAdminUsername,
            emailVerified: true,
            image: logoUrl || null,
            accounts: {
              create: {
                providerId: "credential",
                accountId: cleanAdminUsername,
                password: hashedPassword,
              },
            },
          },
        });
      } else {
        // Update account password if user exists
        await tx.account.upsert({
          where: {
            providerId_accountId: {
              providerId: "credential",
              accountId: cleanAdminUsername,
            },
          },
          update: {
            password: hashedPassword,
          },
          create: {
            userId: user.id,
            providerId: "credential",
            accountId: cleanAdminUsername,
            password: hashedPassword,
          },
        });
      }

      // Create Tenant Membership with role PRINCIPAL
      const membership = await tx.tenantMembership.create({
        data: {
          userId: user.id,
          tenantId: tenant.id,
          role: "PRINCIPAL",
          designation: "Principal & Head of School",
          isActive: true,
        },
      });

      // Audit Log
      await tx.auditLog.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          action: "TENANT_ONBOARDED",
          resource: "Tenant",
          details: {
            schoolCode: tenant.schoolCode,
            name: tenant.name,
            plan,
            modulesCount: enabledModules.length,
          },
        },
      });

      return { tenant, user, membership };
    });

    // 5. Send automated onboarding email via Resend API
    try {
      const resendApiKey = process.env.RESEND_API_KEY;
      if (resendApiKey) {
        const fromEmail =
          process.env.RESEND_FROM_EMAIL ||
          "ANVAYROBO SchoolIQ <onboarding@schooliqcrm.anvayrobo.com>";

        const htmlContent = generateOnboardingHtmlEmail({
          schoolName: name,
          schoolCode: cleanSchoolCode,
          principalName: principalName || "Principal",
          adminUsername: cleanAdminUsername,
          adminPasswordPreview: cleanPassword,
          plan,
          enabledModules,
          contactEmail: cleanAdminUsername,
        });

        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [cleanAdminUsername],
            subject: `Official SchoolIQ Credentials & Workspace Access - ${name}`,
            html: htmlContent,
            reply_to: "support@anvayrobo.com",
          }),
        });
      }
    } catch (emailErr) {
      console.warn("Non-blocking email delivery warning:", emailErr);
    }

    return NextResponse.json({
      success: true,
      message: `School "${name}" (${cleanSchoolCode}) successfully registered and persisted in Neon PostgreSQL database.`,
      tenant: result.tenant,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
      },
    }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST /api/master/schools error:", error);
    const msg = error instanceof Error ? error.message : "Failed to onboard school in database";
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

