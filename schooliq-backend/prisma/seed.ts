import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting ANVAYROBO Central Database Seed...");

  // 1. Seed Central Modules
  const modules = [
    {
      key: "admissions",
      name: "Admissions CRM",
      shortCode: "CRM",
      category: "CORE_ACADEMIC" as const,
      description: "Lead intake, counselor follow-ups, document verification, and direct admissions.",
      iconName: "UserPlus",
      version: "v2.1.0",
    },
    {
      key: "academics",
      name: "Academics",
      shortCode: "ACAD",
      category: "CORE_ACADEMIC" as const,
      description: "Curriculum mapping, student information system, syllabus and classes setup.",
      iconName: "GraduationCap",
      version: "v2.0.5",
    },
    {
      key: "attendance",
      name: "Attendance Management",
      shortCode: "ATTN",
      category: "OPERATIONS_HR" as const,
      description: "Hybrid biometric scanning, gate kiosk, staff punch sync and statutory SMS/WhatsApp alerts.",
      iconName: "Clock",
      hardwareRequired: "Posiflow T-6900 USB & Realtime Pro 304 Mini",
      version: "v2.2.0",
    },
    {
      key: "finance",
      name: "Finance & Fee Management",
      shortCode: "FIN",
      category: "FINANCIALS" as const,
      description: "Class fee structures, counter fee collection, online gateway, receipts, and outstanding dues.",
      iconName: "Receipt",
      version: "v2.1.0",
    },
    {
      key: "staff",
      name: "Staff & HR Management",
      shortCode: "HR",
      category: "OPERATIONS_HR" as const,
      description: "Universal staff directory, biometric punch logs, leave approvals, workload, and payroll.",
      iconName: "Briefcase",
      version: "v2.0.8",
    },
    {
      key: "examinations",
      name: "Examination & Learning",
      shortCode: "EXAM",
      category: "CORE_ACADEMIC" as const,
      description: "Exam scheduling, marks entry, term assessments, and CBSE report cards.",
      iconName: "FileCheck",
      version: "v2.1.0",
    },
    {
      key: "transport",
      name: "Transport Management",
      shortCode: "TRP",
      category: "LOGISTICS_FLEET" as const,
      description: "Bus fleet master, route builder, stops, driver allocations, and live GPS telematics.",
      iconName: "Bus",
      hardwareRequired: "AIS-140 GPS Vehicle Telematics Tracker",
      version: "v2.0.5",
    },
    {
      key: "library",
      name: "Digital Library",
      shortCode: "LIB",
      category: "OPERATIONS_HR" as const,
      description: "Barcode book catalog, student issue/return workflows, and automated fine calculation.",
      iconName: "BookOpen",
      hardwareRequired: "1D/2D Barcode Scanner",
      version: "v2.0.4",
    },
    {
      key: "communication",
      name: "Communication",
      shortCode: "COMM",
      category: "COMMUNICATION" as const,
      description: "WhatsApp Cloud API, DLT approved SMS gateway, emergency circulars, and events.",
      iconName: "MessageSquare",
      version: "v2.1.0",
    },
    {
      key: "reports",
      name: "Reports & Analytics",
      shortCode: "REP",
      category: "CORE_ACADEMIC" as const,
      description: "UDISE+ statutory annual exports, CBSE 75% compliance audits, and school analytics.",
      iconName: "BarChart3",
      version: "v2.1.0",
    },
    {
      key: "sis",
      name: "Student Info System (SIS)",
      shortCode: "SIS",
      category: "CORE_ACADEMIC" as const,
      description: "Master student profiles, parent contacts, and document vault.",
      iconName: "Users",
      version: "v2.1.0",
    },
    {
      key: "timetable",
      name: "Smart Timetable",
      shortCode: "TTBL",
      category: "CORE_ACADEMIC" as const,
      description: "Period matrices, teacher substitutions, and lab clash detection.",
      iconName: "Calendar",
      version: "v2.0.0",
    },
    {
      key: "payroll",
      name: "Staff Payroll Engine",
      shortCode: "PAY",
      category: "FINANCIALS" as const,
      description: "Monthly salary processing, PF/TDS deductions, and payslips.",
      iconName: "CreditCard",
      version: "v2.0.0",
    },
    {
      key: "hostel",
      name: "Hostel & Boarding",
      shortCode: "HSTL",
      category: "OPERATIONS_HR" as const,
      description: "Dormitory room allocation, bed inventory, and mess plans.",
      iconName: "Building",
      version: "v2.0.0",
    },
    {
      key: "events",
      name: "Events & Gallery",
      shortCode: "EVNT",
      category: "COMMUNICATION" as const,
      description: "Campus annual functions, sports meets, and event calendar.",
      iconName: "Award",
      version: "v2.0.0",
    },
  ];

  for (const mod of modules) {
    const createdModule = await prisma.module.upsert({
      where: { key: mod.key },
      update: {
        name: mod.name,
        shortCode: mod.shortCode,
        category: mod.category,
        description: mod.description,
        iconName: mod.iconName,
        hardwareRequired: mod.hardwareRequired,
      },
      create: {
        key: mod.key,
        name: mod.name,
        shortCode: mod.shortCode,
        category: mod.category,
        description: mod.description,
        iconName: mod.iconName,
        hardwareRequired: mod.hardwareRequired,
      },
    });

    await prisma.moduleVersion.upsert({
      where: {
        moduleId_version: {
          moduleId: createdModule.id,
          version: mod.version,
        },
      },
      update: { isStable: true },
      create: {
        moduleId: createdModule.id,
        version: mod.version,
        changelog: "Initial production stable release",
        isStable: true,
      },
    });

    console.log(`  ✓ Module seeded: ${mod.name} (${mod.version})`);
  }

  // 2. Seed Subscription Plans
  const plans = [
    {
      code: "STARTER",
      name: "Starter Trial Plan",
      annualPriceInr: 45000,
      maxStudents: 300,
      maxStaff: 25,
      features: ["admissions", "academics", "attendance"],
    },
    {
      code: "PRO",
      name: "Pro Institutional Plan",
      annualPriceInr: 120000,
      maxStudents: 1500,
      maxStaff: 100,
      features: [
        "admissions",
        "academics",
        "attendance",
        "finance",
        "staff",
        "examinations",
        "communication",
      ],
    },
    {
      code: "ENTERPRISE",
      name: "Enterprise Multi-Campus Plan",
      annualPriceInr: 250000,
      maxStudents: 5000,
      maxStaff: 300,
      features: [
        "admissions",
        "academics",
        "attendance",
        "finance",
        "staff",
        "examinations",
        "transport",
        "library",
        "communication",
        "reports",
      ],
    },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { code: plan.code },
      update: {
        name: plan.name,
        annualPriceInr: plan.annualPriceInr,
        maxStudents: plan.maxStudents,
        maxStaff: plan.maxStaff,
        features: plan.features,
      },
      create: {
        code: plan.code,
        name: plan.name,
        annualPriceInr: plan.annualPriceInr,
        maxStudents: plan.maxStudents,
        maxStaff: plan.maxStaff,
        features: plan.features,
      },
    });
    console.log(`  ✓ Plan seeded: ${plan.name} (₹${plan.annualPriceInr}/year)`);
  }

  // 3. Seed Platform Super Admin (Amit Kumar)
  const superAdminEmail = "admin@anvayrobo.com";
  const superAdminUser = await prisma.user.upsert({
    where: { email: superAdminEmail },
    update: { name: "Amit Kumar", emailVerified: true },
    create: {
      name: "Amit Kumar",
      email: superAdminEmail,
      emailVerified: true,
    },
  });

  const existingMembership = await prisma.tenantMembership.findFirst({
    where: {
      userId: superAdminUser.id,
      role: "PLATFORM_SUPER_ADMIN",
    },
  });

  if (!existingMembership) {
    await prisma.tenantMembership.create({
      data: {
        userId: superAdminUser.id,
        role: "PLATFORM_SUPER_ADMIN",
        designation: "Platform Super Admin & Co-Founder",
        isActive: true,
      },
    });
  }
  console.log(`  ✓ Platform Super Admin seeded: ${superAdminUser.name} (${superAdminUser.email})`);

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

