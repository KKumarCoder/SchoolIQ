import { Injectable, BadRequestException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import bcrypt from 'bcryptjs';
import { generateOnboardingHtmlEmail } from '../common/emailTemplate.js';

@Injectable()
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    try {
      const tenants = await this.prisma.tenant.findMany({
        orderBy: { createdAt: 'desc' },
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

      return {
        success: true,
        count: tenants.length,
        tenants,
      };
    } catch (error: unknown) {
      console.error('Error in SchoolsService.findAll:', error);
      const msg = error instanceof Error ? error.message : 'Failed to fetch schools';
      throw new InternalServerErrorException(msg);
    }
  }

  async findByTenant(tenantId?: string | null, schoolCode?: string | null) {
    try {
      const whereClause = tenantId
        ? { id: tenantId }
        : schoolCode
        ? { schoolCode: schoolCode.toUpperCase() }
        : null;

      if (!whereClause) {
        return { success: true, count: 0, tenants: [] };
      }

      const tenant = await this.prisma.tenant.findFirst({
        where: whereClause,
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

      return {
        success: true,
        count: tenant ? 1 : 0,
        tenants: tenant ? [tenant] : [],
      };
    } catch (error: unknown) {
      console.error('Error in SchoolsService.findByTenant:', error);
      const msg = error instanceof Error ? error.message : 'Failed to fetch school details';
      throw new InternalServerErrorException(msg);
    }
  }

  async create(body: any) {
    const {
      schoolCode,
      name,
      legalName,
      trustSocietyName,
      board = 'CBSE',
      affiliationNumber,
      udiseNumber,
      campusAddress,
      city = 'New Delhi',
      state = 'Delhi',
      postalCode = '110001',
      country = 'India',
      principalName,
      principalEmail,
      principalPhone,
      contactEmail,
      contactPhone,
      schoolWebsite,
      logoUrl,
      crestUrl,
      primaryColor = '#051336',
      secondaryColor = '#00BFA6',
      subdomain,
      plan = 'PRO',
      academicSession = '2026 – 2027',
      adminUsername,
      adminPasswordPreview,
      enabledModules = [],
      hardwareEntitlements = {},
    } = body;

    const cleanSchoolCode = (schoolCode || '').trim().toUpperCase();
    const cleanAdminUsername = (adminUsername || principalEmail || '').trim().toLowerCase();
    const cleanPassword = (adminPasswordPreview || '').trim();

    if (!cleanSchoolCode || !name || !cleanAdminUsername || !cleanPassword) {
      throw new BadRequestException('School Code, School Name, Admin Email, and Admin Password are required.');
    }

    // 1. Verify if School Code already exists in Neon DB
    const existingTenant = await this.prisma.tenant.findUnique({
      where: { schoolCode: cleanSchoolCode },
    });

    if (existingTenant) {
      throw new ConflictException(
        `School Code "${cleanSchoolCode}" is already registered in the database. Please use a unique school code.`
      );
    }

    // 2. Hash password securely using bcrypt
    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    // 3. Map Board Affiliation enum
    type BoardEnum = 'CBSE' | 'ICSE' | 'IB' | 'CAMBRIDGE' | 'STATE_BOARD';
    const validBoards: BoardEnum[] = ['CBSE', 'ICSE', 'IB', 'CAMBRIDGE', 'STATE_BOARD'];
    const mappedBoard: BoardEnum = validBoards.includes(board as BoardEnum)
      ? (board as BoardEnum)
      : 'CBSE';

    // 4. Atomic transaction across Neon DB
    let result: { tenant: any; user: any; membership: any };
    try {
      result = await this.prisma.$transaction(async (tx) => {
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
            status: 'ACTIVE',
            contactEmail: (contactEmail || cleanAdminUsername).trim(),
            contactPhone: (contactPhone || principalPhone || '').trim(),
            schoolWebsite: schoolWebsite?.trim() || null,
            campusAddress: (campusAddress || 'Main Campus').trim(),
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
                name: 'Main Senior Campus',
                code: 'MAIN',
                isMain: true,
                address: (campusAddress || 'Main Campus').trim(),
                city: city.trim(),
              },
            },
            academicSessions: {
              create: {
                name: academicSession.trim(),
                startDate: new Date('2026-04-01T00:00:00.000Z'),
                endDate: new Date('2027-03-31T23:59:59.999Z'),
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
              name: principalName?.trim() || 'Principal & Administrator',
              email: cleanAdminUsername,
              emailVerified: true,
              image: logoUrl || null,
              accounts: {
                create: {
                  providerId: 'credential',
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
                providerId: 'credential',
                accountId: cleanAdminUsername,
              },
            },
            update: {
              password: hashedPassword,
            },
            create: {
              userId: user.id,
              providerId: 'credential',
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
            role: 'PRINCIPAL',
            designation: 'Principal & Head of School',
            isActive: true,
          },
        });

        // Audit Log
        await tx.auditLog.create({
          data: {
            tenantId: tenant.id,
            userId: user.id,
            action: 'TENANT_ONBOARDED',
            resource: 'Tenant',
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
    } catch (txErr: unknown) {
      console.error('SchoolsService transaction error:', txErr);
      const msg = txErr instanceof Error ? txErr.message : 'Database transaction failed';
      throw new InternalServerErrorException(msg);
    }

    const appBaseUrl = (
      process.env.NEXT_PUBLIC_APP_URL || 'https://schooliqcrm.anvayrobo.com'
    ).replace(/\/+$/, '');
    const loginUrl = `${appBaseUrl}/portal/${encodeURIComponent(cleanSchoolCode)}`;

    // 5. Send automated onboarding email via Resend API (non-blocking)
    try {
      const resendApiKey = process.env.RESEND_API_KEY;
      if (resendApiKey) {
        const fromEmail =
          process.env.RESEND_FROM_EMAIL ||
          'ANVAYROBO SchoolIQ <onboarding@schooliqcrm.anvayrobo.com>';

        const htmlContent = generateOnboardingHtmlEmail({
          schoolName: name,
          schoolCode: cleanSchoolCode,
          principalName: principalName || 'Principal',
          adminUsername: cleanAdminUsername,
          adminPasswordPreview: cleanPassword,
          plan,
          enabledModules,
          contactEmail: cleanAdminUsername,
          loginUrl,
        });

        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [cleanAdminUsername],
            subject: `Official SchoolIQ Credentials & Workspace Access - ${name}`,
            html: htmlContent,
            reply_to: 'support@anvayrobo.com',
          }),
        });
      }
    } catch (emailErr) {
      console.warn('Non-blocking email delivery warning:', emailErr);
    }

    return {
      success: true,
      message: `School "${name}" (${cleanSchoolCode}) successfully registered and persisted in Neon PostgreSQL database.`,
      loginUrl,
      tenant: result.tenant,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
      },
    };
  }
}

